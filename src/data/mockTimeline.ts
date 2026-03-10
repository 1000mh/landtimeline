import type {
  ErrorSummaryRow,
  EventImpactRow,
  GovernmentTerm,
  MetricCatalogRow,
  PolicyEvent,
  SeriesRow,
  SnapshotRow,
  TimelineDataset,
  WorkflowStatusRow,
} from '../types';

const LAST_UPDATED_AT = '2026-03-10T09:12:00+09:00';

const METRICS: MetricCatalogRow[] = [
  {
    metric_id: 'APT_SEOUL_SALE_IDX',
    metric_name_ko: '서울 아파트 매매지수',
    category_id: 'PRICE',
    category_name_ko: '가격',
    default_on: true,
    default_rank: 1,
    unit: 'INDEX',
    accent: '#b35c3b',
    description: '정책 변화가 가장 빠르게 가격 기대에 반영되는 대표 매매 온도계',
    investor_focus: '정책 발표 직후 가장 먼저 확인할 코어 가격 지표',
  },
  {
    metric_id: 'APT_SEOUL_JEONSE_IDX',
    metric_name_ko: '서울 아파트 전세지수',
    category_id: 'PRICE',
    category_name_ko: '가격',
    default_on: true,
    default_rank: 2,
    unit: 'INDEX',
    accent: '#2e776d',
    description: '실수요 압력과 매매 대기수요가 전세로 얼마나 몰리는지 보여준다',
    investor_focus: '매매 전환 여력과 공급 체감 부족을 읽는 보조 지표',
  },
  {
    metric_id: 'APT_NATIONAL_SALE_IDX',
    metric_name_ko: '전국 아파트 매매지수',
    category_id: 'PRICE',
    category_name_ko: '가격',
    default_on: false,
    default_rank: 6,
    unit: 'INDEX',
    accent: '#a87d38',
    description: '서울과 전국의 온도차를 확인해 정책의 확산 범위를 읽는다',
    investor_focus: '서울 과열이 전국 확산인지 국지 반응인지 비교할 때 유용',
  },
  {
    metric_id: 'APT_SEOUL_TRX',
    metric_name_ko: '서울 아파트 거래량',
    category_id: 'TRANSACTION',
    category_name_ko: '거래',
    default_on: true,
    default_rank: 3,
    unit: '천건',
    accent: '#244f8a',
    description: '가격보다 먼저 바닥과 과열을 드러내는 거래 심리 지표',
    investor_focus: '정책 이후 실제 매수세가 들어왔는지 보는 선행 확인값',
  },
  {
    metric_id: 'APT_UNSOLD',
    metric_name_ko: '전국 미분양',
    category_id: 'SUPPLY',
    category_name_ko: '공급',
    default_on: true,
    default_rank: 4,
    unit: '만호',
    accent: '#6f5b9a',
    description: '공급 리스크와 지방발 스트레스가 시장 전반에 번지는 속도를 반영한다',
    investor_focus: '지방 미분양 확대가 신용경색과 정책 대응으로 이어지는지 점검',
  },
  {
    metric_id: 'APT_PERMITS',
    metric_name_ko: '주택 인허가',
    category_id: 'SUPPLY',
    category_name_ko: '공급',
    default_on: false,
    default_rank: 7,
    unit: '만호',
    accent: '#8a6f32',
    description: '정책이 발표된 뒤 실제 공급 파이프라인이 열렸는지 보는 선행 공급지표',
    investor_focus: '공급대책이 문서에 그치지 않고 인허가로 이어졌는지 확인',
  },
  {
    metric_id: 'APT_STARTS',
    metric_name_ko: '주택 착공',
    category_id: 'SUPPLY',
    category_name_ko: '공급',
    default_on: false,
    default_rank: 8,
    unit: '만호',
    accent: '#4b6b35',
    description: '인허가보다 한 단계 더 실제에 가까운 공급 체력 지표',
    investor_focus: 'PF와 사업성 이슈를 감안한 실공급 회복 여부 판단에 적합',
  },
  {
    metric_id: 'KR_BASE_RATE',
    metric_name_ko: '한국 기준금리',
    category_id: 'FINANCE',
    category_name_ko: '금융',
    default_on: true,
    default_rank: 5,
    unit: '%',
    accent: '#9a3d54',
    description: '부동산 할인율과 레버리지 비용을 바꾸는 가장 강한 금융 축',
    investor_focus: '정책보다 강하게 시장 레벨을 바꾸는 상위 매크로 변수',
  },
  {
    metric_id: 'HH_MORTGAGE_LOANS',
    metric_name_ko: '가계 주택담보대출',
    category_id: 'FINANCE',
    category_name_ko: '금융',
    default_on: false,
    default_rank: 9,
    unit: '조원',
    accent: '#5f517d',
    description: '규제 완화 이후 실제 신용 공급이 시장으로 흘러드는지 보여준다',
    investor_focus: '대출 규제 완화의 실효성과 유동성 복원을 읽는 후행 확인값',
  },
];

