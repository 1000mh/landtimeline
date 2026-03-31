import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildTimelineDataset, createMockTimelineDataset, DEFAULT_MARKET_BRIEF } from '../../src/data/realEstateSeed/datasetFactory.ts';
import { createPolicyEvent } from '../../src/data/realEstateSeed/eventFactory.ts';
import { validateSeedDataset } from '../../src/data/realEstateSeed/validation.ts';
import type {
  ErrorSummaryRow,
  PolicyEvent,
  PolicyType,
  SeriesRow,
  TimelineDataset,
  WorkflowStatusRow,
} from '../../src/types.ts';

const ROOT_DIR = process.cwd();
const STORAGE_DIR = path.join(ROOT_DIR, 'storage', 'real-estate');
const STAGING_METRIC_DIR = path.join(STORAGE_DIR, 'staging', 'metric-values');
const STAGING_POLICY_DIR = path.join(STORAGE_DIR, 'staging', 'policy-events');
const NORMALIZED_DIR = path.join(STORAGE_DIR, 'normalized');
const PUBLISH_DIR = path.join(ROOT_DIR, 'public', 'data');

type ValidationScope = 'metric-values' | 'policy-events';

interface PipelineValidationError {
  scope: ValidationScope;
  file_name: string;
  load_batch_id: string;
  row_ref: string;
  message: string;
  created_at: string;
  raw: Record<string, unknown>;
}

interface RunLogEntry {
  run_id: string;
  started_at: string;
  finished_at: string;
  status: 'SUCCESS' | 'PARTIAL';
  metric_stage_files: number;
  policy_stage_files: number;
  fact_rows: number;
  event_rows: number;
  validation_error_rows: number;
  published_dataset: string;
}

async function main() {
  const startedAt = new Date().toISOString();
  const runId = startedAt.replace(/[:.]/g, '-');

  await ensureDirectories();

  const seedDataset = createMockTimelineDataset();
  const validationErrors: PipelineValidationError[] = [];
  const metricFiles = await listStageFiles(STAGING_METRIC_DIR, '.csv');
  const policyFiles = await listStageFiles(STAGING_POLICY_DIR, '.json');

  const mergedSeries = await buildSeriesFacts(seedDataset, metricFiles, startedAt, validationErrors);
  const mergedEvents = await buildPolicyEvents(seedDataset.events, policyFiles, startedAt, validationErrors);

  validateSeedDataset(seedDataset.metrics, seedDataset.governments, mergedEvents, startedAt.slice(0, 10));

  const status = validationErrors.length > 0 ? 'PARTIAL' : 'SUCCESS';
  const statuses = buildWorkflowStatuses({
    metricFiles,
    policyFiles,
    factRows: mergedSeries.length,
    eventRows: mergedEvents.length,
    validationErrors,
    startedAt,
    finishedAt: new Date().toISOString(),
  });
  const errors = buildUiErrors(validationErrors, startedAt);

  const dataset = buildTimelineDataset({
    metrics: seedDataset.metrics,
    governments: seedDataset.governments,
    events: mergedEvents,
    series: mergedSeries,
    lastUpdatedAt: startedAt,
    statuses,
    errors,
    marketBrief: buildMarketBrief(seedDataset, metricFiles.length, policyFiles.length, validationErrors.length),
  });

  await writeOutputs(dataset, validationErrors, {
    run_id: runId,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
    status,
    metric_stage_files: metricFiles.length,
    policy_stage_files: policyFiles.length,
    fact_rows: mergedSeries.length,
    event_rows: mergedEvents.length,
    validation_error_rows: validationErrors.length,
    published_dataset: 'public/data/timeline-dataset.json',
  });

  console.log(
    JSON.stringify(
      {
        run_id: runId,
        status,
        metric_stage_files: metricFiles.length,
        policy_stage_files: policyFiles.length,
        fact_rows: mergedSeries.length,
        event_rows: mergedEvents.length,
        validation_error_rows: validationErrors.length,
      },
      null,
      2,
    ),
  );
}

async function ensureDirectories() {
  await Promise.all([
    mkdir(STAGING_METRIC_DIR, { recursive: true }),
    mkdir(STAGING_POLICY_DIR, { recursive: true }),
    mkdir(NORMALIZED_DIR, { recursive: true }),
    mkdir(PUBLISH_DIR, { recursive: true }),
  ]);
}

async function listStageFiles(directoryPath: string, extension: string): Promise<string[]> {
  const entries = await readdir(directoryPath, { withFileTypes: true }).catch(() => []);

  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => fileName.endsWith(extension))
    .sort((left, right) => left.localeCompare(right));
}

