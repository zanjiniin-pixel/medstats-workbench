import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { MathLib, fmtP, fmtSpssSig } from './mathLib';
import { DEFAULT_CALC_VALUES, PRESET_LIST } from './presets';
import { runStatEngine } from './engine';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

interface LegacyMathLib {
  lnGamma: (z: number) => number;
  normPdf: (z: number) => number;
  normCdf: (z: number) => number;
  normInv: (p: number) => number;
  tPdf: (t: number, df: number) => number;
  tCdf: (t: number, df: number) => number;
  tInv: (p: number, df: number) => number;
  fCdf: (f: number, d1: number, d2: number) => number;
  chi2Pdf: (x: number, df: number) => number;
  chi2Cdf: (x: number, df: number) => number;
  chi2Inv: (p: number, df: number) => number;
  fisher2x2: (a: number, b: number, c: number, d: number) => { pObs: number; pTwo: number };
  hypergeomP: (k: number, r1: number, r2: number, c1: number) => number;
  binomTwoSided: (b: number, c: number) => number;
  fmtP: (p: number) => string;
}

function loadLegacyMathLib(): LegacyMathLib | null {
  const htmlPath = path.resolve(PROJECT_ROOT, '5_6_8.html');
  let html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
  let start = html.indexOf('var MathLib = (function() {');
  let end = html.indexOf('function fmtSpssSig(p)');
  if (start === -1 || end === -1) {
    try {
      // Fallback to immutable Git baseline v0-baseline after 5_6_8.html has been upgraded
      html = execSync('git show v0-baseline:5_6_8.html', {
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      start = html.indexOf('var MathLib = (function() {');
      end = html.indexOf('function fmtSpssSig(p)');
    } catch {
      return null;
    }
  }
  if (start === -1 || end === -1) return null;
  const snippet = html.slice(start, end) + '\nMathLib;';
  return vm.runInNewContext(snippet) as LegacyMathLib;
}

describe('MathLib 100% lossless parity & analytical accuracy', () => {
  const legacy = loadLegacyMathLib();

  it('matches exact analytical benchmarks and v0-baseline to machine precision when git is present', () => {
    // Independent analytical golden checks (passes even in clean non-git exports)
    expect(MathLib.normInv(0.975)).toBeCloseTo(1.959964, 5);
    expect(MathLib.normInv(0.95)).toBeCloseTo(1.644854, 5);
    expect(MathLib.normInv(0.995)).toBeCloseTo(2.575829, 5);
    expect(MathLib.tInv(0.975, 24)).toBeCloseTo(2.063899, 5);
    expect(MathLib.tInv(0.975, 11)).toBeCloseTo(2.200985, 5);
    expect(MathLib.chi2Inv(0.95, 1)).toBeCloseTo(3.841459, 5);
    expect(MathLib.chi2Inv(0.99, 1)).toBeCloseTo(6.634897, 5);
    expect(MathLib.chi2Inv(0.95, 2)).toBeCloseTo(5.991465, 5);
    expect(2 * (1 - MathLib.fCdf(5.402, 11, 12))).toBeCloseTo(0.00712, 4);

    const fGolden = MathLib.fisher2x2(1, 7, 6, 3);
    expect(fGolden.pObs).toBeCloseTo(672 / 19448, 8);
    expect(fGolden.pTwo).toBeCloseTo((672 + 36 + 252 + 8) / 19448, 8);
    expect(MathLib.binomTwoSided(18, 4)).toBeCloseTo(0.004344, 5);
    expect(fmtP(0.0002)).toBe('< 0.001');
    expect(fmtSpssSig(0.0002)).toBe('.000');
    expect(fmtSpssSig(0.042)).toBe('.042');

    if (legacy) {
      for (const z of [-3.5, -1.96, 0, 1.645, 2.58]) {
        expect(MathLib.normPdf(z)).toBeCloseTo(legacy.normPdf(z), 12);
        expect(MathLib.normCdf(z)).toBeCloseTo(legacy.normCdf(z), 12);
      }
      for (const p of [0.005, 0.025, 0.05, 0.95, 0.975, 0.995]) {
        expect(MathLib.normInv(p)).toBeCloseTo(legacy.normInv(p), 12);
      }
      for (const [t, df] of [
        [2.064, 24],
        [1.94, 59],
        [-7.522, 199],
        [3.738, 11],
        [7.018, 14.69],
      ]) {
        expect(MathLib.tPdf(t, df)).toBeCloseTo(legacy.tPdf(t, df), 12);
        expect(MathLib.tCdf(t, df)).toBeCloseTo(legacy.tCdf(t, df), 12);
      }
      for (const df of [9, 11, 14.69, 24, 28, 59, 149, 199]) {
        expect(MathLib.tInv(0.975, df)).toBeCloseTo(legacy.tInv(0.975, df), 12);
        expect(MathLib.tInv(0.95, df)).toBeCloseTo(legacy.tInv(0.95, df), 12);
      }
      expect(MathLib.fCdf(5.402, 11, 12)).toBeCloseTo(legacy.fCdf(5.402, 11, 12), 12);
      expect(MathLib.fCdf(1.138, 14, 14)).toBeCloseTo(legacy.fCdf(1.138, 14, 14), 12);
      for (const [x, df] of [
        [3.841, 1],
        [4.835, 1],
        [8.139, 2],
        [13.868, 2],
      ]) {
        expect(MathLib.chi2Pdf(x, df)).toBeCloseTo(legacy.chi2Pdf(x, df), 12);
        expect(MathLib.chi2Cdf(x, df)).toBeCloseTo(legacy.chi2Cdf(x, df), 12);
        expect(MathLib.chi2Inv(0.95, df)).toBeCloseTo(legacy.chi2Inv(0.95, df), 12);
      }
      const fOld = legacy.fisher2x2(1, 7, 6, 3);
      expect(fGolden.pObs).toBeCloseTo(fOld.pObs, 12);
      expect(fGolden.pTwo).toBeCloseTo(fOld.pTwo, 12);
      expect(MathLib.binomTwoSided(18, 4)).toBeCloseTo(legacy.binomTwoSided(18, 4), 12);
      expect(MathLib.binomTwoSided(15, 15)).toBeCloseTo(legacy.binomTwoSided(15, 15), 12);
    }
  });

  it('produces exact textbook/PPT answers across all 18 classic presets (original 17 + PPT Ex1 sigma known)', () => {
    expect(PRESET_LIST).toHaveLength(18);

    const runPreset = (key: string) => {
      const p = PRESET_LIST.find((item) => item.key === key);
      if (!p) throw new Error(`Missing preset ${key}`);
      const vals = {
        ...DEFAULT_CALC_VALUES,
        ...p,
        rcRows: p.r ?? DEFAULT_CALC_VALUES.rcRows,
        rcCols: p.cCols ?? DEFAULT_CALC_VALUES.rcCols,
        rcMatrix: p.mat ? p.mat.map((row) => row.slice()) : DEFAULT_CALC_VALUES.rcMatrix,
      };
      return runStatEngine({
        mode: p.mode,
        caliberChoice: 'ppt',
        twoTSub: p.mode === 'two_t' && p.sub === 'pair' ? 'pair' : 'ind',
        chi2Sub: p.mode === 'chi2_2x2' && p.sub === 'mcnemar' ? 'mcnemar' : 'ind2x2',
        vals,
      });
    };

    // 1. pulse (n=25 CI) -> (68.7, 75.3)
    const pulse = runPreset('pulse');
    expect(pulse.error).toBeUndefined();
    expect(pulse.ciLower).toBeCloseTo(68.698, 2);
    expect(pulse.ciUpper).toBeCloseTo(75.302, 2);

    // 1b. sigma_known (PPT Ex1 variant: sigma=4.9 known, n=25, xbar=121.7) -> Z=1.96, (119.779, 123.621)
    const sigmaKnown = runPreset('sigma_known');
    expect(sigmaKnown.useZ).toBe(true);
    expect(sigmaKnown.ciLower).toBeCloseTo(119.779, 2);
    expect(sigmaKnown.ciUpper).toBeCloseTo(123.621, 2);

    // 2. boy150 (n=150 PPT Z CI) -> (123.0, 124.6)
    const boy150 = runPreset('boy150');
    expect(boy150.useZ).toBe(true);
    expect(boy150.ciLower).toBeCloseTo(123.048, 2);
    expect(boy150.ciUpper).toBeCloseTo(124.552, 2);

    // 3. mountain (Ex 5-4 n=200 PPT t test) -> t = -7.522, df = 199
    const mountain = runPreset('mountain');
    expect(mountain.useZ).toBe(false);
    expect(mountain.statValue).toBeCloseTo(-7.522, 2);
    expect(mountain.df).toBe(199);
    expect(mountain.reject).toBe(true);

    // 4. plateau (one-sided gt, t = 1.936, df = 59, P ≈ 0.0288 < 0.05)
    const plateau = runPreset('plateau');
    expect(plateau.statValue).toBeCloseTo(1.9365, 3);
    expect(plateau.pValue).toBeCloseTo(0.0288, 3);
    expect(plateau.reject).toBe(true);

    // 5. reverse (one-sided reverse direction trap)
    const reverse = runPreset('reverse');
    expect(reverse.alertTitle).toContain('单侧反方向冲突');
    expect(reverse.reject).toBe(false);
    expect(reverse.pValue!).toBeGreaterThan(0.5);

    // 6. bp_drug (one-sided lower CI limit ~ 11.78)
    const bpDrug = runPreset('bp_drug');
    expect(bpDrug.ciLower).toBeCloseTo(11.779, 2);
    expect(bpDrug.ciUpper).toBe(Infinity);

    // 7. anemia (Ex 6-6 rate CI 86/250 -> 28.51% ~ 40.29%)
    const anemia = runPreset('anemia');
    expect(anemia.ciLower).toBeCloseTo(0.2851, 3);
    expect(anemia.ciUpper).toBeCloseTo(0.4029, 3);

    // 8. coffee (paired t n=12 -> t=3.7399, df=11, P≈0.0033)
    const coffee = runPreset('coffee');
    expect(coffee.statValue).toBeCloseTo(3.74, 2);
    expect(coffee.df).toBe(11);
    expect(coffee.reject).toBe(true);

    // 9. ind_eq (two independent equal var -> F=1.138, t=3.061, df=28)
    const indEq = runPreset('ind_eq');
    expect(indEq.indTInfo?.equalVar).toBe(true);
    expect(indEq.statValue).toBeCloseTo(3.061, 2);
    expect(indEq.df).toBe(28);

    // 10. mice_uneq (unequal var -> t'=7.018, df'≈14.69)
    const mice = runPreset('mice_uneq');
    expect(mice.indTInfo?.equalVar).toBe(false);
    expect(mice.statValue).toBeCloseTo(7.018, 2);
    expect(mice.df).toBeCloseTo(14.69, 1);

    // 11. chi_std (Pearson)
    const chiStd = runPreset('chi_std');
    expect(chiStd.chi2IndInfo?.tier).toBe('pearson');
    expect(chiStd.statValue).toBeCloseTo(9.187, 2);

    // 12. chi_yates (Yates, n=42, Tmin=4.67 -> chi2_c = 4.835)
    const chiYates = runPreset('chi_yates');
    expect(chiYates.chi2IndInfo?.tier).toBe('yates');
    expect(chiYates.chi2IndInfo?.minT).toBeCloseTo(4.67, 2);
    expect(chiYates.statValue).toBeCloseTo(4.835, 2);

    // 13. chi_fisher (Fisher exact, n=17)
    const chiFisher = runPreset('chi_fisher');
    expect(chiFisher.chi2IndInfo?.tier).toBe('fisher');
    expect(chiFisher.pValue).toBeCloseTo((672 + 36 + 252 + 8) / 19448, 8);
    if (legacy) {
      expect(chiFisher.pValue).toBeCloseTo(legacy.fisher2x2(1, 7, 6, 3).pTwo, 12);
    }

    // 14. chi_mcnemar (b=18, c=4 -> b+c=22 < 25 -> exact binomial P = 0.0043)
    const chiMc = runPreset('chi_mcnemar');
    expect(chiMc.mcNemarInfo?.mcExactBinom).toBe(true);
    expect(chiMc.mcNemarInfo?.chiCorr).toBeCloseTo(7.682, 2);
    expect(chiMc.pValue).toBeCloseTo(0.004344, 4);

    // 15. chi_mc_eq (b=15, c=15 -> chi2=0, P=1)
    const chiMcEq = runPreset('chi_mc_eq');
    expect(chiMcEq.statValue).toBe(0);
    expect(chiMcEq.pValue).toBeCloseTo(1, 6);

    // 16. chi_rc (DN ACE 2x3 -> chi2 = 8.139, df = 2, P = 0.0171)
    const chiRc = runPreset('chi_rc');
    expect(chiRc.statValue).toBeCloseTo(8.139, 2);
    expect(chiRc.df).toBe(2);
    expect(chiRc.pValue).toBeCloseTo(0.0171, 3);

    // 17. chi_ex83 (Ex 8-3 3x2 -> chi2 = 13.868, df = 2, P < 0.001)
    const chiEx83 = runPreset('chi_ex83');
    expect(chiEx83.statValue).toBeCloseTo(13.868, 2);
    expect(chiEx83.df).toBe(2);
    expect(chiEx83.pValue!).toBeLessThan(0.001);

    // Verify every single preset produces non-empty answer template, plot spec, and SPSS box
    for (const p of PRESET_LIST) {
      const res = runPreset(p.key);
      expect(res.error, `preset ${p.key} error`).toBeUndefined();
      expect(res.answerText.length, `preset ${p.key} answerText`).toBeGreaterThan(30);
      expect(res.plot, `preset ${p.key} plot`).toBeDefined();
      expect(res.spss, `preset ${p.key} spss`).toBeDefined();
    }
  });
});