const GOVERNMENTS: GovernmentTerm[] = [
  {
    government_id: 'ROH',
    government_name_ko: '노무현 정부',
    president_name_ko: '노무현',
    start_date: '2003-02-25',
    end_date: '2008-02-24',
    accent: '#c96c43',
    tone: '참여정부',
    stance: '투기 억제와 거래 투명화, 보유세 강화 축이 강했던 시기',
  },
  {
    government_id: 'LEE',
    government_name_ko: '이명박 정부',
    president_name_ko: '이명박',
    start_date: '2008-02-25',
    end_date: '2013-02-24',
    accent: '#a27a3d',
    tone: 'MB정부',
    stance: '거래 정상화와 보금자리 공급 확대, 규제 완화가 혼재한 시기',
  },
  {
    government_id: 'PARK',
    government_name_ko: '박근혜 정부',
    president_name_ko: '박근혜',
    start_date: '2013-02-25',
    end_date: '2017-03-10',
    accent: '#6d8c4b',
    tone: '박근혜정부',
    stance: '주택시장 정상화와 규제 완화를 통해 거래 회복을 노린 구간',
  },
  {
    government_id: 'TRANSITION_2017',
    government_name_ko: '권한대행 전환기',
    president_name_ko: '전환기',
    start_date: '2017-03-11',
    end_date: '2017-05-09',
    accent: '#8a8680',
    tone: '전환기',
    stance: '정책 공백과 기대 전환이 동시에 나타난 구간',
    is_transition: true,
  },
  {
    government_id: 'MOON',
    government_name_ko: '문재인 정부',
    president_name_ko: '문재인',
    start_date: '2017-05-10',
    end_date: '2022-05-09',
    accent: '#3b6eaa',
    tone: '문재인정부',
    stance: '수요 억제, 규제지역, 임대차 보호, 공급 보완이 겹친 강규제 구간',
  },
  {
    government_id: 'YOON',
    government_name_ko: '윤석열 정부',
    president_name_ko: '윤석열',
    start_date: '2022-05-10',
    end_date: '2025-04-04',
    accent: '#6f4ba0',
    tone: '윤석열정부',
    stance: '규제 완화와 공급 속도전, 전세사기 대응이 동시 전개된 구간',
  },
  {
    government_id: 'TRANSITION_2025',
    government_name_ko: '권한대행 전환기',
    president_name_ko: '전환기',
    start_date: '2025-04-05',
    end_date: '2025-06-03',
    accent: '#8a8680',
    tone: '전환기',
    stance: '탄핵 이후 정책 기대와 관망 심리가 교차한 전환 구간',
    is_transition: true,
  },
  {
    government_id: 'LEEJM',
    government_name_ko: '이재명 정부',
    president_name_ko: '이재명',
    start_date: '2025-06-04',
    end_date: null,
    accent: '#a74453',
    tone: '이재명정부',
    stance: '공급 확대와 도심 정비 속도전, 시장 안정 장치를 병행하는 초기 구간',
  },
];

