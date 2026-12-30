// View 4 Data: 12 High-Frequency Epidemiology Biases Matrix + 8 Epi <-> Stats Cross-Discipline Links

import type { AnyWorkbenchView, Discipline, SyllabusLevel } from '../data/types';

export type BiasCategory = 'selection' | 'information' | 'confounding' | 'screening' | 'rct';

export interface BiasMatrixItem {
  id: string;
  name: string;
  enName: string;
  category: BiasCategory;
  categoryLabel: string;
  level: SyllabusLevel;
  proneDesigns: string[];
  stemKeywords: string[];
  mechanism: string;
  effectDirection: string;
  controlMeasures: string;
  classicExample: string;
  jumpView: AnyWorkbenchView;
  jumpNodeId: string;
}

export const BIAS_MATRIX: BiasMatrixItem[] = [
  {
    id: 'bias_berkson',
    name: '入院率偏倚（伯克森偏倚）',
    enName: "Admission Rate / Berkson's Bias",
    category: 'selection',
    categoryLabel: '选择偏倚',
    level: 'know',
    proneDesigns: ['医院为基础的病例对照研究'],
    stemKeywords: ['同一家医院', '住院病人', '其他疾病作对照', '入院率不同'],
    mechanism:
      '以医院住院病人作病例和对照时，由于不同疾病及是否合并暴露因素导致患者住院概率（入院率）不同，使住院病例与对照的暴露率严重偏离源人群。',
    effectDirection: '可在实际无关联（真实 OR = 1.0）的人群中人为制造出假正关联（如 PPT P79 案例假 OR = 1.86，P < 0.001）或假负关联。',
    controlMeasures: '尽量在社区人群选对象；若必用医院病例，应从多家/多类型医院选取，并采用多种其他疾病混合作为对照。',
    classicExample: '模拟试题第 18 题 & PPT P76–P79：源人群 A、B 两病暴露率均 20%（OR = 1），因住院率不同导致医院样本算得 OR = 1.86。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cc_unmatched',
  },
  {
    id: 'bias_neyman',
    name: '现患病例-新发病例偏倚（奈曼偏倚）',
    enName: 'Prevalence-Incidence / Neyman Bias',
    category: 'selection',
    categoryLabel: '选择偏倚',
    level: 'know',
    proneDesigns: ['病例对照研究', '现况研究'],
    stemKeywords: ['现患病例', '幸存者', '病死率高', '确诊后改掉习惯'],
    mechanism:
      '纳入的是现患（存活）病例而非新发病例：急性期已迅速死亡的病例未被纳入，且存活的现患病例往往在患病后改变了原暴露习惯（如确诊冠心病后戒烟）。',
    effectDirection: '把与“存活”相关的特征错当成病因，或低估真实危险因素的关联强度。',
    controlMeasures: '病例对照研究应尽量选择【新发病例】（代表性好、暴露改变少、回忆更准确）。',
    classicExample: '研究吸烟与心肌梗死关系时，若只查存活下来的现患病例（重度吸烟者急性期已死或已戒烟），会低估吸烟危害。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cc_unmatched',
  },
  {
    id: 'bias_detection',
    name: '检出症候偏倚（暴露偏倚）',
    enName: 'Detection Signal / Unmasking Bias',
    category: 'selection',
    categoryLabel: '选择偏倚',
    level: 'know',
    proneDesigns: ['病例对照研究'],
    stemKeywords: ['引起症状', '提前就医', '检出率高', '雌激素与子宫内膜癌'],
    mechanism:
      '某因素本身未必致病，但它引起类似症状/体征促使暴露者更早就医检查，从而大幅提高该组早期隐匿病例的检出率。',
    effectDirection: '虚假夸大该因素与疾病的关联强度（高估 OR）。',
    controlMeasures: '收集病例应包含社区筛检/普查发现的早期病例，不局限于因特定症状就诊的住院病例，并延长观察期。',
    classicExample: 'PPT P83：服雌激素引起阴道出血促使提前刮宫就医——以出血就医病例算子宫内膜癌 OR = 9.8，而刮片普查病例 OR 仅 1.7。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cc_unmatched',
  },
  {
    id: 'bias_lost_followup',
    name: '失访偏倚',
    enName: 'Loss to Follow-up Bias',
    category: 'selection',
    categoryLabel: '选择偏倚',
    level: 'know',
    proneDesigns: ['前瞻性队列研究', '临床试验 (RCT)'],
    stemKeywords: ['迁移外出', '拒绝继续随访', '失访率 > 10%', '退出队列'],
    mechanism:
      '本质属于选择偏倚：随访期间研究对象因迁移、死于非终点疾病或拒访退出，若失访与暴露和结局同时有关，导致留下的人群不再代表原队列。',
    effectDirection: '随失访人群特征不同可高估或低估 RR / 疗效，严重削弱内部真实性。',
    controlMeasures: '选稳定人群、样本量预先扩大 10%、控制失访率 ≤ 10%、加强随访追踪；RCT 资料分析坚持 ITT（意向治疗）原则并比较两组失访特征。',
    classicExample: '队列随访 10 年，暴露组病情恶化者频繁失访未登记发病，导致低估暴露组发病率与 RR。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cohort_prosp',
  },
  {
    id: 'bias_recall',
    name: '回忆偏倚',
    enName: 'Recall Bias',
    category: 'information',
    categoryLabel: '信息偏倚',
    level: 'know',
    proneDesigns: ['病例对照研究（最常见！）', '现况研究'],
    stemKeywords: ['回顾既往史', '病例记忆更深', '回忆不准确', '调查问卷'],
    mechanism:
      '研究对象对既往暴露史回忆的准确性与完整性在病例组与对照组之间存在系统差异（如患病者或畸形儿母亲更仔细追溯孕期用药/暴露史）。',
    effectDirection: '常见于病例组报告暴露偏高，从而高估 OR（也可因遗忘导致无差异错分而趋向零效应）。',
    controlMeasures: '选新发病例、尽量查阅客观病历/档案/生物样本检测、采用盲法询问与标准化结构问卷。注：前瞻性队列研究先测暴露后发结局，不存在回忆偏倚！',
    classicExample: '畸形儿母亲对孕早期服药史记得极清楚，而健康儿母亲易遗忘，导致药物与畸形关联被高估。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cc_unmatched',
  },
  {
    id: 'bias_investigation',
    name: '调查偏倚（观察者 / 测量偏倚）',
    enName: 'Investigation / Observer Bias',
    category: 'information',
    categoryLabel: '信息偏倚',
    level: 'know',
    proneDesigns: ['现况研究', '病例对照', '队列研究', '开放性临床试验'],
    stemKeywords: ['诱导提问', '仪器未校准', '诊断标准不统一', '知道分组'],
    mechanism:
      '调查员知道研究对象分组后有意识或无意识地采取不同询问深度、评判尺度，或检验仪器试剂未统一校准引起系统偏差。',
    effectDirection: '按观察者预期方向系统偏离真实值。',
    controlMeasures: '核心武器是【盲法】（单/双/三盲）+ 调查员统一培训 + 客观硬终点指标 + 仪器试剂定期校准。',
    classicExample: '非盲试验中，医师主观倾向把试验组轻度好转记为“有效”，而把对照组同等表现记为“无效”。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_rct',
  },
  {
    id: 'bias_confounding',
    name: '混杂偏倚',
    enName: 'Confounding Bias',
    category: 'confounding',
    categoryLabel: '混杂偏倚',
    level: 'familiar',
    proneDesigns: ['所有观察性研究（现况 / 队列 / 病例对照）', '非随机试验'],
    stemKeywords: ['第三因素', '年龄/性别/吸烟分布不均', '粗 OR 与分层 OR 不一致', '辛普森悖论'],
    mechanism:
      '混杂因子 C 同时满足 3 条件：① 是结局的独立危险因素；② 与研究暴露相关联；③ 不是暴露→结局的中间环节。其在比较组间分布不均，混淆了暴露与结局的真实关系。',
    effectDirection: '可夸大关联（正混杂）、掩盖关联（负混杂），甚至让关联方向完全颠倒（辛普森悖论）！',
    controlMeasures: '设计阶段：随机化分组（最彻底，可同时控已知与未知混杂）、限制、匹配；分析阶段（唯一可在分析阶段控制的偏倚！）：分层分析（Mantel-Haenszel）、标化率、多因素回归。',
    classicExample: 'PPT P69–P71：饮酒与食管癌粗 cOR = 4.35，按吸烟分层后 OR_MH = 4.05（吸烟产生弱正混杂）。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cc_stratified',
  },
  {
    id: 'bias_overmatching',
    name: '匹配过度',
    enName: 'Overmatching',
    category: 'selection',
    categoryLabel: '设计/选择偏倚',
    level: 'master',
    proneDesigns: ['个体匹配病例对照研究'],
    stemKeywords: ['把可疑病因匹配掉', '匹配过多无关变量', '中间环节变量'],
    mechanism:
      '把不必要的变量、与暴露高度共线的变量，甚至因果通路上的中间变量/可疑病因本身纳入匹配条件。',
    effectDirection: '人为拉平病例与对照的暴露差异，使 OR 被拉向 1（低估或掩盖真实关联），且大幅增加找对照的成本。',
    controlMeasures: '只匹配确证或高度怀疑的混杂因素，绝不匹配可疑病因或中间变量；个体匹配比例最多不超过 1:4。',
    classicExample: '研究大气污染与慢性支气管炎时，若按“居住同一栋楼”1:1 匹配对照，病例与对照暴露几乎相同，掩盖真实危害。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_cc_matched',
  },
  {
    id: 'bias_ecological',
    name: '生态学谬误',
    enName: 'Ecological Fallacy',
    category: 'confounding',
    categoryLabel: '推论/混杂偏倚',
    level: 'familiar',
    proneDesigns: ['生态学研究（群体为单位）'],
    stemKeywords: ['以群体为单位', '地区平均消费量', '推论到个体', '缺乏个体联合分布'],
    mechanism:
      '生态学研究只有群体平均暴露水平和群体疾病率，缺乏个体水平的“暴露-疾病联合分布”且无法控制混杂，将群体水平的相关错误地直接推论到个体因果。',
    effectDirection: '群体相关方向与个体真实因果可完全不一致。',
    controlMeasures: '生态学研究只用于“提出病因线索/假设”，验证必须进入个体水平的分析性或实验性研究。',
    classicExample: '某国人均巧克力消费量越高诺贝尔奖越多，或富裕地区人均脂肪消费高且乳腺癌高，不能直接证明个体吃得多就必然患病。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_ecological',
  },
  {
    id: 'bias_contamination',
    name: '沾染（Contamination）与干扰（Co-intervention）',
    enName: 'Contamination & Co-intervention',
    category: 'rct',
    categoryLabel: '实验实施偏倚',
    level: 'familiar',
    proneDesigns: ['临床试验 (RCT)', '现场/社区干预试验'],
    stemKeywords: ['对照组私下接受试验措施', '试验组额外接受其他治疗', '依从性'],
    mechanism:
      '沾染指对照组受试者额外获得了试验组干预措施；干扰指试验组额外接受了方案规定之外的其他有效治疗或特别关照。',
    effectDirection: '沾染 → 缩小两组差异（低估真实疗效）；干扰 → 拉大两组差异（高估真实疗效）。',
    controlMeasures: '严格实施盲法、安慰剂对照、整群随机（如社区试验避免邻里互相串药）、加强依从性监测与规范随访。',
    classicExample: '社区戒烟干预中，对照社区居民通过电视同样看到戒烟宣传并效仿（沾染），使两组戒烟率差距变小。',
    jumpView: 'epi_design',
    jumpNodeId: 'ed_rct',
  },
  {
    id: 'bias_lead_time',
    name: '领先时间偏倚',
    enName: 'Lead Time Bias',
    category: 'screening',
    categoryLabel: '筛检评价偏倚',
    level: 'know',
    proneDesigns: ['筛检效果评价'],
    stemKeywords: ['提早诊断', '临床前期', '死亡时间不变', '诊断后生存期变长'],
    mechanism:
      '筛检仅把诊断起点从常规出现症状时提前了“领先时间”（如 PPT P70 从 1998 提前至 1994），但若未真正推迟 2008 年死亡结局，表面存活时间从 10 年变成 14 年。',
    effectDirection: '虚增诊断后生存期 → 明显【高估】筛检效果。',
    controlMeasures: '以随机对照试验中的“疾病归因死亡率”而非“诊断后生存时间”作为远期评价终点，或从生存期中扣除领先时间。',
    classicExample: 'PPT P70：1994 筛检查出、1998 本应临床确诊、2008 死亡 → 看似存活 14 年，实则领先时间占 4 年，真正生命未延长。',
    jumpView: 'epi_screen',
    jumpNodeId: 'es_bias',
  },
  {
    id: 'bias_length_volunteer',
    name: '病程长短偏倚 / 志愿者偏倚 / 过度诊断偏倚',
    enName: 'Length / Volunteer / Overdiagnosis Bias',
    category: 'screening',
    categoryLabel: '筛检评价偏倚',
    level: 'know',
    proneDesigns: ['筛检效果评价'],
    stemKeywords: ['进展缓慢', '恶性度低', '主动参与筛检更健康', '惰性病变'],
    mechanism:
      '① 病程长短偏倚：潜隐期长、恶性度低的肿瘤更易被筛检截获；② 志愿者偏倚：主动参筛者健康行为与依从性本就更好；③ 过度诊断：检出大量终生不致死的可逆/惰性病例。',
    effectDirection: '三者均导致筛检组表面生存率虚高 → 【高估】筛检效果。',
    controlMeasures: '采用严格随机对照筛检试验（RCT）+ 长期随访比较全人群/意向筛检组的疾病归因死亡率。',
    classicExample: 'PPT P71–P72：筛检截获的多为生长极慢的惰性甲状腺/前列腺结节，而恶性度极高、进展极快的病例在两次筛检间隔内已发病死亡。',
    jumpView: 'epi_screen',
    jumpNodeId: 'es_bias',
  },
];

