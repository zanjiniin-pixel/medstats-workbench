import type { AuxTopic } from './types';

// 100% lossless decoupled auxiliary / trap / principle / SPSS knowledge layer
// Extracted from 5_6_8.html so the main vertical diamond DAG stays uncluttered
// while every single principle, caliber note, worked example, trap, and formula remains 1-click accessible.

export const AUX_TOPICS: Record<string, AuxTopic> = {
  aux_ref_vs_ci: {
    id: 'aux_ref_vs_ci',
    level: 'master',
    tag: '第五章【掌握】· 必考辨析',
    title: '医学参考值范围 vs 总体均数置信区间 (CI)',
    badgeKind: 'trap',
    summaryPoints: [
      '医学参考值范围：统计描述（个体波动范围），公式 X̄ ± 1.96S 或百分位数，n 增大趋于稳定、不变窄。',
      '置信区间 (CI)：统计推断（估计总体参数 μ），公式 X̄ ± t·S_X̄，n 增大标准误减小、区间宽度显著收窄。',
    ],
    anchorView: 'ci',
    anchorNodeId: 'ci_ref_range',
    detail: {
      principle:
        '参考值范围用标准差 S 描述正常人群个体波动范围（判单人是否正常）；置信区间用标准误 S/√n 估计未知总体均数 μ 的合理范围。',
      caliber:
        '严格对齐 2022 考纲：第五章【掌握】「置信区间的注意事项」（含置信区间与医学参考值范围的区别——四条铁柱得分点：①含义与范畴；②临床用途；③计算公式；④随样本量 n 变化规律）；注：第三章「医学参考值范围的制定」本身为【熟悉】。',
      workedExample: {
        badge: 'PPT 3.9 原题同屏算',
        title: '150 例 7 岁男童：两种“95% 范围”对比',
        problem:
          '随机抽 150 例 7 岁男童，X̄ = 123.8 cm，S = 4.7 cm（资料呈正态分布）。分别计算 95% 医学参考值范围与总体均数 95% 置信区间。',
        steps: [
          {
            head: '① 95% 医学参考值范围（用 S）',
            body: '123.8 ± 1.96 × 4.7 = 123.8 ± 9.21 = (114.6, 133.0) cm（约含 95% 健康个体，宽度 18.4 cm）。',
          },
          {
            head: '② 总体均数 95% CI（用 S_X̄）',
            body: 'S_X̄ = 4.7/√150 = 0.384；123.8 ± 1.96 × 0.384 = (123.0, 124.6) cm（估计总体均数 μ，宽度 1.6 cm）。',
          },
        ],
        preset: 'boy150',
      },
      trap: '绝不可把 95% CI 解释成“包含 95% 正常个体”！也不可把单侧指标（如肺活量仅低异常）错套双侧 1.96。',
      formulas: [
        {
          label: '医学参考值范围（双侧 95% / 单侧 95%）',
          tex: String.raw`\bar{X} \pm 1.96 S \quad (\text{单侧 } \bar{X} \pm 1.64 S) \;\big|\; \text{偏态: } (P_{2.5},\, P_{97.5})`,
          note: '反映个体分布范围，n 增大趋稳不变窄。',
        },
        {
          label: '总体均数 95% 置信区间（小样本 / 大样本）',
          tex: String.raw`\bar{X} \pm t_{0.05/2,\,\nu} S_{\bar{X}} \quad \text{或} \quad \bar{X} \pm 1.96\, S_{\bar{X}} \quad \Big(S_{\bar{X}} = \frac{S}{\sqrt{n}}\Big)`,
          note: '反映估计精密度，n 增大按 1/√n 收窄。',
        },
      ],
    },
  },

  aux_ci_notes: {
    id: 'aux_ci_notes',
    level: 'master',
    tag: '第五章【掌握】· 必考三大注意',
    title: '置信区间的注意事项（含义 / 准确度与精密度 / 缩宽 2 措施）',
    badgeKind: 'principle',
    summaryPoints: [
      '① 含义（频率学派）：95% 置信度是对“估计方法”而言——重复抽样 100 次平均约 95 次包含总体参数 μ，而非固定区间包含真值的概率为 95%。',
      '② 两要素权衡：准确度（置信度 1−α）与精密度（区间宽度）在 n、S 固定时此消彼长（99% 比 95% 更宽）。',
      '③ 缩小宽度（提精密度）两条途径：限定总体特征/亚群以降低个体变异 σ；适当扩大样本含量 n。',
      '④ 区分参考值范围：置信区间（统计推断，用标准误 SE，n 增大变窄）≠ 医学参考值范围（统计描述，用标准差 S，n 增大趋稳不变窄）。',
    ],
    anchorView: 'ci',
    anchorNodeId: 'ci_notes',
    detail: {
      principle:
        '置信区间由准确度 (1−α) 与精密度（区间长度 C_U − C_L）共同评价。置信区间是随机的（随抽样变化），而总体真值 μ 是固定常数，一旦算出具体区间，它要么包含 μ、要么不包含，95% 置信度刻画的是长期重复抽样方法的正确率。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第五章【掌握】「置信区间的注意事项」（含 PPT 3.7–3.9；注：PPT 第4页简表标为了解，以官方 .doc【掌握】为准），思政点“尺有所短，寸有所长”，简答/选择超高频！',
      workedExample: {
        badge: 'PPT 3.7–3.8 核心辨析',
        title: '95% 变 99% 与 n 扩大 4 倍分别怎样影响置信区间？',
        problem:
          '脉搏 n=25, X̄=72, S=8：比较① 将置信度由 95% 提高到 99%；② 保持 95% 不变但把样本量由 n=25 增至 n=100 时，置信区间宽度的变化。',
        steps: [
          {
            head: '① 95% → 99%（n 固定）',
            body: '界值由 t_(0.05/2,24)=2.064 升至 t_(0.01/2,24)=2.797，区间由 (68.7, 75.3) 变宽为 (67.5, 76.5)——准确度↑但精密度↓！',
          },
          {
            head: '② n = 25 → 100（×4）',
            body: '标准误由 8/√25=1.6 减半至 8/√100=0.8，95% CI 宽度缩小近一半——在不牺牲准确度的前提下大幅提高精密度！',
          },
        ],
        preset: 'pulse',
      },
      trap: '切勿把 95% CI 误解为“总体均数有 95% 的概率落在这个具体区间里”或“95% 的正常个体落在此区间里”！',
      formulas: [
        {
          label: '双侧置信区间宽度公式（揭示 3 大影响因素）',
          tex: String.raw`C_U - C_L = 2\, t_{\alpha/2,\,\nu} S_{\bar{X}} = 2\, t_{\alpha/2,\,\nu}\frac{S}{\sqrt{n}}`,
          note: '增大 n（√n 分母变大）或限定亚群降低 S，可在保持 1−α 不变下缩小宽度 C_U − C_L。',
        },
      ],
    },
  },

  aux_ladder: {
    id: 'aux_ladder',
    level: 'familiar',
    tag: '第五章【熟悉】· 抽样分布层级',
    title: '第 5 章抽样分布三层逻辑（S / SE / Z·t）',
    badgeKind: 'principle',
    summaryPoints: [
      '第 1 层：个体变量值 X ~ N(μ, σ²)，离散指标为标准差 S → 制定医学参考值范围。',
      '第 2 层：样本均数 X̄ ~ N(μ, σ²/n)，抽样误差指标为标准误 S_X̄ = S/√n → 总体均数区间估计。',
      '第 3 层：标准化变换为无量纲 Z 或 t(ν) 分布 → 查界值表确定 P 值作假设检验。',
    ],
    anchorView: 'ci',
    anchorNodeId: 'ci_hub',
    detail: {
      principle:
        '区分标准差 S 与标准误 S_X̄ 的关键在于明确所处的分布层级：从个体观测值分布 → 样本均数抽样分布 → 标准化无量纲统计量分布，每一层级对应不同的离散指标与统计应用。',
      caliber:
        '将王梦瑶老师《04 参数估计》与《05 假设检验》串成一条阶梯，彻底理解为何 CI 和参考值范围公式长得像却绝不是一回事。',
      workedExample: {
        badge: '三层逐级跳演示',
        title: '以脉搏 n=25, X̄=72, S=8（比 μ₀=70）走通三层',
        problem:
          '某地抽查 25 名成年男性脉搏，X̄=72 次/min，S=8 次/min（近似正态）。演示数据如何从第 1 层跳到第 3 层。',
        steps: [
          {
            head: '第 1 层（个体分布 · 有单位 次/min）',
            body: '刻画单个男性脉搏离散度：S = 8 次/min；参考值范围 = 72 ± 1.96×8 = (56.3, 87.7) 次/min。',
          },
          {
            head: '第 2 层（样本均数抽样分布 · 标准误缩小 √25 = 5 倍）',
            body: '刻画 X̄ 的抽样波动：S_X̄ = 8/√25 = 1.6 次/min；95% CI = 72 ± 2.064×1.6 = (68.7, 75.3) 次/min。',
          },
          {
            head: '第 3 层（无量纲 · 脱单位查表）',
            body: 't = (72 − 70)/1.6 = 1.25（ν=24），|t| < 2.064 → P = 0.223 > 0.05，不拒绝 H₀。',
          },
        ],
        preset: 'pulse',
      },
      trap: '绝不能站在第 1 层拿 S 当抽样误差，也不能站在第 2 层拿 S_X̄ 去算正常个体参考值范围！',
      formulas: [
        {
          label: '第 1 层 → 第 2 层（标准误缩放公式）',
          tex: String.raw`\sigma_{\bar{X}} = \frac{\sigma}{\sqrt{n}} \quad \Big(\text{估计值 } S_{\bar{X}} = \frac{S}{\sqrt{n}}\Big)`,
          note: '样本量扩大 4 倍，标准误才缩小一半。',
        },
        {
          label: '第 2 层 → 第 3 层（标准化脱量纲）',
          tex: String.raw`Z = \frac{\bar{X} - \mu}{\sigma / \sqrt{n}} \;\big|\; t = \frac{\bar{X} - \mu}{S / \sqrt{n}}`,
          note: '分子分母单位约掉，变成纯数字比值。',
        },
      ],
    },
  },

  aux_se_clt: {
    id: 'aux_se_clt',
    level: 'familiar',
    tag: '第五章【熟悉】· 抽样误差与标准误',
    title: '标准差 (S) vs 标准误 (SE) & 中心极限定理',
    badgeKind: 'principle',
    summaryPoints: [
      '抽样误差两大前提：抽样研究 + 个体变异（缺一不可）。',
      '标准差 S：反映个体间变异程度（n 增大趋近 σ）。',
      '标准误 S_X̄ = S/√n：衡量均数抽样误差大小（n 越大越小，扩大 4 倍才缩半）。',
      '中心极限定理 (CLT)：原总体偏态时，只要 n ≥ 50，X̄ 抽样分布仍近似正态。',
    ],
    anchorView: 'ci',
    anchorNodeId: 'ci_sampling',
    detail: {
      principle:
        '抽样误差源于个体变异与随机抽样；标准差管个体，标准误管抽样误差。增大样本量 n 是降低抽样误差最直接常用的办法。',
      caliber: '严格对齐 2022 考纲第五章：【熟悉】样本均数的抽样分布与标准误（含标准误、中心极限定理；亦为本章教学难点）及王梦瑶 PPT 1.1–1.4！',
      workedExample: {
        badge: 'PPT 例 2 + 放大推演',
        title: '样本量扩大 4 倍，抽样误差怎么变？',
        problem:
          'PPT 例 2：150 例 7 岁男童平均身高 123.8 cm，S = 4.7 cm。求抽样误差，并判断若抽 600 例，S 与 S_X̄ 各如何变化？',
        steps: [
          {
            head: 'Step 1：算原抽样误差',
            body: 'S_X̄ = S / √n = 4.7 / √150 = 0.384 cm。',
          },
          {
            head: 'Step 2：n 从 150 增至 600（×4）',
            body: 'S 趋于总体常数 σ 基本不变；S_X̄ = 4.7/√600 = 0.192 cm（缩小为 1/2）！',
          },
        ],
        preset: 'boy150',
      },
      trap: '多次重复测量同一对象主要减“随机测量误差”，减小“抽样误差”靠增大样本量 n 或控制个体变异 σ。',
      formulas: [
        {
          label: '样本标准差（无偏估计 · 自由度 n−1）',
          tex: String.raw`S = \sqrt{\frac{\sum (X_i - \bar{X})^2}{n - 1}}`,
          note: '因 X̄ 替代 μ 锁定 1 个自由度，故除以 n−1。',
        },
        {
          label: '均数标准误估计值',
          tex: String.raw`S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
          note: '抽样误差大小的核心量化指标。',
        },
      ],
    },
  },

  aux_t_dist: {
    id: 'aux_t_dist',
    level: 'familiar',
    tag: '第五章【熟悉】· t 分布特征与查表',
    title: 't 分布基本概念、自由度 ν = n − 1 与界值表 4 项规律',
    badgeKind: 'principle',
    summaryPoints: [
      '用随机波动的 S 替代常数 σ → 双重波动 → 峰矮尾翘，以 0 对称，唯一参数 ν = n−1。',
      'ν 越小峰越矮、尾越翘、界值越大；ν → ∞ 逼近标准正态 N(0, 1)。',
      '查表 4 规律：同 ν 下 |t|↑→P↓；同 |t| 双侧 P = 2×单侧 P；同 P 下 ν↑→|t|↓；同 |t| 下 ν↑→P↓。',
    ],
    anchorView: 'ci',
    anchorNodeId: 'ci_sampling',
    detail: {
      principle:
        '小样本下用 S 替代未知 σ 引入额外不确定性，t 分布主动放宽界值门槛，避免拿 1.96 造成小样本假阳性暴增。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第五章【熟悉】（t 分布图形、特征和曲线下面积分布规律）及王梦瑶 PPT 2.1～2.3（含例题 3；注：PPT 第4页将“t分布的特点”标为掌握，此处以官方 .doc【熟悉】为准）。',
      workedExample: {
        badge: 'PPT 例题 3（P33）原题详解',
        title: '抽 25 例 7 岁男童判断是否来自小概率区间',
        problem:
          '已知某市 7 岁男童身高总体均数 μ = 123.7 cm（σ 未知，正态分布），抽 n = 25 得 X̄ = 121.7 cm, S = 5.0 cm。能否认为该样本来自双侧 α = 0.05 的小概率区间？',
        steps: [
          {
            head: 'Step 1：做 t 变换并确定自由度',
            body: '因 σ 未知，做 t 变换：t = (121.7 − 123.7) / (5.0 / √25) = −2.0 / 1.0 = −2.00，ν = 25 − 1 = 24。',
          },
          {
            head: 'Step 2：查 t 界值表对比判定',
            body: '查表得双侧 t_(0.05/2, 24) = 2.064；本例 |t| = 2.00 < 2.064（若错用 Z=1.96 就会误判超过！），故 P > 0.05，尚不能认为该样本来自小概率区间。',
          },
        ],
        preset: 'pulse',
      },
      trap: '决定 t 分布曲线形态的唯一参数是自由度 ν，与均数 μ 和标准差 σ 无关。',
      formulas: [
        {
          label: 't 变换统计量与自由度',
          tex: String.raw`t = \frac{\bar{X} - \mu}{S / \sqrt{n}} \sim t(\nu),\quad \nu = n - 1`,
          note: 'σ 已知则退化为标准正态 Z ~ N(0, 1)。',
        },
      ],
    },
  },

  aux_design_skew: {
    id: 'aux_design_skew',
    level: 'familiar',
    tag: '第六章【熟悉】· 应用条件与设计区别',
    title: '完全随机与配对设计的区别 & t 检验应用条件（含偏态处理）',
    badgeKind: 'design',
    summaryPoints: [
      '完全随机设计：ν = n₁+n₂−2（自由度较大，依靠随机分组均衡非处理因素）；配对设计：ν = n−1（通过差值 d 消除个体本底变异）。',
      '正态性检验（了解）：SPSS 中 n ≤ 50 读 Shapiro-Wilk 检验，n > 50 读 Kolmogorov-Smirnov 检验并结合 Q-Q 图。',
      '偏态资料 3 条处理路径：轻度偏态且大样本→依中心极限定理稳健 ｜ 明显偏态→变量变换（lg X / √X / 1/X）｜ 严重偏态→非参数秩和检验（考纲外衔接）。',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_quant',
    detail: {
      principle:
        '配对设计以自由度减半为代价，消除配对因素引起的个体本底变异（缩小差值标准差 S_d）从而提高检验效能；若配对因素与结局无关联，反而因自由度损失降低效能。教材对前提预检验（正态性/方差齐性）常取较宽的 α = 0.10，目的在于减小Ⅱ型错误 β。',
      caliber:
        '对齐 2022 考纲第六章教学难点“完全随机与配对设计的区别、t 检验应用条件”及【了解】正态性检验。SPSS 路径：Explore → Plots → 勾 Normality plots with tests。',
      workedExample: {
        badge: '误用后果与偏态救场',
        title: '配对资料错当两独立算会发生什么？',
        problem:
          '同一批 12 名患者治疗前后测空腹血糖（自身配对，个体差异大），研究者错把它输入 SPSS 当作两独立样本 t 检验（24 个观测值）。请问会有什么后果？',
        steps: [
          {
            head: 'Step 1：分析误差结构变化',
            body: '错当两独立后忽略了前后数据的正相关，把本来在差值 d 中抵消掉的“个体本底变异”全算进了分母标准误里。',
          },
          {
            head: 'Step 2：得出考场必考结论',
            body: '标准误被高估 → |t| 偏小 → P 值偏大 → 增大 Ⅱ 型错误 β，降低检验效能（容易把真疗效漏判为无意义）！',
          },
        ],
        preset: 'coffee',
      },
      trap: '① 预检验（正态性/方差齐性）教材保守口径常取 α = 0.10，而 SPSS 教程常见按 0.05 判读，答题时看清题目要求！② 对数变换适用于呈对数正态分布的明显右偏资料（如抗体滴度、发汞值）。',
      formulas: [
        {
          label: '常见偏态变量变换（拉回正态）',
          tex: String.raw`Y = \lg X \;\big|\; Y = \sqrt{X} \;\big|\; Y = \frac{1}{X}`,
          note: '明显右偏/抗体滴度→lg X；泊松计数→√X。变换后仍不态则改用非参数秩和检验（考纲外衔接）。',
        },
        {
          label: '预检验 α 口径辨析',
          tex: String.raw`\text{教材保守预检 } \alpha = 0.10 \quad \text{vs} \quad \text{SPSS 常见判读 } \alpha = 0.05`,
          note: '放宽预检 α 到 0.10 是为了降低 β、提高查出不齐/不态的能力。',
        },
      ],
    },
  },

  aux_alpha_confound: {
    id: 'aux_alpha_confound',
    level: 'familiar',
    tag: '第四/八章【熟悉】· 相对数与多重比较',
    title: '多重比较 α 膨胀 (→ ANOVA) & 第 4→8 章混杂标化防线',
    badgeKind: 'trap',
    summaryPoints: [
      '定量 ≥3 组：禁做多次 t 检验（3 组 m=3 时 α_总 = 14.26%！）→ 改用方差分析 ANOVA（考纲外衔接）。',
      '定性 R×C 两两比：Bonferroni 校正 α\' = α / [k(k−1)/2]。',
      '第 4→8 章混杂防线：年龄/病情构成悬殊时禁拿粗率直接做 χ² → 先率标化或分层 CMH！',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_quant',
    detail: {
      principle:
        '做一次检验有 95% 不犯假阳性，连做 m 次全不犯错的概率骤降为 0.95^m，至少犯一次错的 α_总 急剧膨胀！另外，两组年龄/性别/病情构成悬殊时，粗率混杂着构成偏倚，绝不可直接塞进第 8 章 χ² 检验。',
      caliber:
        '严格对齐 2022 官方教学大纲：串联第四章【熟悉】相对数应用的注意事项（构成比与率、可比性；注：网络自主学习指南将其列为掌握，且率标准化仅见于该任务单）、第六章拓展（≥3 组定量 → ANOVA 考纲外衔接）与第八章【熟悉】R×C 注意事项（两两比较；CMH 分层卡方为考纲外衔接）。',
      workedExample: {
        badge: '双题高频联考',
        title: '3 组降压药收缩压比较 & 两县粗死亡率比较',
        problem:
          '① 比较 A、B、C 三种降压药疗效（定量），若直接按 α=0.05 做 3 次两独立 t 检验，总 Ⅰ 型错误是多少？② 甲县老年人口占 30%、乙县占 10%，能否直接把两县粗死亡率放进四格表做 χ² 检验？',
        steps: [
          {
            head: '第①问：α 膨胀精准手算',
            body: '两两配对次数 m = 3×(3−1)/2 = 3；α_总 = 1 − (1 − 0.05)³ = 1 − 0.8574 = 14.26%（4 组 m=6 次飙至 26.5%！）→ 须改用单因素方差分析 ANOVA（考纲外衔接）。',
          },
          {
            head: '第②问：混杂拦截',
            body: '不能！年龄构成悬殊会导致“粗率与标化率倒挂”，必须先用第 4 章率的标准化法消除年龄混杂，或采用 Mantel-Haenszel 分层 χ² 检验（考纲外衔接）。',
          },
        ],
        preset: 'chi_ex83',
      },
      trap: '严禁“以构成比代替率”下结论（如某病在 50 岁组患者构成比最高 ≠ 50 岁组发病率最高）！',
      formulas: [
        {
          label: 'm 次独立比较的总 Ⅰ 型错误率',
          tex: String.raw`\alpha_{\text{总}} = 1 - (1 - \alpha)^m,\quad m = \frac{k(k-1)}{2}`,
          note: 'k 为比较组数；α=0.05 时 k=3 → 14.26%，k=4 → 26.49%。',
        },
        {
          label: 'R×C 两两比较调整检验水准（PPT 精确式 / 教材近似式）',
          tex: String.raw`\alpha' = 1 - \sqrt[m]{1-\alpha} \;\approx\; \frac{\alpha}{C_k^2},\quad m = C_k^2 = \frac{k(k-1)}{2}`,
          note: '3 组两两比较 α=0.05：PPT 精确式 α\' = 0.017，教材式(9-10) 近似 α\' = 0.05/3 = 0.0167。',
        },
      ],
    },
  },

  aux_one_two_tail: {
    id: 'aux_one_two_tail',
    level: 'know',
    tag: '第五章【了解】· 单双侧防呆',
    title: '单侧 vs 双侧检验 & 反方向冲突红线',
    badgeKind: 'trap',
    summaryPoints: [
      '双侧（默认）：两尾各 α/2；双侧显著 → 同向单侧必显著。',
      '单侧（慎用）：须设计阶段依专业预设；事后“双改单”会增大Ⅰ型错误 α。',
      '反方向防呆：设 H₁: μ>μ₀ 却算得 t<0 → 落在非拒绝域一端（P>0.5），绝不可拒绝 H₀！',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_pvalue',
    detail: {
      principle:
        '单侧将全部 α 压在一侧，界值更小更易拒绝 H₀（且方向正确时 β 更小、检验效能更高）；但若样本均值跑到了反方向，落在非拒绝域一端，P > 0.5，绝不可拒绝 H₀。',
      caliber:
        '对齐王梦瑶老师 PPT 3.1/3.3 原图（高原血红蛋白 n=60, X̄=146, S=24, μ₀=140, t=1.94）与科研诚信思政点：事后“双改单”属 P-hacking。',
      workedExample: {
        badge: 'PPT 3.3 原图真题',
        title: '同一数据 t=1.94：单侧拒绝 vs 双侧不拒绝',
        problem:
          '抽查高原成年男性 n = 60，血红蛋白 X̄ = 146 g/L，S = 24 g/L，平原正常值 μ₀ = 140 g/L（α = 0.05）。比较单侧 H₁: μ>140 与双侧 H₁: μ≠140 的结论差异。',
        steps: [
          {
            head: 'Step 1：算统计量（完全相同）',
            body: 't = (146 − 140) / (24/√60) = 6 / 3.0984 = 1.94，ν = 59。',
          },
          {
            head: 'Step 2：单侧 vs 双侧面积对决',
            body: '右侧单侧：t_(0.05,59) = 1.67，单侧 P = P(t ≥ 1.94) ≈ 2.9% < 0.05 → 拒绝 H₀；双侧检验：t_(0.05/2,59) = 2.00，双侧 P = 2 × 2.9% ≈ 5.8% > 0.05 → 不拒绝 H₀！',
          },
          {
            head: 'Step 3：核心推论（PPT 3.3 箭头）',
            body: '双侧拒绝 → 同向单侧必拒绝；单侧不拒绝 → 双侧必不拒绝！且看数据后偷改单侧直接增大Ⅰ型错误 α。',
          },
        ],
        preset: 'plateau',
      },
      trap: '只比 |t| 与界值大小而忘了核对正负号，是单侧检验最隐蔽的丢分坑！',
      formulas: [
        {
          label: '单/双侧检验界值与 P 值关系',
          tex: String.raw`|t_{\text{单侧}}| < |t_{\text{双侧}}| \;\big|\; \text{方向一致时 } P_{\text{单侧}} = \frac{P_{\text{双侧}}}{2}`,
          note: '常用免查表：Z_(0.05)=1.64 < Z_(0.05/2)=1.96；若方向相反则 P_单侧 = 1 − P_双侧/2 > 0.5。',
        },
      ],
    },
  },

  aux_chi2_z2: {
    id: 'aux_chi2_z2',
    level: 'familiar',
    tag: '第八章【熟悉】· χ² 分布特征',
    title: 'χ² 分布右偏态特征与 χ²(ν=1) = Z² 对应关系',
    badgeKind: 'principle',
    summaryPoints: [
      'χ² 分布为连续型右偏态分布，取值恒 ≥ 0，假设检验永远只查右尾单侧拒绝域。',
      '自由度 ν = 1 时精确满足 χ² = Z²：3.84 = 1.96²（α=0.05），6.63 ≈ 2.58²（α=0.01）。',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_qual',
    detail: {
      principle:
        '在 H₀ 成立前提下由边缘合计计算理论频数 T_RC = (n_R · n_C)/n，以实际频数 A 与理论频数 T 的偏离总和构造 χ²；因 (A−T)² ≥ 0，偏离集中在右尾，故仅查单侧右尾。大样本独立四格表未校正 χ² 检验与两样本率 Z 检验等价，且 χ² = Z²。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第八章：【熟悉】χ² 检验的基本思想（χ² 分布图形和特征；注：王梦瑶《卡方检验》PPT 第3页标为掌握）；【掌握】四格表资料（基本/专用/校正公式）与配对设计两样本率 χ² 检验；【了解】四格表的 Fisher 确切概率法。版本映射：大纲/李晓松第 4 版第 8 章 ⇄ 第 8 版电子参考教材第 9 章。',
      workedExample: {
        badge: 'χ² 与 Z 界值平方对应',
        title: '为何 ν = 1 时 χ² 界值为 3.84 与 6.63？',
        problem:
          '两样本率 Z 检验算得 Z = 2.15（双侧 α=0.05），如果改用未校正独立四格表 χ² 检验，χ² 值是多少？',
        steps: [
          {
            head: '按 χ² = Z² 换算',
            body: 'ν = 1 时 χ² 与标准正态 Z 精确满足 χ² = Z² → 2.15² = 4.623。',
          },
          {
            head: '界值同步平方验证',
            body: '1.96² = 3.8416 (χ²_(0.05,1) = 3.84)；2.58² = 6.6564 (χ²_(0.01,1) ≈ 6.63)！',
          },
        ],
        preset: 'chi_std',
      },
      trap: '严禁把 χ² 当对称分布去查双侧 0.025！',
      formulas: [
        {
          label: 'Pearson χ² 通用基本公式',
          tex: String.raw`\chi^2 = \sum \frac{(A - T)^2}{T},\quad T_{RC} = \frac{n_R \cdot n_C}{n},\quad \nu = (R-1)(C-1)`,
          note: 'A 为实际频数，T 为原假设下的理论频数。',
        },
        {
          label: '跨章隐藏桥梁（ν = 1）',
          tex: String.raw`\chi^2_{(\nu=1)} = Z^2 \quad (3.84 = 1.96^2,\; 6.63 \approx 2.58^2)`,
          note: '大样本独立四格表未校正 χ² 检验 ≡ 两样本率 Z 检验。',
        },
      ],
    },
  },

  aux_ch8_traps: {
    id: 'aux_ch8_traps',
    level: 'familiar',
    tag: '第八章【熟悉】· R×C 注意事项与排雷',
    title: '第 8 章概念辨析（R×C 三用途 / 单向有序资料 / McNemar 与 Kappa 区别）',
    badgeKind: 'trap',
    summaryPoints: [
      'R×C 三种 H₀：多率相等 / 构成比相同 / 两变量相互独立（列联系数 C 考纲外衔接）。',
      '单向有序禁比疗效：χ² 不识列顺序（交换两列 χ² 不变）→ 改用非参数秩和检验（考纲外）。',
      'McNemar ≠ Kappa：P>0.05 仅表阳性率持平，一致度必须看 Kappa（考纲外衔接）。',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_qual',
    detail: {
      principle:
        '把第 8 章选择题失分率最高的三颗“伪命题地雷”一次性排清：① R×C 表研究目的决定 H₀ 写法；② Pearson χ² = Σ(A−T)²/T 交换任意两列结果完全不变，根本识别不了“无效 < 好转 < 显效 < 治愈”的等级高低；③ McNemar 抛弃了 a 和 d，无法衡量两法吻合程度。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第八章：【熟悉】R×C 列联表资料的 χ² 检验及其注意事项（注：王梦瑶《卡方检验》PPT 第3页将注意事项标为了解）。注：列联系数 C、非参数秩和检验、线性趋势检验（Linear-by-Linear）/Spearman 相关、Kappa 一致性检验均属于【2022 考纲外衔接拓展】，重在理解场景辨析防误用！',
      workedExample: {
        badge: '终极概念排雷题',
        title: 'b = 15, c = 15 的配对四格表真能说明“完全一致”？',
        problem:
          '甲、乙两血清学方法同测 100 份标本：a = 35，b = 15，c = 15，d = 35。算得 McNemar χ² = 0，P = 1.000。能否得出“两法诊断结果完全一致”？',
        steps: [
          {
            head: 'Step 1：先算 McNemar（只看差异性）',
            body: 'b + c = 30，b − c = 0 → χ² = 0，P = 1.000。仅说明甲法阳性率(50%)与乙法阳性率(50%)无统计学差别。',
          },
          {
            head: 'Step 2：戳破一致性假象',
            body: '100 份标本里足足有 30 份（b+c=30%）结论截然相反！算得 Kappa = (0.70 − 0.50)/(1 − 0.50) = 0.40（仅属中等偏低一致，远非“完全一致”！）。',
          },
        ],
        preset: 'chi_mc_eq',
      },
      trap: '遇到结局为“无效/好转/显效/治愈”的等级资料问“谁平均疗效更好”，直接划掉 Pearson χ²，选“秩和检验（考纲外衔接）”！',
      formulas: [
        {
          label: '列联系数 C（双向无序关联强度 · 考纲外衔接）',
          tex: String.raw`C = \sqrt{\frac{\chi^2}{\chi^2 + n}}`,
          note: '范围 [0, 1)，仅在独立性检验拒绝 H₀ 后衡量关联强弱。',
        },
        {
          label: '一致性系数 Kappa（配对吻合度 · 考纲外衔接）',
          tex: String.raw`\kappa = \frac{P_o - P_e}{1 - P_e}`,
          note: 'P_o=(a+d)/n 为实测一致率，P_e 为机遇一致率；须与 McNemar 严格区分。',
        },
      ],
    },
  },

  aux_spss_tables: {
    id: 'aux_spss_tables',
    level: 'master',
    tag: '实验课核心考核 · SPSS 读表',
    title: 'SPSS 四大核心输出表规范读表法',
    badgeKind: 'spss',
    summaryPoints: [
      'Explore (CI)：始终用精确 t 法，直接读 95% CI Lower / Upper。',
      '独立 T 检验：先盯 Levene Sig. → >0.05 读第 1 行 (t) / ≤0.05 读第 2 行 (t\', df 带小数)。',
      '配对 T 检验：直接读末三列 t / df / Sig.(2-tailed)。',
      'Crosstabs χ²：先盯底部脚注 expected < 5 与 minimum expected count，三档择行！',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_pvalue',
    detail: {
      principle:
        '期末卷面直接截 SPSS 英文输出表让你判方法、报统计量、写结论——核心不是背英文，而是按顺序锁定“前提栏 → 对应行 → 双侧 Sig. 列”。',
      caliber:
        '【实验课核心考核（对应 2022 大纲第 5/6/8 章实验课内容）】① Explore：Analyze→Descriptive Statistics→Explore；② 三种 T：Analyze→Compare Means→One/Independent/Paired-Samples T Test；③ 卡方：Analyze→Descriptive Statistics→Crosstabs（勾 Chi-square, Cells 勾 Expected；Fisher 勾 Exact）。',
      workedExample: {
        badge: '期末 10 分高频原样题',
        title: 'Independent Samples T Test 两行读表陷阱',
        problem:
          '某 SPSS 输出表：Levene F=6.42, Sig.=0.018；第 1 行（Equal variances assumed）t=2.09, df=48, Sig.(2-tailed)=0.042；第 2 行（Equal variances not assumed）t=1.89, df=34.26, Sig.(2-tailed)=0.068。请按 α=0.05 下结论。',
        steps: [
          {
            head: '第一步：红框先盯 Levene Sig.',
            body: 'Levene Sig. = 0.018 ≤ 0.05 → 判为方差不齐，应放弃第 1 行（0.042 为方差齐假定下的误读干扰项）。',
          },
          {
            head: '第二步：锁定第 2 行读最终值',
            body: '读取 Equal variances not assumed 行：t\' = 1.89，df = 34.26，Sig.(2-tailed) = 0.068 > 0.05 → 不拒绝 H₀，两组总体均数差异无统计学意义！',
          },
        ],
        preset: 'mice_uneq',
      },
      trap: '三大高频 SPSS 坑：① 把 Levene 检验的 F/Sig. 错当成均数比较的 t/P 值；② 题目问单侧却忘了先确认方向再将 Sig.(2-tailed) ÷ 2；③ .000 卷面必须写 P < 0.001！',
      formulas: [
        {
          label: '独立样本 T 读表铁律',
          tex: String.raw`\text{Levene Sig.} > 0.05 \Rightarrow \text{第1行 }(t) \;\big|\; \text{Levene Sig.} \le 0.05 \Rightarrow \text{第2行 }(t')`,
          note: 'SPSS 实际采用基于离均差绝对值的 Levene 检验（而非经典 F 比值）。',
        },
        {
          label: '卡方表脚注读行铁律',
          tex: String.raw`T_{\min} \ge 5 \Rightarrow \text{Pearson} \;\big|\; 1 \le T_{\min} < 5\,(n\ge 40) \Rightarrow \text{Continuity Corr.} \;\big|\; \text{其余} \Rightarrow \text{Fisher}`,
          note: '配对 McNemar 当 b+c < 25 时自动报二项分布 Exact Sig.。',
        },
      ],
    },
  },

  aux_errors_power: {
    id: 'aux_errors_power',
    level: 'familiar',
    tag: '第五章【熟悉】· 教学难点',
    title: 'Ⅰ/Ⅱ 型错误 (α vs β)、检验效能 & 临床权衡',
    badgeKind: 'trap',
    summaryPoints: [
      'Ⅰ型错误 α（弃真/假阳性）：严控于新药审批、高风险有创治疗。',
      'Ⅱ型错误 β（存伪/假阴性）：严控于烈性传染病或肿瘤初筛（检验效能 1−β）。',
      'n 固定时 α 与 β 此消彼长；方向正确时单侧 β 更小；同时压低 α 与 β 唯一正解：增大样本量 n。',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_conclusion',
    detail: {
      principle:
        'α 是弃真（假阳性），检验前人为定死；β 是存伪（假阴性）；1−β 是检验效能（Power）。这与流行病学第 8 章筛检试验的“误诊率（1−特异度）vs 漏诊率（1−灵敏度）”是完全同构的一对矛盾！',
      caliber:
        '严格对齐 2022 考纲第五章：【熟悉】Ⅰ型错误和Ⅱ型错误（且明列为本章教学难点！）及王梦瑶老师 PPT 4.1～4.2（高原 H₀: μ=140 vs H₁: μ=152 示意图）。可点击顶部「α/β 双峰模拟」实时拖动滑块体验！',
      workedExample: {
        badge: 'PPT 4.1/4.2 + 临床迁移',
        title: '何时该把 α 定得更严？何时该优先压低 β？',
        problem:
          '情景①：高价有创抗肿瘤新药上市Ⅲ期 RCT；情景②：烈性传染病空港口岸初筛或早期肺癌低剂量 CT 筛查。各应优先严控哪类错误？',
        steps: [
          {
            head: '情景① → 严控Ⅰ型错误 α（如取 α = 0.01）',
            body: '假阳性意味着把无效且高毒副作用的新药推给患者，代价惨重，必须严把拒绝 H₀ 的门槛。',
          },
          {
            head: '情景② → 严控Ⅱ型错误 β（提高检验效能 1−β / 灵敏度）',
            body: '假阴性意味着把真病例漏放进人群造成传播或延误早治，宁可初筛多复查也不漏掉真患者！',
          },
        ],
        preset: 'plateau',
      },
      trap: '① α + β ≠ 1！二者条件不同（分别基于 H₀ 真与 H₁ 真）；② 一次检验绝不可能同时犯两类错误。',
      formulas: [
        {
          label: '检验效能（把握度）与提升路径',
          tex: String.raw`1 - \beta \quad (\uparrow n,\; \uparrow \alpha,\; \downarrow \sigma,\; \uparrow \Delta,\; \text{同向单侧})`,
          note: '只有“增大样本量 n”能在不牺牲 α 的前提下同时压低 β！',
        },
      ],
    },
  },

  aux_8_redlines: {
    id: 'aux_8_redlines',
    level: 'know',
    tag: '第五章【了解】· 假设检验注意事项',
    title: '假设检验应用的注意事项（8 项核心规范）',
    badgeKind: 'trap',
    summaryPoints: [
      '① P 值本质：H₀ 下现及更极端结果的概率，绝非“H₀ 为真的概率”。',
      '② P 越小 ≠ 差值越大；有统计学意义 ≠ 有临床实用意义。',
      '③ 严禁事后“双改单”（增大 α）；P > α 必须写“不拒绝 H₀”（严禁写“接受 H₀”）。',
      '④ 假设必写总体参数（μ / π），写样本统计量（X̄ / p）直接扣分。',
      '⑤ 四格表看理论频数 T 而非实测频数 A；χ² 永远只查右尾单侧。',
      '⑥ 有序等级资料禁套 χ² 比疗效（改秩和检验）；McNemar P>0.05 ≠ 两法一致（看 Kappa）。',
      '⑦ 前提预检验教材保守可取 α=0.10；SPSS 输出 .000 卷面必须写 P < 0.001。',
      '⑧ 多组定量禁做多次 t 检验（防 α 膨胀）；混杂构成悬殊禁直接拿粗率做 χ²。',
    ],
    anchorView: 'hypothesis',
    anchorNodeId: 'ht_conclusion',
    detail: {
      principle: '覆盖期末选择、判断与简答题超过 80% 的高频概念排雷点。',
      caliber:
        '严格对齐 2022 考纲第五章：【了解】假设检验的注意事项，并整合第 6 章配对/正态/齐性陷阱与第 8 章有序/McNemar/混杂防线。',
      workedExample: {
        badge: '考场判断题四连排雷',
        title: '快速判断以下 4 句正误',
        problem:
          '① 两项研究 P=0.001 与 P=0.04，前者差值必更大；② P>0.05 证明两组总体完全相等；③ 应作双侧却误作单侧会增大 α；④ 对 10 个指标重复做 10 次 t 检验仍维持总 α=0.05。',
        steps: [
          {
            head: '① ✗ ｜ ② ✗',
            body: '① P 受样本量 n 极大影响；② P>0.05 仅能说“尚不能拒绝 H₀（证据不足）”，不能证明相等。',
          },
          {
            head: '③ ✓ ｜ ④ ✗',
            body: '③ 事后双改单会增大假阳性 α；④ 连做 10 次 α_总 = 1 − 0.95¹⁰ = 40.13%！',
          },
        ],
      },
      trap: '把这 8 条红线背熟，闭卷选择题至少稳拿 12~15 分！',
      formulas: [
        {
          label: '重复检验假阳性失控公式',
          tex: String.raw`\alpha_{\text{总}} = 1 - (1 - 0.05)^{10} = 40.13\%`,
          note: '警惕多重比较与 P-hacking，设计阶段锁定主终点！',
        },
      ],
    },
  },

  aux_equiv: {
    id: 'aux_equiv',
    level: 'know',
    tag: '第五章【了解】· 置信区间与假设检验关系',
    title: '置信区间估计与假设检验的关系',
    badgeKind: 'principle',
    summaryPoints: [
      '双侧等价：双侧 (1−α) 置信区间不含 μ₀（或 0）⇔ 同 α 双侧假设检验拒绝 H₀。',
      '单侧等价：单侧置信下限 C_L > μ₀ ⇔ 右侧单侧检验拒绝 H₀；单侧上限 C_U < μ₀ ⇔ 左侧单侧检验拒绝 H₀。',
      '互补优势：置信区间除具备假设检验结论功能外，还提供效应量范围与估计精密度；假设检验则提供确切 P 值与检验效能。',
    ],
    anchorView: 'equivalence',
    anchorNodeId: 'eq_bridge_core',
    detail: {
      principle:
        '在同分布与同检验水准 α 下，|X̄ − μ₀|/S_X̄ ≥ t_(α/2,ν) 与 μ₀ 落在双侧 (1−α) 置信区间之外完全代数等价。教材第 6 章第四节强调：两者互为补充，报告假设检验 P 值时宜同时报告相应置信区间。',
      caliber: '严格对齐 2022 考纲第五章：【了解】置信区间估计和假设检验的关系。',
      workedExample: {
        badge: '教材关系应用示范',
        title: '由两药降压差值的 95% CI 推断假设检验结论',
        problem:
          '临床试验报“新药 − 老药”平均降压差值的 95% CI 为 (−0.8, 6.2) mmHg，未直接打印 P 值。按 α = 0.05 判断 P 与 0.05 的大小关系？',
        steps: [
          {
            head: 'Step 1：判断无效值 0 是否位于区间内',
            body: '无效值 0 满足 −0.8 ≤ 0 ≤ 6.2 → 该 95% 置信区间包含 0。',
          },
          {
            head: 'Step 2：等价推断假设检验结论',
            body: '等价于 α = 0.05 双侧 t 检验不拒绝 H₀（P > 0.05），尚不能认为两药降压效果差异有统计学意义。',
          },
        ],
        preset: 'mountain',
      },
      trap: '两独立样本各自 95% CI 略有重叠不绝对等于 P>0.05，严格等价必须看“差值 (μ₁−μ₂) 的 95% CI 是否含 0”。',
      formulas: [
        {
          label: '双侧 t 检验与总体均数 CI 的代数等价式',
          tex: String.raw`\left|\frac{\bar{X} - \mu_0}{S_{\bar{X}}}\right| \ge t_{\alpha/2,\,\nu} \;\Longleftrightarrow\; \mu_0 \notin \left(\bar{X} - t_{\alpha/2,\,\nu} S_{\bar{X}},\; \bar{X} + t_{\alpha/2,\,\nu} S_{\bar{X}}\right)`,
          note: '配对差值将 (X̄, μ₀, S_X̄) 换为 (d̄, 0, S_d̄)；两独立差值换为 (X̄₁−X̄₂, 0, S_(X̄₁−X̄₂))。',
        },
      ],
    },
  },
};

export const AUX_TOPIC_LIST: AuxTopic[] = Object.values(AUX_TOPICS);
