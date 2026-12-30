// Tab 3 View 2 (双误差本质 & 6大跨学科桥梁) + View 3 (6大完整医学研究“流病+统计”一条龙实战案例)

import type { AnyWorkbenchView, SyllabusLevel } from '../data/types';
import type { PresetKey } from '../stats/presets';
import type { EpiPresetKey } from '../epi/epiPresets';

export interface DualErrorRow {
  dimension: string;
  randomError: string;
  systematicBias: string;
}

export const DUAL_ERROR_COMPARISON: DualErrorRow[] = [
  {
    dimension: '核心本质与归属学科',
    randomError: '抽样误差 / 随机波动 → 医学统计学主战场',
    systematicBias: '偏倚（选择 / 信息 / 混杂）→ 流行病学主战场',
  },
  {
    dimension: '偏离方向',
    randomError: '无固定方向，围绕总体真值上下随机摆动（重复多次平均趋于抵消）',
    systematicBias: '有固定倾向性方向（始终高估或始终低估，重复再多也不抵消）',
  },
  {
    dimension: '增大样本量 n 的效果',
    randomError: '显著缩小！（标准误 SE ∝ 1/√n，95%CI 变窄，检验效能 1 - β 提高）',
    systematicBias: '完全无效！大样本 + 偏倚 = 极窄的错误 95%CI + 虚假 P < 0.0001（“精准地犯错”）',
  },
  {
    dimension: '量化与检验工具',
    randomError: '标准误 SE、95%CI、t / t′ / χ² / Fisher / McNemar 检验、P 值、α 与 1 - β',
    systematicBias: '因果有向图、分层 Woolf 齐性检验 + Mantel-Haenszel OR_MH、盲法核查、失访率监控',
  },
  {
    dimension: '核心控制武器',
    randomError: '合理增大样本量、选择高效率抽样（分层抽样）、自身配对消除个体变异',
    systematicBias: '随机化（控混杂）、平行对照、盲法（控信息偏倚）、选社区新发病例（控选择偏倚）；混杂还可在分析期分层/回归补救',
  },
  {
    dimension: '经典考场易错例',
    randomError: '小样本 n = 12 检验效能不足，有效新药算出 P = 0.14 被错判“无效”（II 类错误 β）',
    systematicBias: '医院病例配医院对照引发 Berkson 入院率偏倚，真实 OR = 1.0 却算出 OR = 1.86、P < 0.001！',
  },
];

export interface BridgeConceptCard {
  id: string;
  badge: string;
  level: SyllabusLevel;
  title: string;
  statsSide: string;
  epiSide: string;
  unifiedTakeaway: string;
  formulaTex?: string;
  jumpStats?: { view: AnyWorkbenchView; nodeId: string; label: string };
  jumpEpi?: { view: AnyWorkbenchView; nodeId: string; label: string };
}

