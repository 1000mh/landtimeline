import type {
  ErrorSummaryRow,
  EventImpactRow,
  GovernmentTerm,
  MetricCatalogRow,
  PolicyType,
  PolicyEvent,
  SeriesRow,
  SnapshotRow,
  TimelineDataset,
  WorkflowStatusRow,
} from '../types';

const LAST_UPDATED_AT = '2026-03-11T15:00:00+09:00';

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
    stance: '거래 투명화, 보유세·양도세 강화, 재건축 규제, 금융규제, 공급 확대를 동시에 사용한 시기',
  },
  {
    government_id: 'LEE',
    government_name_ko: '이명박 정부',
    president_name_ko: '이명박',
    start_date: '2008-02-25',
    end_date: '2013-02-24',
    accent: '#a27a3d',
    tone: 'MB정부',
    stance: '거래 정상화, 보금자리 중심 공급, 전월세 지원, 건설경기 방어가 병행된 시기',
  },
  {
    government_id: 'PARK',
    government_name_ko: '박근혜 정부',
    president_name_ko: '박근혜',
    start_date: '2013-02-25',
    end_date: '2017-03-10',
    accent: '#6d8c4b',
    tone: '박근혜정부',
    stance: '초기 시장회복·금융완화, 중반 뉴스테이 제도화, 후반 가계부채·국지과열 관리로 이동한 시기',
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
    stance: '불로소득 환수, 투기수요 차단, 공급 최대 확보, 세입자 보호를 가장 넓고 자주 동원한 시기',
  },
  {
    government_id: 'YOON',
    government_name_ko: '윤석열 정부',
    president_name_ko: '윤석열',
    start_date: '2022-05-10',
    end_date: '2025-04-04',
    accent: '#6f4ba0',
    tone: '윤석열정부',
    stance: '규제 정상화, 민간활력형 공급 확대, 전세사기 피해구제·예방 강화가 병행된 구간',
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
    stance: '공급 속도전, 선별적 수요규제, 전세사기 예방형 제도개선이 결합된 초기 구간',
  },
];

function createPolicySearchUrl(query: string): string {
  return `https://www.korea.kr/search?keyword=${encodeURIComponent(query)}`;
}

function getDefaultFocusMetricIds(policyType: PolicyType): string[] {
  if (policyType === 'TAX') {
    return ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS'];
  }

  if (policyType === 'LOAN') {
    return ['APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS', 'APT_SEOUL_SALE_IDX'];
  }

  if (policyType === 'REGION') {
    return ['APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX', 'HH_MORTGAGE_LOANS'];
  }

  if (policyType === 'SUPPLY') {
    return ['APT_PERMITS', 'APT_STARTS', 'APT_UNSOLD'];
  }

  if (policyType === 'LEASE') {
    return ['APT_SEOUL_JEONSE_IDX', 'APT_SEOUL_SALE_IDX', 'APT_SEOUL_TRX'];
  }

  if (policyType === 'REDEVELOPMENT') {
    return ['APT_PERMITS', 'APT_STARTS', 'APT_SEOUL_SALE_IDX'];
  }

  return ['APT_SEOUL_JEONSE_IDX', 'APT_UNSOLD', 'APT_SEOUL_TRX'];
}

function createPolicyEvent({
  source,
  source_query,
  source_url,
  focus_metric_ids,
  ...event
}: Omit<PolicyEvent, 'source' | 'source_url' | 'focus_metric_ids'> & {
  source?: string;
  source_query?: string;
  source_url?: string;
  focus_metric_ids?: string[];
}): PolicyEvent {
  return {
    ...event,
    source: source ?? '정책브리핑',
    source_url: source_url ?? createPolicySearchUrl(source_query ?? event.event_name_ko),
    focus_metric_ids: focus_metric_ids ?? getDefaultFocusMetricIds(event.policy_type),
  };
}

