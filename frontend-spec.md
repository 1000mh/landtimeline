# 프론트엔드 구성 명세서 (병렬 작업용)

## 1. 문서 목적

이 문서는 프론트엔드 팀이 백엔드 구현과 병렬로 작업할 수 있도록 화면 구성, 상태 모델, 데이터 계약, 완료 기준을 고정하기 위한 명세다.

핵심 목적:
1. 백엔드 API 완성 전에도 프론트 개발이 멈추지 않게 한다.
2. 메인 화면을 `타임라인 중심`으로 일관되게 구현한다.
3. 연동 시점에 데이터 필드 불일치로 인한 재작업을 줄인다.

## 2. 범위

포함:
1. 메인 타임라인 화면 IA
2. 컴포넌트 구조
3. 상태/상호작용 규칙
4. 백엔드 데이터 계약
5. 반응형/접근성/성능 기준
6. 프론트 완료 기준(Definition of Done)

제외:
1. 백엔드 구현 상세
2. n8n 노드 구현 상세
3. DB 스키마 마이그레이션 상세

## 3. 메인 화면 구성 (타임라인 중심)

## 3.1 레이아웃
1. 상단 컨트롤 바
   - 기간 선택: `1Y`, `5Y`, `전체`
   - 지표 필터: 멀티 선택(검색/프리셋/분야 토글)
     - 기본 프리셋(`Core`)은 첫 진입 시 자동 ON
       - Core 기본 세트: 한국 기준금리(`KR_BASE_RATE`), 원/달러환율(`FX_USDKRW`), 코스피지수(`IDX_KOSPI`), 소비자물가지수(`KR_CPI`), 금1돈(`CMDTY_GOLD_1DON`)
     - 분야(카테고리) ON 시 해당 분야의 기본 지표가 자동 ON(밀도 제어)
   - 기준 단위 표시 토글
2. 타임라인 눈금 바
   - 가로 기준선 1개
   - 연도 큰 눈금, 월 작은 눈금
   - 현재 선택 월 하이라이트
3. 지표 레인 영역
   - 지표별 1레인(세로 스택)
   - 월 단위 마커 배치
   - 색상: 상승/하락, 크기: 변화폭
4. 상세 패널
   - 선택 월 기준 지표 값 목록
   - 선택 지표 미니 추이
   - 데이터 기준일/출처/갱신시각
5. 상태/품질 패널
   - 마지막 성공 실행 시각
   - 오류 건수
   - 수동 새로고침 액션

## 3.2 추천 표현 방식
단일 가로선에 모든 지표를 얹는 방식은 겹침이 심하므로, `상단 공통 시간축 + 하단 지표별 레인` 구조를 기본으로 채택한다.

## 4. 컴포넌트 구조

1. `TimelinePage`
   - 페이지 컨테이너
   - 하위 컴포넌트에 상태 전달
2. `TimelineToolbar`
   - 기간/지표 필터 제어
3. `TimelineRuler`
   - 연/월 눈금 렌더링
   - 선택 구간 하이라이트
4. `MetricLaneList`
   - 표시 지표 목록 렌더링
5. `MetricLaneRow`
   - 개별 지표의 월별 마커 렌더링
6. `MetricPointTooltip`
   - 포인터 오버 시 값/증감 표시
7. `MonthDetailPanel`
   - 선택 월의 지표 상세 카드
8. `DataStatusPanel`
   - 실행 상태, 오류, 갱신시각 표시

## 5. 상태 모델

## 5.1 전역 상태
1. `selectedRange`: `1Y | 5Y | ALL`
2. `selectedCategories`: `string[]` (분야/카테고리 필터)
3. `selectedMetrics`: `string[]`
4. `selectedMonth`: `YYYY-MM | null`
5. `hoverMonth`: `YYYY-MM | null`
6. `loading`: `boolean`
7. `error`: `null | string`
8. `lastUpdatedAt`: `ISO datetime`

## 5.2 파생 상태
1. `visibleMonths`: range 기준 월 배열
2. `visibleSeries`: 필터 후 지표 시계열
3. `monthDetailRows`: 선택 월 상세 행
4. `statusSummary`: 성공/오류 집계

## 5.3 상태 전이 규칙
1. 기간 변경 시 `selectedMonth`가 범위 밖이면 최근 월로 자동 이동
2. 지표 필터 결과가 0개면 빈 상태 UI 표시
3. 첫 진입(또는 선택 지표 0개) 시 `Core` 기본 지표 세트를 자동 ON
   - Core 기본 세트: 한국 기준금리(`KR_BASE_RATE`), 원/달러환율(`FX_USDKRW`), 코스피지수(`IDX_KOSPI`), 소비자물가지수(`KR_CPI`), 금1돈(`CMDTY_GOLD_1DON`)
4. 분야(카테고리) ON 시 해당 분야의 기본 지표만 자동 ON(분야별 상위 K개 등으로 밀도 제한)
5. 데이터 로딩 중 컨트롤 비활성화 여부는 유지하되, 이전 화면은 보존

## 6. 데이터 계약 (프론트-백엔드 인터페이스)

## 6.1 스냅샷 데이터
용도:
1. 초기 렌더링
2. 상단 카드/상세 패널 기본값

필드:
1. `metric_id: string`
2. `metric_name_ko: string`
3. `category_id: string | null` (권장)
4. `category_name_ko: string | null` (권장)
5. `default_on: boolean | null` (권장, 기본 지표 세트 구성용)
6. `default_rank: number | null` (권장, 분야별 기본 ON 우선순위)
7. `latest_date: YYYY-MM-DD`
8. `latest_value: number`
9. `change_1m_pct: number | null`
10. `change_1y_pct: number | null`
11. `unit: string`
12. `updated_at: ISO datetime`

