import type { DynamicConvergenceProfile, TreeNodeSpec } from './types';

export const CI_DEFAULT_PROFILE: DynamicConvergenceProfile = {
  pathName: '参数估计通用主干（点击上方任意方法叶子即可切换专属公式与注意事项）',
  familyLabel: '参数估计全量',
  statTitle: '总体参数置信区间通用结构（第五章【掌握】）',
  statTex: String.raw`(1-\alpha)\,\text{CI}: \;\left(\bar{X} - t_{\alpha/2,\,\nu}S_{\bar{X}},\; \bar{X} + t_{\alpha/2,\,\nu}S_{\bar{X}}\right) \;\big|\; \left(p - Z_{\alpha/2}S_p,\; p + Z_{\alpha/2}S_p\right)`,
  dfLabel: 't 分布法 ν = n−1 / n₁+n₂−2；正态(近似)法免自由度',
  dfNote: '选定上方任一参数估计路径（σ已知/t法/大样本近似/单侧/差值/率/点估计/参考值范围），此处立即切换专属公式与判据。',
  pvalueTableGuide: '95% 双侧免查表 Z = 1.96（单侧 1.64）；99% 双侧 Z = 2.58；t 分布按 ν = n−1 查 t 界值表。',
  pvalueSpssGuide: 'Analyze → Descriptive Statistics → Explore（无论 n 大小均按精确 t 法输出 95% CI Lower / Upper）。',
  conclusionReject: '正确含义（频率学派）：按此估计方法重复抽样 100 次，平均约有 (1−α)×100 个区间包含未知总体参数。',
  conclusionKeep: '两要素权衡：n 固定时准确度 (1−α) 与精密度 (宽度) 此消彼长；缩小宽度靠“限定亚群降 σ”或“增大 n”！',
};

export const CI_CONVERGE_IDS = ['ci_calc', 'ci_notes', 'ci_interpret'] as const;

