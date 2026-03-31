# 부동산 데이터 운영 구조 + 배치 전략

## 1. 목적

이 문서는 현재 화면에 표출되는 부동산 타임라인 데이터를 `지속적으로 관리 가능한 상태`로 유지하기 위한 운영 기준이다.

이 저장소에서는 이미 프론트가 아래 계약을 사용한다.

- `metrics`: 지표 카탈로그
- `governments`: 정부 구간
- `events`: 정책 이벤트
- `series`: 월별 시계열
- `event_impacts`: 정책 전후 반응 스냅샷
- `snapshots`: 화면 요약 카드

이제부터는 이 계약을 기준으로 `seed -> staging -> normalized -> publish` 단계를 고정한다.

---

## 2. 현재 저장소 기준 정리 원칙

### 2.1 코드 안에서 관리하는 seed 데이터

현재 화면용 seed 데이터는 아래처럼 분리한다.

- `src/data/realEstateSeed/metrics.ts`
- `src/data/realEstateSeed/governments.ts`
- `src/data/realEstateSeed/events-foundation.ts`
- `src/data/realEstateSeed/events-modern.ts`
- `src/data/realEstateSeed/events-future.ts`
- `src/data/realEstateSeed/events.ts`
- `src/data/realEstateSeed/datasetFactory.ts`
- `src/data/realEstateSeed/validation.ts`

이 구조의 의미는 다음과 같다.

1. `지표 추가`는 `metrics.ts`만 수정한다.
2. `정부 교체/전환기 추가`는 `governments.ts`만 수정한다.
3. `정책 이벤트 추가`는 해당 시대 파일에만 append 한다.
4. `화면 계산 로직`은 `datasetFactory.ts`에서만 관리한다.
5. `중복/참조 오류`는 `validation.ts`가 즉시 잡는다.

### 2.2 seed 데이터에서 반드시 지키는 키

- `metric_id`
- `government_id`
- `event_id`
- 시계열 유니크 키: `metric_id + obs_date`
- 향후 운영 유니크 키 권장: `metric_id + region_scope + obs_date`

### 2.3 현재 seed에 추가한 운영 메타데이터

`MetricCatalogRow`

- `frequency`
- `source_code`
- `region_scope`

`SeriesRow`

- `source_code`
- `frequency`
- `load_batch_id`
- `updated_at`

`PolicyEvent`

- `event_status`

이 메타데이터를 넣은 이유는 `보여주는 데이터`와 `운영 배치 기준`을 같은 객체에서 보게 만들기 위해서다.

---

## 3. 추천 데이터 계층

실제 운영은 아래 4계층으로 가져가는 것이 가장 안정적이다.

### Layer 1. Seed / Source Registry

역할:

- 어떤 지표를 관리하는지
- 어떤 정부/이벤트를 보여주는지
- 어떤 출처와 갱신 주기를 갖는지

저장 대상:

- `metric_catalog`
- `government_terms`
- `policy_events`
- `source_registry`

운영 규칙:

- 사람 검수 중심
- 변경 이력은 append 또는 PR 단위로 남김
- 정책 이벤트는 `PUBLISHED`와 `SCHEDULED`를 구분

### Layer 2. Staging

역할:

- 외부에서 들어온 원본 데이터 임시 적재
- 날짜/단위/숫자 오류를 여기서 걸러냄

권장 테이블:

- `staging_metric_import`
- `staging_policy_import`
- `validation_errors`

운영 규칙:

- 원본 열은 버리지 않음
- `load_batch_id` 필수
- 수동 재실행 가능

### Layer 3. Normalized Facts

역할:

- 프론트와 분석이 신뢰하는 단일 진실 원천

권장 테이블:

- `fact_metric_values`
- `dim_metric_catalog`
- `dim_government_terms`
- `dim_policy_events`

핵심 규칙:

- `fact_metric_values` 업서트 키는 최소 `metric_id + obs_date`
- 지역이 늘어나면 즉시 `metric_id + region_id + obs_date`로 승격
- 값이 늦게 수정되는 지표는 `is_provisional`, `updated_at`, `load_batch_id`를 유지

