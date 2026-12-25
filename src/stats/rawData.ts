import { MathLib, fmtP, fmtSpssSig } from './mathLib';

export type RawDataShape = 'single' | 'pair' | 'ind';
export type RawTransform = 'orig' | 'log10' | 'sqrt';

export interface ParsedRawInput {
  values: number[];
  invalidTokens: string[];
}

export interface NormalityTestResult {
  n: number;
  swW: number | null;
  swP: number | null;
  ksD: number | null;
  ksP: number | null;
  ksIsLowerBound200: boolean;
  /** SPSS rule: n <= 50 -> Shapiro-Wilk; n > 50 -> Kolmogorov-Smirnov */
  recommendedTest: 'sw' | 'ks';
  primaryP: number | null;
  /** Default SPSS caliber alpha = 0.05 */
  isNormal05: boolean;
  /** Gray zone: 0.05 < P <= 0.10 (textbook conservative pre-test alpha = 0.10) */
  isGrayZone10: boolean;
}

export interface QQPoint {
  observed: number;
  theoreticalZ: number;
  expectedValue: number;
}

export interface DescriptiveStats {
  n: number;
  values: number[];
  sorted: number[];
  sum: number;
  mean: number;
  variance: number;
  sd: number;
  se: number;
  cv: number | null;
  geomMean: number | null;
  min: number;
  max: number;
  range: number;
  /** SPSS HAVERAGE ((n+1)p) percentiles */
  p2_5: number;
  p5: number;
  q1: number;
  median: number;
  q3: number;
  p95: number;
  p97_5: number;
  iqr: number;
  whiskerLow: number;
  whiskerHigh: number;
  innerLow: number;
  innerHigh: number;
  mildOutliers: number[];
  extremeOutliers: number[];
  skewness: number | null;
  seSkew: number | null;
  kurtosis: number | null;
  seKurt: number | null;
  ci95Low: number;
  ci95High: number;
  ci99Low: number;
  ci99High: number;
  refNorm95Low: number;
  refNorm95High: number;
  normality: NormalityTestResult;
  qqPoints: QQPoint[];
}

export interface LeveneResult {
  fMean: number;
  df1: number;
  df2: number;
  pMean: number;
  fMedian: number;
  pMedian: number;
  equalVar05: boolean;
  isGrayZone10: boolean;
}

export interface RawDataPreset {
  id: string;
  label: string;
  badge: string;
  shape: RawDataShape;
  unit: string;
  col1Label: string;
  col2Label?: string;
  raw1: string;
  raw2?: string;
  mu0?: number;
  description: string;
}

export const RAW_DATA_PRESETS: RawDataPreset[] = [
  {
    id: 'exam_girls9',
    label: '模拟试题 P4：9名女生身高',
    badge: '单组原题',
    shape: 'single',
    unit: 'cm',
    col1Label: '17岁女生身高 (cm)',
    raw1: '160, 161, 161, 161, 162, 163, 165, 165, 169',
    mu0: 160,
    description: '来源《模拟试题.pdf》计算分析题 1–2：自动算出 M = 162 cm、X̄ = 163.00 cm、S = 2.872、SE = 0.957 与 Shapiro-Wilk 正态检验。',
  },
  {
    id: 'skew_titer16',
    label: '偏态救场：16例抗体滴度 (试 lg X!)',
    badge: '偏态变换',
    shape: 'single',
    unit: '滴度倒数',
    col1Label: '血清抗体滴度',
    raw1: '10, 12, 15, 16, 18, 22, 25, 30, 38, 45, 62, 85, 120, 180, 260, 420',
    description: '原值呈明显正偏态（Shapiro-Wilk P < 0.001）；点击上方「lg X 对数变换」立即见证分布与 Q-Q 图恢复正态（P = 0.312）！',
  },
  {
    id: 'pair_bp12',
    label: '配对两列：12例降压前后收缩压',
    badge: '配对差值 d',
    shape: 'pair',
    unit: 'mmHg',
    col1Label: '治疗前收缩压',
    col2Label: '治疗后收缩压',
    raw1: '152, 148, 160, 155, 144, 168, 150, 158, 162, 146, 154, 165',
    raw2: '138, 136, 144, 145, 135, 150, 139, 146, 148, 138, 141, 149',
    description: '自动逐对相减算差值 d = 前 − 后，并对差值 d 做 Shapiro-Wilk 正态检验（第 6 章高频红线），一键灌入配对 t 检验！',
  },
  {
    id: 'ind_mice25',
    label: '两独立不等长：高/低蛋白增重 (真Levene)',
    badge: '两独立齐性',
    shape: 'ind',
    unit: 'g',
    col1Label: '高蛋白组',
    col2Label: '低蛋白组',
    raw1: '39.2, 41.5, 42.8, 44.1, 45.0, 46.2, 47.4, 48.6, 49.5, 50.8, 51.6, 42.3',
    raw2: '34.1, 35.0, 35.4, 35.8, 36.1, 36.5, 36.7, 37.0, 37.2, 37.6, 38.1, 38.9, 36.6',
    description: '支持两独立样本不等长输入：分别检两组正态性 + 真实 Levene 方差齐性检验（F = 15.248, P < 0.001 → 方差不齐走 t\'），一键灌入验证器！',
  },
];

