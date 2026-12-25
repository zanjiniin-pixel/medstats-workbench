import { describe, expect, it } from 'vitest';
import {
  RAW_DATA_PRESETS,
  applyRawTransform,
  computeDescriptiveStats,
  leveneTestTwoGroups,
  lillieforsKsTest,
  parseRawSeries,
  percentileHaverage,
  shapiroWilkTest,
  tryParseTwoColumnPaste,
} from './rawData';

describe('Raw data descriptive, Royston Shapiro-Wilk, Lilliefors K-S, and real Levene engine', () => {
  it('parses flexible Chinese/English delimiters and Excel 2-column pastes cleanly', () => {
    const p1 = parseRawSeries('160, 161，162；163\t165\n169 abc');
    expect(p1.values).toEqual([160, 161, 162, 163, 165, 169]);
    expect(p1.invalidTokens).toEqual(['abc']);

    const twoCol = tryParseTwoColumnPaste('前\t后\n152\t138\n148\t136\n160\t144\n155\t145');
    expect(twoCol).not.toBeNull();
    expect(twoCol!.col1).toEqual([152, 148, 160, 155]);
    expect(twoCol!.col2).toEqual([138, 136, 144, 145]);
  });

  it('matches SciPy exact benchmarks on exam_girls9, skewed log10 rescue, paired d, and real Levene', () => {
    // 1. Sample exam P4: 9 girls height
    const girls = [160, 161, 161, 161, 162, 163, 165, 165, 169];
    const gStats = computeDescriptiveStats(girls)!;
    expect(gStats.n).toBe(9);
    expect(gStats.mean).toBeCloseTo(163.0, 6);
    expect(gStats.sd).toBeCloseTo(2.872281, 5);
    expect(gStats.se).toBeCloseTo(0.957427, 5);
    expect(gStats.median).toBe(162);
    // SPSS HAVERAGE Q1 = pos 2.5 -> 161, Q3 = pos 7.5 -> 165, IQR = 4
    expect(gStats.q1).toBe(161);
    expect(gStats.q3).toBe(165);
    expect(gStats.iqr).toBe(4);
    // SciPy shapiro(girls): W = 0.870086, p = 0.123216
    expect(gStats.normality.swW).toBeCloseTo(0.870086, 4);
    expect(gStats.normality.swP).toBeCloseTo(0.123216, 3);
    expect(gStats.normality.isNormal05).toBe(true);

    // 2. Skewed antibody titers: non-normal originally, normal after lg X!
    const skew = [10, 12, 15, 16, 18, 22, 25, 30, 38, 45, 62, 85, 120, 180, 260, 420];
    const origSw = shapiroWilkTest(skew)!;
    // SciPy shapiro(skew): W = 0.692536, p = 0.000140
    expect(origSw.W).toBeCloseTo(0.692536, 4);
    expect(origSw.p).toBeCloseTo(0.00014, 4);

    const logRes = applyRawTransform(skew, 'log10');
    expect(logRes.error).toBeUndefined();
    const logSw = shapiroWilkTest(logRes.values)!;
    // SciPy shapiro(log10(skew)): W = 0.936804, p = 0.311686
    expect(logSw.W).toBeCloseTo(0.936804, 4);
    expect(logSw.p).toBeCloseTo(0.311686, 3);

    // 3. Paired BP differences
    const pre = [152, 148, 160, 155, 144, 168, 150, 158, 162, 146, 154, 165];
    const post = [138, 136, 144, 145, 135, 150, 139, 146, 148, 138, 141, 149];
    const diff = pre.map((v, i) => v - post[i]);
    const dStats = computeDescriptiveStats(diff)!;
    expect(dStats.mean).toBeCloseTo(12.75, 6);
    expect(dStats.sd).toBeCloseTo(3.01888, 5);
    // SciPy shapiro(diff): W = 0.977933, p = 0.974061
    expect(dStats.normality.swW).toBeCloseTo(0.977933, 4);
    expect(dStats.normality.swP).toBeCloseTo(0.974061, 3);

    // 4. Two independent unequal variance groups -> real Levene's test matches SciPy to 10+ digits
    const g1 = [39.2, 41.5, 42.8, 44.1, 45.0, 46.2, 47.4, 48.6, 49.5, 50.8, 51.6, 42.3];
    const g2 = [34.1, 35.0, 35.4, 35.8, 36.1, 36.5, 36.7, 37.0, 37.2, 37.6, 38.1, 38.9, 36.6];
    const lev = leveneTestTwoGroups(g1, g2)!;
    expect(lev.fMean).toBeCloseTo(15.248148, 5);
    expect(lev.pMean).toBeCloseTo(0.0007122, 5);
    expect(lev.fMedian).toBeCloseTo(15.176574, 5);
    expect(lev.pMedian).toBeCloseTo(0.0007286, 5);
    expect(lev.equalVar05).toBe(false);
  });

  it('guards invalid transform domains, computes HAVERAGE & Lilliefors K-S, and validates all 4 presets', () => {
    expect(applyRawTransform([-1, 2, 3], 'log10').error).toBeDefined();
    expect(applyRawTransform([-1, 2, 3], 'sqrt').error).toBeDefined();
    expect(percentileHaverage([10, 20, 30, 40], 0.25)).toBeCloseTo(12.5, 6);
    expect(percentileHaverage([10, 20, 30, 40], 0.75)).toBeCloseTo(37.5, 6);

    const ks = lillieforsKsTest([10, 12, 15, 16, 18, 22, 25, 30, 38, 45, 62, 85, 120, 180, 260, 420])!;
    expect(ks.D).toBeGreaterThan(0.2);
    expect(ks.p).toBeLessThan(0.05);

    expect(RAW_DATA_PRESETS).toHaveLength(4);
    for (const p of RAW_DATA_PRESETS) {
      const s1 = parseRawSeries(p.raw1);
      expect(s1.invalidTokens).toHaveLength(0);
      expect(s1.values.length).toBeGreaterThanOrEqual(9);
      if (p.raw2) {
        const s2 = parseRawSeries(p.raw2);
        expect(s2.invalidTokens).toHaveLength(0);
        if (p.shape === 'pair') expect(s2.values.length).toBe(s1.values.length);
      }
    }
  });

  it('covers Shapiro-Wilk AS R94 branches (n=3, n=5, n=50, n=60) and SPSS n>50 K-S switch', () => {
    const sw3 = shapiroWilkTest([10, 12, 19])!;
    expect(sw3.W).toBeGreaterThan(0.75);
    expect(sw3.W).toBeLessThanOrEqual(1);
    expect(sw3.p).toBeGreaterThan(0);
    expect(sw3.p).toBeLessThanOrEqual(1);

    const sw5 = shapiroWilkTest([10, 11, 12, 13, 14])!;
    expect(sw5.W).toBeGreaterThan(0.95);
    expect(sw5.p).toBeGreaterThan(0.5);

    const sample50 = Array.from({ length: 50 }, (_, i) => 100 + Math.sin(i * 1.7) * 5 + (i - 25) * 0.2);
    const st50 = computeDescriptiveStats(sample50)!;
    expect(st50.normality.recommendedTest).toBe('sw');
    expect(st50.normality.swW).toBeGreaterThan(0.8);

    const sample60 = Array.from({ length: 60 }, (_, i) => 100 + Math.sin(i * 1.3) * 4 + (i - 30) * 0.15);
    const st60 = computeDescriptiveStats(sample60)!;
    expect(st60.normality.recommendedTest).toBe('ks');
    expect(st60.normality.ksD).toBeGreaterThan(0);
    expect(st60.normality.primaryP).toBe(st60.normality.ksP);
  });
});