async function buildSeriesFacts(
  seedDataset: TimelineDataset,
  metricFiles: string[],
  runAt: string,
  validationErrors: PipelineValidationError[],
): Promise<SeriesRow[]> {
  const metricById = new Map(seedDataset.metrics.map((metric) => [metric.metric_id, metric]));
  const templateByMetricId = new Map<string, SeriesRow>();

  seedDataset.series.forEach((row) => {
    if (!templateByMetricId.has(row.metric_id)) {
      templateByMetricId.set(row.metric_id, row);
    }
  });

  const factMap = new Map(seedDataset.series.map((row) => [buildFactKey(row.metric_id, row.obs_date), row]));

  for (const fileName of metricFiles) {
    const loadBatchId = stripExtension(fileName);
    const rows = await readCsvObjects(path.join(STAGING_METRIC_DIR, fileName));

    rows.forEach((row, rowIndex) => {
      const metricId = getTrimmedValue(row.metric_id);
      const metric = metricId ? metricById.get(metricId) : null;
      const template = metricId ? templateByMetricId.get(metricId) : null;
      const obsDate = normalizeObsDate(getTrimmedValue(row.obs_date));
      const valueRaw = getTrimmedValue(row.value);
      const parsedValue = valueRaw === null ? Number.NaN : Number(valueRaw);

      if (!metricId || !metric) {
        validationErrors.push(
          createValidationError('metric-values', fileName, loadBatchId, `${rowIndex + 2}`, '존재하지 않는 metric_id', row),
        );
        return;
      }

      if (!obsDate) {
        validationErrors.push(
          createValidationError('metric-values', fileName, loadBatchId, `${rowIndex + 2}`, 'obs_date 형식 오류', row),
        );
        return;
      }

      if (!Number.isFinite(parsedValue)) {
        validationErrors.push(
          createValidationError('metric-values', fileName, loadBatchId, `${rowIndex + 2}`, 'value 숫자 파싱 실패', row),
        );
        return;
      }

      factMap.set(buildFactKey(metricId, obsDate), {
        metric_id: metricId,
        category_id: metric.category_id,
        obs_date: obsDate,
        value: parsedValue,
        unit: metric.unit,
        source: getTrimmedValue(row.source) ?? template?.source ?? '수동 입력',
        source_code: getTrimmedValue(row.source_code) ?? metric.source_code,
        frequency: metric.frequency,
        load_batch_id: getTrimmedValue(row.load_batch_id) ?? loadBatchId,
        updated_at: runAt,
        is_provisional: parseNullableBoolean(getTrimmedValue(row.is_provisional)),
      });
    });
  }

  return [...factMap.values()].sort(
    (left, right) =>
      left.metric_id.localeCompare(right.metric_id) || left.obs_date.localeCompare(right.obs_date),
  );
}

async function buildPolicyEvents(
  seedEvents: PolicyEvent[],
  policyFiles: string[],
  runAt: string,
  validationErrors: PipelineValidationError[],
): Promise<PolicyEvent[]> {
  const eventMap = new Map(seedEvents.map((event) => [event.event_id, event]));

  for (const fileName of policyFiles) {
    const loadBatchId = stripExtension(fileName);
    const filePath = path.join(STAGING_POLICY_DIR, fileName);
    const rawText = await readFile(filePath, 'utf8');
    const parsed = JSON.parse(rawText) as unknown;
    const items = Array.isArray(parsed) ? parsed : [parsed];

    items.forEach((item, index) => {
      if (!isRecord(item)) {
        validationErrors.push(
          createValidationError('policy-events', fileName, loadBatchId, `${index + 1}`, 'JSON 객체가 아님', {
            value: item,
          }),
        );
        return;
      }

      try {
        const announcedAt = normalizeRequiredDate(item, 'announced_at');
        const policyEvent = createPolicyEvent({
          event_id: getRequiredString(item, 'event_id'),
          government_id: getRequiredString(item, 'government_id'),
          event_name_ko: getRequiredString(item, 'event_name_ko'),
          announced_at: announcedAt,
          effective_at: normalizeOptionalDate(item.effective_at),
          revised_at: normalizeOptionalDate(item.revised_at),
          policy_type: getRequiredPolicyType(item, 'policy_type'),
          policy_type_label: getRequiredString(item, 'policy_type_label'),
          target_region: getRequiredString(item, 'target_region'),
          target_segment: getRequiredString(item, 'target_segment'),
          summary: getRequiredString(item, 'summary'),
          investor_takeaway: getRequiredString(item, 'investor_takeaway'),
          importance_score: getRequiredNumber(item, 'importance_score'),
          source: getOptionalString(item, 'source') ?? undefined,
          source_query: getOptionalString(item, 'source_query') ?? undefined,
          source_url: getOptionalString(item, 'source_url') ?? undefined,
          focus_metric_ids: getOptionalStringArray(item, 'focus_metric_ids') ?? undefined,
          event_status:
            getOptionalEventStatus(item, 'event_status') ??
            (announcedAt > runAt.slice(0, 10) ? 'SCHEDULED' : 'PUBLISHED'),
        });

        eventMap.set(policyEvent.event_id, policyEvent);
      } catch (error) {
        validationErrors.push(
          createValidationError(
            'policy-events',
            fileName,
            loadBatchId,
            `${index + 1}`,
            error instanceof Error ? error.message : '정책 이벤트 파싱 실패',
            item,
          ),
        );
      }
    });
  }

  return [...eventMap.values()].sort(
    (left, right) =>
      left.announced_at.localeCompare(right.announced_at) ||
      left.event_id.localeCompare(right.event_id),
  );
}