### Layer 4. Publish / Frontend Snapshot

역할:

- 프론트가 빠르게 읽는 가공본

권장 산출물:

- `dashboard_snapshot`
- `event_impact_snapshot`
- `frontend_dataset.json` 또는 API payload

운영 규칙:

- publish 계층은 재생성 가능해야 함
- 상위 fact가 바뀌면 전체 또는 대상만 다시 빌드
- 프론트는 가능하면 publish 계층만 읽음

---

## 4. 배치 전략

핵심 원칙은 `수동 우선 + 재실행 안전 + 월별 배치 최적화`다.

### 4.1 배치 종류

1. `Batch-A Seed Validate`
   - 목적: seed 데이터 무결성 검사
   - 입력: `metrics`, `governments`, `events`
   - 출력: 실패 시 즉시 중단
   - 실행 시점: PR/배포 전 매번

2. `Batch-B Metric Ingest`
   - 목적: 외부 월간 지표 적재
   - 입력: `staging_metric_import`
   - 처리: 날짜 정규화, 숫자 파싱, source 검증, 업서트
   - 출력: `fact_metric_values`, `validation_errors`
   - 실행 시점: 월간 통계 발표 직후 또는 수동 백필

3. `Batch-C Policy Event Ingest`
   - 목적: 정책 이벤트 추가/수정 반영
   - 입력: `policy_events` seed 또는 staging
   - 처리: 정부 매핑 검증, 중복 검증, 상태(`PUBLISHED`/`SCHEDULED`) 검증
   - 출력: `dim_policy_events`
   - 실행 시점: 정책 발표 시마다

4. `Batch-D Derived Rebuild`
   - 목적: 이벤트 전후 반응, 요약 스냅샷 재생성
   - 입력: `fact_metric_values`, `dim_policy_events`
   - 출력: `event_impact_snapshot`, `dashboard_snapshot`
   - 실행 시점: Batch-B 또는 Batch-C 성공 직후

5. `Batch-E Frontend Publish`
   - 목적: 프론트가 읽는 publish payload 생성
   - 입력: `dashboard_snapshot`, `event_impact_snapshot`, seed metadata
   - 출력: `frontend_dataset`
   - 실행 시점: Derived Rebuild 성공 직후

### 4.2 배치 실행 순서

정책만 추가할 때:

1. Seed Validate
2. Policy Event Ingest
3. Derived Rebuild
4. Frontend Publish

월간 지표만 갱신할 때:

1. Metric Ingest
2. Derived Rebuild
3. Frontend Publish

백필과 신규 지표 추가가 함께 있을 때:

1. Seed Validate
2. Metric Catalog 반영
3. 과거 구간 Backfill Ingest
4. Derived Rebuild
5. Frontend Publish

---

## 5. 기간별 추가/업데이트 전략

### 5.1 월간 데이터 업데이트

권장 방식:

- 매월 `obs_date`가 닫힌 뒤 그 달 데이터를 1회 적재
- 잠정치가 있는 경우 `is_provisional=true`
- 확정치가 나오면 같은 키로 재업서트

중요 포인트:

- `append`가 아니라 `upsert`
- `load_batch_id`로 어떤 실행이 값을 바꿨는지 추적
- `updated_at`으로 최신 반영 시점 확인

### 5.2 과거 기간 백필

권장 방식:

- 연도 또는 월 구간 단위로 나눠서 적재
- 예: `2003-01 ~ 2007-12`, `2008-01 ~ 2012-12`

이유:

- 검증 실패 범위를 작게 유지
- 재실행 시 영향 범위를 통제
- 출처별 누락 확인이 쉬움

### 5.3 신규 지표 추가

순서:

1. `metric_catalog`에 지표 추가
2. `frequency`, `source_code`, `region_scope` 정의
3. 과거 백필 적재
4. snapshot/event impact 반영 여부 결정
5. 기본 노출 여부(`default_on`, `default_rank`) 조정

