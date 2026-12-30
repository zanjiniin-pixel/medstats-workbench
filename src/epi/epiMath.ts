// Exact Epidemiology Calculation Engine (Ch 2, 4, 5, 6, 7, 8)
// Strictly aligned to Shen Hongbing 《流行病学》9th Ed. & FJMU 7 Lecture PPTs

import { MathLib } from '../stats/mathLib';

export type EpiValidatorMode =
  | 'freq'
  | 'cohort'
  | 'case_control'
  | 'rct'
  | 'screening'
  | 'combined';

export function classifyMonsonStrength(ratio: number): {
  grade: string;
  direction: string;
  badgeCls: string;
} {
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return { grade: '无法计算', direction: '存在零格', badgeCls: 'bg-slate-100 text-slate-600' };
  }
  if (ratio >= 0.9 && ratio <= 1.1) {
    return { grade: '无关联', direction: '零效应附近', badgeCls: 'bg-slate-100 text-slate-700' };
  }
  const isRisk = ratio > 1;
  const eff = isRisk ? ratio : 1 / ratio;
  const dir = isRisk ? '正关联（危险因素）' : '负关联（保护因素）';
  if (eff >= 10) {
    return {
      grade: '很强关联',
      direction: dir,
      badgeCls: isRisk ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800',
    };
  }
  if (eff >= 3.0) {
    return {
      grade: '强关联',
      direction: dir,
      badgeCls: isRisk ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800',
    };
  }
  if (eff >= 1.5) {
    return {
      grade: '中等关联',
      direction: dir,
      badgeCls: isRisk ? 'bg-amber-100 text-amber-900' : 'bg-teal-100 text-teal-800',
    };
  }
  return {
    grade: '弱关联',
    direction: dir,
    badgeCls: 'bg-sky-50 text-sky-800',
  };
}

export function formatRateAuto(rate: number): {
  text: string;
  per100: string;
  per1k: string;
  per10k: string;
  per100k: string;
} {
  if (!Number.isFinite(rate) || rate < 0) {
    return { text: '—', per100: '—', per1k: '—', per10k: '—', per100k: '—' };
  }
  const per100 = `${(rate * 100).toFixed(2)}%`;
  const per1k = `${(rate * 1000).toFixed(2)}‰`;
  const per10k = `${(rate * 10000).toFixed(2)}/万`;
  const per100k = `${(rate * 100000).toFixed(2)}/10万`;
  let text = per100;
  if (rate === 0) text = '0.00%';
  else if (rate < 0.0001) text = per100k;
  else if (rate < 0.001) text = per10k;
  else if (rate < 0.01) text = per1k;
  return { text, per100, per1k, per10k, per100k };
}

/* ============================================================================
 * Mode 1: Disease Frequency Measures (Ch 2)
 * ========================================================================== */

export interface DiseaseFreqInput {
  startPop: number;
  endPop: number;
  totalFoundCases: number;
  oldCases: number;
  totalDeaths: number;
  diseaseDeaths: number;
  susceptibleContacts?: number;
  secondaryCases?: number;
  followUpTotal?: number;
  followUpAlive?: number;
  durationYearsInput?: number;
  scaleBase?: 100 | 1000 | 10000 | 100000;
}

export interface DiseaseFreqResult {
  avgPop: number;
  newCases: number;
  oldCases: number;
  totalFoundCases: number;
  incidenceRate: number;
  prevalenceRate: number;
  crudeMortalityRate: number;
  diseaseMortalityRate: number;
  caseFatalityRate: number;
  secondaryAttackRate: number | null;
  survivalRate: number | null;
  estimatedDuration: number | null;
  warnings: string[];
  examTemplate: string;
}

export function calcDiseaseFrequency(input: DiseaseFreqInput): DiseaseFreqResult {
  const avgPop = (input.startPop + input.endPop) / 2;
  const newCases = Math.max(0, input.totalFoundCases - input.oldCases);
  const incidenceRate = avgPop > 0 ? newCases / avgPop : 0;
  const prevalenceRate = avgPop > 0 ? input.totalFoundCases / avgPop : 0;
  const crudeMortalityRate = avgPop > 0 ? input.totalDeaths / avgPop : 0;
  const diseaseMortalityRate = avgPop > 0 ? input.diseaseDeaths / avgPop : 0;
  const caseFatalityRate =
    input.totalFoundCases > 0 ? input.diseaseDeaths / input.totalFoundCases : 0;
  const secondaryAttackRate =
    input.susceptibleContacts && input.susceptibleContacts > 0 && input.secondaryCases !== undefined
      ? input.secondaryCases / input.susceptibleContacts
      : null;
  const survivalRate =
    input.followUpTotal && input.followUpTotal > 0 && input.followUpAlive !== undefined
      ? input.followUpAlive / input.followUpTotal
      : null;
  const estimatedDuration =
    incidenceRate > 0 && prevalenceRate > 0 ? prevalenceRate / incidenceRate : null;

  const warnings: string[] = [];
  if (input.oldCases > 0) {
    warnings.push(
      `【排雷】共发现 ${input.totalFoundCases} 例中含既往旧病例 ${input.oldCases} 例：算发病率分子必须扣除旧病例（仅取新发 ${newCases} 例）；算患病率分子则包含新旧病例共 ${input.totalFoundCases} 例。`
    );
  }
  if (input.startPop !== input.endPop) {
    warnings.push(
      `【分母规范】年初人口 ${input.startPop}、年末人口 ${input.endPop}，采用年平均人口数 (${input.startPop} + ${input.endPop}) / 2 = ${avgPop} 作为分母。`
    );
  }
  if (input.diseaseDeaths > 0 && input.totalFoundCases > 0) {
    warnings.push(
      `【死亡率 vs 病死率】某病死亡率分母为同期平均人口（${avgPop}），病死率分母为同期该病患者数（${input.totalFoundCases}），切勿混用。`
    );
  }

  const incFmt = formatRateAuto(incidenceRate);
  const prevFmt = formatRateAuto(prevalenceRate);
  const dmFmt = formatRateAuto(diseaseMortalityRate);
  const cfrFmt = formatRateAuto(caseFatalityRate);

  const examTemplate = [
    `1. 确定分母（同期平均人口数）：(${input.startPop} + ${input.endPop}) / 2 = ${avgPop} 人。`,
    `2. 确定分子：新发病例数 = ${input.totalFoundCases} - ${input.oldCases} = ${newCases} 例；现患（新旧）病例数 = ${input.totalFoundCases} 例。`,
    `3. 计算结果：`,
    `   - 发病率 = ${newCases} / ${avgPop} = ${incFmt.per10k}（${incFmt.per100k} / ${incFmt.per1k}）；`,
    `   - 患病率 = ${input.totalFoundCases} / ${avgPop} = ${prevFmt.per10k}（${prevFmt.per100}）；`,
    `   - 粗死亡率 = ${input.totalDeaths} / ${avgPop} = ${formatRateAuto(crudeMortalityRate).per1k}；`,
    `   - 某病死亡率 = ${input.diseaseDeaths} / ${avgPop} = ${dmFmt.per100k}（${dmFmt.per100}）；`,
    `   - 病死率 = ${input.diseaseDeaths} / ${input.totalFoundCases} × 100% = ${cfrFmt.per100}。`,
  ].join('\n');

  return {
    avgPop,
    newCases,
    oldCases: input.oldCases,
    totalFoundCases: input.totalFoundCases,
    incidenceRate,
    prevalenceRate,
    crudeMortalityRate,
    diseaseMortalityRate,
    caseFatalityRate,
    secondaryAttackRate,
    survivalRate,
    estimatedDuration,
    warnings,
    examTemplate,
  };
}