/** Parses flexible comma / Chinese-comma / semicolon / space / tab / newline numeric series */
export function parseRawSeries(raw: string): ParsedRawInput {
  const cleaned = raw.trim();
  if (!cleaned) return { values: [], invalidTokens: [] };
  const tokens = cleaned.split(/[\s,，;；、|]+/).filter(Boolean);
  const values: number[] = [];
  const invalidTokens: string[] = [];
  for (const tok of tokens) {
    // Allow unicode minus sign
    const normalized = tok.replace(/−/g, '-');
    const v = Number(normalized);
    if (Number.isFinite(v)) values.push(v);
    else invalidTokens.push(tok);
  }
  return { values, invalidTokens };
}

/**
 * Detects a 2-column table copied directly from Excel / Word / SPSS (tab or comma/space per line)
 * and splits it cleanly into two numeric arrays. Returns null if not a valid 2-column table.
 */
export function tryParseTwoColumnPaste(raw: string): { col1: number[]; col2: number[] } | null {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 3) return null;

  const col1: number[] = [];
  const col2: number[] = [];
  let numericLines = 0;

  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/[\t,，;；\s]+/).filter(Boolean);
    if (parts.length !== 2) {
      // Allow single header row on line 0, otherwise reject
      if (i === 0) continue;
      return null;
    }
    const a = Number(parts[0].replace(/−/g, '-'));
    const b = Number(parts[1].replace(/−/g, '-'));
    if (Number.isFinite(a) && Number.isFinite(b)) {
      col1.push(a);
      col2.push(b);
      numericLines++;
    } else if (i === 0) {
      // Skip text header row like "前  后"
      continue;
    } else {
      return null;
    }
  }
  return numericLines >= 3 ? { col1, col2 } : null;
}

export function applyRawTransform(
  values: number[],
  transform: RawTransform
): { values: number[]; error?: string } {
  if (transform === 'orig') return { values: values.slice() };
  if (transform === 'log10') {
    if (values.some((v) => v <= 0)) {
      return { values: [], error: '对数变换 lg X 要求全部原始数值严格 > 0（检测到 ≤ 0 的数值）' };
    }
    return { values: values.map((v) => Math.log10(v)) };
  }
  if (values.some((v) => v < 0)) {
    return { values: [], error: '平方根变换 √X 要求全部原始数值 ≥ 0（检测到负数）' };
  }
  return { values: values.map((v) => Math.sqrt(v)) };
}

/** SPSS Explore default percentile method: HAVERAGE ((n + 1) * p) */
export function percentileHaverage(sorted: number[], p: number): number {
  const n = sorted.length;
  if (n === 0) return NaN;
  if (n === 1) return sorted[0];
  const pos = (n + 1) * p;
  if (pos <= 1) return sorted[0];
  if (pos >= n) return sorted[n - 1];
  const idx = Math.floor(pos) - 1;
  const frac = pos - Math.floor(pos);
  return sorted[idx] + frac * (sorted[idx + 1] - sorted[idx]);
}

function polyEval(coeffs: readonly number[], x: number): number {
  // coeffs[0] + coeffs[1]*x + coeffs[2]*x^2 + ...
  let res = 0;
  for (let i = coeffs.length - 1; i >= 0; i--) {
    res = res * x + coeffs[i];
  }
  return res;
}

/**
 * Exact Royston (1995) Algorithm AS R94 Shapiro-Wilk Normality Test (3 <= n <= 5000).
 * Matches R's `shapiro.test`, SciPy's `scipy.stats.shapiro`, and SPSS Explore `Shapiro-Wilk`.
 */
