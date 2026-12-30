// View 1 (Epidemiology): 研究设计选法 · 竖向菱形决策树 (Ch 1, 4, 5, 6, 7)
// Strict vertical diamond DAG: entry -> gate -> branches -> terminal designs -> 3 convergence spine nodes
// Strictly aligned to Shen Hongbing 《流行病学》9th Ed., FJMU PPTs 01/03/04/05/06, and 2022 Syllabus

import type { DynamicConvergenceProfile, TreeNodeSpec } from '../data/types';

export const ED_CONVERGE_IDS = ['ed_metric', 'ed_bias', 'ed_causal'] as const;

export const ED_DEFAULT_PROFILE: DynamicConvergenceProfile = {
  pathName: '请点击上方任一研究设计节点，查看专属效应指标、偏倚与证据等级',
  familyLabel: '总览模板',
  statTitle: '核心效应指标与统计公式',
  statTex: String.raw`RR = \frac{I_e}{I_0},\quad OR = \frac{ad}{bc},\quad PR = \frac{|CER - EER|}{CER}\times 100\%`,
  dfLabel: '按设计类型动态匹配（点上方叶子卡片即联动）',
  dfNote: '描述性研究→患病率/构成比；队列研究→RR/AR/PAR；病例对照→OR；实验流行病学→PR/IE/ARR/NNT。',
  pvalueTableGuide: '选择偏倚（人没选对）靠设计阶段预防；信息偏倚（数没测准）靠盲法与客观记录。',
  pvalueSpssGuide: '混杂偏倚（第三者插足）设计阶段靠随机化/限制/匹配，分析阶段靠分层 Mantel-Haenszel 或多因素回归。',
  conclusionReject: '描述性研究：揭示三间分布、提出病因假设（因果论证强度弱）。',
  conclusionKeep: '分析性研究：检验病因假设（队列强于病例对照）；实验流行病学（RCT）：验证因果假设的金标准。',
  slot0Tag: '核心效应指标 / 统计模型',
  slot1LabelA: '高发偏倚：',
  slot1LabelB: '质控对策：',
};