/* ============================================================================
 * Mode 2: Cohort Study (Ch 5) - Fixed (CI) & Dynamic Person-Time (ID)
 * ========================================================================== */

export interface CohortInput {
  mode: 'ci' | 'id';
  /** Exposed cases */
  a: number;
  /** Exposed non-cases (ci mode) */
  b: number;
  /** Unexposed cases */
  c: number;
  /** Unexposed non-cases (ci mode) */
  d: number;
  /** Exposed person-years (id mode) */
  py1?: number;
  /** Unexposed person-years (id mode) */
  py0?: number;
  /** Optional population exposure proportion Pe in (0, 1); defaults to n1/(n1+n0) */
  customPe?: number | null;
  /** Optional SMR inputs */
  smrObserved?: number | null;
  smrExpected?: number | null;
}

export interface CohortResult {
  mode: 'ci' | 'id';
  n1: number;
  n0: number;
  total: number;
  ie: number;
  i0: number;
  it: number;
  peUsed: number;
  rr: number;
  rrCiKatz: [number, number];
  rrCiMiettinen: [number, number];
  ar: number;
  arPercent: number;
  par: number;
  parPercent: number;
  parPercentByPe: number;
  chi2: number;
  pValue: number;
  strength: ReturnType<typeof classifyMonsonStrength>;
  smr: number | null;
  examTemplate: string;
}

export function calcCohort(input: CohortInput): CohortResult {
  const { mode, a, b, c, d } = input;
  const n1 = mode === 'ci' ? a + b : Math.max(0, input.py1 ?? 0);
  const n0 = mode === 'ci' ? c + d : Math.max(0, input.py0 ?? 0);
  const total = n1 + n0;

  const ie = n1 > 0 ? a / n1 : 0;
  const i0 = n0 > 0 ? c / n0 : 0;
  const peSample = total > 0 ? n1 / total : 0;
  const peUsed =
    input.customPe !== null && input.customPe !== undefined && input.customPe > 0 && input.customPe < 1
      ? input.customPe
      : peSample;

  const it =
    input.customPe !== null && input.customPe !== undefined && input.customPe > 0 && input.customPe < 1
      ? peUsed * ie + (1 - peUsed) * i0
      : total > 0
        ? (a + c) / total
        : 0;

  const rr = i0 > 0 ? ie / i0 : NaN;
  const ar = ie - i0;
  const arPercent = ie > 0 ? ((ie - i0) / ie) * 100 : NaN;
  const par = it - i0;
  const parPercent = it > 0 ? ((it - i0) / it) * 100 : NaN;
  const parPercentByPe =
    Number.isFinite(rr) && peUsed * (rr - 1) + 1 > 0
      ? ((peUsed * (rr - 1)) / (peUsed * (rr - 1) + 1)) * 100
      : NaN;

  // Significance test
  let chi2 = 0;
  if (mode === 'ci') {
    const m1 = a + c;
    const m0 = b + d;
    const den = n1 * n0 * m1 * m0;
    chi2 = den > 0 ? (total * Math.pow(a * d - b * c, 2)) / den : 0;
  } else {
    const m1 = a + c;
    const expA = total > 0 ? m1 * (n1 / total) : 0;
    const varA = total > 0 ? m1 * (n1 / total) * (n0 / total) : 0;
    chi2 = varA > 0 ? Math.pow(a - expA, 2) / varA : 0;
  }
  const pValue = chi2 > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(chi2, 1)) : 1;

  // Exact 95% CI
  let rrCiKatz: [number, number] = [NaN, NaN];
  if (Number.isFinite(rr) && rr > 0 && a > 0 && c > 0) {
    const varLnRR =
      mode === 'ci'
        ? Math.max(0, 1 / a - 1 / n1 + 1 / c - 1 / n0)
        : 1 / a + 1 / c;
    const se = Math.sqrt(varLnRR);
    const lnRR = Math.log(rr);
    rrCiKatz = [Math.exp(lnRR - 1.96 * se), Math.exp(lnRR + 1.96 * se)];
  }
  let rrCiMiettinen: [number, number] = [NaN, NaN];
  if (Number.isFinite(rr) && rr > 0 && chi2 > 0) {
    const expo = 1.96 / Math.sqrt(chi2);
    const v1 = Math.pow(rr, 1 - expo);
    const v2 = Math.pow(rr, 1 + expo);
    rrCiMiettinen = [Math.min(v1, v2), Math.max(v1, v2)];
  }

  const smr =
    input.smrObserved !== null &&
    input.smrObserved !== undefined &&
    input.smrExpected !== null &&
    input.smrExpected !== undefined &&
    input.smrExpected > 0
      ? input.smrObserved / input.smrExpected
      : null;

  const strength = classifyMonsonStrength(rr);
  const unitName = mode === 'ci' ? '累积发病率 (CI)' : '发病密度 (ID)';
  const ciIncludes1 = rrCiKatz[0] <= 1 && rrCiKatz[1] >= 1;

  const examTemplate = [
    `1. 分别计算暴露组与非暴露组${unitName}：`,
    `   - I_e = ${a} / ${n1} = ${formatRateAuto(ie).text}；I_0 = ${c} / ${n0} = ${formatRateAuto(i0).text}；I_t = ${formatRateAuto(it).text}。`,
    `2. 关联强度与显著性检验：`,
    `   - RR = I_e / I_0 = ${Number.isFinite(rr) ? rr.toFixed(2) : '—'}（95%CI：${Number.isFinite(rrCiKatz[0]) ? `${rrCiKatz[0].toFixed(2)} ~ ${rrCiKatz[1].toFixed(2)}` : '—'}），χ² = ${chi2.toFixed(2)}，P ${MathLib.fmtP(pValue)}。`,
    `   - 属${strength.grade}（${strength.direction}），95%CI ${ciIncludes1 ? '包含 1，暂无统计学意义' : '不包含 1，具有统计学意义'}。`,
    `3. 公共卫生学意义指标：`,
    `   - AR = I_e - I_0 = ${formatRateAuto(Math.abs(ar)).text}${ar < 0 ? '（减少）' : ''}；AR% (EF) = ${Number.isFinite(arPercent) ? arPercent.toFixed(2) : '—'}%；`,
    `   - PAR = I_t - I_0 = ${formatRateAuto(Math.abs(par)).text}；PAR% = ${Number.isFinite(parPercent) ? parPercent.toFixed(2) : '—'}%（按暴露比例 P_e = ${(peUsed * 100).toFixed(1)}%）。`,
  ].join('\n');

  return {
    mode,
    n1,
    n0,
    total,
    ie,
    i0,
    it,
    peUsed,
    rr,
    rrCiKatz,
    rrCiMiettinen,
    ar,
    arPercent,
    par,
    parPercent,
    parPercentByPe,
    chi2,
    pValue,
    strength,
    smr,
    examTemplate,
  };
}