export function shapiroWilkTest(values: number[]): { W: number; p: number } | null {
  const n = values.length;
  if (n < 3 || n > 5000) return null;

  const x = values.slice().sort((a, b) => a - b);
  const range = x[n - 1] - x[0];
  if (range <= 1e-15) {
    // All identical values -> degenerate non-normal
    return { W: 1, p: 0 };
  }

  // Scale by range for numerical stability (AS R94 recommendation)
  const xs = x.map((v) => (v - x[0]) / range);
  const meanS = xs.reduce((s, v) => s + v, 0) / n;
  let ss = 0;
  for (let i = 0; i < n; i++) {
    const d = xs[i] - meanS;
    ss += d * d;
  }
  if (ss <= 1e-30) return { W: 1, p: 0 };

  const n2 = Math.floor(n / 2);
  const a = new Array<number>(n2 + 1).fill(0); // 1-indexed for exact fidelity to AS R94

  // Exact AS R94 polynomial coefficients
  const c1 = [0.0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056];
  const c2 = [0.0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633];
  const c3 = [0.544, -0.39978, 0.025054, -0.6714e-3];
  const c4 = [1.3822, -0.77857, 0.062767, -0.0020322];
  const c5 = [-1.5861, -0.31082, -0.083751, 0.0038915];
  const c6 = [-0.4803, -0.082676, 0.0030302];
  const g = [-2.273, 0.459];

  const sqrth = Math.SQRT1_2;
  const an = n;
  const an25 = an + 0.25;
  let summ2 = 0;

  for (let i = 1; i <= n2; i++) {
    const mi = MathLib.normInv((i - 0.375) / an25);
    a[i] = mi;
    summ2 += mi * mi;
  }
  summ2 *= 2;
  const ssumm2 = Math.sqrt(summ2);
  const rsn = 1 / Math.sqrt(an);

  // Compute weights a[1..n2]
  if (n === 3) {
    a[1] = sqrth;
  } else {
    const a1 = polyEval(c1, rsn) - a[1] / ssumm2;
    let i1 = 2;
    let fac: number;

    if (n > 5) {
      i1 = 3;
      const a2 = -a[2] / ssumm2 + polyEval(c2, rsn);
      fac = Math.sqrt((summ2 - 2 * a[1] * a[1] - 2 * a[2] * a[2]) / (1 - 2 * a1 * a1 - 2 * a2 * a2));
      a[2] = a2;
    } else {
      fac = Math.sqrt((summ2 - 2 * a[1] * a[1]) / (1 - 2 * a1 * a1));
    }
    a[1] = a1;
    for (let i = i1; i <= n2; i++) {
      a[i] = -a[i] / fac;
    }
  }

  // Note: in AS R94, a[i] corresponds to the i-th largest minus i-th smallest pair!
  // Compute W = (sum_{i=1}^{n2} a[i] * (xs[n-i] - xs[i-1]))^2 / ss
  let sax = 0;
  for (let i = 1; i <= n2; i++) {
    sax += a[i] * (xs[n - i] - xs[i - 1]);
  }
  const w1 = (ss - sax * sax) / ss;
  const W = Math.max(0, Math.min(1, 1 - w1));

  // Compute exact Royston AS R94 P-value
  if (n === 3) {
    const pi6 = 1.90985931710274; // 6 / pi
    const stqr = 1.0471975511966; // asin(sqrt(3/4)) = pi/3
    let pw = pi6 * (Math.asin(Math.sqrt(W)) - stqr);
    if (pw < 0) pw = 0;
    if (pw > 1) pw = 1;
    return { W, p: pw };
  }

  const y = Math.log(Math.max(1e-16, w1));
  const xx = Math.log(an);
  let m: number;
  let s: number;
  let z: number;

  if (n <= 11) {
    const gamma = polyEval(g, an);
    if (y >= gamma) {
      return { W, p: 1e-19 };
    }
    const yTrans = -Math.log(gamma - y);
    m = polyEval(c3, an);
    s = Math.exp(polyEval(c4, an));
    z = (yTrans - m) / s;
  } else {
    m = polyEval(c5, xx);
    s = Math.exp(polyEval(c6, xx));
    z = (y - m) / s;
  }

  const p = Math.max(0, Math.min(1, 1 - MathLib.normCdf(z)));
  return { W, p };
}

