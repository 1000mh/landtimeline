# metric-values staging

이 폴더의 `.csv` 파일은 파이프라인 실행 시 자동으로 읽힌다.

## 필수 컬럼

- `metric_id`
- `obs_date`
- `value`

## 선택 컬럼

- `source`
- `source_code`
- `is_provisional`
- `load_batch_id`

## 규칙

- `obs_date`는 `YYYY-MM` 또는 `YYYY-MM-DD`
- 같은 `metric_id + obs_date`가 여러 번 들어오면 마지막 행이 이긴다
- 파일명은 기본 `load_batch_id`로 사용된다

## 예시

```csv
metric_id,obs_date,value,source,source_code,is_provisional,load_batch_id
APT_SEOUL_SALE_IDX,2026-04,147.2,한국부동산원 R-ONE,RONE,false,2026-04-manual
KR_BASE_RATE,2026-04-01,2.50,한국은행,BOK,false,2026-04-manual
```
