import { describe, expect, it } from 'vitest';
import {
  calcCohort,
  calcCombinedFromTable,
  calcCombinedIndependent,
  calcDiseaseFrequency,
  calcGradedCaseControl,
  calcMatchedCaseControl,
  calcRct,
  calcScreening,
  calcScreeningSimulation,
  calcStratifiedCaseControl,
  calcUnmatchedCaseControl,
} from './epiMath';
import { EPI_PRESETS } from './epiPresets';

describe('Epidemiology Calculation Engine — Verified against FJMU PPTs & Mock Exam', () => {
  it('reproduces Mock Exam Q3 TB incidence rate (excluding old cases, avg pop)', () => {
    const res = calcDiseaseFrequency(EPI_PRESETS.freq_mock_tb.freq!);
    expect(res.avgPop).toBe(110000);
    expect(res.newCases).toBe(50);
    expect(res.incidenceRate * 10000).toBeCloseTo(4.55, 2); // 4.55/万
    expect(res.prevalenceRate * 10000).toBeCloseTo(27.27, 2);
    expect(res.caseFatalityRate * 100).toBeCloseTo(3.33, 2);
  });

  it('reproduces PPT Ch2 P28 mortality rate vs case fatality rate', () => {
    const res = calcDiseaseFrequency(EPI_PRESETS.freq_ppt_covid.freq!);
    expect(res.diseaseMortalityRate * 100).toBeCloseTo(0.6, 4);
    expect(res.caseFatalityRate * 100).toBeCloseTo(6.0, 4);
  });

  it('reproduces PPT Ch4 P58 smoking vs lung cancer (high RR) & CVD (high AR)', () => {
    const lung = calcCohort(EPI_PRESETS.cohort_smoke_lung.cohort!);
    const cvd = calcCohort(EPI_PRESETS.cohort_smoke_cvd.cohort!);
    expect(lung.rr).toBeCloseTo(10.69, 1);
    expect(lung.ar * 100000).toBeCloseTo(45.43, 2);
    expect(cvd.rr).toBeCloseTo(1.74, 2);
    expect(cvd.ar * 100000).toBeCloseTo(126.43, 2);
    expect(cvd.ar).toBeGreaterThan(lung.ar);
    expect(lung.rr).toBeGreaterThan(cvd.rr);
  });

  it('reproduces PPT Ch5 P62 Doll & Hill unmatched case-control OR, chi2, 95%CI', () => {
    const p = EPI_PRESETS.cc_doll_hill.unmatchedCC!;
    const res = calcUnmatchedCaseControl(p.a, p.b, p.c, p.d);
    expect(res.chi2Pearson).toBeCloseTo(19.13, 2);
    expect(res.or).toBeCloseTo(2.97, 2);
    expect(res.ciMiettinen[0]).toBeCloseTo(1.82, 2);
    expect(res.ciMiettinen[1]).toBeCloseTo(4.85, 2);
    // PPT P61: Woolf CI is wider than Miettinen CI
    expect(res.ciWoolf[1] - res.ciWoolf[0]).toBeGreaterThan(
      res.ciMiettinen[1] - res.ciMiettinen[0]
    );
  });

  it('reproduces PPT Ch5 P64 & Mock Exam Q4 1:1 matched case-control (OR = c / b)', () => {
    const ppt = calcMatchedCaseControl(1287, 7, 61, 2);
    expect(ppt.chi2Plain).toBeCloseTo(42.88, 2);
    expect(ppt.or).toBeCloseTo(8.71, 2);
    expect(ppt.ciMiettinen[0]).toBeCloseTo(4.56, 1);
    expect(ppt.ciMiettinen[1]).toBeCloseTo(16.66, 1);

    const mock = calcMatchedCaseControl(55, 6, 26, 6);
    expect(mock.totalPairs).toBe(93);
    expect(mock.or).toBeCloseTo(4.33, 2);
    expect(mock.useYates).toBe(true); // b+c = 32 < 40
  });

  it('reproduces PPT Ch5 P69-P71 stratified Mantel-Haenszel OR_MH = 4.05, chi2_MH = 54.70', () => {
    const res = calcStratifiedCaseControl(EPI_PRESETS.cc_stratified_alcohol.stratifiedCC!);
    expect(res.crude.or).toBeCloseTo(4.35, 2);
    expect(res.crude.chi2Pearson).toBeCloseTo(61.88, 2);
    expect(res.strataResults[0].or).toBeCloseTo(4.51, 2);
    expect(res.strataResults[1].or).toBeCloseTo(3.7, 2);
    expect(res.isHomogeneous).toBe(true);
    expect(res.orMH).toBeCloseTo(4.05, 2);
    expect(res.chi2MH).toBeCloseTo(54.7, 1);
    expect(res.ciMHMiettinen[0]).toBeCloseTo(2.8, 2);
    expect(res.ciMHMiettinen[1]).toBeCloseTo(5.87, 2);
  });

  it('reproduces PPT Ch5 P66 graded smoking dose-response ORs and chi2_trend = 40.01', () => {
    const res = calcGradedCaseControl(EPI_PRESETS.cc_graded_smoking.gradedCC!);
    expect(res.levels[1].or).toBeCloseTo(8.1, 2);
    expect(res.levels[2].or).toBeCloseTo(11.52, 2);
    expect(res.levels[3].or).toBeCloseTo(17.93, 2);
    expect(res.overallChi2).toBeCloseTo(43.15, 2);
    expect(res.trendChi2).toBeCloseTo(40.01, 2);
    expect(res.hasDoseResponse).toBe(true);
  });

  it('reproduces PPT Ch6 P75-P76 Varicella vaccine field trial PR = 81.04%, IE = 5.27', () => {
    const res = calcRct(EPI_PRESETS.rct_varicella_vaccine.rct!);
    expect(res.eer * 1000).toBeCloseTo(2.7, 2);
    expect(res.cer * 1000).toBeCloseTo(14.24, 2);
    expect(res.rrrOrPr).toBeCloseTo(81.04, 2);
    expect(res.ie).toBeCloseTo(5.27, 2);
  });

  it('reproduces PPT Ch7 P47-P49 HbA1c screening validity, Kappa = 0.72, and Bayes PPV/NPV', () => {
    const res = calcScreening(EPI_PRESETS.screen_hba1c_ppt.screening!);
    expect(res.se * 100).toBeCloseTo(83.33, 1);
    expect(res.sp * 100).toBeCloseTo(67.53, 1);
    expect(res.youden).toBeCloseTo(0.51, 2);
    expect(res.lrPos).toBeCloseTo(2.57, 1);
    expect(res.lrNeg).toBeCloseTo(0.25, 2);
    expect(res.ppvBayes * 100).toBeCloseTo(22.2, 0);
    expect(res.npvBayes * 100).toBeCloseTo(97.3, 0);
    expect(res.reliability!.kappa).toBeCloseTo(0.72, 2);
  });

  it('reproduces PPT Ch7 P63-P64 Table 7-2 OB + OA serial vs parallel screening', () => {
    const res = calcCombinedFromTable(EPI_PRESETS.combined_ob_oa_ppt.combinedTable!);
    expect(res.rows[0].se * 100).toBeCloseTo(61.33, 2);
    expect(res.rows[0].sp * 100).toBeCloseTo(94.44, 2);
    expect(res.rows[1].se * 100).toBeCloseTo(66.67, 2);
    expect(res.rows[1].sp * 100).toBeCloseTo(80.0, 2);
    // Serial lowers Se, raises Sp
    expect(res.rows[2].se * 100).toBeCloseTo(36.0, 2);
    expect(res.rows[2].sp * 100).toBeCloseTo(97.78, 2);
    // Parallel raises Se, lowers Sp
    expect(res.rows[3].se * 100).toBeCloseTo(92.0, 2);
    expect(res.rows[3].sp * 100).toBeCloseTo(76.67, 2);

    const ind = calcCombinedIndependent(0.8, 0.9, 0.75, 0.85, 0.1);
    expect(ind.rows[2].se).toBeCloseTo(0.6, 4);
    expect(ind.rows[2].sp).toBeCloseTo(0.985, 4);
    expect(ind.rows[3].se).toBeCloseTo(0.95, 4);
    expect(ind.rows[3].sp).toBeCloseTo(0.765, 4);
  });

  it('computes accurate bimodal cut-off ROC AUC & Bayes PPV monotonicity', () => {
    const simLowPrev = calcScreeningSimulation(5.0, 0.8, 7.5, 1.0, 6.2, 0.05);
    const simHighPrev = calcScreeningSimulation(5.0, 0.8, 7.5, 1.0, 6.2, 0.3);
    expect(simLowPrev.auc).toBeGreaterThan(0.95);
    expect(simHighPrev.ppv).toBeGreaterThan(simLowPrev.ppv);
    expect(simHighPrev.npv).toBeLessThan(simLowPrev.npv);
    expect(simLowPrev.se).toBeCloseTo(simHighPrev.se, 6);
    expect(simLowPrev.sp).toBeCloseTo(simHighPrev.sp, 6);
  });
});