/* ============================================================================
 * Mode 3: Case-Control Study (Ch 6) - Unmatched / 1:1 Matched / Stratified / Graded
 * ========================================================================== */

export interface UnmatchedCCResult {
  a: number;
  b: number;
  c: number;
  d: number;
  n1: number;
  n0: number;
  m1: number;
  m0: number;
  t: number;
  caseExpRate: number;
  ctrlExpRate: number;
  tMin: number;
  chi2Method: 'pearson' | 'yates' | 'fisher';
  chi2Pearson: number;
  chi2Yates: number;
  chi2Used: number;
  pValue: number;
  pFisher: number;
  or: number;
  ciWoolf: [number, number];
  ciMiettinen: [number, number];
  strength: ReturnType<typeof classifyMonsonStrength>;
  examTemplate: string;
}

export function calcUnmatchedCaseControl(
  a: number,
  b: number,
  c: number,
  d: number
): UnmatchedCCResult {
  const n1 = a + b;
  const n0 = c + d;
  const m1 = a + c;
  const m0 = b + d;
  const t = a + b + c + d;
  const caseExpRate = m1 > 0 ? a / m1 : 0;
  const ctrlExpRate = m0 > 0 ? b / m0 : 0;

  const tVals =
    t > 0 ? [(n1 * m1) / t, (n1 * m0) / t, (n0 * m1) / t, (n0 * m0) / t] : [0];
  const tMin = Math.min(...tVals);

  const den = n1 * n0 * m1 * m0;
  const adMinusBc = a * d - b * c;
  const chi2Pearson = den > 0 ? (t * adMinusBc * adMinusBc) / den : 0;
  const chi2Yates =
    den > 0 ? (t * Math.pow(Math.max(0, Math.abs(adMinusBc) - t / 2), 2)) / den : 0;
  const fisher =
    t > 0 && t <= 5000 && Number.isInteger(a) && Number.isInteger(b) && Number.isInteger(c) && Number.isInteger(d)
      ? MathLib.fisher2x2(a, b, c, d).pTwo
      : NaN;

  let chi2Method: 'pearson' | 'yates' | 'fisher' = 'pearson';
  let chi2Used = chi2Pearson;
  let pValue = chi2Pearson > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(chi2Pearson, 1)) : 1;
  if (t < 40 || tMin < 1) {
    chi2Method = 'fisher';
    pValue = Number.isFinite(fisher) ? fisher : pValue;
  } else if (tMin < 5) {
    chi2Method = 'yates';
    chi2Used = chi2Yates;
    pValue = chi2Yates > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(chi2Yates, 1)) : 1;
  }

  const or = b * c > 0 ? (a * d) / (b * c) : NaN;
  let ciWoolf: [number, number] = [NaN, NaN];
  if (a > 0 && b > 0 && c > 0 && d > 0) {
    const se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d);
    const lnOr = Math.log(or);
    ciWoolf = [Math.exp(lnOr - 1.96 * se), Math.exp(lnOr + 1.96 * se)];
  }
  let ciMiettinen: [number, number] = [NaN, NaN];
  if (Number.isFinite(or) && or > 0 && chi2Pearson > 0) {
    const expo = 1.96 / Math.sqrt(chi2Pearson);
    const v1 = Math.pow(or, 1 - expo);
    const v2 = Math.pow(or, 1 + expo);
    ciMiettinen = [Math.min(v1, v2), Math.max(v1, v2)];
  }

  const strength = classifyMonsonStrength(or);
  const includes1 = ciWoolf[0] <= 1 && ciWoolf[1] >= 1;

  const examTemplate = [
    `1. 整理非匹配四格表：病例组暴露率 = ${a}/${m1} = ${(caseExpRate * 100).toFixed(1)}%，对照组暴露率 = ${b}/${m0} = ${(ctrlExpRate * 100).toFixed(1)}%。`,
    `2. 关联性检验（n = ${t}，T_min = ${tMin.toFixed(2)}，选用${chi2Method === 'pearson' ? '四格表 χ² 直接法' : chi2Method === 'yates' ? '连续性校正 χ² 法' : 'Fisher 确切概率法'}）：`,
    `   - χ² = ${chi2Used.toFixed(2)}，ν = 1，P ${MathLib.fmtP(pValue)}。`,
    `3. 关联强度 OR 及 95%CI：`,
    `   - OR = (a·d)/(b·c) = (${a}×${d})/(${b}×${c}) = ${Number.isFinite(or) ? or.toFixed(2) : '—'}（${strength.grade}，${strength.direction}）；`,
    `   - Miettinen 卡方值法 95%CI：${Number.isFinite(ciMiettinen[0]) ? `${ciMiettinen[0].toFixed(2)} ~ ${ciMiettinen[1].toFixed(2)}` : '—'}；`,
    `   - Woolf 自然对数法 95%CI：${Number.isFinite(ciWoolf[0]) ? `${ciWoolf[0].toFixed(2)} ~ ${ciWoolf[1].toFixed(2)}` : '—'}（通常略宽于 Miettinen 法）。`,
    `4. 专业结论：95%CI ${includes1 ? '包含 1，尚不能认为该暴露与疾病存在统计学关联' : `不包含 1，提示该暴露因素为疾病的${or > 1 ? '危险因素' : '保护因素'}`}。`,
  ].join('\n');

  return {
    a,
    b,
    c,
    d,
    n1,
    n0,
    m1,
    m0,
    t,
    caseExpRate,
    ctrlExpRate,
    tMin,
    chi2Method,
    chi2Pearson,
    chi2Yates,
    chi2Used,
    pValue,
    pFisher: fisher,
    or,
    ciWoolf,
    ciMiettinen,
    strength,
    examTemplate,
  };
}

export interface MatchedCCResult {
  /** a: case+, ctrl+; b: ctrl+, case-; c: case+, ctrl-; d: case-, ctrl- (Textbook/PPT P63 exact order!) */
  a: number;
  b: number;
  c: number;
  d: number;
  totalPairs: number;
  discordant: number;
  useYates: boolean;
  chi2Plain: number;
  chi2Yates: number;
  chi2Used: number;
  pValue: number;
  pExactBinom: number;
  or: number;
  ciMiettinen: [number, number];
  ciWoolf: [number, number];
  strength: ReturnType<typeof classifyMonsonStrength>;
  examTemplate: string;
}

/**
 * 1:1 Individual Matched Case-Control Study
 * STRICTLY follows Shen Hongbing 9th Ed. & FJMU PPT P63-P64 table orientation:
 *   Rows = Controls (+ / -), Columns = Cases (+ / -)
 *   a = both exposed, b = control exposed & case unexposed,
 *   c = case exposed & control unexposed, d = both unexposed
 *   => OR = c / b
 */