export const EPI_DESIGN_NODES: TreeNodeSpec[] = [
  /* ===================== TOP SPINE: ENTRY & GATE ===================== */
  {
    id: 'ed_entry',
    role: 'entry',
    theme: 'navy',
    level: 'master',
    conditionTag: '第1章 · 流行病学总入口',
    title: '流行病学研究设计入口',
    subtitle: '以人群为研究单位，按「揭示现象 → 找出原因 → 提供措施」三阶段明确研究问题（PICO）',
    formulaTex: String.raw`\text{描述(提假设)} \to \text{分析(验假设)} \to \text{实验(证假设)}`,
    maskKeys: ['群体观点', '对比观点', '预防为主'],
    childrenIds: ['ed_intervene'],
    callout: {
      text: '仅需测算发病率/患病率/病死率/三间分布？切至视角 2「疾病分布与频率树」',
      topicId: '__switch_epi_freq__',
    },
    auxBadges: [
      { topicId: 'epi_aux_def_features', label: '定义与六大特征', kind: 'principle' },
      { topicId: 'epi_aux_three_biases', label: '三大偏倚总纲', kind: 'trap' },
    ],
    detail: {
      principle:
        '流行病学是研究人群中疾病与健康状况的分布及其影响因素，并研究防制疾病及促进健康的策略和措施的科学。选择研究方法的首要问题不是背公式，而是判断研究阶段：是要描绘现状（描述）、探索或检验病因（分析），还是验证药物/疫苗/干预是否有效（实验）。',
      caliber:
        '2022 考纲第 1 章【掌握】流行病学定义与重要观点；【熟悉】流行病学研究方法分类（观察法、实验法、数理法）与用途。',
      trap:
        '模拟试题高频辨析：流行病学不是以治疗个体为主，而是以人群和预防为主；由于现实中研究者往往不能人为施加有害暴露（如强迫人吸烟），观察法是流行病学最基本、最重要的方法。',
    },
  },
  {
    id: 'ed_intervene',
    role: 'gate',
    theme: 'navy',
    level: 'familiar',
    parentId: 'ed_entry',
    edgeLabel: '确定研究问题',
    conditionTag: '核心分水岭 · 是否人为施加干预',
    title: '判断是否对研究对象施加人为干预',
    subtitle: '自然状态下客观观察（观察法） vs 人为随机分配干预措施（实验法）',
    childrenIds: ['ed_obs', 'ed_exp'],
    auxBadges: [{ topicId: 'epi_aux_cc_vs_cohort', label: '证据强度梯度', kind: 'design' }],
    detail: {
      principle:
        '这是流行病学全部研究方法的第一道分水岭（06 实验流行病学 PPT P2 总图）：不施加人为干预、仅在自然条件下观察记录属于【观察法】（含描述性研究与分析性研究）；研究者按方案人为给予或撤除某种处理因素并随机分组追踪结局属于【实验法】。',
      caliber: '2022 考纲第 1 章【熟悉】流行病学研究方法分类；第 7 章【掌握】实验流行病学基本特征。',
      trap:
        '队列研究虽也分暴露组与非暴露组，但暴露是对象自然形成的（如自己抽烟、职业接触），研究者未施加干预，故队列研究属于【观察法】而非实验法！',
    },
  },

  /* ===================== LEFT WING: OBSERVATIONAL STUDIES ===================== */
  {
    id: 'ed_obs',
    role: 'category',
    theme: 'quant',
    level: 'familiar',
    parentId: 'ed_intervene',
    edgeLabel: '无干预：自然观察',
    conditionTag: '观察性研究 · 揭示分布 / 检验病因',
    title: '观察法（描述性 vs 分析性）',
    subtitle: '是否设立同期可比对照组以检验病因假设？无固定对照→描述性；设对照验因果→分析性',
    childrenIds: ['ed_desc', 'ed_analytic'],
    auxBadges: [{ topicId: 'epi_aux_cc_vs_cohort', label: '观察法双支柱对比', kind: 'design' }],
    detail: {
      principle:
        '观察法按研究目的和是否设立严格对照组分为两大支柱：描述性研究重在刻画疾病的三间分布、发现线索并提出病因假设；分析性研究（队列研究与病例对照研究）通过设立对照组比较暴露与结局关联，用于检验病因假设。',
      caliber: '2022 考纲第 1/4/5/6 章主干结构；模拟试题第 11 题核心考点。',
      trap: '现况研究调查后虽可在资料整理时按特征分层对比，但设计起点上一般不设对照组，仍属描述性研究。',
    },
  },

  /* ---- Branch 1A: Descriptive Studies (Ch 4) ---- */
  {
    id: 'ed_desc',
    role: 'decision',
    theme: 'est',
    level: 'familiar',
    parentId: 'ed_obs',
    edgeLabel: '揭示分布 / 提出假设',
    conditionTag: '第4章 · 描述性研究',
    title: '描述性研究（现况 / 生态学 / 暴发）',
    subtitle: '以个体为分析单位（现况研究） vs 以群体/地区为分析单位（生态学研究）',
    childrenIds: ['ed_cross_sec', 'ed_ecological'],
    auxBadges: [{ topicId: 'epi_aux_outbreak', label: '暴发调查步骤', kind: 'design' }],
    detail: {
      principle:
        '描述性研究利用常规监测记录或专门调查数据，按时间、地区、人群分组描述疾病分布并提出病因假设，主要包括现况研究、生态学研究、病例报告、病例系列、个案调查、历史资料分析和随访研究。',
      caliber:
        '2022 考纲第 4 章【掌握】现况调查与抽样调查；【熟悉】描述性研究定义与现况研究特点步骤；【了解】普查、偏倚及暴发调查。',
      trap: '描述性研究暴露与疾病往往同时测定，难以确立先因后果的时间顺序，一般仅用于提出假设。',
    },
  },
  {
    id: 'ed_cross_sec',
    role: 'method',
    theme: 'est',
    level: 'master',
    parentId: 'ed_desc',
    edgeLabel: '个体为单位（特定时点）',
    conditionTag: '第4章 · 普查 / 抽样调查',
    title: '现况研究（横断面 / 患病率研究）',
    subtitle: '调查特定时点人群现患状况；随机抽样遵循：分层 < 系统 ≈ 单纯随机 < 整群（误差）',
    formulaTex: String.raw`P = \frac{\text{特定时点新旧病例数}}{\text{该时点人口数}}\times K,\quad n = \frac{z_\alpha^2 p(1-p)}{d^2}`,
    maskKeys: ['患病率非发病率', '分层误差最小', '难以定因果时序'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'epi_aux_sampling', label: '五大抽样与样本量', kind: 'design' }],
    crossLink: {
      discipline: 'stats',
      view: 'ci',
      nodeId: 'ci_rate',
      label: '统计联动：总体率 95%CI',
    },
    convergenceProfile: {
      pathName: '现况研究（普查 / 抽样调查）',
      familyLabel: '描述性 · 第4章',
      statTitle: '患病率 P 与抽样样本量估算',
      statTex: String.raw`P = \frac{\text{某时点现患（新+旧）病例数}}{\text{该时点受检人口数}}\times K,\quad n = \frac{z_\alpha^2 p(1-p)}{d^2}`,
      dfLabel: '主要分析指标为【患病率】，而非发病率！',
      dfNote: '抽样误差由小到大：分层抽样 < 系统抽样 ≈ 单纯随机抽样 < 整群抽样。',
      pvalueTableGuide: '主观选人、任意换抽样法、无应答偏倚、幸存者偏倚（仅查到存活现患病例）、测量误差。',
      pvalueSpssGuide: '严格坚持随机抽样、提高应答与受检率、统一培训调查员、核查资料并结合分层/标化分析。',
      conclusionReject: '可描述现患水平、确定高危人群、提供病因线索并提出假设（结果外推性好）。',
      conclusionKeep: '局限：暴露与结局同时存在难以确定因果时序（固有特征如血型/基因除外），且不能直接获得发病率。',
      epiPreset: 'freq_mock_tb',
      slot0Tag: '核心指标与样本量',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控对策：',
      crossLink: {
        discipline: 'stats',
        view: 'ci',
        nodeId: 'ci_rate',
        label: '总体率 95%CI',
      },
    },
    detail: {
      principle:
        '现况研究又称横断面研究或患病率研究，像“给特定时点的人群拍一张快照”，分普查（调查总体全部人群，无抽样误差但工作量大、易漏查）和抽样调查（以随机样本推断总体，省力且更易质控）。',
      caliber:
        '2022 考纲第 4 章【掌握】现况调查与抽样调查的定义、原则及抽样方法（单纯随机、系统、分层、整群、多阶段）；模拟试题第 13 题与判断题第 7 题（“现况研究主要指标是发病率”→ 错！是患病率）。',
      workedExample: {
        badge: '03 描述性研究 PPT P21–P36',
        title: '某市居民高血压现患率抽样调查设计',
        problem:
          '欲了解某市 200 万成年居民高血压患病率及城乡/年龄差异，已知预期患病率 p = 25%，容许误差 d = 0.02，α = 0.05，应选何种研究与抽样方法？',
        steps: [
          {
            head: '第一步：确定研究类型',
            body: '在特定时点了解人群现患状况 → 选择【现况研究（抽样调查）】，核心指标为时点患病率。',
          },
          {
            head: '第二步：选择最优抽样方法',
            body: '按城乡与年龄先分层，再层内随机抽取（或大型调查采用多阶段分层整群抽样）；单纯比抽样误差则分层抽样最小。',
          },
          {
            head: '第三步：样本量估算',
            body: 'n = (1.96² × 0.25 × 0.75) / 0.02² ≈ 1,801 人（实际调查再考虑无应答扩大 10%～20%）。',
          },
        ],
      },
      trap:
        '三大考场红线：① 现况研究算的是患病率不是发病率（除非定期重复调查）；② 现况研究一般不能确定因果时序，但对出生即固定的固有特征（性别、血型、基因型）可作因果推断；③ 抽样误差最小的是分层抽样，最大的是整群抽样。',
      formulas: [
        {
          label: '时点患病率',
          tex: String.raw`P_{\text{时点}} = \frac{\text{某一时点某人群中某病新旧病例数}}{\text{该时点人口数}}\times K`,
        },
        {
          label: '现患率调查样本量估算公式',
          tex: String.raw`n = \frac{z_\alpha^2 \cdot p(1-p)}{d^2}`,
        },
      ],
    },
  },
  {
    id: 'ed_ecological',
    role: 'method',
    theme: 'est',
    level: 'familiar',
    parentId: 'ed_desc',
    edgeLabel: '群体为单位（地区/时间）',
    conditionTag: '第4章 · 群体水平相关研究',
    title: '生态学研究（比较 / 趋势研究）',
    subtitle: '以群体（国家/省市/社区）而非个体为观察分析单位；致命陷阱：生态学谬误',
    maskKeys: ['群体为单位', '生态学谬误', '无法控混杂'],
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '生态学研究（生态比较 / 生态趋势）',
      familyLabel: '描述性 · 第4章',
      statTitle: '群体暴露均值 vs 群体疾病率相关分析',
      statTex: String.raw`r\bigl(\bar{X}_{\text{群体}},\; I_{\text{群体}}\bigr)\quad\text{（观察单位 = 群体/地区）}`,
      dfLabel: '最基本特征：以【群体】为观察和分析单位！',
      dfNote: '分生态比较研究（不同地区横向比）和生态趋势研究（连续时间纵向看趋势）。',
      pvalueTableGuide: '最突出局限：生态学谬误（Ecological fallacy）——缺乏个体暴露与结局的联合分布资料。',
      pvalueSpssGuide: '无法控制个体水平混杂因素，仅可用于提供病因线索、提出假设或评估人群宏观干预趋势。',
      conclusionReject: '优点：利用常规统计/GIS/大数据，省时省力出结果快；个体剂量难测时（如空气污染）是唯一可选方案。',
      conclusionKeep: '结论红线：绝不可把群体水平的相关直接等同于个体水平的因果关系！',
      slot0Tag: '群体水平分析特征',
      slot1LabelA: '特有偏倚：',
      slot1LabelB: '适用边界：',
    },
    detail: {
      principle:
        '生态学研究又称相关性研究，在群体水平上观察不同地区（生态比较研究）或不同时间（生态趋势研究）某因素平均暴露水平与疾病发病率/死亡率之间的关系。',
      caliber:
        '2022 考纲第 4 章核心内容（03 描述性研究 PPT P48–P59 重点讲解）；模拟试题第 14 题原题：“以群体为观察分析单位的研究方法是？→ 生态学研究”。',
      workedExample: {
        badge: '模拟试题第 14 题 & PPT P58',
        title: '食盐人均消费量与各地区胃癌死亡率生态比较',
        problem:
          '利用全国 31 省人均食盐年消费量与各省胃癌死亡率绘制散点图并计算相关系数，该研究属何种设计？最需警惕什么偏倚？',
        steps: [
          {
            head: '第一步：识别观察分析单位',
            body: '数据以“省（群体）”而非“个人”为分析单位 → 属于【生态学研究（生态比较研究）】。',
          },
          {
            head: '第二步：识别特有局限性',
            body: '不知道高盐消费的个人是否正是患胃癌的个人，且未控制幽门螺杆菌、吸烟等混杂因素 → 极易产生【生态学谬误】。',
          },
        ],
      },
      trap:
        '生态学谬误产生的三大原因（PPT P58）：① 缺乏个体暴露与结局的联合分布资料；② 无法控制可疑混杂因素；③ 群体平均暴露值不等于个体的真实暴露水平。',
    },
  },

  /* ---- Branch 1B: Analytic Studies (Ch 5 Cohort + Ch 6 Case-Control) ---- */
  {
    id: 'ed_analytic',
    role: 'decision',
    theme: 'quant',
    level: 'master',
    parentId: 'ed_obs',
    edgeLabel: '设对照组 / 检验假设',
    conditionTag: '第5/6章 · 分析性研究分水岭',
    title: '分析性研究：判断因果推演方向',
    subtitle: '由因及果（按暴露分组随访结局→队列研究） vs 由果及因（按患病分组追溯暴露→病例对照）',
    childrenIds: ['ed_cohort', 'ed_cc'],
    auxBadges: [{ topicId: 'epi_aux_cc_vs_cohort', label: '队列 vs 病例对照', kind: 'design' }],
    detail: {
      principle:
        '分析性研究是流行病学检验病因假设的两大核心方法：队列研究先按是否暴露分组、顺时间追踪结局（前瞻性逻辑，由因及果）；病例对照研究先按是否患病分病例组与对照组、倒推既往暴露史（回顾性逻辑，由果及因）。',
      caliber: '2022 考纲第 5 章（队列研究）与第 6 章（病例对照研究）均为最高分值核心章节。',
      trap: '历史性队列研究虽然利用的是过去的历史档案，但分组依据仍然是“过去某时点是否暴露”，时间顺序依然是【由因及果】，绝不是病例对照研究！',
    },
  },

  /* ---- Cohort Study Branch (Ch 5) ---- */
  {
    id: 'ed_cohort',
    role: 'decision',
    theme: 'quant',
    level: 'familiar',
    parentId: 'ed_analytic',
    edgeLabel: '由因及果（按暴露分组）',
    conditionTag: '第5章 · 队列研究类型选择',
    title: '队列研究（Cohort Study）',
    subtitle: '先按暴露 E / Ē 分组，追踪发病或死亡结局；可一因多果，直接算发病率与 RR',
    formulaTex: String.raw`RR = \frac{I_e}{I_0},\quad AR = I_e - I_0,\quad PAR = I_t - I_0`,
    maskKeys: ['由因及果', '无回忆偏倚', '一因多果'],
    childrenIds: ['ed_cohort_prosp', 'ed_cohort_hist'],
    auxBadges: [
      { topicId: 'epi_aux_person_time', label: '固定CI vs 动态ID/SMR', kind: 'principle' },
      { topicId: 'epi_aux_rr_ar_par', label: 'RR vs AR/PAR', kind: 'trap' },
    ],
    detail: {
      principle:
        '将未患所研究疾病的人群按暴露情况分为暴露组（E）和非暴露组（Ē，分内对照、外对照、总人口对照、多重对照），追踪随访比较两组结局发生率（固定队列算 CI，动态队列算发病密度 ID）。',
      caliber:
        '2022 考纲第 5 章【掌握】研究人群选择、随访期确定、资料整理与分析（CI/ID/RR/AR/AR%/PAR/PAR%/SMR）；【熟悉】定义、特点、三类型与应用范围；【了解】样本量、偏倚与优缺点。',
      trap: '前瞻性队列一般要求所研究疾病发病率不低于 5‰；极罕见病不宜直接做前瞻性队列。',
    },
  },
  {
    id: 'ed_cohort_prosp',
    role: 'method',
    theme: 'quant',
    level: 'master',
    parentId: 'ed_cohort',
    edgeLabel: '现在分组 → 随访将来',
    conditionTag: '第5章 · 最经典队列设计',
    title: '前瞻性队列研究（CI / 发病密度 ID）',
    subtitle: '直接测定暴露与新发结局，无回忆偏倚，因果论证在观察法中最强',
    formulaTex: String.raw`RR = \frac{a/n_1}{c/n_0},\quad AR\% = \frac{RR-1}{RR}\times 100\%`,
    maskKeys: ['无回忆偏倚', '易失访偏倚', '发病率≥5‰'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'epi_aux_rr_ar_par', label: 'RR病因 vs AR公卫', kind: 'trap' }],
    crossLink: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_chi_2x2',
      label: '统计联动：四格表 χ² 检验',
    },
    convergenceProfile: {
      pathName: '前瞻性队列研究（固定 CI / 动态 ID）',
      familyLabel: '队列研究 · 第5章',
      statTitle: 'RR、AR、AR% (EF) 与 PAR / PAR%',
      statTex: String.raw`RR = \frac{I_e}{I_0},\quad AR = I_e - I_0,\quad PAR\% = \frac{P_e(RR-1)}{P_e(RR-1)+1}\times 100\%`,
      dfLabel: '固定队列算累积发病率 CI；有失访/进出算发病密度 ID（人年）',
      dfNote: 'RR 看病因学关联强度（95%CI 不含 1 有统计学意义）；AR/PAR 看消除暴露后的公共卫生预防价值。',
      pvalueTableGuide: '最易发生【失访偏倚】（属选择偏倚，要求失访率 ≤ 10%），另需防选择偏倚、信息偏倚与混杂偏倚。',
      pvalueSpssGuide: '设计时样本量预留 +10% 防失访、选稳定人群；无回忆偏倚；混杂靠限制/匹配及分层/多因素模型控制。',
      conclusionReject: 'RR > 1 且 95%CI 不含 1（P < 0.05）：该暴露为危险因素，结合剂量-反应关系增强因果推断。',
      conclusionKeep: 'RR ≈ 1 或 95%CI 包含 1：尚不能认为暴露与结局存在统计学关联（同时核查样本量与随访期是否足够）。',
      epiPreset: 'cohort_chol_chd',
      slot0Tag: '队列效应与显著性',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控对策：',
      crossLink: {
        discipline: 'stats',
        view: 'hypothesis',
        nodeId: 'ht_chi_2x2',
        label: '四格表 χ² 检验',
      },
    },
    detail: {
      principle:
        '研究队列在“现在”确定，先严格测量基线暴露并排除基线已患病者，再向未来随访直至出现观察终点（发病/死亡）或达到观察终止时间。',
      caliber:
        '2022 考纲第 5 章【掌握】资料整理分析全部核心指标；04 队列研究 PPT P16–P18, P53–P63 为考试重中之重。',
      workedExample: {
        badge: '04 队列研究 PPT P63',
        title: '高胆固醇与冠心病 6 年前瞻性队列研究',
        problem:
          '40~59 岁男性随访 6 年：基线血清胆固醇 >245 mg/dl 组 424 人中发生冠心病 51 例；<210 mg/dl 对照组 454 人中发生 16 例。求两组累积发病率 CI、RR、AR 与 AR%。',
        steps: [
          {
            head: '第一步：算两组 6 年累积发病率',
            body: 'I_e = 51 / 424 = 12.03%；I_0 = 16 / 454 = 3.52%。',
          },
          {
            head: '第二步：算关联强度 RR',
            body: 'RR = 0.1203 / 0.0352 = 3.41（强正关联，95%CI = 1.98 ~ 5.90，不包含 1，χ² = 22.41，P < 0.001）。',
          },
          {
            head: '第三步：算公共卫生归因指标',
            body: 'AR = 12.03% - 3.52% = 8.51%；AR% (EF) = (12.03 - 3.52)/12.03 = 70.7%（暴露组冠心病中约 70.7% 归因于高胆固醇）。',
          },
        ],
        epiPreset: 'cohort_chol_chd',
      },
      trap:
        '① 观察终点（个体出现预期结局事件）≠ 观察终止时间（整个研究截止日期）；② 前瞻性队列绝不会产生“回忆偏倚”（先测暴露、后发结局），但最易出现“失访偏倚”。',
      formulas: [
        {
          label: '相对危险度 RR 与 Katz 精确 95%CI',
          tex: String.raw`RR = \frac{a/n_1}{c/n_0},\quad \operatorname{Var}(\ln RR) = \frac{1}{a}-\frac{1}{n_1}+\frac{1}{c}-\frac{1}{n_0}`,
        },
        {
          label: 'AR、AR% 与 PAR%',
          tex: String.raw`AR = I_e - I_0,\quad AR\% = \frac{RR-1}{RR}\times 100\%,\quad PAR\% = \frac{I_t - I_0}{I_t}\times 100\%`,
        },
      ],
    },
  },
  {
    id: 'ed_cohort_hist',
    role: 'method',
    theme: 'quant',
    level: 'familiar',
    parentId: 'ed_cohort',
    edgeLabel: '过去分组（档案 / 双向）',
    conditionTag: '第5章 · 省时由因及果',
    title: '历史性 / 双向性队列研究（含 SMR）',
    subtitle: '据过去档案分暴露组；结局已出现→历史性队列；人时不足需继续前瞻→双向性队列',
    formulaTex: String.raw`SMR = \frac{\text{实际观察发病(死亡)数}}{\text{标准人口预期发病(死亡)数}}`,
    maskKeys: ['时间仍由因及果', '依赖历史档案', '职业队列常用SMR'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'epi_aux_person_time', label: 'SMR / SPMR 口径', kind: 'principle' }],
    convergenceProfile: {
      pathName: '历史性 / 双向性队列研究',
      familyLabel: '队列研究 · 第5章',
      statTitle: '发病密度 ID、RR 与标化死亡比 SMR',
      statTex: String.raw`ID = \frac{\text{发病或死亡数}}{\text{观察人年数}},\quad SMR = \frac{O}{E}`,
      dfLabel: '虽查历史资料，但按过去暴露分组，时间逻辑仍为【由因及果】',
      dfNote: '常用于工厂职业暴露队列（石棉、苯、放射线等）与罕见暴露研究；若无分母人口仅知死因构成用 SPMR。',
      pvalueTableGuide: '历史档案不全或丢失致选择偏倚、原始记录未按科研标准收集导致信息偏倚、健康工人效应。',
      pvalueSpssGuide: '核实原始人事/职业暴露档案完整性；若暴露至现在尚未满潜伏期/效应期，升级为双向性队列继续随访。',
      conclusionReject: 'SMR > 1 且 95%CI 不含 1：该暴露队列发病/死亡危险显著高于标准全人群（为其 SMR 倍）。',
      conclusionKeep: 'SMR ≈ 1 或 < 1：注意排查职业人群常见的“健康工人效应”（就业筛查使工人基线比普通人群更健康）。',
      epiPreset: 'cohort_smoke_lung',
      slot0Tag: '人时发病密度与 SMR',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控对策：',
    },
    detail: {
      principle:
        '历史性（回顾性）队列根据过去完整可靠的档案将对象按既往暴露分组，研究开始时结局已经发生，省时省力；若从过去暴露到现在的观察时间尚不够长，则继续向前随访一段时期，构成双向性队列。',
      caliber: '2022 考纲第 5 章【熟悉】队列研究类型（前瞻、历史、双向）；【掌握】人时、ID、SMR 计算与意义。',
      trap:
        '最高频概念混淆：历史性队列 ≠ 病例对照研究！历史性队列是“回到过去按暴露分组，顺着时间看到现在看谁得病”（由因及果）；病例对照是“在现在按是否得病分组，往回查过去谁暴露”（由果及因）。',
      formulas: [
        {
          label: '标化死亡比 (SMR) 与标化比例死亡比 (SPMR)',
          tex: String.raw`SMR = \frac{O}{E} = \frac{\text{实际死亡数}}{\sum (\text{标准人口率}\times \text{观察人口数})}`,
        },
      ],
    },
  },

  /* ---- Case-Control Branch (Ch 6) ---- */
  {
    id: 'ed_cc',
    role: 'decision',
    theme: 'qual',
    level: 'master',
    parentId: 'ed_analytic',
    edgeLabel: '由果及因（按患病分组）',
    conditionTag: '第6章 · 病例对照研究',
    title: '病例对照研究（罕见病首选）',
    subtitle: '选确诊病例与可比对照，回顾既往暴露史；可一果多因，以比值比 OR 估计关联强度',
    formulaTex: String.raw`OR = \frac{a/c}{b/d} = \frac{ad}{bc}\quad\text{（非匹配）},\qquad OR = \frac{c}{b}\quad\text{（1:1 匹配）}`,
    maskKeys: ['由果及因', '罕见病首选', '新发病例优于现患'],
    childrenIds: ['ed_cc_unmatched', 'ed_cc_matched', 'ed_cc_stratified', 'ed_cc_graded'],
    auxBadges: [
      { topicId: 'epi_aux_or_approx_rr', label: 'OR≈RR条件与强度', kind: 'principle' },
      { topicId: 'epi_aux_matching_over', label: '匹配1:4与匹配过度', kind: 'trap' },
    ],
    detail: {
      principle:
        '按是否患目标疾病分为病例组（优先选诊断明确的新发病例）与对照组（必须代表产生病例的源人群），回顾比较两组既往暴露比值，计算 OR 及 95%CI。',
      caliber:
        '2022 考纲第 6 章【掌握】病例与对照选择、非匹配/成组匹配分析、个体匹配分析、OR 计算与意义；【熟悉】分层与分级分析、优缺点；【了解】衍生类型（巢式/病例-队列）、多因素 Logistic 回归、偏倚及控制。',
      trap: '病例对照研究不能计算暴露组与非暴露组的发病率，故不能直接算 RR！只有当发病率 < 5% 且对照代表源人群时，OR 才良好近似 RR。',
    },
  },
  {
    id: 'ed_cc_unmatched',
    role: 'method',
    theme: 'qual',
    level: 'master',
    parentId: 'ed_cc',
    edgeLabel: '独立抽选 / 成组匹配',
    conditionTag: '第6章 · 四格表 OR = ad / bc',
    title: '非匹配 / 成组匹配病例对照',
    subtitle: '四格表行=暴露(+/-)、列=病例/对照；先 χ² 验关联，再算 OR 与 Woolf/Miettinen 95%CI',
    formulaTex: String.raw`OR = \frac{ad}{bc},\quad \chi^2 = \frac{t(ad-bc)^2}{n_1 n_0 m_1 m_0}`,
    maskKeys: ['OR = ad/bc', 'Woolf区间比Miettinen宽', '入院率与回忆偏倚'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'epi_aux_or_approx_rr', label: 'Woolf vs Miettinen', kind: 'principle' }],
    crossLink: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_chi_pearson',
      label: '统计联动：独立四格表 χ²',
    },
    convergenceProfile: {
      pathName: '非匹配 / 成组匹配病例对照研究',
      familyLabel: '病例对照 · 第6章',
      statTitle: '非匹配 OR、四格表 χ² 与 95%CI',
      statTex: String.raw`OR = \frac{ad}{bc},\quad OR_{95\%CI}^{\text{Miettinen}} = OR^{1 \pm 1.96/\sqrt{\chi^2}}`,
      dfLabel: 'ν = 1（n≥40 且 T≥5 直接法；1≤T<5 Yates 校正；n<40 或 T<1 用 Fisher）',
      dfNote: '多因素分析用【非条件 Logistic 回归】；Woolf 自然对数法 95%CI 通常略宽于 Miettinen 法。',
      pvalueTableGuide: '医院对照易致入院率偏倚（Berkson）；用现患病例易致现患-新发偏倚（Neyman）；回顾询问易致回忆偏倚。',
      pvalueSpssGuide: '尽量从社区或多家医院选新发病例与多病种对照，查阅客观病历，采用盲法调查。',
      conclusionReject: 'χ² 检验 P < 0.05 且 OR 95%CI 不包含 1：OR > 1 提示危险因素，OR < 1 提示保护因素。',
      conclusionKeep: 'P > 0.05 且 95%CI 包含 1：尚不能认为该暴露与疾病存在统计学关联。',
      epiPreset: 'cc_doll_hill',
      slot0Tag: 'OR、χ² 与 95%CI',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控对策：',
      crossLink: {
        discipline: 'stats',
        view: 'hypothesis',
        nodeId: 'ht_chi_pearson',
        label: '四格表 χ² 检验',
      },
    },
    detail: {
      principle:
        '病例组暴露比值 = a/c，对照组暴露比值 = b/d，二者之比 OR = (a/c)/(b/d) = ad/bc。先做四格表 χ² 检验判断关联是否由抽样误差所致，再用 OR 与 95%CI 量化关联强度。',
      caliber: '2022 考纲第 6 章【掌握】；05 病例对照研究 PPT P54–P62 经典 Doll & Hill (1956) 原题。',
      workedExample: {
        badge: '05 病例对照 PPT P62（Doll & Hill）',
        title: '吸烟与肺癌非匹配病例对照研究',
        problem:
          '肺癌病例 709 例中吸烟 688 例（a=688, c=21），对照 709 例中吸烟 650 例（b=650, d=59）。检验关联并求 OR 及 95%CI。',
        steps: [
          {
            head: '第一步：四格表 χ² 检验',
            body: 't = 1418，T_min = 40 ≥ 5 → 直接法 χ² = 1418×(688×59 - 650×21)² / (1338×80×709×709) = 19.13，ν = 1，P < 0.01。',
          },
          {
            head: '第二步：计算 OR 与 95%CI',
            body: 'OR = (688×59)/(650×21) = 2.97；Miettinen 法 95%CI = 1.82 ~ 4.85（Woolf 法 1.79 ~ 4.94，不含 1），提示吸烟是肺癌的危险因素。',
          },
        ],
        epiPreset: 'cc_doll_hill',
      },
      trap: '注意区分非匹配四格表与队列四格表的行列排布（PPT P56）：病例对照常用【行=暴露、列=病例/对照】，而队列常用【行=暴露/对照、列=病例/非病例】，但无论哪种排布 OR 都是对角线乘积比 ad/bc！',
      formulas: [
        {
          label: '非匹配 OR 与 Miettinen / Woolf 95%CI',
          tex: String.raw`OR = \frac{ad}{bc},\quad OR^{1 \pm 1.96/\sqrt{\chi^2}},\quad \exp\!\left(\ln OR \pm 1.96\sqrt{\frac{1}{a}+\frac{1}{b}+\frac{1}{c}+\frac{1}{d}}\right)`,
        },
      ],
    },
  },
  {
    id: 'ed_cc_matched',
    role: 'method',
    theme: 'qual',
    level: 'master',
    parentId: 'ed_cc',
    edgeLabel: '1:1 配对 / 1:R 匹配',
    conditionTag: '第6章 · 本校口径 OR = c / b',
    title: '个体匹配（1:1 配对）病例对照',
    subtitle: '行=对照、列=病例：只看不一致对子 b（对照+病例-）与 c（病例+对照-），OR = c / b',
    formulaTex: String.raw`OR = \frac{c}{b},\quad \chi^2 = \frac{(b-c)^2}{b+c}\;\;(b+c\ge 40)`,
    maskKeys: ['OR = c / b（看清格位！）', 'b+c < 40 用校正法', '1:R 最多 1:4'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'epi_aux_matching_over', label: '1:4上限与匹配过度', kind: 'trap' }],
    crossLink: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_mc_std',
      label: '统计联动：配对 McNemar 检验',
    },
    convergenceProfile: {
      pathName: '1:1 个体匹配病例对照研究（OR = c / b）',
      familyLabel: '配对病例对照 · 第6章',
      statTitle: '配对 McNemar χ² 与 OR = c / b',
      statTex: String.raw`OR = \frac{c}{b},\quad \chi^2 = \frac{(|b-c|-1)^2}{b+c}\;\;(b+c < 40)`,
      dfLabel: 'ν = 1（只看不一致对子 b+c；a、d 不入公式！）',
      dfNote: '严格记清格位含义：分子 = 病例暴露而对照未暴露的对子数 c；分母 = 对照暴露而病例未暴露的对子数 b。多因素用【条件 Logistic 回归】。',
      pvalueTableGuide: '最需警惕【匹配过度】（误把可疑病因或中间变量纳入匹配）及忽视配对结构错用成组四格表分析！',
      pvalueSpssGuide: '匹配比例 1:R 中 R 一般不超过 4；匹配变量仅选已知混杂因素；必须使用配对公式或条件 Logistic 回归。',
      conclusionReject: 'McNemar χ² 检验 P < 0.05 且 OR 95%CI 不含 1：病例暴露显著多于对照（c > b ⇒ OR > 1 为危险因素）。',
      conclusionKeep: 'P > 0.05 且 95%CI 包含 1：不一致对子 b 与 c 差异无统计学意义。',
      epiPreset: 'cc_matched_mock_esoph',
      slot0Tag: '配对 OR 与 McNemar χ²',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控对策：',
      crossLink: {
        discipline: 'stats',
        view: 'hypothesis',
        nodeId: 'ht_mc_std',
        label: '配对 McNemar 检验',
      },
    },
    detail: {
      principle:
        '1:1 匹配将病例与对照在年龄、性别等混杂因素上逐对绑定，以“对子”为分析单位。两人都暴露（a）或都不暴露（d）的对子不反映差异，所有关联信息完全来自暴露状态不一致的对子 b 和 c。',
      caliber:
        '2022 考纲第 6 章【掌握】个体匹配资料分析与 OR 计算；严格对齐 05 病例对照 PPT P63–P64（行=对照、列=病例，b=对照+病例-、c=病例+对照-，故 OR = c/b）及模拟试题 P4 第 4 题！',
      workedExample: {
        badge: '模拟试题 P4 第 4 题（93 对食管癌）',
        title: '吸烟与食管癌 1:1 匹配病例对照 OR 计算',
        problem:
          '共纳入 93 对研究对象：病例与对照均吸烟 55 对（a=55），均不吸烟 6 对（d=6），病例吸烟而对照不吸烟 26 对（c=26）。求 OR 值。',
        steps: [
          {
            head: '第一步：反推缺失的不一致格 b',
            body: '总对子数 a + b + c + d = 93 ⇒ 对照吸烟而病例不吸烟的对子数 b = 93 - 55 - 6 - 26 = 6 对。',
          },
          {
            head: '第二步：按格位含义算 OR',
            body: 'OR = (病例+对照-) / (对照+病例-) = c / b = 26 / 6 = 4.33 ≈ 4.3（选 A）。',
          },
          {
            head: '第三步：附配对 McNemar 检验',
            body: 'b + c = 32 < 40，用校正公式 χ² = (|6 - 26| - 1)² / 32 = 11.28，P < 0.001，差异有统计学意义。',
          },
        ],
        epiPreset: 'cc_matched_mock_esoph',
      },
      trap: '绝对不要死记硬背字母“b/c 还是 c/b”——不同参考书行列排法相反！考场万能口诀：【分子永远是“病例有暴露、对照无暴露”的对子数，分母永远是“对照有暴露、病例无暴露”的对子数】！（本校 PPT P63 表格中恰好是 c/b）。',
      formulas: [
        {
          label: '1:1 配对 OR 与 McNemar χ²（PPT P63 口径）',
          tex: String.raw`OR = \frac{c}{b},\quad \chi^2 = \frac{(b-c)^2}{b+c}\;(b+c\ge 40),\quad \chi^2_{\text{校正}} = \frac{(|b-c|-1)^2}{b+c}\;(b+c<40)`,
        },
      ],
    },
  },
  {
    id: 'ed_cc_stratified',
    role: 'method',
    theme: 'qual',
    level: 'familiar',
    parentId: 'ed_cc',
    edgeLabel: '存在可疑混杂因素',
    conditionTag: '第6章 · Mantel-Haenszel 分层',
    title: '分层分析（混杂 vs 效应修饰）',
    subtitle: '先 Woolf 齐性检验：各层一致→算 OR_MH 与 cOR 判混杂；各层异质→存在交互作用不可合并',
    formulaTex: String.raw`OR_{MH} = \frac{\sum (a_i d_i / t_i)}{\sum (b_i c_i / t_i)},\quad \chi^2_{MH} = \frac{\left[\sum a_i - \sum E(a_i)\right]^2}{\sum V(a_i)}`,
    maskKeys: ['先齐性检验', '异质=交互作用', 'aOR≠cOR=有混杂'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'epi_aux_three_biases', label: '混杂三条件', kind: 'trap' }],
    convergenceProfile: {
      pathName: '分层分析（Mantel-Haenszel + Woolf 齐性检验）',
      familyLabel: '混杂控制 · 第6章',
      statTitle: 'Mantel-Haenszel 合并 OR_MH 与 χ²_MH',
      statTex: String.raw`OR_{MH} = \frac{\sum (a_i d_i / t_i)}{\sum (b_i c_i / t_i)},\quad E(a_i)=\frac{m_{1i}n_{1i}}{t_i}`,
      dfLabel: '先做 Woolf 齐性检验（ν = 层数 - 1），同质才合并算 OR_MH（ν = 1）',
      dfNote: '核心判据：① 各层 OR 显著不同→效应修饰（交互作用），分别报告各层 OR；② 同质且 aOR ≠ cOR → 存在混杂作用！',
      pvalueTableGuide: '混杂因子同时满足 3 条件：是结局危险因素、与暴露相关、不是暴露到结局的中间变量。',
      pvalueSpssGuide: '若混杂因素过多、分层后每层样本太稀（稀疏表），应升级为多因素 Logistic 回归模型。',
      conclusionReject: 'Woolf 齐性 P ≥ 0.05 且 aOR 与 cOR 差异明显：证明分层因素起混杂作用，应报告调整后 OR_MH。',
      conclusionKeep: 'Woolf 齐性 P < 0.05：各层 OR 异质，说明存在效应修饰（交互作用），禁止强行合并报总 OR！',
      epiPreset: 'cc_stratified_alcohol',
      slot0Tag: '分层合并 OR_MH 与齐性检验',
      slot1LabelA: '混杂三条件：',
      slot1LabelB: '分析升级：',
    },
    detail: {
      principle:
        '分层分析按可疑混杂因素（如性别、吸烟、年龄）将病例和对照切分到同质层内，消除该因素在层内的分布不均，从而辨别真实关联是混杂偏倚还是效应修饰（交互作用）。',
      caliber: '2022 考纲第 6 章【熟悉】病例对照分层分析；05 病例对照 PPT P67–P71 完整五步流程图与饮酒食管癌原题。',
      workedExample: {
        badge: '05 病例对照 PPT P69–P71',
        title: '饮酒与食管癌按吸烟分层 Mantel-Haenszel 分析',
        problem:
          '粗表饮酒与食管癌 cOR = 4.35（χ² = 61.88）。按吸烟分层：不吸烟层（62, 207, 16, 241）OR_1 = 4.51；吸烟层（102, 190, 20, 138）OR_2 = 3.70。判断吸烟是否起混杂作用。',
        steps: [
          {
            head: '第一步：Woolf 齐性检验',
            body: '两层 OR（4.51 vs 3.70）接近，齐性检验 P > 0.05 → 各层同质，无明显交互作用，可合并计算。',
          },
          {
            head: '第二步：计算 Mantel-Haenszel 合并值',
            body: 'χ²_MH = 54.70（P < 0.001），OR_MH = 4.05（95%CI = 2.80 ~ 5.87）。',
          },
          {
            head: '第三步：比较 aOR 与 cOR',
            body: '分层后 OR_MH（4.05）较粗 cOR（4.35）略降，说明吸烟产生了弱的正混杂效应（略微夸大了饮酒与食管癌的关联），饮酒本身仍是独立危险因素。',
          },
        ],
        epiPreset: 'cc_stratified_alcohol',
      },
      trap: '混杂 vs 交互作用（效应修饰）的区别：混杂是“需要控制掉的偏倚”（各层 OR 差不多，但和粗 OR 不同）；交互作用是“客观存在的生物学现象，不能消除也不应强行合并，必须分层报告”！',
      formulas: [
        {
          label: 'Mantel-Haenszel 总 OR 与总 χ²',
          tex: String.raw`OR_{MH} = \frac{\sum_{i=1}^I (a_i d_i / t_i)}{\sum_{i=1}^I (b_i c_i / t_i)},\quad V(a_i) = \frac{m_{1i}m_{0i}n_{1i}n_{0i}}{t_i^2(t_i-1)}`,
        },
      ],
    },
  },
  {
    id: 'ed_cc_graded',
    role: 'method',
    theme: 'qual',
    level: 'familiar',
    parentId: 'ed_cc',
    edgeLabel: '多级有序暴露水平',
    conditionTag: '第6章 · 剂量-反应关系',
    title: '分级暴露资料分析（趋势 χ²）',
    subtitle: '以无暴露/最低水平为参照（OR=1），逐级算 OR_i = a_i d / (b_i c) 并做趋势检验',
    formulaTex: String.raw`OR_i = \frac{a_i d}{b_i c},\quad \text{趋势 }\chi^2\;(\nu=1)`,
    maskKeys: ['最低暴露作参照', '趋势χ²(ν=1)', '加强因果推断'],
    isTerminalMethod: true,
    crossLink: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_chi_rc',
      label: '统计联动：R × C 列联表 χ²',
    },
    convergenceProfile: {
      pathName: '分级暴露资料分析（剂量-反应关系）',
      familyLabel: '病例对照 · 第6章',
      statTitle: '逐级 OR_i 与 Cochran-Armitage 趋势 χ²',
      statTex: String.raw`OR_i = \frac{a_i d}{b_i c},\quad \chi^2_{\text{总}} = n\!\left(\sum \frac{A_{ij}^2}{n_i m_j} - 1\right)`,
      dfLabel: '总体 χ² 自由度 ν = k - 1；线性趋势 χ² 自由度 ν = 1',
      dfNote: '随着暴露剂量/持续时间逐级增加，若 OR_i 单调递增且趋势检验 P < 0.05，则显著强化因果关联的证据。',
      pvalueTableGuide: '暴露分级切点划分不当或回忆剂量不准引起错分偏倚（无差异错分通常把 OR 拉向 1）。',
      pvalueSpssGuide: '尽量采用定量或半定量客观暴露记录；SPSS 交叉表中查看「线性关联（Linear-by-Linear Association）」即趋势 χ²。',
      conclusionReject: '趋势 χ² 检验 P < 0.05 且 OR 随暴露等级单调升高：存在明确剂量-反应关系，强力支持病因关联！',
      conclusionKeep: '趋势检验 P > 0.05：暂未发现线性剂量-反应趋势（需核查是否存在 U 形/阈值非线性效应）。',
      epiPreset: 'cc_graded_smoking',
      slot0Tag: '分级 OR 与趋势检验',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '分析要点：',
      crossLink: {
        discipline: 'stats',
        view: 'hypothesis',
        nodeId: 'ht_chi_rc',
        label: 'R × C 列联表 χ²',
      },
    },
    detail: {
      principle:
        '将暴露按剂量大小或持续时间分为多个有序等级（如每日吸烟 0、1~、5~、15~ 支），以最低暴露水平为参照（OR = 1.00），分别计算各等级 OR_i 并检验趋势 χ²。',
      caliber: '2022 考纲第 6 章【熟悉】病例对照分级资料分析；05 病例对照 PPT P65–P66 每日吸烟支数与肺癌原题。',
      workedExample: {
        badge: '05 病例对照 PPT P66',
        title: '男性每日吸烟支数与肺癌剂量-反应分析',
        problem:
          '0 支(病例 2, 对照 27) 为参照；1~ 支(33, 55)；5~ 支(250, 293)；15~ 支(364, 274)。算各级 OR 与趋势 χ²。',
        steps: [
          {
            head: '第一步：逐级算 OR_i',
            body: 'OR_1 = (33×27)/(55×2) = 8.10；OR_2 = (250×27)/(293×2) = 11.52；OR_3 = (364×27)/(274×2) = 17.93。',
          },
          {
            head: '第二步：总体与趋势 χ² 检验',
            body: '总体 χ² = 43.15（P < 0.001），趋势 χ² = 40.01（ν = 1，P < 0.001）→ 存在明显剂量-反应关系！',
          },
        ],
        epiPreset: 'cc_graded_smoking',
      },
      trap: '切勿把有序分级暴露只当普通无序 R × C 表处理——普通 R × C 卡方只说“各组不全相等”，无法证明“随剂量递增”，必须配合趋势 χ² 检验。',
    },
  },

  /* ===================== RIGHT WING: EXPERIMENTAL EPIDEMIOLOGY (Ch 7) ===================== */
  {
    id: 'ed_exp',
    role: 'category',
    theme: 'warn',
    level: 'master',
    parentId: 'ed_intervene',
    edgeLabel: '人为施加干预（前瞻）',
    conditionTag: '第7章 · 实验流行病学（金标准）',
    title: '实验流行病学（三大基本特征：干预/随机/对照）',
    subtitle: '以病人个体→临床试验 (RCT)；以非病人个体→现场试验；以社区人群为单位→社区试验',
    formulaTex: String.raw`PR = \frac{|CER - EER|}{CER}\times 100\%,\;\; NNT = \frac{1}{ARR}`,
    maskKeys: ['人为干预', '随机分组', '平行对照', '前瞻追踪'],
    childrenIds: ['ed_rct', 'ed_field', 'ed_community'],
    auxBadges: [
      { topicId: 'epi_aux_rct_principles', label: '随机/对照/盲法', kind: 'design' },
      { topicId: 'epi_aux_rct_itt', label: '退出/沾染与ITT', kind: 'trap' },
    ],
    detail: {
      principle:
        '研究者预先制定方案，将研究对象随机分配到试验组和对照组，人为施加或撤除处理因素后前瞻追踪结局，是人群中确立因果关系与评价干预措施效果最严谨的金标准方法。',
      caliber:
        '2022 考纲第 7 章【掌握】临床试验概念、对象选择、对照设立、随机分组、盲法与设计方案；【熟悉】特点、偏倚及控制；【了解】非随机对照（类实验）、多因素设计、现场试验与社区干预试验。',
      trap: '不设平行对照组，或设对照但未随机分组的干预研究称为【类实验（quasi-experiment）】，其控制混杂的能力显著弱于真正 RCT。',
    },
  },
  {
    id: 'ed_rct',
    role: 'method',
    theme: 'warn',
    level: 'master',
    parentId: 'ed_exp',
    edgeLabel: '病人个体 · 医院治疗评价',
    conditionTag: '第7章 · 临床疗效评价金标准',
    title: '随机对照临床试验 (RCT) 与交叉设计',
    subtitle: '以病人为对象（新药 I～IV 期），严守随机化 + 分组隐匿 + 对照 + 盲法 + ITT 原则',
    formulaTex: String.raw`ARR = |CER - EER|,\quad NNT = \frac{1}{ARR},\quad RRR = \frac{|CER - EER|}{CER}`,
    maskKeys: ['随机控混杂', '盲法控信息偏倚', 'ITT全分析集FAS'],
    isTerminalMethod: true,
    auxBadges: [
      { topicId: 'epi_aux_rct_principles', label: '四原则与单双三盲', kind: 'design' },
      { topicId: 'epi_aux_rct_itt', label: 'ITT / FAS / PPS', kind: 'trap' },
    ],
    crossLink: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_ind_eq',
      label: '统计联动：两独立样本 t / χ²',
    },
    convergenceProfile: {
      pathName: '随机对照临床试验 (RCT) / 交叉设计',
      familyLabel: '实验流行病学 · 第7章',
      statTitle: '有效率/治愈率、RRR、ARR 与 NNT',
      statTex: String.raw`ARR = |CER - EER|,\quad NNT = \frac{1}{|CER - EER|},\quad RR = \frac{EER}{CER}`,
      dfLabel: '定性结局用四格表 χ²；定量结局用两独立 t（交叉试验用配对 t，需洗脱期）',
      dfNote: '模拟试题第 19 题：临床试验最突出的优点是【更有效地控制混杂偏倚】（靠随机化均衡已知与未知混杂）。',
      pvalueTableGuide: '退出（不合格/不依从/失访 > 10%）、沾染（对照组偷用试验药→低估）、干扰（试验组加药→高估）、霍桑/安慰剂效应。',
      pvalueSpssGuide: '分组隐匿防选择偏倚、盲法（双/三盲）防信息偏倚、主分析坚持意向治疗分析 ITT（FAS 集），严守《赫尔辛基宣言》伦理准则。',
      conclusionReject: '组间检验 P < 0.05 且 NNT 具备临床获益意义：确证干预措施有效（I 级高质量循证证据）。',
      conclusionKeep: '局限：严格入排标准使外推性（外部真实性）受限，不适合罕见病与有害暴露，耗资大、伦理受限。',
      epiPreset: 'rct_varicella_vaccine',
      slot0Tag: '疗效评价指标',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控与伦理：',
      crossLink: {
        discipline: 'stats',
        view: 'hypothesis',
        nodeId: 'ht_ind_eq',
        label: '两独立样本 t 检验',
      },
    },
    detail: {
      principle:
        'RCT 通过随机化将已知和未知混杂因素均衡分配至试验组与对照组；通过阳性标准对照或安慰剂对照排除自然病程、向均数回归、霍桑效应与安慰剂效应；通过单/双/三盲防止主客观测量偏倚。新药临床分 I 期（20～80 志愿者药代/耐受）、II 期（≤200 病例初评安全有效）、III 期（大样本随机对照确证疗效与最佳剂量）、IV 期（上市后监测）。',
      caliber:
        '2022 考纲第 7 章【掌握】核心考点；模拟试题第 19 题与判断题第 9 题直接考查。',
      workedExample: {
        badge: '06 实验流行病学 PPT P36 & P57',
        title: '降压新药随机双盲对照试验与 NNT 临床解读',
        problem:
          '随机双盲试验中，对照组 1,000 例发生卒中 80 例（CER = 8%），试验组 1,000 例发生 50 例（EER = 5%）。算 RR、RRR、ARR 与 NNT。',
        steps: [
          {
            head: '第一步：算相对指标 RR 与 RRR',
            body: 'RR = 5% / 8% = 0.625；相对危险度减少 RRR = (8% - 5%) / 8% = 37.5%。',
          },
          {
            head: '第二步：算绝对获益 ARR 与需治疗人数 NNT',
            body: 'ARR = 8% - 5% = 3%（0.03）；NNT = 1 / 0.03 = 33.3 ≈ 34 人（每治疗 34 名患者可预防 1 例卒中，临床意义直观）。',
          },
        ],
      },
      trap: '交叉试验（A→洗脱期→B vs B→洗脱期→A）只适用于慢性稳定、停药后可复发的疾病，绝不适用于一治即愈的急性病或不可逆终点（死亡），且必须设置足够【洗脱期】消除延滞效应！',
      formulas: [
        {
          label: '临床试验五大核心评价指标（PPT P57）',
          tex: String.raw`RR = \frac{EER}{CER},\quad IE = \frac{CER}{EER},\quad RRR\;(PR) = \frac{|CER-EER|}{CER},\quad ARR = |CER-EER|,\quad NNT = \frac{1}{ARR}`,
        },
      ],
    },
  },
  {
    id: 'ed_field',
    role: 'method',
    theme: 'warn',
    level: 'know',
    parentId: 'ed_exp',
    edgeLabel: '非病人个体 · 预防评价',
    conditionTag: '第7章 · 疫苗/预防措施现场',
    title: '现场试验（Field Trial）',
    subtitle: '以现场中尚未患病的健康个体为单位随机分配预防措施（如疫苗），核心指标：保护率 PR 与效果指数 IE',
    formulaTex: String.raw`PR = \frac{P_1 - P_2}{P_1}\times 100\%,\quad IE = \frac{P_1}{P_2}`,
    maskKeys: ['对象为非病人', '个体为单位随机', '保护率 PR 与效果指数 IE'],
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '现场试验（疫苗 / 预防措施效果评价）',
      familyLabel: '实验流行病学 · 第7章',
      statTitle: '疫苗保护率 (PR / VE) 与效果指数 (IE)',
      statTex: String.raw`PR = \frac{P_1 - P_2}{P_1}\times 100\%,\quad IE = \frac{P_1}{P_2}\quad (P_1=\text{对照组发病率},\;P_2=\text{接种组发病率})`,
      dfLabel: '以健康【个体】为单位随机分组（与社区试验以“群”为单位相区别）',
      dfNote: '因自然人群发病率较低，样本量通常远大于临床试验（如 EV71 疫苗上万名婴幼儿），随访期较长。',
      pvalueTableGuide: '样本量大导致依从性管理难、失访偏倚；评价疫苗免疫学效果应选近期未流行过该病的现场。',
      pvalueSpssGuide: '尽量采用随机双盲安慰剂或阳性疫苗对照（如水痘试验对照用 MM 联合疫苗），定期主动监测随访。',
      conclusionReject: '保护率 PR 高（如 > 80%）且 95%CI 下限可观、不良反应可控：确证预防措施有效。',
      conclusionKeep: 'IE = 1 / (1 - PR)，例如保护率 80% 对应效果指数 IE = 5.0（对照组发病率是接种组的 5 倍）。',
      epiPreset: 'rct_varicella_vaccine',
      slot0Tag: '保护率 PR 与效果指数 IE',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '实施要点：',
    },
    detail: {
      principle:
        '现场试验研究对象通常为尚未患目标疾病的健康人，在真实生活现场以“个体”为单位随机分配预防措施（经典如 Salk 脊灰疫苗、EV71 手足口病疫苗、冻干水痘减毒活疫苗）。',
      caliber: '2022 考纲第 7 章【了解】现场试验与社区干预试验；06 实验流行病学 PPT P14–P15, P65–P77 水痘疫苗完整实例。',
      workedExample: {
        badge: '06 实验流行病学 PPT P75–P76',
        title: '冻干水痘减毒活疫苗现场保护效果评价',
        problem:
          '随机双盲现场试验：试验组 2,593 人接种水痘疫苗发病 7 例（P_2 = 2.70‰）；对照组 2,599 人接种对照疫苗发病 37 例（P_1 = 14.24‰）。求保护率 PR 与效果指数 IE。',
        steps: [
          {
            head: '第一步：计算保护率 PR',
            body: 'PR = (14.24‰ - 2.70‰) / 14.24‰ × 100% = 81.04%（95%CI = 65.75% ~ 96.33%）。',
          },
          {
            head: '第二步：计算效果指数 IE',
            body: 'IE = P_1 / P_2 = 14.24‰ / 2.70‰ = 5.27（对照组发病风险为接种组的 5.27 倍，P < 0.001）。',
          },
        ],
        epiPreset: 'rct_varicella_vaccine',
      },
      trap: '现场试验 vs 临床试验：对象是【非病人】还是【病人】；现场试验 vs 社区试验：随机分配单位是【个体】还是【社区/群体】！',
    },
  },
  {
    id: 'ed_community',
    role: 'method',
    theme: 'warn',
    level: 'know',
    parentId: 'ed_exp',
    edgeLabel: '社区人群为单位（整群随机）',
    conditionTag: '第7章 · 人群宏观预防干预',
    title: '社区干预试验（Community Trial）',
    subtitle: '以整个社区/村庄/学校为单位分配干预（如饮水加氟、食盐加碘、社区戒烟），多用整群随机',
    maskKeys: ['社区/群体为单位', '整群随机分配', '防沾染与基线均衡'],
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '社区干预试验（Community Trial）',
      familyLabel: '实验流行病学 · 第7章',
      statTitle: '干预社区 vs 对照社区人群发病/行为改变对比',
      statTex: String.raw`\Delta_{\text{净效应}} = (I_{\text{干后}} - I_{\text{干前}}) - (I_{\text{对后}} - I_{\text{对前}})`,
      dfLabel: '以【人群组/社区】为单位随机分配（整群随机化，分析需考虑群内相关性）',
      dfNote: '适用于只能按群体实施的措施（饮水加氟防龋、媒体控烟、社区综合防高血压等），如仅 2 个社区要求基线分布高度相似。',
      pvalueTableGuide: '最易受【沾染】（对照社区经大众媒体学到干预措施）及参与社区数量少导致随机化难以完全均衡混杂。',
      pvalueSpssGuide: '尽量增加社区数量做整群随机、按社区特征分层匹配、拉大干预与对照社区地理隔离防沾染。',
      conclusionReject: '干预社区健康结局/危险因素显著改善且优于对照社区：为公共卫生政策推广提供直接人群依据。',
      conclusionKeep: '局限：随机分组单位少、实施周期长、受社会经济自然变迁与人群流动影响大。',
      slot0Tag: '社区净干预效应评价',
      slot1LabelA: '高发偏倚：',
      slot1LabelB: '质控要点：',
    },
    detail: {
      principle:
        '社区试验是现场试验的延伸，当某项预防措施无法落实到单个个体独立分配（例如自来水加氟、社区健康教育广播、食盐加碘）时，以整个社区或亚人群为单位分配干预措施。',
      caliber: '2022 考纲第 7 章【了解】社区干预试验；06 实验流行病学 PPT P16 & 01 绪论 P24/P70（饮水加氟、房山区高血压社区综合防治）。',
      trap: '如果社区试验只有两个社区（一个干预、一个对照）且未随机分配，严格来说已接近类实验，必须证明两社区基线特征具有高度可比性。',
    },
  },

  /* ===================== BOTTOM CONVERGENCE SPINE (ZERO DEAD ENDS!) ===================== */
  {
    id: 'ed_metric',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    convergeSlot: 0,
    conditionTag: '汇流第一步 · 选定核心效应与检验',
    title: '核心效应指标与统计计算',
    subtitle: '点击上方任一研究设计卡片，动态切换该路径专属公式、检验法与计算器预设',
    detail: {
      principle:
        '流行病学资料分析严格对应研究设计：现况研究算患病率 P；队列研究算 CI/ID 与 RR/AR/PAR；病例对照算 OR（非匹配 ad/bc，1:1 匹配 c/b）；实验流行病学算有效率、PR(RRR)、IE、ARR 与 NNT。',
      caliber: '2022 考纲第 4/5/6/7 章资料整理与分析核心【掌握】要求。',
      trap: '设计类型决定分析指标——绝不可在现况研究里报告发病率，也绝不可在病例对照研究里直接用暴露组病例占比当发病率算 RR！',
    },
  },
  {
    id: 'ed_bias',
    role: 'converge',
    theme: 'converge',
    level: 'familiar',
    parentId: 'ed_metric',
    edgeLabel: '排除系统误差',
    convergeSlot: 1,
    conditionTag: '汇流第二步 · 偏倚识别与质控',
    title: '三大偏倚排查与质量控制',
    subtitle: '先排除选择偏倚、信息偏倚、混杂偏倚与机遇（抽样误差），再谈因果关联',
    auxBadges: [{ topicId: 'epi_aux_three_biases', label: '三大偏倚总纲', kind: 'trap' }],
    detail: {
      principle:
        '统计学检验 P < 0.05 只能排除“抽样误差（机遇）”，不能排除系统偏倚！任何流行病学研究得到统计学关联后，必须依次拷问：① 有无选择偏倚？② 有无信息偏倚？③ 有无混杂偏倚？',
      caliber: '横跨 2022 考纲第 4/5/6/7 章偏倚控制；可随时切至视角 4「偏倚诊断矩阵」与「混杂分层沙盘」深挖。',
      trap: '增大样本量只能减小随机误差，无法消除系统偏倚！混杂偏倚是唯一在分析阶段仍能靠分层（Mantel-Haenszel）或多因素回归补救的偏倚。',
    },
  },
  {
    id: 'ed_causal',
    role: 'converge',
    theme: 'converge',
    level: 'familiar',
    parentId: 'ed_bias',
    edgeLabel: '循证证据定级',
    convergeSlot: 2,
    conditionTag: '汇流第三步 · 病因推断与循证结论',
    title: '因果关联论证与循证等级结论',
    subtitle: '证据强度：病例报告/生态学 < 现况 < 病例对照 < 队列研究 < 随机对照试验 (RCT) < Meta 分析',
    detail: {
      principle:
        '因果论证强度随研究设计控制时间顺序与偏倚的能力逐级攀升：描述性研究仅“提出假设”，分析性研究“检验假设”（队列因由因及果强于病例对照），实验性研究 RCT “验证假设”，系统综述/Meta 分析整合多中心 RCT 居循证金字塔顶端。',
      caliber: '2022 考纲第 1 章与第 6/7 章总结要点（01 绪论 PPT P35–P42 & 06 实验流行病学 PPT P2）。',
      trap: '统计学关联（P < 0.05）≠ 因果关联！还需满足时间先后（因先于果）、关联强度、剂量-反应关系、生物学合理性与可重复性等因果推断标准。',
    },
  },
];

export const EPI_DESIGN_NODE_MAP: Record<string, TreeNodeSpec> = Object.fromEntries(
  EPI_DESIGN_NODES.map((n) => [n.id, n])
);

export const EPI_DESIGN_TERMINAL_IDS: string[] = EPI_DESIGN_NODES.filter(
  (n) => n.isTerminalMethod
).map((n) => n.id);

export const DEFAULT_ED_EXPANDED: Record<string, boolean> = {
  ed_entry: true,
  ed_intervene: true,
  ed_obs: true,
  ed_exp: false,
  ed_desc: false,
  ed_analytic: false,
  ed_cohort: false,
  ed_cc: false,
};