const EVENTS: PolicyEvent[] = [
  {
    event_id: 'EVT_2005_831',
    government_id: 'ROH',
    event_name_ko: '8.31 부동산정책',
    announced_at: '2005-08-31',
    effective_at: '2005-09-01',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '세제·투기억제',
    target_region: '전국·수도권',
    target_segment: '다주택자·투기수요',
    summary: '보유세 강화, 거래 투명화, 공급 확대를 한 묶음으로 내놓은 참여정부 대표 대책.',
    investor_takeaway: '보유세와 거래 규제가 동시에 강화되는 국면에서는 거래량과 투자심리가 먼저 식는지 확인해야 한다.',
    importance_score: 10,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=8.31%20부동산정책',
    focus_metric_ids: ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'KR_BASE_RATE'],
  },
  {
    event_id: 'EVT_2009_BOGEUM',
    government_id: 'LEE',
    event_name_ko: '보금자리주택 공급 확대',
    announced_at: '2009-09-23',
    effective_at: '2009-10-01',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '수도권',
    target_segment: '무주택 실수요자',
    summary: '공공택지를 활용한 대규모 공급 프레임으로 가격 안정과 서민 주거 지원을 동시에 겨냥.',
    investor_takeaway: '가격 둔화기에도 공급 기대가 강화되면 인허가와 착공보다 거래 회복이 먼저 붙는지 확인이 필요하다.',
    importance_score: 8,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=%EB%B3%B4%EA%B8%88%EC%9E%90%EB%A6%AC%EC%A3%BC%ED%83%9D',
    focus_metric_ids: ['APT_PERMITS', 'APT_STARTS', 'APT_SEOUL_TRX'],
  },
  {
    event_id: 'EVT_2010_829',
    government_id: 'LEE',
    event_name_ko: '8.29 주택거래 정상화',
    announced_at: '2010-08-29',
    effective_at: '2010-09-01',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '대출·거래정상화',
    target_region: '수도권',
    target_segment: '실수요자',
    summary: 'DTI 규제 완화와 세제 지원으로 거래 회복을 유도한 경기 방어형 대책.',
    investor_takeaway: '규제 완화형 대책은 가격보다 거래량과 대출 흐름이 먼저 살아나는지 봐야 한다.',
    importance_score: 7,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=8.29%20%EC%A3%BC%ED%83%9D%EA%B1%B0%EB%9E%98%20%EC%A0%95%EC%83%81%ED%99%94',
    focus_metric_ids: ['APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS', 'APT_SEOUL_SALE_IDX'],
  },
  {
    event_id: 'EVT_2013_401',
    government_id: 'PARK',
    event_name_ko: '4.1 주택시장 정상화',
    announced_at: '2013-04-01',
    effective_at: '2013-04-01',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '거래정상화',
    target_region: '전국',
    target_segment: '실수요자·생애최초',
    summary: '생애최초 구입 지원, 세제 완화, 규제 완화로 침체된 거래를 되살리려 한 초기 대책.',
    investor_takeaway: '침체기 반등 초입은 거래량 개선이 가격 반등보다 먼저 나타나는지 보는 것이 중요하다.',
    importance_score: 8,
    source: '국토교통부',
    source_url: 'https://www.korea.kr/search?keyword=4.1%20%EC%A3%BC%ED%83%9D%EC%8B%9C%EC%9E%A5%20%EC%A0%95%EC%83%81%ED%99%94',
    focus_metric_ids: ['APT_SEOUL_TRX', 'APT_SEOUL_SALE_IDX', 'HH_MORTGAGE_LOANS'],
  },
  {
    event_id: 'EVT_2014_901',
    government_id: 'PARK',
    event_name_ko: '9.1 부동산대책',
    announced_at: '2014-09-01',
    effective_at: '2014-09-01',
    revised_at: null,
    policy_type: 'REDEVELOPMENT',
    policy_type_label: '정비사업·규제완화',
    target_region: '전국',
    target_segment: '실수요자·정비사업',
    summary: '규제 합리화와 재건축·청약 제도 손질로 거래 활력 회복을 노린 확장 대책.',
    investor_takeaway: '정비사업 규제 완화는 공급보다 기대가 먼저 가격과 거래에 붙는 경향이 있어 선행 반응을 체크해야 한다.',
    importance_score: 8,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=9.1%20%EB%B6%80%EB%8F%99%EC%82%B0%20%EB%8C%80%EC%B1%85',
    focus_metric_ids: ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'APT_PERMITS'],
  },
  {
    event_id: 'EVT_2017_82',
    government_id: 'MOON',
    event_name_ko: '8.2 부동산대책',
    announced_at: '2017-08-02',
    effective_at: '2017-08-03',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '규제지역',
    target_region: '서울·수도권',
    target_segment: '다주택자·투기수요',
    summary: '투기과열지구 지정과 대출·세제 규제를 동원해 수요 억제 프레임을 본격화.',
    investor_takeaway: '강규제 초입은 거래량 감소가 빠르고, 가격은 관성으로 버티다 뒤늦게 반응하는지 봐야 한다.',
    importance_score: 10,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=8.2%20%EB%B6%80%EB%8F%99%EC%82%B0%20%EB%8C%80%EC%B1%85',
    focus_metric_ids: ['APT_SEOUL_TRX', 'APT_SEOUL_SALE_IDX', 'HH_MORTGAGE_LOANS'],
  },
  {
    event_id: 'EVT_2018_913',
    government_id: 'MOON',
    event_name_ko: '9.13 주택시장 안정방안',
    announced_at: '2018-09-13',
    effective_at: '2018-09-14',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '세제·대출강화',
    target_region: '서울·수도권',
    target_segment: '다주택자',
    summary: '종부세 강화와 대출 규제를 더해 다주택자 레버리지 진입을 억제한 대표 대책.',
    investor_takeaway: '세제와 금융이 동시에 닫히는 구간에서는 거래량 둔화 폭이 가격 반응보다 더 선명하게 나타난다.',
    importance_score: 10,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=9.13%20%EC%A3%BC%ED%83%9D%EC%8B%9C%EC%9E%A5%20%EC%95%88%EC%A0%95%20%EB%B0%A9%EC%95%88',
    focus_metric_ids: ['APT_SEOUL_TRX', 'APT_SEOUL_SALE_IDX', 'KR_BASE_RATE'],
  },
  {
    event_id: 'EVT_2019_1216',
    government_id: 'MOON',
    event_name_ko: '12.16 주택시장 안정화',
    announced_at: '2019-12-16',
    effective_at: '2019-12-17',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '고가주택 대출규제',
    target_region: '서울',
    target_segment: '고가주택·다주택자',
    summary: '고가주택 주담대 제한, 보유세 강화, 재건축 안전장치 등 고강도 대책의 정점.',
    investor_takeaway: '핵심지는 정책에도 버티는지, 아니면 거래 절벽이 가격 방향까지 꺾는지 구분해서 봐야 한다.',
    importance_score: 10,
    source: 'KBS 뉴스특보',
    source_url: 'https://www.youtube.com/watch?v=RxmaXa09tMY',
    focus_metric_ids: ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS'],
  },
  {
    event_id: 'EVT_2020_LEASE',
    government_id: 'MOON',
    event_name_ko: '임대차3법',
    announced_at: '2020-07-31',
    effective_at: '2020-07-31',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '임대차',
    target_region: '전국',
    target_segment: '임차인·집주인',
    summary: '계약갱신청구권, 전월세상한제, 신고제 도입으로 전세시장 구조 자체를 바꾼 이벤트.',
    investor_takeaway: '매매보다 전세가 먼저 왜곡될 수 있어 전세지수와 전세가율을 별도 트랙으로 봐야 한다.',
    importance_score: 10,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=%EC%9E%84%EB%8C%80%EC%B0%A83%EB%B2%95',
    focus_metric_ids: ['APT_SEOUL_JEONSE_IDX', 'APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX'],
  },
  {
    event_id: 'EVT_2020_84',
    government_id: 'MOON',
    event_name_ko: '8.4 수도권 공급 확대',
    announced_at: '2020-08-04',
    effective_at: '2020-08-04',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '서울권역',
    target_segment: '실수요자',
    summary: '서울권역 공급 확대와 공공정비 활용으로 규제 일변도라는 비판을 보완하려 한 공급 카드.',
    investor_takeaway: '공급 이벤트는 가격보다 인허가와 착공이 실제로 붙는지로 평가해야 한다.',
    importance_score: 8,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=8.4%20%EC%88%98%EB%8F%84%EA%B6%8C%20%EA%B3%B5%EA%B8%89%20%ED%99%95%EB%8C%80',
    focus_metric_ids: ['APT_PERMITS', 'APT_STARTS', 'APT_SEOUL_SALE_IDX'],
  },
  {
    event_id: 'EVT_2021_24',
    government_id: 'MOON',
    event_name_ko: '2.4 공급대책',
    announced_at: '2021-02-04',
    effective_at: '2021-02-04',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '도심공급',
    target_region: '서울·수도권',
    target_segment: '무주택 실수요자',
    summary: '도심 공공주도 개발로 공급 계획을 다시 크게 당긴 문재인 정부 후반 공급 패키지.',
    investor_takeaway: '계획 발표 강도보다 사업 실제성과 인허가 전환 속도를 먼저 따져야 한다.',
    importance_score: 8,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=2.4%20%EA%B3%B5%EA%B8%89%20%EB%8C%80%EC%B1%85',
    focus_metric_ids: ['APT_PERMITS', 'APT_STARTS', 'APT_UNSOLD'],
  },
  {
    event_id: 'EVT_2023_13',
    government_id: 'YOON',
    event_name_ko: '1.3 규제 정상화',
    announced_at: '2023-01-03',
    effective_at: '2023-01-03',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '규제완화',
    target_region: '전국',
    target_segment: '실수요자·다주택자',
    summary: '규제지역 해제, 세제 중과 완화, LTV 정상화 등 침체 대응형 완화 패키지.',
    investor_takeaway: '하락장 완화 정책은 거래 회복과 신용 복원이 함께 나타나는지로 판단해야 한다.',
    importance_score: 9,
    source: '국토교통부',
    source_url: 'https://www.korea.kr/search?keyword=1.3%20%EB%B6%80%EB%8F%99%EC%82%B0%20%EB%8C%80%EC%B1%85',
    focus_metric_ids: ['APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS', 'APT_SEOUL_SALE_IDX'],
  },
  {
    event_id: 'EVT_2023_JEONSE_FRAUD',
    government_id: 'YOON',
    event_name_ko: '전세사기 특별법',
    announced_at: '2023-06-01',
    effective_at: '2023-06-01',
    revised_at: '2024-10-15',
    policy_type: 'RISK',
    policy_type_label: '전세리스크',
    target_region: '전국',
    target_segment: '임차인',
    summary: '전세사기 피해 지원과 주거안정 장치를 위한 별도 법제 축이 본격화된 시점.',
    investor_takeaway: '전세 리스크가 커지면 비아파트와 지방 시장 스트레스가 전체 심리에 번질 수 있다.',
    importance_score: 8,
    source: '국토교통부',
    source_url: 'https://www.molit.go.kr/USR/NEWS/m_71/dtl.jsp?id=95088701',
    focus_metric_ids: ['APT_SEOUL_JEONSE_IDX', 'APT_UNSOLD', 'APT_SEOUL_TRX'],
  },
  {
    event_id: 'EVT_2024_110',
    government_id: 'YOON',
    event_name_ko: '1.10 주택공급 보완',
    announced_at: '2024-01-10',
    effective_at: '2024-01-10',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '전국',
    target_segment: '정비사업·건설업',
    summary: 'PF 부담 완화와 사업 정상화 지원으로 공급 파이프라인을 살리려 한 패키지.',
    investor_takeaway: '건설 경기 보완책은 단기 가격보다 착공과 미분양 흐름 개선 여부가 더 중요하다.',
    importance_score: 8,
    source: '정책브리핑',
    source_url: 'https://www.korea.kr/search?keyword=1.10%20%EC%A3%BC%ED%83%9D%EA%B3%B5%EA%B8%89%20%ED%99%95%EB%8C%80',
    focus_metric_ids: ['APT_STARTS', 'APT_UNSOLD', 'APT_PERMITS'],
  },
  {
    event_id: 'EVT_2024_88',
    government_id: 'YOON',
    event_name_ko: '8.8 주택공급 확대',
    announced_at: '2024-08-08',
    effective_at: '2024-08-08',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '서울·수도권',
    target_segment: '정비사업·실수요자',
    summary: '도심 정비 절차 단축과 공공택지 활용으로 공급 속도전을 본격화한 대책.',
    investor_takeaway: '정비사업 완화는 기대감은 빨리 반영되지만 실제 공급은 늦기 때문에 착공 전환 속도를 꼭 봐야 한다.',
    importance_score: 9,
    source: '국토교통부',
    source_url: 'https://www.korea.kr/search?keyword=8.8%20%EC%A3%BC%ED%83%9D%EA%B3%B5%EA%B8%89%20%ED%99%95%EB%8C%80',
    focus_metric_ids: ['APT_PERMITS', 'APT_STARTS', 'APT_SEOUL_SALE_IDX'],
  },
  {
    event_id: 'EVT_2025_97',
    government_id: 'LEEJM',
    event_name_ko: '9.7 새정부 공급 확대',
    announced_at: '2025-09-07',
    effective_at: '2025-09-07',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '수도권',
    target_segment: '무주택 실수요자',
    summary: '수도권 135만호 공급 프레임을 앞세운 현행 정부의 첫 대형 주택공급 카드.',
    investor_takeaway: '새 정부 초기에는 기대가 먼저 가격에 붙기 쉬우므로, 실제 공급 파이프라인 동반 여부가 핵심이다.',
    importance_score: 10,
    source: '국토교통부',
    source_url: 'https://www.molit.go.kr/USR/NEWS/m_71/dtl.jsp?id=95091185&lcmspage=1',
    focus_metric_ids: ['APT_PERMITS', 'APT_STARTS', 'APT_SEOUL_SALE_IDX'],
  },
  {
    event_id: 'EVT_2025_1015',
    government_id: 'LEEJM',
    event_name_ko: '10.15 시장 안정화 대책',
    announced_at: '2025-10-15',
    effective_at: '2025-10-15',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '시장안정',
    target_region: '서울·경기',
    target_segment: '고가주택·투기수요',
    summary: '공급 확대와 병행해 규제지역 확대와 대출 한도 제한으로 과열을 눌러보는 안정화 카드.',
    investor_takeaway: '새 정부에서도 가격 급등이 나오면 공급과 규제가 병행될 수 있다는 점을 보여주는 사례다.',
    importance_score: 9,
    source: '국토교통부',
    source_url: 'https://www.molit.go.kr/USR/NEWS/m_71/dtl.jsp?id=95091308',
    focus_metric_ids: ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS'],
  },
  {
    event_id: 'EVT_2026_129',
    government_id: 'LEEJM',
    event_name_ko: '1.29 도심 공급 신속화',
    announced_at: '2026-01-29',
    effective_at: '2026-01-29',
    revised_at: null,
    policy_type: 'REDEVELOPMENT',
    policy_type_label: '도심정비',
    target_region: '서울·수도권',
    target_segment: '정비사업·실수요자',
    summary: '도심 정비와 공공주택 공급 속도를 높여 공급 체감까지 앞당기려는 후속 패키지.',
    investor_takeaway: '정비사업 속도전은 장기 공급 기대를 만들지만, 단기 수급은 거래와 전세 지표로 먼저 읽어야 한다.',
    importance_score: 9,
    source: '국토교통부 2026 업무계획',
    source_url: 'https://www.molit.go.kr/2026plan/sub3_realestate.html',
    focus_metric_ids: ['APT_STARTS', 'APT_PERMITS', 'APT_SEOUL_JEONSE_IDX'],
  },
];