function buildWorkflowStatuses({
  metricFiles,
  policyFiles,
  factRows,
  eventRows,
  validationErrors,
  startedAt,
  finishedAt,
}: {
  metricFiles: string[];
  policyFiles: string[];
  factRows: number;
  eventRows: number;
  validationErrors: PipelineValidationError[];
  startedAt: string;
  finishedAt: string;
}): WorkflowStatusRow[] {
  const metricErrors = validationErrors.filter((error) => error.scope === 'metric-values').length;
  const policyErrors = validationErrors.filter((error) => error.scope === 'policy-events').length;
  const publishStatus = validationErrors.length > 0 ? 'PARTIAL' : 'SUCCESS';

  return [
    {
      workflow_name: 'Seed Validate',
      status: 'SUCCESS',
      start_at: startedAt,
      end_at: finishedAt,
      success_rows: 1,
      error_rows: 0,
      detail: 'seed 메타데이터 무결성 검증 완료',
    },
    {
      workflow_name: 'Metric Fact Upsert',
      status: metricErrors > 0 ? 'PARTIAL' : 'SUCCESS',
      start_at: startedAt,
      end_at: finishedAt,
      success_rows: factRows,
      error_rows: metricErrors,
      detail: `${metricFiles.length}개 파일 반영, 월간 팩트 ${factRows}건 유지`,
    },
    {
      workflow_name: 'Policy Event Merge',
      status: policyErrors > 0 ? 'PARTIAL' : 'SUCCESS',
      start_at: startedAt,
      end_at: finishedAt,
      success_rows: eventRows,
      error_rows: policyErrors,
      detail: `${policyFiles.length}개 파일 반영, 정책 이벤트 ${eventRows}건 유지`,
    },
    {
      workflow_name: 'Frontend Publish',
      status: publishStatus,
      start_at: startedAt,
      end_at: finishedAt,
      success_rows: 1,
      error_rows: validationErrors.length,
      detail: '정규화 결과를 public/data/timeline-dataset.json 으로 게시',
    },
  ];
}

function buildUiErrors(validationErrors: PipelineValidationError[], runAt: string): ErrorSummaryRow[] {
  const scopes: ValidationScope[] = ['metric-values', 'policy-events'];

  return scopes
    .map((scope) => {
      const scopedErrors = validationErrors.filter((error) => error.scope === scope);
      if (scopedErrors.length === 0) {
        return null;
      }

      return {
        load_batch_id: `${scope}-${runAt}`,
        error_count: scopedErrors.length,
        latest_error_at: runAt,
        label:
          scope === 'metric-values'
            ? '월간 지표 staging 검증 오류'
            : '정책 이벤트 staging 검증 오류',
      };
    })
    .filter((row): row is ErrorSummaryRow => row !== null);
}

function buildMarketBrief(
  seedDataset: TimelineDataset,
  metricFileCount: number,
  policyFileCount: number,
  validationErrorCount: number,
) {
  const importSummary = `이번 실행에서 지표 파일 ${metricFileCount}개, 정책 파일 ${policyFileCount}개를 검사했고 검증 오류 ${validationErrorCount}건을 기록했다.`;
  return `${DEFAULT_MARKET_BRIEF} ${importSummary}`.trim();
}

async function writeOutputs(
  dataset: TimelineDataset,
  validationErrors: PipelineValidationError[],
  runLogEntry: RunLogEntry,
) {
  await Promise.all([
    writeJson(path.join(NORMALIZED_DIR, 'metric-catalog.json'), dataset.metrics),
    writeJson(path.join(NORMALIZED_DIR, 'government-terms.json'), dataset.governments),
    writeJson(path.join(NORMALIZED_DIR, 'policy-events.json'), dataset.events),
    writeJson(path.join(NORMALIZED_DIR, 'fact-metric-values.json'), dataset.series),
    writeJson(path.join(NORMALIZED_DIR, 'dashboard-snapshot.json'), dataset.snapshots),
    writeJson(path.join(NORMALIZED_DIR, 'event-impacts.json'), dataset.event_impacts),
    writeJson(path.join(NORMALIZED_DIR, 'validation-errors.json'), validationErrors),
    writeJson(path.join(PUBLISH_DIR, 'timeline-dataset.json'), dataset),
  ]);

  const runLogPath = path.join(NORMALIZED_DIR, 'run-log.json');
  const existingLog = await readJson<RunLogEntry[]>(runLogPath, []);
  const nextLog = [...existingLog, runLogEntry].slice(-50);
  await writeJson(runLogPath, nextLog);
}

