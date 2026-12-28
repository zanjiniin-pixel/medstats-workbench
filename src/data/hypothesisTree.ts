import type { DynamicConvergenceProfile, TreeNodeSpec } from './types';

export const HT_DEFAULT_PROFILE: DynamicConvergenceProfile = {
  pathName: '假设检验通用主干（点击上方任意方法叶子即可切换专属公式与判据）',
  familyLabel: '假设检验全量',
  statTitle: '检验统计量构造：定量 t / Z 统计量 或 定性 χ² 统计量',
  statTex: String.raw`t = \frac{\bar{X} - \mu_0}{S_{\bar{X}}} \quad \text{或} \quad \chi^2 = \sum \frac{(A - T)^2}{T}`,
  dfLabel: 'n−1 / n₁+n₂−2 / ν\' / 1 / (R−1)(C−1)',
  dfNote: '选定左侧定量或右侧定性方法叶子后，此处即时锁定对应统计量公式与自由度 ν。',
  pvalueTableGuide: '定量资料查 t 界值表（按 ν 与单/双侧 α）或标准正态 Z 界值（1.96 / 1.64）；定性 χ² 分布仅查右尾单侧界值。',
  pvalueSpssGuide: '先核前提栏（Levene 检验 Sig. / Expected < 5 脚注）→ 锁定对应行 → 读取双侧 Sig.（单侧先核方向再 ÷ 2；.000 须写作 P < 0.001）。',
  conclusionReject: 'P ≤ α：按 α 检验水准拒绝 H₀，接受 H₁，差异有统计学意义（结合专业背景评价有无实际意义）。',
  conclusionKeep: 'P > α：按 α 检验水准不拒绝 H₀（严禁写作“接受 H₀”），差异无统计学意义。',
};

export const HT_CONVERGE_IDS = ['ht_stat', 'ht_pvalue', 'ht_conclusion'] as const;