export const BRIDGE_CONCEPT_CARDS: BridgeConceptCard[] = [
  {
    id: 'br_p_still_wrong',
    badge: '桥梁 1 · 双误差铁律',
    level: 'master',
    title: '为什么统计算出 P < 0.001，研究结论依然可能完全错误？',
    statsSide: '医学统计学 P < 0.001 只能证明“观察到的差异极不可能单靠抽样随机波动产生”（排除了随机误差）。',
    epiSide: '如果研究存在医院入院率偏倚（Berkson）、回忆偏倚或未控吸烟/年龄混杂，系统偏倚本身就能造出巨大的假差异！',
    unifiedTakeaway: '看论文与做大题永远坚持“两步体检”：先查流行病学设计有无致命偏倚，再看统计学 P 值与 95%CI！',
    jumpStats: { view: 'hypothesis', nodeId: 'ht_pvalue', label: '统计：P 值与两类错误' },
    jumpEpi: { view: 'epi_bias', nodeId: 'ed_bias', label: '流病：偏倚诊断矩阵' },
  },
  {
    id: 'br_ci_zero_vs_one',
    badge: '桥梁 2 · 等价判据升级',
    level: 'familiar',
    title: '差值 95%CI 看含不含 0 ⇄ 比值 RR / OR 95%CI 看含不含 1',
    statsSide: '统计学第 5 章：均数差 (μ₁ - μ₂) 或率差 (π₁ - π₂) 零效应是 0，95%CI 不含 0 ⇔ 双侧 P < 0.05。',
    epiSide: '流行病学第 5/6 章：相对危险度 RR 与比值比 OR 是比值型指标，零效应是 1，95%CI 不含 1 ⇔ χ² 检验 P < 0.05！',
    unifiedTakeaway: '本质完全一致：因为 ln(1) = 0，Woolf 法取自然对数后 ln(OR) 区间正是以 0 为零效应的对称正态区间！',
    formulaTex: String.raw`\text{差值型不含 }0 \;\Longleftrightarrow\; \text{比值型 (}RR,\;OR\text{) 不含 }1 \;\Longleftrightarrow\; P < 0.05`,
    jumpStats: { view: 'equivalence', nodeId: 'ci_interpret', label: '统计：CI ⇄ 检验对照' },
    jumpEpi: { view: 'epi_design', nodeId: 'ed_cc_unmatched', label: '流病：OR 95%CI 判读' },
  },
  {
    id: 'br_sample_size_alpha',
    badge: '桥梁 3 · 样本量密码',
    level: 'familiar',
    title: '流行病学五大样本量公式里的统计学核心：α、β 与标准误',
    statsSide: '统计学第 5 章定义了 I 类错误概率 α（常用 0.05 → Z_α=1.96）与检验效能 1 - β（常用 0.90 → Z_β=1.28）。',
    epiSide: '流行病学现况、队列、病例对照、RCT、筛检五大样本量公式全部把 Z_α、Z_β、容许误差 d 与基线率 p₀ 装入同一公式，并在队列/RCT 末尾加 +10% 防失访！',
    unifiedTakeaway: '样本量估算就是把统计学“控制两类错误”的算式，提前用在流行病学“设计开题”阶段。',
    formulaTex: String.raw`n_{\text{现况}} = \frac{z_\alpha^2 p(1-p)}{d^2},\qquad n_{\text{RCT每组}} = 2\left[\frac{(Z_\alpha + Z_\beta)\sigma}{d}\right]^2`,
    jumpStats: { view: 'hypothesis', nodeId: 'ht_pvalue', label: '统计：α / β 检验效能' },
    jumpEpi: { view: 'epi_design', nodeId: 'ed_cohort_prosp', label: '流病：队列设计与样本量' },
  },
  {
    id: 'br_rate_std',
    badge: '桥梁 4 · 描述底座与标化',
    level: 'master',
    title: '统计学「率 / 构成比 / 标化率」= 流行病学「疾病分布」底座',
    statsSide: '统计学第 4 章强调区分率（强度）与构成比（比重）、不能用构成比代替率、年龄构成不同须先做标化率。',
    epiSide: '流行病学第 2 章发病率、患病率、死亡率、病死率都是特定分子分母的“率”；跨地区比较死亡率必须做年龄标化，实质就是消除“年龄”这一混杂因素！',
    unifiedTakeaway: '统计学的“标化率”和流行病学的“分层控制混杂”目标完全相同：排除人口构成不均造成的假象！',
    jumpStats: { view: 'ci', nodeId: 'ci_rate', label: '统计：总体率估计' },
    jumpEpi: { view: 'epi_freq', nodeId: 'ef_incidence', label: '流病：发病率与死亡率' },
  },
  {
    id: 'br_paired_table',
    badge: '桥梁 5 · 一表三用防混',
    level: 'master',
    title: '配对四格表三连问：1:1 匹配 OR vs McNemar 检验 vs 筛检 Kappa',
    statsSide: '统计学第 8 章：比较配对两法阳性检出率高低有无差别 → 用 McNemar 检验（只看不一致格 b 与 c）。',
    epiSide: '流病第 6 章：同一张 1:1 匹配四格表直接用 c / b 算 OR；流病第 8 章：评价两次重测“一致性/可靠性”用 Kappa（看一致格 a+d 并扣除机遇一致率）！',
    unifiedTakeaway: '记住口诀：“比高低用 McNemar，算强弱用 c/b，评一致用 Kappa”——一张四格表彻底打通三章重难点！',
    formulaTex: String.raw`\chi^2_{\text{McNemar}}=\frac{(b-c)^2}{b+c},\quad OR_{\text{匹配}}=\frac{c}{b},\quad \text{Kappa}=\frac{P_o-P_e}{1-P_e}`,
    jumpStats: { view: 'hypothesis', nodeId: 'ht_mc_std', label: '统计：配对 McNemar' },
    jumpEpi: { view: 'epi_screen', nodeId: 'es_reliability', label: '流病：筛检 Kappa' },
  },
  {
    id: 'br_stat_vs_clin',
    badge: '桥梁 6 · 双意义决策',
    level: 'master',
    title: '统计学「P < 0.05」与流行病学「AR / PAR / NNT」的综合判断',
    statsSide: '统计学第 5 章提醒：P < 0.05 只说明有统计学意义，不代表效应大或具有临床实用价值。',
    epiSide: '流行病学第 5/7 章提供精准的临床与公共卫生标尺：RR/OR 衡量病因强度，AR/PAR 衡量人群减病量，NNT = 1/ARR 衡量每多救 1 人需治多少患者！',
    unifiedTakeaway: '高分医学论文与闭卷答题标准结语 = 统计显著性（P 与 95%CI）+ 偏倚可控声明 + 效应与公卫/临床获益（RR/AR/NNT）！',
    jumpStats: { view: 'hypothesis', nodeId: 'ht_conclusion', label: '统计：统计与专业结论' },
    jumpEpi: { view: 'epi_design', nodeId: 'ed_rct', label: '流病：ARR 与 NNT' },
  },
];

