# Google Sheets 설정 문서 (MVP 재현용)

본 문서는 **나중에 동일한 Google Sheets를 다시 만들 수 있도록** 탭 구성/컬럼/기본값(Core 세트)을 고정한다.

전제:
- 데이터 적재/정규화/스냅샷 생성은 `readme.md`의 `WF-01/WF-02` 흐름을 따른다.
- 프론트가 사용하는 표준 데이터는 `fact_values`, `dashboard_snapshot`이다.

---

## 1) 시트 생성(1회)

1. Google Drive에서 새 스프레드시트 생성
2. 파일명 권장: `timeline1000-data` (원하는 이름 사용 가능)
3. 아래 탭을 **정확한 이름**으로 생성한다.

### 1.1 탭 목록(필수)

1. `metric_catalog`
2. `staging_import`
3. `fact_values`
4. `validation_errors`
5. `dashboard_snapshot`
6. `run_log`

> 팁: 각 탭은 1행을 헤더로 쓰고 `보기 → 고정 → 1행`을 적용한다.

---

## 2) 탭별 스키마(컬럼 표준)

아래 컬럼명은 워크플로우/프론트 계약과 호환되도록 설계됐다.  
*(가능하면 컬럼명을 그대로 사용 권장)*

### 2.0 metric_id 네이밍 규칙(권장)

- 전부 대문자 + `_` 사용(공백/하이픈 금지)
- 도메인 prefix로 확장:
  - `KR_`(한국), `FX_`(환율), `IDX_`(지수), `CMDTY_`(원자재) 등
- 예시(Core):
  - `KR_BASE_RATE`, `FX_USDKRW`, `IDX_KOSPI`, `KR_CPI`, `CMDTY_GOLD_1DON`

### 2.1 `metric_catalog` (지표 사전/메타)

역할:
- 지표 ID/표기명/단위/카테고리/기본 ON 여부를 관리한다.
- `Core` 기본세트가 **여기**에 기본 입력된다.

컬럼(권장):
1. `metric_id` (TEXT, PK)
2. `metric_name_ko` (TEXT)
3. `category_id` (TEXT; `RATES|FX|EQUITY|INFLATION|COMMODITY`)
4. `unit` (TEXT; 예: `%`, `KRW/USD`, `INDEX`, `KRW/1DON`)
5. `frequency` (TEXT; 예: `MONTHLY` 또는 `DAILY`)
6. `default_on` (BOOLEAN; `TRUE/FALSE`)
7. `default_rank` (NUMBER; 낮을수록 우선)
8. `source_hint` (TEXT; 예: FRED/BOK/KOSIS 등 메모)
9. `active` (BOOLEAN; 운영 중 여부)
10. `note` (TEXT)

필수 규칙:
- `metric_id`는 중복 불가(유니크).
- 프론트 기본값은 `default_on=TRUE` + `default_rank`로 제어 가능.

#### 2.1.1 category_id 권장 값
- `RATES`(금리), `FX`(환율), `EQUITY`(주식), `INFLATION`(물가), `COMMODITY`(원자재)

#### 2.1.2 헤더 템플릿(복사/붙여넣기)

아래 한 줄을 `metric_catalog` 탭의 1행 A1에 붙여넣으면 된다(탭 구분).

```
metric_id	metric_name_ko	category_id	unit	frequency	default_on	default_rank	source_hint	active	note
```

---

### 2.2 `staging_import` (원본 입력 스테이징)

역할:
- 사용자가 붙여넣는 “원본/임시” 입력 테이블.
- WF-01이 여기서 읽고 검증 후 `fact_values`로 업서트한다.

컬럼(최소 필수 입력):
1. `load_batch_id` (TEXT; 배치 식별자, 예: `20260303-01`)
2. `metric_id` (TEXT; `metric_catalog.metric_id` 참조)
3. `obs_date_raw` (TEXT; 원본 날짜, 형식 자유)
4. `value_raw` (TEXT; 원본 값, 형식 자유)
5. `source` (TEXT; 선택)
6. `note` (TEXT; 선택)

컬럼(워크플로우가 채우는 영역, 권장):
7. `status` (TEXT; `NEW|OK|ERROR|DONE`)
8. `obs_date` (DATE; 정규화된 `YYYY-MM-DD`)
9. `value` (NUMBER; 파싱된 숫자)
10. `error_code` (TEXT; 선택)
11. `error_message` (TEXT; 선택)
12. `processed_at` (DATETIME; 선택)

권장 규칙:
- 사용자가 입력하는 건 1~6 컬럼까지만으로도 시작 가능.
- `load_batch_id`는 같은 배치 재실행/추적에 유용(Manual First에 특히 도움).

#### 2.2.1 헤더 템플릿(복사/붙여넣기)

```
load_batch_id	metric_id	obs_date_raw	value_raw	source	note	status	obs_date	value	error_code	error_message	processed_at
```

---

### 2.3 `fact_values` (정규화된 팩트 테이블)

역할:
- 표준 키 `metric_id + obs_date`로 유지되는 최종 시계열 테이블.
- 프론트/대시보드에서 신뢰하는 1차 데이터.

컬럼(권장):
1. `metric_id` (TEXT)
2. `obs_date` (DATE; `YYYY-MM-DD`)
3. `value` (NUMBER)
4. `unit` (TEXT)
5. `source` (TEXT)
6. `is_provisional` (BOOLEAN; 선택)
7. `load_batch_id` (TEXT; 선택)
8. `updated_at` (DATETIME; ISO 권장)

