// Exact pure-TypeScript statistical distribution library
// 100% lossless extraction from 5_6_8.html (Git v0-baseline 16f9b8d)

const LOG_SQRT_2PI = 0.9189385332046727;
const LANCZOS_C = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

export function lnGamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  }
  let zz = z - 1;
  let x = LANCZOS_C[0];
  for (let i = 1; i < 9; i++) {
    x += LANCZOS_C[i] / (zz + i);
  }
  const t = zz + 7.5;
  return LOG_SQRT_2PI + (zz + 0.5) * Math.log(t) - t + Math.log(x);
}

export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

export function normCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export function normInv(p: number): number {
  if (p <= 0) return -10;
  if (p >= 1) return 10;
  let lo = -10;
  let hi = 10;
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo + hi);
    if (normCdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

function betaCf(x: number, a: number, b: number): number {
  const MAXIT = 200;
  const EPS = 1e-12;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function ibeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betaCf(x, a, b)) / a;
  }
  return 1 - (bt * betaCf(1 - x, b, a)) / b;
}

export function tPdf(t: number, df: number): number {
  const coef = Math.exp(lnGamma((df + 1) / 2) - lnGamma(df / 2)) / Math.sqrt(df * Math.PI);
  return coef * Math.pow(1 + (t * t) / df, -(df + 1) / 2);
}

export function tCdf(t: number, df: number): number {
  const x = df / (df + t * t);
  const p = 0.5 * ibeta(x, df / 2, 0.5);
  return t >= 0 ? 1 - p : p;
}

export function tInv(p: number, df: number): number {
  if (p === 0.5) return 0;
  if (p < 0.5) return -tInv(1 - p, df);
  let lo = 0;
  let hi = 1;
  while (tCdf(hi, df) < p && hi < 1e5) hi *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (tCdf(mid, df) < p) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

export function fCdf(f: number, d1: number, d2: number): number {
  if (f <= 0) return 0;
  const x = (d1 * f) / (d1 * f + d2);
  return ibeta(x, d1 / 2, d2 / 2);
}

function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  const gln = lnGamma(a);
  if (x < a + 1) {
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 200; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-12) break;
    }
    return Math.min(1, Math.max(0, sum * Math.exp(-x + a * Math.log(x) - gln)));
  }
  let b = x + 1 - a;
  let c = 1 / 1e-30;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 200; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = b + an / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const del2 = d * c;
    h *= del2;
    if (Math.abs(del2 - 1) < 1e-12) break;
  }
  const q = Math.exp(-x + a * Math.log(x) - gln) * h;
  return Math.min(1, Math.max(0, 1 - q));
}

export function chi2Pdf(x: number, df: number): number {
  if (x <= 0) return 0;
  const k = df / 2;
  return Math.exp((k - 1) * Math.log(x) - x / 2 - k * Math.log(2) - lnGamma(k));
}

export function chi2Cdf(x: number, df: number): number {
  if (x <= 0) return 0;
  return gammaP(df / 2, x / 2);
}

export function chi2Inv(p: number, df: number): number {
  if (p <= 0) return 0;
  let lo = 0;
  let hi = Math.max(10, df + 10);
  while (chi2Cdf(hi, df) < p && hi < 1e4) hi *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (chi2Cdf(mid, df) < p) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

export function logFact(n: number): number {
  return lnGamma(n + 1);
}

export function hypergeomP(k: number, r1: number, r2: number, c1: number): number {
  const n = r1 + r2;
  const lp =
    logFact(r1) +
    logFact(r2) +
    logFact(c1) +
    logFact(n - c1) -
    logFact(n) -
    logFact(k) -
    logFact(r1 - k) -
    logFact(c1 - k) -
    logFact(r2 - (c1 - k));
  return Math.exp(lp);
}

export function fisher2x2(
  a: number,
  b: number,
  c: number,
  d: number
): { pObs: number; pTwo: number } {
  const r1 = a + b;
  const r2 = c + d;
  const c1 = a + c;
  const kMin = Math.max(0, c1 - r2);
  const kMax = Math.min(r1, c1);
  const pObs = hypergeomP(a, r1, r2, c1);
  let pTwo = 0;
  for (let k = kMin; k <= kMax; k++) {
    const pk = hypergeomP(k, r1, r2, c1);
    if (pk <= pObs + 1e-12) pTwo += pk;
  }
  return { pObs, pTwo: Math.min(1, pTwo) };
}

/** Exact two-sided binomial test (used by SPSS McNemar when b + c < 25) */
export function binomTwoSided(b: number, c: number): number {
  const m = b + c;
  if (m <= 0) return 1;
  const k = Math.min(b, c);
  const logDen = m * Math.LN2;
  let sum = 0;
  for (let i = 0; i <= k; i++) {
    sum += Math.exp(logFact(m) - logFact(i) - logFact(m - i) - logDen);
  }
  return Math.min(1, 2 * sum);
}

export function fmtP(p: number): string {
  if (p < 0.001) return '< 0.001';
  return '= ' + p.toFixed(4);
}

export function fmtSpssSig(p: number): string {
  if (p < 0.0005) return '.000';
  return p.toFixed(3).replace(/^0/, '');
}

export const MathLib = {
  lnGamma,
  erf,
  normPdf,
  normCdf,
  normInv,
  tPdf,
  tCdf,
  tInv,
  fCdf,
  chi2Pdf,
  chi2Cdf,
  chi2Inv,
  logFact,
  hypergeomP,
  fisher2x2,
  binomTwoSided,
  fmtP,
  fmtSpssSig,
};
