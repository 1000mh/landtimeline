# policy-events staging

이 폴더의 `.json` 파일은 파이프라인 실행 시 자동으로 읽힌다.

## 파일 형식

- 단일 객체
- 또는 객체 배열

## 필수 필드

- `event_id`
- `government_id`
- `event_name_ko`
- `announced_at`
- `policy_type`
- `policy_type_label`
- `target_region`
- `target_segment`
- `summary`
- `investor_takeaway`
- `importance_score`

## 선택 필드

- `effective_at`
- `revised_at`
- `source`
- `source_query`
- `source_url`
- `focus_metric_ids`
- `event_status`

## 예시

```json
[
  {
    "event_id": "EVT_20260415_SAMPLE",
    "government_id": "LEEJM",
    "event_name_ko": "샘플 주택공급 보완대책",
    "announced_at": "2026-04-15",
    "effective_at": "2026-04-15",
    "revised_at": null,
    "policy_type": "SUPPLY",
    "policy_type_label": "공급 보완",
    "target_region": "서울·수도권",
    "target_segment": "무주택 실수요자",
    "summary": "샘플 정책 이벤트다.",
    "investor_takeaway": "추가 공급정책이 실제 인허가로 이어지는지 확인한다.",
    "importance_score": 7,
    "source_query": "2026.04.15 샘플 주택공급 보완대책"
  }
]
```