export function calcMatchedCaseControl(
  a: number,
  b: number,
  c: number,
  d: number
): MatchedCCResult {
  const totalPairs = a + b + c + d;
  const discordant = b + c;
  const useYates = discordant > 0 && discordant < 40;
  const chi2Plain = discordant > 0 ? Math.pow(b - c, 2) / discordant : 0;
  const chi2Yates =
    discordant > 0 ? Math.pow(Math.max(0, Math.abs(b - c) - 1), 2) / discordant : 0;
  const chi2Used = useYates ? chi2Yates : chi2Plain;
  const pValue = chi2Used > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(chi2Used, 1)) : 1;
  const pExactBinom =
    Number.isInteger(b) && Number.isInteger(c) && discordant <= 2000
      ? MathLib.binomTwoSided(b, c)
      : pValue;

  const or = b > 0 ? c / b : NaN;

  let ciMiettinen: [number, number] = [NaN, NaN];
  if (Number.isFinite(or) && or > 0 && chi2Plain > 0) {
    const expo = 1.96 / Math.sqrt(chi2Plain);
    const v1 = Math.pow(or, 1 - expo);
    const v2 = Math.pow(or, 1 + expo);
    ciMiettinen = [Math.min(v1, v2), Math.max(v1, v2)];
  }
  let ciWoolf: [number, number] = [NaN, NaN];
  if (b > 0 && c > 0) {
    const se = Math.sqrt(1 / b + 1 / c);
    const lnOr = Math.log(or);
    ciWoolf = [Math.exp(lnOr - 1.96 * se), Math.exp(lnOr + 1.96 * se)];
  }

  const strength = classifyMonsonStrength(or);
  const examTemplate = [
    `1. 整理 1:1 配对四格表（共 ${totalPairs} 对，按教材/PPT 行=对照、列=病例）：`,
    `   - 均暴露 a = ${a}，对照暴露/病例未暴露 b = ${b}，病例暴露/对照未暴露 c = ${c}，均未暴露 d = ${d}。`,
    `   - 不一致对子数 b + c = ${discordant}${useYates ? ' < 40（选用配对校正公式）' : ' ≥ 40（选用配对直接公式）'}。`,
    `2. 配对 McNemar χ² 检验：`,
    `   - χ² = ${useYates ? `(|${b}-${c}|-1)²/(${b}+${c})` : `(${b}-${c})²/(${b}+${c})`} = ${chi2Used.toFixed(2)}，ν = 1，P ${MathLib.fmtP(pValue)}（精确二项分布 P ${MathLib.fmtP(pExactBinom)}）。`,
    `3. 配对 OR 及 95%CI：`,
    `   - OR = c / b = ${c} / ${b} = ${Number.isFinite(or) ? or.toFixed(2) : '—'}（${strength.grade}，${strength.direction}）；`,
    `   - Miettinen 法 95%CI：${Number.isFinite(ciMiettinen[0]) ? `${ciMiettinen[0].toFixed(2)} ~ ${ciMiettinen[1].toFixed(2)}` : '—'}；Woolf 法 95%CI：${Number.isFinite(ciWoolf[0]) ? `${ciWoolf[0].toFixed(2)} ~ ${ciWoolf[1].toFixed(2)}` : '—'}。`,
  ].join('\n');

  return {
    a,
    b,
    c,
    d,
    totalPairs,
    discordant,
    useYates,
    chi2Plain,
    chi2Yates,
    chi2Used,
    pValue,
    pExactBinom,
    or,
    ciMiettinen,
    ciWoolf,
    strength,
    examTemplate,
  };
}

export interface Stratum2x2 {
  name: string;
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface StratifiedCCResult {
  crude: UnmatchedCCResult;
  strataResults: Array<{
    name: string;
    a: number;
    b: number;
    c: number;
    d: number;
    t: number;
    or: number;
    ciWoolf: [number, number];
  }>;
  woolfChi2Hom: number;
  woolfDf: number;
  woolfPHom: number;
  isHomogeneous: boolean;
  orMH: number;
  chi2MH: number;
  pMH: number;
  ciMHMiettinen: [number, number];
  ciMHRBG: [number, number];
  confoundingPct: number;
  confoundingVerdict: string;
  examTemplate: string;
}

/**
 * Stratified Case-Control Analysis (Mantel-Haenszel + Woolf Homogeneity Test)
 * Strictly aligned to 05 病例对照研究.pdf P67-P71
 */
export function calcStratifiedCaseControl(strata: Stratum2x2[]): StratifiedCCResult {
  const sumA = strata.reduce((s, r) => s + r.a, 0);
  const sumB = strata.reduce((s, r) => s + r.b, 0);
  const sumC = strata.reduce((s, r) => s + r.c, 0);
  const sumD = strata.reduce((s, r) => s + r.d, 0);
  const crude = calcUnmatchedCaseControl(sumA, sumB, sumC, sumD);

  const strataResults = strata.map((st) => {
    const t = st.a + st.b + st.c + st.d;
    const or = st.b * st.c > 0 ? (st.a * st.d) / (st.b * st.c) : NaN;
    let ciWoolf: [number, number] = [NaN, NaN];
    if (st.a > 0 && st.b > 0 && st.c > 0 && st.d > 0) {
      const se = Math.sqrt(1 / st.a + 1 / st.b + 1 / st.c + 1 / st.d);
      const lnOr = Math.log(or);
      ciWoolf = [Math.exp(lnOr - 1.96 * se), Math.exp(lnOr + 1.96 * se)];
    }
    return { ...st, t, or, ciWoolf };
  });

  // Woolf homogeneity test
  const validStrata = strataResults.filter((s) => s.a > 0 && s.b > 0 && s.c > 0 && s.d > 0);
  let woolfChi2Hom = 0;
  const woolfDf = Math.max(1, validStrata.length - 1);
  if (validStrata.length >= 2) {
    const ws = validStrata.map((s) => 1 / (1 / s.a + 1 / s.b + 1 / s.c + 1 / s.d));
    const lnOrs = validStrata.map((s) => Math.log(s.or));
    const sumW = ws.reduce((acc, v) => acc + v, 0);
    const meanLnOr = ws.reduce((acc, w, i) => acc + w * lnOrs[i], 0) / sumW;
    woolfChi2Hom = ws.reduce((acc, w, i) => acc + w * Math.pow(lnOrs[i] - meanLnOr, 2), 0);
  }
  const woolfPHom =
    validStrata.length >= 2 ? Math.max(0, 1 - MathLib.chi2Cdf(woolfChi2Hom, woolfDf)) : 1;
  const isHomogeneous = woolfPHom >= 0.05;

  // Mantel-Haenszel pooled OR & chi2
  let numR = 0;
  let denS = 0;
  let sumEa = 0;
  let sumVa = 0;
  // Robins-Breslow-Greenland exact variance terms
  let sumPR = 0;
  let sumPSPlusQR = 0;
  let sumQS = 0;

  for (const st of strata) {
    const t = st.a + st.b + st.c + st.d;
    if (t <= 1) continue;
    const n1 = st.a + st.b;
    const n0 = st.c + st.d;
    const m1 = st.a + st.c;
    const m0 = st.b + st.d;
    const R = (st.a * st.d) / t;
    const S = (st.b * st.c) / t;
    const P = (st.a + st.d) / t;
    const Q = (st.b + st.c) / t;
    numR += R;
    denS += S;
    sumEa += (m1 * n1) / t;
    sumVa += (m1 * m0 * n1 * n0) / (t * t * (t - 1));
    sumPR += P * R;
    sumPSPlusQR += P * S + Q * R;
    sumQS += Q * S;
  }

  const orMH = denS > 0 ? numR / denS : NaN;
  const chi2MH = sumVa > 0 ? Math.pow(sumA - sumEa, 2) / sumVa : 0;
  const pMH = chi2MH > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(chi2MH, 1)) : 1;