export function createMockTimelineDataset(): TimelineDataset {
  const monthKeys = buildMonthKeys('2003-01', '2026-03');
  const series = METRICS.flatMap((metric) => buildSeries(metric, monthKeys));
  const snapshots = buildSnapshots(METRICS, series);
  const eventImpacts = buildEventImpacts(EVENTS, METRICS, series);
  const statuses = buildStatuses(series, eventImpacts);
  const errors = buildErrors();

  return {
    mode: 'MOCK_LOCAL',
    metrics: METRICS,
    snapshots,
    series,
    governments: GOVERNMENTS,
    events: EVENTS,
    event_impacts: eventImpacts,
    statuses,
    errors,
    last_updated_at: LAST_UPDATED_AT,
    market_brief:
      '2026년 3월 기준 서울 매매는 완만한 반등, 거래량은 회복 초입, 공급은 정책 기대 대비 아직 느리고 전세는 다시 타이트해지는 구간으로 설정했다.',
  };
}

function buildSeries(metric: MetricCatalogRow, monthKeys: string[]): SeriesRow[] {
  return monthKeys.map((monthKey, index) => ({
    metric_id: metric.metric_id,
    category_id: metric.category_id,
    obs_date: `${monthKey}-01`,
    value: getMetricValue(metric.metric_id, monthKey, index),
    unit: metric.unit,
    source: getMetricSource(metric.metric_id),
    is_provisional: metric.metric_id === 'APT_STARTS' && monthKey >= '2025-12',
  }));
}