const EVENTS: PolicyEvent[] = [
  createPolicyEvent({
    event_id: 'EVT_20030523_PRICE_STABILITY',
    government_id: 'ROH',
    event_name_ko: '부동산가격 안정대책',
    announced_at: '2003-05-23',
    effective_at: '2003-05-23',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '금융·투기억제',
    target_region: '전국·수도권',
    target_segment: '투기수요·청약수요',
    summary:
      '분양권 전매제한, 청약 1순위 제한·재당첨 제한 부활, 양도세·보유세 강화, LTV 60% 적용을 묶은 초기 투기억제 패키지.',
    investor_takeaway:
      '초기 수요억제 패키지는 가격보다 거래량과 대출 흐름이 먼저 꺾이는지 확인하는 것이 중요하다.',
    importance_score: 8,
    source_query: '2003.05.23 부동산가격 안정대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20030903_HOUSING_STABILITY',
    government_id: 'ROH',
    event_name_ko: '서민·중산층 주거안정 지원대책',
    announced_at: '2003-09-03',
    effective_at: '2003-09-03',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공공임대 공급',
    target_region: '전국',
    target_segment: '서민·중산층',
    summary:
      '장기 공공임대 150만 호와 국민임대 100만 호 건설 계획을 제시하며 공급과 주거복지 축을 강화했다.',
    investor_takeaway:
      '장기 공공임대 계획은 단기 가격보다 중장기 인허가와 착공 파이프라인에 실제로 반영되는지를 봐야 한다.',
    importance_score: 7,
    source_query: '2003.09.03 서민 중산층 주거안정 지원대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20030905_RECONSTRUCTION',
    government_id: 'ROH',
    event_name_ko: '재건축아파트 가격안정대책',
    announced_at: '2003-09-05',
    effective_at: '2003-09-05',
    revised_at: null,
    policy_type: 'REDEVELOPMENT',
    policy_type_label: '재건축 규제',
    target_region: '투기과열지구',
    target_segment: '재건축 조합원·투기수요',
    summary:
      '투기과열지구 재건축 조합원 지위 양도를 조합인가 이후 금지하는 등 재건축발 가격 급등 차단에 초점을 맞췄다.',
    investor_takeaway:
      '정비사업 규제는 공급보다 기대 심리를 먼저 눌러서 핵심지 거래량에 빠르게 반영되는지 확인할 필요가 있다.',
    importance_score: 7,
    source_query: '2003.09.05 재건축아파트 가격안정대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20031029_COMPREHENSIVE',
    government_id: 'ROH',
    event_name_ko: '10.29 주택시장 안정 종합대책',
    announced_at: '2003-10-29',
    effective_at: '2003-10-29',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '보유세·거래규제',
    target_region: '전국·투기과열지구',
    target_segment: '다주택자·투기수요',
    summary:
      '종합부동산세 조기 시행, 다주택자 양도세 중과, 자금출처 조사 강화, 투기과열지구 확대를 담은 종합 규제였다.',
    investor_takeaway:
      '보유·처분·거래가 동시에 조여질 때는 가격보다 먼저 거래 절벽이 나타나는지 보는 편이 해석에 유리하다.',
    importance_score: 9,
    source_query: '2003.10.29 주택시장 안정 종합대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20050831_REFORM',
    government_id: 'ROH',
    event_name_ko: '8.31 부동산제도 개혁방안',
    announced_at: '2005-08-31',
    effective_at: '2005-08-31',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '세제·제도개혁',
    target_region: '전국',
    target_segment: '다주택자·토지보유자',
    summary:
      '서민 주거안정, 거래 투명화, 시장 안정이라는 방향 아래 다주택자 양도세 중과, 종부세 강화, 실거래가 과세를 묶어 발표했다.',
    investor_takeaway:
      '세제 개혁형 대책은 심리보다 제도 변화의 지속성이 크므로 거래량 둔화와 보유비용 상승을 함께 봐야 한다.',
    importance_score: 10,
    source_query: '2005.08.31 서민주거 안정과 부동산투기 억제를 위한 부동산제도 개혁방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20060330_FOLLOWUP',
    government_id: 'ROH',
    event_name_ko: '3.30 8.31 후속대책',
    announced_at: '2006-03-30',
    effective_at: '2006-03-30',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: 'DTI·재건축 보완',
    target_region: '투기지역',
    target_segment: '고가주택·재건축 시장',
    summary:
      '투기지역 6억 원 초과 주택에 DTI를 적용하고 재건축 개발이익 환수와 정비사업 규율을 보완해 금융규제와 재건축 규제를 촘촘히 했다.',
    investor_takeaway:
      '금융규제와 정비사업 규제가 겹치면 고가주택과 재건축 단지의 거래 둔화가 더 선명하게 나타나는지 체크해야 한다.',
    importance_score: 9,
    source_query: '2006.03.30 8.31 후속대책 3.30 대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20061115_STABILIZATION',
    government_id: 'ROH',
    event_name_ko: '부동산시장 안정화 방안',
    announced_at: '2006-11-15',
    effective_at: '2006-11-15',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급·금융안정',
    target_region: '수도권',
    target_segment: '실수요자·건설시장',
    summary:
      '수도권 164만 호 공급, 분양가 인하, 대출 리스크 관리라는 세 축을 내세우며 규제 일변도에서 공급과 금융안정을 병행했다.',
    investor_takeaway:
      '공급 확대가 병행되는 시기에는 가격보다 먼저 인허가와 착공이 살아나는지, 미분양 부담은 안정되는지를 봐야 한다.',
    importance_score: 8,
    source_query: '2006.11.15 부동산시장 안정화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20070111_SYSTEM_REFORM',
    government_id: 'ROH',
    event_name_ko: '부동산시장 안정을 위한 제도개편',
    announced_at: '2007-01-11',
    effective_at: '2007-01-11',
    revised_at: '2007-09-01',
    policy_type: 'SUPPLY',
    policy_type_label: '분양가 제도',
    target_region: '전국',
    target_segment: '분양시장·실수요자',
    summary:
      '민간택지 분양가상한제와 분양원가 공개 확대를 제시했고, 같은 해 9월 민간택지 상한제 시행으로 이어졌다.',
    investor_takeaway:
      '분양가 규제는 단기 가격보다 신규 공급 사업성, 인허가 속도, 청약 대기수요에 어떤 압력을 주는지 봐야 한다.',
    importance_score: 8,
    source_query: '2007.01.11 부동산시장 안정을 위한 제도개편 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20080919_BOGEUMJARI',
    government_id: 'LEE',
    event_name_ko: '보금자리주택 건설방안',
    announced_at: '2008-09-19',
    effective_at: '2008-09-19',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '도심·수도권',
    target_segment: '무주택 실수요자',
    summary:
      '도심 공급 확대, 저렴한 보금자리주택, 사전예약제, 택지확보와 분양가 인하를 앞세운 대표 공급정책이었다.',
    investor_takeaway:
      '대규모 공급 프레임은 시장 저점 구간에서 가격보다 공급 기대와 청약 대기수요를 먼저 움직이는지 확인해야 한다.',
    importance_score: 9,
    source_query: '2008.09.19 국민 주거안정을 위한 도심공급 활성화 및 보금자리주택 건설방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20100423_UNSOLD_RELIEF',
    government_id: 'LEE',
    event_name_ko: '미분양 해소 및 거래 활성화 방안',
    announced_at: '2010-04-23',
    effective_at: '2010-04-23',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '거래 활성화',
    target_region: '전국',
    target_segment: '실수요자·건설사',
    summary:
      '미분양 해소와 거래 정상화를 위해 금융·세제 지원을 내세운 침체시장 부양형 패키지였다.',
    investor_takeaway:
      '부양형 대책은 가격보다 거래량과 미분양 재고가 먼저 반응하는지로 실효성을 판단하는 편이 낫다.',
    importance_score: 7,
    source_query: '2010.04.23 주택 미분양 해소 및 거래 활성화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20100829_TRANSACTION_NORMALIZATION',
    government_id: 'LEE',
    event_name_ko: '8.29 주택거래 정상화 방안',
    announced_at: '2010-08-29',
    effective_at: '2010-08-29',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '대출·거래정상화',
    target_region: '수도권',
    target_segment: '실수요자·서민층',
    summary:
      '실수요 매입을 돕는 세제·금융지원, 전세자금 지원 확대, 보금자리 공급 유지, 미분양·PF 대응을 함께 담았다.',
    investor_takeaway:
      '실수요 지원형 완화책은 가격보다 거래량과 주담대 흐름이 먼저 살아나는지 보는 것이 핵심이다.',
    importance_score: 8,
    source_query: '2010.08.29 실수요 주택거래 정상화와 서민 중산층 주거안정 지원방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20110501_SOFT_LANDING',
    government_id: 'LEE',
    event_name_ko: '건설경기 연착륙 및 공급 활성화',
    announced_at: '2011-05-01',
    effective_at: '2011-05-01',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '건설경기·공급',
    target_region: '전국',
    target_segment: '건설업·개발사업',
    summary:
      'PF 유동성 지원, 리츠·펀드 세제지원, 토지이용·공급 규제완화를 통해 건설경기 연착륙과 공급 기반 유지를 노렸다.',
    investor_takeaway:
      '건설경기 방어는 단기 가격보다 착공과 미분양, PF 부담 완화가 실제 공급 체력으로 이어지는지 봐야 한다.',
    importance_score: 7,
    source_query: '2011.05.01 건설경기 연착륙 및 주택공급 활성화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20110629_RENT_SUPPORT',
    government_id: 'LEE',
    event_name_ko: '전월세시장 안정 등 서민 주거지원',
    announced_at: '2011-06-29',
    effective_at: '2011-06-29',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '전월세 지원',
    target_region: '전국',
    target_segment: '서민 임차인',
    summary:
      '하반기 경제정책 방향 안에서 전월세시장 안정과 서민 주거지원을 별도 정책 축으로 제시했다.',
    investor_takeaway:
      '전월세 지원은 매매보다 전세지수와 전세대출 수요에 먼저 반영되는지를 따로 봐야 한다.',
    importance_score: 6,
    source_query: '2011.06.29 전월세시장 안정 등 서민 주거지원 확대',
  }),
  createPolicyEvent({
    event_id: 'EVT_20110818_RENT_STABILITY',
    government_id: 'LEE',
    event_name_ko: '전월세 시장 안정방안',
    announced_at: '2011-08-18',
    effective_at: '2011-08-18',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '전월세 안정',
    target_region: '수도권',
    target_segment: '임차인·민간임대',
    summary:
      '매입임대 세제지원 요건 완화, 오피스텔 임대 활용, LH 다세대·다가구 매입, 학생 전세임대 확대를 담았다.',
    investor_takeaway:
      '임대 공급 혼합 대응은 전세지수 안정 여부와 민간 임대 전환 속도를 함께 보는 것이 실무적이다.',
    importance_score: 7,
    source_query: '2011.08.18 전월세 시장 안정방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20111207_MARKET_NORMALIZATION',
    government_id: 'LEE',
    event_name_ko: '주택시장 정상화 및 서민주거안정',
    announced_at: '2011-12-07',
    effective_at: '2011-12-07',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '규제완화',
    target_region: '전국',
    target_segment: '다주택자·실수요자',
    summary:
      '다주택자 양도세 중과 폐지 추진, 재건축초과이익환수 2년 유예, 과열지구 해제, 생애최초·서민 금융지원을 묶었다.',
    investor_takeaway:
      '광범위한 정상화 대책은 거래량 개선이 먼저인지, 규제 완화 기대가 가격으로 바로 번지는지 구분해서 봐야 한다.',
    importance_score: 8,
    source_query: '2011.12.07 주택시장 정상화 및 서민주거안정 지원방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20120510_TRANSACTION_RECOVERY',
    government_id: 'LEE',
    event_name_ko: '주택거래 정상화 방안',
    announced_at: '2012-05-10',
    effective_at: '2012-05-10',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '규제지역 해제',
    target_region: '전국',
    target_segment: '매수자·보유자',
    summary:
      '투기지역과 주택거래신고지역을 전면 해제하고 추가 규제완화를 추진한 침체기 후반의 마무리 조치였다.',
    investor_takeaway:
      '규제지역 해제는 거래량 회복 속도와 대출 재유입 여부가 가격 방향보다 먼저 읽히는 경우가 많다.',
    importance_score: 7,
    source_query: '2012.05.10 주택거래 정상화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20130401_HOUSING_NORMALIZATION',
    government_id: 'PARK',
    event_name_ko: '4.1 주택시장 정상화 종합대책',
    announced_at: '2013-04-01',
    effective_at: '2013-04-01',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '거래정상화',
    target_region: '전국',
    target_segment: '실수요자·하우스푸어',
    summary:
      '과도한 규제 완화, 세제·금융 지원, 하우스푸어·렌트푸어 대책, 맞춤형 주거복지 확대를 내세운 초기 정상화 패키지였다.',
    investor_takeaway:
      '침체기 거래정상화는 가격보다 거래량과 금융 접근성 회복이 선행되는지 먼저 봐야 한다.',
    importance_score: 9,
    source_query: '2013.04.01 서민 주거안정을 위한 주택시장 정상화 종합대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20130828_RENT_RESPONSE',
    government_id: 'PARK',
    event_name_ko: '전월세시장 대응방안',
    announced_at: '2013-08-28',
    effective_at: '2013-08-28',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '전월세 대응',
    target_region: '전국',
    target_segment: '임차인',
    summary:
      '전세에서 월세로의 구조 변화와 수급 불균형을 인정하고 전월세 부담 완화 중심의 대응책을 내놓았다.',
    investor_takeaway:
      '전세에서 월세로 구조가 바뀌는 시기에는 매매보다 전세지수와 월세 전환 부담을 별도 추적해야 한다.',
    importance_score: 7,
    source_query: '2013.08.28 전월세시장 안정을 위한 대응방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20140226_RENT_MODERNIZATION',
    government_id: 'PARK',
    event_name_ko: '주택 임대차시장 선진화 방안',
    announced_at: '2014-02-26',
    effective_at: '2014-02-26',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '임대차 제도화',
    target_region: '전국',
    target_segment: '임대사업자·임차인',
    summary:
      '임대소득 과세체계 정비, 월세·전세 및 주택구입 지원 재설계, 통계·인프라 보강으로 임대차시장 제도화를 추진했다.',
    investor_takeaway:
      '임대차 제도화는 세제와 통계 기반이 같이 움직이므로 전세 수요 이동과 임대 등록 유인을 함께 봐야 한다.',
    importance_score: 7,
    source_query: '2014.02.26 주택 임대차시장 선진화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20140724_LTV_DTI',
    government_id: 'PARK',
    event_name_ko: 'LTV·DTI 규제 합리화',
    announced_at: '2014-07-24',
    effective_at: '2014-08-01',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '금융완화',
    target_region: '전국',
    target_segment: '주택 매수자',
    summary:
      'LTV 70%, DTI 60%로 사실상 단일화하는 방향을 제시하며 주택금융 규제를 완화했다.',
    investor_takeaway:
      '대출 규제 완화는 거래량과 주담대 잔액이 가격보다 먼저 반응하는지 확인하는 것이 가장 직관적이다.',
    importance_score: 8,
    source_query: '2014.07.24 LTV DTI 규제 합리화',
  }),
  createPolicyEvent({
    event_id: 'EVT_20140901_REGULATION_RATIONALIZATION',
    government_id: 'PARK',
    event_name_ko: '9.1 주택시장 활력회복 방안',
    announced_at: '2014-09-01',
    effective_at: '2014-09-01',
    revised_at: null,
    policy_type: 'REDEVELOPMENT',
    policy_type_label: '정비사업·규제완화',
    target_region: '전국',
    target_segment: '정비사업·실수요자',
    summary:
      '거래 활성화와 규제완화를 중심에 두고 재건축 연한 단축, 안전진단기준 개편, 전매제한·거주의무 완화가 후속조치로 이어졌다.',
    investor_takeaway:
      '정비사업 완화는 기대감이 먼저 붙기 쉬워 가격보다 거래와 분양·인허가의 선행 반응을 확인해야 한다.',
    importance_score: 9,
    source_query: '2014.09.01 규제합리화를 통한 주택시장 활력회복 및 서민 주거안정 강화방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20150113_NEWS_STAY',
    government_id: 'PARK',
    event_name_ko: '기업형 주택임대사업 육성',
    announced_at: '2015-01-13',
    effective_at: '2015-01-13',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '뉴스테이',
    target_region: '전국',
    target_segment: '중산층 임차인',
    summary:
      '기업형 장기임대주택인 뉴스테이 정책을 도입해 2017년까지 6만 가구 공급을 목표로 제시했다.',
    investor_takeaway:
      '민간임대 제도화는 전세 대체 수요를 흡수하는지, 신규 공급이 실제 임대 재고로 이어지는지 분리해서 봐야 한다.',
    importance_score: 8,
    source_query: '2015.01.13 기업형 주택임대사업 육성을 통한 중산층 주거혁신',
  }),
  createPolicyEvent({
    event_id: 'EVT_20150902_HOUSING_WELFARE',
    government_id: 'PARK',
    event_name_ko: '서민·중산층 주거안정 강화방안',
    announced_at: '2015-09-02',
    effective_at: '2015-09-02',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '주거복지·임대',
    target_region: '전국',
    target_segment: '저소득층·1인 가구·중산층',
    summary:
      '주거비 부담이 큰 계층과 1인 저소득가구, 중산층 임대주택 수요를 겨냥해 주거복지와 중산층 임대혁신을 함께 추진했다.',
    investor_takeaway:
      '주거복지 확대는 가격보다는 임대 수요 분산과 지원 수요 증가가 먼저 보이는지를 확인해야 한다.',
    importance_score: 7,
    source_query: '2015.09.02 서민 중산층 주거안정 강화방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20160825_HOUSEHOLD_DEBT',
    government_id: 'PARK',
    event_name_ko: '가계부채 관리방안',
    announced_at: '2016-08-25',
    effective_at: '2016-08-25',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '가계부채 관리',
    target_region: '전국',
    target_segment: '주택금융·집단대출',
    summary:
      '주택·토지 부문에서 공급조절과 집단대출 관리 강화를 통해 가계부채와 주택금융 리스크 통제를 강화했다.',
    investor_takeaway:
      '가계부채 관리 강화는 거래량보다 먼저 대출 증가세와 분양시장 자금조달 여건을 둔화시키는지 살펴야 한다.',
    importance_score: 8,
    source_query: '2016.08.25 가계부채 관리방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20161103_SELECTIVE_CONTROL',
    government_id: 'PARK',
    event_name_ko: '11.3 주택시장 안정적 관리방안',
    announced_at: '2016-11-03',
    effective_at: '2016-11-03',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '선별 규제',
    target_region: '과열지역',
    target_segment: '청약수요·투기수요',
    summary:
      '국지적 과열지역에 대한 선별적·단계적 대응, 실수요 중심 청약·거래질서 관리, 공공임대·행복주택·뉴스테이 지속이 핵심이었다.',
    investor_takeaway:
      '선별 규제는 전체 시장보다 특정 지역의 거래량과 청약 수요가 더 빠르게 식는지 비교해서 봐야 한다.',
    importance_score: 8,
    source_query: '2016.11.03 실수요 중심의 시장형성을 통한 주택시장의 안정적 관리방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20170619_TARGETED_RESPONSE',
    government_id: 'MOON',
    event_name_ko: '6.19 맞춤형 대응방안',
    announced_at: '2017-06-19',
    effective_at: '2017-06-19',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '규제지역',
    target_region: '조정대상지역',
    target_segment: '투자수요·청약수요',
    summary:
      '조정대상지역 선정기준을 정비하고 맞춤형 청약제도와 투자수요 관리방안을 추가 적용한 첫 선별 규제 패키지였다.',
    investor_takeaway:
      '규제 강화의 출발점에서는 지정 지역의 거래량이 다른 지역보다 먼저 꺾이는지 비교하는 것이 중요하다.',
    importance_score: 8,
    source_query: '2017.06.19 주택시장의 안정적 관리를 위한 선별적 맞춤형 대응방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20170802_STRONG_CONTROL',
    government_id: 'MOON',
    event_name_ko: '8.2 주택시장 안정화 방안',
    announced_at: '2017-08-02',
    effective_at: '2017-08-02',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '강한 수요억제',
    target_region: '서울·수도권',
    target_segment: '다주택자·투기수요',
    summary:
      '투기지역·투기과열지구 대출규제를 강화하고 세제·금융·청약 규제를 전반적으로 강화한 초기 전환점이었다.',
    investor_takeaway:
      '강규제 국면의 초입에서는 거래량 급감이 먼저 나타나고 가격은 시차를 두고 반응하는지 구분해서 봐야 한다.',
    importance_score: 10,
    source_query: '2017.08.02 실수요 보호와 단기 투기수요 억제를 통한 주택시장 안정화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20180913_STABILITY',
    government_id: 'MOON',
    event_name_ko: '9.13 주택시장 안정대책',
    announced_at: '2018-09-13',
    effective_at: '2018-09-13',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '세제·대출강화',
    target_region: '서울·수도권',
    target_segment: '고가주택·다주택자',
    summary:
      '고가주택·다주택자 종부세 인상, 임대사업자 과세투명화, 규제지역 내 신규 주택구입 대출 제한, 수도권 30만 호 공급을 묶었다.',
    investor_takeaway:
      '세제와 금융이 동시에 강화되는 시기에는 거래량 둔화 폭이 가격 반응보다 더 선명하게 나타나는지 확인해야 한다.',
    importance_score: 10,
    source_query: '2018.09.13 주택시장 안정대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20191216_STABILIZATION',
    government_id: 'MOON',
    event_name_ko: '12.16 주택시장 안정화 방안',
    announced_at: '2019-12-16',
    effective_at: '2019-12-16',
    revised_at: null,
    policy_type: 'LOAN',
    policy_type_label: '고가주택·세제',
    target_region: '서울·규제지역',
    target_segment: '고가주택·다주택자',
    summary:
      '고가주택 종부세 강화, 다주택자 처분 유도, 민간택지 분양가상한제 적용지역 확대를 통해 실수요 중심 시장 전환을 강조했다.',
    investor_takeaway:
      '핵심지 대책은 가격 버팀력보다 거래 절벽과 대출 위축이 얼마나 깊어지는지로 먼저 읽는 편이 정확하다.',
    importance_score: 10,
    source_query: '2019.12.16 주택시장 안정화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20200617_MANAGEMENT',
    government_id: 'MOON',
    event_name_ko: '6.17 주택시장 관리방안',
    announced_at: '2020-06-17',
    effective_at: '2020-06-17',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '규제지역 확대',
    target_region: '전국·개발호재 지역',
    target_segment: '투기수요',
    summary:
      '규제지역 추가 확대, 토지거래허가구역 지정, 자금조달계획서와 증빙자료 제출대상 확대로 거래관리와 금융관리를 강화했다.',
    investor_takeaway:
      '규제지역 확대는 가격보다 거래량과 자금조달 활동이 빠르게 위축되는지 확인하는 것이 핵심이다.',
    importance_score: 9,
    source_query: '2020.06.17 주택시장 안정을 위한 관리방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20200710_SUPPLEMENT',
    government_id: 'MOON',
    event_name_ko: '7.10 주택시장 안정 보완대책',
    announced_at: '2020-07-10',
    effective_at: '2020-07-10',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '취득세·보유세 강화',
    target_region: '전국',
    target_segment: '다주택자·법인',
    summary:
      '다주택자·법인 취득세를 8~12%로 높이고 종부세·양도세를 강화하는 한편 생애최초 특별공급 확대와 전월세 지원도 병행했다.',
    investor_takeaway:
      '세부담 강화는 수요를 급격히 식힐 수 있어 거래량과 법인·다주택자 비중이 얼마나 빠르게 줄어드는지 확인할 필요가 있다.',
    importance_score: 10,
    source_query: '2020.07.10 주택시장 안정 보완대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20200730_LEASE_3',
    government_id: 'MOON',
    event_name_ko: '임대차 3법 제도화',
    announced_at: '2020-07-30',
    effective_at: '2020-07-31',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '임대차 3법',
    target_region: '전국',
    target_segment: '임차인·임대인',
    summary:
      '7월 30일 주택임대차보호법 개정안 통과를 계기로 계약갱신청구권과 전월세상한제가 도입됐고, 이후 신고제를 포함한 임대차 3법으로 정착했다.',
    investor_takeaway:
      '임대차 규칙이 바뀌는 시기에는 매매보다 전세지수와 전세 수급 왜곡이 먼저 커질 수 있어 별도로 추적해야 한다.',
    importance_score: 10,
    source_query: '2020.07.30 임대차 3법',
  }),
  createPolicyEvent({
    event_id: 'EVT_20200804_SUPPLY',
    government_id: 'MOON',
    event_name_ko: '8.4 수도권 공급 확대방안',
    announced_at: '2020-08-04',
    effective_at: '2020-08-04',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급',
    target_region: '서울권역·수도권',
    target_segment: '실수요자',
    summary:
      '서울권역 신규 13.2만 호+α와 사전청약, 기존 발표 물량을 포함한 수도권 공급체계까지 제시한 대형 공급 카드였다.',
    investor_takeaway:
      '공급 계획은 발표 강도보다 인허가와 착공이 실제로 얼마나 빠르게 붙는지로 평가하는 편이 실무적이다.',
    importance_score: 8,
    source_query: '2020.08.04 서울권역 등 수도권 주택공급 확대방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20201119_JEONSE_SUPPLY',
    government_id: 'MOON',
    event_name_ko: '서민·중산층 주거안정 지원방안',
    announced_at: '2020-11-19',
    effective_at: '2020-11-19',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '전세형 공급',
    target_region: '전국',
    target_segment: '임차인·무주택자',
    summary:
      '2022년까지 11.4만 호 전세형 공급, 공실 공공임대의 전세형 전환, 공공전세 확대를 담은 전세난 대응용 단기 공급 패키지였다.',
    investor_takeaway:
      '전세형 공급은 전세지수 안정 여부와 공공전세 흡수력이 실제로 나타나는지로 성과를 보는 편이 맞다.',
    importance_score: 8,
    source_query: '2020.11.19 서민 중산층 주거안정 지원방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20210204_3080',
    government_id: 'MOON',
    event_name_ko: '2.4 공공주도 3080+',
    announced_at: '2021-02-04',
    effective_at: '2021-02-04',
    revised_at: null,
    policy_type: 'REDEVELOPMENT',
    policy_type_label: '공공주도 도심공급',
    target_region: '서울·대도시권',
    target_segment: '무주택 실수요자·정비사업',
    summary:
      '2025년까지 전국 83만 호, 서울 32만 호 공급계획과 공공 직접시행 재개발·재건축, 절차 간소화를 제시했다.',
    investor_takeaway:
      '공공주도 도심공급은 계획보다 실제 사업 전환 속도와 인허가 성과를 보는 것이 더 현실적이다.',
    importance_score: 9,
    source_query: '2021.02.04 공공주도 3080+ 대도시권 주택공급 획기적 확대방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20220621_LEASE_STABILITY',
    government_id: 'YOON',
    event_name_ko: '임대차 시장 안정 방안',
    announced_at: '2022-06-21',
    effective_at: '2022-06-21',
    revised_at: null,
    policy_type: 'LEASE',
    policy_type_label: '임대차·전세 지원',
    target_region: '전국',
    target_segment: '임차인·상생임대인',
    summary:
      '상생임대인에 양도세 비과세 2년 거주요건 면제 혜택을 주고, 버팀목 전세대출 한도와 월세 세액공제를 확대했다.',
    investor_takeaway:
      '인센티브형 임대정책은 전세가격보다 먼저 계약 갱신률과 전세 대출 수요 안정으로 읽히는 경우가 많다.',
    importance_score: 7,
    source_query: '2022.06.21 임대차 시장 안정 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20220621_PRICE_SYSTEM',
    government_id: 'YOON',
    event_name_ko: '분양가 제도 운영 합리화',
    announced_at: '2022-06-21',
    effective_at: '2022-06-21',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '분양가 제도',
    target_region: '전국',
    target_segment: '정비사업·분양시장',
    summary:
      '분양가상한제와 고분양가 심사제도의 경직성을 완화해 정비사업 필수비용과 자재비 상승분을 분양가에 반영하도록 설계했다.',
    investor_takeaway:
      '분양가 제도 완화는 단기 가격보다 정비사업 추진 속도와 착공 전환에 미치는 영향으로 먼저 읽는 편이 낫다.',
    importance_score: 7,
    source_query: '2022.06.21 분양가 제도 운영 합리화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20220816_HOUSING_STABILITY',
    government_id: 'YOON',
    event_name_ko: '8.16 국민 주거안정 실현방안',
    announced_at: '2022-08-16',
    effective_at: '2022-08-16',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '민간활력 공급',
    target_region: '전국·수도권',
    target_segment: '무주택 실수요자',
    summary:
      '향후 5년간 전국 270만 호, 수도권 158만 호, 서울 50만 호 공급을 제시하며 공공주도에서 민간활력 중심으로 공급 패러다임 전환을 선언했다.',
    investor_takeaway:
      '대규모 공급 비전은 가격보다 인허가·착공이 실제로 늘어나는지, 민간 사업성이 회복되는지로 판단해야 한다.',
    importance_score: 9,
    source_query: '2022.08.16 국민 주거안정 실현방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20221026_NEWHOME',
    government_id: 'YOON',
    event_name_ko: '뉴:홈 공공주택 50만호',
    announced_at: '2022-10-26',
    effective_at: '2022-10-26',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공공주택 공급',
    target_region: '전국',
    target_segment: '청년·무주택 서민',
    summary:
      '청년과 무주택 서민의 내 집 마련 기회 확대를 위해 공공분양 50만 호 공급계획을 별도로 발표했다.',
    investor_takeaway:
      '공공분양 확대는 실수요 대기수요를 흡수할 수 있어 청약 대기와 기존 매매 수요 이동을 함께 봐야 한다.',
    importance_score: 8,
    source_query: '2022.10.26 청년 서민 주거안정을 위한 공공주택 50만호 공급계획',
  }),
  createPolicyEvent({
    event_id: 'EVT_20230103_NORMALIZATION',
    government_id: 'YOON',
    event_name_ko: '1.3 규제 정상화 조치',
    announced_at: '2023-01-03',
    effective_at: '2023-01-03',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '규제 정상화',
    target_region: '전국·서울 핵심지',
    target_segment: '실수요자·다주택자',
    summary:
      '강남3구와 용산을 제외한 규제지역과 분양가상한제 적용지역을 대폭 해제하고 전매제한 완화, 실거주 의무 폐지 추진 등을 묶었다.',
    investor_takeaway:
      '광범위한 정상화는 하락장 바닥권에서 거래 회복과 신용 복원이 동시에 나타나는지 확인할 때 의미가 크다.',
    importance_score: 9,
    source_query: '2023.01.03 규제 정상화 연착륙 중심 조치',
  }),
  createPolicyEvent({
    event_id: 'EVT_20230501_JEONSE_SUPPORT',
    government_id: 'YOON',
    event_name_ko: '전세사기 피해자 금융지원',
    announced_at: '2023-05-01',
    effective_at: '2023-05-01',
    revised_at: null,
    policy_type: 'RISK',
    policy_type_label: '전세사기 대응',
    target_region: '전국',
    target_segment: '전세사기 피해자',
    summary:
      '피해자가 경락주택을 매입하거나 신규주택을 구입할 때 정책모기지를 지원하고 생계 신용대출도 제공하는 금융지원형 구제책을 내놓았다.',
    investor_takeaway:
      '전세사기 대응은 전세지수보다도 피해 회복 금융의 접근성과 비아파트 거래심리 안정 여부를 같이 봐야 한다.',
    importance_score: 8,
    source_query: '2023.05.01 전세사기 피해자 금융 분야 지원방안',
    focus_metric_ids: ['APT_SEOUL_JEONSE_IDX', 'HH_MORTGAGE_LOANS', 'APT_SEOUL_TRX'],
  }),
  createPolicyEvent({
    event_id: 'EVT_20230601_SPECIAL_ACT',
    government_id: 'YOON',
    event_name_ko: '전세사기피해지원 특별법 시행',
    announced_at: '2023-06-01',
    effective_at: '2023-06-01',
    revised_at: null,
    policy_type: 'RISK',
    policy_type_label: '전세사기 특별법',
    target_region: '전국',
    target_segment: '전세사기 피해자',
    summary:
      '특별법 시행으로 경·공매 특례, 우선매수권, 매입임대·긴급주거, 저리·대환대출 등 법적 피해지원 체계가 작동하기 시작했다.',
    investor_takeaway:
      '법제화된 피해지원은 전세시장 신뢰 회복 여부와 지방·비아파트 스트레스 완화 여부를 같이 보며 평가해야 한다.',
    importance_score: 9,
    source_query: '2023.06.01 전세사기피해지원 특별법 시행',
  }),
  createPolicyEvent({
    event_id: 'EVT_20240110_SUPPLY_COMPLEMENT',
    government_id: 'YOON',
    event_name_ko: '1.10 주택공급 보완방안',
    announced_at: '2024-01-10',
    effective_at: '2024-01-10',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급·건설경기',
    target_region: '전국',
    target_segment: '정비사업·건설업',
    summary:
      '재건축·재개발 규제완화, 공공주택 인허가 확대, 신규택지 발굴과 토지이용 효율화로 공급 확대와 건설경기 보완을 동시에 추진했다.',
    investor_takeaway:
      '건설경기 보완책은 단기 가격보다 착공과 미분양 흐름 개선 여부로 먼저 성과를 읽는 편이 정확하다.',
    importance_score: 8,
    source_query: '2024.01.10 주택공급 확대 및 건설경기 보완방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20240808_SUPPLY_EXPANSION',
    government_id: 'YOON',
    event_name_ko: '8.8 주택공급 확대방안',
    announced_at: '2024-08-08',
    effective_at: '2024-08-08',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '대규모 공급',
    target_region: '서울·수도권',
    target_segment: '정비사업·실수요자',
    summary:
      '서울·수도권 42.7만 호 공급, 그린벨트 해제 8만 호, 3기 신도시 2만 호, 21.7만 호 조기착공을 발표했다.',
    investor_takeaway:
      '도심 공급 가속화는 기대감은 빠르게 반영되지만 실제 공급은 늦기 때문에 착공과 인허가 전환 속도를 꼭 봐야 한다.',
    importance_score: 9,
    source_query: '2024.08.08 국민 주거안정을 위한 주택공급 확대방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20250212_SEOUL_LAND_PERMIT_RELEASE',
    government_id: 'YOON',
    event_name_ko: '[서울시] 토지거래허가구역 일부 해제',
    announced_at: '2025-02-12',
    effective_at: '2025-02-13',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '서울시 토허제 조정',
    target_region: '서울 잠실·삼성·대치·청담',
    target_segment: '서울 아파트·재건축 단지',
    summary:
      '서울시가 2월 12일 도시계획위원회에서 잠실·삼성·대치·청담 4개 동 아파트 305곳 중 291곳 해제, 재건축 14곳 유지, 신속통합기획 6곳 즉시 해제를 의결했고 2월 13일 공고 후 효력이 발생했다.',
    investor_takeaway:
      '서울시는 2월 28일 해제 전후 14일 비교에서 가격 급등은 확인되지 않았다고 설명했지만, 한 달여 뒤 확대 재지정으로 선회해 부분 해제 자체보다 이후 재판단까지 함께 봐야 한다.',
    importance_score: 8,
    source: '서울시',
    source_url: 'https://news.seoul.go.kr/citybuild/archives/517637',
  }),
  createPolicyEvent({
    event_id: 'EVT_20250319_MARKET_STABILITY',
    government_id: 'YOON',
    event_name_ko: '[정부·서울시] 토허구역 확대 재지정',
    announced_at: '2025-03-19',
    effective_at: '2025-03-24',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '선별 재규제',
    target_region: '서울 강남·서초·송파·용산 전체 아파트',
    target_segment: '아파트 시장·갭투자 수요',
    summary:
      '정부·서울시 공동 브리핑에서 강남·서초·송파·용산 전체 아파트를 토지거래허가구역으로 확대 재지정했고, 2025년 3월 24일부터 9월 30일까지 적용한 뒤 서울시 지정현황상 2025년 10월 1일부터 2026년 12월 31일까지 이어지는 것으로 관리되고 있다.',
    investor_takeaway:
      '지방정부의 핀셋 완화도 거래 신고 급증과 갭투자 비율 상승 신호가 확인되면 중앙정부와 함께 재규제로 급반전할 수 있다는 사례다.',
    importance_score: 8,
    source: '국토교통부·서울시',
    source_url: 'https://www.molit.go.kr/USR/NEWS/m_71/dtl.jsp?id=95090779&lcmspage=13',
  }),
  createPolicyEvent({
    event_id: 'EVT_20250907_SUPPLY_PLAN',
    government_id: 'LEEJM',
    event_name_ko: '9.7 새정부 주택공급 확대',
    announced_at: '2025-09-07',
    effective_at: '2025-09-07',
    revised_at: null,
    policy_type: 'SUPPLY',
    policy_type_label: '공급 속도전',
    target_region: '서울·수도권',
    target_segment: '무주택 실수요자',
    summary:
      '서울·수도권에 2026~2030년 5년간 135만 호, 연 27만 호 신규 착공을 목표로 제시하고 LH 직접시행과 노후시설·유휴부지 활용을 내세웠다.',
    investor_takeaway:
      '새 정부 초기 공급대책은 기대감이 먼저 붙기 쉬워 실제 인허가와 착공이 함께 늘어나는지를 반드시 확인해야 한다.',
    importance_score: 10,
    source_query: '2025.09.07 새정부 주택공급 확대방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20251015_STABILITY_PACKAGE',
    government_id: 'LEEJM',
    event_name_ko: '10.15 주택시장 안정화 대책',
    announced_at: '2025-10-15',
    effective_at: '2025-10-15',
    revised_at: null,
    policy_type: 'REGION',
    policy_type_label: '시장안정·금융규제',
    target_region: '서울·경기',
    target_segment: '고가주택·투기수요',
    summary:
      '서울 전역과 경기 12개 지역을 조정대상지역·투기과열지구·토지거래허가구역으로 확대하고 25억 원 초과 주택 대출한도 2억 원을 도입했다.',
    investor_takeaway:
      '공급 확대와 병행된 수요규제는 거래량과 대출이 얼마나 빠르게 냉각되는지로 실제 강도를 판단하는 편이 좋다.',
    importance_score: 9,
    source_query: '2025.10.15 주택시장 안정화 대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20260129_URBAN_SUPPLY',
    government_id: 'LEEJM',
    event_name_ko: '1.29 도심 주택공급 신속화',
    announced_at: '2026-01-29',
    effective_at: '2026-01-29',
    revised_at: null,
    policy_type: 'REDEVELOPMENT',
    policy_type_label: '도심 공급 신속화',
    target_region: '용산·과천 등 도심',
    target_segment: '청년·신혼부부·정비사업',
    summary:
      '도심 유휴부지와 노후 공공부지를 활용해 총 6만 호를 신속 공급하고 청년·신혼부부 중심 공급을 강화하겠다고 발표했다.',
    investor_takeaway:
      '도심 공급 신속화는 장기 기대감보다 사업지별 인허가와 착공 전환 속도를 먼저 확인해야 한다.',
    importance_score: 8,
    source_query: '2026.01.29 도심 주택공급 확대 및 신속화 방안',
  }),
  createPolicyEvent({
    event_id: 'EVT_20260212_CAPITAL_GAINS_NOTICE',
    government_id: 'LEEJM',
    event_name_ko: '다주택자 중과 유예 종료·보완 발표',
    announced_at: '2026-02-12',
    effective_at: '2026-02-12',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '양도세 중과 복원',
    target_region: '조정대상지역·토허구역',
    target_segment: '다주택자·임대주택 보유자',
    summary:
      '정부가 다주택자 양도소득세 중과 유예를 2026년 5월 9일 예정대로 종료하고, 계약분 경과규정과 토허구역 임대주택 실거주 의무 유예를 포함한 보완방안을 2월 12일 발표했다.',
    investor_takeaway:
      '단순 혜택 종료가 아니라 세율 복원 일정과 경과규정이 함께 제시된 패키지라서, 5월 9일 전 매도 물량과 5월 10일 이후 거래 공백 가능성을 분리해 봐야 한다.',
    importance_score: 9,
    source: '기획재정부',
    source_query: '2026.02.12 다주택자 양도소득세 중과 유예 종료 및 보완 추진',
  }),
  createPolicyEvent({
    event_id: 'EVT_20260224_CAPITAL_GAINS_DECREE',
    government_id: 'LEEJM',
    event_name_ko: '다주택자 중과 시행령 의결',
    announced_at: '2026-02-24',
    effective_at: '2026-02-24',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '시행령 확정',
    target_region: '조정대상지역·토허구역',
    target_segment: '다주택자·매도 예정자',
    summary:
      '국무회의가 관련 시행령 개정안을 의결해 5월 10일부터 2주택 +20%p, 3주택 이상 +30%p 중과와 장기보유특별공제 배제, 강남권·신규 지정지역 경과규정을 확정했다.',
    investor_takeaway:
      '정책 발표보다 시행령 의결 시점이 실무 판단 기준이 되며, 이후 국세청이 3월 3일부터 5월 8일까지 전용 신고·상담창구를 운영하는 등 신고지원 체계도 가동됐다.',
    importance_score: 9,
    source: '기획재정부',
    source_query: '2026.02.24 소득세법 시행령 일부개정령안 국무회의 의결 다주택자',
  }),
  createPolicyEvent({
    event_id: 'EVT_20260310_JEONSE_PREVENTION',
    government_id: 'LEEJM',
    event_name_ko: '3.10 전세사기 방지 대책',
    announced_at: '2026-03-10',
    effective_at: '2026-03-10',
    revised_at: null,
    policy_type: 'RISK',
    policy_type_label: '전세사기 예방',
    target_region: '전국',
    target_segment: '임차인·공인중개사',
    summary:
      '대항력 발생시점을 전입신고 다음 날 0시에서 전입신고 처리 시로 앞당기고, 선순위 권리정보 통합 제공과 중개사 설명의무·책임 강화를 발표했다.',
    investor_takeaway:
      '피해구제에서 예방 중심으로 전환된 만큼, 전세시장 신뢰 회복과 비아파트 리스크 완화가 동반되는지 봐야 한다.',
    importance_score: 10,
    source_query: '2026.03.10 전세사기 방지 대책',
  }),
  createPolicyEvent({
    event_id: 'EVT_20260509_CAPITAL_GAINS_SUNSET',
    government_id: 'LEEJM',
    event_name_ko: '다주택자 중과 유예 일몰 예정',
    announced_at: '2026-05-09',
    effective_at: '2026-05-09',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '예정 일몰',
    target_region: '조정대상지역',
    target_segment: '다주택자 매도 예정자',
    summary:
      '2026년 3월 11일 기준 예정된 마지막 유예 기준일로, 이날까지 요건을 맞춘 계약·양도분이 사실상 유예 적용의 실무 마감선으로 안내되고 있다.',
    investor_takeaway:
      '예정 일몰 직전에는 매도 물량이 앞당겨질 수 있어 2월부터 5월 초까지의 거래량 급증 여부를 별도 구간으로 봐야 한다.',
    importance_score: 7,
    source: '기획재정부',
    source_query: '2026.02.12 다주택자 양도소득세 중과 유예 종료 및 보완 추진',
  }),
  createPolicyEvent({
    event_id: 'EVT_20260510_CAPITAL_GAINS_RESUME',
    government_id: 'LEEJM',
    event_name_ko: '다주택자 중과 재시행 예정',
    announced_at: '2026-05-10',
    effective_at: '2026-05-10',
    revised_at: null,
    policy_type: 'TAX',
    policy_type_label: '예정 재시행',
    target_region: '조정대상지역',
    target_segment: '2주택·3주택 이상 보유자',
    summary:
      '2026년 3월 11일 기준 예정된 재시행일로, 조정대상지역 2주택 +20%p, 3주택 이상 +30%p 중과와 장기보유특별공제 배제가 다시 적용될 예정이다.',
    investor_takeaway:
      '재시행 이후에는 다주택자 매도 유인이 다시 약해질 수 있어 거래 공백과 매물 구조 변화가 함께 나타나는지 확인할 필요가 있다.',
    importance_score: 8,
    source: '기획재정부',
    source_query: '2026.02.12 다주택자 양도소득세 중과 유예 종료 및 보완 추진',
  }),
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
      '2026년 3월 11일 기준 노무현 정부부터 중앙정부 핵심 부동산 패키지와 서울시 토허제 조정까지 반영했다. 2025년 2월 12일 서울시 일부 해제와 2025년 3월 19일 확대 재지정은 윤석열 정부 구간에, 2026년 5월 9일·10일 다주택자 중과 유예 일몰·재시행은 예정 이벤트로 포함했다.',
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
        delta_3m_pct:
          baselineRow && after3Row ? getPercentChange(after3Row.value, baselineRow.value) : null,
        delta_6m_pct:
          baselineRow && after6Row ? getPercentChange(after6Row.value, baselineRow.value) : null,
      };
    }),
  );
}