주의:

- 지역을 metric ID에 계속 박아 넣으면 관리가 금방 어려워진다.
- 서울/전국 외 지역을 늘릴 계획이면 `region_id` 차원을 분리하는 시점이 바로 다음 단계다.

### 5.4 신규 정책 이벤트 추가

순서:

1. 해당 정부 파일에 이벤트 추가
2. `focus_metric_ids` 검토
3. `event_status` 자동 산출 또는 명시
4. Seed Validate 실행
5. Derived Rebuild

주의:

- 미래 일정은 `SCHEDULED`
- 이미 발표된 정책은 `PUBLISHED`
- 발표일이 정부 임기 밖이면 배치에서 막아야 함

---

## 6. 추천 배포 전략

### 6.1 지금 단계

현재 저장소에서는 아래 방식이 가장 현실적이다.

1. seed 데이터는 Git으로 관리
2. 외부 수집/월간 적재는 Google Sheets 또는 DB staging 사용
3. 배치 성공 후 프론트 publish payload만 교체

### 6.2 다음 단계

데이터가 더 늘어나면 아래 순서로 이동한다.

1. `Google Sheets` -> 운영 staging
2. `fact_metric_values` -> DB
3. `dashboard_snapshot`, `event_impact_snapshot` -> DB materialized view 또는 generated table
4. 프론트는 `/api/timeline-dataset`만 조회

이 순서를 추천하는 이유:

- 화면 구조는 유지 가능
- 수집/정제/게시 책임을 분리 가능
- 기간별 재처리 비용을 줄일 수 있음

---

## 7. 이 저장소에서 바로 운영할 때의 체크리스트

배포 전:

1. `metrics`, `governments`, `events` 검증 통과
2. 중복 ID 없음
3. 이벤트 날짜와 정부 구간 일치
4. `focus_metric_ids`가 모두 실제 지표를 참조
5. 미래 이벤트는 `SCHEDULED`
6. publish 기준 `last_updated_at` 갱신

월간 업데이트 때:

1. 신규 월 데이터 적재
2. 잠정치 여부 확인
3. snapshot 재생성
4. 이벤트 전후 카드 재생성
5. 프론트 publish

---

## 8. 결론

이 프로젝트에서 데이터를 오래 관리하려면 핵심은 세 가지다.

1. `정적 메타(seed)`와 `월간 사실값(fact)`을 분리한다.
2. 모든 업데이트는 `load_batch_id` 기준으로 추적한다.
3. 프론트는 항상 `publish 계층`만 읽게 한다.

현재 저장소는 그 출발점으로 정리되어 있다.

- seed 데이터는 파일 단위로 분리됨
- 이벤트/지표 참조 무결성 검증이 추가됨
- 월간 추가, 백필, 신규 지표/정책 추가에 대한 배치 순서가 고정됨

다음 구현 우선순위는 `fact_metric_values + dashboard_snapshot + event_impact_snapshot`를 Google Sheets 또는 DB에 연결하는 것이다.

---

## 9. 현재 저장소에서 실행하는 명령

seed만 검증할 때:

```bash
npm run pipeline:validate
```

정규화 + publish까지 한 번에 돌릴 때:

```bash
npm run pipeline:real-estate
```

입력 경로:

- `storage/real-estate/staging/metric-values/*.csv`
- `storage/real-estate/staging/policy-events/*.json`

출력 경로:

- `storage/real-estate/normalized/metric-catalog.json`
- `storage/real-estate/normalized/government-terms.json`
- `storage/real-estate/normalized/policy-events.json`
- `storage/real-estate/normalized/fact-metric-values.json`
- `storage/real-estate/normalized/dashboard-snapshot.json`
- `storage/real-estate/normalized/event-impacts.json`
- `storage/real-estate/normalized/validation-errors.json`
- `storage/real-estate/normalized/run-log.json`
- `public/data/timeline-dataset.json`