  let ciMHMiettinen: [number, number] = [NaN, NaN];
  if (Number.isFinite(orMH) && orMH > 0 && chi2MH > 0) {
    const expo = 1.96 / Math.sqrt(chi2MH);
    const v1 = Math.pow(orMH, 1 - expo);
    const v2 = Math.pow(orMH, 1 + expo);
    ciMHMiettinen = [Math.min(v1, v2), Math.max(v1, v2)];
  }
  let ciMHRBG: [number, number] = [NaN, NaN];
  if (Number.isFinite(orMH) && orMH > 0 && numR > 0 && denS > 0) {
    const varLnMH =
      sumPR / (2 * numR * numR) +
      sumPSPlusQR / (2 * numR * denS) +
      sumQS / (2 * denS * denS);
    const se = Math.sqrt(Math.max(0, varLnMH));
    const lnOr = Math.log(orMH);
    ciMHRBG = [Math.exp(lnOr - 1.96 * se), Math.exp(lnOr + 1.96 * se)];
  }

  const confoundingPct =
    Number.isFinite(crude.or) && Number.isFinite(orMH) && orMH > 0
      ? ((crude.or - orMH) / orMH) * 100
      : 0;
  const absPct = Math.abs(confoundingPct);
  let confoundingVerdict: string;
  if (!isHomogeneous) {
    confoundingVerdict = `Woolf 齐性检验 P ${MathLib.fmtP(woolfPHom)} < 0.05，各层 OR 存在显著异质性 → 存在效应修饰（交互作用），按教材原则不宜仅报总 OR_MH，应分层分别报告各层 OR！`;
  } else if (
    Number.isFinite(crude.or) &&
    Number.isFinite(orMH) &&
    ((crude.or > 1 && orMH < 1) || (crude.or < 1 && orMH > 1))
  ) {
    confoundingVerdict = `典型辛普森悖论（方向完全翻转）！粗 cOR = ${crude.or.toFixed(2)} 与调整后 aOR = ${orMH.toFixed(2)} 结论截然相反，分层因素产生了极强的混杂偏倚。`;
  } else if (absPct >= 10) {
    confoundingVerdict = `存在明显混杂作用（|cOR - aOR|/aOR = ${absPct.toFixed(1)}% ≥ 10%）：未分层前粗 cOR = ${crude.or.toFixed(2)} ${confoundingPct > 0 ? '高估（正混杂）' : '低估（负混杂）'}了真实关联（aOR = ${orMH.toFixed(2)}）。`;
  } else if (absPct >= 3) {
    confoundingVerdict = `存在弱混杂效应（变化幅度 ${absPct.toFixed(1)}%）：粗 cOR = ${crude.or.toFixed(2)}，分层调整后 OR_MH = ${orMH.toFixed(2)}，分层因素略微${confoundingPct > 0 ? '夸大' : '削弱'}了关联强度。`;
  } else {
    confoundingVerdict = `cOR（${crude.or.toFixed(2)}）与 OR_MH（${orMH.toFixed(2)}）几乎一致（差异 < 3%），该分层因素无明显混杂作用。`;
  }

  const examTemplate = [
    `1. 粗分析：合计四格表 cOR = ${crude.or.toFixed(2)}（95%CI：${crude.ciMiettinen[0].toFixed(2)} ~ ${crude.ciMiettinen[1].toFixed(2)}），χ² = ${crude.chi2Pearson.toFixed(2)}，P ${MathLib.fmtP(crude.pValue)}。`,
    `2. 分层计算各层 OR：${strataResults.map((s, i) => `层${i + 1}(${s.name}) OR_${i + 1} = ${s.or.toFixed(2)}`).join('；')}。`,
    `3. Woolf 齐性检验：χ²_齐性 = ${woolfChi2Hom.toFixed(2)}，ν = ${woolfDf}，P ${MathLib.fmtP(woolfPHom)}（${isHomogeneous ? '各层同质，可合并' : '各层异质，提示存在交互作用'}）。`,
    `4. Mantel-Haenszel 合并结果：χ²_MH = ${chi2MH.toFixed(2)}（P ${MathLib.fmtP(pMH)}），OR_MH = ${orMH.toFixed(2)}（95%CI：${ciMHMiettinen[0].toFixed(2)} ~ ${ciMHMiettinen[1].toFixed(2)}）。`,
    `5. 结论：${confoundingVerdict}`,
  ].join('\n');

  return {
    crude,
    strataResults,
    woolfChi2Hom,
    woolfDf,
    woolfPHom,
    isHomogeneous,
    orMH,
    chi2MH,
    pMH,
    ciMHMiettinen,
    ciMHRBG,
    confoundingPct,
    confoundingVerdict,
    examTemplate,
  };
}

export interface GradedLevel {
  label: string;
  score: number;
  cases: number;
  controls: number;
}

export interface GradedCCResult {
  levels: Array<{
    label: string;
    score: number;
    cases: number;
    controls: number;
    total: number;
    or: number;
    chi2VsRef: number;
    ciMiettinen: [number, number];
    ciWoolf: [number, number];
  }>;
  totalCases: number;
  totalControls: number;
  grandTotal: number;
  overallChi2: number;
  overallDf: number;
  overallP: number;
  trendChi2: number;
  trendP: number;
  hasDoseResponse: boolean;
  examTemplate: string;
}

/**
 * Graded Exposure Dose-Response Case-Control Analysis
 * Strictly aligned to 05 病例对照研究.pdf P65-P66
 */