## 6.2 시계열 데이터
용도:
1. 타임라인 레인 렌더링
2. 툴팁/상세 계산

필드:
1. `metric_id: string`
2. `category_id: string | null` (옵션)
3. `obs_date: YYYY-MM-DD`
4. `value: number`
5. `unit: string`
6. `source: string`
7. `is_provisional: boolean | null`

## 6.5 카테고리/프리셋 표준(권장)

목적:
1. 프론트 필터(분야 토글)와 백엔드/시트 메타를 일치시킨다.
2. 첫 진입 기본값(`Core`)을 데이터로 제어할 수 있게 한다.

### 6.5.1 category_id 권장 값

1. `RATES` (금리)
2. `FX` (환율)
3. `EQUITY` (주식)
4. `INFLATION` (물가)
5. `COMMODITY` (원자재)

### 6.5.2 Core 프리셋(기본 ON) 권장 매핑

1. 한국 기준금리: `KR_BASE_RATE` / category_id=`RATES` / unit=`%`
2. 원/달러환율: `FX_USDKRW` / category_id=`FX` / unit=`KRW/USD`
3. 코스피지수: `IDX_KOSPI` / category_id=`EQUITY` / unit=`INDEX`
4. 소비자물가지수: `KR_CPI` / category_id=`INFLATION` / unit=`INDEX`
5. 금1돈: `CMDTY_GOLD_1DON` / category_id=`COMMODITY` / unit=`KRW/1DON` (또는 `KRW/3.75g`)

## 6.3 실행 상태 데이터
용도:
1. 상태 패널 표시
2. 운영 인지

필드:
1. `workflow_name: string`
2. `status: SUCCESS | FAILED | PARTIAL`
3. `start_at: ISO datetime`
4. `end_at: ISO datetime`
5. `success_rows: number`
6. `error_rows: number`

## 6.4 오류 요약 데이터
용도:
1. 품질 이슈 표시
2. 재처리 유도

필드:
1. `load_batch_id: string`
2. `error_count: number`
3. `latest_error_at: ISO datetime`

## 7. 병렬 개발 전략

## 7.1 프론트 선행 작업
1. 고정 목업 데이터로 모든 컴포넌트 UI 먼저 완성
2. 상태 전이와 상호작용(필터/선택/툴팁) 먼저 완성
3. 데이터 어댑터 계층으로 API 연결부 분리

## 7.2 백엔드와의 연계 지점
1. 데이터 키 명세 고정: `metric_id`, `obs_date`, `value`
2. 날짜 포맷 고정: `YYYY-MM-DD`
3. 월 버킷 규칙 고정: 프론트에서 `YYYY-MM` 그룹 처리
4. 누락값 규칙 고정: `0`이 아닌 `null` 사용

## 7.3 병렬 진행 체크포인트
1. 체크포인트 A
   - 프론트: 목업 기반 화면 완성
   - 백엔드: 샘플 응답 1세트 제공
2. 체크포인트 B
   - 프론트: 어댑터 연결 완료
   - 백엔드: 필드명/타입 동결
3. 체크포인트 C
   - 프론트: 운영 상태 패널 연결
   - 백엔드: run_log 요약 공급

## 8. 상호작용 명세

1. 월 마커 hover
   - 모든 레인에 공통 세로 가이드 표시
   - 툴팁에 선택 지표 값/변화율 표시
2. 월 마커 click
   - `selectedMonth` 고정
   - 상세 패널 업데이트
3. 지표 필터 변경
   - 레인 즉시 재렌더링
   - 선택 지표가 사라지면 첫 지표 자동 선택
4. 수동 갱신 버튼
   - 실행 중 로딩 상태 표시
   - 완료 후 스냅샷 재조회

## 9. 반응형 기준

1. 데스크톱
   - 좌: 레인 영역, 우: 상세 패널
2. 태블릿
   - 상: 레인, 하: 상세 패널
3. 모바일
   - 가로 스크롤 타임라인
   - 상세 패널은 하단 시트 형태
   - 지표명 열 스티키 유지

## 10. 접근성 기준

1. 키보드만으로 기간/지표/월 선택 가능
2. 툴팁 정보는 포커스 상태에서도 읽기 가능
3. 색상 외에 아이콘/텍스트로 상승/하락 구분
4. 대비 기준 충족(텍스트와 배경 명도 대비 유지)

## 11. 성능 기준

1. 초기 렌더링 목표: 2초 이내(스냅샷 기반)
2. 지표 10개, 10년 데이터 기준 스크롤/호버 끊김 최소화
3. 필요 시 월 단위 가상화 또는 캔버스 렌더링 고려

## 12. 오류 처리 기준

1. 스냅샷 조회 실패
   - 전체 오류 배너 + 재시도 버튼
2. 시계열 일부 실패
   - 실패 지표만 비활성 표시
3. 데이터 없음
   - 빈 상태 화면 + 입력 가이드 노출
4. 수동 실행 실패
   - 실패 원인과 마지막 성공 시각 동시 표시

## 13. 프론트 Definition of Done

1. 메인 타임라인 화면이 목업 데이터 기준 완전 동작
2. 실제 데이터 연결 후 필터/선택/상세 패널이 정상 동작
3. 상태 패널에 최신 실행 정보가 반영
4. 오류/빈 상태/로딩 상태가 모두 정의대로 표현
5. 모바일/데스크톱에서 핵심 기능 동일하게 사용 가능

## 14. 승인 후 구현 순서 (코드 착수 시)

1. UI 골격과 컴포넌트 생성
2. 상태 관리와 상호작용 구현
3. 어댑터 계층 연결
4. 상태 패널/오류 처리 연결
5. 성능/접근성 보완

주의:
코드 작성 단계에서 모든 주석은 한글로만 작성한다.