function buildSnapshots(metrics: MetricCatalogRow[], series: SeriesRow[]): SnapshotRow[] {
  return metrics.map((metric) => {
    const metricSeries = series
      .filter((row) => row.metric_id === metric.metric_id)
      .sort((left, right) => left.obs_date.localeCompare(right.obs_date));

    const latestRow = metricSeries[metricSeries.length - 1];
    const previousMonthRow = metricSeries[metricSeries.length - 2];
    const previousYearRow = metricSeries[metricSeries.length - 13];
    const change1m = getPercentChange(latestRow.value, previousMonthRow?.value);
    const change1y = getPercentChange(latestRow.value, previousYearRow?.value);

    return {
      metric_id: metric.metric_id,
      metric_name_ko: metric.metric_name_ko,
      category_id: metric.category_id,
      category_name_ko: metric.category_name_ko,
      default_on: metric.default_on,
      default_rank: metric.default_rank,
      latest_date: latestRow.obs_date,
      latest_value: latestRow.value,
      change_1m_pct: change1m,
      change_1y_pct: change1y,
      unit: metric.unit,
      updated_at: LAST_UPDATED_AT,
      signal_label: getSignalLabel(metric.metric_id, change1m, change1y),
    };
  });
}

function buildEventImpacts(
  events: PolicyEvent[],
  metrics: MetricCatalogRow[],
  series: SeriesRow[],
): EventImpactRow[] {
  const metricById = Object.fromEntries(metrics.map((metric) => [metric.metric_id, metric]));
  const seriesIndex = Object.fromEntries(
    metrics.map((metric) => {
      const rows = series.filter((row) => row.metric_id === metric.metric_id);
      return [metric.metric_id, Object.fromEntries(rows.map((row) => [toMonthKey(row.obs_date), row]))];
    }),
  ) as Record<string, Record<string, SeriesRow>>;

  return events.flatMap((event) =>
    event.focus_metric_ids.map((metricId) => {
      const metric = metricById[metricId];
      const eventMonth = toMonthKey(event.announced_at);
      const baselineMonth = shiftMonthKey(eventMonth, -3);
      const after3Month = shiftMonthKey(eventMonth, 3);
      const after6Month = shiftMonthKey(eventMonth, 6);
      const baselineRow = seriesIndex[metricId]?.[baselineMonth];
      const after3Row = seriesIndex[metricId]?.[after3Month];
      const after6Row = seriesIndex[metricId]?.[after6Month];

      return {
        event_id: event.event_id,
        metric_id: metricId,
        metric_name_ko: metric.metric_name_ko,
        unit: metric.unit,
        baseline_month: baselineMonth,
        after_3m_month: after3Month,
        after_6m_month: after6Month,
        baseline_value: baselineRow?.value ?? null,
        after_3m_value: after3Row?.value ?? null,
        after_6m_value: after6Row?.value ?? null,
        delta_3m_pct: getPercentChange(after3Row?.value ?? 0, baselineRow?.value),
        delta_6m_pct: getPercentChange(after6Row?.value ?? 0, baselineRow?.value),
      };
    }),
  );
}