/**
 * Kolmogorov-Smirnov test with Lilliefors Significance Correction (matches SPSS `Kolmogorov-Smirnov^a`).
 * Uses Dallal & Wilkinson (1986) analytical approximation + SPSS > .200 reporting convention.
 */
export function lillieforsKsTest(
  values: number[]
): { D: number; p: number; isLowerBound200: boolean } | null {
  const n = values.length;
  if (n < 4) return null;

  const sorted = values.slice().sort((a, b) => a - b);
  const mean = sorted.reduce((s, v) => s + v, 0) / n;
  const sd = Math.sqrt(sorted.reduce((s, v) => s + (v - mean) * (v - mean), 0) / (n - 1));
  if (sd <= 1e-15) return { D: 1, p: 0, isLowerBound200: false };

  let dMax = 0;
  for (let i = 0; i < n; i++) {
    const cdf = MathLib.normCdf((sorted[i] - mean) / sd);
    const dPlus = (i + 1) / n - cdf;
    const dMinus = cdf - i / n;
    if (dPlus > dMax) dMax = dPlus;
    if (dMinus > dMax) dMax = dMinus;
  }

  // Dallal & Wilkinson (1986) / Molin & Abdi (1998) Lilliefors P-value approximation
  let nAdj = n;
  let dAdj = dMax;
  if (n > 100) {
    dAdj = dMax * Math.pow(n / 100, 0.49);
    nAdj = 100;
  }
  const pValRaw = Math.exp(
    -7.01256 * dAdj * dAdj * (nAdj + 2.78019) +
      2.99587 * dAdj * Math.sqrt(nAdj + 2.78019) -
      0.122119 +
      0.974598 / Math.sqrt(nAdj) +
      1.67997 / nAdj
  );

  let p: number;
  if (pValRaw > 0.1) {
    // Smooth continuation above P = 0.10 using Marsaglia-Lilliefors scaled tail
    const kn = (Math.sqrt(n) - 0.01 + 0.85 / Math.sqrt(n)) * dMax;
    // Reference Lilliefors critical values: p=0.20 -> 0.736, p=0.15 -> 0.768, p=0.10 -> 0.805
    if (kn <= 0.736) {
      p = 0.2;
      return { D: dMax, p, isLowerBound200: true };
    }
    p = Math.min(0.2, Math.max(0.1, 0.1 + ((0.805 - kn) / (0.805 - 0.736)) * 0.1));
  } else {
    p = Math.max(0, Math.min(1, pValRaw));
  }

  return { D: dMax, p, isLowerBound200: p >= 0.2 };
}