export interface CrossLinkRow {
  id: string;
  epiScenario: string;
  epiMetric: string;
  statsMethod: string;
  bridgeExplanation: string;
  epiTarget: { view: AnyWorkbenchView; nodeId: string; label: string };
  statsTarget: { view: AnyWorkbenchView; nodeId: string; label: string; discipline: Discipline };
}

export const EPI_STATS_CROSS_LINKS: CrossLinkRow[] = [
  {
    id: 'xl_unmatched_cc',
    epiScenario: '非匹配 / 成组匹配病例对照研究（比较病例组 vs 对照组暴露率）',
    epiMetric: 'OR = ad / bc 及其 95%CI（Woolf / Miettinen）',
    statsMethod: '独立四格表 χ² 检验（直接法 / Yates 校正 / Fisher 确切法）',
    bridgeExplanation:
      '病例对照四格表先用独立四格表 χ² 检验判断“暴露与疾病有无统计学关联（P 值）”，再用 OR 及 95%CI 量化关联方向与强度（两者等价：95%CI 不含 1 ⇔ P < 0.05）。',
    epiTarget: { view: 'epi_design', nodeId: 'ed_cc_unmatched', label: '非匹配病例对照' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_chi_pearson',
      label: '四格表 χ² 检验直接法',
    },
  },
  {
    id: 'xl_matched_cc',
    epiScenario: '1:1 个体匹配病例对照研究（只看不一致对子 b 与 c）',
    epiMetric: 'OR = c / b（PPT 口径：病例+对照- / 对照+病例-）',
    statsMethod: '配对四格表 χ² 检验（McNemar 直接法 / 校正法 / 精确二项）',
    bridgeExplanation:
      '1:1 配对四格表中一致对子 a、d 不提供差异信息：统计学用 McNemar 检验 (b-c)²/(b+c) 判 P 值，流行病学直接用 c/b 算关联强度 OR！',
    epiTarget: { view: 'epi_design', nodeId: 'ed_cc_matched', label: '1:1 个体匹配' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_mc_std',
      label: '配对四格表 McNemar',
    },
  },
  {
    id: 'xl_cohort_ci',
    epiScenario: '固定队列研究 / 临床试验（比较两组累积发病率或有效率）',
    epiMetric: 'RR = I_e / I_0、AR、AR%、PR (RRR)、ARR、NNT',
    statsMethod: '独立四格表 χ² 检验 / 两总体率差置信区间',
    bridgeExplanation:
      '队列研究与 RCT 结局为二分类发病/有效时，显著性检验直接落回独立四格表 χ²（或小样本 Fisher 确切法），效应大小用 RR / AR / NNT 表达临床与公卫意义。',
    epiTarget: { view: 'epi_design', nodeId: 'ed_cohort_prosp', label: '前瞻性队列研究' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_chi_2x2',
      label: '独立四格表 χ²',
    },
  },
  {
    id: 'xl_rct_quant',
    epiScenario: '临床随机对照试验（比较试验组 vs 对照组血压/血糖等定量结局）',
    epiMetric: '组间均数差（X̄_1 - X̄_2）及 95%CI',
    statsMethod: '两独立样本 t 检验（方差齐）或近似 t′ 检验（方差不齐）',
    bridgeExplanation:
      'RCT 结局为正态定量指标（如收缩压降幅、HbA1c 变化）时，先经 Levene 方差齐性检验，再选用普通合并方差 t 检验或近似 t′ 检验，并结合 95%CI 评价临床意义。',
    epiTarget: { view: 'epi_design', nodeId: 'ed_rct', label: '随机对照临床试验 (RCT)' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_ind_eq',
      label: '两独立样本 t 检验',
    },
  },
  {
    id: 'xl_rct_crossover',
    epiScenario: '自身前后对照 / 交叉试验（同一受试者两阶段定量测量）',
    epiMetric: '前后差值均数 d̄ 及 95%CI',
    statsMethod: '配对样本均数 t 检验',
    bridgeExplanation:
      '自身前后对照（含充分洗脱期的交叉设计）消除个体间变异，只要差值 d 近似正态即可用配对 t 检验分析干预净效应。',
    epiTarget: { view: 'epi_design', nodeId: 'ed_rct', label: '临床试验与对照设计' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_paired_t',
      label: '配对样本均数 t 检验',
    },
  },
  {
    id: 'xl_graded_rxc',
    epiScenario: '病例对照分级暴露分析 / 多组队列率比较（R × C 列联表）',
    epiMetric: '逐级 OR_i 与 Cochran-Armitage 趋势 χ²',
    statsMethod: 'R × C 列联表资料 χ² 检验（附有序资料注意红线）',
    bridgeExplanation:
      '整体差异先看 R × C 卡方检验（要求 1 ≤ T < 5 不超过 1/5 格且无 T < 1）；若暴露为有序等级（如每日吸烟支数 0 / 1~ / 5~ / 15~），加做趋势 χ² 检验剂量-反应关系！',
    epiTarget: { view: 'epi_design', nodeId: 'ed_cc_graded', label: '分级暴露剂量反应' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_chi_rc',
      label: 'R × C 列联表 χ²',
    },
  },
  {
    id: 'xl_screen_kappa',
    epiScenario: '筛检试验可靠性评价（两检/两位医师重复判读一致程度）',
    epiMetric: '符合率 P_o 与 Kappa 系数（<0.4 差 / 0.4~0.75 中高 / ≥0.75 极好）',
    statsMethod: '配对 McNemar 检验 vs Kappa 一致性检验排雷',
    bridgeExplanation:
      '考场核心红线：比较两种方法“检出率高低有无差异”用 McNemar 检验（看 b vs c）；评价两次检测“一致性/可靠性高不高”用 Kappa 系数（看 a+d 扣除机遇一致率）！',
    epiTarget: { view: 'epi_screen', nodeId: 'es_reliability', label: '可靠性评价 (Kappa)' },
    statsTarget: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_mcnemar',
      label: 'McNemar vs Kappa 排雷',
    },
  },
  {
    id: 'xl_prev_ci',
    epiScenario: '现况抽样调查（以样本患病率 p 估计总体患病率 π）',
    epiMetric: '总体率 95%CI 与样本量估算 n = z²pq/d²',
    statsMethod: '总体率区间估计（正态近似法，np ≥ 5 且 n(1-p) ≥ 5）',
    bridgeExplanation:
      '抽样调查算出的样本患病率只是点估计，结合第 5 章总体率 95%CI 即可给出总体患病率区间估计；两者共享同一个标准误公式 √[p(1-p)/n]。',
    epiTarget: { view: 'epi_design', nodeId: 'ed_cross_sec', label: '现况研究（抽样调查）' },
    statsTarget: {
      discipline: 'stats',
      view: 'ci',
      nodeId: 'ci_rate',
      label: '总体率区间估计',
    },
  },
];
