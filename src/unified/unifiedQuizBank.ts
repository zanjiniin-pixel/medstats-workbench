// Tab 3 Blind Quiz: 12 Cross-Discipline Chain Questions (流统综合连环盲测)
// Student walks Step 1 (Epidemiology Design) -> Step 2 (Matching Medical Statistics Method) right down uni_tree!

import type { PresetKey } from '../stats/presets';
import type { EpiPresetKey } from '../epi/epiPresets';

export interface UnifiedQuizQuestion {
  id: string;
  title: string;
  chapterTag: string;
  stem: string;
  /** Exact 2-step chain below ut_epi_stage: [epiDesignNodeId, matchingStatsNodeId] */
  targetPath: [string, string];
  wrongHints: Record<string, string>;
  defaultWrongHint: string;
  successRubric: string[];
  statsPreset?: PresetKey;
  epiPreset?: EpiPresetKey;
}

export const UNIFIED_QUIZ_BANK: UnifiedQuizQuestion[] = [
  {
    id: 'uq_01_cc_matched',
    title: '吸烟与食管癌 93 对 1:1 匹配',
    chapterTag: '流病第6章 × 统计第8章',
    stem: '探讨吸烟与罕见病食管癌的关系，为 93 例确诊食管癌患者按同年龄、同性别 1:1 匹配 93 名健康对照，回顾既往吸烟史得到不一致对子 b = 6、c = 26。请先选流行病学设计，再选匹配的统计检验方法！',
    targetPath: ['ut_cc_design', 'ut_cc_matched_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：先选食管癌病例再配对照回顾吸烟史（由果及因），属于病例对照研究而非队列研究！',
      ut_rct_design: '排雷：不能出于科研目的强迫人吸烟（无伦理且未人为干预），属观察性病例对照研究。',
      ut_cc_unmatched_stat: '排雷：本题病例与对照已逐对 1:1 绑定，必须用配对 McNemar 检验与 OR = c/b，绝不可拆散按独立四格表算！',
      ut_cc_graded_stat: '排雷：题干是二分类暴露（吸烟/不吸烟）1:1 配对，不是多级暴露或分层混杂分析。',
    },
    defaultWrongHint: '第 1 步先判定流行病学设计（由果及因），第 2 步选与 1:1 匹配绑定的统计方法！',
    successRubric: [
      '① 流行病学：罕见病由果及因 → 病例对照研究（1:1 个体匹配控年龄/性别混杂，OR = c/b = 26/6 = 4.33）。',
      '② 医学统计学：b + c = 32 < 40 → 配对 McNemar 校正 χ² = 11.28（P < 0.001），与 OR 共用同一张配对四格表！',
    ],
    statsPreset: 'chi_mcnemar',
    epiPreset: 'cc_matched_mock_esoph',
  },
  {
    id: 'uq_02_rct_quant',
    title: '降压新药随机双盲平行对照（血压降幅）',
    chapterTag: '流病第7章 × 统计第6章',
    stem: '招募 200 例高血压患者随机双盲均分至新药组与阳性对照药组，服药 8 周后比较两组收缩压下降值（mmHg，连续定量正态资料）。请连选对应的流病设计与统计检验！',
    targetPath: ['ut_rct_design', 'ut_rct_quant_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：研究者人为随机分配药物治疗方案，属于【实验流行病学 (RCT)】而非自然观察的队列研究！',
      ut_rct_pair_stat: '排雷：200 例患者独立随机分入两组，彼此无配对或交叉关系，应选两独立样本 t / t′ 检验！',
      ut_rct_qual_stat: '排雷：结局指标是“收缩压下降值（mmHg）”连续定量变量，不是二分类有效/无效！',
    },
    defaultWrongHint: '先看是否人为随机施加干预（实验流行病学），再看结局是独立两组定量还是定性！',
    successRubric: [
      '① 流行病学：人为随机双盲干预病人 → 实验流行病学（平行 RCT，随机控混杂、双盲控信息偏倚、ITT 主分析）。',
      '② 医学统计学：两组独立定量结局 → 先 Levene 方差齐性检验，方差齐用两独立样本 t 检验，不齐用近似 t′ 检验！',
    ],
    statsPreset: 'ind_eq',
  },
  {
    id: 'uq_03_cohort_ci',
    title: '高胆固醇与冠心病 6 年前瞻队列',
    chapterTag: '流病第5章 × 统计第8章',
    stem: '纳入基线无冠心病的中年男性，按自然基线血脂分为高胆固醇组（424 人）和正常对照（454 人），前瞻随访 6 年分别新发冠心病 51 例和 16 例，欲验关联并算 RR 与 AR。请连选流病设计与统计法！',
    targetPath: ['ut_cohort_design', 'ut_cohort_stat'],
    wrongHints: {
      ut_rct_design: '排雷：血脂水平是受试者自然基线状态，未施加人为干预，属队列研究而非实验法！',
      ut_cc_design: '排雷：先排除已患病者、按暴露分组向前随访 6 年看发病（由因及果），是队列研究而非病例对照！',
      ut_desc_design: '排雷：设立暴露与非暴露对照并随访 6 年测新发病例算 RR，属分析性队列研究而非现况横断面！',
    },
    defaultWrongHint: '抓住“基线无病 → 按自然暴露分组 → 随访 6 年算新发与 RR”！',
    successRubric: [
      '① 流行病学：由因及果前瞻追踪 → 队列研究（算累积发病率 CI、RR = 3.41 判病因强度、AR = 8.50% 判公卫意义）。',
      '② 医学统计学：两组独立二分类发病结局 → 独立四格表 χ² 检验（χ² = 22.49, P < 0.001）+ Katz 95%CI（1.98~5.89，不含 1）。',
    ],
    statsPreset: 'chi_std',
    epiPreset: 'cohort_chol_chd',
  },
  {
    id: 'uq_04_screen_kappa',
    title: '糖化血红蛋白筛检与两位医师盲法重测',
    chapterTag: '流病第8章 × 统计第8章',
    stem: '评价一项糖化血红蛋白快筛工具：先与金标准对照算灵敏度/特异度及患病率 10% 时的 Bayes 阳性预测值，再由两位检验师盲法重测 685 份血样评价判读一致性。请连选流病模块与统计法！',
    targetPath: ['ut_screen_design', 'ut_screen_stat'],
    wrongHints: {
      ut_cc_design: '排雷：本题核心是评价一项快筛工具的真实性（Se/Sp）、预测值与重测一致性，属于筛检与诊断试验！',
      ut_desc_design: '排雷：有金标准对照评价工具准确度与重测信度，进入【筛检与诊断试验】分支！',
    },
    defaultWrongHint: '金标准对比 + Bayes 预测值 + 重测一致性评价 → 对应筛检与诊断试验链！',
    successRubric: [
      '① 流行病学：筛检评价三大维度（真实性 Se/Sp、Bayes 间接预测值 Pr+ = 22.2%、可靠性重测）。',
      '② 医学统计学：评价重测一致性必须用 Kappa 系数（0.72，中高一致），绝不能混用比较阳性率差异的 McNemar 检验！',
    ],
    statsPreset: 'chi_mc_eq',
    epiPreset: 'screen_hba1c_ppt',
  },
  {
    id: 'uq_05_desc_prev_ci',
    title: '社区成年人高血压分层抽样与总体患病率推断',
    chapterTag: '流病第4章 × 统计第4/5章',
    stem: '某市采用分层随机抽样调查 1,800 名常住成人，检出现患高血压 450 人（25.0%），现要推断全市总体高血压患病率的 95% 可信范围，并准备与年龄结构不同的外省比较。请连选流病设计与统计法！',
    targetPath: ['ut_desc_design', 'ut_desc_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：这是特定时点抽样查现患病例（测患病率），没有长期随访新发病例，属于现况研究！',
      ut_cc_design: '排雷：没有专门抽取病例组与对照组去追溯既往暴露，而是抽样估计全人群患病率！',
    },
    defaultWrongHint: '特定时点抽样估计全人群现患率 → 描述性现况调查 → 总体率 95%CI 与标化！',
    successRubric: [
      '① 流行病学：现况研究（分层随机抽样误差最小，核心指标是患病率而非发病率）。',
      '② 医学统计学：总体率 95%CI（正态近似 23.0%~27.0%）+ 跨省年龄构成不同须先做【标化率】控年龄混杂！',
    ],
    statsPreset: 'anemia',
    epiPreset: 'freq_mock_tb',
  },
  {
    id: 'uq_06_cc_unmatched',
    title: 'Doll & Hill 吸烟与肺癌非匹配研究',
    chapterTag: '流病第6章 × 统计第8章',
    stem: '在医院独立收集 709 例肺癌病例和 709 例非肺癌对照（未逐对匹配），回顾既往吸烟史（688/709 vs 650/709），欲检验暴露率差异并计算关联强度 OR 及 95%CI。请连选！',
    targetPath: ['ut_cc_design', 'ut_cc_unmatched_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：先选肺癌病人与非肺癌对照再回顾吸烟史（由果及因），是病例对照研究！',
      ut_cc_matched_stat: '排雷：病例与对照是独立抽选、未逐对配对的，应选非匹配独立四格表 χ² 与 OR = ad/bc！',
    },
    defaultWrongHint: '由果及因 + 非匹配独立抽选 → 独立四格表 χ² + OR = ad/bc！',
    successRubric: [
      '① 流行病学：非匹配病例对照研究（OR = ad/bc = 2.97，警惕医院对照的 Berkson 入院率偏倚与回忆偏倚）。',
      '② 医学统计学：n = 1418 且 T_min = 40 ≥ 5 → 独立四格表直接法 χ² = 19.13 (P < 0.01)，Miettinen 95%CI 不含 1！',
    ],
    statsPreset: 'chi_std',
    epiPreset: 'cc_doll_hill',
  },
  {
    id: 'uq_07_cc_stratified',
    title: '饮酒与食管癌按吸烟分层控混杂',
    chapterTag: '流病第6章 × 统计第8章',
    stem: '病例对照研究算出饮酒与食管癌粗 cOR = 4.35，怀疑吸烟起混杂作用，遂按吸烟与否分为两层，先做 Woolf 齐性检验再合并计算调整后 OR_MH 与总卡方。请连选！',
    targetPath: ['ut_cc_design', 'ut_cc_graded_stat'],
    wrongHints: {
      ut_cc_unmatched_stat: '排雷：粗表检验已完成，当前是要通过分层控制第三因素“吸烟”混杂，应选分层 Mantel-Haenszel 分支！',
      ut_cc_matched_stat: '排雷：不是设计阶段的 1:1 匹配，而是分析阶段的分层控制混杂！',
    },
    defaultWrongHint: '病例对照研究 + 分析阶段按第三因素切层控制混杂 → Mantel-Haenszel 分层！',
    successRubric: [
      '① 流行病学：病例对照分层分析（混杂是唯一可在分析阶段用统计方法补救的偏倚！）。',
      '② 医学统计学：先经 Woolf 齐性检验（同质才可合并，异质提示交互作用），再算 χ²_MH = 54.70、OR_MH = 4.05。',
    ],
    statsPreset: 'chi_rc',
    epiPreset: 'cc_stratified_alcohol',
  },
  {
    id: 'uq_08_rct_crossover',
    title: '慢性哮喘两药随机交叉对照（肺功能 FEV1）',
    chapterTag: '流病第7章 × 统计第6章',
    stem: '招募 36 例稳定期慢性哮喘患者，随机分两组先后试用 A 药与 B 药（两期之间设 4 周充分洗脱期），比较同一患者用 A 药与用 B 药后肺功能 FEV1（定量指标）的差值。请连选！',
    targetPath: ['ut_rct_design', 'ut_rct_pair_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：研究者人为随机分配 A/B 两药顺序，属于实验流行病学（交叉设计）！',
      ut_rct_quant_stat: '排雷：每位患者先后接受了 A、B 两种药形成自身配对差值，应用配对 t 检验而非两独立样本 t 检验！',
    },
    defaultWrongHint: '人为干预 + 自身交叉对照（带洗脱期）+ 定量指标差值！',
    successRubric: [
      '① 流行病学：实验流行病学交叉设计（必须设充分洗脱期防延滞效应，仅适用慢性稳定可复发疾病）。',
      '② 医学统计学：自身前后/交叉配对定量资料 → 配对样本均数 t 检验（ν = n - 1 = 35，前提是差值 d 近似正态）。',
    ],
    statsPreset: 'coffee',
  },
  {
    id: 'uq_09_rct_vaccine',
    title: '冻干水痘疫苗随机双盲现场保护率评价',
    chapterTag: '流病第7章 × 统计第8章',
    stem: '5,192 名健康儿童随机双盲接种水痘疫苗（2,593 人，发病 7 例）或对照疫苗（2,599 人，发病 37 例），欲检验两组发病率差异并计算保护率 PR = 81.04% 与效果指数 IE = 5.27。请连选！',
    targetPath: ['ut_rct_design', 'ut_rct_qual_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：研究者用随机数字表人为分配疫苗接种，属于实验流行病学（现场试验）！',
      ut_rct_quant_stat: '排雷：结局是“是否发水痘”二分类定性结局（发病率比较），不是定量均数比较！',
    },
    defaultWrongHint: '人为随机疫苗预防干预 + 比较两组发病率（定性结局）与保护率 PR！',
    successRubric: [
      '① 流行病学：实验流行病学现场试验（以健康个体为单位随机，核心指标为保护率 PR = 81.04% 与效果指数 IE = 5.27）。',
      '② 医学统计学：两组独立二分类发病率比较 → 独立四格表 χ²（或确切概率法，P < 0.001）+ 保护率 95%CI。',
    ],
    statsPreset: 'chi_std',
    epiPreset: 'rct_varicella_vaccine',
  },
  {
    id: 'uq_10_cc_graded',
    title: '每日吸烟支数 4 等级与肺癌剂量-反应分析',
    chapterTag: '流病第6章 × 统计第8章',
    stem: '病例对照研究将男性按每日吸烟支数分为 0 支、1~ 支、5~ 支、15~ 支四个有序等级（OR 依次为 1.00、8.10、11.52、17.93），欲检验总体差异并验证线性剂量-反应趋势。请连选！',
    targetPath: ['ut_cc_design', 'ut_cc_graded_stat'],
    wrongHints: {
      ut_cc_unmatched_stat: '排雷：本题暴露分为 4 个有序等级（2×4 列联表），不是普通 2×2 四格表！',
      ut_cohort_design: '排雷：由肺癌病例与对照回顾每日吸烟支数，属病例对照研究分级暴露分析！',
    },
    defaultWrongHint: '病例对照 + 多级有序暴露（2×4 表）+ 趋势 χ² 验证剂量-反应关系！',
    successRubric: [
      '① 流行病学：病例对照分级暴露分析（以最低暴露为参照算逐级 OR_i，剂量-反应强力支持因果关联）。',
      '② 医学统计学：R × C 列联表总体 χ²（43.15）+ Cochran-Armitage 线性趋势 χ²（40.01，ν = 1，P < 0.001）！',
    ],
    statsPreset: 'chi_rc',
    epiPreset: 'cc_graded_smoking',
  },
  {
    id: 'uq_11_rct_nnt',
    title: '降脂新药预防心梗 RCT（ARR 与 NNT 转化）',
    chapterTag: '流病第7章 × 统计第8章',
    stem: '随机双盲临床试验比较降脂新药组（1,000 例心梗 20 例）与安慰剂组（1,000 例心梗 45 例），不仅要看两组心梗发生率差异有无统计学意义，还要算出每多预防 1 例心梗需治疗多少人（NNT）。请连选！',
    targetPath: ['ut_rct_design', 'ut_rct_qual_stat'],
    wrongHints: {
      ut_cohort_design: '排雷：随机双盲给予新药或安慰剂，属于实验流行病学（RCT）！',
      ut_rct_quant_stat: '排雷：主要终点是“是否发生心梗”二分类定性结局，应用独立四格表 χ² + ARR/NNT！',
    },
    defaultWrongHint: '人为随机双盲药物试验 + 二分类心梗结局 + NNT！',
    successRubric: [
      '① 流行病学：随机对照临床试验（ARR = 4.5% - 2.0% = 2.5%，NNT = 1/0.025 = 40 人，直观量化临床效益）。',
      '② 医学统计学：独立四格表 χ² = 9.94（P = 0.0016 < 0.01），排除抽样误差。',
    ],
    statsPreset: 'chi_std',
    epiPreset: 'rct_varicella_vaccine',
  },
  {
    id: 'uq_12_cohort_smr',
    title: '吸烟与肺癌/心血管病队列（RR vs AR 辨析）',
    chapterTag: '流病第5章 × 统计第8章',
    stem: '追踪大型吸烟队列数十年，发现吸烟对肺癌 RR = 10.7、AR = 45.43/10万人年，而对心血管病 RR = 1.74、AR = 126.43/10万人年，需结合显著性检验与 95%CI 评价病因与公卫价值。请连选！',
    targetPath: ['ut_cohort_design', 'ut_cohort_stat'],
    wrongHints: {
      ut_cc_design: '排雷：能直接计算发病率、RR 和 AR 的是由因及果的队列研究，病例对照无法直接算 AR！',
      ut_rct_design: '排雷：吸烟属于自然暴露而非研究者施加的干预，属观察性队列研究。',
    },
    defaultWrongHint: '自然暴露长期追踪 + 直接算 RR（病因学）与 AR（公卫意义）！',
    successRubric: [
      '① 流行病学：队列研究（一因多果；RR 看病因学强度，AR/PAR 看戒烟带来的公共卫生减病量）。',
      '② 医学统计学：显著性 χ² 检验与 RR 95%CI（不含 1）排除抽样误差，为公卫政策提供统计背书。',
    ],
    statsPreset: 'chi_std',
    epiPreset: 'cohort_smoke_cvd',
  },
];
