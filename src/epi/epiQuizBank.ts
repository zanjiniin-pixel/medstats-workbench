// Dual-Mode Epidemiology Blind Quiz Bank:
// Mode A: 18 Pathfinding Questions across all 3 vertical diamond trees (epi_design / epi_freq / epi_screen)
// Mode B: 10 Bias Spotter Challenges (real study-design flaws + control measures)

import type { EpiPresetKey } from './epiPresets';

export type EpiTreeView = 'epi_design' | 'epi_freq' | 'epi_screen';

export interface EpiPathQuizQuestion {
  id: string;
  targetView: EpiTreeView;
  title: string;
  chapterTag: string;
  stem: string;
  /** Ordered sequence of clickable node IDs starting right below the initial visible root */
  targetPath: string[];
  wrongHints: Record<string, string>;
  defaultWrongHint: string;
  successRubric: string[];
  epiPreset?: EpiPresetKey;
  trapTakeaway?: string;
}

export interface BiasSpotterQuestion {
  id: string;
  chapterTag: string;
  scenario: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  explanation: string;
  controlMeasure: string;
  biasCategory: string;
}

export const EPI_PATH_QUIZ_BANK: EpiPathQuizQuestion[] = [
  /* ===================== VIEW 1: epi_design (9 Questions) ===================== */
  {
    id: 'eq_d1_cross_sec',
    targetView: 'epi_design',
    title: '居民高血压现患率抽样调查',
    chapterTag: '第4章 · 现况研究',
    stem: '某市疾控中心采用分层多阶段随机抽样，在 2025 年 10 月调查 3,000 名常住居民的血压与饮食习惯，以测算该市成人高血压患病率。最符合该研究设计的是？',
    targetPath: ['ed_obs', 'ed_desc', 'ed_cross_sec'],
    wrongHints: {
      ed_exp: '排雷：研究者并未施加任何药物或饮食干预，属于观察法而非实验法！',
      ed_analytic: '排雷：这是在特定时点给人群拍“横断面快照”测患病率，无固定对照组，属于描述性研究而非分析性研究。',
      ed_ecological: '排雷：调查分析单位是每一个“个体居民”而非省/市群体平均值，应选现况研究！',
    },
    defaultWrongHint: '先判断有无施加人为干预，再区分描述现状（测患病率）还是设对照检验病因。',
    successRubric: [
      '① 无干预 → 观察法；特定时点查现患状况 → 描述性研究；个体为单位 → 现况研究（抽样调查）。',
      '② 核心指标为【时点患病率】（绝非发病率！），抽样误差最小的随机抽样法是【分层抽样】。',
    ],
    trapTakeaway: '现况研究暴露与疾病同时测定，一般难以确定先因后果的时间顺序。',
  },
  {
    id: 'eq_d2_ecological',
    targetView: 'epi_design',
    title: '模拟试题第14题·群体为单位',
    chapterTag: '第4章 · 生态学研究',
    stem: '【模拟试题】研究者收集全球 40 个国家的人均脂肪年消费量与各国乳腺癌年龄标化死亡率，分析两者相关关系（以国家群体为观察分析单位）。该研究属于？',
    targetPath: ['ed_obs', 'ed_desc', 'ed_ecological'],
    wrongHints: {
      ed_exp: '排雷：利用现有国家宏观统计数据做相关分析，未施加干预，属于观察法。',
      ed_analytic: '排雷：该研究缺乏个体水平暴露-疾病联合分布，不属于分析性研究，属于描述性研究中的生态学研究。',
      ed_cross_sec: '排雷：现况研究以【个体】为分析单位，本题明确以【国家群体】为观察分析单位！',
    },
    defaultWrongHint: '抓住题干关键词“以群体为观察分析单位”！',
    successRubric: [
      '① 无干预 → 观察法 → 描述性研究 → 生态学研究（生态比较研究）。',
      '② 最致命局限是【生态学谬误】：不可把群体水平的相关直接推论到个体因果！',
    ],
  },
  {
    id: 'eq_d3_cohort_prosp',
    targetView: 'epi_design',
    title: '高胆固醇与冠心病 6 年随访',
    chapterTag: '第5章 · 前瞻性队列',
    stem: '招募 1,333 名基线无冠心病的 40～59 岁健康男性，按基线血清胆固醇水平分组，向前随访 6 年记录冠心病新发病例，计算 RR 和 AR。该设计属于？',
    targetPath: ['ed_obs', 'ed_analytic', 'ed_cohort', 'ed_cohort_prosp'],
    wrongHints: {
      ed_exp: '排雷：胆固醇水平是自然基线状态而非研究者人为随机给予的干预，属于观察法！',
      ed_desc: '排雷：按暴露水平分组并设立对照组随访结局检验病因假设，属于分析性研究。',
      ed_cc: '排雷：先排除已患病者、按暴露分组、顺时间随访结局（由因及果），是队列研究而非病例对照！',
      ed_cohort_hist: '排雷：从现在开始分组并向未来追踪 6 年，属于前瞻性队列研究而非历史性队列。',
    },
    defaultWrongHint: '看时间顺序：基线未患病 → 按暴露分组 → 随访 6 年看谁发病（由因及果）！',
    successRubric: [
      '① 自然暴露（观察法）→ 设对照验病因（分析性）→ 由因及果（队列研究）→ 前瞻性队列研究。',
      '② 优势：符合时间顺序、无回忆偏倚、直接算累积发病率/发病密度与 RR/AR；主要防失访偏倚！',
    ],
    epiPreset: 'cohort_chol_chd',
  },
  {
    id: 'eq_d4_cohort_hist',
    targetView: 'epi_design',
    title: '化工厂苯作业历史档案队列',
    chapterTag: '第5章 · 历史性队列',
    stem: '研究者调取某化工厂 1990—2010 年完整人事与职业监测档案，将 1990 年入厂的工人按是否接触苯分为暴露组和厂内后勤对照组，追踪至 2020 年白血病死亡结局并算 SMR。该研究属于？',
    targetPath: ['ed_obs', 'ed_analytic', 'ed_cohort', 'ed_cohort_hist'],
    wrongHints: {
      ed_cc: '排雷：虽查历史档案，但分组依据是 1990 年的【暴露状态】而非先挑白血病人，时间顺序仍是由因及果，不是病例对照！',
      ed_cohort_prosp: '排雷：研究开始时暴露和结局均已在历史档案中发生完毕，无需等待未来 30 年随访，属于历史性（回顾性）队列研究。',
    },
    defaultWrongHint: '切记：按“过去某时点是否暴露”分组查后续结局，仍是队列研究（历史性队列）！',
    successRubric: [
      '① 观察法 → 分析性 → 队列研究 → 历史性（回顾性）队列研究。',
      '② 若观察人时仍不足以覆盖潜伏期，可继续前瞻随访，升级为【双向性队列研究】。',
    ],
    epiPreset: 'cohort_smoke_lung',
  },
  {
    id: 'eq_d5_cc_unmatched',
    targetView: 'epi_design',
    title: 'Doll & Hill 吸烟与肺癌',
    chapterTag: '第6章 · 非匹配病例对照',
    stem: '在医院收集 709 例确诊肺癌患者作为病例组，另独立选取 709 例非肺癌住院患者作为对照组（病例与对照未逐对绑定），追溯既往吸烟史并计算 OR = 2.97。该研究属于？',
    targetPath: ['ed_obs', 'ed_analytic', 'ed_cc', 'ed_cc_unmatched'],
    wrongHints: {
      ed_cohort: '排雷：先按是否患肺癌分病例与对照，再倒推既往吸烟史（由果及因），属于病例对照研究！',
      ed_cc_matched: '排雷：病例与对照未按个体逐对配对，仅两组独立抽选，属于非匹配病例对照研究（OR = ad/bc）。',
    },
    defaultWrongHint: '先定果（肺癌 vs 非肺癌）再追因（吸烟史），且未逐对绑定！',
    successRubric: [
      '① 观察法 → 分析性 → 病例对照（由果及因）→ 非匹配病例对照研究。',
      '② 用独立四格表 χ² 检验关联，OR = ad/bc，95%CI 可用 Miettinen 法或 Woolf 法（Woolf 更宽）。',
    ],
    epiPreset: 'cc_doll_hill',
    trapTakeaway: '医院病例搭配医院其他病对照时，务必警惕【入院率偏倚（Berkson 偏倚）】！',
  },
  {
    id: 'eq_d6_cc_matched',
    targetView: 'epi_design',
    title: '模拟试题 P4 第4题·93对食管癌',
    chapterTag: '第6章 · 1:1 个体匹配',
    stem: '【模拟试题】研究吸烟与食管癌发病，按同性别、同年龄（±2岁）为每例食管癌配 1 名无病对照，共 93 对（均吸 55 对、均不吸 6 对、病例吸对照不吸 26 对），求关联强度 OR。应选哪条分析路径？',
    targetPath: ['ed_obs', 'ed_analytic', 'ed_cc', 'ed_cc_matched'],
    wrongHints: {
      ed_cc_unmatched: '排雷：本题为逐对绑定的 1:1 个体匹配设计，必须用配对四格表（OR = c/b 与 McNemar 检验），不可拆散按成组算 ad/bc！',
      ed_cohort: '排雷：先确定食管癌病例再配无病对照回顾吸烟史，是由果及因的病例对照研究。',
    },
    defaultWrongHint: '按病例配 1:1 同龄同性别对照，属病例对照中的个体匹配设计！',
    successRubric: [
      '① 观察法 → 分析性 → 病例对照 → 个体匹配（1:1 配对）病例对照。',
      '② 反推 b = 93 - 55 - 6 - 26 = 6，按 PPT 口径 OR = c/b = 26/6 = 4.33，b+c = 32 < 40 用校正 McNemar χ²！',
    ],
    epiPreset: 'cc_matched_mock_esoph',
    trapTakeaway: '个体匹配比例 1:R 一般不超过 1:4，且绝不能把可疑病因纳入匹配（防匹配过度）。',
  },
  {
    id: 'eq_d7_cc_stratified',
    targetView: 'epi_design',
    title: '饮酒与食管癌按吸烟分层',
    chapterTag: '第6章 · 分层 Mantel-Haenszel',
    stem: '病例对照研究算得饮酒与食管癌粗 cOR = 4.35，怀疑“吸烟”既是食管癌危险因素又与饮酒密切相关而干扰结果，遂将资料按吸烟与否分两层，先做 Woolf 齐性检验再算合并 OR_MH。应选哪一节点？',
    targetPath: ['ed_obs', 'ed_analytic', 'ed_cc', 'ed_cc_stratified'],
    wrongHints: {
      ed_cc_graded: '排雷：本题不是把“饮酒量”分级看剂量-反应，而是按第三因素“吸烟”切层控制混杂！',
      ed_cc_unmatched: '排雷：粗分析已完毕，现在要识别并控制第三因素混杂偏倚，应选分层分析（Mantel-Haenszel）。',
    },
    defaultWrongHint: '按可疑混杂因素切层、齐性检验并算 OR_MH，对应病例对照的哪一分析分支？',
    successRubric: [
      '① 观察法 → 分析性 → 病例对照 → 分层分析（混杂 vs 效应修饰）。',
      '② 先经 Woolf 齐性检验（同质才合并算 OR_MH，异质则存在交互作用须分层报告）；比较 aOR = 4.05 与 cOR = 4.35 判定弱正混杂。',
    ],
    epiPreset: 'cc_stratified_alcohol',
  },
  {
    id: 'eq_d8_rct',
    targetView: 'epi_design',
    title: '多中心随机双盲新药临床试验',
    chapterTag: '第7章 · 临床试验 RCT',
    stem: '纳入 600 例原发性高血压患者，采用区组随机分组隐匿分配至新降压药组或标准阳性对照药组，受试者与评价医师均设盲，主分析采用全分析集（ITT）并计算 ARR 与 NNT。该设计属于？',
    targetPath: ['ed_exp', 'ed_rct'],
    wrongHints: {
      ed_obs: '排雷：研究者人为随机分配药物干预措施，属于【实验流行病学】而非观察法！',
      ed_field: '排雷：研究对象是【已患病的高血压病人】、评价治疗效果，属于临床试验 (RCT) 而非面向健康人的现场试验。',
      ed_community: '排雷：以病人个体为单位在医院随机分组，不是以社区人群为单位整群分配。',
    },
    defaultWrongHint: '人为施加治疗干预 + 对象是病人个体 + 随机双盲对照！',
    successRubric: [
      '① 人为干预 → 实验流行病学 → 随机对照临床试验 (RCT)。',
      '② 最大优势：随机化最有效地控制已知与未知混杂偏倚；盲法控信息偏倚；ITT 防止退出/不依从破坏随机平衡。',
    ],
  },
  {
    id: 'eq_d9_field',
    targetView: 'epi_design',
    title: '冻干水痘减毒活疫苗现场评价',
    chapterTag: '第7章 · 现场试验',
    stem: '在某县小学和幼儿园纳入 5,192 名健康无水痘史儿童，按随机数字表以个体为单位分两组分别接种水痘疫苗与对照疫苗，追踪发病计算保护率 PR = 81.04% 与效果指数 IE = 5.27。该设计属于？',
    targetPath: ['ed_exp', 'ed_field'],
    wrongHints: {
      ed_obs: '排雷：研究者人为随机安排疫苗接种，属于实验流行病学！',
      ed_rct: '排雷：对象是【尚未患病的健康儿童】且在自然现场评价一级预防疫苗效果，属于现场试验而非以病人为对象的临床试验。',
      ed_community: '排雷：本题按【儿童个体】随机数字分组，而非按整个学校/社区整群分配！',
    },
    defaultWrongHint: '人为预防干预 + 对象为健康非病人 + 以个体为单位随机！',
    successRubric: [
      '① 人为干预 → 实验流行病学 → 现场试验（Field Trial）。',
      '② 疫苗预防核心评价指标：保护率 PR = (P_1 - P_2)/P_1 × 100% = 81.04%，效果指数 IE = P_1 / P_2 = 5.27。',
    ],
    epiPreset: 'rct_varicella_vaccine',
  },

  /* ===================== VIEW 2: epi_freq (5 Questions) ===================== */
  {
    id: 'eq_f1_incidence',
    targetView: 'epi_freq',
    title: '模拟试题 P4 第3题·肺结核发病率',
    chapterTag: '第2章 · 发病率',
    stem: '【模拟试题】某地年初人口 10 万、年末 12 万，全年共发现肺结核 300 例（其中 250 例为去年以前诊断），现要测量该年人群【新发】肺结核的频率，应选用哪个指标？',
    targetPath: ['ef_inc_group', 'ef_incidence'],
    wrongHints: {
      ef_prev_group: '排雷：患病率把新旧 300 例全算进去；题干问的是该年【新发】频率，必须剔除 250 旧病例，属发病频率！',
      ef_attack: '排雷：时间跨度为整整 1 年、对象为全地区常规人口，应选常规【发病率】而非短期暴发专用的罹患率。',
      ef_sar: '排雷：题干并非计算易感密切接触者在一个潜伏期内的二代发病比例。',
    },
    defaultWrongHint: '抓关键词：1 年常规周期 + 测新发风险（扣旧病例）！',
    successRubric: [
      '① 发病频率测量指标 → 发病率（Incidence Rate）。',
      '② 新发病例 = 300 - 250 = 50；平均人口 = (10万+12万)/2 = 11万；发病率 = 50/11万 = 4.55/万！',
    ],
    epiPreset: 'freq_mock_tb',
  },
  {
    id: 'eq_f2_attack',
    targetView: 'epi_freq',
    title: '生日宴霍乱食物中毒暴发',
    chapterTag: '第2章 · 罹患率',
    stem: '参加某生日宴的 337 名宾客在 7 月 16—18 日短时间内突然出现 24 例腹泻病人，欲比较食用与未食用甲鱼者的短期发病风险以锁定可疑食品，首选哪个频率指标？',
    targetPath: ['ef_inc_group', 'ef_attack'],
    wrongHints: {
      ef_prev_group: '排雷：急性食物中毒暴发测的是新发生概率，不是慢性病静态患病率。',
      ef_incidence: '排雷：局限集体事件（一次宴会）、极短观察时间（3 天），专门称为【罹患率（Attack Rate）】！',
      ef_sar: '排雷：大家是共同进食同一食物导致的同源暴发，不是人传人的二代续发传播。',
    },
    defaultWrongHint: '局部范围 + 极短时间（3天）+ 食物中毒暴发！',
    successRubric: [
      '① 发病频率测量指标 → 罹患率（Attack Rate = 24/337 = 7.1%）。',
      '② 优点是能按具体暴露情况精确衡量短期发病概率，是暴发调查的核心工具。',
    ],
  },
  {
    id: 'eq_f3_sar',
    targetView: 'epi_freq',
    title: '家庭麻疹二代传播力评估',
    chapterTag: '第2章 · 续发率 SAR',
    stem: '某家庭首发 1 例麻疹患儿，欲在最短至最长潜伏期内评估该病在其余未曾患病、未接种疫苗的易感家庭接触者中的二代传播力，应选用哪个指标？',
    targetPath: ['ef_inc_group', 'ef_sar'],
    wrongHints: {
      ef_attack: '排雷：本题专门追踪首发病例之后一个潜伏期内易感接触者的【二代发病比例】，应选续发率（SAR）！',
      ef_prev_group: '排雷：衡量传染病传染力与二代新发风险，属于发病频率指标。',
    },
    defaultWrongHint: '抓关键词：首发病例 + 一个潜伏期内 + 易感接触者！',
    successRubric: [
      '① 发病频率测量指标 → 续发率（二代发病率，SAR）。',
      '② 分子与分母必须双重扣除原发病例，分母同时扣除既往已有免疫力者！',
    ],
  },
  {
    id: 'eq_f4_prevalence',
    targetView: 'epi_freq',
    title: '糖尿病社区负担与床位规划',
    chapterTag: '第2章 · 患病率',
    stem: '卫生行政部门欲通过横断面现况调查了解某市居民糖尿病新旧病例总规模，用于规划未来 5 年内分泌科床位与降糖药供应（且某延命新药推广后该指标会升高），应看哪个指标？',
    targetPath: ['ef_prev_group', 'ef_prevalence'],
    wrongHints: {
      ef_inc_group: '排雷：横断面包含新旧全部病例，且延命不根治药物延长病程 D 会使【患病率】升高而非发病率升高！',
      ef_infection: '排雷：糖尿病并非病原体感染性疾病，不适用感染率。',
    },
    defaultWrongHint: '慢性病 + 新旧病例全计 + 横断面调查 + 随病程 D 延长而升高！',
    successRubric: [
      '① 患病与感染频率 → 患病率（现患率，P ≈ I × D）。',
      '② 静态描述慢性病现患负担，广泛用于医疗资源与床位规划。',
    ],
  },
  {
    id: 'eq_f5_cfr',
    targetView: 'epi_freq',
    title: '急性传染病凶险度与救治评估',
    chapterTag: '第2章 · 病死率 CFR',
    stem: '某年某地 10 万人口中发生某急性传染病 1 万人，其中 600 人死于该病；现要衡量【确诊患者】因该病死亡的危险性及医院救治水平（算得 600/10,000 = 6%），应选用？',
    targetPath: ['ef_mort_group', 'ef_cfr'],
    wrongHints: {
      ef_mortality: '排雷：死亡率分母是全人群 10 万人（得 0.6%）；题干明确问的是【确诊患者中】死于该病的比例（分母 1 万人得 6%），那是病死率！',
      ef_survival: '排雷：生存率常用于慢性病/肿瘤 1 年、3 年、5 年随访存活比例，急性病凶险度看病死率。',
    },
    defaultWrongHint: '看清分母：分母是【同期该病患者数】而非总人口！',
    successRubric: [
      '① 死亡与生存频率 → 病死率（Case Fatality Rate = 600 / 10,000 = 6%）。',
      '② 稳态换算：病死率 = 某病死亡率 / 某病发病率 × 100%（0.6% / 10% = 6%）。',
    ],
    epiPreset: 'freq_ppt_covid',
  },

  /* ===================== VIEW 3: epi_screen (4 Questions) ===================== */
  {
    id: 'eq_s1_se',
    targetView: 'epi_screen',
    title: '恶性肿瘤初筛防漏诊指标',
    chapterTag: '第8章 · 灵敏度 Se',
    stem: '某消化道肿瘤早期治愈率高但漏诊后果极严重，现评估一项无创初筛试验“在金标准确诊患者中尽可能把真病人查出来、降低漏诊率”的核心能力，最应看哪个指标？',
    targetPath: ['es_validity_group', 'es_se_fnr'],
    wrongHints: {
      es_sp_fpr: '排雷：特异度衡量在非病人中排除无病的能力（防误诊）；题干聚焦【在患者中查出病人、防漏诊】，应看灵敏度 Se！',
      es_reliability: '排雷：可靠性看重复测量的一致性，不反映与金标准真值的符合度。',
      es_predictive: '排雷：预测值受人群患病率强烈影响，评估试验本身在患者中防漏诊的固有能力应看灵敏度！',
    },
    defaultWrongHint: '抓关键词：金标准确诊患者中查出病人 + 防漏诊！',
    successRubric: [
      '① 真实性评价指标 → 灵敏度 (Se = TP/(TP+FN)) 与假阴性率（漏诊率 = 1 - Se）。',
      '② 漏诊后果严重时应将截断值左移或采用【并联联合试验】以提高灵敏度。',
    ],
    epiPreset: 'screen_hba1c_ppt',
  },
  {
    id: 'eq_s2_sp',
    targetView: 'epi_screen',
    title: 'PPT 第8题·特异度与防误诊',
    chapterTag: '第8章 · 特异度 Sp',
    stem: '【07 筛检 PPT 自测第8题】一项后续确诊需有创穿刺且误诊心理打击极大的疾病筛检，现重点衡量“实际无病者按阴性标准被正确判断为无病的百分比”，对应哪个指标？',
    targetPath: ['es_validity_group', 'es_sp_fpr'],
    wrongHints: {
      es_se_fnr: '排雷：灵敏度是“实际有病判阳性”；题干问的是“实际无病判阴性”，应选特异度 Sp！',
      es_predictive: '排雷：阴性预测值是“判阴性者中实际无病的比例”，分母是判阴性者而非实际无病者！',
    },
    defaultWrongHint: '分母是【实际无病者】，分子是【判阴性者】！',
    successRubric: [
      '① 真实性评价指标 → 特异度 (Sp = TN/(FP+TN)) 与假阳性率（误诊率 = 1 - Sp）。',
      '② 误诊代价大时应将截断值右移或采用【串联联合试验】以提高特异度与阳性预测值。',
    ],
    epiPreset: 'screen_hba1c_ppt',
  },
  {
    id: 'eq_s3_reliability',
    targetView: 'epi_screen',
    title: '两位检验师盲法重测一致性',
    chapterTag: '第8章 · 可靠性与 Kappa',
    stem: '同一批 685 份血样由两位检验师分别独立采用同一糖化血红蛋白试剂盒盲法重复检测，欲扣除机遇碰巧一致后评价两次检测结果的重复稳定程度，应进入哪条分支？',
    targetPath: ['es_reliability'],
    wrongHints: {
      es_validity_group: '排雷：这里并未与“金标准”对比真假病，而是同一方法两次重复测量的稳定性，属于【可靠性（信度）】！',
      es_predictive: '排雷：预测值需要金标准与患病率来反推患病概率，不用于评估重测稳定性。',
    },
    defaultWrongHint: '同一受试者同条件下重复测量的一致程度 = 可靠性（信度）！',
    successRubric: [
      '① 可靠性评价 → 符合率 P_o 与 Kappa 一致性系数（本例 Kappa = 0.72，中、高一致性）。',
      '② 牢记模拟试题判断题第 10 题：重复多次获相同结果的稳定程度是【可靠性】，不是真实性！',
    ],
    epiPreset: 'screen_hba1c_ppt',
  },
  {
    id: 'eq_s4_predictive',
    targetView: 'epi_screen',
    title: 'PPT 第2/7题·高危人群患病率拉升',
    chapterTag: '第8章 · 预测值 Bayes',
    stem: '【07 筛检 PPT 自测第2/7题】同一项糖化血红蛋白筛检（Se = 83.3%, Sp = 67.5%）分别用于患病率 10% 的普通社区和 30% 的肥胖高危门诊，想知道“查出阳性的人真患糖尿病的概率”有何变化，应进入？',
    targetPath: ['es_predictive'],
    wrongHints: {
      es_validity_group: '排雷：灵敏度、特异度、漏诊率、误诊率是试验固有真实性，不随人群患病率改变！随患病率剧变的是预测值。',
      es_reliability: '排雷：本题问的是阳性结果代表真患病的概率，不是重测一致性。',
    },
    defaultWrongHint: '抓关键词：受人群患病率直接影响 + 筛检阳性者中真患病的概率！',
    successRubric: [
      '① 预测值评价 → 阳性预测值 (Pr+) 与阴性预测值 (Pr-)（病例对照设计必须用 Bayes 公式间接估算）。',
      '② 人群患病率从 10% 升至 30% 时，Pr+ 从 22.2% 大幅飙升至 52.3%（故筛检强调高危人群策略）！',
    ],
    epiPreset: 'screen_hba1c_ppt',
  },
];