function buildStatuses(series: SeriesRow[], eventImpacts: EventImpactRow[]): WorkflowStatusRow[] {
  const actualGovernments = GOVERNMENTS.filter((government) => !government.is_transition).length;
  const transitionGovernments = GOVERNMENTS.filter((government) => government.is_transition).length;

  return [
    {
      workflow_name: '정책 이벤트 커버리지',
      status: 'SUCCESS',
      start_at: '2026-03-11T14:20:00+09:00',
      end_at: '2026-03-11T14:24:00+09:00',
      success_rows: EVENTS.length,
      error_rows: 0,
      detail: `실정부 ${actualGovernments}개 + 전환기 ${transitionGovernments}개, 중앙정부 핵심 정책 이벤트 ${EVENTS.length}건 반영`,
    },
    {
      workflow_name: '아파트 월간 지표 스냅샷',
      status: 'SUCCESS',
      start_at: '2026-03-11T14:24:00+09:00',
      end_at: '2026-03-11T14:25:00+09:00',
      success_rows: series.length,
      error_rows: 0,
      detail: '가격·거래·공급·금융 9개 지표를 2003년 1월부터 월 단위 적재',
    },
    {
      workflow_name: '이벤트 전후 반응 카드',
      status: 'PARTIAL',
      start_at: '2026-03-11T14:25:00+09:00',
      end_at: '2026-03-11T14:25:36+09:00',
      success_rows: eventImpacts.length,
      error_rows: 1,
      detail:
        '다음 단계는 정책 발표 뒤 매매·전세가격, 거래량, 금리, 미분양, 인허가를 붙여 정책→시장 반응 분석표로 확장하는 작업',
    },
  ];
}

function buildErrors(): ErrorSummaryRow[] {
  return [
    {
      load_batch_id: 'frontend-mock-20260311-001',
      error_count: 1,
      latest_error_at: '2026-03-11T14:25:36+09:00',
      label: '정책→시장 반응 분석표(매매·전세·거래·금리·미분양·인허가) 후속 연동 대기',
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
