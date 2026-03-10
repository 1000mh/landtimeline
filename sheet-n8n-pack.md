# 시트 + n8n 통합 패키지 (Manual-First)

이 문서는 아래 2가지를 한 번에 맞춘다.

1. Google Sheets 탭/컬럼 표준
2. n8n에 바로 붙여 넣는 워크플로우 JSON (`WF-01`, `WF-02`)

## 1) 준비물

1. n8n에 `Google Sheets` 자격증명 연결
2. 환경변수 `SHEETS_DOC_ID` 설정 (Google Sheets 문서 ID)
3. 아래 탭 이름을 정확히 생성
   - `metric_catalog`
   - `staging_import`
   - `fact_values`
   - `validation_errors`
   - `dashboard_snapshot`
   - `run_log`

## 2) 시트 컬럼 표준

### `metric_catalog`
`metric_id, metric_name_ko, unit, source, is_active`

### `staging_import`
`ingest_id, metric_id, obs_date_raw, value_raw, source, note, load_batch_id, status, processed_at`

### `fact_values`
`fact_key, metric_id, obs_date, value, unit, source, load_batch_id, updated_at`

### `validation_errors`
`error_key, ingest_id, metric_id, obs_date_raw, value_raw, error_code, error_message, load_batch_id, created_at`

### `dashboard_snapshot`
`metric_id, metric_name_ko, latest_date, latest_value, change_1m_pct, change_1y_pct, unit, updated_at`

### `run_log`
`run_id, workflow_name, status, started_at, finished_at, processed_rows, success_rows, error_rows, message`

## 3) n8n 붙여넣기 방법

1. n8n 에디터에서 `Import from File` 또는 `Import from Clipboard` 사용
2. 한 번에 붙여넣기: `WF-Integrated_Sheets_Manual.json`
3. 개별 임포트: `WF-01_Normalize_Validate_Upsert.json` -> `WF-02_Build_Dashboard_Snapshot.json`
4. 배열 번들(`WF-bundle.json`)은 n8n 버전에 따라 Clipboard 붙여넣기 실패 가능 (File Import 권장)
5. 각 Google Sheets 노드에서 자격증명 선택
6. `Manual Trigger`로 1회 실행 후 시트 반영 확인

## 4) 파일 위치

1. `n8n/WF-01_Normalize_Validate_Upsert.json`
2. `n8n/WF-02_Build_Dashboard_Snapshot.json`
3. `n8n/WF-bundle.json`
4. `n8n/WF-Integrated_Sheets_Manual.json`

## 5) 실행 순서

1. `staging_import`에 원천 데이터 붙여넣기
2. `WF-01` 수동 실행 (정규화/검증/업서트)
3. `WF-02` 수동 실행 (스냅샷 갱신)
4. `dashboard_snapshot` / `run_log` 확인

## 6) 동작 요약

### WF-01

1. `metric_catalog`, `staging_import` 읽기
2. `status != DONE` 행만 처리
3. 날짜/숫자 정규화, metric 존재 검증
4. 정상행은 `fact_values`에 `fact_key` 기준 `appendOrUpdate`
5. 오류행은 `validation_errors`에 `error_key` 기준 `appendOrUpdate`
6. `staging_import` 상태(`DONE`/`ERROR`) 업데이트
7. `run_log` 적재

### WF-02

1. `metric_catalog`, `fact_values` 읽기
2. 지표별 최신값 계산
3. 1M/1Y 변화율 계산 (기준일 이전 최근값)
4. `dashboard_snapshot`에 `metric_id` 기준 `appendOrUpdate`
5. `run_log` 적재