function buildStatuses(series: SeriesRow[], eventImpacts: EventImpactRow[]): WorkflowStatusRow[] {
  return [
    {
      workflow_name: '정책 이벤트 커버리지',
      status: 'SUCCESS',
      start_at: '2026-03-10T08:44:00+09:00',
      end_at: '2026-03-10T08:45:00+09:00',
      success_rows: EVENTS.length,
      error_rows: 0,
      detail: '정부 6개 + 전환기 2개, 대표 정책 이벤트 17건 반영',
    },
    {
      workflow_name: '아파트 월간 지표 스냅샷',
      status: 'SUCCESS',
      start_at: '2026-03-10T08:46:00+09:00',
      end_at: '2026-03-10T08:46:42+09:00',
      success_rows: series.length,
      error_rows: 0,
      detail: '가격·거래·공급·금융 9개 지표를 2003년 1월부터 월 단위 적재',
    },
    {
      workflow_name: '이벤트 전후 반응 카드',
      status: 'PARTIAL',
      start_at: '2026-03-10T08:47:00+09:00',
      end_at: '2026-03-10T08:47:28+09:00',
      success_rows: eventImpacts.length,
      error_rows: 1,
      detail: '청약경쟁률 레이어는 후속 연결 예정, 현재는 가격·거래·공급·금융 중심',
    },
  ];
}

