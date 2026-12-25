import type { DynamicConvergenceProfile, TreeNodeSpec } from './types';

export const CI_DEFAULT_PROFILE: DynamicConvergenceProfile = {
  pathName: '参数估计通用主干（点击上方任意区间估计方法查看专属公式）',
  familyLabel: '参数估计通用',
  statTitle: '置信区间统一母公式',
  statTex: String.raw`(1-\alpha)\,\text{CI} = \text{点估计 } \hat{\theta} \pm \text{界值} \times \text{标准误 } SE`,
  dfLabel: 't 法 ν = n−1 / n₁+n₂−2；Z 法免自由度',
  dfNote: '选定上方任一 CI 方法节点后，此处立即切换为该方法的标准误公式、临界值常数与查表坐标。',
  pvalueTableGuide: '95% 免查表 Z = 1.96（单侧 1.64）；99% Z = 2.58；t 分布按自由度 ν 查附表 2。',
  pvalueSpssGuide: 'Analyze → Descriptive Statistics → Explore（始终用精确 t 法）直接读 95% CI Lower / Upper。',
  conclusionReject: '按此区间估计方法重复抽样 100 次，平均约有 (1−α)×100 个区间包含未知总体参数真值。',
  conclusionKeep: '样本量固定时准确度 (1−α) 与精密度 (宽度) 此消彼长；想同时提升唯一正解：增大样本量 n！',
};

export const CI_CONVERGE_IDS = ['ci_calc', 'ci_interpret'] as const;