export interface UnifiedCaseStep {
  phase: 'epi_design' | 'epi_metric' | 'stats_test' | 'dual_conclusion';
  phaseTag: string;
  title: string;
  content: string;
  formulaTex?: string;
}

export interface UnifiedCaseStudy {
  id: string;
  badge: string;
  title: string;
  sourceTag: string;
  clinicalBackground: string;
  steps: UnifiedCaseStep[];
  statsPreset?: PresetKey;
  epiPreset?: EpiPresetKey;
  jumpEpi: { view: AnyWorkbenchView; nodeId: string; label: string };
  jumpStats: { view: AnyWorkbenchView; nodeId: string; label: string };
  examTakeaway: string;
}

export const UNIFIED_CASE_STUDIES: UnifiedCaseStudy[] = [
  {
    id: 'case_esoph_matched',
    badge: '案例 1 · 真题一条龙',
    title: '吸烟与食管癌 1:1 个体匹配研究（93 对）',
    sourceTag: '模拟试题 P4 第 4 题 + 05 病例对照 PPT P63',
    clinicalBackground:
      '研究者探讨吸烟与食管癌发病的关系，因食管癌在人群中属相对罕见病，按同性别、同年龄（±2岁）为每例确诊食管癌患者配 1 名无病对照，共纳入 93 对：均吸烟 55 对、均不吸烟 6 对、病例吸烟对照不吸烟 26 对。',
    steps: [
      {
        phase: 'epi_design',
        phaseTag: 'Step 1 · 流病定设计',
        title: '由果及因 + 1:1 个体匹配控年龄/性别混杂',
        content:
          '罕见病首选病例对照研究；为控制年龄与性别两个已知混杂因素，采用 1:1 逐对匹配（比例不超过 1:4，且绝不把可疑病因“吸烟”纳入匹配以防匹配过度）。',
      },
      {
        phase: 'epi_metric',
        phaseTag: 'Step 2 · 流病整理与效应',
        title: '反推不一致格 b = 6，按 PPT 口径算 OR = c / b',
        content:
          '按本校 PPT 行=对照、列=病例：a = 55，d = 6，c（病例+对照-）= 26 ⇒ b（对照+病例-）= 93 - 55 - 6 - 26 = 6。配对 OR = c / b = 26 / 6 = 4.33（强正关联）。',
        formulaTex: String.raw`OR = \frac{c}{b} = \frac{26}{6} = 4.33`,
      },
      {
        phase: 'stats_test',
        phaseTag: 'Step 3 · 统计选检验与 95%CI',
        title: 'b + c = 32 < 40 → 配对 McNemar 校正 χ² 检验',
        content:
          '因资料呈 1:1 配对且不一致对子总数 b + c = 32 < 40，选用医学统计学第 8 章【配对四格表校正公式】：χ² = (|6 - 26| - 1)² / 32 = 11.28（ν = 1，P < 0.001；精确二项分布 P = 0.0005）；Miettinen 法 95%CI = 1.92 ~ 9.77（不含 1；Woolf 法 1.78 ~ 10.52）。',
        formulaTex: String.raw`\chi^2_{\text{校正}} = \frac{(|6 - 26| - 1)^2}{6 + 26} = 11.28,\quad P < 0.001`,
      },
      {
        phase: 'dual_conclusion',
        phaseTag: 'Step 4 · 双重核查与规范结语',
        title: '统计排除随机误差 + 流病提示回忆/入院率偏倚复核',
        content:
          '统计关通过（P < 0.001 且 95%CI 不含 1）；流病关需核实病例是否为新发病例（防现患-新发与回忆偏倚）及对照来源是否代表源人群（防 Berkson 偏倚）。若质控良好，可支持吸烟是食管癌的强危险因素。',
      },
    ],
    statsPreset: 'chi_mcnemar',
    epiPreset: 'cc_matched_mock_esoph',
    jumpEpi: { view: 'epi_design', nodeId: 'ed_cc_matched', label: '流病：1:1 匹配节点' },
    jumpStats: { view: 'hypothesis', nodeId: 'ht_mc_corr', label: '统计：配对校正 McNemar' },
    examTakeaway: '一张配对四格表同时考两门课：b+c < 40 考统计学 McNemar 校正法，c/b 考流行病学配对 OR！',
  },
  {
    id: 'case_alcohol_confound',
    badge: '案例 2 · 混杂分析一条龙',
    title: '饮酒与食管癌关系按吸烟分层（Mantel-Haenszel）',
    sourceTag: '05 病例对照 PPT P69–P71 原题',
    clinicalBackground:
      '非匹配病例对照纳入 200 例食管癌与 776 例对照，粗表算得饮酒史病例 164/200、对照 397/776。由于饮酒者往往更爱吸烟，而吸烟本身是食管癌危险因素，怀疑吸烟产生混杂。',
    steps: [
      {
        phase: 'epi_design',
        phaseTag: 'Step 1 · 流病识别混杂三条件',
        title: '锁定可疑混杂因子：吸烟',
        content:
          '检验混杂三条件：① 吸烟是食管癌独立危险因素（是）；② 吸烟与饮酒高度相关（是）；③ 吸烟不是饮酒导致食管癌的中间环节（是）→ 确认吸烟为可疑混杂因素，按吸烟与否分两层。',
      },
      {
        phase: 'stats_test',
        phaseTag: 'Step 2 · 统计粗分析与齐性检验',
        title: '独立四格表 χ² + Woolf 齐性检验判交互',
        content:
          '粗分析独立四格表 χ² = 61.88（P < 0.001），粗 cOR = 4.35（95%CI: 3.02 ~ 6.27）。分层后不吸烟层 OR₁ = 4.51、吸烟层 OR₂ = 3.70；Woolf 齐性检验 Q = 0.24，P = 0.62 ≥ 0.05 → 各层同质，无明显交互作用，允许合并！',
        formulaTex: String.raw`cOR = 4.35,\quad OR_1 = 4.51,\quad OR_2 = 3.70\;\;(\text{Woolf }P = 0.62)`,
      },
      {
        phase: 'epi_metric',
        phaseTag: 'Step 3 · 流病+统计合并调整效应',
        title: 'Mantel-Haenszel 合并 χ²_MH 与 OR_MH',
        content:
          '计算分层调整后的总卡方 χ²_MH = 54.70（P < 0.001），总 OR_MH = 4.05（95%CI: 2.80 ~ 5.87）。',
        formulaTex: String.raw`OR_{MH} = \frac{\sum (a_i d_i / t_i)}{\sum (b_i c_i / t_i)} = 4.05,\quad \chi^2_{MH} = 54.70`,
      },
      {
        phase: 'dual_conclusion',
        phaseTag: 'Step 4 · 双重核查与规范结语',
        title: '比较 aOR 与 cOR 确认弱正混杂，饮酒仍为独立危险因素',
        content:
          'OR_MH（4.05）较粗 cOR（4.35）略降，说明吸烟产生了弱的正混杂效应（略微夸大了饮酒关联）；控制吸烟后 OR_MH 仍高达 4.05 且 95%CI 远高于 1，确证饮酒本身是食管癌的独立危险因素。',
      },
    ],
    statsPreset: 'chi_std',
    epiPreset: 'cc_stratified_alcohol',
    jumpEpi: { view: 'epi_design', nodeId: 'ed_cc_stratified', label: '流病：分层分析节点' },
    jumpStats: { view: 'hypothesis', nodeId: 'ht_chi_pearson', label: '统计：独立四格表 χ²' },
    examTakeaway: '混杂偏倚是唯一能在数据分析阶段用统计学方法（分层 MH / 标化 / 回归）补救的系统偏倚！',
  },
  {
    id: 'case_rct_dual_outcomes',
    badge: '案例 3 · RCT 临床试验一条龙',
    title: '新药随机双盲临床试验（定量血压 + 定性卒中事件）',
    sourceTag: '06 实验流行病学 PPT P34–P57 + 医学统计学第 6/8 章',
    clinicalBackground:
      '某多中心 III 期临床试验纳入 2,000 例原发性高血压患者，采用分层区组随机与分组隐匿 1:1 分入新药组（1,000 例）与阳性标准药对照组（1,000 例），双盲随访 2 年，同时评估收缩压降幅（mmHg，定量）与卒中发生例数（50 vs 80，定性）。',
    steps: [
      {
        phase: 'epi_design',
        phaseTag: 'Step 1 · 流病顶配防偏倚设计',
        title: '随机化 + 分组隐匿 + 阳性对照 + 双盲 + ITT',
        content:
          '随机化均衡已知与未知混杂；分组隐匿防入组选择偏倚；阳性对照符合伦理并排除安慰剂/向均数回归效应；双盲控观察与报告信息偏倚；主分析坚持意向治疗分析（ITT / FAS 集）。',
      },
      {
        phase: 'stats_test',
        phaseTag: 'Step 2 · 统计按结局类型双线检验',
        title: '定量结局用两独立 t/t′；定性卒中用独立四格表 χ²',
        content:
          '① 收缩压降幅（定量）：先查正态与 Levene 方差齐性，方差齐用两独立样本 t 检验（ν = n₁+n₂-2），方差不齐用近似 t′ 检验，同时报告均数差 95%CI；② 卒中发生率（5% vs 8%，定性）：独立四格表 χ² = 7.40，P = 0.0065 < 0.01。',
        formulaTex: String.raw`t = \frac{\bar{X}_1-\bar{X}_2}{S_{\bar{X}_1-\bar{X}_2}}\;\text{（定量）},\qquad \chi^2 = 7.40,\;P = 0.0065\;\text{（定性）}`,
      },
      {
        phase: 'epi_metric',
        phaseTag: 'Step 3 · 流病临床效益指标转化',
        title: '将统计差异转化为 RRR、ARR 与需治疗人数 NNT',
        content:
          'CER = 8%，EER = 5% ⇒ RR = 0.625，相对危险度降低 RRR = 37.5%，绝对危险度降低 ARR = 3.0%，需治疗人数 NNT = 1 / 0.03 = 33.3 ≈ 34 人（每治疗 34 名患者 2 年可多预防 1 例卒中）。',
        formulaTex: String.raw`ARR = 8\% - 5\% = 3\%,\qquad NNT = \frac{1}{0.03} \approx 34\text{ 人}`,
      },
      {
        phase: 'dual_conclusion',
        phaseTag: 'Step 4 · 循证结论与外推局限',
        title: '高质量 I 级循证证据 + 核查依从性与外部真实性',
        content:
          '统计学证实非抽样误差，流行病学证实偏倚受控且 NNT = 34 具备明确临床获益；同时须注明 RCT 严格入排标准带来的外推性局限与 IV 期上市后不良反应监测要求。',
      },
    ],
    statsPreset: 'ind_eq',
    epiPreset: 'rct_varicella_vaccine',
    jumpEpi: { view: 'epi_design', nodeId: 'ed_rct', label: '流病：临床试验 RCT' },
    jumpStats: { view: 'hypothesis', nodeId: 'ht_ind_eq', label: '统计：两独立样本 t' },
    examTakeaway: 'RCT 完美展示了“流病管随机/盲法/ITT/NNT，统计管 t 检验/χ²/95%CI”的无缝协作！',
  },
  {
    id: 'case_cohort_chd',
    badge: '案例 4 · 队列随访一条龙',
    title: '40~59 岁男性高胆固醇与冠心病 6 年前瞻队列',
    sourceTag: '04 队列研究 PPT P63 原题',
    clinicalBackground:
      '对 1,333 名基线无冠心病的 40~59 岁男性按基线血清胆固醇分组（<210 mg/dl 组 454 人、210~ 组 455 人、>245 组 424 人），前瞻随访 6 年记录冠心病新发病例（16、29、51 例）。',
    steps: [
      {
        phase: 'epi_design',
        phaseTag: 'Step 1 · 流病定设计',
        title: '固定队列前瞻追踪（由因及果，无回忆偏倚）',
        content:
          '基线排除已患冠心病者，按自然血脂暴露分组向前随访 6 年，直接测得各组 6 年累积发病率 CI（3.52%、6.37%、12.03%）。',
      },
      {
        phase: 'stats_test',
        phaseTag: 'Step 2 · 统计检验关联与趋势',
        title: '独立四格表 χ²（高 vs 低）+ R×C 趋势 χ²',
        content:
          '高胆固醇组（51/424）对比低胆固醇组（16/454）：独立四格表 χ² = 22.49，P < 0.001；三组呈现清晰递增趋势，趋势检验有统计学意义（P < 0.001）。',
      },
      {
        phase: 'epi_metric',
        phaseTag: 'Step 3 · 流病算 RR 与 AR / AR%',
        title: '高胆固醇组 RR = 3.41，AR = 8.50%，AR% = 70.7%',
        content:
          'Katz 精确 95%CI = 1.98 ~ 5.89（不含 1，强正关联）；暴露组中约 70.7% 的冠心病归因于高胆固醇，消除该暴露每 100 名高胆固醇男性 6 年可减少约 8.5 例冠心病。',
        formulaTex: String.raw`RR = \frac{12.03\%}{3.52\%} = 3.41,\quad AR = 8.50\%,\quad AR\% = 70.7\%`,
      },
      {
        phase: 'dual_conclusion',
        phaseTag: 'Step 4 · 失访与混杂复核',
        title: '核查 6 年失访率（≤ 10%）与年龄/吸烟混杂',
        content:
          '前瞻性设计满足时间顺序且无回忆偏倚，兼具剂量-反应关系，因果论证强度高；进一步控制高血压、吸烟等混杂（分层或 Cox 回归）即可确立高胆固醇为冠心病独立危险因素。',
      },
    ],
    statsPreset: 'chi_std',
    epiPreset: 'cohort_chol_chd',
    jumpEpi: { view: 'epi_design', nodeId: 'ed_cohort_prosp', label: '流病：前瞻队列' },
    jumpStats: { view: 'hypothesis', nodeId: 'ht_chi_pearson', label: '统计：四格表 χ²' },
    examTakeaway: '前瞻性队列直接算 CI/RR/AR，统计负责 χ² 与 95%CI，流病负责失访监控与因果强度定级！',
  },
  {
    id: 'case_screen_hba1c',
    badge: '案例 5 · 筛检与 Kappa 一条龙',
    title: '糖化血红蛋白筛查糖尿病（真实性 + Kappa + Bayes）',
    sourceTag: '07 筛检 PPT P46–P49 原题',
    clinicalBackground:
      '某院采用病例对照设计评价糖化血红蛋白新筛检法（确诊患者 300 例、非患者 385 例），同时对全部 685 份血样盲法重复检测两次，并欲推算该法用于 50 岁以上人群（糖尿病患病率 10%）时的阳性预测值。',
    steps: [
      {
        phase: 'epi_design',
        phaseTag: 'Step 1 · 统计样本量 + 流病盲法金标准',
        title: '先用统计学公式算两组样本量，再盲法对比金标准',
        content:
          '按预期 Se=75%、Sp=55%、α=0.05、δ=0.05，用统计学单组率样本量公式算得病例组至少 289 例、对照组至少 381 例（实收 300 与 385 例达标），且检测过程全程设盲控制信息偏倚。',
        formulaTex: String.raw`n_1 = \left(\frac{1.96}{0.05}\right)^2\times 0.75\times 0.25 = 289,\quad n_2 = 381`,
      },
      {
        phase: 'epi_metric',
        phaseTag: 'Step 2 · 流病算真实性与 Bayes 预测值',
        title: '病例对照不可直接算 Pr+，必须用 Bayes 间接法！',
        content:
          '实得 TP=250, FP=125, FN=50, TN=260 ⇒ Se = 83.3%，Sp = 67.5%，约登指数 = 0.51，+LR = 2.56；代入人群患病率 P = 10% 用 Bayes 公式得 Pr+ = 22.2%，Pr- = 97.3%（若直接误用 250/375 = 66.7% 则严重错算！）。',
      },
      {
        phase: 'stats_test',
        phaseTag: 'Step 3 · 统计可靠性 Kappa（区别 McNemar）',
        title: '685 例重测表算一致率与 Kappa = 0.72',
        content:
          '重测表 A=300, B=20, C=75, D=290：实际一致率 P_o = 590/685 = 86.13%，机遇一致率 P_e = 49.69% ⇒ Kappa = (0.8613 - 0.4969)/(1 - 0.4969) = 0.72（中、高一致性）。此处旨在评一致性故用 Kappa，不以 McNemar 替代。',
        formulaTex: String.raw`\text{Kappa} = \frac{0.8613 - 0.4969}{1 - 0.4969} = 0.72`,
      },
      {
        phase: 'dual_conclusion',
        phaseTag: 'Step 4 · 筛检应用策略建议',
        title: '初筛阳性不可直接确诊，须转诊断试验或串联提高 Pr+',
        content:
          '在 10% 患病率社区中 Pr+ 仅 22.2%，建议在高危人群（如肥胖/家族史）中应用，或与空腹血糖做串联试验提升特异度与 Pr+，并对远期效果评价严防领先时间与病程长短偏倚。',
      },
    ],
    statsPreset: 'chi_mc_eq',
    epiPreset: 'screen_hba1c_ppt',
    jumpEpi: { view: 'epi_screen', nodeId: 'es_predictive', label: '流病：预测值与 Kappa' },
    jumpStats: { view: 'hypothesis', nodeId: 'ht_mcnemar', label: '统计：McNemar vs Kappa' },
    examTakeaway: '一道筛检大题串起 4 个跨学科模块：样本量公式 + 条件概率 Bayes + Kappa 一致性 + 筛检偏倚！',
  },
  {
    id: 'case_prev_survey',
    badge: '案例 6 · 现况调查与总体率 CI',
    title: '某市居民高血压抽样调查与总体患病率区间估计',
    sourceTag: '03 描述性研究 PPT P28–P36 + 统计学第 4/5 章',
    clinicalBackground:
      '欲估计某市成年居民高血压真实患病率 π，按城乡与年龄分层随机抽取 1,800 人完成血压测量，检出现患高血压 450 人，同时按年龄组整理以便与外省对比。',
    steps: [
      {
        phase: 'epi_design',
        phaseTag: 'Step 1 · 流病抽样设计',
        title: '分层随机抽样（四大随机抽样中抽样误差最小）',
        content:
          '先按城乡、年龄分层（层间异质、层内同质），再层内随机抽取；统一校准血压计并培训调查员，防止测量误差与无应答偏倚。',
      },
      {
        phase: 'epi_metric',
        phaseTag: 'Step 2 · 流病算时点患病率与分布',
        title: '样本时点患病率 p = 450 / 1,800 = 25.0%（含新旧病例）',
        content:
          '现况研究得到的是静态患病率（不是发病率！），并可按年龄、性别、城乡分层描绘三间分布特征。',
      },
      {
        phase: 'stats_test',
        phaseTag: 'Step 3 · 统计总体率 95%CI + 年龄标化',
        title: '正态近似法求总体患病率 95%CI = 23.0% ~ 27.0%',
        content:
          '因 np = 450 ≥ 5 且 n(1-p) = 1350 ≥ 5，满足正态近似条件：S_p = √(0.25×0.75/1800) = 0.0102 ⇒ 95%CI = 25.0% ± 1.96×1.02% = (23.0%, 27.0%)；若与外省比较总患病率，先用统计学【直接标化法】统一标准年龄构成！',
        formulaTex: String.raw`25.0\% \pm 1.96\sqrt{\frac{0.25\times 0.75}{1800}} = (23.0\%,\; 27.0\%)`,
      },
      {
        phase: 'dual_conclusion',
        phaseTag: 'Step 4 · 卫生规划与局限声明',
        title: '为卫生资源配置提供依据，但不可仅凭横断面定因果',
        content:
          '有 95% 把握认为该市真实高血压患病率位于 23.0%~27.0% 之间，可用于规划社区慢性病管理与药品供应；暴露与患病同步测定无法定先因后果，需后续队列验证。',
      },
    ],
    statsPreset: 'anemia',
    epiPreset: 'freq_mock_tb',
    jumpEpi: { view: 'epi_design', nodeId: 'ed_cross_sec', label: '流病：现况研究' },
    jumpStats: { view: 'ci', nodeId: 'ci_rate', label: '统计：总体率 95%CI' },
    examTakeaway: '流行病学“现况抽样”负责拿准代表性样本，医学统计学“总体率 95%CI 与标化率”负责准确外推总体！',
  },
];