export function calcGradedCaseControl(levels: GradedLevel[]): GradedCCResult {
  const ref = levels[0] ?? { label: '0', score: 0, cases: 1, controls: 1 };
  const totalCases = levels.reduce((s, l) => s + l.cases, 0);
  const totalControls = levels.reduce((s, l) => s + l.controls, 0);
  const grandTotal = totalCases + totalControls;

  // Overall 2xK Pearson chi2
  let overallChi2 = 0;
  for (const lv of levels) {
    const colSum = lv.cases + lv.controls;
    if (colSum <= 0 || grandTotal <= 0) continue;
    const e1 = (colSum * totalCases) / grandTotal;
    const e0 = (colSum * totalControls) / grandTotal;
    if (e1 > 0) overallChi2 += Math.pow(lv.cases - e1, 2) / e1;
    if (e0 > 0) overallChi2 += Math.pow(lv.controls - e0, 2) / e0;
  }
  const overallDf = Math.max(1, levels.length - 1);
  const overallP = overallChi2 > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(overallChi2, overallDf)) : 1;

  // Cochran-Armitage linear trend chi2 (df = 1)
  let sumAX = 0;
  let sumNX = 0;
  let sumNX2 = 0;
  for (const lv of levels) {
    const n = lv.cases + lv.controls;
    sumAX += lv.cases * lv.score;
    sumNX += n * lv.score;
    sumNX2 += n * lv.score * lv.score;
  }
  const varTerm = grandTotal * sumNX2 - sumNX * sumNX;
  const denomTrend = totalCases * totalControls * varTerm;
  const numTrend = grandTotal * sumAX - totalCases * sumNX;
  // Mantel (1963) exact hypergeometric variance uses (N - 1) factor (matches Shen Hongbing 9th Ed. P66 = 40.01)
  const trendChi2 =
    denomTrend > 0 && grandTotal > 1
      ? ((grandTotal - 1) * numTrend * numTrend) / denomTrend
      : 0;
  const trendP = trendChi2 > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(trendChi2, 1)) : 1;

  const resLevels = levels.map((lv, idx) => {
    const total = lv.cases + lv.controls;
    if (idx === 0) {
      return {
        ...lv,
        total,
        or: 1,
        chi2VsRef: 0,
        ciMiettinen: [1, 1] as [number, number],
        ciWoolf: [1, 1] as [number, number],
      };
    }
    const pair = calcUnmatchedCaseControl(lv.cases, lv.controls, ref.cases, ref.controls);
    return {
      ...lv,
      total,
      or: pair.or,
      chi2VsRef: pair.chi2Pearson,
      ciMiettinen: pair.ciMiettinen,
      ciWoolf: pair.ciWoolf,
    };
  });

  const hasDoseResponse = trendP < 0.05;
  const examTemplate = [
    `1. 以最低暴露组（${ref.label}）为参照（OR = 1.00），逐级计算 OR_i = (a_i·d)/(b_i·c)：`,
    ...resLevels
      .slice(1)
      .map(
        (l, idx) =>
          `   - 等级 ${idx + 1}（${l.label}）：OR_${idx + 1} = ${l.or.toFixed(2)}（95%CI：${l.ciMiettinen[0].toFixed(2)} ~ ${l.ciMiettinen[1].toFixed(2)}，χ² = ${l.chi2VsRef.toFixed(2)}）`
      ),
    `2. 总体 χ² = ${overallChi2.toFixed(2)}（ν = ${overallDf}，P ${MathLib.fmtP(overallP)}）；趋势 χ² = ${trendChi2.toFixed(2)}（ν = 1，P ${MathLib.fmtP(trendP)}）。`,
    `3. 结论：${hasDoseResponse ? '暴露水平与疾病危险性之间存在明显的剂量-反应关系，进一步加强了因果关联证据。' : '趋势检验尚无统计学意义，暂未见显著剂量-反应关系。'}`,
  ].join('\n');

  return {
    levels: resLevels,
    totalCases,
    totalControls,
    grandTotal,
    overallChi2,
    overallDf,
    overallP,
    trendChi2,
    trendP,
    hasDoseResponse,
    examTemplate,
  };
}

/* ============================================================================
 * Mode 4: Experimental Epidemiology (Ch 7 - RCT & Vaccine Field Trial)
 * ========================================================================== */

export interface RctInput {
  /** Experimental group events */
  expEvents: number;
  /** Experimental group total */
  expTotal: number;
  /** Control group events */
  ctrlEvents: number;
  /** Control group total */
  ctrlTotal: number;
  /** 'adverse' = disease/death event (lower EER is better); 'benefit' = cure/response (higher EER is better) */
  outcomeType: 'adverse' | 'benefit';
}

export interface RctResult {
  eer: number;
  cer: number;
  rr: number;
  ie: number;
  rrrOrPr: number;
  arrOrAri: number;
  nnt: number;
  chi2: number;
  pValue: number;
  examTemplate: string;
}

export function calcRct(input: RctInput): RctResult {
  const { expEvents, expTotal, ctrlEvents, ctrlTotal, outcomeType } = input;
  const eer = expTotal > 0 ? expEvents / expTotal : 0;
  const cer = ctrlTotal > 0 ? ctrlEvents / ctrlTotal : 0;
  const rr = cer > 0 ? eer / cer : NaN;
  const ie = eer > 0 ? cer / eer : NaN;
  const arrOrAri = Math.abs(cer - eer);
  const rrrOrPr = cer > 0 ? (arrOrAri / cer) * 100 : NaN;
  const nnt = arrOrAri > 0 ? 1 / arrOrAri : Infinity;

  const a = expEvents;
  const b = Math.max(0, expTotal - expEvents);
  const c = ctrlEvents;
  const d = Math.max(0, ctrlTotal - ctrlEvents);
  const t = a + b + c + d;
  const den = (a + b) * (c + d) * (a + c) * (b + d);
  const chi2 = den > 0 ? (t * Math.pow(a * d - b * c, 2)) / den : 0;
  const pValue = chi2 > 0 ? Math.max(0, 1 - MathLib.chi2Cdf(chi2, 1)) : 1;

  const examTemplate =
    outcomeType === 'adverse'
      ? [
          `1. 分别计算试验组与对照组事件发生率：`,
          `   - EER (P_2) = ${expEvents}/${expTotal} = ${formatRateAuto(eer).text}；CER (P_1) = ${ctrlEvents}/${ctrlTotal} = ${formatRateAuto(cer).text}。`,
          `2. 疗效与预防效果评价指标：`,
          `   - 保护率 (PR / RRR) = |CER - EER| / CER × 100% = ${Number.isFinite(rrrOrPr) ? rrrOrPr.toFixed(2) : '—'}%；`,
          `   - 效果指数 (IE) = CER / EER = ${Number.isFinite(ie) ? ie.toFixed(2) : '—'}；相对危险度 RR = EER / CER = ${Number.isFinite(rr) ? rr.toFixed(3) : '—'}；`,
          `   - 绝对危险度减少值 (ARR) = |CER - EER| = ${formatRateAuto(arrOrAri).text}；`,
          `   - 需治疗人数 (NNT) = 1 / ARR = ${Number.isFinite(nnt) ? `${nnt.toFixed(1)}（约 ${Math.ceil(nnt)} 人）` : '—'}。`,
          `3. 组间 χ² = ${chi2.toFixed(2)}，P ${MathLib.fmtP(pValue)}。`,
        ].join('\n')
      : [
          `1. 分别计算试验组与对照组有效率/治愈率：`,
          `   - 试验组有效率 EER = ${expEvents}/${expTotal} = ${(eer * 100).toFixed(2)}%；对照组有效率 CER = ${ctrlEvents}/${ctrlTotal} = ${(cer * 100).toFixed(2)}%。`,
          `2. 绝对获益增幅 (ABI) = |EER - CER| = ${(arrOrAri * 100).toFixed(2)}%，需治疗人数 NNT = 1 / ABI = ${Number.isFinite(nnt) ? `${nnt.toFixed(1)}（约 ${Math.ceil(nnt)} 人）` : '—'}。`,
          `3. 组间 χ² = ${chi2.toFixed(2)}，P ${MathLib.fmtP(pValue)}。`,
        ].join('\n');

  return {
    eer,
    cer,
    rr,
    ie,
    rrrOrPr,
    arrOrAri,
    nnt,
    chi2,
    pValue,
    examTemplate,
  };
}

/* ============================================================================
 * Mode 5: Screening & Diagnostic Test Evaluation (Ch 8)
 * ========================================================================== */

export interface ScreeningInput {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  /** Optional target-population prevalence in (0, 1) for Bayes indirect PPV/NPV */
  prevalence?: number | null;
  /** Optional repeatability 2x2 table (First vs Second test) for Kappa */
  relA?: number;
  relB?: number;
  relC?: number;
  relD?: number;
}