export const CI_NODES: TreeNodeSpec[] = [
  {
    id: 'ci_entry',
    role: 'entry',
    theme: 'navy',
    level: 'master',
    conditionTag: '第一刀 · 定范畴',
    title: '审题辨析：个体描述 vs 总体参数估计',
    subtitle: '先看题目问的是“单人正不正常”还是“总体参数 μ / π 在哪”',
    childrenIds: ['ci_ref_range', 'ci_hub'],
    auxBadges: [
      { topicId: 'aux_ref_vs_ci', label: '⚠️ 防串台对比', kind: 'trap' },
      { topicId: 'aux_ladder', label: '💡 三层阶梯', kind: 'principle' },
    ],
    detail: {
      principle:
        '第一刀先定范畴：分清题目要的是“单个正常人的正常波动（医学参考值范围，统计描述，用 S）”还是“未知总体参数的真值范围（置信区间 CI，统计推断，用标准误 SE）”。',
      caliber:
        '王梦瑶老师 PPT 3.9 用 150 例 7 岁男童同台演示：95% CI 为 (123.0, 124.6) cm（宽 1.6 cm）；95% 参考值范围为 (114.6, 133.0) cm（宽 18.4 cm）。',
      workedExample: {
        badge: '审题辨析示范',
        title: '7 岁男童身高双问对照（PPT 例 5 同源）',
        problem:
          '随机抽取某地 150 名健康 7 岁男童，测得身高均数 X̄ = 123.8 cm，标准差 S = 4.7 cm（近似正态）。请分别区分：① “制定 95% 医学参考值范围”；② “估计总体均数 95% 置信区间”。',
        steps: [
          {
            head: '第①问：判单人身高正不正常 → 统计描述',
            body: '用标准差 S = 4.7：123.8 ± 1.96 × 4.7 = (114.6, 133.0) cm（宽度 18.4 cm）。',
          },
          {
            head: '第②问：估计总体均数 μ 在哪 → 统计推断',
            body: '用标准误 S_X̄ = 4.7/√150 = 0.384：123.8 ± 1.96 × 0.384 = (123.0, 124.6) cm（宽度 1.6 cm）。',
          },
        ],
        preset: 'boy150',
      },
      trap: '把置信区间公式里的 S/√n 漏除以 √n，瞬间算成参考值范围——考场检查区间宽度一眼识破！',
      formulas: [
        {
          label: '95% 双侧医学参考值范围（正态法）',
          tex: String.raw`\bar{X} \pm 1.96 \cdot S`,
          note: '偏态资料改用百分位数法 (P_2.5, P_97.5)。',
        },
        {
          label: '95% 总体均数置信区间（大样本正态近似）',
          tex: String.raw`\bar{X} \pm 1.96 \cdot \frac{S}{\sqrt{n}}`,
          note: 'S/√n 为样本均数标准误，随样本量 n 增大而缩小。',
        },
      ],
    },
  },
  {
    id: 'ci_ref_range',
    role: 'method',
    theme: 'warn',
    level: 'master',
    conditionTag: '统计描述 · 防串台！',
    title: '医学参考值范围（个体 X）',
    subtitle: '判单个个体正不正常；用标准差 S（偏态用百分位数）；n 增大不变窄',
    formulaTex: String.raw`\bar{X} \pm 1.96 S \quad (\text{偏态: } P_{2.5} \sim P_{97.5})`,
    maskKeys: ['用标准差 S', 'n 增大不变窄'],
    parentId: 'ci_entry',
    edgeLabel: '问个体波动范围 (S)',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_ref_vs_ci', label: '⚠️ 四铁柱对比', kind: 'trap' }],
    convergenceProfile: {
      pathName: '审题辨析 → 统计描述 → 医学参考值范围（注意与 CI 严格区分！）',
      familyLabel: '统计描述 · 参考值范围',
      statTitle: '医学参考值范围（用的是标准差 S，不是标准误 SE！）',
      statTex: String.raw`\text{双侧 95\%: }\bar{X} \pm 1.96 S \;\big|\; \text{单侧 95\%: }\bar{X} \pm 1.64 S \;\big|\; \text{偏态: } P_{2.5}\sim P_{97.5}`,
      dfLabel: '无自由度（描述正常个体分布）',
      dfNote: '样本量 n 增大时，S 趋于总体常数 σ，因此参考值范围趋于稳定、绝不会越变越窄！',
      pvalueTableGuide: '正态资料双侧 95% 用 1.96，单侧 95% 用 1.64；明显偏态改用百分位数法。',
      pvalueSpssGuide: 'Analyze → Descriptive Statistics → Frequencies（勾选 Percentiles 2.5 / 97.5 或 5 / 95）。',
      conclusionReject: '规范用途：用于界定“绝大多数（如 95%）正常个体的指标波动范围”，辅助临床筛查异常个体。',
      conclusionKeep: '头号红线：绝不可把参考值范围说成“总体均数 μ 的置信区间”，也不可把 CI 说成“包含 95% 正常个体”！',
      preset: 'boy150',
    },
    detail: {
      principle:
        '医学参考值范围属于统计描述（第 1 层个体分布），用标准差 S 或百分位数刻画健康人群个体测量值的正常波动边界。',
      caliber: '对齐王梦瑶老师 PPT 3.9（2022 考纲【掌握】简答高频）：必须牢记与 CI 的四项对比。',
      workedExample: {
        badge: 'PPT 3.9 原题',
        title: '150 例 7 岁男童 95% 医学参考值范围',
        problem: '某地 150 例 7 岁健康男童身高 X̄ = 123.8 cm，S = 4.7 cm（正态分布）。制定 95% 医学参考值范围。',
        steps: [
          { head: 'Step 1：判分布定方法', body: '资料服从正态分布，且身高过高过低均异常 → 双侧正态分布法。' },
          { head: 'Step 2：代入 S 计算', body: '123.8 ± 1.96 × 4.7 = (114.6, 133.0) cm（宽 18.4 cm）。' },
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
  {
    id: 'ci_hub',
    role: 'category',
    theme: 'est',
    level: 'master',
    conditionTag: '统计推断 · 撒网兜真值',
    title: '参数估计总枢纽（置信区间母公式）',
    subtitle: '定量 μ 与差值【掌握】｜ 定性率 π【了解】；准确度与精密度此消彼长',
    formulaTex: String.raw`(1-\alpha)\,\text{CI} = \text{点估计} \pm \text{界值} \times \text{标准误}`,
    parentId: 'ci_entry',
    edgeLabel: '估计总体参数 (SE)',
    childrenIds: ['ci_mean_branch', 'ci_diff', 'ci_rate'],
    auxBadges: [
      { topicId: 'aux_se_clt', label: '💡 S vs SE & CLT', kind: 'principle' },
      { topicId: 'aux_t_dist', label: '💡 t分布机制', kind: 'principle' },
      { topicId: 'aux_equiv', label: '🔗 CI ⇄ 检验', kind: 'principle' },
    ],
    detail: {
      principle:
        '点估计如扔飞镖，区间估计如撒渔网。95% 置信度修饰的是“估计方法”——重复抽样 100 次平均约 95 个区间兜住固定常数 μ。',
      caliber: '补齐“配对差值 μ_d 与两均数差 μ₁−μ₂ 的 CI”后，与假设检验定量家族实现 1:1 完全对称！',
      workedExample: {
        badge: '概念陷阱精析',
        title: '如何正确解读 (68.7, 75.3) 次/min？',
        problem: '抽 25 名男性算得脉搏 95% CI 为 (68.7, 75.3) 次/min。判断“总体均数 μ 落在该区间内的概率是 95%”对不对？',
        steps: [
          { head: '结论：严格频率学派下表述错误！', body: '真值 μ 是固定常数，算出的具体区间要么包含 μ（概率 1），要么不包含（概率 0）。' },
          {
            head: '规范得分表述',
            body: '按此方法重复抽样 100 次计算 100 个区间，平均约有 95 个包含总体真值 μ，故有 95% 把握认为该区间包含 μ。',
          },
        ],
        preset: 'pulse',
      },
      trap: '样本量固定时将 95% 提高到 99%，准确度↑但区间变宽精密度↓；想同时兼顾唯有扩大 n 或降低个体变异 S。',
      formulas: [
        {
          label: '置信区间统一结构式',
          tex: String.raw`CL = \hat{\theta} - \text{界值}\cdot SE,\quad CU = \hat{\theta} + \text{界值}\cdot SE`,
          note: '点估计 θ̂ 可为 X̄、d̄、X̄₁−X̄₂ 或样本率 p。',
        },
      ],
    },
  },
  {
    id: 'ci_mean_branch',
    role: 'decision',
    theme: 'est',
    level: 'master',
    conditionTag: '定量 · 单样本总体均数 μ',
    title: '总体均数 μ 置信区间分流',
    subtitle: '按 σ 是否已知、样本量 n 与单/双侧需求分三档',
    parentId: 'ci_hub',
    edgeLabel: '定量：总体均数 μ',
    childrenIds: ['ci_mean_t', 'ci_mean_z', 'ci_one_sided'],
    detail: {
      principle: '估计单总体均数 μ 时，核心看两点：总体标准差 σ 是否已知（已知直接用精确 Z）、样本量大小（σ 未知且小样本必用 t 分布）。',
      caliber: '闭卷手算常以 n=50 为分界线；SPSS（Explore）无论样本量多大一律用精确 t 分布法。',
      trap: '只要题目明确给出总体标准差 σ，哪怕 n=10 也直接用 Z 法，切勿错查 t 表！',
    },
  },
  {
    id: 'ci_mean_t',
    role: 'method',
    theme: 'est',
    level: 'master',
    conditionTag: 'σ 未知且 n ≤ 50',
    title: '① 总体均数 CI：t 分布法',
    subtitle: '最常用 · 闭卷必考；ν = n − 1；SPSS Explore 默认方法',
    formulaTex: String.raw`\bar{X} \pm t_{\alpha/2,\,\nu} \cdot \frac{S}{\sqrt{n}},\quad \nu = n - 1`,
    maskKeys: ['t_(α/2, ν)', 'ν = n − 1'],
    parentId: 'ci_mean_branch',
    edgeLabel: 'σ未知且 n≤50',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → σ未知且 n≤50 → t 分布法',
      familyLabel: 'CI · 均数 t 分布法',
      statTitle: '小样本总体均数 (1−α) 置信区间',
      statTex: String.raw`\bar{X} \pm t_{\alpha/2,\,\nu} \cdot \frac{S}{\sqrt{n}},\quad S_{\bar{X}} = \frac{S}{\sqrt{n}}`,
      dfLabel: 'ν = n − 1',
      dfNote: '如脉搏 n=25 → ν=24，查附表 2 得 t_(0.05/2,24) = 2.064，95% CI = (68.7, 75.3)。',
      pvalueTableGuide: '附表 2 行找 ν = n−1（切勿找 n！），列找双侧 α = 0.05 (95% CI) 或 0.01 (99% CI)。',
      pvalueSpssGuide: 'Explore 输出表 Descriptives → 95% Confidence Interval for Mean (Lower / Upper Bound)。',
      conclusionReject: '频率学派规范表述：按此方法重复抽样 100 次，平均约 95 个区间包含总体均数 μ。',
      conclusionKeep: '等价互证：若该双侧 95% CI 不包含 μ₀ ⇔ 同 α 双侧单样本 t 检验拒绝 H₀！',
      preset: 'pulse',
    },
    detail: {
      principle: 'σ 未知且小样本时，(X̄ − μ)/(S/√n) 严格服从 t(n−1) 分布。',
      caliber: 'SPSS（Explore）无论样本量多大一律采用本精确 t 分布法。',
      workedExample: {
        badge: 'PPT 3.2 原题详解',
        title: '成年男性脉搏总体均数的 95% 置信区间',
        problem:
          '某地随机抽查成年男性 n = 25 人，平均脉搏 X̄ = 72 次/min，标准差 S = 8 次/min（近似正态）。试估计该地成年男性脉搏总体均数的 95% 置信区间。',
        steps: [
          {
            head: 'Step 1：选定方法与查表',
            body: 'σ 未知且 n = 25 ≤ 50 → 采用 t 分布法。ν = n − 1 = 24，查附表 2（行 24、双侧列 0.05）得 t_(0.05/2, 24) = 2.064。',
          },
          {
            head: 'Step 2：计算标准误与上下限',
            body: 'S_X̄ = 8/√25 = 1.6 次/min；CL = 72 − 2.064 × 1.6 = 68.7；CU = 72 + 2.064 × 1.6 = 75.3。',
          },
          { head: 'Step 3：规范作答结论', body: '推断该地成年男性脉搏总体均数的 95% 置信区间为 (68.7, 75.3) 次/min。' },
        ],
        preset: 'pulse',
      },
      trap: '查 t 表行找 ν = n − 1 = 24（勿找 25），列找双侧 0.05。',
      formulas: [
        {
          label: '小样本双侧 (1−α) CI（t 分布法）',
          tex: String.raw`\left(\bar{X} - t_{\alpha/2,\,\nu}\frac{S}{\sqrt{n}},\; \bar{X} + t_{\alpha/2,\,\nu}\frac{S}{\sqrt{n}}\right)`,
          note: '自由度 ν = n − 1；S/√n 为样本均数标准误。',
        },
      ],
    },
  },
  {
    id: 'ci_mean_z',
    role: 'method',
    theme: 'est',
    level: 'familiar',
    conditionTag: 'σ 已知 或 n > 50',
    title: '② 总体均数 CI：正态 / 正态近似法',
    subtitle: '95% 取 1.96，99% 取 2.58；本校 PPT 例 5 (n=150) 用 Z 近似',
    formulaTex: String.raw`\bar{X} \pm Z_{\alpha/2} \cdot \frac{\sigma \text{ (或 } S\text{)}}{\sqrt{n}}`,
    maskKeys: ['95% 取 1.96', '99% 取 2.58'],
    parentId: 'ci_mean_branch',
    edgeLabel: 'σ已知 或 n>50',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → σ已知 或 n>50 → 正态 / 正态近似法',
      familyLabel: 'CI · 均数正态(近似)法',
      statTitle: '正态分布 / 大样本正态近似 CI',
      statTex: String.raw`\sigma\text{已知: }\bar{X} \pm Z_{\alpha/2}\frac{\sigma}{\sqrt{n}} \;\Big|\; n>50:\;\bar{X} \pm Z_{\alpha/2}\frac{S}{\sqrt{n}}`,
      dfLabel: '免自由度（Z_0.05/2 = 1.96，Z_0.01/2 = 2.58）',
      dfNote: '本校口径：PPT 例 5 (n=150) 手算用 Z=1.96 得 (123.0, 124.6)；SPSS 用精确 t(149)=1.976 仅差约 0.01。',
      pvalueTableGuide: '免查表：95% CI 记 1.96，99% CI 记 2.58。',
      pvalueSpssGuide: 'SPSS Explore 默认仍按精确 t(n−1) 计算，因此手算 Z 近似与 SPSS 存在极微小末位差异属完全正常。',
      conclusionReject: '大样本依托中心极限定理，即使原资料轻度偏态，样本均数抽样分布仍近似正态。',
      conclusionKeep: '提醒：若题干明确给出总体标准差 σ，无论样本多大一律用精确 Z 法！',
      preset: 'boy150',
    },
    detail: {
      principle: 'σ 已知走精确 Z；σ 未知但 n > 50 时凭中心极限定理与 t→Z 逼近手算采用正态近似。',
      caliber: '对齐 2022 考纲【熟悉】与 PPT 3.3 例 5。章节映射：考纲/李晓松第 4 版第 5 章 ⇄ 第 8 版电子参考教材第 6 章（例 6-3 红细胞）。',
      workedExample: {
        badge: 'PPT 3.3 例 5 详解',
        title: '150 例 7 岁男童身高总体均数 95% CI',
        problem:
          '随机抽取某地 150 例 7 岁男童，平均身高 X̄ = 123.8 cm，标准差 S = 4.7 cm。求该地区 7 岁男童身高总体均数的 95% 置信区间。',
        steps: [
          { head: 'Step 1：选定方法与界值', body: 'σ 未知但 n = 150 > 50 属大样本 → 采用正态近似法，Z_(0.05/2) = 1.96。' },
          {
            head: 'Step 2：代入计算',
            body: 'S_X̄ = 4.7/√150 = 0.3838 cm；CL = 123.8 − 1.96×0.3838 = 123.0；CU = 123.8 + 1.96×0.3838 = 124.6。',
          },
          {
            head: 'Step 3：规范作答结论',
            body: '该地 7 岁男童身高总体均数的 95% 置信区间为 (123.0, 124.6) cm（SPSS 精确 t_(0.025,149)=1.976，得 123.04~124.56 cm）。',
          },
        ],
        preset: 'boy150',
      },
      trap: '只要题目明确给出总体标准差 σ，哪怕 n=10 也用 Z 法，切勿错查 t 表！',
      formulas: [
        {
          label: 'σ 已知（正态分布法）',
          tex: String.raw`\bar{X} \pm Z_{\alpha/2}\cdot \frac{\sigma}{\sqrt{n}}`,
          note: '95% 时 Z=1.96，99% 时 Z=2.58。',
        },
        {
          label: 'σ 未知且大样本 n > 50（正态近似法）',
          tex: String.raw`\bar{X} \pm Z_{\alpha/2}\cdot \frac{S}{\sqrt{n}}`,
          note: '闭卷手算常用；SPSS 仍默认精确 t 法。',
        },
      ],
    },
  },
  {
    id: 'ci_one_sided',
    role: 'method',
    theme: 'est',
    level: 'familiar',
    conditionTag: '仅关心下限或上限',
    title: '③ 单侧置信区间（临床底线/顶线）',
    subtitle: '95% 取单侧 Z_0.05 = 1.64 或单侧 t_(0.05,ν)（绝非 1.96！）',
    formulaTex: String.raw`\begin{gathered} (\bar{X} - t_{\alpha,\nu} S_{\bar{X}},\, +\infty) \\ (-\infty,\, \bar{X} + t_{\alpha,\nu} S_{\bar{X}}) \end{gathered}`,
    maskKeys: ['单侧 Z_0.05 = 1.64', '绝非 1.96'],
    parentId: 'ci_mean_branch',
    edgeLabel: '单侧下限 / 上限',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 总体均数 μ → 单侧置信区间',
      familyLabel: 'CI · 单侧置信限',
      statTitle: '单侧 (1−α) 置信下限 / 上限',
      statTex: String.raw`\text{下限: }\bar{X} - t_{\alpha,\nu}S_{\bar{X}} \quad\big|\quad \text{上限: }\bar{X} + t_{\alpha,\nu}S_{\bar{X}}`,
      dfLabel: 't 法 ν = n − 1（大样本免查表 Z_0.05 = 1.64 / 1.645）',
      dfNote: '把全部 α 放在一侧，直接与同方向单侧假设检验 100% 等价互证！',
      pvalueTableGuide: '查单侧列 α = 0.05（绝不可错用双侧 1.96！）。',
      pvalueSpssGuide: '降压新药例题：CL = 12.7 − 1.645×0.56 = 11.78 > 10 → 同步等价于单侧检验拒绝 H₀！',
      conclusionReject: '下限 CL > μ₀ ⇔ 右侧单侧检验拒绝 H₀（证明疗效至少优于标准值）。',
      conclusionKeep: '上限 CU < μ₀ ⇔ 左侧单侧检验拒绝 H₀（证明毒物残留低于限值）。',
      preset: 'bp_drug',
    },
    detail: {
      principle: '只关注单边底线或顶线时把全部 α 放在一侧，直接与单侧假设检验等价互证。',
      caliber: '对齐第 8 版电子参考教材第 6 章单侧置信限补充，常与单侧假设检验联合出题。',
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
          { head: 'Step 2：计算下限 CL', body: 'S_X̄ = 5.6/√100 = 0.56；CL = 12.7 − 1.645 × 0.56 = 11.78 mmHg。' },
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
  {
    id: 'ci_diff',
    role: 'method',
    theme: 'est',
    level: 'master',
    conditionTag: '定量 · 配对 μ_d / 两独立 μ₁−μ₂',
    title: '④ 差值 CI（配对与两独立）',
    subtitle: '与配对 t / 两独立 t 1:1 完全对称；95% CI 不含 0 ⇔ 双侧 t 拒绝 H₀',
    formulaTex: String.raw`\begin{gathered} \bar{d} \pm t_{\alpha/2,\,n-1} S_{\bar{d}} \\ (\bar{X}_1-\bar{X}_2) \pm t_{\alpha/2,\,\nu} S_{\bar{X}_1-\bar{X}_2} \end{gathered}`,
    maskKeys: ['不含 0 ⇔ P < 0.05', '看差值 CI 而非各自重叠'],
    parentId: 'ci_hub',
    edgeLabel: '定量：差值 μ_d / μ₁−μ₂',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_equiv', label: '🔗 含0等价桥', kind: 'principle' }],
    convergenceProfile: {
      pathName: '参数估计 → 差值 CI → 配对 μ_d / 两均数差 (μ₁−μ₂)',
      familyLabel: 'CI · 差值区间估计',
      statTitle: '配对差值 / 两独立均数差 (1−α) CI',
      statTex: String.raw`\text{配对: }\bar{d}\pm t_{\alpha/2,n-1}\frac{S_d}{\sqrt{n}} \;\Big|\; \text{两独立齐: }(\bar{X}_1-\bar{X}_2)\pm t_{\alpha/2,n_1+n_2-2}\sqrt{S_c^2\left(\frac{1}{n_1}+\frac{1}{n_2}\right)}`,
      dfLabel: '配对 ν = n−1 ｜ 两独立方差齐 ν = n₁+n₂−2（不齐用 ν\'）',
      dfNote: '严格等价必须看“差值的 95% CI 是否包含 0”，不能看两组各自 95% CI 是否重叠！',
      pvalueTableGuide: '与对应配对 t / 两独立 t 查完全相同的附表 2 界值。',
      pvalueSpssGuide: 'Paired / Independent Samples Test 输出表右侧直接给出 Mean Difference 的 95% CI Lower / Upper。',
      conclusionReject: '95% CI 不包含 0 ⇔ 对应双侧 t 检验 P < 0.05（差异有统计学意义），并同时给出效应量大小！',
      conclusionKeep: '95% CI 包含 0 ⇔ 对应双侧 t 检验 P > 0.05（尚不能认为差值异于 0）。',
      preset: 'ind_eq',
    },
    detail: {
      principle:
        '补齐这一环后，参数估计与定量 t 检验家族实现 1:1 完全对称！比“两总体均数是否相等”，本质就是在问“总体差值 (μ₁−μ₂) 的 95% CI 有没有兜住 0”。',
      caliber:
        '对齐 2022 考纲“CI 与假设检验的关系”，SPSS 独立/配对 T 检验输出表直接附带 Mean Difference 的 95% CI（Lower / Upper）。',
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
            head: 'Step 3：含 0 秒判结论',
            body: '该区间不包含 0 → 等价于双侧两独立 t 检验拒绝 H₀（P = 0.0048 < 0.05）！',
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
  {
    id: 'ci_rate',
    role: 'method',
    theme: 'est',
    level: 'know',
    conditionTag: '定性 · 总体率 π（了解）',
    title: '⑤ 总体率 π 置信区间（正态近似 vs 查表）',
    subtitle: '前提：np > 5 且 n(1−p) > 5；否则查二项分布精确界值表',
    formulaTex: String.raw`p \pm Z_{\alpha/2} \cdot \sqrt{\frac{p(1 - p)}{n}}`,
    maskKeys: ['np > 5 且 n(1−p) > 5', 'p 须化为小数'],
    parentId: 'ci_hub',
    edgeLabel: '定性：总体率 π',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '参数估计 → 定性总体率 π → 正态近似法 / 查二项分布表',
      familyLabel: 'CI · 总体率 π',
      statTitle: '总体率 π 正态近似 (1−α) 置信区间',
      statTex: String.raw`p \pm Z_{\alpha/2} \cdot S_p,\quad S_p = \sqrt{\frac{p(1-p)}{n}}`,
      dfLabel: '免自由度（Z_0.05/2 = 1.96；条件 np>5 且 n(1−p)>5）',
      dfNote: '务必把百分数 p 化成小数代入（如 34.4% → 0.344）；不满足条件改查二项分布表！',
      pvalueTableGuide: '95% 取 Z = 1.96，99% 取 Z = 2.58；小样本或极低/极高率查二项分布精确界值表。',
      pvalueSpssGuide: 'Frequencies 输出样本率 Valid Percent；精确置信区间可用 Nonparametric → Binomial。',
      conclusionReject: '例 6-6：250 名小学生检出 86 例贫血 (34.4%) → 95% CI 为 (28.5%, 40.3%)。',
      conclusionKeep: '2022 考纲将总体率置信区间定位为【了解】层次。',
      preset: 'anemia',
    },
    detail: {
      principle: '大样本且 p 不太极端时二项分布近似正态，代入率标准误 S_p = √[p(1−p)/n]。',
      caliber: '严格对齐 2022 考纲：总体率置信区间属于【了解】层次。例号对应第 8 版电子参考教材第 6 章例 6-6。',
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

  // ---------- CI Bottom Convergence ----------
  {
    id: 'ci_calc',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流 Step A · 算 SE 与界值',
    title: '计算标准误 SE 与临界界值',
    subtitle: '所有区间估计叶子统一汇流，实时预览当前选中 CI 路径的专属公式与界值',
    detail: {
      principle: '参数估计的计算核心永远只有三件套：点估计值、抽样误差标准误 SE、以及与置信度/自由度匹配的界值（t 或 Z）。',
      caliber: '记住“样本量扩大 4 倍，标准误与置信区间宽度才缩小为原来的 1/2”。',
      trap: '不要把标准差 S 当成标准误 S/√n 代入置信区间公式！',
    },
  },
  {
    id: 'ci_interpret',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流 Step B · 规范解读与互证',
    title: '规范置信区间解读 & 精密度控制',
    subtitle: '重复抽样频率学派解释 + 准确度/精密度权衡 + 与假设检验等价互证',
    parentId: 'ci_calc',
    edgeLabel: '形成区间与专业解读',
    auxBadges: [
      { topicId: 'aux_equiv', label: '🔗 CI ⇄ 检验', kind: 'principle' },
      { topicId: 'aux_spss_tables', label: '💻 Explore读表', kind: 'spss' },
    ],
    detail: {
      principle:
        '正确理解置信度 (1−α)：它评价的是估计方法在重复抽样中的长期覆盖率，而非某个固定区间内包含真值的条件概率；同时掌握准确度与精密度在固定 n 下此消彼长的规律。',
      caliber: '与右侧假设检验形成互证：单样本 CI 不含 μ₀、差值 CI 不含 0 均可直接等价于同 α 假设检验拒绝 H₀。',
      trap: '绝不能将 95% CI 解释为“包含 95% 的正常个体”！',
    },
  },
];

export const CI_NODE_MAP: Record<string, TreeNodeSpec> = Object.fromEntries(
  CI_NODES.map((n) => [n.id, n])
);

export const CI_TERMINAL_IDS = CI_NODES.filter((n) => n.isTerminalMethod).map((n) => n.id);

export const DEFAULT_CI_EXPANDED: Record<string, boolean> = {
  ci_entry: true,
  ci_hub: true,
  ci_mean_branch: true,
};