/* ===================== MODE B: 10 BIAS SPOTTER CHALLENGES ===================== */
export const BIAS_SPOTTER_BANK: BiasSpotterQuestion[] = [
  {
    id: 'bs_01_berkson',
    chapterTag: '模拟试题第 18 题 · 选择偏倚',
    scenario:
      '【模拟试题原题】在以医院为基础的病例对照研究中，研究者从某三甲医院选取 200 例肺癌住院病例，并从同一家医院选取 200 例其他疾病住院病人作为对照，结果算得暴露与疾病的关联明显偏离真实人群。最容易出现的偏倚是？',
    options: [
      { id: 'berkson', label: 'A. 入院率偏倚（Berkson 偏倚）' },
      { id: 'neyman', label: 'B. 现患病例-新发病例偏倚（Neyman 偏倚）' },
      { id: 'detection', label: 'C. 检出症候偏倚' },
      { id: 'recall', label: 'D. 回忆偏倚' },
    ],
    correctOptionId: 'berkson',
    explanation:
      '不同疾病及合并某暴露因素的患者住院概率（入院率）不同，医院住院患者不能代表源人群暴露分布，即使源人群真实 OR = 1.0，医院样本也可能算出虚假的显著关联（如 PPT P79 算得假 OR = 1.86）。',
    controlMeasure: '尽可能从社区人群选病例与对照；若必用医院对象，应从多家/多类型医院选取，并用多种其他疾病混合做对照。',
    biasCategory: '选择偏倚',
  },
  {
    id: 'bs_02_neyman',
    chapterTag: '第6章 · 选择偏倚',
    scenario:
      '研究重度吸烟与急性心肌梗死的病例对照研究中，研究者只纳入门诊随访的“既往已确诊存活下来的心肌梗死老病号”，结果未纳入急性期猝死的重症患者，且不少老病号发病后已戒烟，导致明显低估了吸烟危害。这属于？',
    options: [
      { id: 'berkson', label: 'A. 入院率偏倚（Berkson 偏倚）' },
      { id: 'neyman', label: 'B. 现患病例-新发病例偏倚（Neyman 偏倚）' },
      { id: 'recall', label: 'C. 调查者偏倚' },
      { id: 'lead', label: 'D. 领先时间偏倚' },
    ],
    correctOptionId: 'neyman',
    explanation:
      '使用“现患（幸存）病例”代替“新发病例”，缺失了病死率高的重症病例，且现患病例确诊后暴露行为已发生改变，把与“存活”有关的因素错当病因。',
    controlMeasure: '病例对照研究应尽量选择【新发病例】（代表性好、暴露改变少、回忆准确）。',
    biasCategory: '选择偏倚',
  },
  {
    id: 'bs_03_detection',
    chapterTag: '第6章 PPT P83 · 选择偏倚',
    scenario:
      '研究绝经后服用雌激素与子宫内膜癌的关系时，发现服用雌激素易引起无痛性阴道出血促使妇女及早就医做诊刮，若以因出血就诊的病例分析算得 OR = 9.8，而以社区刮片普查病例分析 OR 仅 1.7。这种虚假夸大关联属于？',
    options: [
      { id: 'recall', label: 'A. 回忆偏倚' },
      { id: 'confounding', label: 'B. 混杂偏倚' },
      { id: 'detection', label: 'C. 检出症候偏倚（暴露偏倚）' },
      { id: 'length', label: 'D. 病程长短偏倚' },
    ],
    correctOptionId: 'detection',
    explanation:
      '暴露因素（雌激素）本身引起的伴随症状（出血）促使暴露者比未暴露者更早就医检查，大幅提高了该组隐匿早期病例的检出率，从而人为拔高 OR。',
    controlMeasure: '病例来源应涵盖无症状普查/筛检发现的病例，不局限于因特定症状就诊的住院病例。',
    biasCategory: '选择偏倚',
  },
  {
    id: 'bs_04_recall',
    chapterTag: '第6章 · 信息偏倚',
    scenario:
      '研究孕早期服药与新生儿先天畸形的病例对照研究中，畸形儿母亲反复自责并极仔细地回忆孕期每一次感冒服药，而健康新生儿母亲大多早已遗忘，导致病例组报告服药率虚假偏高。这属于？',
    options: [
      { id: 'recall', label: 'A. 回忆偏倚' },
      { id: 'neyman', label: 'B. 现患-新发病例偏倚' },
      { id: 'lost', label: 'C. 失访偏倚' },
      { id: 'overmatch', label: 'D. 匹配过度' },
    ],
    correctOptionId: 'recall',
    explanation:
      '病例组与对照组对既往暴露史回忆的准确性与完整性存在系统差异，是病例对照研究最常见、最难避免的信息偏倚（而前瞻性队列研究不存在回忆偏倚）。',
    controlMeasure: '选用新发病例、优先调阅客观孕期产检病历/处方档案而非仅靠口头回忆、采用标准化盲法问卷。',
    biasCategory: '信息偏倚',
  },
  {
    id: 'bs_05_lost_followup',
    chapterTag: '第5章 · 队列选择偏倚',
    scenario:
      '某项为期 10 年的前瞻性队列研究中，暴露组有 24% 的高危人员因外出务工或病情恶化中断联系退出观察，对照组失访率仅 4%，导致最终算得的 RR 明显失真。该偏倚属于？',
    options: [
      { id: 'recall', label: 'A. 回忆偏倚' },
      { id: 'lost', label: 'B. 失访偏倚（本质属选择偏倚）' },
      { id: 'contamination', label: 'C. 沾染偏倚' },
      { id: 'eco', label: 'D. 生态学谬误' },
    ],
    correctOptionId: 'lost',
    explanation:
      '前瞻性队列研究随访时间长，失访率超过 10% 且两组失访比例/特征不均衡时，留存人群不再代表原队列，引发严重失访偏倚（本质归类于选择偏倚）。',
    controlMeasure: '设计时选流动小的人群、样本量预增 10%、加强随访追踪确保失访率 ≤ 10%，并比较失访者与留存者基线特征。',
    biasCategory: '选择偏倚',
  },
  {
    id: 'bs_06_overmatching',
    chapterTag: '第6章 · 匹配红线',
    scenario:
      '研究居住环境大气 PM2.5 暴露与慢阻肺的 1:1 匹配病例对照研究，研究者除匹配年龄性别外，还把“居住在同一栋居民楼”作为匹配条件，结果算得 OR ≈ 1.02，把真实危险因素完全掩盖了。该设计犯了什么错误？',
    options: [
      { id: 'confounding', label: 'A. 未控制混杂偏倚' },
      { id: 'overmatch', label: 'B. 匹配过度（Overmatching）' },
      { id: 'berkson', label: 'C. 入院率偏倚' },
      { id: 'detection', label: 'D. 检出症候偏倚' },
    ],
    correctOptionId: 'overmatch',
    explanation:
      '“同栋楼居住”与研究暴露（室外 PM2.5）高度绑定，把它纳入匹配相当于把研究暴露本身给匹配掉了，人为使病例与对照暴露趋同、将真实 OR 拉向 1！',
    controlMeasure: '只匹配确证或高度怀疑的混杂因素，绝不把可疑病因、与暴露高度共线的变量或中间变量纳入匹配；1:R 不超过 1:4。',
    biasCategory: '设计/选择偏倚',
  },
  {
    id: 'bs_07_ecological',
    chapterTag: '第4章 · 描述性研究',
    scenario:
      '研究者汇总 20 个城市人均咖啡消费量与全市胰腺癌发病率，发现两者呈显著正相关（r = 0.72），于是直接宣称“个人每天喝咖啡越多，患胰腺癌的风险越高”。这种推论犯了哪种错误？',
    options: [
      { id: 'eco', label: 'A. 生态学谬误（Ecological fallacy）' },
      { id: 'lead', label: 'B. 领先时间偏倚' },
      { id: 'contamination', label: 'C. 沾染偏倚' },
      { id: 'neyman', label: 'D. 现患-新发偏倚' },
    ],
    correctOptionId: 'eco',
    explanation:
      '生态学研究缺乏个体水平的“喝咖啡—患癌”联合分布，且无法控制吸烟、老龄化等混杂（经济发达城市喝咖啡多且人口更老龄化），直接把群体相关外推到个体因果即生态学谬误。',
    controlMeasure: '生态学研究仅用于提出病因假设，验证必须开展个体水平的病例对照或队列研究。',
    biasCategory: '推论/混杂偏倚',
  },
  {
    id: 'bs_08_contamination',
    chapterTag: '第7章 · 实验实施偏倚',
    scenario:
      '一项为期 1 年的社区高血压减盐干预试验中，对照社区不少居民通过微信群和电视学到了干预社区推广的低钠盐做法并自行改吃低钠盐，结果两组血压降幅差距大幅缩小。这种现象称为？',
    options: [
      { id: 'cointerv', label: 'A. 干扰（Co-intervention，会高估疗效）' },
      { id: 'contamination', label: 'B. 沾染（Contamination，会低估疗效）' },
      { id: 'hawthorne', label: 'C. 安慰剂效应' },
      { id: 'recall', label: 'D. 回忆偏倚' },
    ],
    correctOptionId: 'contamination',
    explanation:
      '对照组额外接受了试验组的干预措施称为【沾染】，它会缩小试验组与对照组的差异，从而【低估】干预措施的真实效果（反之，试验组额外接受方案外有效措施称为【干扰】，会高估效果）。',
    controlMeasure: '临床试验严守盲法与安慰剂对照；社区试验采用整群随机并选择地理上彼此隔离的社区以防信息串扰。',
    biasCategory: '实验实施偏倚',
  },
  {
    id: 'bs_09_lead_time',
    chapterTag: '第8章 PPT P70 · 筛检偏倚',
    scenario:
      '某癌症患者若不筛检将于 1998 年出现症状确诊并于 2008 年死亡（存活 10 年）；参与筛检后于 1994 年临床前期即查出，但治疗未推迟其 2008 年死亡，统计表却记录其“诊断后存活 14 年”，使筛检组 5 年生存率看似大幅提高。这属于？',
    options: [
      { id: 'lead', label: 'A. 领先时间偏倚（Lead time bias）' },
      { id: 'length', label: 'B. 病程长短偏倚（Length bias）' },
      { id: 'volunteer', label: 'C. 健康志愿者偏倚' },
      { id: 'overdiag', label: 'D. 过度诊断偏倚' },
    ],
    correctOptionId: 'lead',
    explanation:
      '筛检只是把诊断时间点提前了 4 年（领先时间），患者实际死亡日期并未推迟，虚增了表面诊断后生存期，导致【高估】筛检效果。',
    controlMeasure: '评价筛检远期效果应采用 RCT 比较人群【疾病归因死亡率】是否真正降低，或在生存期中扣除领先时间。',
    biasCategory: '筛检评价偏倚',
  },
  {
    id: 'bs_10_length',
    chapterTag: '第8章 PPT P71 · 筛检偏倚',
    scenario:
      '某地区每年定期开展一次肺癌低剂量 CT 筛检：恶性度极高、倍增极快的肺癌多在两次筛检间隔内就迅速发病死亡而未被筛检捕获；被筛检出来的则大多是进展缓慢、临床前期极长、预后本就较好的病例，显得筛检组平均生存期明显更长。这属于？',
    options: [
      { id: 'lead', label: 'A. 领先时间偏倚' },
      { id: 'length', label: 'B. 病程长短偏倚（Length bias）' },
      { id: 'volunteer', label: 'C. 健康志愿者偏倚' },
      { id: 'recall', label: 'D. 回忆偏倚' },
    ],
    correctOptionId: 'length',
    explanation:
      '临床前期越长（恶性度低、进展慢）的病例被周期性横断面筛检“撞上”的概率越大，因此筛检组富集了预后本来就好的缓慢进展病例，从而【高估】筛检效果。',
    controlMeasure: '通过严格随机对照筛检试验（按意向筛检比较整组疾病归因死亡率）从根本上克服。',
    biasCategory: '筛检评价偏倚',
  },
];