/** Computes complete SPSS-aligned descriptive statistics, quantiles, outliers, Q-Q & normality tests */
export function computeDescriptiveStats(rawValues: number[]): DescriptiveStats | null {
  const n = rawValues.length;
  if (n < 2) return null;

  const sorted = rawValues.slice().sort((a, b) => a - b);
  const sum = rawValues.reduce((s, v) => s + v, 0);
  const mean = sum / n;

  let m2 = 0;
  for (let i = 0; i < n; i++) {
    const d = rawValues[i] - mean;
    m2 += d * d;
  }
  const variance = m2 / (n - 1);
  const sd = Math.sqrt(variance);
  const se = sd / Math.sqrt(n);
  const cv = Math.abs(mean) > 1e-12 ? (sd / Math.abs(mean)) * 100 : null;

  const allPos = sorted[0] > 0;
  const geomMean = allPos
    ? Math.pow(10, rawValues.reduce((s, v) => s + Math.log10(v), 0) / n)
    : null;

  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;

  const p2_5 = percentileHaverage(sorted, 0.025);
  const p5 = percentileHaverage(sorted, 0.05);
  const q1 = percentileHaverage(sorted, 0.25);
  const median = percentileHaverage(sorted, 0.5);
  const q3 = percentileHaverage(sorted, 0.75);
  const p95 = percentileHaverage(sorted, 0.95);
  const p97_5 = percentileHaverage(sorted, 0.975);
  const iqr = q3 - q1;

  const innerLow = q1 - 1.5 * iqr;
  const innerHigh = q3 + 1.5 * iqr;
  const outerLow = q1 - 3.0 * iqr;
  const outerHigh = q3 + 3.0 * iqr;

  const mildOutliers: number[] = [];
  const extremeOutliers: number[] = [];
  let whiskerLow = min;
  let whiskerHigh = max;

  for (const v of sorted) {
    if (v < outerLow || v > outerHigh) extremeOutliers.push(v);
    else if (v < innerLow || v > innerHigh) mildOutliers.push(v);
  }
  const nonOutliers = sorted.filter((v) => v >= innerLow && v <= innerHigh);
  if (nonOutliers.length > 0) {
    whiskerLow = nonOutliers[0];
    whiskerHigh = nonOutliers[nonOutliers.length - 1];
  }

  // SPSS Skewness (G1) & Kurtosis (G2)
  let skewness: number | null = null;
  let seSkew: number | null = null;
  let kurtosis: number | null = null;
  let seKurt: number | null = null;

  if (n >= 3 && sd > 1e-15) {
    let s3 = 0;
    for (let i = 0; i < n; i++) s3 += Math.pow((rawValues[i] - mean) / sd, 3);
    skewness = (n / ((n - 1) * (n - 2))) * s3;
    seSkew = Math.sqrt((6 * n * (n - 1)) / ((n - 2) * (n + 1) * (n + 3)));

    if (n >= 4) {
      let s4 = 0;
      for (let i = 0; i < n; i++) s4 += Math.pow((rawValues[i] - mean) / sd, 4);
      kurtosis =
        ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * s4 -
        (3 * (n - 1) * (n - 1)) / ((n - 2) * (n - 3));
      seKurt = 2 * seSkew * Math.sqrt((n * n - 1) / ((n - 3) * (n + 5)));
    }
  }

  const t95 = MathLib.tInv(0.975, n - 1);
  const t99 = MathLib.tInv(0.995, n - 1);
  const ci95Low = mean - t95 * se;
  const ci95High = mean + t95 * se;
  const ci99Low = mean - t99 * se;
  const ci99High = mean + t99 * se;
  const refNorm95Low = mean - 1.96 * sd;
  const refNorm95High = mean + 1.96 * sd;

  const sw = shapiroWilkTest(rawValues);
  const ks = lillieforsKsTest(rawValues);
  const recommendedTest: 'sw' | 'ks' = n <= 50 ? 'sw' : 'ks';
  const primaryP = recommendedTest === 'sw' ? (sw?.p ?? null) : (ks?.p ?? null);
  const isNormal05 = primaryP === null ? true : primaryP > 0.05;
  const isGrayZone10 = primaryP !== null && primaryP > 0.05 && primaryP <= 0.1;

  // Normal Q-Q Plot points (SPSS Blom plotting positions)
  const qqPoints: QQPoint[] = sorted.map((obs, i) => {
    const p = (i + 1 - 0.375) / (n + 0.25);
    const z = MathLib.normInv(p);
    return {
      observed: obs,
      theoreticalZ: z,
      expectedValue: mean + sd * z,
    };
  });

  return {
    n,
    values: rawValues.slice(),
    sorted,
    sum,
    mean,
    variance,
    sd,
    se,
    cv,
    geomMean,
    min,
    max,
    range,
    p2_5,
    p5,
    q1,
    median,
    q3,
    p95,
    p97_5,
    iqr,
    whiskerLow,
    whiskerHigh,
    innerLow,
    innerHigh,
    mildOutliers,
    extremeOutliers,
    skewness,
    seSkew,
    kurtosis,
    seKurt,
    ci95Low,
    ci95High,
    ci99Low,
    ci99High,
    refNorm95Low,
    refNorm95High,
    normality: {
      n,
      swW: sw?.W ?? null,
      swP: sw?.p ?? null,
      ksD: ks?.D ?? null,
      ksP: ks?.p ?? null,
      ksIsLowerBound200: ks?.isLowerBound200 ?? false,
      recommendedTest,
      primaryP,
      isNormal05,
      isGrayZone10,
    },
    qqPoints,
  };
}

/**
 * Real Levene's Test for Equality of Variances (2 independent groups).
 * Computes both mean-centered (SPSS Independent-Samples T Test default) and median-centered (Brown-Forsythe).
 */