export interface ScreeningResult {
  c1: number;
  c2: number;
  r1: number;
  r2: number;
  total: number;
  se: number;
  fnr: number;
  sp: number;
  fpr: number;
  youden: number;
  lrPos: number;
  lrNeg: number;
  ppvDirect: number;
  npvDirect: number;
  accuracy: number;
  samplePrev: number;
  bayesPrev: number;
  ppvBayes: number;
  npvBayes: number;
  reliability: {
    n: number;
    agreementRate: number;
    chanceAgreement: number;
    kappa: number;
    kappaGrade: string;
  } | null;
  examTemplate: string;
}

export function calcScreening(input: ScreeningInput): ScreeningResult {
  const { tp, fp, fn, tn } = input;
  const c1 = tp + fn;
  const c2 = fp + tn;
  const r1 = tp + fp;
  const r2 = fn + tn;
  const total = c1 + c2;

  const se = c1 > 0 ? tp / c1 : 0;
  const fnr = 1 - se;
  const sp = c2 > 0 ? tn / c2 : 0;
  const fpr = 1 - sp;
  const youden = se + sp - 1;
  const lrPos = fpr > 0 ? se / fpr : Infinity;
  const lrNeg = sp > 0 ? fnr / sp : Infinity;
  const ppvDirect = r1 > 0 ? tp / r1 : 0;
  const npvDirect = r2 > 0 ? tn / r2 : 0;
  const accuracy = total > 0 ? (tp + tn) / total : 0;
  const samplePrev = total > 0 ? c1 / total : 0;

  const bayesPrev =
    input.prevalence !== null &&
    input.prevalence !== undefined &&
    input.prevalence > 0 &&
    input.prevalence < 1
      ? input.prevalence
      : samplePrev;
  const ppvDen = se * bayesPrev + (1 - sp) * (1 - bayesPrev);
  const npvDen = sp * (1 - bayesPrev) + (1 - se) * bayesPrev;
  const ppvBayes = ppvDen > 0 ? (se * bayesPrev) / ppvDen : 0;
  const npvBayes = npvDen > 0 ? (sp * (1 - bayesPrev)) / npvDen : 0;

  let reliability: ScreeningResult['reliability'] = null;
  if (
    input.relA !== undefined &&
    input.relB !== undefined &&
    input.relC !== undefined &&
    input.relD !== undefined
  ) {
    const n = input.relA + input.relB + input.relC + input.relD;
    if (n > 0) {
      const po = (input.relA + input.relD) / n;
      const pe =
        ((input.relA + input.relB) * (input.relA + input.relC) +
          (input.relC + input.relD) * (input.relB + input.relD)) /
        (n * n);
      const kappa = 1 - pe > 0 ? (po - pe) / (1 - pe) : 1;
      const kappaGrade =
        kappa >= 0.75 ? '极好 (Kappa ≥ 0.75)' : kappa >= 0.4 ? '中、高 (0.40 ≤ Kappa < 0.75)' : '差 (Kappa < 0.40)';
      reliability = {
        n,
        agreementRate: po,
        chanceAgreement: pe,
        kappa,
        kappaGrade,
      };
    }
  }

  const examTemplate = [
    `1. 真实性评价指标（患者 C_1 = ${c1}，非患者 C_2 = ${c2}）：`,
    `   - 灵敏度 Se = TP/(TP+FN) = ${tp}/${c1} = ${(se * 100).toFixed(1)}%，假阴性率（漏诊率）= ${(fnr * 100).toFixed(1)}%；`,
    `   - 特异度 Sp = TN/(FP+TN) = ${tn}/${c2} = ${(sp * 100).toFixed(1)}%，假阳性率（误诊率）= ${(fpr * 100).toFixed(1)}%；`,
    `   - 正确指数（约登指数）= Se + Sp - 1 = ${youden.toFixed(2)}；`,
    `   - 阳性似然比 +LR = Se/(1-Sp) = ${Number.isFinite(lrPos) ? lrPos.toFixed(2) : '∞'}；阴性似然比 -LR = (1-Se)/Sp = ${Number.isFinite(lrNeg) ? lrNeg.toFixed(2) : '∞'}。`,
    `2. 预测值（按现患率 P = ${(bayesPrev * 100).toFixed(1)}% 用 Bayes 间接法）：`,
    `   - 阳性预测值 Pr+ = ${(ppvBayes * 100).toFixed(1)}%，阴性预测值 Pr- = ${(npvBayes * 100).toFixed(1)}%（横断面直接法：Pr+ = ${(ppvDirect * 100).toFixed(1)}%，Pr- = ${(npvDirect * 100).toFixed(1)}%）。`,
    ...(reliability
      ? [
          `3. 可靠性评价（重测 N = ${reliability.n}）：符合率 = ${(reliability.agreementRate * 100).toFixed(2)}%，机遇一致率 = ${(reliability.chanceAgreement * 100).toFixed(2)}%，Kappa = ${reliability.kappa.toFixed(2)}（一致性${reliability.kappaGrade}）。`,
        ]
      : []),
  ].join('\n');

  return {
    c1,
    c2,
    r1,
    r2,
    total,
    se,
    fnr,
    sp,
    fpr,
    youden,
    lrPos,
    lrNeg,
    ppvDirect,
    npvDirect,
    accuracy,
    samplePrev,
    bayesPrev,
    ppvBayes,
    npvBayes,
    reliability,
    examTemplate,
  };
}

/* ============================================================================
 * Mode 6: Combined Screening (Serial vs Parallel) — Table Mode & Formula Mode
 * ========================================================================== */

export interface CombinedTableInput {
  /** Test1 +, Test2 - */
  p10: number;
  n10: number;
  /** Test1 -, Test2 + */
  p01: number;
  n01: number;
  /** Test1 +, Test2 + */
  p11: number;
  n11: number;
  /** Test1 -, Test2 - */
  p00: number;
  n00: number;
  prevalence: number;
  test1Name?: string;
  test2Name?: string;
}

export interface CombinedMetricsRow {
  label: string;
  se: number;
  sp: number;
  youden: number;
  ppvBayes: number;
  npvBayes: number;
  highlight?: 'serial' | 'parallel';
}

function makeBayesRow(
  label: string,
  se: number,
  sp: number,
  prev: number,
  highlight?: 'serial' | 'parallel'
): CombinedMetricsRow {
  const ppvDen = se * prev + (1 - sp) * (1 - prev);
  const npvDen = sp * (1 - prev) + (1 - se) * prev;
  return {
    label,
    se,
    sp,
    youden: se + sp - 1,
    ppvBayes: ppvDen > 0 ? (se * prev) / ppvDen : 0,
    npvBayes: npvDen > 0 ? (sp * (1 - prev)) / npvDen : 0,
    highlight,
  };
}

