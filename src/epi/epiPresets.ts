// 14 Classic Epidemiology Presets verified directly from FJMU 7 PPTs,
// Shen Hongbing 9th Ed. Textbook, and 模拟试题.pdf

import type {
  CohortInput,
  CombinedTableInput,
  DiseaseFreqInput,
  EpiValidatorMode,
  GradedLevel,
  RctInput,
  ScreeningInput,
  Stratum2x2,
} from './epiMath';

export type EpiPresetKey =
  | 'freq_mock_tb'
  | 'freq_ppt_covid'
  | 'freq_ppt_h1n1'
  | 'cohort_smoke_lung'
  | 'cohort_smoke_cvd'
  | 'cohort_chol_chd'
  | 'cc_doll_hill'
  | 'cc_matched_ppt'
  | 'cc_matched_mock_esoph'
  | 'cc_stratified_alcohol'
  | 'cc_graded_smoking'
  | 'rct_varicella_vaccine'
  | 'screen_hba1c_ppt'
  | 'combined_ob_oa_ppt';

export interface EpiPresetSpec {
  key: EpiPresetKey;
  mode: EpiValidatorMode;
  ccSubMode?: 'unmatched' | 'matched' | 'stratified' | 'graded';
  combinedSubMode?: 'table' | 'formula';
  shortLabel: string;
  sourceTag: string;
  title: string;
  description: string;
  freq?: DiseaseFreqInput;
  cohort?: CohortInput;
  unmatchedCC?: { a: number; b: number; c: number; d: number };
  matchedCC?: { a: number; b: number; c: number; d: number };
  stratifiedCC?: Stratum2x2[];
  gradedCC?: GradedLevel[];
  rct?: RctInput;
  screening?: ScreeningInput;
  combinedTable?: CombinedTableInput;
}