export function leveneTestTwoGroups(g1: number[], g2: number[]): LeveneResult | null {
  const n1 = g1.length;
  const n2 = g2.length;
  if (n1 < 2 || n2 < 2) return null;

  const oneWayF = (z1: number[], z2: number[]): number => {
    const N = z1.length + z2.length;
    const m1 = z1.reduce((s, v) => s + v, 0) / z1.length;
    const m2 = z2.reduce((s, v) => s + v, 0) / z2.length;
    const mAll = (m1 * z1.length + m2 * z2.length) / N;
    const ssb = z1.length * (m1 - mAll) ** 2 + z2.length * (m2 - mAll) ** 2;
    let ssw = 0;
    for (const v of z1) ssw += (v - m1) ** 2;
    for (const v of z2) ssw += (v - m2) ** 2;
    if (ssw <= 1e-30) return ssb <= 1e-30 ? 0 : 1e9;
    return ssb / (ssw / (N - 2));
  };

  const mean1 = g1.reduce((s, v) => s + v, 0) / n1;
  const mean2 = g2.reduce((s, v) => s + v, 0) / n2;
  const zMean1 = g1.map((v) => Math.abs(v - mean1));
  const zMean2 = g2.map((v) => Math.abs(v - mean2));

  const med1 = percentileHaverage(g1.slice().sort((a, b) => a - b), 0.5);
  const med2 = percentileHaverage(g2.slice().sort((a, b) => a - b), 0.5);
  const zMed1 = g1.map((v) => Math.abs(v - med1));
  const zMed2 = g2.map((v) => Math.abs(v - med2));

  const df1 = 1;
  const df2 = n1 + n2 - 2;
  const fMean = oneWayF(zMean1, zMean2);
  const pMean = Math.max(0, Math.min(1, 1 - MathLib.fCdf(fMean, df1, df2)));
  const fMedian = oneWayF(zMed1, zMed2);
  const pMedian = Math.max(0, Math.min(1, 1 - MathLib.fCdf(fMedian, df1, df2)));

  return {
    fMean,
    df1,
    df2,
    pMean,
    fMedian,
    pMedian,
    equalVar05: pMean > 0.05,
    isGrayZone10: pMean > 0.05 && pMean <= 0.1,
  };
}