export const HYPOTHESIS_NODES: TreeNodeSpec[] = [
  // ---------- Top Entry & Gate ----------
  {
    id: 'ht_entry',
    role: 'entry',
    theme: 'navy',
    level: 'master',
    conditionTag: '第一步 · 建立假设与水准',
    title: '假设检验入口（基本步骤）',
    subtitle: '基于小概率反证法：用总体参数建立 H₀、H₁，预先确定检验水准 α（常取 0.05）与单/双侧',
    formulaTex: String.raw`H_0:\; \mu = \mu_0 \text{ (或 } \pi_1 = \pi_2\text{)},\quad \alpha = 0.05`,
    maskKeys: ['必写总体参数 μ / π', '默认双侧 α = 0.05'],
    childrenIds: ['ht_var_type'],
    callout: {
      text: '若研究目的为“估计总体均数/率的置信区间”而非比较差异 → 切换顶部「参数估计 · 菱形树」',
      topicId: '__switch_ci__',
    },
    auxBadges: [
      { topicId: 'aux_ladder', label: '💡 抽样分布三层阶梯', kind: 'principle' },
      { topicId: 'aux_one_two_tail', label: '⚠️ 单侧与双侧检验', kind: 'trap' },
    ],
    detail: {
      principle:
        '假设检验是基于小概率事件原理的一种反证法，用于推断样本统计量与总体参数、或两（多）样本统计量之间的差异是由抽样误差引起，还是由总体本质不同所致。标准步骤：① 建立检验假设（须针对未知总体参数 μ、π 等），预先确定检验水准 α 与单/双侧；② 选择检验方法并计算检验统计量；③ 确定 P 值，作出统计推断与专业结论。',
      caliber: '严格对齐 2022 考纲第五章：【掌握】假设检验的步骤；【熟悉】假设检验的基本思想；【了解】单侧检验和双侧检验。',
      workedExample: {
        badge: '规范假设书写示范',
        title: '正确 vs 错误的 H₀ / H₁ 写法对比',
        problem: '检验某山区男童身高均数与正常男童有无差别、两疗法有效率有无差别。',
        steps: [
          {
            head: '✓ 正确（永远写总体参数）',
            body: '均数：H₀: μ = μ₀；H₁: μ ≠ μ₀ ｜ 两率：H₀: π₁ = π₂；H₁: π₁ ≠ π₂。',
          },
          {
            head: '✗ 扣分写法（写成样本统计量）',
            body: '写成 X̄₁ = X̄₂ 或 p₁ = p₂ 直接扣分！样本值肉眼就能比等不等，检验的是未知总体。',
          },
        ],
      },
      trap: '把 H₀ 写成样本统计量直接扣分；严禁看数据后“双改单”（增大Ⅰ型错误 α）。',
      formulas: [
        {
          label: '单/两样本定量检验假设',
          tex: String.raw`H_0:\,\mu = \mu_0 \;\text{(或 }\mu_1 = \mu_2\text{)} \;\big|\; H_1:\,\mu \ne \mu_0`,
          note: '检验统计量永远在 H₀ 成立的前提下构造。',
        },
        {
          label: '定性四格表与配对检验假设',
          tex: String.raw`H_0:\,\pi_1 = \pi_2 \;\big|\; \text{McNemar: } H_0:\,B = C`,
          note: 'R×C 列表 H₁ 必须写作“各组总体率/构成比不全相等”。',
        },
      ],
    },
  },
  {
    id: 'ht_var_type',
    role: 'gate',
    theme: 'navy',
    level: 'master',
    conditionTag: '方法选择核心 · 资料类型',
    title: '判断结局变量类型',
    subtitle: '定量资料（比较总体均数 μ）→ t / Z 检验 ｜ 定性资料（比较总体率 π 或构成比）→ χ² 检验',
    parentId: 'ht_entry',
    edgeLabel: '按结局变量分类',
    childrenIds: ['ht_quant', 'ht_qual'],
    auxBadges: [
      { topicId: 'aux_se_clt', label: '💡 标准差与标准误', kind: 'principle' },
      { topicId: 'aux_design_skew', label: '📐 设计类型与应用条件', kind: 'design' },
      { topicId: 'aux_alpha_confound', label: '🚫 α膨胀与相对数可比性', kind: 'trap' },
    ],
    detail: {
      principle:
        '选取假设检验方法时，首先应依据研究设计类型与结局变量（数据类型）进行分类：定量资料（计量资料，以均数和标准差描述）的总体均数比较选用 t / Z 检验；定性资料（计数/分类资料，以频数、率或构成比描述）的总体率或构成比比较选用 χ² 检验。',
      caliber:
        '对齐 2022 考纲：定量资料关注正态性、方差齐性与独立/配对；定性资料关注可比性混杂、独立/配对与理论频数 T。',
      workedExample: {
        badge: '资料类型快速辨析',
        title: '定量均数 vs 定性率快速识别',
        problem:
          '① 山区 6 岁男童平均身高与正常值有无差别；② 12 人喝咖啡前后心肌血流量差值；③ 两种疗法有效率是否不同。',
        steps: [
          {
            head: '①② 定量资料 → 左支 t / Z 家族',
            body: '结局指标为连续测量数值（身高 cm、血流量 ml/(min·g)），题干给出 X̄ ± S 或 d̄ ± S_d。',
          },
          {
            head: '③ 定性资料 → 右支 χ² 家族',
            body: '结局指标为分类计数（有效/无效人数、基因型构成频数），比较总体率 π 或构成比。',
          },
        ],
      },
      trap: '看清题干给的是标准差 S 还是标准误 S_X̄；定性表先看是不是同一批标本测两次（配对）！',
      formulas: [
        {
          label: '样本均数标准误 vs 样本率标准误',
          tex: String.raw`S_{\bar{X}} = \frac{S}{\sqrt{n}} \qquad\big|\qquad S_p = \sqrt{\frac{p(1-p)}{n}}`,
          note: '定量资料与定性资料衡量抽样误差的两个基本标准误。',
        },
      ],
    },
  },

  // ---------- Left Main Branch: Quantitative ----------
  {
    id: 'ht_quant',
    role: 'category',
    theme: 'quant',
    level: 'master',
    conditionTag: '定量资料 · 比较总体均数 μ',
    title: '定量资料均数检验（t / Z 检验）',
    subtitle: '应用条件：独立性、正态性（两独立还须方差齐性）；按研究设计分为三类',
    formulaTex: String.raw`t = \frac{\text{样本均数(差)} - \text{总体假设值}}{\text{相应均数(差)的标准误}}`,
    parentId: 'ht_var_type',
    edgeLabel: '定量资料：比较均数 μ',
    childrenIds: ['ht_one_sample', 'ht_paired_t', 'ht_ind_t'],
    callout: {
      text: '≥3 组定量均数比较 → 不可多次两两 t 检验（防Ⅰ型错误 α 膨胀）→ 方差分析 ANOVA [考纲外衔接]',
      topicId: 'aux_alpha_confound',
    },
    auxBadges: [
      { topicId: 'aux_t_dist', label: '💡 t 分布特征与查表', kind: 'principle' },
      { topicId: 'aux_design_skew', label: '📐 应用条件与偏态处理', kind: 'design' },
    ],
    detail: {
      principle:
        '定量资料总体均数比较主要包括单样本 t / Z 检验、配对样本均数 t 检验与两独立样本均数 t / t\' 检验。其检验统计量均构造为“样本均数（或均数差）与原假设总体参数之差，除以相应均数（差）的标准误”，区别在于研究设计与分母标准误的计算方法。',
      caliber:
        '严格对齐 2022 考纲第六章：【掌握】常见三种类型 t 检验的分析与计算过程；【熟悉】t 检验的应用条件、完全随机设计和配对设计的区别；【了解】正态性检验、方差齐性检验、t\' 检验。',
      workedExample: {
        badge: '三种设计对照辨析',
        title: '同一指标“心肌血流量”三种设计的方法选择（对照教材第 7 章）',
        problem:
          '① 测 12 人运动心肌血流量与已知正常值 1.5 比较；② 测 12 人饮咖啡前后（例 7-1）；③ 17 人随机分正常组与低氧组比较（例 7-3）。',
        steps: [
          { head: '① 单样本 t 检验', body: '1 组样本 vs 已知总体均数 μ₀，ν = 12 − 1 = 11。' },
          { head: '② 配对样本均数 t 检验（例 7-1）', body: '同一批 12 人自身前后配对，差值 d 与 μ_d = 0 比较，ν = 12 − 1 = 11。' },
          { head: '③ 两独立样本 t / t\' 检验（例 7-3）', body: '17 名志愿者完全随机分独立两组，先作方差齐性检验再选 t (ν=15) 或 t\'。' },
        ],
      },
      trap: '应用 t 检验前须核验独立性、正态性及（两独立时）方差齐性；多个独立样本均数比较严禁多次做两两 t 检验，应采用方差分析 ANOVA（考纲外衔接）。',
      formulas: [
        {
          label: '三类 t 检验统计量总览',
          tex: String.raw`\text{单样本: }\frac{\bar{X}-\mu_0}{S_{\bar{X}}} \;\big|\; \text{配对: }\frac{\bar{d}-\mu_d}{S_{\bar{d}}} \;\big|\; \text{两独立: }\frac{\bar{X}_1-\bar{X}_2}{S_{\bar{X}_1-\bar{X}_2}}`,
          note: '展开下方子节点查看每类检验的完整公式、自由度与原题。',
        },
      ],
    },
  },
  {
    id: 'ht_one_sample',
    role: 'method',
    theme: 'quant',
    level: 'master',
    conditionTag: '单样本 vs 已知总体均数 μ₀',
    title: '单样本 t 检验（σ 已知用 Z 检验）',
    subtitle: '应用条件：样本来自正态总体（或大样本）；σ 未知用 t (ν=n−1)，σ 已知用 Z',
    formulaTex: String.raw`t = \frac{\bar{X} - \mu_0}{S_{\bar{X}}} = \frac{\bar{X} - \mu_0}{S / \sqrt{n}},\quad \nu = n - 1`,
    maskKeys: ['ν = n − 1', 'σ 已知用 Z 检验'],
    parentId: 'ht_quant',
    edgeLabel: '1 组样本 vs 已知 μ₀',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_one_two_tail', label: '⚠️ 单侧与双侧检验', kind: 'trap' }],
    convergenceProfile: {
      pathName: '定量 → 单样本 vs 已知 μ₀ → 单样本 t / Z 检验',
      familyLabel: '定量 · 单样本',
      statTitle: '单样本 t 统计量（σ 已知改用 Z 检验）',
      statTex: String.raw`t = \frac{\bar{X} - \mu_0}{S_{\bar{X}}} \quad\Big(\sigma\text{已知: } Z = \frac{\bar{X}-\mu_0}{\sigma_{\bar{X}}}\Big)`,
      dfLabel: 'ν = n − 1（Z 检验免自由度）',
      dfNote: '课程 PPT 口径：σ 未知时无论样本量大小（如例 5-4 n=200、例 5-5 n=60），均按 t 检验并标明 ν = n−1，与 SPSS 一致。',
      pvalueTableGuide: '查 t 界值表：行找 ν = n−1，列按双侧/单侧找 α；σ 已知直接比 Z_(0.05/2) = 1.96（双侧）或 Z_0.05 = 1.64（单侧）。',
      pvalueSpssGuide: 'One-Sample Test：核对 Test Value = μ₀ → 读 t、df、Sig.(2-tailed)；单侧先核正负方向再 ÷ 2。',
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，样本所代表总体均数与已知标准 μ₀ 差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为该总体均数与已知标准 μ₀ 不同。',
      preset: 'mountain',
    },
    detail: {
      principle:
        '用于推断样本所代表的未知总体均数 μ 与已知总体均数 μ₀ 有无差别。应用条件为样本来自正态总体（样本含量较大时依中心极限定理近似适用）；总体标准差 σ 已知时用 Z 检验，σ 未知时无论样本量大小，严格抽样分布均为 t(n−1)。',
      caliber:
        '严格对齐 2022 考纲第六章【掌握】单样本 t 检验（版本映射：大纲/李晓松第 4 版第 6 章 ⇄ 第 8 版电子参考教材第 7 章）。王梦瑶老师 PPT 做 CI (n=150) 用 Z=1.96，做假设检验例 5-4 (n=200)、例 5-5 (n=60) 均用 t 检验并标 ν=n−1，与 SPSS 吻合。',
      workedExample: {
        badge: 'PPT 例 5-4 满分步骤',
        title: '山区 6 岁男童身高 vs 正常男童标准',
        problem:
          '随机调查某山区 200 名 6 岁男童，平均身高 X̄ = 116.3 cm，S = 4.7 cm。已知我国正常 6 岁男童身高均数 μ₀ = 118.8 cm，问山区 6 岁男童身高与正常值有无差别？（α = 0.05）',
        steps: [
          { head: 'Step 1：建立检验假设，确定检验水准', body: 'H₀: μ = 118.8 cm；H₁: μ ≠ 118.8 cm；α = 0.05（双侧）。' },
          {
            head: 'Step 2：计算检验统计量 t 与自由度 ν',
            body: 'S_X̄ = 4.7 / √200 = 0.3323；t = (116.3 − 118.8) / 0.3323 = −7.522，ν = 200 − 1 = 199。',
          },
          {
            head: 'Step 3：确定 P 值，作出统计推断',
            body: '查 t 界值表得双侧 t_(0.05/2, 199) = 1.972；|t| = 7.522 > 1.972，P < 0.001。在 α = 0.05 水准上拒绝 H₀，接受 H₁，认为该山区 6 岁男童身高与正常 6 岁男童身高差异有统计学意义（且低于正常值）。',
          },
        ],
        preset: 'mountain',
      },
      trap: '别因 n=200 就漏写自由度 ν=199，写 t 检验带 ν=199 既合 PPT 又严谨。',
      formulas: [
        {
          label: '单样本 t 检验（σ 未知 · 书本式 7-1 & 本校 PPT 主用）',
          tex: String.raw`t = \frac{\bar{X} - \mu_0}{S_{\bar{X}}} = \frac{\bar{X} - \mu_0}{S / \sqrt{n}},\quad \nu = n - 1`,
          note: '前提：原资料正态，或大样本下依托中心极限定理稳健。',
        },
        {
          label: '单样本 Z 检验（σ 已知或大样本近似）',
          tex: String.raw`Z = \frac{\bar{X} - \mu_0}{\sigma_{\bar{X}}} = \frac{\bar{X} - \mu_0}{\sigma / \sqrt{n}}`,
          note: 'α=0.05 双侧界值 Z_(0.05/2)=1.96，单侧 Z_0.05=1.64。',
        },
      ],
    },
  },
  {
    id: 'ht_paired_t',
    role: 'method',
    theme: 'quant',
    level: 'master',
    conditionTag: '配对设计 · 比较差值均数 μ_d',
    title: '配对样本均数 t 检验',
    subtitle: '适用于同源配对设计；应用条件：差值 d 服从正态分布，ν = n − 1（n 为对子数）',
    formulaTex: String.raw`t = \frac{\bar{d} - \mu_d}{S_{\bar{d}}} = \frac{\bar{d}}{S_d / \sqrt{n}},\quad \nu = n - 1`,
    maskKeys: ['差值 d 服从正态分布', 'ν = n − 1（对子数）'],
    parentId: 'ht_quant',
    edgeLabel: '两组配对设计',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_design_skew', label: '📐 配对与完全随机区别', kind: 'design' }],
    convergenceProfile: {
      pathName: '定量 → 配对设计 → 配对样本均数 t 检验',
      familyLabel: '定量 · 配对 t 检验',
      statTitle: '配对样本 t 统计量（H₀: μ_d = 0）',
      statTex: String.raw`t = \frac{\bar{d} - \mu_d}{S_{\bar{d}}} = \frac{\bar{d}}{S_d / \sqrt{n}},\quad S_{\bar{d}} = \frac{S_d}{\sqrt{n}}`,
      dfLabel: 'ν = n − 1（n 为配对对子数，绝非 2n−2）',
      dfNote: '应用条件要求每对观测值之差 d 服从正态分布，而非原始前后值分别正态。',
      pvalueTableGuide: '查 t 界值表：行找 ν = n−1（对数减 1），列找双侧/单侧 α；如例 7-1 (n=12, ν=11) 界值 2.201。',
      pvalueSpssGuide: 'Paired Samples Test：直接读末三列 t、df (n−1)、Sig.(2-tailed) 与差值 95% CI（不含 0 ⇔ 拒绝）。',
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，配对处理前后/两法总体均数差值与 0 差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为配对两组总体均数存在差异。',
      preset: 'coffee',
    },
    detail: {
      principle:
        '适用于同源配对设计（如自身前后对照、同一标本分两部分作不同处理、同窝同性别体重相近实验动物配对等）。先计算每对观测值之差 d，消除个体本底变异的影响，将其转化为差值总体均数 μ_d 与 0 比较的单样本 t 检验。',
      caliber:
        '严格对齐 2022 考纲第六章【掌握】配对设计 t 检验（含异体/自身/前后配对；【熟悉】完全随机设计与配对设计的区别）。SPSS 路径：Compare Means → Paired-Samples T Test。',
      workedExample: {
        badge: '参考教材例 7-1 原题',
        title: '饮用咖啡前后运动者心肌血流量对比',
        problem:
          '观察 12 名健康运动者饮用咖啡前后运动时的心肌血流量变化 [ml/(min·g)]，计算差值 d（饮用前 − 饮用后）得：n = 12 对，d̄ = 0.8，S_d = 0.741。问饮用咖啡前后心肌血流量有无差异？（α = 0.05）',
        steps: [
          { head: 'Step 1：建立检验假设，确定检验水准', body: 'H₀: μ_d = 0（前后总体均数差为 0）；H₁: μ_d ≠ 0；α = 0.05（双侧）。' },
          {
            head: 'Step 2：计算差值标准误与 t 值',
            body: 'S_d̄ = S_d / √n = 0.741 / √12 = 0.2139；t = d̄ / S_d̄ = 0.8 / 0.2139 = 3.740（中间取 0.214 手算为 3.738），ν = n − 1 = 12 − 1 = 11。',
          },
          {
            head: 'Step 3：查 t 界值表并下结论',
            body: '查 t 界值表（行 ν=11，双侧列 0.05）得 t_(0.05/2, 11) = 2.201。本例 t = 3.740 > 2.201，P < 0.05（精确 P = 0.0033），拒绝 H₀，接受 H₁，可以认为饮用咖啡前后运动者心肌血流量存在差异（有统计学意义）。',
          },
        ],
        preset: 'coffee',
      },
      trap: '自由度是“对数 n − 1”（绝非 2n−2）；正态前提针对“差值 d”而非原始 X！',
      formulas: [
        {
          label: '差值 d 均数与标准差',
          tex: String.raw`\bar{d} = \frac{\sum d_i}{n},\quad S_d = \sqrt{\frac{\sum (d_i - \bar{d})^2}{n - 1}}`,
          note: 'd_i = X_(前,i) − X_(后,i)，符号方向前后统一即可。',
        },
        {
          label: '配对 t 检验统计量与差值标准误（书本式 7-2）',
          tex: String.raw`S_{\bar{d}} = \frac{S_d}{\sqrt{n}},\quad t = \frac{\bar{d} - \mu_d}{S_{\bar{d}}} = \frac{\bar{d}}{S_{\bar{d}}},\quad \nu = n - 1`,
          note: 'H₀: μ_d = 0；n 为配对的对子数，不是测量总次数 2n！',
        },
        {
          label: '配对差值总体均数 μ_d 的 95% CI',
          tex: String.raw`\bar{d} \pm t_{0.05/2,\,n-1} \cdot S_{\bar{d}}`,
          note: '例 7-1：(0.329, 1.271)，不含 0 与 t 检验完全一致。',
        },
      ],
    },
  },
  {
    id: 'ht_ind_t',
    role: 'decision',
    theme: 'quant',
    level: 'master',
    conditionTag: '完全随机设计 · 先验方差齐性(了解)',
    title: '两独立样本 t 检验（先验方差齐性）',
    subtitle: '应用条件：两样本相互独立且各自来自正态总体；先作方差齐性检验（手算 F 检验 / SPSS Levene）',
    formulaTex: String.raw`F = \frac{S_1^2}{S_2^2}\;(S_1^2 > S_2^2) \quad\text{或}\quad \text{Levene Sig.}`,
    maskKeys: ['先作方差齐性检验', 'Levene Sig.'],
    parentId: 'ht_quant',
    edgeLabel: '两组独立（完全随机）',
    childrenIds: ['ht_ind_eq', 'ht_ind_welch'],
    auxBadges: [{ topicId: 'aux_spss_tables', label: '💻 SPSS 独立T两行表', kind: 'spss' }],
    detail: {
      principle:
        '完全随机设计两组独立均数比较，满足独立性与正态性后，必须先做方差齐性检验：方差齐走合并方差 t 检验（动用全部自由度 n₁+n₂−2）；方差不齐绝不可强行合并，改走近似 t\' 检验！',
      caliber:
        '严格对齐 2022 考纲第六章：完全随机设计 t 检验为【掌握】，方差齐性检验与 t\' 检验本身列为【了解】。注意口径：教材预检验保守常取 α = 0.10（防Ⅱ型错误 β 漏检不齐），SPSS 实操常按 Levene Sig. > 0.05 vs ≤ 0.05 判读第 1 行或第 2 行。',
      workedExample: {
        badge: '方差齐性预检分流',
        title: '两道经典题对比：F=1.138 vs F=5.402',
        problem: '比较例 A（S₁=4.8, S₂=4.5, n₁=n₂=15）与例 B（S₁=4.2023, S₂=1.808, n₁=12, n₂=13）的选法分流。',
        steps: [
          { head: '例 A：F = 4.8²/4.5² = 1.138 (P=0.813)', body: '方差齐 → 走普通合并方差 t 检验（SPSS 第 1 行），ν = 28。' },
          { head: '例 B：F = 4.2023²/1.808² = 5.402 (P=0.0071)', body: '方差不齐 → 走近似 t\' 检验（SPSS 第 2 行），Satterthwaite ν\' = 14.69。' },
        ],
        preset: 'mice_uneq',
      },
      trap: '严禁把 Levene 检验的 F / Sig. 错当成两组均数比较的 t / P 值！',
      formulas: [
        {
          label: '方差齐性预检（书本式 7-6：经典 F 检验）',
          tex: String.raw`F = \frac{S_1^2}{S_2^2}\;(S_1^2 > S_2^2),\quad \nu_1 = n_1 - 1,\; \nu_2 = n_2 - 1`,
          note: 'S₁² 为较大样本方差、S₂² 为较小样本方差；SPSS 改看 Independent Samples Test 左侧 Levene\'s Test Sig.。',
        },
      ],
    },
  },
  {
    id: 'ht_ind_eq',
    role: 'method',
    theme: 'quant',
    level: 'master',
    conditionTag: '两总体方差齐 (Levene Sig. > 0.05)',
    title: '两独立样本 t 检验（方差齐）',
    subtitle: '采用自由度加权合并方差 S_c²，自由度 ν = n₁ + n₂ − 2',
    formulaTex: String.raw`t = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{S_c^2\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}},\quad \nu = n_1 + n_2 - 2`,
    maskKeys: ['合并方差 S_c²', 'ν = n₁ + n₂ − 2'],
    parentId: 'ht_ind_t',
    edgeLabel: '方差齐',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '定量 → 两独立样本 → 方差齐 → 两独立样本 t 检验',
      familyLabel: '定量 · 两独立（方差齐）',
      statTitle: '两独立样本 t 统计量（合并方差 S_c²）',
      statTex: String.raw`t = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{S_c^2\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}},\quad S_c^2 = \frac{(n_1-1)S_1^2 + (n_2-1)S_2^2}{n_1+n_2-2}`,
      dfLabel: 'ν = n₁ + n₂ − 2',
      dfNote: '仅当 n₁ = n₂ 时 S_c² 才等于 (S₁²+S₂²)/2；题干给 S 时切记先平方！',
      pvalueTableGuide: '查 t 界值表：行找 ν = n₁+n₂−2，列按单/双侧找 α；如 n₁=n₂=15 (ν=28) 双侧 0.05 界值 2.048。',
      pvalueSpssGuide: 'Independent Samples Test：确认 Levene Sig. > 0.05 → 锁定第 1 行 (Equal variances assumed) 读 t、df、Sig.(2-tailed)。',
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，两组总体均数差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两组总体均数不同。',
      preset: 'ind_eq',
    },
    detail: {
      principle:
        '两总体方差相等时合并离均差平方和求 S_c²，动用全部 n₁+n₂−2 个自由度提升估计精度。参考教材第 7 章【例 7-3】（17 名志愿者随机分正常组与低氧组测心肌血流量）即属本设计。',
      caliber:
        '对齐 2022 考纲第六章【掌握】“完全随机设计 t 检验”。注意区分：方差齐性检验本身属【了解】，但 SPSS 读表第一步必看 Levene Sig.；教材预检保守常取 α=0.10。',
      workedExample: {
        badge: '模拟考场大题（完整步骤）',
        title: '完全随机分组两组指标均数比较（方差齐）',
        problem:
          '将 30 例患者完全随机分为实验组（n₁=15）和对照组（n₂=15），测得某血清指标均数与标准差分别为：实验组 X̄₁ = 42.6，S₁ = 4.8；对照组 X̄₂ = 37.4，S₂ = 4.5（均服从正态分布）。问两组总体均数有无差别？（α = 0.05；注：非教材例7-3原数，作标准代入演练）',
        steps: [
          { head: 'Step 1：建立检验假设，确定检验水准', body: 'H₀: μ₁ = μ₂（两总体均数相等）；H₁: μ₁ ≠ μ₂；α = 0.05（双侧）。' },
          {
            head: 'Step 2：方差齐性预检（先查前提！）',
            body: 'F = S₁² / S₂² = 4.8² / 4.5² = 23.04 / 20.25 = 1.138（ν₁=14, ν₂=14），双侧 P = 0.813 > 0.10（亦 > 0.05），判为方差齐，可选合并方差 t 检验。',
          },
          {
            head: 'Step 3：算合并方差 S_c² 与差值标准误',
            body: 'S_c² = [(15−1)×4.8² + (15−1)×4.5²] / (15+15−2) = (322.56 + 283.50) / 28 = 21.645；S_(X̄₁−X̄₂) = √[21.645 × (1/15 + 1/15)] = √2.886 = 1.6988。',
          },
          {
            head: 'Step 4：算 t 值、查附表并下结论',
            body: 't = (42.6 − 37.4) / 1.6988 = 3.061，ν = 15 + 15 − 2 = 28。查 t 界值表得 t_(0.05/2, 28) = 2.048；t = 3.061 > 2.048，P = 0.0048 < 0.05。在 α = 0.05 水准上拒绝 H₀，接受 H₁，两组总体均数差异有统计学意义。',
          },
        ],
        preset: 'ind_eq',
      },
      trap: '题目常给标准差 S，代入 S_c² 记得平方成方差 S²；n₁ ≠ n₂ 时绝不可简单取 (S₁²+S₂²)/2！',
      formulas: [
        {
          label: '① 合并方差 S_c²（自由度加权平均）',
          tex: String.raw`S_c^2 = \frac{(n_1 - 1)S_1^2 + (n_2 - 1)S_2^2}{n_1 + n_2 - 2}`,
          note: '仅当 n₁ = n₂ 时才恰好等于 (S₁²+S₂²)/2。',
        },
        {
          label: '② 两样本均数差的标准误',
          tex: String.raw`S_{\bar{X}_1 - \bar{X}_2} = \sqrt{S_c^2\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}`,
          note: '用于衡量两独立样本均数之差的抽样误差。',
        },
        {
          label: '③ 两独立样本 t 检验统计量',
          tex: String.raw`t = \frac{\bar{X}_1 - \bar{X}_2}{S_{\bar{X}_1 - \bar{X}_2}},\quad \nu = n_1 + n_2 - 2`,
          note: '两均数差 95% CI 为 (X̄₁−X̄₂) ± t·S_(X̄₁−X̄₂)。',
        },
      ],
    },
  },
  {
    id: 'ht_ind_welch',
    role: 'method',
    theme: 'quant',
    level: 'know',
    conditionTag: '两总体方差不齐 (Levene Sig. ≤ 0.05)',
    title: "近似 t' 检验（方差不齐）",
    subtitle: "不合并方差：手算 Cochran & Cox 校正界值 t'_(α/2) ｜ SPSS 第 2 行 Satterthwaite 校正 ν'",
    formulaTex: String.raw`t' = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{\frac{S_1^2}{n_1} + \frac{S_2^2}{n_2}}}`,
    maskKeys: ["Cochran & Cox t'_(α/2)", "SPSS 第 2 行 ν'"],
    parentId: 'ht_ind_t',
    edgeLabel: '方差不齐',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_spss_tables', label: '💻 SPSS 第2行红框', kind: 'spss' }],
    convergenceProfile: {
      pathName: "定量 → 两组独立 → 方差不齐 → 近似 t' 检验",
      familyLabel: "定量 · 方差不齐 t'",
      statTitle: "近似 t' 统计量（不合并方差）",
      statTex: String.raw`t' = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{\frac{S_1^2}{n_1} + \frac{S_2^2}{n_2}}},\quad \nu' = \frac{(S_1^2/n_1 + S_2^2/n_2)^2}{\frac{(S_1^2/n_1)^2}{n_1-1} + \frac{(S_2^2/n_2)^2}{n_2-1}}`,
      dfLabel: "Satterthwaite 校正 ν'（带小数）或 Cochran & Cox 校正界值 t'_(α/2)",
      dfNote: '两总体方差悬殊时不可强行合并，缩小自由度或加权界值防假阳性。',
      pvalueTableGuide: "手算用 Cochran & Cox 加权界值 t'_(α/2) = [S_X̄₁²·t_(α/2,ν₁) + S_X̄₂²·t_(α/2,ν₂)] / (S_X̄₁² + S_X̄₂²) 与 |t'| 比较。",
      pvalueSpssGuide: 'Independent Samples Test：Levene Sig. ≤ 0.05 → 划掉第 1 行，锁定第 2 行 (Equal variances not assumed)，注意 df 带小数！',
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，两组总体均数差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两组总体均数不同。',
      preset: 'mice_uneq',
    },
    detail: {
      principle:
        "两总体方差悬殊时不可强行合并，各自保留 S₁²/n₁ + S₂²/n₂，并用 Satterthwaite 缩小自由度 ν'（SPSS 默认）或用 Cochran & Cox 校正临界值 t'_(α/2)（闭卷手算）。",
      caliber:
        '【考纲定位】2022 考纲第六章将“正态性检验、方差齐性检验、t\' 检验”列为【了解】；但期末 SPSS 10 分读表必考“Levene Sig. ≤ 0.05 读第 2 行”！',
      workedExample: {
        badge: '方差不齐实战步骤',
        title: '两组小白鼠增重对比（手算 t\' vs SPSS 第 2 行）',
        problem:
          '高蛋白组（n₁=12）X̄₁=45.75, S₁=4.2023；低蛋白组（n₂=13）X̄₂=36.538, S₂=1.808。问两组增重总体均数有无差异？（α=0.05）',
        steps: [
          {
            head: 'Step 1：建立假设 & 判方差齐性',
            body: 'H₀: μ₁=μ₂；H₁: μ₁≠μ₂；F = 4.2023²/1.808² = 5.402（ν₁=11, ν₂=12），双侧 P = 0.0071 ≤ 0.05 → 方差不齐！',
          },
          {
            head: 'Step 2：计算 t\' 统计量',
            body: 'S_X̄₁² = 1.4716，S_X̄₂² = 0.2515；t\' = (45.75 − 36.538) / √(1.4716 + 0.2515) = 9.212 / 1.3127 = 7.018。',
          },
          {
            head: 'Step 3：两套界值双轨对照',
            body: "手算 Cochran & Cox：t'_(0.05/2) = (1.4716×2.201 + 0.2515×2.179)/1.7231 = 2.198；SPSS Satterthwaite 校正：ν' = 14.69（带小数），P < 0.001 → 拒绝 H₀！",
          },
        ],
        preset: 'mice_uneq',
      },
      trap: '牢记“先看 Levene Sig.，再定读第 1 行还是第 2 行”两步法！',
      formulas: [
        {
          label: '近似 t\' 检验统计量（书本式 7-7，不合并方差）',
          tex: String.raw`t' = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{\frac{S_1^2}{n_1} + \frac{S_2^2}{n_2}}}`,
          note: '两样本各自的均数标准误平方直接相加开方。',
        },
        {
          label: '手算 Cochran & Cox 校正界值（书本式 7-9）',
          tex: String.raw`t'_{\alpha/2} = \frac{S_{\bar{X}_1}^2 t_{\alpha/2,\,\nu_1} + S_{\bar{X}_2}^2 t_{\alpha/2,\,\nu_2}}{S_{\bar{X}_1}^2 + S_{\bar{X}_2}^2}`,
          note: '其中 ν₁ = n₁ − 1，ν₂ = n₂ − 1，S_X̄₁² = S₁²/n₁，S_X̄₂² = S₂²/n₂。',
        },
        {
          label: 'SPSS 默认 Satterthwaite 校正自由度 ν\'',
          tex: String.raw`\nu' = \frac{(S_1^2/n_1 + S_2^2/n_2)^2}{\frac{(S_1^2/n_1)^2}{n_1-1} + \frac{(S_2^2/n_2)^2}{n_2-1}}`,
          note: 'SPSS 第 2 行 df 通常带小数，一眼可认出是 Welch/Satterthwaite 校正！',
        },
      ],
    },
  },

  // ---------- Right Main Branch: Qualitative (Chi-Square) ----------
  {
    id: 'ht_qual',
    role: 'category',
    theme: 'qual',
    level: 'familiar',
    conditionTag: '定性资料 · 比较总体率 π 或构成比',
    title: '定性资料 χ² 检验',
    subtitle: '度量实际频数 A 与理论频数 T 的偏离程度；右偏态仅查右尾，ν = 1 时 χ² = Z²',
    formulaTex: String.raw`\chi^2 = \sum \frac{(A - T)^2}{T},\quad T_{RC} = \frac{n_R \cdot n_C}{n}`,
    parentId: 'ht_var_type',
    edgeLabel: '定性资料：比率 / 构成比',
    childrenIds: ['ht_chi_2x2', 'ht_mcnemar', 'ht_chi_rc'],
    auxBadges: [
      { topicId: 'aux_chi2_z2', label: '💡 χ² 分布与 χ²=Z²', kind: 'principle' },
      { topicId: 'aux_ch8_traps', label: '⚠️ R×C 与配对注意事项', kind: 'trap' },
      { topicId: 'aux_alpha_confound', label: '🚫 相对数可比性混杂', kind: 'trap' },
    ],
    detail: {
      principle:
        'χ² 检验用于比较两个或多个总体率（或构成比）有无差别、两分类变量是否独立等。在 H₀ 成立的前提下计算各格理论频数 T_RC = (n_R · n_C)/n，以实际频数 A 与理论频数 T 的偏离总和构造 χ² 统计量；因 (A−T)² ≥ 0，检验拒绝域恒在右尾。当 ν = 1 时，未校正独立四格表 χ² 检验等价于两样本率 Z 检验（χ² = Z²）。',
      caliber:
        '严格对齐 2022 官方教学大纲（.doc）第八章：【熟悉】χ² 检验的基本思想（χ² 分布图形和特征；注：王梦瑶《卡方检验》PPT 第3页标为掌握）；【掌握】四格表与配对四格表 χ² 检验；【熟悉】R×C 列联表 χ² 检验；【了解】Fisher 确切概率法。章节映射：大纲/李晓松第 4 版第 8 章 ⇄ 第 8 版电子参考教材第 9 章。',
      workedExample: {
        badge: 'χ² 界值与 Z 界值对应关系',
        title: '为何 ν = 1 时 χ² 界值为 3.84 与 6.63？',
        problem: '两样本率 Z 检验算得 Z = 2.15（双侧 α=0.05），如果改用未校正独立四格表 χ² 检验，χ² 值是多少？',
        steps: [
          { head: '按 χ² = Z² 直接换算', body: 'ν = 1 时 χ² 与标准正态 Z 精确满足 χ² = Z² → 2.15² = 4.623。' },
          { head: '界值同步平方验证', body: '1.96² = 3.8416 (χ²_(0.05,1) = 3.84)；2.58² = 6.6564 (χ²_(0.01,1) ≈ 6.63)！' },
        ],
        preset: 'chi_std',
      },
      trap: '严禁把 χ² 当对称分布去查双侧 0.025！遇到单向有序等级资料比疗效改用秩和检验！',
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
  {
    id: 'ht_chi_2x2',
    role: 'decision',
    theme: 'qual',
    level: 'master',
    conditionTag: '完全随机两样本率比较 (2×2)',
    title: '独立四格表资料 χ² 检验',
    subtitle: '按总例数 n 与最小理论频数 T_min = n_R·n_C/n 分三档选用公式（不可看实际频数 A）',
    formulaTex: String.raw`T_{\min} = \min\left(\frac{n_R \cdot n_C}{n}\right)`,
    maskKeys: ['看 n 与最小理论频数 T', '不可看实际频数 A'],
    parentId: 'ht_qual',
    edgeLabel: '两组独立设计',
    childrenIds: ['ht_chi_pearson', 'ht_chi_yates', 'ht_chi_fisher'],
    auxBadges: [{ topicId: 'aux_spss_tables', label: '💻 SPSS 卡方脚注定行', kind: 'spss' }],
    detail: {
      principle:
        '离散频数分布用连续 χ² 分布近似时，若样本量过小或理论频数偏小会使近似偏差增大（高估 χ² 值）。因此严格按总例数 n 与最小理论频数 T_min 选择方法：① n ≥ 40 且所有 T ≥ 5 → 直接法（若所得 P ≈ α，改用 Fisher 确切概率法）；② n ≥ 40 且 1 ≤ T < 5 → 连续性校正法（或 Fisher 确切概率法）；③ n < 40 或存在 T < 1 → Fisher 确切概率法。',
      caliber: '2022 考纲【掌握】头号必考条件！SPSS Crosstabs 脚注直接报 minimum expected count。',
      workedExample: {
        badge: '四格表三档判定示例',
        title: '同样是四格表，为什么三道题走了三条路？',
        problem: '① n=120, T_min=22.0；② n=42, b=1, T_min=4.67；③ n=17, T_min=3.29。',
        steps: [
          { head: '① n≥40 且 T_min≥5 → Pearson 普通法', body: '满足大样本连续近似条件，直接用基本/专用公式。' },
          { head: '② n≥40 且 1≤T_min<5 → Yates 校正法', body: '尽管实测 b=1，但理论频数 T_min=4.67 ∈ [1, 5) 且 n≥40，必须 Yates 校正！' },
          { head: '③ n<40 → Fisher 确切概率法', body: '总例数 n=17 < 40，直接走离散超几何分布，不服从 χ² 曲线！' },
        ],
        preset: 'chi_yates',
      },
      trap: '绝不可看实测频数 A（如某格 a=1）就直接套 Fisher！必须算理论频数 T = (行合计×列合计)/n！',
      formulas: [
        {
          label: '理论频数公式',
          tex: String.raw`T_{RC} = \frac{n_R \cdot n_C}{n}`,
          note: '只需算出最小行合计 × 最小列合计 / n 即可秒得 T_min！',
        },
      ],
    },
  },
  {
    id: 'ht_chi_pearson',
    role: 'method',
    theme: 'qual',
    level: 'master',
    conditionTag: 'n ≥ 40 且所有 T ≥ 5',
    title: '四格表 χ² 检验直接法（基本/专用公式）',
    subtitle: '若 P ≈ α 改用 Fisher 确切概率法；ν = 1，右尾界值 3.84 (0.05) / 6.63 (0.01)',
    formulaTex: String.raw`\chi^2 = \frac{(ad - bc)^2 n}{(a+b)(c+d)(a+c)(b+d)},\quad \nu = 1`,
    maskKeys: ['n ≥ 40 且所有 T ≥ 5', 'ν = 1, 界值 3.84'],
    parentId: 'ht_chi_2x2',
    edgeLabel: 'n≥40 且 T≥5',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '定性 → 独立四格表 → n≥40 且 T≥5 → 四格表直接法',
      familyLabel: '定性 · 四格表直接法',
      statTitle: '独立四格表专用公式（与基本公式 Σ(A−T)²/T 等价）',
      statTex: String.raw`\chi^2 = \frac{(ad - bc)^2 n}{(a+b)(c+d)(a+c)(b+d)}`,
      dfLabel: 'ν = (2−1)(2−1) = 1',
      dfNote: '大样本且所有理论频数 T ≥ 5，未校正 Pearson χ² = 两样本率 Z²。',
      pvalueTableGuide: 'χ² 附表仅查右尾单侧：ν=1 时 χ²_(0.05,1) = 3.84，χ²_(0.01,1) = 6.63。',
      pvalueSpssGuide: 'Crosstabs 脚注 0 cells have expected count less than 5 且 N≥40 → 红框读第 1 行 Pearson Chi-Square。',
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，两组总体率差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两组总体率不同。',
      preset: 'chi_std',
    },
    detail: {
      principle: '当 n ≥ 40 且 4 个格子的理论频数全部 ≥ 5 时，离散四格表抽样分布能被连续 χ²(1) 分布良好近似，直接套用基本公式或专用公式。',
      caliber: '对齐 2022 考纲【掌握】独立四格表第一档条件，SPSS 读 Pearson Chi-Square 行。',
      workedExample: {
        badge: '独立四格表标准演练',
        title: '两组疗法有效率对比（n=120, T_min=22）',
        problem: '组 1 有效 46、无效 14（共 60）；组 2 有效 30、无效 30（共 60），n=120。问两疗法有效率有无差别？（α=0.05）',
        steps: [
          { head: 'Step 1：建假设与核验 T_min', body: 'H₀: π₁ = π₂；H₁: π₁ ≠ π₂；α = 0.05。T_min = 60×44/120 = 22.0 ≥ 5 且 n=120 ≥ 40 → 选 Pearson 普通法。' },
          { head: 'Step 2：代入专用公式计算', body: 'χ² = 120 × (46×30 − 14×30)² / (60×60×76×44) = 9.187，ν = 1。' },
          { head: 'Step 3：查右尾界值下结论', body: 'χ² = 9.187 > 6.63 (χ²_(0.01,1))，P = 0.0024 < 0.01 → 拒绝 H₀，两组总体有效率差异有统计学意义。' },
        ],
        preset: 'chi_std',
      },
      trap: '记住分子是 n(ad−bc)²，不要漏乘总例数 n！',
      formulas: [
        {
          label: '独立四格表基本公式（书本式 9-1 & PPT P58）',
          tex: String.raw`\chi^2 = \sum \frac{(A - T)^2}{T},\quad \nu = 1`,
          note: 'A 为实际频数，T 为理论频数。',
        },
        {
          label: '独立四格表 Pearson 专用公式（书本式 9-3 & PPT P58）',
          tex: String.raw`\chi^2 = \frac{(ad - bc)^2 n}{(a+b)(c+d)(a+c)(b+d)},\quad \nu = 1`,
          note: '与基本公式 Σ(A−T)²/T 代数恒等。',
        },
      ],
    },
  },
  {
    id: 'ht_chi_yates',
    role: 'method',
    theme: 'qual',
    level: 'master',
    conditionTag: 'n ≥ 40 且 1 ≤ T_min < 5',
    title: '四格表 χ² 检验校正法（连续性校正）',
    subtitle: '专用式分子 |ad−bc| 减 n/2（亦可直接用 Fisher 确切概率法）；SPSS 读 Continuity Correction',
    formulaTex: String.raw`\chi_c^2 = \frac{(|ad - bc| - n/2)^2 n}{(a+b)(c+d)(a+c)(b+d)},\quad \nu = 1`,
    maskKeys: ['n ≥ 40 且 1 ≤ T_min < 5', '分子减 n/2'],
    parentId: 'ht_chi_2x2',
    edgeLabel: 'n≥40 且 1≤T<5',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '定性 → 独立四格表 → n≥40 且 1≤T_min<5 → 连续性校正法',
      familyLabel: '定性 · 四格表校正法',
      statTitle: '四格表连续性校正公式（分子 |ad−bc| 减 n/2）',
      statTex: String.raw`\chi_c^2 = \frac{(|ad - bc| - n/2)^2 n}{(a+b)(c+d)(a+c)(b+d)}`,
      dfLabel: 'ν = 1',
      dfNote: '未校正 χ² 会高估统计量导致假阳性；连续性校正可与 Fisher 精确概率更贴合。',
      pvalueTableGuide: '仍查右尾 χ² 附表 ν=1：界值 3.84 (α=0.05) / 6.63 (α=0.01)。',
      pvalueSpssGuide: 'Crosstabs 脚注 1 ≤ minimum expected count < 5 且 N≥40 → 红框读第 2 行 Continuity Correction！',
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，两组总体率差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两组总体率不同。',
      preset: 'chi_yates',
    },
    detail: {
      principle:
        '离散频数用连续 χ² 曲线近似在 1 ≤ T_min < 5 时容易偏高（假阳性增加），Yates 连续性校正在分子减去 n/2（对应通式 |A−T|−0.5）以修正近似偏差。',
      caliber: '对齐 2022 考纲【掌握】四格表第二档必考条件；SPSS 输出中标注为 Continuity Correction。',
      workedExample: {
        badge: 'Yates 校正满分步骤',
        title: '独立四格表 n=42, 最小 T=4.67 三档判法演练',
        problem:
          '两疗法疗效观察：组 1 有效 13 例、无效 1 例（共 14）；组 2 有效 15 例、无效 13 例（共 28），合计 n = 42。问两疗法有效率有无差异？（α = 0.05）',
        steps: [
          {
            head: 'Step 1：建立假设 & 算最小理论频数 T',
            body: 'H₀: π₁ = π₂；H₁: π₁ ≠ π₂；α = 0.05。最小理论频数 T₁₂ = (14 × 14) / 42 = 4.67（1 ≤ 4.67 < 5，且 n=42 ≥ 40）。',
          },
          {
            head: 'Step 2：选用 Yates 连续性校正公式',
            body: 'ad − bc = 13×13 − 1×15 = 154；|ad−bc| − n/2 = 154 − 21 = 133；χ²_c = 42 × 133² / (14×28×28×14) = 4.835，ν = 1。',
          },
          {
            head: 'Step 3：查右尾界值下结论',
            body: 'χ²_(0.05, 1) = 3.84；4.835 > 3.84，P = 0.0279 < 0.05，拒绝 H₀，两组总体有效率差异有统计学意义。（未校正为 6.482，偏高！）',
          },
        ],
        preset: 'chi_yates',
      },
      trap: '实测格 b=1 极具迷惑性，但判条件看的是理论频数 T_min = 4.67 ∈ [1, 5)！',
      formulas: [
        {
          label: '连续性校正基本公式（书本式 9-4 & PPT P58）',
          tex: String.raw`\chi_c^2 = \sum \frac{(|A - T| - 0.5)^2}{T},\quad \nu = 1`,
          note: '各格实测与理论频数之差绝对值均减 0.5。',
        },
        {
          label: '四格表连续性校正专用公式（书本式 9-5 & PPT P58）',
          tex: String.raw`\chi_c^2 = \frac{(|ad - bc| - n/2)^2 n}{(a+b)(c+d)(a+c)(b+d)},\quad \nu = 1`,
          note: '与校正基本公式 Σ(|A − T| − 0.5)² / T 代数恒等。',
        },
      ],
    },
  },
  {
    id: 'ht_chi_fisher',
    role: 'method',
    theme: 'qual',
    level: 'know',
    conditionTag: 'n < 40 或存在 T < 1',
    title: '四格表 Fisher 确切概率法',
    subtitle: '固定行、列边缘合计，按超几何分布直接计算确切概率 P（无 χ² 值与自由度）',
    formulaTex: String.raw`P_i = \frac{(a+b)!\,(c+d)!\,(a+c)!\,(b+d)!}{a!\,b!\,c!\,d!\,n!}`,
    maskKeys: ['n < 40 或 T < 1', '超几何精确概率'],
    parentId: 'ht_chi_2x2',
    edgeLabel: 'n<40 或 T<1',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '定性 → 两组独立四格表 → n<40 或 T<1 → Fisher 确切概率法',
      familyLabel: '定性 · Fisher 超几何',
      statTitle: '超几何离散分布直接求和（无 χ² 统计量与自由度）',
      statTex: String.raw`P_i = \frac{(a+b)!\,(c+d)!\,(a+c)!\,(b+d)!}{a!\,b!\,c!\,d!\,n!},\quad P = \sum_{P_i \le P_0} P_i`,
      dfLabel: '无自由度（离散精确概率法）',
      dfNote: '固定四格表边缘合计，穷举所有可能四格表，累加概率 ≤ 当前观测表概率 P₀ 之总和。',
      pvalueTableGuide: '直接输出精确双侧 P 值，与 α 比较（不查 χ² 界值表！）。',
      pvalueSpssGuide: "Crosstabs 脚注 N<40 或 minimum expected count < 1 → 红框直接读 Fisher's Exact Test 的 Exact Sig. (2-sided)！",
      conclusionReject: 'P ≤ α：拒绝 H₀，接受 H₁，两组总体率差异有统计学意义。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两组总体率不同。',
      preset: 'chi_fisher',
    },
    detail: {
      principle:
        '样本量过小（n < 40）或存在 T < 1 时，χ² 分布近似失效。Fisher 确切概率法固定行、列边缘合计，按超几何分布直接算出所有不比当前观测表更常见组合的精确概率之和。',
      caliber: '严格对齐 2022 考纲第八章：【了解】四格表的 Fisher 确切概率法（触发条件 n<40 或 T<1 与 SPSS Crosstabs→Exact 读行规范）。',
      workedExample: {
        badge: '超小样本四格表',
        title: 'n = 17 两疗法疗效比较（Fisher 精确法）',
        problem: '甲组有效 1、无效 7（共 8）；乙组有效 6、无效 3（共 9），总 n = 17 < 40。问两疗法有效率有无差异？（α = 0.05）',
        steps: [
          { head: 'Step 1：条件判定', body: 'n = 17 < 40（且最小理论频数 T₁₁ = 8×7/17 = 3.29）→ 必须采用 Fisher 确切概率法！' },
          { head: 'Step 2：超几何概率累加', body: '当前表观测概率 P(a=1) = 0.0346；更极端左尾表 P(a=0) = 0.0019、右尾极端表 P(a=6) = 0.0130 与 P(a=7) = 0.0004，累加得双侧精确 P = 0.0498。' },
          { head: 'Step 3：结论判定', body: '精确双侧 P = 0.0498 ≤ 0.05 → 拒绝 H₀，两组有效率差异有统计学意义（可在验证器中观察离散超几何柱状图！）。' },
        ],
        preset: 'chi_fisher',
      },
      trap: 'Fisher 法没有 χ² 统计量也没有自由度 ν，SPSS 表中 Value 与 df 两格均为空，直接读 Exact Sig. (2-sided)！',
      formulas: [
        {
          label: 'Fisher 确切概率法单表概率公式（书本式 9-6 & PPT P58）',
          tex: String.raw`P_i = \frac{(a+b)!\,(c+d)!\,(a+c)!\,(b+d)!}{a!\,b!\,c!\,d!\,n!}`,
          note: '固定边缘合计穷举所有可能四格表，累加所有 P_i ≤ P₀（当前观测表概率）即得双侧确切 P 值。',
        },
      ],
    },
  },
  {
    id: 'ht_mcnemar',
    role: 'decision',
    theme: 'qual',
    level: 'master',
    conditionTag: '定性配对设计（同批标本两法比较）',
    title: '配对四格表 χ² 检验（McNemar 检验）',
    subtitle: '仅比较不一致格 b 与 c（按 b+c 分档，不看总例数 n）；检验总体阳性率差异而非一致度',
    formulaTex: String.raw`H_0:\; B = C \quad (\text{按 } b + c \text{ 分档})`,
    maskKeys: ['按不一致格 b+c 分档', '检差异性非一致度'],
    parentId: 'ht_qual',
    edgeLabel: '两组配对设计',
    childrenIds: ['ht_mc_std', 'ht_mc_corr'],
    auxBadges: [{ topicId: 'aux_ch8_traps', label: '⚠️ McNemar 与 Kappa 区别', kind: 'trap' }],
    detail: {
      principle:
        '同一批标本用甲、乙两法同时检测，两法均阳性 (a) 与均阴性 (d) 对比较两法阳性率高低无贡献，仅对比不一致格 b 与 c 偏离 1:1 的程度。',
      caliber:
        '对齐 2022 考纲【掌握】配对卡方适用场景与手算分档：阈值看的是 b + c 是否 ≥ 40（绝非总例数 n！）。',
      workedExample: {
        badge: 'b=c 经典排雷',
        title: '为何 b=15, c=15 算得 P=1.000 绝不能说“两法一致”？',
        problem: '100 份标本甲乙两法测得 a=35, b=15, c=15, d=35。',
        steps: [
          { head: 'McNemar 只检“两法阳性率有无差别”', body: '甲法 50% vs 乙法 50%，b−c=0 → χ²=0, P=1.000（率持平）。' },
          { head: '一致度必须看 Kappa', body: '有 30% 标本结论相反，Kappa 仅 0.40，远非完全一致！' },
        ],
        preset: 'chi_mc_eq',
      },
      trap: '① 阈值看 b+c，不是看 n！② McNemar P>0.05 只代表两法检出率无差别，绝不代表两法一致！',
      formulas: [
        {
          label: '配对四格表分档判据',
          tex: String.raw`b + c \ge 40 \Rightarrow \text{普通法} \;\big|\; 0 < b + c < 40 \Rightarrow \text{校正法 (SPSS } b+c<25 \text{ 用精确二项)}`,
          note: '自由度恒为 ν = 1。',
        },
      ],
    },
  },
  {
    id: 'ht_mc_std',
    role: 'method',
    theme: 'qual',
    level: 'master',
    conditionTag: 'b + c ≥ 40',
    title: '配对四格表直接法（McNemar）',
    subtitle: '不一致对子数 b + c ≥ 40 时直接计算（a、d 不宜过大），ν = 1',
    formulaTex: String.raw`\chi^2 = \frac{(b - c)^2}{b + c},\quad \nu = 1`,
    maskKeys: ['b + c ≥ 40', '(b − c)² / (b + c)'],
    parentId: 'ht_mcnemar',
    edgeLabel: 'b + c ≥ 40',
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '定性 → 两组配对 McNemar → b+c ≥ 40 → 普通法',
      familyLabel: '定性 · 配对 McNemar',
      statTitle: 'McNemar 基本公式（b+c ≥ 40）',
      statTex: String.raw`\chi^2 = \frac{(b - c)^2}{b + c}`,
      dfLabel: 'ν = 1',
      dfNote: '仅纳入不一致格 b 与 c，a 和 d 不参与计算。',
      pvalueTableGuide: '查右尾 χ² 附表 ν = 1：界值 3.84 (0.05) / 6.63 (0.01)。',
      pvalueSpssGuide: 'Crosstabs → Statistics 勾 McNemar：b+c ≥ 25 时直接读 McNemar Test 行的 Asymp. Sig. (2-sided)。',
      conclusionReject: 'P ≤ α：拒绝 H₀，认为两种检测方法总体阳性检出率不同。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两法总体阳性率不同（注意：≠ 两法一致！）。',
      preset: 'chi_mc_eq',
    },
    detail: {
      principle: '当不一致格合计数 b + c ≥ 40 时，二项分布 B(b+c, 0.5) 可用连续 χ²(1) 充分近似，直接用 (b−c)²/(b+c)。',
      caliber: '对齐 2022 考纲【掌握】配对卡方基本公式。',
      workedExample: {
        badge: '大样本配对演示',
        title: 'b + c = 50 时直接套用普通 McNemar 公式',
        problem: '假设同批 200 份标本两法检测，b = 36，c = 14（b + c = 50 ≥ 40）。问两法阳性率有无差异？（α=0.05）',
        steps: [
          { head: 'Step 1：条件判定', body: 'H₀: B = C；H₁: B ≠ C；b + c = 50 ≥ 40 → 选普通法。' },
          { head: 'Step 2：计算 χ²', body: 'χ² = (36 − 14)² / 50 = 484 / 50 = 9.68，ν = 1。' },
          { head: 'Step 3：结论', body: '9.68 > 6.63，P < 0.01，拒绝 H₀，两法总体阳性率差异有统计学意义。' },
        ],
        preset: 'chi_mc_eq',
      },
      trap: 'a、d 很大但 b+c 很小时仍要看 b+c 而非 n！',
      formulas: [
        {
          label: 'McNemar 基本公式（b + c ≥ 40）',
          tex: String.raw`\chi^2 = \frac{(b - c)^2}{b + c},\quad \nu = 1`,
          note: '用于比较配对两法总体阳性率有无差异。',
        },
      ],
    },
  },
  {
    id: 'ht_mc_corr',
    role: 'method',
    theme: 'qual',
    level: 'master',
    conditionTag: '0 < b + c < 40',
    title: '配对四格表校正法（McNemar）',
    subtitle: '手算分子 |b−c| 减 1；SPSS 当 b+c < 25 自动改用精确二项分布报 Exact Sig.',
    formulaTex: String.raw`\chi_c^2 = \frac{(|b - c| - 1)^2}{b + c},\quad \nu = 1`,
    maskKeys: ['0 < b+c < 40 减 1', 'SPSS b+c<25 精确二项'],
    parentId: 'ht_mcnemar',
    edgeLabel: '0 < b+c < 40',
    isTerminalMethod: true,
    auxBadges: [{ topicId: 'aux_spss_tables', label: '💻 SPSS 精确二项读表', kind: 'spss' }],
    convergenceProfile: {
      pathName: '定性 → 两组配对 McNemar → 0<b+c<40 → 校正法 / 精确二项',
      familyLabel: '定性 · 配对校正 / 二项',
      statTitle: '手算 McNemar 校正公式（SPSS 当 b+c<25 改用精确二项）',
      statTex: String.raw`\chi_c^2 = \frac{(|b - c| - 1)^2}{b + c} \;\Big|\; P_{\text{二项}} = 2\sum_{i=0}^{\min(b,c)} \binom{b+c}{i} 0.5^{b+c}`,
      dfLabel: '手算 ν = 1（SPSS b+c<25 无 χ²/df，直出 Exact Sig.）',
      dfNote: '如 80 份痰标本例题 b=18, c=4（b+c=22 < 25）：手算 χ²_c=7.682 (P≈0.0056)，SPSS 精确二项 P=0.0043。',
      pvalueTableGuide: '手算查右尾 χ² 附表 ν = 1（3.84 / 6.63）。',
      pvalueSpssGuide: 'SPSS 当 b+c < 25 时脚注显示 Binomial distribution used，直接读 Exact Sig. (2-sided)！',
      conclusionReject: 'P ≤ α：拒绝 H₀，认为两种检测方法的总体阳性率不同。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为两法总体阳性率不同（注意：≠ 一致！）。',
      preset: 'chi_mcnemar',
    },
    detail: {
      principle:
        '当 0 < b + c < 40 时，闭卷手算采用减 1 的连续性校正公式；而当 b + c < 25 时，SPSS 真实输出的是二项分布 (p=0.5) 精确双侧概率（已在本工作台验证器中对数空间精确实现！）。',
      caliber: '对齐 2022 考纲【掌握】配对卡方校正公式及 SPSS 真实行为差异。',
      workedExample: {
        badge: '配对卡方满分步骤',
        title: '80 份痰标本甲乙两法阳性率对比（含精确二项核对）',
        problem:
          '同一批 80 份痰标本用甲、乙两法查结核菌：均阳性 a=25，甲+乙− b=18，甲−乙+ c=4，均阴性 d=33。问两法阳性检出率有无差别？（α = 0.05）',
        steps: [
          { head: 'Step 1：建立假设，确定水准', body: 'H₀: B = C（两法总体阳性率相等）；H₁: B ≠ C；α = 0.05。' },
          {
            head: 'Step 2：核验不一致格 b + c 并计算',
            body: 'b + c = 18 + 4 = 22 < 40 → 手算选用校正公式：χ²_c = (|18 − 4| − 1)² / 22 = 169 / 22 = 7.682，ν = 1。',
          },
          {
            head: 'Step 3：查界值 + SPSS 精确二项对照',
            body: '手算：7.682 > 6.63（χ²_(0.01,1)），P ≈ 0.0056 < 0.01；SPSS（因 b+c=22<25）：不报 χ²/df，直接报精确二项分布双侧 P = 0.0043！两法总体阳性率差异有统计学意义。',
          },
        ],
        preset: 'chi_mcnemar',
      },
      trap: '配对四格表不可按总例数 n = 80 ≥ 40 选择公式，必须按不一致格之和 b + c = 22 < 40 选用校正法。',
      formulas: [
        {
          label: '配对 McNemar 校正公式（b + c < 40 手算）',
          tex: String.raw`\chi_c^2 = \frac{(|b - c| - 1)^2}{b + c},\quad \nu = 1`,
          note: '分子绝对值减 1。',
        },
        {
          label: '精确二项分布双侧概率（SPSS b + c < 25）',
          tex: String.raw`P = 2 \sum_{i=0}^{\min(b,c)} \binom{b+c}{i} \cdot 0.5^{b+c}`,
          note: '若算得 > 1 则取 1.0000；验证器已内置精确解。',
        },
      ],
    },
  },
  {
    id: 'ht_chi_rc',
    role: 'method',
    theme: 'qual',
    level: 'familiar',
    conditionTag: '多组独立率 / 构成比 / 独立性检验',
    title: 'R × C 列联表资料 χ² 检验',
    subtitle: '应用条件：1 ≤ T < 5 格数不超过总格数 1/5 且无 T < 1；拒绝 H₀ 仅推断各总体率/构成比“不全相等”',
    formulaTex: String.raw`\chi^2 = \sum \frac{(A - T)^2}{T},\quad \nu = (R - 1)(C - 1)`,
    maskKeys: ['1≤T<5 ≤ 1/5 且无 T<1', 'ν = (R−1)(C−1)'],
    parentId: 'ht_qual',
    edgeLabel: '多组独立率 / 构成比',
    isTerminalMethod: true,
    auxBadges: [
      { topicId: 'aux_ch8_traps', label: '⚠️ R×C 用途与有序资料', kind: 'trap' },
      { topicId: 'aux_alpha_confound', label: '🚫 两两比较调整 α\'', kind: 'trap' },
    ],
    convergenceProfile: {
      pathName: '定性 → 多组独立率/构成比 → R×C 列联表 χ² 检验',
      familyLabel: '定性 · R×C 列联表',
      statTitle: 'R×C 通用 Pearson χ² 公式（先检 1/5 条件）',
      statTex: String.raw`\chi^2 = \sum_{i=1}^{R}\sum_{j=1}^{C} \frac{(A_{ij} - T_{ij})^2}{T_{ij}} = n\left(\sum_{i=1}^{R}\sum_{j=1}^{C}\frac{A_{ij}^2}{n_{i\cdot}n_{\cdot j}} - 1\right)`,
      dfLabel: 'ν = (R − 1)(C − 1)',
      dfNote: '须满足 1≤T<5 的格数 ≤ 总格数 20% 且无 T<1；否则增样本、专业合理合并行列或用 SPSS Exact 精确检验。',
      pvalueTableGuide: '查右尾 χ² 附表 ν=(R−1)(C−1)：如 ν=2 界值 5.99 (0.05) / 9.21 (0.01)。',
      pvalueSpssGuide: 'Crosstabs 脚注 expected < 5 ≤ 20% 且 min ≥ 1 → 读 Pearson Chi-Square；否则改读 Fisher-Freeman-Halton Exact Test。',
      conclusionReject: 'P ≤ α：拒绝 H₀，各组总体率/构成比“不全相等”！（若两两比较须 Bonferroni 校正 α\' = α / [k(k−1)/2]）。',
      conclusionKeep: 'P > α：不拒绝 H₀，尚不能认为各组总体率/构成比存在差异。',
      preset: 'chi_ex83',
    },
    detail: {
      principle:
        '用于多组率比较、多组构成比比较或双向无序分类变量独立性检验。不满足 T<5≤1/5 或有 T<1 时：① 增样本；② 专业合理合并行列；③ 改用 SPSS Fisher-Freeman-Halton Exact 精确法。',
      caliber: '严格对齐 2022 官方教学大纲（.doc）第八章：【熟悉】R×C 列联表资料的 χ² 检验（多样本率、多构成比比较与注意事项，如 5×2 共 10 格最多允许 2 格 1≤T<5；注：王梦瑶 PPT 第3页将“注意事项”单列为了解，此处以官方 .doc 为准）。',
      workedExample: {
        badge: 'PPT 例 8-3 原题详解',
        title: 'A / B / C 三种高血压治疗方案有效率对比 (3×2)',
        problem:
          'A 方案有效 74、无效 6（n=80）；B 方案有效 58、无效 22（n=80）；C 方案有效 71、无效 9（n=80），总 n=240。问三种方案有效率有无差异？（α = 0.05）',
        steps: [
          {
            head: 'Step 1：建立假设，核验条件',
            body: 'H₀: π_A = π_B = π_C；H₁: 三方案总体有效率不全相等；α = 0.05。每行理论频数均为 T_有效=80×203/240=67.67，T_无效=12.33（均 ≥ 5，满足条件）。',
          },
          { head: 'Step 2：计算 χ² 与自由度 ν', body: 'ν = (3−1)(2−1) = 2；χ² = Σ(A−T)²/T = 3.845 + 8.958 + 1.065 = 13.868。' },
          {
            head: 'Step 3：查界值 & 两两比较预警',
            body: 'χ²_(0.01, 2) = 9.21；13.868 > 9.21，P < 0.001，拒绝 H₀，只能下结论“三方案有效率不全相等”！若再做两两比较（3 次），必须 Bonferroni 校正 α\' = 0.05/3 = 0.0167。',
          },
        ],
        preset: 'chi_ex83',
      },
      trap: '拒绝 H₀ 严禁写“三组两两均不等”！DN 组 vs 无 DN 组 ACE 基因型 2×3 预设精确 χ² = 8.139 (ν=2, P=0.0171)。',
      formulas: [
        {
          label: '行×列表 χ² 通用公式与专用公式（书本式 9-9 & PPT P32）',
          tex: String.raw`\chi^2 = \sum_{i=1}^{R}\sum_{j=1}^{C} \frac{(A_{ij} - T_{ij})^2}{T_{ij}} = n\left(\sum_{i=1}^{R}\sum_{j=1}^{C}\frac{A_{ij}^2}{n_{i\cdot}n_{\cdot j}} - 1\right),\quad \nu = (R - 1)(C - 1)`,
          note: '适用条件：1≤T<5 的格数 ≤ 总格数/5，且无 T<1；理论频数 T_RC = n_R·n_C / n（亦记 T_ij = n_(i+)·n_(+j) / n）。',
        },
        {
          label: '多组率两两比较调整检验水准（PPT P45 / 书本式 9-10）',
          tex: String.raw`\alpha' = 1 - \sqrt[m]{1-\alpha} \;\approx\; \frac{\alpha}{C_k^2},\quad m = C_k^2 = \frac{k(k - 1)}{2}`,
          note: 'k 为比较组数；各实验组与同一对照组比较时 m = k − 1（书本式 9-11：α\' = α/(k−1)）。',
        },
      ],
    },
  },

  // ---------- Unified Bottom Convergence Spine (ZERO DEAD ENDS!) ----------
  {
    id: 'ht_stat',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流第二步 · 计算统计量与自由度',
    title: '计算检验统计量与自由度',
    subtitle: '全部 10 类检验方法统一汇流，实时展示当前选中路径的公式与自由度 ν',
    auxBadges: [{ topicId: 'aux_design_skew', label: '📐 应用条件复核', kind: 'design' }],
    detail: {
      principle:
        '正确选择检验方法须综合考虑资料类型、研究设计及方法的应用条件：定量资料重点核查独立性、正态性与方差齐性；定性资料重点核查可比性、独立/配对设计与理论频数 T，再计算相应检验统计量与自由度 ν。',
      caliber:
        '【考纲必背自由度速查】单样本/配对 t：ν=n−1；两独立方差齐 t：ν=n₁+n₂−2；方差不齐 t\'：Satterthwaite ν\'；四格表/McNemar：ν=1；R×C 列联表：ν=(R−1)(C−1)。',
      workedExample: {
        badge: '应用条件与自由度对照',
        title: '依据资料特征确定检验统计量与自由度',
        problem: '情景 A：n₁=12, n₂=13 两独立均数，F 检验 P=0.0071；情景 B：四格表 n=42，最小实测 a=1，最小理论 T=4.67；情景 C：3×2 列表比较三方案有效率。',
        steps: [
          { head: '情景 A → 近似 t\' 检验', body: 'P=0.0071 ≤ 0.05（方差不齐），改用近似 t\' 检验（Satterthwaite 校正 ν\' 或 Cochran & Cox 校正界值 t\'_(α/2)）。' },
          { head: '情景 B → 四格表连续性校正 χ²_c', body: 'n=42 ≥ 40 且 1 ≤ T_min=4.67 < 5（按理论频数 T 而非实际频数 A 判定），ν = 1。' },
          { head: '情景 C → R×C 列联表 χ² 检验', body: 'ν = (3−1)(2−1) = 2，按 Σ(A−T)²/T 计算。' },
        ],
        preset: 'chi_yates',
      },
      trap: '三大常见错误：① 按实际频数 A 而非理论频数 T 判定四格表条件；② 配对 t 检验自由度误写为 2n−2；③ 计算合并方差 S_c² 时漏将标准差 S 平方为 S²。',
      formulas: [
        {
          label: '五大核心自由度速查',
          tex: String.raw`\text{单/配对 }t:\,n-1 \;\big|\; \text{独立齐 }t:\,n_1+n_2-2 \;\big|\; \chi^2:\,(R-1)(C-1)`,
          note: '四格表 / McNemar 均为 ν = 1；Fisher 精确法无自由度。',
        },
      ],
    },
  },
  {
    id: 'ht_pvalue',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流第三步 · 确定 P 值',
    title: '确定 P 值（查界值表 / SPSS 读表）',
    subtitle: '手算查界值表确定 P 值范围，或按 SPSS 输出表读取精确 Sig.；注意单双侧方向核验',
    parentId: 'ht_stat',
    edgeLabel: '查界值表 / SPSS 读 P',
    auxBadges: [
      { topicId: 'aux_spss_tables', label: '💻 SPSS 四大输出表', kind: 'spss' },
      { topicId: 'aux_one_two_tail', label: '⚠️ 单双侧方向核验', kind: 'trap' },
      { topicId: '__open_power__', label: '📈 α/β 双峰模拟', kind: 'power' },
      { topicId: 'aux_equiv', label: '🔗 CI 与假设检验关系', kind: 'principle' },
    ],
    detail: {
      principle:
        '无论定量 t/Z 还是定性 χ²，全部汇流到本步：闭卷手算按自由度与单/双侧查界值表定 P 范围，或直接按红框法读 SPSS 输出表 Sig.，并用置信区间与假设检验互相印证。',
      caliber:
        '福医大期末卷面专门设有 10 分左右的 SPSS 输出表解读题（Explore CI、独立样本 T 两行表、配对 T、Crosstabs 卡方表与脚注），点击卡片上的「💻 SPSS 10分表」或打开六模式验证器演练！',
      workedExample: {
        badge: '双轨互证示范',
        title: 'PPT 例 5-4：查 t 表与 95% CI 双轨等价核验',
        problem: '山区 6 岁男童 n=200，X̄=116.3 cm，S=4.7 cm，正常总体 μ₀=118.8 cm（α=0.05，双侧）。',
        steps: [
          { head: '轨道一：t 检验查表', body: 't = −7.522，ν = 199，|t| > t_(0.05/2,199)=1.972 → P < 0.001，拒绝 H₀。' },
          { head: '轨道二：95% CI 等价互证', body: '116.3 ± 1.972 × 0.3323 = (115.64, 116.96) cm，不包含 μ₀ = 118.8 → 等价推断拒绝 H₀。' },
        ],
        preset: 'mountain',
      },
      trap: '单侧检验看 SPSS 双侧 Sig. 时，必须先核对差值方向与 H₁ 一致，再将 Sig.(2-tailed) 除以 2！χ² 永远只查右尾！',
      formulas: [
        {
          label: '双侧检验与 CI 等价关系',
          tex: String.raw`|\text{统计量}| \ge \text{界值} \;\Longleftrightarrow\; P \le \alpha \;\Longleftrightarrow\; (1-\alpha)\,\text{CI 不含 }\mu_0\text{ (或 }0\text{)}`,
          note: '须基于同一分布与同一检验水准 α。',
        },
        {
          label: 'SPSS 单侧 Sig. 换算',
          tex: String.raw`P_{\text{单侧}} = \frac{\text{Sig.(2-tailed)}}{2}\quad (\text{方向一致时})`,
          note: '若样本偏离方向与 H₁ 相反，P_单侧 = 1 − Sig./2 > 0.5，绝不可拒绝 H₀！',
        },
      ],
    },
  },
  {
    id: 'ht_conclusion',
    role: 'converge',
    theme: 'converge',
    level: 'master',
    conditionTag: '汇流第四步 · 作出统计推断',
    title: '统计推断与专业结论',
    subtitle: 'P ≤ α 拒绝 H₀，P > α 不拒绝 H₀；结论结合专业背景，区分统计学意义与实际意义',
    parentId: 'ht_pvalue',
    edgeLabel: '比较 P 与 α 作出推断',
    auxBadges: [
      { topicId: 'aux_errors_power', label: '⚠️ Ⅰ型与Ⅱ型错误', kind: 'trap' },
      { topicId: 'aux_8_redlines', label: '🚫 假设检验注意事项', kind: 'trap' },
      { topicId: '__open_power__', label: '📈 检验效能模拟', kind: 'power' },
    ],
    detail: {
      principle:
        '任何推断结论都有犯错可能：拒绝 H₀ 面临Ⅰ型错误 α，不拒绝 H₀ 面临Ⅱ型错误 β；且“有统计学意义”只说明差异不太可能全由抽样误差造成，绝不等于“有临床实际意义”。',
      caliber:
        '按 2022 考纲规范：一律写“差异有/无统计学意义”，不写旧版“有显著性差异”；P > α 严禁写“接受 H₀”；R×C 拒绝 H₀ 只能写“各组总体率/构成比不全相等”。',
      workedExample: {
        badge: '卷面规范表述模板',
        title: '统计结论 + 专业结论 + 临床意义收口示范',
        problem: '假设某大规模降压药 RCT (n=5000) 测得新药比老药多降收缩压 0.6 mmHg，P = 0.0003。',
        steps: [
          { head: '规范统计结论', body: 'P < 0.001（α = 0.05），拒绝 H₀，接受 H₁，两药降压效果差异有统计学意义。' },
          { head: '临床专业评价', body: '尽管 P 极小，但绝对降压差仅 0.6 mmHg（远小于临床有意义的 5 mmHg），无明显临床实用价值。' },
        ],
      },
      trap: '漏写专业语境（只写“拒绝 H₀”）或直接抄 SPSS 写“P = 0.000”（规范必须写 P < 0.001）均会扣分。',
      formulas: [
        {
          label: '决策规则与两类错误对应',
          tex: String.raw`P \le \alpha \Rightarrow \text{拒绝 }H_0\text{（冒 }\alpha\text{ 风险）} \;\big|\; P > \alpha \Rightarrow \text{不拒绝 }H_0\text{（冒 }\beta\text{ 风险）}`,
          note: '检验效能 Power = 1 − β。',
        },
      ],
    },
  },
];

export const HYPOTHESIS_NODE_MAP: Record<string, TreeNodeSpec> = Object.fromEntries(
  HYPOTHESIS_NODES.map((n) => [n.id, n])
);

export const HYPOTHESIS_TERMINAL_IDS = HYPOTHESIS_NODES.filter((n) => n.isTerminalMethod).map(
  (n) => n.id
);

/** Default expanded state: top 2 layers open (shows clean vertical diamond immediately without clutter) */
export const DEFAULT_HT_EXPANDED: Record<string, boolean> = {
  ht_entry: true,
  ht_var_type: true,
  ht_quant: false,
  ht_qual: false,
  ht_ind_t: false,
  ht_chi_2x2: false,
  ht_mcnemar: false,
};