function buildFactKey(metricId: string, obsDate: string) {
  return `${metricId}::${obsDate}`;
}

function createValidationError(
  scope: ValidationScope,
  fileName: string,
  loadBatchId: string,
  rowRef: string,
  message: string,
  raw: Record<string, unknown>,
): PipelineValidationError {
  return {
    scope,
    file_name: fileName,
    load_batch_id: loadBatchId,
    row_ref: rowRef,
    message,
    created_at: new Date().toISOString(),
    raw,
  };
}

async function writeJson(filePath: string, value: unknown) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function readJson<T>(filePath: string, fallbackValue: T): Promise<T> {
  try {
    const rawText = await readFile(filePath, 'utf8');
    return JSON.parse(rawText) as T;
  } catch {
    return fallbackValue;
  }
}

async function readCsvObjects(filePath: string): Promise<Array<Record<string, string>>> {
  const rawText = await readFile(filePath, 'utf8');
  const rows = parseCsv(rawText);

  if (rows.length === 0) {
    return [];
  }

  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.map((header) => header.trim());

  return dataRows
    .filter((row) => row.some((cell) => cell.trim() !== ''))
    .map((row) =>
      Object.fromEntries(headers.map((header, index) => [header, row[index]?.trim() ?? ''])),
    );
}

function parseCsv(content: string): string[][] {
  const normalized = content.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    const nextChar = normalized[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentCell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      currentRow.push(currentCell);
      currentCell = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        index += 1;
      }
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
      continue;
    }

    currentCell += char;
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows;
}

function normalizeObsDate(value: string | null): string | null {
  if (!value) {
    return null;
  }

  if (/^\d{4}-\d{2}$/.test(value)) {
    return `${value}-01`;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  return null;
}

function normalizeOptionalDate(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    throw new Error('날짜 필드는 문자열이어야 함');
  }

  const normalized = normalizeObsDate(value);
  if (!normalized) {
    throw new Error(`날짜 형식 오류: ${value}`);
  }

  return normalized;
}

function normalizeRequiredDate(record: Record<string, unknown>, key: string): string {
  const normalized = normalizeOptionalDate(record[key]);
  if (!normalized) {
    throw new Error(`${key} 필드는 필수`);
  }
  return normalized;
}

function parseNullableBoolean(value: string | null): boolean | null {
  if (value === null || value === '') {
    return null;
  }

  if (value === 'true' || value === 'TRUE') {
    return true;
  }

  if (value === 'false' || value === 'FALSE') {
    return false;
  }

  return null;
}

function stripExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, '');
}

function getTrimmedValue(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getRequiredString(record: Record<string, unknown>, key: string): string {
  const value = getTrimmedValue(record[key]);
  if (!value) {
    throw new Error(`${key} 필드는 필수`);
  }
  return value;
}

function getOptionalString(record: Record<string, unknown>, key: string): string | null {
  return getTrimmedValue(record[key]);
}

function getRequiredNumber(record: Record<string, unknown>, key: string): number {
  const value = getRequiredString(record, key);
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`${key} 숫자 파싱 실패`);
  }

  return parsed;
}

function getRequiredPolicyType(record: Record<string, unknown>, key: string): PolicyType {
  const value = getRequiredString(record, key);
  const allowedValues: PolicyType[] = ['TAX', 'LOAN', 'REGION', 'SUPPLY', 'LEASE', 'REDEVELOPMENT', 'RISK'];

  if (!allowedValues.includes(value as PolicyType)) {
    throw new Error(`${key} 값이 허용되지 않음`);
  }

  return value as PolicyType;
}

function getOptionalStringArray(record: Record<string, unknown>, key: string): string[] | null {
  const value = record[key];
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    throw new Error(`${key} 는 문자열 배열이어야 함`);
  }

  return value.map((item) => item.trim()).filter(Boolean);
}

function getOptionalEventStatus(
  record: Record<string, unknown>,
  key: string,
): PolicyEvent['event_status'] | null {
  const value = getOptionalString(record, key);
  if (!value) {
    return null;
  }

  if (value !== 'PUBLISHED' && value !== 'SCHEDULED') {
    throw new Error(`${key} 값이 허용되지 않음`);
  }

  return value;
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
