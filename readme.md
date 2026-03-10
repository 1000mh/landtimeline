# 경제 타임라인 MVP (Manual-First)

## 1) 목표
오늘 안에 다음을 달성한다.

1. 초기 히스토리 데이터를 수동으로 모아 Google Sheets에 빠르게 적재한다.
2. n8n으로 검증/정규화/스냅샷 생성을 자동화하되, 기본 실행 방식은 `Manual`로 둔다.
3. 필요할 때만 `일 1회` 스케줄을 켤 수 있게 설계한다.
4. 앱/대시보드가 즉시 사용할 수 있는 표준 데이터(`fact_values`, `dashboard_snapshot`)를 만든다.

참고:
- Google Sheets 탭/컬럼/기본(Core) 세트 설정: `google-sheets-setup.md`

## 2) 운영 원칙

1. `Manual First`
   - 모든 워크플로우는 기본 트리거를 수동 실행으로 시작한다.
   - 스케줄은 기본 비활성화 상태로 유지한다.
2. `Fast Ingest`
   - 사람 입력 실수를 줄이기 위해 Staging -> Validate -> Fact 흐름을 고정한다.
3. `Single Source of Truth`
   - 분석/시각화는 `fact_values`와 `dashboard_snapshot`만 사용한다.
4. `Idempotent`
   - 키(`metric_id + obs_date`) 기반 업서트로 재실행해도 결과가 깨지지 않게 한다.

## 3) 범위 (오늘 기준 In-Scope)

1. Google Sheets 탭 구성 완료
   - `metric_catalog`
   - `staging_import`
   - `fact_values`
   - `validation_errors`
   - `dashboard_snapshot`
   - `run_log`
2. n8n 워크플로우 3개 기본 완성
   - `WF-01 Normalize_Validate_Upsert` (Manual)
   - `WF-02 Build_Dashboard_Snapshot` (Manual)
   - `WF-03 Sync_To_DB` (Manual, DB 사용 시)
3. 일 1회 스케줄 옵션만 준비
   - 기본 OFF
   - 필요 시 Cron 1회/일로 전환

## 4) 워크플로우 상세

### WF-01 Normalize_Validate_Upsert
- 기본 트리거: `Manual Trigger`
- 선택 트리거: `Cron (1/day, OFF by default)`
- 입력: `staging_import` 미처리 행
- 처리:
  1. `metric_catalog` 존재 여부 검증
  2. 날짜(`YYYY-MM-DD`) 정규화
  3. 숫자 파싱 및 NaN/빈값 검증
  4. 중복키 정리(`metric_id + obs_date`)
  5. 정상행 `fact_values` 업서트
  6. 오류행 `validation_errors` 기록
  7. `staging_import.status` 갱신
  8. `run_log` 기록

### WF-02 Build_Dashboard_Snapshot
- 기본 트리거: `Manual Trigger`
- 선택 트리거: `Cron (1/day, OFF by default)`
- 입력: `fact_values`
- 처리:
  1. 지표별 최신값 산출
  2. 1M/1Y 변화율 계산(가용 데이터 기준)
  3. `dashboard_snapshot` 전체 갱신
  4. `run_log` 기록

### WF-03 Sync_To_DB (선택)
- 기본 트리거: `Manual Trigger`
- 선택 트리거: `Cron (1/day, OFF by default)`
- 입력: `fact_values` 중 미동기화 또는 변경 행
- 처리:
  1. DB upsert
  2. `synced_at` 업데이트
  3. 실패 시 재시도 대상 분리
  4. `run_log` 기록

## 5) 가장 빠른 데이터 적재 절차

1. 소스 CSV 다운로드 후 최소 컬럼만 맞춘다.
   - `metric_id, obs_date_raw, value_raw, note`
2. `staging_import` 탭에 붙여넣는다.
3. n8n에서 `WF-01`을 수동 실행한다.
4. `validation_errors`를 확인해 오류행만 수정 후 재실행한다.
5. `WF-02`를 수동 실행해 대시보드용 스냅샷을 갱신한다.
6. DB 사용 시 `WF-03` 수동 실행한다.

## 6) 데이터 표준

1. 날짜: `YYYY-MM-DD`
2. 단위 예시:
   - 금리: `%`
   - 환율: `KRW/USD`
   - 지수: `INDEX`
   - 금1돈: `KRW/1DON` (또는 `KRW/3.75g`)
3. 유니크 키: `metric_id + obs_date`
4. 권장 메타:
   - `source`
   - `load_batch_id`
   - `updated_at`

### Core 기본 지표(metric_id) 권장

- 한국 기준금리: `KR_BASE_RATE`
- 원/달러환율: `FX_USDKRW`
- 코스피지수: `IDX_KOSPI`
- 소비자물가지수: `KR_CPI`
- 금1돈: `CMDTY_GOLD_1DON`

## 7) Definition of Done

1. 샘플 지표 최소 5개(한국 기준금리(`KR_BASE_RATE`), 원/달러환율(`FX_USDKRW`), 코스피지수(`IDX_KOSPI`), 소비자물가지수(`KR_CPI`), 금1돈(`CMDTY_GOLD_1DON`)) 적재 성공
2. 오류행이 `validation_errors`로 분리되는 것 확인
3. 스냅샷 갱신 후 최신값/변화율 조회 가능
4. 모든 워크플로우가 기본 `Manual`로 실행됨
5. 스케줄은 `OFF` 상태이며, 필요 시 하루 1회로 전환 가능