export function calcCombinedFromTable(input: CombinedTableInput): {
  casesTotal: number;
  nonCasesTotal: number;
  rows: CombinedMetricsRow[];
  examTemplate: string;
} {
  const casesTotal = input.p10 + input.p01 + input.p11 + input.p00;
  const nonCasesTotal = input.n10 + input.n01 + input.n11 + input.n00;
  const t1 = input.test1Name || '试验 A';
  const t2 = input.test2Name || '试验 B';

  const se1 = casesTotal > 0 ? (input.p10 + input.p11) / casesTotal : 0;
  const sp1 = nonCasesTotal > 0 ? (input.n01 + input.n00) / nonCasesTotal : 0;

  const se2 = casesTotal > 0 ? (input.p01 + input.p11) / casesTotal : 0;
  const sp2 = nonCasesTotal > 0 ? (input.n10 + input.n00) / nonCasesTotal : 0;

  const seSerial = casesTotal > 0 ? input.p11 / casesTotal : 0;
  const spSerial = nonCasesTotal > 0 ? (input.n10 + input.n01 + input.n00) / nonCasesTotal : 0;

  const seParallel = casesTotal > 0 ? (input.p10 + input.p01 + input.p11) / casesTotal : 0;
  const spParallel = nonCasesTotal > 0 ? input.n00 / nonCasesTotal : 0;

  const rows: CombinedMetricsRow[] = [
    makeBayesRow(`单独 ${t1}`, se1, sp1, input.prevalence),
    makeBayesRow(`单独 ${t2}`, se2, sp2, input.prevalence),
    makeBayesRow('串联试验（均阳才阳）', seSerial, spSerial, input.prevalence, 'serial'),
    makeBayesRow('并联试验（任一阳即阳）', seParallel, spParallel, input.prevalence, 'parallel'),
  ];

  const examTemplate = [
    `1. 单独试验：${t1} Se = ${(se1 * 100).toFixed(2)}%、Sp = ${(sp1 * 100).toFixed(2)}%；${t2} Se = ${(se2 * 100).toFixed(2)}%、Sp = ${(sp2 * 100).toFixed(2)}%。`,
    `2. 串联试验（两项均阳判阳）：Se_串 = ${input.p11}/${casesTotal} = ${(seSerial * 100).toFixed(2)}%（降低），Sp_串 = ${input.n10 + input.n01 + input.n00}/${nonCasesTotal} = ${(spSerial * 100).toFixed(2)}%（提高），Pr+ 显著升高。`,
    `3. 并联试验（任一项阳判阳）：Se_并 = ${input.p10 + input.p01 + input.p11}/${casesTotal} = ${(seParallel * 100).toFixed(2)}%（提高），Sp_并 = ${input.n00}/${nonCasesTotal} = ${(spParallel * 100).toFixed(2)}%（降低），Pr- 显著升高。`,
  ].join('\n');

  return { casesTotal, nonCasesTotal, rows, examTemplate };
}

export function calcCombinedIndependent(
  se1: number,
  sp1: number,
  se2: number,
  sp2: number,
  prevalence: number
): {
  rows: CombinedMetricsRow[];
  examTemplate: string;
} {
  const seSerial = se1 * se2;
  const spSerial = sp1 + sp2 - sp1 * sp2;
  const seParallel = se1 + se2 - se1 * se2;
  const spParallel = sp1 * sp2;

  const rows: CombinedMetricsRow[] = [
    makeBayesRow('单独试验 1', se1, sp1, prevalence),
    makeBayesRow('单独试验 2', se2, sp2, prevalence),
    makeBayesRow('串联试验（均阳才阳）', seSerial, spSerial, prevalence, 'serial'),
    makeBayesRow('并联试验（任一阳即阳）', seParallel, spParallel, prevalence, 'parallel'),
  ];

  const examTemplate = [
    `（条件独立理论推导，设人群患病率 P = ${(prevalence * 100).toFixed(1)}%）`,
    `1. 串联试验：Se_串 = Se_1 × Se_2 = ${(seSerial * 100).toFixed(2)}%，Sp_串 = Sp_1 + Sp_2 - Sp_1·Sp_2 = ${(spSerial * 100).toFixed(2)}%，Pr+ = ${(rows[2].ppvBayes * 100).toFixed(1)}%（提特异度与阳性预测值）。`,
    `2. 并联试验：Se_并 = Se_1 + Se_2 - Se_1·Se_2 = ${(seParallel * 100).toFixed(2)}%，Sp_并 = Sp_1 × Sp_2 = ${(spParallel * 100).toFixed(2)}%，Pr- = ${(rows[3].npvBayes * 100).toFixed(1)}%（提灵敏度与阴性预测值）。`,
  ].join('\n');

  return { rows, examTemplate };
}

/* ============================================================================
 * Visual Simulator Engine: Bimodal Cut-off + ROC + Bayes PPV/NPV Curve
 * ========================================================================== */

export interface ScreeningSimResult {
  se: number;
  sp: number;
  fpr: number;
  fnr: number;
  youden: number;
  lrPos: number;
  lrNeg: number;
  ppv: number;
  npv: number;
  auc: number;
  optimalCutoff: number;
  rocPoints: Array<{ fpr: number; tpr: number }>;
  ppvCurve: Array<{ prev: number; ppv: number; npv: number }>;
}

export function calcScreeningSimulation(
  mu0: number,
  sd0: number,
  mu1: number,
  sd1: number,
  cutoff: number,
  prevalence: number
): ScreeningSimResult {
  const sp = MathLib.normCdf((cutoff - mu0) / sd0);
  const fpr = 1 - sp;
  const se = 1 - MathLib.normCdf((cutoff - mu1) / sd1);
  const fnr = 1 - se;
  const youden = se + sp - 1;
  const lrPos = fpr > 1e-6 ? se / fpr : Infinity;
  const lrNeg = sp > 1e-6 ? fnr / sp : Infinity;

  const ppvDen = se * prevalence + fpr * (1 - prevalence);
  const npvDen = sp * (1 - prevalence) + fnr * prevalence;
  const ppv = ppvDen > 0 ? (se * prevalence) / ppvDen : 0;
  const npv = npvDen > 0 ? (sp * (1 - prevalence)) / npvDen : 0;

  // Exact binormal AUC = Phi((mu1 - mu0) / sqrt(sd0^2 + sd1^2))
  const auc = MathLib.normCdf((mu1 - mu0) / Math.sqrt(sd0 * sd0 + sd1 * sd1));

  // Scan optimal Youden cut-off
  const xMin = Math.min(mu0 - 4 * sd0, mu1 - 4 * sd1);
  const xMax = Math.max(mu0 + 4 * sd0, mu1 + 4 * sd1);
  let bestY = -2;
  let optimalCutoff = (mu0 + mu1) / 2;
  const rocPoints: Array<{ fpr: number; tpr: number }> = [];
  const steps = 100;
  for (let i = 0; i <= steps; i++) {
    const c = xMax - (i / steps) * (xMax - xMin);
    const spI = MathLib.normCdf((c - mu0) / sd0);
    const seI = 1 - MathLib.normCdf((c - mu1) / sd1);
    rocPoints.push({ fpr: 1 - spI, tpr: seI });
    if (seI + spI - 1 > bestY) {
      bestY = seI + spI - 1;
      optimalCutoff = c;
    }
  }

  const ppvCurve: Array<{ prev: number; ppv: number; npv: number }> = [];
  for (let i = 1; i <= 99; i++) {
    const p = i / 100;
    const d1 = se * p + fpr * (1 - p);
    const d2 = sp * (1 - p) + fnr * p;
    ppvCurve.push({
      prev: p,
      ppv: d1 > 0 ? (se * p) / d1 : 0,
      npv: d2 > 0 ? (sp * (1 - p)) / d2 : 0,
    });
  }

  return {
    se,
    sp,
    fpr,
    fnr,
    youden,
    lrPos,
    lrNeg,
    ppv,
    npv,
    auc,
    optimalCutoff,
    rocPoints,
    ppvCurve,
  };
}