function buildErrors(): ErrorSummaryRow[] {
  return [
    {
      load_batch_id: 'frontend-mock-20260310-001',
      error_count: 1,
      latest_error_at: '2026-03-10T08:47:28+09:00',
      label: '청약경쟁률·전세가율 외부 연결 대기',
    },
  ];
}

function buildMonthKeys(startMonth: string, endMonth: string): string[] {
  const [startYear, startMonthNumber] = startMonth.split('-').map(Number);
  const [endYear, endMonthNumber] = endMonth.split('-').map(Number);
  const monthKeys: string[] = [];
  let currentYear = startYear;
  let currentMonth = startMonthNumber;

  while (currentYear < endYear || (currentYear === endYear && currentMonth <= endMonthNumber)) {
    monthKeys.push(`${currentYear}-${String(currentMonth).padStart(2, '0')}`);
    currentMonth += 1;

    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear += 1;
    }
  }

  return monthKeys;
}

function getMetricValue(metricId: string, monthKey: string, index: number): number {
  if (metricId === 'APT_SEOUL_SALE_IDX') {
    const value =
      61 +
      index * 0.19 +
      Math.sin(index / 6) * 1.4 +
      ramp(monthKey, '2005-01', '2007-01', 10.5) -
      ramp(monthKey, '2008-09', '2009-08', 8.2) +
      ramp(monthKey, '2014-01', '2016-11', 8.4) +
      ramp(monthKey, '2018-09', '2021-10', 24.5) -
      ramp(monthKey, '2022-06', '2023-09', 12.2) +
      ramp(monthKey, '2024-04', '2026-03', 11.6);
    return Number(value.toFixed(1));
  }

  if (metricId === 'APT_SEOUL_JEONSE_IDX') {
    const value =
      64 +
      index * 0.16 +
      Math.cos(index / 7.4) * 1.1 +
      ramp(monthKey, '2006-01', '2007-01', 4.4) -
      ramp(monthKey, '2008-09', '2009-08', 2.2) +
      ramp(monthKey, '2010-01', '2011-12', 9.2) +
      ramp(monthKey, '2016-01', '2018-01', 5.8) +
      ramp(monthKey, '2020-07', '2021-12', 13.8) -
      ramp(monthKey, '2022-10', '2024-01', 7.1) +
      ramp(monthKey, '2025-01', '2026-03', 5.3);
    return Number(value.toFixed(1));
  }

  if (metricId === 'APT_NATIONAL_SALE_IDX') {
    const value =
      72 +
      index * 0.11 +
      Math.sin(index / 8.5) * 0.9 +
      ramp(monthKey, '2005-01', '2007-01', 4.8) -
      ramp(monthKey, '2008-09', '2009-08', 5.5) +
      ramp(monthKey, '2014-01', '2016-11', 4.2) +
      ramp(monthKey, '2018-09', '2021-10', 11.4) -
      ramp(monthKey, '2022-06', '2023-09', 6.8) +
      ramp(monthKey, '2024-04', '2026-03', 4.6);
    return Number(value.toFixed(1));
  }

  if (metricId === 'APT_SEOUL_TRX') {
    const value =
      6.8 +
      Math.sin(index / 3.8) * 0.5 +
      ramp(monthKey, '2005-01', '2006-12', 4.2) -
      ramp(monthKey, '2008-10', '2009-09', 5.0) +
      ramp(monthKey, '2014-01', '2015-10', 3.6) -
      ramp(monthKey, '2018-09', '2019-03', 1.4) -
      ramp(monthKey, '2020-08', '2020-12', 1.1) -
      ramp(monthKey, '2022-07', '2023-04', 4.7) +
      ramp(monthKey, '2024-03', '2025-12', 4.6);
    return Number(Math.max(1.7, value).toFixed(1));
  }

  if (metricId === 'APT_UNSOLD') {
    const value =
      3.4 +
      Math.cos(index / 4.5) * 0.3 +
      ramp(monthKey, '2008-09', '2010-03', 5.1) -
      ramp(monthKey, '2014-01', '2015-08', 2.6) +
      ramp(monthKey, '2022-06', '2023-12', 4.0) -
      ramp(monthKey, '2024-06', '2026-03', 1.9);
    return Number(Math.max(0.8, value).toFixed(1));
  }

  if (metricId === 'APT_PERMITS') {
    const value =
      2.9 +
      Math.sin(index / 5.7) * 0.24 +
      ramp(monthKey, '2006-01', '2007-12', 0.8) -
      ramp(monthKey, '2008-09', '2010-06', 1.0) +
      ramp(monthKey, '2014-09', '2016-12', 1.4) -
      ramp(monthKey, '2021-01', '2023-06', 1.7) +
      ramp(monthKey, '2024-08', '2026-03', 1.1);
    return Number(Math.max(0.8, value).toFixed(1));
  }

  if (metricId === 'APT_STARTS') {
    const value =
      2.4 +
      Math.cos(index / 4.8) * 0.22 +
      ramp(monthKey, '2005-01', '2007-01', 0.7) -
      ramp(monthKey, '2008-09', '2010-09', 1.1) +
      ramp(monthKey, '2015-01', '2017-01', 1.5) -
      ramp(monthKey, '2022-01', '2024-03', 1.7) +
      ramp(monthKey, '2025-09', '2026-03', 0.9);
    return Number(Math.max(0.6, value).toFixed(1));
  }

  if (metricId === 'HH_MORTGAGE_LOANS') {
    const value =
      320 +
      index * 2.9 +
      Math.sin(index / 5.2) * 8 +
      ramp(monthKey, '2005-01', '2007-12', 48) -
      ramp(monthKey, '2008-09', '2009-09', 36) +
      ramp(monthKey, '2014-01', '2017-12', 110) +
      ramp(monthKey, '2020-06', '2021-12', 98) -
      ramp(monthKey, '2022-07', '2023-12', 34) +
      ramp(monthKey, '2024-04', '2025-12', 42);
    return Number(value.toFixed(1));
  }

  return getBaseRate(monthKey);
}