export const EPI_PRESETS: Record<EpiPresetKey, EpiPresetSpec> = {
  freq_mock_tb: {
    key: 'freq_mock_tb',
    mode: 'freq',
    shortLabel: '模拟试题·肺结核发病率',
    sourceTag: '模拟试题 P4 第3题',
    title: '某地 1961 年肺结核发病率（剔除旧病例防坑题）',
    description:
      '年初人口 100,000，年末人口 120,000；该年共死亡 1,000 人，共发现 300 名肺结核（其中 250 名为 1961 年前诊断），死于肺结核 10 名。',
    freq: {
      startPop: 100000,
      endPop: 120000,
      totalFoundCases: 300,
      oldCases: 250,
      totalDeaths: 1000,
      diseaseDeaths: 10,
    },
  },
  freq_ppt_covid: {
    key: 'freq_ppt_covid',
    mode: 'freq',
    shortLabel: 'PPT·死亡率 vs 病死率',
    sourceTag: '02 疾病的分布 P28',
    title: '某地 10 万人新冠肺炎死亡率 vs 病死率对比',
    description: '某地人口 10 万人，某年新发 1 万人，600 人死于该病，直观区分某病死亡率（0.6%）与病死率（6%）。',
    freq: {
      startPop: 100000,
      endPop: 100000,
      totalFoundCases: 10000,
      oldCases: 0,
      totalDeaths: 600,
      diseaseDeaths: 600,
    },
  },
  freq_ppt_h1n1: {
    key: 'freq_ppt_h1n1',
    mode: 'freq',
    shortLabel: 'PPT·甲型H1N1发病率',
    sourceTag: '02 疾病的分布 P13',
    title: '2009 年某市甲型 H1N1 发病率（比例基数 /10万）',
    description: '2009 年某市平均人口 6,195,700 人，当年新发甲型 H1N1 病例 476 例（发病率 = 7.68/10万）。',
    freq: {
      startPop: 6195700,
      endPop: 6195700,
      totalFoundCases: 476,
      oldCases: 0,
      totalDeaths: 0,
      diseaseDeaths: 0,
    },
  },
  cohort_smoke_lung: {
    key: 'cohort_smoke_lung',
    mode: 'cohort',
    shortLabel: 'PPT·吸烟与肺癌(RR=10.7)',
    sourceTag: '04 队列研究 P58',
    title: '吸烟与肺癌人年队列（病因学意义 RR 极大）',
    description: '每 10 万人年：吸烟者肺癌 50.12、非吸烟者 4.69 → RR = 10.7（病因学意义强），AR = 45.43/10万人年。',
    cohort: {
      mode: 'id',
      a: 50.12,
      b: 0,
      c: 4.69,
      d: 0,
      py1: 100000,
      py0: 100000,
      customPe: 0.5,
    },
  },
  cohort_smoke_cvd: {
    key: 'cohort_smoke_cvd',
    mode: 'cohort',
    shortLabel: 'PPT·吸烟与心血管(AR大)',
    sourceTag: '04 队列研究 P58',
    title: '吸烟与心血管病队列（公共卫生意义 AR 极大）',
    description: '每 10 万人年：吸烟者 296.75、非吸烟者 170.32 → RR 仅 1.74，但 AR = 126.43/10万人年远超肺癌，戒烟公共卫生获益最大。',
    cohort: {
      mode: 'id',
      a: 296.75,
      b: 0,
      c: 170.32,
      d: 0,
      py1: 100000,
      py0: 100000,
      customPe: 0.5,
    },
  },
  cohort_chol_chd: {
    key: 'cohort_chol_chd',
    mode: 'cohort',
    shortLabel: 'PPT·高胆固醇与冠心病',
    sourceTag: '04 队列研究 P63',
    title: '40~59 岁男子高胆固醇（>245 vs <210 mg/dl）6 年冠心病队列',
    description: '固定队列累积发病率：高胆固醇组 51/424（12.03%），低胆固醇对照组 16/454（3.52%），RR = 3.41。',
    cohort: {
      mode: 'ci',
      a: 51,
      b: 373,
      c: 16,
      d: 438,
    },
  },
  cc_doll_hill: {
    key: 'cc_doll_hill',
    mode: 'case_control',
    ccSubMode: 'unmatched',
    shortLabel: 'PPT·Doll&Hill 吸烟肺癌',
    sourceTag: '05 病例对照研究 P62',
    title: 'Doll & Hill (1956) 吸烟与肺癌非匹配病例对照研究',
    description: '病例组吸烟 688/709、对照组吸烟 650/709 → χ² = 19.13 (P < 0.01)，OR = 2.97，95%CI = 1.82 ~ 4.85。',
    unmatchedCC: { a: 688, b: 650, c: 21, d: 59 },
  },
  cc_matched_ppt: {
    key: 'cc_matched_ppt',
    mode: 'case_control',
    ccSubMode: 'matched',
    shortLabel: 'PPT·1:1 配对吸烟肺癌',
    sourceTag: '05 病例对照研究 P64',
    title: '男性吸烟与肺癌 1:1 配对病例对照（OR = c / b = 8.71）',
    description: '共 1,357 对：a=1287，b(对照+/病例-)=7，c(病例+/对照-)=61，d=2 → χ² = 42.88，OR = 61/7 = 8.71，95%CI = 4.56 ~ 16.66。',
    matchedCC: { a: 1287, b: 7, c: 61, d: 2 },
  },
  cc_matched_mock_esoph: {
    key: 'cc_matched_mock_esoph',
    mode: 'case_control',
    ccSubMode: 'matched',
    shortLabel: '模拟试题·93对食管癌OR',
    sourceTag: '模拟试题 P4 第4题',
    title: '吸烟与食管癌 1:1 匹配病例对照（93 对，反推 b = 6）',
    description: '共 93 对：均吸烟 a=55，均不吸烟 d=6，病例有/对照无 c=26 ⇒ 反推对照有/病例无 b = 93-55-6-26 = 6 ⇒ OR = 26/6 = 4.33。',
    matchedCC: { a: 55, b: 6, c: 26, d: 6 },
  },
  cc_stratified_alcohol: {
    key: 'cc_stratified_alcohol',
    mode: 'case_control',
    ccSubMode: 'stratified',
    shortLabel: 'PPT·饮酒食管癌分层MH',
    sourceTag: '05 病例对照研究 P69-P71',
    title: '饮酒与食管癌关系按吸烟分层（Mantel-Haenszel 混杂核验）',
    description: '粗 cOR = 4.35；按吸烟分层后不吸烟 OR_1 = 4.51、吸烟 OR_2 = 3.70，合并 OR_MH = 4.05（χ²_MH = 54.70），吸烟起弱正混杂。',
    stratifiedCC: [
      { name: '不吸烟层', a: 62, b: 207, c: 16, d: 241 },
      { name: '吸烟层', a: 102, b: 190, c: 20, d: 138 },
    ],
  },
  cc_graded_smoking: {
    key: 'cc_graded_smoking',
    mode: 'case_control',
    ccSubMode: 'graded',
    shortLabel: 'PPT·吸烟支数剂量反应',
    sourceTag: '05 病例对照研究 P66',
    title: '男性每日吸烟支数与肺癌分级暴露分析（趋势 χ² = 40.01）',
    description: '0 支(2/27)为参照，1~ 支 OR=8.10，5~ 支 OR=11.52，15~ 支 OR=17.93，总体 χ²=43.15，趋势 χ²=40.01 (P < 0.001)。',
    gradedCC: [
      { label: '0 支/日 (参照)', score: 0, cases: 2, controls: 27 },
      { label: '1~ 支/日', score: 1, cases: 33, controls: 55 },
      { label: '5~ 支/日', score: 2, cases: 250, controls: 293 },
      { label: '15~ 支/日', score: 3, cases: 364, controls: 274 },
    ],
  },
  rct_varicella_vaccine: {
    key: 'rct_varicella_vaccine',
    mode: 'rct',
    shortLabel: 'PPT·水痘疫苗现场试验',
    sourceTag: '06 实验流行病学 P75-P76',
    title: '冻干水痘减毒活疫苗随机双盲对照现场试验（PR = 81.04%）',
    description: '试验组 2,593 人发病 7 例（2.70‰），对照组 2,599 人发病 37 例（14.24‰）→ 保护率 PR = 81.04%，效果指数 IE = 5.27。',
    rct: {
      expEvents: 7,
      expTotal: 2593,
      ctrlEvents: 37,
      ctrlTotal: 2599,
      outcomeType: 'adverse',
    },
  },
  screen_hba1c_ppt: {
    key: 'screen_hba1c_ppt',
    mode: 'screening',
    shortLabel: 'PPT·糖化血红蛋白筛检',
    sourceTag: '07 筛检 P47-P49',
    title: '糖化血红蛋白筛查糖尿病（真实性 + Kappa + Bayes 预测值）',
    description: 'TP=250, FP=125, FN=50, TN=260（Se=83.3%, Sp=67.5%, Youden=0.51, +LR=2.56）；重测 Kappa=0.72；患病率 10% 时 Pr+=22.2%, Pr-=97.3%。',
    screening: {
      tp: 250,
      fp: 125,
      fn: 50,
      tn: 260,
      prevalence: 0.1,
      relA: 300,
      relB: 20,
      relC: 75,
      relD: 290,
    },
  },
  combined_ob_oa_ppt: {
    key: 'combined_ob_oa_ppt',
    mode: 'combined',
    combinedSubMode: 'table',
    shortLabel: 'PPT·OB+OA 联合筛大肠癌',
    sourceTag: '07 筛检 P63-P64 表7-2',
    title: '粪便隐血(OB) + 隐白蛋白(OA) 串联 vs 并联筛检大肠癌',
    description: '串联：Se 降至 36.00%，Sp 升至 97.78%；并联：Se 升至 92.00%，Sp 降至 76.67%。',
    combinedTable: {
      p10: 19,
      n10: 3,
      p01: 23,
      n01: 16,
      p11: 27,
      n11: 2,
      p00: 6,
      n00: 69,
      prevalence: 0.05,
      test1Name: '粪便隐血 (OB)',
      test2Name: '粪便隐白蛋白 (OA)',
    },
  },
};

export const EPI_PRESET_LIST: EpiPresetSpec[] = Object.values(EPI_PRESETS);