export function buildRawExamTemplate(params: {
  shape: RawDataShape;
  transform: RawTransform;
  label1: string;
  label2?: string;
  primaryStats: DescriptiveStats;
  group1Stats?: DescriptiveStats;
  group2Stats?: DescriptiveStats;
  levene?: LeveneResult | null;
}): string {
  const { shape, transform, label1, label2, primaryStats, group1Stats, group2Stats, levene } = params;
  const tfTag =
    transform === 'orig' ? '原始值' : transform === 'log10' ? '对数变换 lg X' : '平方根变换 √X';

  if (shape === 'single') {
    const norm = primaryStats.normality;
    const testName = norm.recommendedTest === 'sw' ? 'Shapiro-Wilk' : 'Kolmogorov-Smirnov';
    const statStr =
      norm.recommendedTest === 'sw'
        ? `W = ${norm.swW?.toFixed(3) ?? '—'}`
        : `D = ${norm.ksD?.toFixed(3) ?? '—'}`;
    const pStr =
      norm.recommendedTest === 'ks' && norm.ksIsLowerBound200
        ? '> 0.200'
        : norm.primaryP !== null
          ? fmtP(norm.primaryP)
          : '—';
    return (
      `【单组原始数据统计描述与正态性检验 · 规范答题模板（${tfTag}）】\n` +
      `1. 样本描述（n = ${primaryStats.n}，变量：${label1}）：\n` +
      `   算术均数 X̄ = ${primaryStats.mean.toFixed(3)}，标准差 S = ${primaryStats.sd.toFixed(3)}，均数标准误 S_X̄ = ${primaryStats.se.toFixed(4)}\n` +
      `   中位数 M = ${primaryStats.median.toFixed(3)}，四分位数间距 IQR = ${primaryStats.iqr.toFixed(3)}（P₂₅ = ${primaryStats.q1.toFixed(3)}，P₇₅ = ${primaryStats.q3.toFixed(3)}）\n` +
      `   总体均数 95% 置信区间（t 法，ν=${primaryStats.n - 1}）：(${primaryStats.ci95Low.toFixed(3)}, ${primaryStats.ci95High.toFixed(3)})\n` +
      `2. 正态性检验（按 SPSS 口径 α = 0.05，n ${primaryStats.n <= 50 ? '≤ 50 看 Shapiro-Wilk' : '> 50 看 K-S + Q-Q 图'}）：\n` +
      `   ${testName} 检验：${statStr}，P ${pStr} → ${norm.isNormal05 ? '服从（或近似服从）正态分布' : '不服从正态分布（偏态资料）'}。\n` +
      `3. 指标与方法推荐：\n` +
      (norm.isNormal05
        ? `   建议用「均数 ± 标准差（${primaryStats.mean.toFixed(2)} ± ${primaryStats.sd.toFixed(2)}）」描述，可直接进行单样本 t 检验或 t 分布法置信区间估计。`
        : `   建议用「中位数 M (四分位数间距 IQR) = ${primaryStats.median.toFixed(2)} (${primaryStats.iqr.toFixed(2)})」描述；推断检验建议尝试 lg X 变量变换，或改用非参数秩和检验（大样本 n≥50 亦可依中心极限定理估计均数）。`)
    );
  }

  if (shape === 'pair') {
    const norm = primaryStats.normality;
    const pStr = norm.primaryP !== null ? fmtP(norm.primaryP) : '—';
    return (
      `【配对原始数据差值正态性预检与描述 · 规范模板（${tfTag}）】\n` +
      `1. 配对差值 d = ${label1} − ${label2 ?? '后'}（对子数 n = ${primaryStats.n} 对，ν = ${primaryStats.n - 1}）：\n` +
      `   差值均数 d̄ = ${primaryStats.mean.toFixed(3)}，差值标准差 S_d = ${primaryStats.sd.toFixed(3)}，差值标准误 S_d̄ = ${primaryStats.se.toFixed(4)}\n` +
      `   差值 95% CI = (${primaryStats.ci95Low.toFixed(3)}, ${primaryStats.ci95High.toFixed(3)})\n` +
      `2. 配对 t 前提核验（检验对象必须是差值 d，而非原始前后值！）：\n` +
      `   ${norm.recommendedTest === 'sw' ? `Shapiro-Wilk W = ${norm.swW?.toFixed(3)}` : `K-S D = ${norm.ksD?.toFixed(3)}`}，P ${pStr} → ${norm.isNormal05 ? '差值 d 满足正态性前提，可直接选用配对 t 检验！' : '差值 d 明显偏态，建议尝试变量变换或改用配对符号秩和检验（考纲外衔接）。'}`
    );
  }

  // Independent 2 groups
  const g1 = group1Stats!;
  const g2 = group2Stats!;
  const bothNormal = g1.normality.isNormal05 && g2.normality.isNormal05;
  const levP = levene ? fmtSpssSig(levene.pMean) : '—';
  return (
    `【两独立原始数据正态性与真 Levene 预检 · 规范模板（${tfTag}）】\n` +
    `1. 两组汇总统计量：\n` +
    `   ${label1}：n₁ = ${g1.n}，X̄₁ = ${g1.mean.toFixed(3)}，S₁ = ${g1.sd.toFixed(3)}（正态 P ${g1.normality.primaryP !== null ? fmtP(g1.normality.primaryP) : '—'}）\n` +
    `   ${label2 ?? '组2'}：n₂ = ${g2.n}，X̄₂ = ${g2.mean.toFixed(3)}，S₂ = ${g2.sd.toFixed(3)}（正态 P ${g2.normality.primaryP !== null ? fmtP(g2.normality.primaryP) : '—'}）\n` +
    `2. 真 Levene 方差齐性检验（基于 |Xᵢⱼ − X̄ᵢ|，同 SPSS 第 1 栏）：\n` +
    `   Levene F = ${levene?.fMean.toFixed(3) ?? '—'}（df₁=1, df₂=${levene?.df2 ?? '—'}），Sig. = ${levP} → ${levene?.equalVar05 ? '方差齐（> 0.05）' : '方差不齐（≤ 0.05）'}。\n` +
    `3. 推荐检验路径：\n` +
    (!bothNormal
      ? `   至少一组明显偏态 → 建议先试 lg X 变量变换，变换后仍不态则改用两独立样本秩和检验（考纲外衔接）。`
      : levene?.equalVar05
        ? `   两组正态且方差齐 → 选用普通合并方差两独立样本 t 检验（SPSS 第 1 行，ν = ${g1.n + g2.n - 2}）。`
        : `   两组正态但方差不齐 → 选用近似 t' 检验（SPSS 第 2 行 Satterthwaite 校正）。`)
  );
}