export const CI_NODES: TreeNodeSpec[] = [
  // ---------- Top Entry: Describe Individual vs Infer Population ----------
  {
    id: 'ci_entry',
    role: 'entry',
    theme: 'navy',
    level: 'master',
    conditionTag: '参数估计入口 · 区分描述与推断',
    title: '统计描述 vs 统计推断（参数估计入口）',
    subtitle: '描述正常个体波动范围 → 医学参考值范围（用 S）；用样本统计量推断总体参数 → 参数估计（用 SE）',
    childrenIds: ['ci_ref_range', 'ci_sampling'],
    callout: {
      text: '若研究目的为“比较总体均数/率有无差别” → 切换顶部「假设检验 · 菱形树」',
      topicId: '__switch_ht__',
    },
    auxBadges: [
      { topicId: 'aux_ref_vs_ci', label: '⚠️ CI 与参考值范围区别', kind: 'trap' },
      { topicId: 'aux_ladder', label: '💡 抽样分布三层阶梯', kind: 'principle' },
    ],
    detail: {
      principle:
        '医学统计分析分两大板块：统计描述（刻画个体分布规律，如医学参考值范围，用标准差 S）与统计推断（由样本统计量推断总体参数，包含参数估计与假设检验，用标准误 SE）。',
      caliber:
        '严格对齐 2022 考纲：第三章【熟悉】医学参考值范围的制定；第五章【掌握】总体均数的区间估计与置信区间的注意事项；【熟悉】样本均数的抽样分布与标准误。',
      workedExample: {
        badge: 'PPT 3.9 双问对照',
        title: '150 例 7 岁男童身高：参考值范围 vs 95% CI',
        problem:
          '随机抽取某地 150 名健康 7 岁男童，测得身高均数 X̄ = 123.8 cm，标准差 S = 4.7 cm（近似正态）。请分别区分：① 制定 95% 医学参考值范围；② 估计总体均数 95% 置信区间。',
        steps: [
          {
            head: '第①问：判单人身高正不正常 → 统计描述（用 S）',
            body: '123.8 ± 1.96 × 4.7 = (114.6, 133.0) cm（宽 18.4 cm，约含 95% 正常个体）。',
          },
          {
            head: '第②问：估计总体均数 μ 在哪 → 参数估计（用 SE）',
            body: 'S_X̄ = 4.7/√150 = 0.384；123.8 ± 1.96 × 0.384 = (123.0, 124.6) cm（宽 1.6 cm，用于估计总体均数 μ）。',
          },
        ],
        preset: 'boy150',
      },
      trap: '把置信区间公式里的 S/√n 漏除以 √n，瞬间算成医学参考值范围——考场看区间宽度一眼识破！',
      formulas: [
        {
          label: '95% 双侧医学参考值范围（正态法 · 统计描述）',
          tex: String.raw`\bar{X} \pm 1.96 \cdot S`,
          note: '偏态资料改用百分位数法 (P_2.5, P_97.5)；n 增大趋于稳定不变窄。',
        },
        {
          label: '95% 总体均数置信区间（大样本正态近似 · 参数估计）',
          tex: String.raw`\bar{X} \pm 1.96 \cdot \frac{S}{\sqrt{n}}`,
          note: 'n 增大按 1/√n 显著收窄。',
        },
      ],
    },
  },

  // ---------- Left Contrast Branch: Medical Reference Range (Ch 3 Familiar) ----------
  {
    id: 'ci_ref_range',
    role: 'method',
    theme: 'warn',
    level: 'familiar',
    conditionTag: '第三章 · 统计描述（个体波动范围）',
    title: '医学参考值范围的制定（统计描述）',
    subtitle: '界定绝大多数正常个体指标的波动范围；正态用 X̄±1.96S / 单侧 1.64S，偏态用百分位数；n 增大不变窄',
    formulaTex: String.raw`\begin{gathered} \text{正态: }\bar{X} \pm 1.96 S \;\text{(单侧 }1.64S\text{)} \\ \text{偏态: } P_{2.5} \sim P_{97.5} \end{gathered}`,
    maskKeys: ['用标准差 S', 'n 增大不变窄'],
    parentId: 'ci_entry',
    edgeLabel: '描述正常个体范围 (S)',
    isTerminalMethod: true,
    auxBadges: [
      { topicId: 'aux_ref_vs_ci', label: '⚠️ 与 CI 四项区别', kind: 'trap' },
      { topicId: '__open_ci_sim__', label: '📏 宽度同屏模拟', kind: 'power' },
    ],
    convergenceProfile: {
      pathName: '审题辨析 → 统计描述 → 医学参考值范围（第三章【熟悉】；与 CI 区别属第五章【掌握】）',
      familyLabel: '统计描述 · 参考值范围',
      statTitle: '医学参考值范围（用的是标准差 S，不是标准误 SE！）',
      statTex: String.raw`\text{双侧 95\%: }\bar{X} \pm 1.96 S \;\big|\; \text{单侧 95\%: }\bar{X} \pm 1.64 S \;\big|\; \text{偏态: } P_{2.5}\sim P_{97.5}`,
      dfLabel: '无自由度（描述第 1 层正常个体分布）',
      dfNote: '样本量 n 增大时，S 趋近总体常数 σ，参考值范围仅边界更稳、绝不会越变越窄！',
      pvalueTableGuide: '正态双侧 95% 用 1.96，单侧 95% 用 1.64；明显偏态必须用百分位数法。',
      pvalueSpssGuide: 'Analyze → Descriptive Statistics → Frequencies（勾选 Percentiles 2.5 / 97.5 或 5 / 95）。',
      conclusionReject: '规范用途：界定“绝大多数（如 95%）正常个体的指标波动范围”，供临床判读单人是否异常。',
      conclusionKeep: '必考红线：绝不可将参考值范围与置信区间混为一谈！点击下方「📏 CI 精密度与参考值模拟」直观看差距。',
      preset: 'boy150',
    },
    detail: {
      principle:
        '医学参考值范围属于统计描述（第 1 层个体分布），用标准差 S 或百分位数刻画健康人群个体测量值的正常波动边界。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）：第三章【熟悉】医学参考值范围的制定（注：王梦瑶《03正态分布》PPT 第4页将其列为掌握）；第五章【掌握】置信区间的注意事项（必考与参考值范围的 4 项区别）。',
      workedExample: {
        badge: 'PPT 3.9 原题',
        title: '150 例 7 岁男童 95% 医学参考值范围',
        problem: '某地 150 例 7 岁健康男童身高 X̄ = 123.8 cm，S = 4.7 cm（正态分布）。制定 95% 医学参考值范围。',
        steps: [
          { head: 'Step 1：判分布与单双侧', body: '正态分布，且身高过高过低均异常 → 双侧正态分布法。' },
          { head: 'Step 2：代入标准差 S', body: '123.8 ± 1.96 × 4.7 = (114.6, 133.0) cm（宽度 18.4 cm）。' },
        ],
        preset: 'boy150',
      },
      trap: '单侧异常指标（如肺活量只偏低异常、血铅只偏高异常）须用单侧 1.64S 或 P₅ / P₉₅！',
      formulas: [
        {
          label: '正态法与百分位数法参考值范围',
          tex: String.raw`\text{正态: }\bar{X} \pm 1.96 S \;\big|\; \text{单侧: }\bar{X} \pm 1.64 S \;\big|\; \text{偏态: }(P_{2.5},\,P_{97.5})`,
          note: 'n 增大仅使边界估计更稳定，不会缩小区间宽度。',
        },
      ],
    },
  },

  // ---------- Main Parameter Estimation Foundation: Sampling Error, SE, CLT, t-Dist (Ch 5 Familiar) ----------
  {
    id: 'ci_sampling',
    role: 'gate',
    theme: 'est',
    level: 'familiar',
    conditionTag: '第五章 · 抽样分布与标准误基础',
    title: '抽样误差、样本均数抽样分布、标准误与 t 分布',
    subtitle: '抽样误差源于抽样研究与个体变异；标准误 S_X̄ = S/√n 衡量均数抽样误差；偏态大样本 (n≥50) 依中心极限定理近似正态；σ 未知用 S 替代服从 t(n−1) 分布',
    formulaTex: String.raw`S_{\bar{X}} = \frac{S}{\sqrt{n}},\quad t = \frac{\bar{X} - \mu}{S/\sqrt{n}} \sim t(n-1)`,
    maskKeys: ['抽样研究 + 个体变异', 'S_X̄ = S/√n', '偏态 n≥50 中心极限定理'],
    parentId: 'ci_entry',
    edgeLabel: '样本推断总体 (SE)',
    childrenIds: ['ci_point', 'ci_hub'],
    auxBadges: [
      { topicId: 'aux_se_clt', label: '💡 标准误与中心极限定理', kind: 'principle' },
      { topicId: 'aux_t_dist', label: '💡 t 分布特征与查表规律', kind: 'principle' },
    ],
    detail: {
      principle:
        '这是整个参数估计（与假设检验）的数学地基：① 抽样误差由“个体变异 + 随机抽样”共同造成，不可避免但有规律；② 样本均数的标准差称为均数标准误 σ_X̄ = σ/√n（估计值 S_X̄ = S/√n）；③ 中心极限定理保证即使原总体偏态，只要 n≥50，X̄ 仍近似正态；④ 实际中 σ 常未知，用 S 替代 σ 后统计量不再服从 N(0,1)，而服从自由度 ν = n−1 的 t 分布！',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第五章：【熟悉】样本均数的抽样分布与标准误（含标准误、中心极限定理、t 分布图形特征和曲线下面积分布规律），且明列为第五章核心教学难点（注：王梦瑶《04参数估计》PPT 第4页将“t分布的特点”列为掌握）。',
      workedExample: {
        badge: 'PPT 例 2 + 例 3 联合演练',
        title: '算抽样误差 (n=150) & 用 t 界值判小概率区间 (n=25)',
        problem:
          '① 例 2：抽 150 例 7 岁男童，X̄=123.8 cm, S=4.7 cm，估计抽样误差；② 例 3：已知 μ=123.7 cm（σ未知），抽 n=25 得 X̄=121.7 cm, S=5.0 cm，是否落在 α=0.05 小概率区？',
        steps: [
          {
            head: '① 例 2：计算均数标准误',
            body: 'S_X̄ = S / √n = 4.7 / √150 = 0.384 cm（一般通过增大样本含量 n 降低抽样误差）。',
          },
          {
            head: '② 例 3：t 变换与查表判定',
            body: 't = (121.7 − 123.7) / (5.0/√25) = −2.00，ν = 24；查附表 t_(0.05/2,24) = 2.064，|t| = 2.00 < 2.064 → 尚不能认为来自小概率区间。',
          },
        ],
        preset: 'boy150',
      },
      trap: '记住 t 分布查表 4 规律：同 ν 时 |t|↑→P↓；同 |t| 时 P_双侧 = 2P_单侧；同 P 时 ν↑→|t|↓；同 |t| 时 ν↑→P↓！',
      formulas: [
        {
          label: '样本均数抽样分布与标准误',
          tex: String.raw`\bar{X} \sim N\left(\mu,\,\frac{\sigma^2}{n}\right),\quad \sigma_{\bar{X}} = \frac{\sigma}{\sqrt{n}},\quad S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
          note: '样本均数的变异小于原始个体变异，且随 n 增大按 1/√n 缩小。',
        },
        {
          label: 't 变换与自由度（σ 未知用 S 替代）',
          tex: String.raw`t = \frac{\bar{X} - \mu}{S / \sqrt{n}} \sim t(\nu),\quad \nu = n - 1`,
          note: 'ν 越小峰越矮、尾越翘；ν → ∞ 时极限分布为标准正态 N(0,1)。',
        },
      ],
    },
  },

  // ---------- Point Estimation Branch (PPT 3.1 Conceptual Lead-in - Know) ----------
  {
    id: 'ci_point',
    role: 'method',
    theme: 'est',
    level: 'know',
    conditionTag: 'PPT 3.1 · 点估计概念',
    title: '点估计（Point Estimation）',
    subtitle: '选定样本统计量（X̄、S、p）直接估计总体参数（μ、σ、π）；未考虑抽样误差',
    formulaTex: String.raw`\bar{X} \to \mu,\quad S \to \sigma,\quad p \to \pi`,
    maskKeys: ['简单直观', '未考虑抽样误差'],
    parentId: 'ci_sampling',
    edgeLabel: '单点估计值',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 抽样分布基础 → 点估计（未计抽样误差 → 引出区间估计）',
      familyLabel: '参数估计 · 点估计',
      statTitle: '点估计（样本统计量直接估计总体参数）',
      statTex: String.raw`\bar{X} \to \mu,\quad S \to \sigma,\quad p \to \pi \quad (\text{无区间宽度，无法评价可靠性})`,
      dfLabel: '无界值与自由度',
      dfNote: '点估计未考虑抽样误差大小，难以评价估计值的可靠性与准确程度，故需进一步做区间估计。',
      pvalueTableGuide: '无需查表；实际科研与考题通常需要进一步做“区间估计”给出 (1−α) 置信区间。',
      pvalueSpssGuide: 'Explore / Descriptives / Frequencies 表格中的 Mean / Std. Deviation / Valid Percent 即为点估计值。',
      conclusionReject: '优点：计算简单、直接给出最佳中心估计值（如 25 名男性脉搏均数点估计 72 次/min）。',
      conclusionKeep: '局限：完全未考虑抽样误差大小，无法评估估计正确程度 → 因此必须升级为右侧【区间估计】！',
      preset: 'pulse',
    },
    detail: {
      principle:
        '点估计是直接选定一个适当的样本统计量（如样本均数 X̄、样本率 p）作为对应总体参数（μ、π）的估计值。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）：第五章未将“点估计”列入【掌握】或【熟悉】，故标为【了解】（对应王梦瑶《04参数估计》PPT 3.1 P36–37 概念引子：理解点估计未计抽样误差的局限，从而引出【掌握】的区间估计）。',
      workedExample: {
        badge: 'PPT 3.1 概念对比',
        title: '脉搏样本 X̄ = 72 次/min：点估计 vs 区间估计',
        problem: '抽查 25 名成年男性脉搏，算得 X̄ = 72 次/min, S = 8 次/min。对比点估计与区间估计的信息量差异。',
        steps: [
          { head: '点估计', body: '直接用样本均数 X̄ = 72 次/min 估计总体均数 μ——但不知道离真实 μ 差多远、把握有多大。' },
          { head: '升级区间估计', body: '结合标准误 S_X̄ = 1.6 与 t 界值 2.064，给出 95% CI = (68.7, 75.3) 次/min，同时体现准确度与精密度！' },
        ],
        preset: 'pulse',
      },
      trap: '简答题问“点估计的主要缺点是什么”：标准得分点为“没有考虑抽样误差的影响，估计的正确程度（可靠性）难以评价”。',
      formulas: [
        {
          label: '常用点估计对应关系',
          tex: String.raw`\bar{X} \to \mu,\quad S \to \sigma,\quad p \to \pi`,
          note: '拉丁字母为样本统计量，希腊字母为未知总体参数。',
        },
      ],
    },
  },

  // ---------- Interval Estimation Hub (Ch 5 Master) ----------
  {
    id: 'ci_hub',
    role: 'category',
    theme: 'est',
    level: 'master',
    conditionTag: '第五章 · 置信区间 (CI)',
    title: '区间估计（总体参数置信区间 CI）',
    subtitle: '考虑抽样误差，按给定置信度 (1−α) 估计包含未知总体参数的开区间 (C_L, C_U)；常取双侧 95%',
    formulaTex: String.raw`\left(C_L,\; C_U\right) = \left(\bar{X} - t_{\alpha/2,\,\nu} S_{\bar{X}},\; \bar{X} + t_{\alpha/2,\,\nu} S_{\bar{X}}\right)`,
    maskKeys: ['开区间 (C_L, C_U)', '默认双侧 95%'],
    parentId: 'ci_sampling',
    edgeLabel: '考虑抽样误差给区间',
    childrenIds: ['ci_mean_branch', 'ci_diff', 'ci_rate'],
    auxBadges: [
      { topicId: 'aux_ci_notes', label: '📌 置信区间注意事项', kind: 'principle' },
      { topicId: '__open_ci_sim__', label: '📏 精密度模拟', kind: 'power' },
    ],
    detail: {
      principle:
        '区间估计是在考虑样本抽样误差基础上，按预先给定的概率（置信度 1−α，常取 95% 或 99%）确定的包含未知总体参数的开区间 (C_L, C_U)。',
      caliber:
        '严格对齐 2022 考纲第五章【掌握】：总体均数的区间估计（t分布法、正态近似法）与置信区间的注意事项！拓展的差值 CI 与总体率 CI 均清晰标注为【了解】。',
      workedExample: {
        badge: '区间估计通用结构',
        title: '记住基本结构，通吃各类置信区间',
        problem: '如何根据不同资料和已知条件，写出对应总体参数的 (C_L, C_U) 置信区间公式？',
        steps: [
          { head: '单样本均数 μ（大纲【掌握】）', body: '中心 X̄；标准误 σ_X̄ = σ/√n 或 S_X̄ = S/√n；界值看 σ 已知与 n 大小择 Z_(α/2) 或 t_(α/2, ν)。' },
          { head: '差值 μ_d / μ₁−μ₂（大纲【了解】）', body: '中心 d̄ 或 X̄₁−X̄₂；标准误 S_d̄ = S_d/√n 或 S_(X̄₁−X̄₂)；用于与 t 检验等价互证。' },
          { head: '总体率 π（考纲外拓展【了解】）', body: '中心 p；标准误 S_p = √[p(1−p)/n]；大样本 np>5 且 n(1−p)>5 用 Z_(α/2)。' },
        ],
        preset: 'pulse',
      },
      trap: '置信区间是开区间 (C_L, C_U)，没有特殊说明一律取双侧 95%！',
      formulas: [
        {
          label: '置信下限 C_L 与置信上限 C_U（以总体均数 t 法为例）',
          tex: String.raw`C_L = \bar{X} - t_{\alpha/2,\,\nu} S_{\bar{X}},\quad C_U = \bar{X} + t_{\alpha/2,\,\nu} S_{\bar{X}}`,
          note: '准确度 = 1−α，精密度 = 区间宽度 C_U − C_L。',
        },
      ],
    },
  },

  // ---------- Population Mean CI 3+1 Split (PPT P43 Exact Structure, Master!) ----------
  {
    id: 'ci_mean_branch',
    role: 'decision',
    theme: 'est',
    level: 'master',
    conditionTag: '第五章 · 总体均数区间估计',
    title: '总体均数 μ 的区间估计（按 σ 与 n 选择）',
    subtitle: '根据总体标准差 σ 是否已知及样本含量 n 大小分为三种情况，另附单侧置信区间',
    parentId: 'ci_hub',
    edgeLabel: '定量：总体均数 μ',
    childrenIds: ['ci_mean_sigma', 'ci_mean_t', 'ci_mean_z', 'ci_one_sided'],
    detail: {
      principle:
        '按王梦瑶《04 参数估计》PPT 3.3（P40、P47）总结的三种情况：① σ 已知 → 正态分布法；② σ 未知且 n 较小 (n ≤ 50) → t 分布法；③ σ 未知且 n 足够大 (n > 50) → 依中心极限定理用正态近似法（仅关注单边限值时采用单侧置信区间）。',
      caliber: '严格对齐 2022 考纲第五章【掌握】“总体均数的区间估计”（含 t 分布法、正态近似法与已知 σ 正态分布法）。',
      trap: '审题时须先分清题干给出的是总体标准差 σ 还是样本标准差 S：只要 σ 已知，无论 n 大小均用正态分布法。',
    },
  },
  {
    id: 'ci_mean_sigma',
    role: 'method',
    theme: 'est',
    level: 'master',
    conditionTag: '情形一：σ 已知',
    title: '① 正态分布法（σ 已知）',
    subtitle: '总体服从正态分布且 σ 已知，按标准正态分布计算；95% 取 Z_(0.05/2)=1.96，99% 取 2.58',
    formulaTex: String.raw`\left(\bar{X} - Z_{\alpha/2}\sigma_{\bar{X}},\; \bar{X} + Z_{\alpha/2}\sigma_{\bar{X}}\right),\; \sigma_{\bar{X}} = \frac{\sigma}{\sqrt{n}}`,
    maskKeys: ['σ 已知走精确 Z', 'σ_X̄ = σ/√n'],
    parentId: 'ci_mean_branch',
    edgeLabel: 'σ 已知',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → σ 已知 → 正态分布法',
      familyLabel: 'CI · 已知 σ 正态法',
      statTitle: '总体标准差 σ 已知时的精确正态 (1−α) CI',
      statTex: String.raw`\left(\bar{X} - Z_{\alpha/2}\sigma_{\bar{X}},\; \bar{X} + Z_{\alpha/2}\sigma_{\bar{X}}\right),\quad \sigma_{\bar{X}} = \frac{\sigma}{\sqrt{n}}`,
      dfLabel: '免自由度（双侧 95% Z = 1.96；双侧 99% Z = 2.58）',
      dfNote: '只要题干明确给出总体标准差 σ，哪怕样本量 n=10 或 n=25 也用 Z 法，切勿错查 t 表！',
      pvalueTableGuide: '免查表直接代入：95% 取 1.96，99% 取 2.58，90% 取 1.64。',
      pvalueSpssGuide: 'SPSS Explore 默认按样本 S 走 t 分布法；已知总体 σ 场景需直接手算或在验证器勾选“总体 σ 已知”。',
      conclusionReject: '例 1 变式（σ=4.9, n=25, X̄=121.7）：SE = 4.9/5 = 0.98，95% CI = (119.78, 123.62) cm。',
      conclusionKeep: '前提：原资料服从正态分布（或 n 足够大时依中心极限定理近似正态）。',
      preset: 'sigma_known',
    },
    detail: {
      principle: '当总体标准差 σ 已知且总体服从正态分布时，(X̄ − μ)/(σ/√n) 严格服从标准正态分布 N(0,1)，无需引入样本标准差 S 的额外波动。',
      caliber: '严格对齐 2022 官方教学大纲第五章【掌握】总体均数的区间估计（大纲细分条列出 t 分布法、正态近似法；王梦瑶 PPT P41/P43 将“σ 已知正态分布法”同列为总体均数区间估计三情形之一）。',
      workedExample: {
        badge: 'PPT 例 1 变式详解',
        title: '已知 7 岁男童身高总体标准差 σ = 4.9 cm（n = 25）求 95% CI',
        problem:
          '已知某市 7 岁男童身高服从正态分布且总体标准差 σ = 4.9 cm，现随机抽查 n = 25 人测得平均身高 X̄ = 121.7 cm。试求总体均数的 95% 置信区间。',
        steps: [
          {
            head: 'Step 1：判方法（切勿被 n=25 骗去查 t 表！）',
            body: '虽然 n = 25 ≤ 50，但题干明确给出“总体标准差 σ = 4.9 cm”→ 采用精确正态分布法，Z_(0.05/2) = 1.96！',
          },
          {
            head: 'Step 2：计算标准误与上下限',
            body: 'σ_X̄ = 4.9 / √25 = 0.98 cm；C_L = 121.7 − 1.96×0.98 = 119.78；C_U = 121.7 + 1.96×0.98 = 123.62。',
          },
          { head: 'Step 3：规范作答结论', body: '推断该总体均数的 95% 置信区间为 (119.78, 123.62) cm。' },
        ],
        preset: 'sigma_known',
      },
      trap: '看到 n ≤ 50 就条件反射查 t 表，忽略题干明写“总体标准差 σ 已知”，是最常见的审题失分坑！',
      formulas: [
        {
          label: '总体均数 (1−α) 置信区间（σ 已知正态分布法）',
          tex: String.raw`\left(\bar{X} - Z_{\alpha/2}\sigma_{\bar{X}},\; \bar{X} + Z_{\alpha/2}\sigma_{\bar{X}}\right),\quad \sigma_{\bar{X}} = \frac{\sigma}{\sqrt{n}}`,
          note: '95% 取 Z_(0.05/2) = 1.96；99% 取 Z_(0.01/2) = 2.58。',
        },
      ],
    },
  },
  {
    id: 'ci_mean_t',
    role: 'method',
    theme: 'est',
    level: 'master',
    conditionTag: '情形二：σ 未知且 n ≤ 50',
    title: '② t 分布法（σ 未知、小样本）',
    subtitle: '按自由度 ν = n − 1 查 t 界值表；SPSS Explore 无论 n 大小均默认采用本精确 t 法',
    formulaTex: String.raw`\bar{X} \pm t_{\alpha/2,\,\nu} \cdot \frac{S}{\sqrt{n}},\quad \nu = n - 1`,
    maskKeys: ['t_(α/2, ν)', 'ν = n − 1'],
    parentId: 'ci_mean_branch',
    edgeLabel: 'σ未知且 n≤50',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → σ 未知且 n≤50 → t 分布法',
      familyLabel: 'CI · 均数 t 分布法',
      statTitle: '小样本总体均数 (1−α) 置信区间（t 分布法）',
      statTex: String.raw`\bar{X} \pm t_{\alpha/2,\,\nu} \cdot \frac{S}{\sqrt{n}},\quad S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
      dfLabel: 'ν = n − 1',
      dfNote: 'PPT 例 4 脉搏 n=25 → ν=24，查附表得 t_(0.05/2,24) = 2.064，95% CI = (68.7, 75.3)。',
      pvalueTableGuide: '查 t 界值表：行找 ν = n−1（绝勿找 n！），列找双侧 α = 0.05 (95% CI) 或 0.01 (99% CI)。',
      pvalueSpssGuide: 'Explore 输出表 Descriptives → 95% Confidence Interval for Mean (Lower / Upper Bound)。',
      conclusionReject: '频率学派规范表述：按此方法重复抽样 100 次，平均约 95 个区间包含总体均数 μ。',
      conclusionKeep: '前提：原资料须服从正态或近似正态分布！',
      preset: 'pulse',
    },
    detail: {
      principle: 'σ 未知且小样本时，(X̄ − μ)/(S/√n) 严格服从 t(n−1) 分布。',
      caliber: '严格对齐 2022 考纲第五章【掌握】总体均数的区间估计（t 分布法）；SPSS Explore 无论 n 大小一律采用本精确 t 法。',
      workedExample: {
        badge: 'PPT 3.3 例 4 原题详解',
        title: '成年男性脉搏总体均数的 95% 置信区间',
        problem:
          '某地随机抽查成年男性 n = 25 人，平均脉搏 X̄ = 72 次/min，标准差 S = 8 次/min（近似正态）。试估计该地成年男性脉搏总体均数的 95% 置信区间。',
        steps: [
          {
            head: 'Step 1：选定方法与查表',
            body: 'σ 未知且 n = 25 ≤ 50 → 采用 t 分布法。ν = n − 1 = 24，查附表（行 24、双侧列 0.05）得 t_(0.05/2, 24) = 2.064。',
          },
          {
            head: 'Step 2：计算标准误与上下限',
            body: 'S_X̄ = 8/√25 = 1.6 次/min；C_L = 72 − 2.064 × 1.6 = 68.7；C_U = 72 + 2.064 × 1.6 = 75.3。',
          },
          { head: 'Step 3：规范作答结论', body: '推断该地成年男性脉搏总体均数的 95% 置信区间为 (68.7, 75.3) 次/min。' },
        ],
        preset: 'pulse',
      },
      trap: '查 t 表行找 ν = n − 1 = 24（勿找 25），列找双侧 0.05。',
      formulas: [
        {
          label: '小样本双侧 (1−α) CI（t 分布法）',
          tex: String.raw`\left(\bar{X} - t_{\alpha/2,\,\nu} S_{\bar{X}},\; \bar{X} + t_{\alpha/2,\,\nu} S_{\bar{X}}\right),\quad S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
          note: '自由度 ν = n − 1；S_X̄ = S/√n 为样本均数标准误。',
        },
      ],
    },
  },
  {
    id: 'ci_mean_z',
    role: 'method',
    theme: 'est',
    level: 'master',
    conditionTag: '情形三：σ 未知且 n > 50',
    title: '③ 正态近似法（σ 未知、大样本）',
    subtitle: '依中心极限定理及 t 分布逼近正态，95% 取 1.96、99% 取 2.58（PPT 例 5 n=150 口径）',
    formulaTex: String.raw`\left(\bar{X} - Z_{\alpha/2}S_{\bar{X}},\; \bar{X} + Z_{\alpha/2}S_{\bar{X}}\right),\; S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
    maskKeys: ['n > 50 免查表', '95% 取 1.96'],
    parentId: 'ci_mean_branch',
    edgeLabel: 'σ未知且 n>50',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → σ 未知且 n>50 → 正态近似法（第五章【掌握】）',
      familyLabel: 'CI · 大样本正态近似',
      statTitle: '大样本正态近似 (1−α) 置信区间（t_(α/2,ν) ≈ Z_(α/2)）',
      statTex: String.raw`\left(\bar{X} - Z_{\alpha/2}S_{\bar{X}},\; \bar{X} + Z_{\alpha/2}S_{\bar{X}}\right) \quad (Z_{0.05/2}=1.96,\; Z_{0.01/2}=2.58)`,
      dfLabel: '免自由度（依托中心极限定理与 t → N(0,1) 逼近）',
      dfNote: '本校口径：PPT 例 5 (n=150) 手算用 Z=1.96 得 (123.0, 124.6)；SPSS 用精确 t(149)=1.976 仅差约 0.01。',
      pvalueTableGuide: '免查表：95% CI 记 1.96，99% CI 记 2.58。',
      pvalueSpssGuide: 'SPSS Explore 默认仍按精确 t(n−1) 计算，手算 Z 近似与 SPSS 极微小末位差异属正常现象。',
      conclusionReject: '即使原资料轻度偏态，大样本 (n>50) 依托中心极限定理仍可稳健估计总体均数 CI。',
      conclusionKeep: '注意区分：大样本做假设检验时，本校 PPT（例 5-4 n=200）仍规范写 t 检验带 ν=n−1！',
      preset: 'boy150',
    },
    detail: {
      principle: 'σ 未知但 n > 50 时，凭中心极限定理（偏态资料均数也近似正态）且 t(ν) 界值极接近 Z，闭卷手算采用正态近似法。',
      caliber: '严格对齐 2022 考纲第五章【掌握】“总体均数的区间估计：t分布法、正态近似法”及王梦瑶 PPT 3.3 例 5！',
      workedExample: {
        badge: 'PPT 3.3 例 5 详解',
        title: '150 例 7 岁男童身高总体均数 95% CI',
        problem:
          '随机抽取某地 150 例 7 岁男童，平均身高 X̄ = 123.8 cm，标准差 S = 4.7 cm。求该地区 7 岁男童身高总体均数的 95% 置信区间。',
        steps: [
          { head: 'Step 1：选定方法与界值', body: 'σ 未知但 n = 150 > 50 属大样本 → 采用正态近似法，Z_(0.05/2) = 1.96。' },
          {
            head: 'Step 2：代入计算',
            body: 'S_X̄ = 4.7/√150 = 0.3838 cm；C_L = 123.8 − 1.96×0.3838 = 123.0；C_U = 123.8 + 1.96×0.3838 = 124.6。',
          },
          {
            head: 'Step 3：规范作答结论',
            body: '该地 7 岁男童身高总体均数的 95% 置信区间为 (123.0, 124.6) cm（SPSS 精确 t_(0.05/2, 149)=1.976，得 123.04~124.56 cm）。',
          },
        ],
        preset: 'boy150',
      },
      trap: 'n = 50 恰好落在小样本边界宜走 t 分布法；n > 50 闭卷手算用正态近似 Z = 1.96。',
      formulas: [
        {
          label: 'σ 未知且大样本 n > 50（正态近似法）',
          tex: String.raw`\left(\bar{X} - Z_{\alpha/2}S_{\bar{X}},\; \bar{X} + Z_{\alpha/2}S_{\bar{X}}\right),\quad S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
          note: '闭卷手算必考；SPSS 仍默认精确 t 法。',
        },
      ],
    },
  },
  {
    id: 'ci_one_sided',
    role: 'method',
    theme: 'est',
    level: 'know',
    conditionTag: '仅关注单侧下限或上限',
    title: '④ 单侧置信区间（置信下限 / 上限）',
    subtitle: '将全部 α 置于一侧：95% 取单侧 Z_0.05 = 1.64 或单侧 t_(0.05,ν)（不可用双侧 1.96）',
    formulaTex: String.raw`\begin{gathered} (\bar{X} - t_{\alpha,\nu} S_{\bar{X}},\, +\infty) \\ (-\infty,\, \bar{X} + t_{\alpha,\nu} S_{\bar{X}}) \end{gathered}`,
    maskKeys: ['单侧 Z_0.05 = 1.64', '绝非 1.96'],
    parentId: 'ci_mean_branch',
    edgeLabel: '单侧下限 / 上限',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → 单侧置信区间（了解 · 教材延伸）',
      familyLabel: 'CI · 单侧置信限',
      statTitle: '单侧 (1−α) 置信下限 / 上限',
      statTex: String.raw`\text{下限: }\bar{X} - t_{\alpha,\nu}S_{\bar{X}} \quad\big|\quad \text{上限: }\bar{X} + t_{\alpha,\nu}S_{\bar{X}}`,
      dfLabel: 't 法 ν = n − 1（大样本免查表 Z_0.05 = 1.64 / 1.645）',
      dfNote: '把全部 α 放在一侧，直接与同方向单侧假设检验（第五章【了解】）100% 等价互证！',
      pvalueTableGuide: '查单侧列 α = 0.05（绝不可错用双侧 1.96！）。',
      pvalueSpssGuide: '降压新药例题：C_L = 12.7 − 1.645×0.56 = 11.78 > 10 → 同步等价于单侧检验拒绝 H₀！',
      conclusionReject: '下限 C_L > μ₀ ⇔ 右侧单侧检验拒绝 H₀（证明疗效至少优于标准值）。',
      conclusionKeep: '上限 C_U < μ₀ ⇔ 左侧单侧检验拒绝 H₀（证明毒物残留低于限值）。',
      preset: 'bp_drug',
    },
    detail: {
      principle: '只关注单边底线或顶线时把全部 α 放在一侧，直接与单侧假设检验等价互证。',
      caliber: '严格对齐 2022 考纲：单侧检验属第五章【了解】，单侧置信限为参考教材第 6 章延伸（PPT 3.9 脚注提示）。',
      workedExample: {
        badge: '参考教材原题详解',
        title: '降压新疗法是否优于标准疗法 (μ₀=10 mmHg)',
        problem:
          '观察 100 例高血压患者用新疗法后舒张压下降值 X̄ = 12.7 mmHg，S = 5.6 mmHg。已知标准疗法平均降压 10 mmHg，试算单侧 95% 置信下限并评价疗效。',
        steps: [
          {
            head: 'Step 1：确定单侧方向与界值',
            body: '只关心新疗法降压“至少高于多少”→ 求单侧 95% 下限；n=100>50，用单侧 Z_0.05 = 1.645（近似 1.64）。',
          },
          { head: 'Step 2：计算下限 C_L', body: 'S_X̄ = 5.6/√100 = 0.56；C_L = 12.7 − 1.645 × 0.56 = 11.78 mmHg。' },
          {
            head: 'Step 3：结论与单侧检验互证',
            body: '单侧 95% CI 为 (11.78, +∞) mmHg，完全高于 10 mmHg，可认为新疗法平均降压效果优于标准疗法！',
          },
        ],
        preset: 'bp_drug',
      },
      trap: '算单侧 95% 限时误用双侧界值 1.96 是高频失分点。',
      formulas: [
        {
          label: '单侧 (1−α) 置信下限',
          tex: String.raw`(\bar{X} - t_{\alpha,\nu}\cdot S_{\bar{X}},\; +\infty)`,
          note: '大样本可换 Z_α（α=0.05 时取 1.64/1.645）。',
        },
        {
          label: '单侧 (1−α) 置信上限',
          tex: String.raw`(-\infty,\; \bar{X} + t_{\alpha,\nu}\cdot S_{\bar{X}})`,
          note: '用于只关心上限是否超标（如毒物残留）。',
        },
      ],
    },
  },

  // ---------- Difference CI (Ch 5 Know - Equivalence & SPSS Extension) ----------
  {
    id: 'ci_diff',
    role: 'method',
    theme: 'est',
    level: 'know',
    conditionTag: '定量差值 · 配对 μ_d / 两独立 μ₁−μ₂',
    title: '⑤ 两总体均数差值与配对差值 CI',
    subtitle: '与配对/两独立 t 检验等价对应；95% CI 不含 0 ⇔ 同 α 双侧 t 检验拒绝 H₀',
    formulaTex: String.raw`\begin{gathered} \bar{d} \pm t_{\alpha/2,\,n-1} S_{\bar{d}} \\ (\bar{X}_1-\bar{X}_2) \pm t_{\alpha/2,\,\nu} S_{\bar{X}_1-\bar{X}_2} \end{gathered}`,
    maskKeys: ['不含 0 ⇔ P ≤ α', '看差值 CI 非各自重叠'],
    parentId: 'ci_hub',
    edgeLabel: '定量：差值 μ_d / μ₁−μ₂',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_equiv', label: '🔗 CI 与假设检验等价', kind: 'principle' }],
    convergenceProfile: {
      pathName: '参数估计 → 差值 CI → 配对 μ_d / 两均数差 (μ₁−μ₂)（了解 · SPSS 附带输出）',
      familyLabel: 'CI · 差值区间估计',
      statTitle: '配对差值 / 两独立均数差 (1−α) CI',
      statTex: String.raw`\text{配对: }\bar{d}\pm t_{\alpha/2,n-1}\frac{S_d}{\sqrt{n}} \;\Big|\; \text{两独立齐: }(\bar{X}_1-\bar{X}_2)\pm t_{\alpha/2,n_1+n_2-2}\sqrt{S_c^2\left(\frac{1}{n_1}+\frac{1}{n_2}\right)}`,
      dfLabel: '配对 ν = n−1 ｜ 两独立方差齐 ν = n₁+n₂−2（不齐用 ν\'）',
      dfNote: '严格等价必须看“差值的 95% CI 是否包含 0”，不能看两组各自 95% CI 是否重叠！',
      pvalueTableGuide: '与对应配对 t / 两独立 t 查完全相同的 t 附表界值。',
      pvalueSpssGuide: 'Paired / Independent Samples Test 输出表右侧直接给出 Mean Difference 的 95% CI Lower / Upper。',
      conclusionReject: '95% CI 不包含 0 ⇔ 对应双侧 t 检验 P < 0.05（差异有统计学意义），并同时给出效应量大小！',
      conclusionKeep: '95% CI 包含 0 ⇔ 对应双侧 t 检验 P > 0.05（尚不能认为差值异于 0）。',
      preset: 'ind_eq',
    },
    detail: {
      principle:
        '两总体均数差值 (μ₁−μ₂) 与配对差值 μ_d 的置信区间，与两独立/配对 t 检验一一对应：判断两总体均数是否相等，等价于检验差值的 (1−α) 置信区间是否包含无效值 0。',
      caliber:
        '严格对齐 2022 考纲：第五章【了解】置信区间估计和假设检验的关系；SPSS 独立/配对 T 检验输出表直接附带 Mean Difference 的 95% CI（Lower / Upper）。',
      workedExample: {
        badge: '双场景差值 CI 演练',
        title: '两独立样本 (μ₁−μ₂) 95% CI 与含 0 判读',
        problem:
          '完全随机分组，n₁=n₂=15，X̄₁=42.6, S₁=4.8；X̄₂=37.4, S₂=4.5（方差齐）。求 (μ₁−μ₂) 的 95% CI 并判定两组有无差异。',
        steps: [
          {
            head: 'Step 1：算差值与合并标准误',
            body: 'X̄₁−X̄₂ = 5.2；S_c² = (14×4.8²+14×4.5²)/28 = 21.645；S_(X̄₁−X̄₂) = √[21.645×(1/15+1/15)] = 1.6988。',
          },
          {
            head: 'Step 2：查界值求区间',
            body: 'ν = 28，t_(0.05/2,28) = 2.048；95% CI = 5.2 ± 2.048 × 1.6988 = (1.72, 8.68)。',
          },
          {
            head: 'Step 3：依据是否含 0 作出等价判断',
            body: '该区间不包含 0 → 等价于双侧两独立 t 检验拒绝 H₀（P = 0.0048 < 0.05）。',
          },
        ],
        preset: 'ind_eq',
      },
      trap: '严格等价必须看“差值的 95% CI 是否包含 0”，不能只看两组各自 95% CI 有没有重叠！',
      formulas: [
        {
          label: '配对差值总体均数 μ_d 的 (1−α) CI',
          tex: String.raw`\bar{d} \pm t_{\alpha/2,\,n-1}\cdot \frac{S_d}{\sqrt{n}}`,
          note: '如例 7-1 咖啡前后：0.8 ± 2.201×0.214 = (0.33, 1.27)。',
        },
        {
          label: '两总体均数差 (μ₁−μ₂) 的 (1−α) CI（方差齐）',
          tex: String.raw`(\bar{X}_1 - \bar{X}_2) \pm t_{\alpha/2,\,n_1+n_2-2}\cdot \sqrt{S_c^2\left(\frac{1}{n_1}+\frac{1}{n_2}\right)}`,
          note: '方差不齐时改用 √(S₁²/n₁ + S₂²/n₂) 与 Satterthwaite ν\'。',
        },
      ],
    },
  },

  // ---------- Population Rate CI (Textbook Extension - Know) ----------
  {
    id: 'ci_rate',
    role: 'method',
    theme: 'est',
    level: 'know',
    conditionTag: '定性资料 · 总体率 π（教材拓展）',
    title: '⑥ 总体率 π 的区间估计',
    subtitle: '当 np > 5 且 n(1−p) > 5 时用正态近似法；否则查二项分布百分率置信区间表',
    formulaTex: String.raw`p \pm Z_{\alpha/2} \cdot \sqrt{\frac{p(1 - p)}{n}}`,
    maskKeys: ['np > 5 且 n(1−p) > 5', 'p 须化为小数'],
    parentId: 'ci_hub',
    edgeLabel: '定性：总体率 π',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 定性总体率 π → 正态近似法 / 查二项分布表（了解 · 教材拓展）',
      familyLabel: 'CI · 总体率 π',
      statTitle: '总体率 π 正态近似 (1−α) 置信区间',
      statTex: String.raw`p \pm Z_{\alpha/2} \cdot S_p,\quad S_p = \sqrt{\frac{p(1-p)}{n}}`,
      dfLabel: '免自由度（Z_0.05/2 = 1.96；条件 np>5 且 n(1−p)>5）',
      dfNote: '务必把百分数 p 化成小数代入（如 34.4% → 0.344）；不满足条件改查二项分布表！',
      pvalueTableGuide: '95% 取 Z = 1.96，99% 取 Z = 2.58；小样本或极低/极高率查二项分布精确界值表。',
      pvalueSpssGuide: 'Frequencies 输出样本率 Valid Percent；精确置信区间可用 Nonparametric → Binomial。',
      conclusionReject: '例 6-6：250 名小学生检出 86 例贫血 (34.4%) → 95% CI 为 (28.5%, 40.3%)。',
      conclusionKeep: '2022 考纲第五章未单列总体率 CI，属电子参考教材拓展【了解】层次。',
      preset: 'anemia',
    },
    detail: {
      principle: '大样本且 p 不太极端时二项分布近似正态，代入率标准误 S_p = √[p(1−p)/n]。',
      caliber: '严格对齐 2022 考纲：总体率置信区间未列为第五章必考掌握项，属【了解】（参考教材第 6 章例 6-6 拓展）。',
      workedExample: {
        badge: '参考例 6-6 详解',
        title: '乡镇小学生贫血检出率 95% 置信区间',
        problem: '某区疾控对某乡镇 250 名小学生检测贫血，检出 86 例（p = 34.40%）。求总体贫血检出率的 95% 置信区间。',
        steps: [
          { head: 'Step 1：前提核验', body: 'np = 86 > 5，n(1−p) = 164 > 5，满足正态近似法条件，Z_(0.05/2) = 1.96。' },
          {
            head: 'Step 2：计算率标准误与区间',
            body: 'p = 0.3440；S_p = √[0.344×0.656/250] = 0.0300；CI = 0.3440 ± 1.96 × 0.0300 = (0.2851, 0.4029)。',
          },
          { head: 'Step 3：规范结论', body: '该乡镇小学生贫血检出率总体率 95% CI 为 (28.5%, 40.3%)。' },
        ],
        preset: 'anemia',
      },
      trap: '计算 S_p 时务必把百分数化成小数（0.344）代入，绝不可直接代 34.4！',
      formulas: [
        {
          label: '总体率 π 的正态近似 (1−α) CI',
          tex: String.raw`p \pm Z_{\alpha/2} \cdot \sqrt{\frac{p(1 - p)}{n}}`,
          note: '要求 np > 5 且 n(1−p) > 5；否则查二项分布表。',
        },
      ],
    },
  },

  // ---------- Unified 3-Stage Parameter Estimation Convergence Spine ----------
  {
    id: 'ci_calc',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流第一步 · 计算标准误与界值',
    title: '计算标准误 SE 与临界界值',
    subtitle: '各参数估计路径统一汇流，实时展示当前路径的标准误公式、自由度与界值',
    detail: {
      principle: '参数估计的计算核心永远只有三件套：点估计值、抽样误差标准误 SE、以及与置信度/自由度匹配的界值（t 或 Z）。',
      caliber: '对齐 2022 考纲第五章【掌握】总体均数的区间估计；牢记“样本量扩大 4 倍，标准误与置信区间宽度才缩小一半”。',
      trap: '不要把标准差 S 当成标准误 S/√n 代入置信区间公式！',
    },
  },
  {
    id: 'ci_notes',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流第二步 · 置信区间注意事项',
    title: '置信区间的注意事项（含义 / 精密度 / 与参考值区别）',
    subtitle: '① 频率学派重复抽样含义 ｜ ② 准确度与精密度权衡及缩宽 2 措施 ｜ ③ 与医学参考值范围区别',
    parentId: 'ci_calc',
    edgeLabel: '核验含义、精密度与区别',
    auxBadges: [
      { topicId: 'aux_ci_notes', label: '📌 置信区间注意事项', kind: 'principle' },
      { topicId: 'aux_ref_vs_ci', label: '⚠️ 与参考值范围区别', kind: 'trap' },
      { topicId: '__open_ci_sim__', label: '📏 精密度模拟器', kind: 'power' },
    ],
    detail: {
      principle:
        '正确理解置信度 (1−α)：它评价的是估计方法在重复抽样中的长期覆盖率；在样本量与标准差固定时，准确度（置信度）与精密度（区间宽度）此消彼长，唯有“限定亚群降低变异度”或“适当扩大样本含量 n”才能缩小宽度。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第五章【掌握】“置信区间的注意事项”（PPT 3.7–3.9 全涵盖；注：王梦瑶《04参数估计》PPT 第4页简表曾列为了解，但官方 .doc 考纲明文为【掌握】，选择题与简答题高频必考！）。',
      trap: '绝不能将 95% CI 解释为“包含 95% 的正常个体”或“真值落在此固定区间内的条件概率是 95%”！',
    },
  },
  {
    id: 'ci_interpret',
    role: 'converge',
    theme: 'converge',
    level: 'know',
    conditionTag: '汇流第三步 · Explore 读表与等价关系',
    title: 'SPSS Explore 读表 & CI 与假设检验的关系',
    subtitle: 'SPSS Explore 按精确 t 分布法输出 CI；同 α 下双侧 CI 不含 μ₀ (或 0) ⇔ 双侧检验拒绝 H₀',
    parentId: 'ci_notes',
    edgeLabel: '软件读表与关系互证',
    auxBadges: [
      { topicId: 'aux_spss_tables', label: '💻 SPSS Explore 读表', kind: 'spss' },
      { topicId: 'aux_equiv', label: '🔗 CI 与假设检验关系', kind: 'principle' },
    ],
    detail: {
      principle:
        'SPSS Analyze → Descriptive Statistics → Explore 无论样本量多大均输出基于精确 t(n−1) 分布的 95% Confidence Interval for Mean；同时，区间估计与假设检验在同分布、同 α 下结论 100% 等价互证。',
      caliber: '严格对齐 2022 考纲第五章【了解】“置信区间估计和假设检验的关系”及实验课 Explore 操作解读。',
      trap: '大样本下（如 n=150）手算用 Z=1.96，而 SPSS Explore 用精确 t_(0.05/2, 149)=1.976，末位相差 0.01~0.04 属完全正常！',
    },
  },
];

export const CI_NODE_MAP: Record<string, TreeNodeSpec> = Object.fromEntries(
  CI_NODES.map((n) => [n.id, n])
);

export const CI_TERMINAL_IDS = CI_NODES.filter((n) => n.isTerminalMethod).map((n) => n.id);

export const DEFAULT_CI_EXPANDED: Record<string, boolean> = {
  ci_entry: true,
  ci_sampling: true,
  ci_hub: true,
  ci_mean_branch: false,
};