function getBaseRate(monthKey: string): number {
  const rateSteps: Array<[string, number]> = [
    ['2003-01', 4.25],
    ['2004-11', 3.5],
    ['2005-10', 3.75],
    ['2006-08', 4.5],
    ['2007-08', 5.0],
    ['2008-10', 4.25],
    ['2008-12', 3.0],
    ['2009-02', 2.0],
    ['2010-07', 2.25],
    ['2010-11', 2.5],
    ['2011-01', 2.75],
    ['2011-06', 3.25],
    ['2012-07', 3.0],
    ['2014-08', 2.5],
    ['2015-03', 1.75],
    ['2015-06', 1.5],
    ['2016-06', 1.25],
    ['2017-11', 1.5],
    ['2018-11', 1.75],
    ['2019-07', 1.5],
    ['2019-10', 1.25],
    ['2020-03', 0.75],
    ['2020-05', 0.5],
    ['2021-08', 0.75],
    ['2021-11', 1.0],
    ['2022-01', 1.25],
    ['2022-04', 1.5],
    ['2022-07', 2.25],
    ['2022-10', 3.0],
    ['2023-01', 3.5],
    ['2024-10', 3.25],
    ['2025-08', 2.75],
    ['2025-11', 2.5],
  ];

  let currentRate = rateSteps[0][1];

  rateSteps.forEach(([stepMonthKey, rate]) => {
    if (monthKey >= stepMonthKey) {
      currentRate = rate;
    }
  });

  return currentRate;
}

function getSignalLabel(metricId: string, change1m: number | null, change1y: number | null): string {
  if (metricId === 'APT_UNSOLD') {
    if ((change1y ?? 0) > 15) {
      return '재고 부담';
    }
    if ((change1y ?? 0) < -10) {
      return '재고 해소';
    }
  }

  if (metricId === 'KR_BASE_RATE') {
    if ((change1m ?? 0) < 0) {
      return '완화 전환';
    }
    if ((change1y ?? 0) > 20) {
      return '긴축 구간';
    }
  }

  if ((change1y ?? 0) > 8) {
    return '강한 반등';
  }

  if ((change1y ?? 0) > 3) {
    return '완만한 회복';
  }

  if ((change1y ?? 0) < -5) {
    return '냉각 심화';
  }

  return '보합권';
}

function getMetricSource(metricId: string): string {
  if (metricId === 'KR_BASE_RATE') {
    return '한국은행';
  }

  if (metricId === 'HH_MORTGAGE_LOANS') {
    return '금융위원회 / 한국은행';
  }

  if (metricId === 'APT_SEOUL_TRX') {
    return '국토교통부 실거래가 공개시스템';
  }

  if (metricId === 'APT_UNSOLD' || metricId === 'APT_PERMITS' || metricId === 'APT_STARTS') {
    return '국토교통부 통계누리';
  }

  return '한국부동산원 R-ONE';
}

function ramp(monthKey: string, startMonth: string, endMonth: string, amount: number): number {
  if (monthKey < startMonth) {
    return 0;
  }

  if (monthKey >= endMonth) {
    return amount;
  }

  const totalMonths = monthDistance(startMonth, endMonth);
  const currentMonths = monthDistance(startMonth, monthKey);
  return (amount * currentMonths) / totalMonths;
}

function monthDistance(startMonth: string, endMonth: string): number {
  const [startYear, startMonthNumber] = startMonth.split('-').map(Number);
  const [endYear, endMonthNumber] = endMonth.split('-').map(Number);
  return (endYear - startYear) * 12 + (endMonthNumber - startMonthNumber);
}

function shiftMonthKey(monthKey: string, offset: number): string {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function toMonthKey(obsDate: string): string {
  return obsDate.slice(0, 7);
}

function getPercentChange(currentValue: number, previousValue?: number): number | null {
  if (previousValue === undefined || previousValue === 0) {
    return null;
  }

  return Number((((currentValue - previousValue) / previousValue) * 100).toFixed(1));
}