필수 규칙:
- 유니크 키: `metric_id + obs_date` (업서트 기준)
- 결측은 `0`이 아니라 `null`로 유지

#### 2.3.1 헤더 템플릿(복사/붙여넣기)

```
metric_id	obs_date	value	unit	source	is_provisional	load_batch_id	updated_at
```

---

### 2.4 `validation_errors` (검증 오류 로그)

역할:
- WF-01 검증 실패 행을 분리 저장한다.

컬럼(권장):
1. `load_batch_id` (TEXT)
2. `metric_id` (TEXT)
3. `obs_date_raw` (TEXT)
4. `value_raw` (TEXT)
5. `error_code` (TEXT)
6. `error_message` (TEXT)
7. `created_at` (DATETIME)
8. `note` (TEXT; 선택)

#### 2.4.1 헤더 템플릿(복사/붙여넣기)

```
load_batch_id	metric_id	obs_date_raw	value_raw	error_code	error_message	created_at	note
```

---

### 2.5 `dashboard_snapshot` (대시보드/프론트 스냅샷)

역할:
- WF-02가 `fact_values`를 집계해 “지표별 최신값/변화율”을 만든다.
- 프론트 초기 렌더링/상세 패널 기본값에 사용한다.

컬럼(권장; `frontend-spec.md` 계약과 정합):
1. `metric_id` (TEXT)
2. `metric_name_ko` (TEXT)
3. `category_id` (TEXT; 선택)
4. `latest_date` (DATE; `YYYY-MM-DD`)
5. `latest_value` (NUMBER)
6. `change_1m_pct` (PERCENT; 선택)
7. `change_1y_pct` (PERCENT; 선택)
8. `unit` (TEXT)
9. `updated_at` (DATETIME; ISO)

운영 팁:
- 이 탭은 WF-02가 **전체 갱신**하는 방식이 가장 단순하다.

#### 2.5.1 헤더 템플릿(복사/붙여넣기)

```
metric_id	metric_name_ko	category_id	latest_date	latest_value	change_1m_pct	change_1y_pct	unit	updated_at
```

---

### 2.6 `run_log` (실행 로그)

역할:
- WF 실행 상태/성공/오류 집계를 남긴다(운영 인지용).

컬럼(권장):
1. `workflow_name` (TEXT; 예: `WF-01 Normalize_Validate_Upsert`)
2. `status` (TEXT; `SUCCESS|FAILED|PARTIAL`)
3. `start_at` (DATETIME; ISO)
4. `end_at` (DATETIME; ISO)
5. `success_rows` (NUMBER)
6. `error_rows` (NUMBER)
7. `message` (TEXT; 선택)

#### 2.6.1 헤더 템플릿(복사/붙여넣기)

```
workflow_name	status	start_at	end_at	success_rows	error_rows	message
```

---

## 3) Core 기본세트(초기 입력)

아래 5개는 “첫 화면 자동 ON”을 위한 Core 세트다.

### 3.1 `metric_catalog`에 추가할 초기 행(권장)

| metric_id | metric_name_ko | category_id | unit | frequency | default_on | default_rank | active | source_hint | note |
|---|---|---|---|---|---:|---:|---:|---|---|
| KR_BASE_RATE | 한국 기준금리 | RATES | % | MONTHLY | TRUE | 1 | TRUE | (예: BOK/ECOS) |  |
| FX_USDKRW | 원/달러환율 | FX | KRW/USD | DAILY | TRUE | 2 | TRUE | (예: FRED/BOK) |  |
| IDX_KOSPI | 코스피지수 | EQUITY | INDEX | DAILY | TRUE | 3 | TRUE | (예: KRX) |  |
| KR_CPI | 소비자물가지수 | INFLATION | INDEX | MONTHLY | TRUE | 4 | TRUE | (예: KOSIS) |  |
| CMDTY_GOLD_1DON | 금1돈 | COMMODITY | KRW/1DON | DAILY | TRUE | 5 | TRUE | (예: 금 시세) | 단위 대안: KRW/3.75g |

> `default_rank`는 “자동 ON 우선순위”로 사용한다(화면이 좁을 때 상위만 먼저 켤 때 유용).

### 3.2 `staging_import` 입력 예시(선택)

아래는 “원/달러환율” 1행을 넣는 예시다(형식은 자유지만, `metric_id`만 정확하면 WF-01이 정규화한다).

| load_batch_id | metric_id | obs_date_raw | value_raw | source | note |
|---|---|---|---|---|---|
| 20260303-01 | FX_USDKRW | 2026-03-03 | 1325.50 | (예: FRED) |  |

---

## 4) 추천 시트 설정(사용성/오류 방지)

1. **헤더 고정/필터**
   - 각 탭 1행 고정 + 필터 생성
2. **데이터 유효성 검사**
   - `metric_catalog.category_id`: 목록 제한(`RATES,FX,EQUITY,INFLATION,COMMODITY`)
   - `staging_import.status`: 목록 제한(`NEW,OK,ERROR,DONE`) *(워크플로우가 쓴다면 선택)*
3. **서식**
   - `obs_date`, `latest_date`: 날짜 형식 `YYYY-MM-DD`
   - `%` 계열(change_1m_pct, change_1y_pct): 퍼센트 서식
4. **조건부 서식(선택)**
   - `staging_import.status=ERROR` 행 배경 붉은색
   - `validation_errors`는 행 배경 옅은 붉은색
