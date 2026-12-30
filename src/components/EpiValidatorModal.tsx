// 6-Mode Epidemiology Interactive Calculation & Exam-Template Validator Modal
// Covers Ch 2/5/6/7/8 with 14 one-click textbook/PPT/mock-exam presets

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  FlaskConical,
  Sparkles,
  X,
} from 'lucide-react';
import { MathLib } from '../stats/mathLib';
import {
  calcCohort,
  calcCombinedFromTable,
  calcCombinedIndependent,
  calcDiseaseFrequency,
  calcGradedCaseControl,
  calcMatchedCaseControl,
  calcRct,
  calcScreening,
  calcStratifiedCaseControl,
  calcUnmatchedCaseControl,
  formatRateAuto,
  type CohortInput,
  type CombinedTableInput,
  type DiseaseFreqInput,
  type EpiValidatorMode,
  type GradedLevel,
  type RctInput,
  type ScreeningInput,
  type Stratum2x2,
} from '../epi/epiMath';
import { EPI_PRESETS, EPI_PRESET_LIST, type EpiPresetKey } from '../epi/epiPresets';

interface EpiValidatorModalProps {
  open: boolean;
  initialPreset: EpiPresetKey | null;
  presetNonce: number;
  onClose: () => void;
  onNotify: (msg: string) => void;
  onOpenSim?: (tab: 'screening_roc' | 'confounding') => void;
}

const MODE_TABS: Array<{ id: EpiValidatorMode; label: string; short: string }> = [
  { id: 'freq', label: '① 疾病频率', short: '① 频率' },
  { id: 'cohort', label: '② 队列研究', short: '② 队列' },
  { id: 'case_control', label: '③ 病例对照', short: '③ 病例对照' },
  { id: 'rct', label: '④ 实验/疫苗', short: '④ RCT' },
  { id: 'screening', label: '⑤ 筛检四格表', short: '⑤ 筛检' },
  { id: 'combined', label: '⑥ 串联/并联', short: '⑥ 联合' },
];

function numVal(s: string, fallback = 0): number {
  const v = Number(s);
  return Number.isFinite(v) ? v : fallback;
}

export const EpiValidatorModal: React.FC<EpiValidatorModalProps> = ({
  open,
  initialPreset,
  presetNonce,
  onClose,
  onNotify,
  onOpenSim,
}) => {
  const [mode, setMode] = useState<EpiValidatorMode>('freq');
  const [activePresetKey, setActivePresetKey] = useState<EpiPresetKey | null>('freq_mock_tb');
  const [copied, setCopied] = useState(false);

  // Mode 1: Disease Frequency
  const [freq, setFreq] = useState<DiseaseFreqInput>(EPI_PRESETS.freq_mock_tb.freq!);

  // Mode 2: Cohort
  const [cohort, setCohort] = useState<CohortInput>(EPI_PRESETS.cohort_chol_chd.cohort!);
  const [useCustomPe, setUseCustomPe] = useState(false);

  // Mode 3: Case-Control (4 sub-modes)
  const [ccSub, setCcSub] = useState<'unmatched' | 'matched' | 'stratified' | 'graded'>('unmatched');
  const [unmatchedCC, setUnmatchedCC] = useState(EPI_PRESETS.cc_doll_hill.unmatchedCC!);
  const [matchedCC, setMatchedCC] = useState(EPI_PRESETS.cc_matched_mock_esoph.matchedCC!);
  const [strataCC, setStrataCC] = useState<Stratum2x2[]>(
    EPI_PRESETS.cc_stratified_alcohol.stratifiedCC!
  );
  const [gradedCC, setGradedCC] = useState<GradedLevel[]>(
    EPI_PRESETS.cc_graded_smoking.gradedCC!
  );

  // Mode 4: RCT / Vaccine
  const [rct, setRct] = useState<RctInput>(EPI_PRESETS.rct_varicella_vaccine.rct!);

  // Mode 5: Screening
  const [screen, setScreen] = useState<ScreeningInput>(EPI_PRESETS.screen_hba1c_ppt.screening!);
  const [showRelTable, setShowRelTable] = useState(true);

  // Mode 6: Combined
  const [combSub, setCombSub] = useState<'table' | 'formula'>('table');
  const [combTable, setCombTable] = useState<CombinedTableInput>(
    EPI_PRESETS.combined_ob_oa_ppt.combinedTable!
  );
  const [combInd, setCombInd] = useState({ se1: 0.8, sp1: 0.9, se2: 0.75, sp2: 0.85, prev: 0.1 });

  const applyPreset = (key: EpiPresetKey) => {
    const p = EPI_PRESETS[key];
    if (!p) return;
    setActivePresetKey(key);
    setMode(p.mode);
    if (p.freq) setFreq({ ...p.freq });
    if (p.cohort) {
      setCohort({ ...p.cohort });
      setUseCustomPe(p.cohort.customPe !== undefined && p.cohort.customPe !== null);
    }
    if (p.ccSubMode) setCcSub(p.ccSubMode);
    if (p.unmatchedCC) setUnmatchedCC({ ...p.unmatchedCC });
    if (p.matchedCC) setMatchedCC({ ...p.matchedCC });
    if (p.stratifiedCC) setStrataCC(p.stratifiedCC.map((s) => ({ ...s })));
    if (p.gradedCC) setGradedCC(p.gradedCC.map((g) => ({ ...g })));
    if (p.rct) setRct({ ...p.rct });
    if (p.screening) setScreen({ ...p.screening });
    if (p.combinedSubMode) setCombSub(p.combinedSubMode);
    if (p.combinedTable) setCombTable({ ...p.combinedTable });
  };

  useEffect(() => {
    if (open && initialPreset) {
      applyPreset(initialPreset);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPreset, presetNonce]);

  const freqRes = useMemo(() => calcDiseaseFrequency(freq), [freq]);
  const cohortRes = useMemo(
    () => calcCohort({ ...cohort, customPe: useCustomPe ? cohort.customPe ?? 0.5 : null }),
    [cohort, useCustomPe]
  );
  const unmatchedRes = useMemo(
    () => calcUnmatchedCaseControl(unmatchedCC.a, unmatchedCC.b, unmatchedCC.c, unmatchedCC.d),
    [unmatchedCC]
  );
  const matchedRes = useMemo(
    () => calcMatchedCaseControl(matchedCC.a, matchedCC.b, matchedCC.c, matchedCC.d),
    [matchedCC]
  );
  const stratifiedRes = useMemo(() => calcStratifiedCaseControl(strataCC), [strataCC]);
  const gradedRes = useMemo(() => calcGradedCaseControl(gradedCC), [gradedCC]);
  const rctRes = useMemo(() => calcRct(rct), [rct]);
  const screenRes = useMemo(
    () =>
      calcScreening(
        showRelTable
          ? screen
          : {
              tp: screen.tp,
              fp: screen.fp,
              fn: screen.fn,
              tn: screen.tn,
              prevalence: screen.prevalence,
            }
      ),
    [screen, showRelTable]
  );
  const combTableRes = useMemo(() => calcCombinedFromTable(combTable), [combTable]);
  const combIndRes = useMemo(
    () => calcCombinedIndependent(combInd.se1, combInd.sp1, combInd.se2, combInd.sp2, combInd.prev),
    [combInd]
  );

  const currentExamTemplate = useMemo(() => {
    switch (mode) {
      case 'freq':
        return freqRes.examTemplate;
      case 'cohort':
        return cohortRes.examTemplate;
      case 'case_control':
        if (ccSub === 'unmatched') return unmatchedRes.examTemplate;
        if (ccSub === 'matched') return matchedRes.examTemplate;
        if (ccSub === 'stratified') return stratifiedRes.examTemplate;
        return gradedRes.examTemplate;
      case 'rct':
        return rctRes.examTemplate;
      case 'screening':
        return screenRes.examTemplate;
      case 'combined':
        return combSub === 'table' ? combTableRes.examTemplate : combIndRes.examTemplate;
    }
  }, [
    mode,
    ccSub,
    combSub,
    freqRes,
    cohortRes,
    unmatchedRes,
    matchedRes,
    stratifiedRes,
    gradedRes,
    rctRes,
    screenRes,
    combTableRes,
    combIndRes,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentExamTemplate);
      setCopied(true);
      onNotify('已复制规范考场分步答题模板！');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('浏览器限制剪贴板写入，可直接选中下方文本复制');
    }
  };

  if (!open) return null;

  const activePresetMeta = activePresetKey ? EPI_PRESETS[activePresetKey] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0F233C] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Calculator className="w-5 h-5 text-teal-300 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-[15px] sm:text-base font-extrabold truncate">
                流行病学 · 六模式交互计算与答题验证器
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                内置 14 道教材 / 授课 PPT / 模拟试题原题一键代入 · 严格对齐本校公式与符号口径
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭流病验证器"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto slim-scroll shrink-0">
          {MODE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMode(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition-all ${
                mode === t.id
                  ? 'bg-[#0F233C] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="hidden sm:inline">{t.label}</span>
              <span className="sm:hidden">{t.short}</span>
            </button>
          ))}
        </div>

        {/* 14 One-Click Presets Bar */}
        <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto slim-scroll shrink-0">
          <span className="text-[11px] font-extrabold text-teal-800 whitespace-nowrap flex items-center gap-1 shrink-0">
            <Sparkles className="w-3.5 h-3.5" /> 14 经典原题：
          </span>
          {EPI_PRESET_LIST.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => applyPreset(p.key)}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-all shrink-0 ${
                activePresetKey === p.key && mode === p.mode
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-teal-50/70 text-teal-900 border-teal-200 hover:bg-teal-100'
              }`}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs text-slate-800">
          {/* Active Preset Banner */}
          {activePresetMeta && activePresetMeta.mode === mode && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 flex items-start justify-between gap-3 flex-wrap">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="rounded bg-teal-700 text-white px-1.5 py-0.5 text-[10px] font-extrabold">
                    {activePresetMeta.sourceTag}
                  </span>
                  <span className="font-extrabold text-[#0F233C] text-[12.5px]">
                    {activePresetMeta.title}
                  </span>
                </div>
                <p className="text-[11.8px] text-slate-700">{activePresetMeta.description}</p>
              </div>
            </div>
          )}

          {/* ================= MODE 1: DISEASE FREQUENCY ================= */}
          {mode === 'freq' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                <div className="font-extrabold text-[#0F233C]">输入人群与病例数据（支持防坑核验）</div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">年初人口数</span>
                    <input
                      type="number"
                      value={freq.startPop}
                      onChange={(e) => setFreq({ ...freq, startPop: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">年末人口数</span>
                    <input
                      type="number"
                      value={freq.endPop}
                      onChange={(e) => setFreq({ ...freq, endPop: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">共发现病例（新+旧）</span>
                    <input
                      type="number"
                      value={freq.totalFoundCases}
                      onChange={(e) =>
                        setFreq({ ...freq, totalFoundCases: numVal(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-rose-700">其中既往旧病例数</span>
                    <input
                      type="number"
                      value={freq.oldCases}
                      onChange={(e) => setFreq({ ...freq, oldCases: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">该年全死因总死亡数</span>
                    <input
                      type="number"
                      value={freq.totalDeaths}
                      onChange={(e) => setFreq({ ...freq, totalDeaths: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">死于该病人数</span>
                    <input
                      type="number"
                      value={freq.diseaseDeaths}
                      onChange={(e) => setFreq({ ...freq, diseaseDeaths: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                    <div className="text-[11px] font-bold text-indigo-800">发病率（新发={freqRes.newCases}）</div>
                    <div className="text-lg font-extrabold text-indigo-950 font-mono-num">
                      {formatRateAuto(freqRes.incidenceRate).per10k}
                    </div>
                    <div className="text-[10.5px] text-indigo-700 font-mono-num">
                      {formatRateAuto(freqRes.incidenceRate).per100k} · {formatRateAuto(freqRes.incidenceRate).per100}
                    </div>
                  </div>
                  <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
                    <div className="text-[11px] font-bold text-teal-800">患病率（新旧={freqRes.totalFoundCases}）</div>
                    <div className="text-lg font-extrabold text-teal-950 font-mono-num">
                      {formatRateAuto(freqRes.prevalenceRate).per10k}
                    </div>
                    <div className="text-[10.5px] text-teal-700 font-mono-num">
                      {formatRateAuto(freqRes.prevalenceRate).per100}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-bold text-slate-600">同期平均人口</div>
                    <div className="text-lg font-extrabold text-[#0F233C] font-mono-num">
                      {freqRes.avgPop.toLocaleString()}
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      推算病程 D ≈ {freqRes.estimatedDuration ? `${freqRes.estimatedDuration.toFixed(1)} 年` : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-bold text-slate-600">粗死亡率（总死亡）</div>
                    <div className="text-base font-extrabold text-[#0F233C] font-mono-num">
                      {formatRateAuto(freqRes.crudeMortalityRate).per1k}
                    </div>
                  </div>
                  <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3">
                    <div className="text-[11px] font-bold text-orange-800">某病死亡率（分母=全人口）</div>
                    <div className="text-base font-extrabold text-orange-950 font-mono-num">
                      {formatRateAuto(freqRes.diseaseMortalityRate).per100}
                    </div>
                    <div className="text-[10.5px] text-orange-700 font-mono-num">
                      {formatRateAuto(freqRes.diseaseMortalityRate).per100k}
                    </div>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                    <div className="text-[11px] font-bold text-rose-800">病死率 CFR（分母=患者）</div>
                    <div className="text-base font-extrabold text-rose-950 font-mono-num">
                      {formatRateAuto(freqRes.caseFatalityRate).per100}
                    </div>
                  </div>
                </div>

                {freqRes.warnings.length > 0 && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-1 text-amber-950">
                    {freqRes.warnings.map((w, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11.5px] font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= MODE 2: COHORT STUDY ================= */}
          {mode === 'cohort' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#0F233C]">队列类型与数据</span>
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setCohort({ ...cohort, mode: 'ci' })}
                      className={`rounded px-2 py-0.5 ${
                        cohort.mode === 'ci' ? 'bg-[#0F233C] text-white' : 'text-slate-600'
                      }`}
                    >
                      固定队列 (CI)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCohort({ ...cohort, mode: 'id' })}
                      className={`rounded px-2 py-0.5 ${
                        cohort.mode === 'id' ? 'bg-[#0F233C] text-white' : 'text-slate-600'
                      }`}
                    >
                      动态人年 (ID)
                    </button>
                  </div>
                </div>

                {cohort.mode === 'ci' ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1">
                      <span className="font-bold text-indigo-800">暴露组病例 (a)</span>
                      <input
                        type="number"
                        value={cohort.a}
                        onChange={(e) => setCohort({ ...cohort, a: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">暴露组非病例 (b)</span>
                      <input
                        type="number"
                        value={cohort.b}
                        onChange={(e) => setCohort({ ...cohort, b: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-indigo-800">非暴露组病例 (c)</span>
                      <input
                        type="number"
                        value={cohort.c}
                        onChange={(e) => setCohort({ ...cohort, c: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">非暴露组非病例 (d)</span>
                      <input
                        type="number"
                        value={cohort.d}
                        onChange={(e) => setCohort({ ...cohort, d: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1">
                      <span className="font-bold text-indigo-800">暴露组病例数 (a)</span>
                      <input
                        type="number"
                        step="0.01"
                        value={cohort.a}
                        onChange={(e) => setCohort({ ...cohort, a: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">暴露组人年数 (PY₁)</span>
                      <input
                        type="number"
                        value={cohort.py1 ?? 100000}
                        onChange={(e) => setCohort({ ...cohort, py1: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-indigo-800">对照组病例数 (c)</span>
                      <input
                        type="number"
                        step="0.01"
                        value={cohort.c}
                        onChange={(e) => setCohort({ ...cohort, c: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">对照组人年数 (PY₀)</span>
                      <input
                        type="number"
                        value={cohort.py0 ?? 100000}
                        onChange={(e) => setCohort({ ...cohort, py0: numVal(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                      />
                    </label>
                  </div>
                )}

                <label className="flex items-center gap-2 pt-1 text-[11.5px] font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={useCustomPe}
                    onChange={(e) => setUseCustomPe(e.target.checked)}
                  />
                  指定一般人群暴露比例 Pₑ（用于精准算 PAR%）
                </label>
                {useCustomPe && (
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0.05}
                      max={0.95}
                      step={0.01}
                      value={cohort.customPe ?? 0.5}
                      onChange={(e) =>
                        setCohort({ ...cohort, customPe: Number(e.target.value) })
                      }
                      className="flex-1"
                    />
                    <span className="font-mono-num font-bold text-teal-800 w-12 text-right">
                      {((cohort.customPe ?? 0.5) * 100).toFixed(0)}%
                    </span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3">
                    <div className="text-[11px] font-bold text-indigo-800">相对危险度 RR（病因意义）</div>
                    <div className="text-xl font-extrabold text-indigo-950 font-mono-num">
                      {Number.isFinite(cohortRes.rr) ? cohortRes.rr.toFixed(2) : '—'}
                    </div>
                    <span
                      className={`inline-block mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${cohortRes.strength.badgeCls}`}
                    >
                      {cohortRes.strength.grade}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-bold text-slate-600">RR 95%CI（Katz 精确）</div>
                    <div className="text-sm font-extrabold text-[#0F233C] font-mono-num mt-1">
                      {Number.isFinite(cohortRes.rrCiKatz[0])
                        ? `${cohortRes.rrCiKatz[0].toFixed(2)} ~ ${cohortRes.rrCiKatz[1].toFixed(2)}`
                        : '—'}
                    </div>
                    <div className="text-[10.5px] text-slate-500 font-mono-num">
                      χ² = {cohortRes.chi2.toFixed(2)}, P {MathLib.fmtP(cohortRes.pValue)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3">
                    <div className="text-[11px] font-bold text-teal-800">归因危险度 AR（公卫意义）</div>
                    <div className="text-base font-extrabold text-teal-950 font-mono-num mt-0.5">
                      {formatRateAuto(Math.abs(cohortRes.ar)).text}
                    </div>
                    <div className="text-[10.5px] text-teal-700 font-mono-num">
                      AR% (EF) = {Number.isFinite(cohortRes.arPercent) ? `${cohortRes.arPercent.toFixed(1)}%` : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-bold text-slate-600">暴露组率 Iₑ</div>
                    <div className="text-sm font-extrabold font-mono-num">
                      {formatRateAuto(cohortRes.ie).text}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono-num">
                      {formatRateAuto(cohortRes.ie).per100k}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-bold text-slate-600">对照组率 I₀</div>
                    <div className="text-sm font-extrabold font-mono-num">
                      {formatRateAuto(cohortRes.i0).text}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono-num">
                      {formatRateAuto(cohortRes.i0).per100k}
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                    <div className="text-[11px] font-bold text-amber-900">人群归因 PAR / PAR%</div>
                    <div className="text-sm font-extrabold text-amber-950 font-mono-num">
                      {formatRateAuto(Math.abs(cohortRes.par)).text}
                    </div>
                    <div className="text-[10.5px] text-amber-800 font-mono-num">
                      PAR% = {Number.isFinite(cohortRes.parPercent) ? `${cohortRes.parPercent.toFixed(1)}%` : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= MODE 3: CASE-CONTROL (4 SUB-MODES) ================= */}
          {mode === 'case_control' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    ['unmatched', '非匹配四格表 (OR=ad/bc)'],
                    ['matched', '1:1 匹配 (PPT口径 OR=c/b)'],
                    ['stratified', '分层 Mantel-Haenszel'],
                    ['graded', '分级暴露剂量-反应'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCcSub(k)}
                    className={`rounded-lg px-3 py-1 text-[11.5px] font-extrabold border transition-colors ${
                      ccSub === k
                        ? 'bg-orange-700 text-white border-orange-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-orange-50'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
                {ccSub === 'stratified' && onOpenSim && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSim('confounding');
                    }}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 px-2.5 py-1 text-[11px] font-extrabold"
                  >
                    <FlaskConical className="w-3.5 h-3.5" /> 打开混杂偏倚互动沙盘
                  </button>
                )}
              </div>

              {/* 3A: Unmatched */}
              {ccSub === 'unmatched' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="font-extrabold text-[#0F233C]">非匹配四格表（行=暴露，列=病例/对照）</div>
                    <table className="w-full text-center border-collapse bg-white rounded-lg overflow-hidden border border-slate-200">
                      <thead className="bg-slate-100 text-[11px] font-bold">
                        <tr>
                          <th className="p-2 border border-slate-200">暴露史</th>
                          <th className="p-2 border border-slate-200">病例组</th>
                          <th className="p-2 border border-slate-200">对照组</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="p-2 border border-slate-200 font-bold">有 (+)</td>
                          <td className="p-1.5 border border-slate-200">
                            <input
                              type="number"
                              value={unmatchedCC.a}
                              onChange={(e) =>
                                setUnmatchedCC({ ...unmatchedCC, a: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                            />
                            <div className="text-[10px] text-slate-400">a</div>
                          </td>
                          <td className="p-1.5 border border-slate-200">
                            <input
                              type="number"
                              value={unmatchedCC.b}
                              onChange={(e) =>
                                setUnmatchedCC({ ...unmatchedCC, b: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                            />
                            <div className="text-[10px] text-slate-400">b</div>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2 border border-slate-200 font-bold">无 (-)</td>
                          <td className="p-1.5 border border-slate-200">
                            <input
                              type="number"
                              value={unmatchedCC.c}
                              onChange={(e) =>
                                setUnmatchedCC({ ...unmatchedCC, c: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                            />
                            <div className="text-[10px] text-slate-400">c</div>
                          </td>
                          <td className="p-1.5 border border-slate-200">
                            <input
                              type="number"
                              value={unmatchedCC.d}
                              onChange={(e) =>
                                setUnmatchedCC({ ...unmatchedCC, d: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                            />
                            <div className="text-[10px] text-slate-400">d</div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="lg:col-span-7 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3">
                      <div className="text-[11px] font-bold text-orange-800">比值比 OR = ad / bc</div>
                      <div className="text-2xl font-extrabold text-orange-950 font-mono-num">
                        {Number.isFinite(unmatchedRes.or) ? unmatchedRes.or.toFixed(2) : '—'}
                      </div>
                      <span
                        className={`inline-block mt-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${unmatchedRes.strength.badgeCls}`}
                      >
                        {unmatchedRes.strength.grade} · {unmatchedRes.strength.direction}
                      </span>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="text-[11px] font-bold text-slate-600">四格表关联 χ² 检验</div>
                      <div className="text-lg font-extrabold text-[#0F233C] font-mono-num">
                        χ² = {unmatchedRes.chi2Used.toFixed(2)}
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono-num">
                        P {MathLib.fmtP(unmatchedRes.pValue)}（T_min={unmatchedRes.tMin.toFixed(1)}）
                      </div>
                    </div>
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
                      <div className="text-[11px] font-bold text-indigo-800">Miettinen 法 95%CI（PPT主用）</div>
                      <div className="text-base font-extrabold text-indigo-950 font-mono-num">
                        {Number.isFinite(unmatchedRes.ciMiettinen[0])
                          ? `${unmatchedRes.ciMiettinen[0].toFixed(2)} ~ ${unmatchedRes.ciMiettinen[1].toFixed(2)}`
                          : '—'}
                      </div>
                    </div>
                    <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3">
                      <div className="text-[11px] font-bold text-teal-800">Woolf 自然对数法 95%CI（较宽）</div>
                      <div className="text-base font-extrabold text-teal-950 font-mono-num">
                        {Number.isFinite(unmatchedRes.ciWoolf[0])
                          ? `${unmatchedRes.ciWoolf[0].toFixed(2)} ~ ${unmatchedRes.ciWoolf[1].toFixed(2)}`
                          : '—'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3B: 1:1 Matched */}
              {ccSub === 'matched' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="font-extrabold text-[#0F233C]">
                      1:1 配对四格表（严格按 PPT P63：行=对照，列=病例）
                    </div>
                    <table className="w-full text-center border-collapse bg-white rounded-lg overflow-hidden border border-slate-200">
                      <thead className="bg-slate-100 text-[11px] font-bold">
                        <tr>
                          <th className="p-2 border border-slate-200">对照组 \ 病例组</th>
                          <th className="p-2 border border-slate-200">病例 (+)</th>
                          <th className="p-2 border border-slate-200">病例 (-)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="p-2 border border-slate-200 font-bold">对照 (+)</td>
                          <td className="p-1.5 border border-slate-200">
                            <input
                              type="number"
                              value={matchedCC.a}
                              onChange={(e) =>
                                setMatchedCC({ ...matchedCC, a: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                            />
                            <div className="text-[10px] text-slate-400">a（均暴露）</div>
                          </td>
                          <td className="p-1.5 border border-slate-200 bg-rose-50/70">
                            <input
                              type="number"
                              value={matchedCC.b}
                              onChange={(e) =>
                                setMatchedCC({ ...matchedCC, b: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-rose-300 py-1 font-mono-num font-bold"
                            />
                            <div className="text-[10px] text-rose-700 font-bold">b（对照+病例-）</div>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-2 border border-slate-200 font-bold">对照 (-)</td>
                          <td className="p-1.5 border border-slate-200 bg-teal-50/80">
                            <input
                              type="number"
                              value={matchedCC.c}
                              onChange={(e) =>
                                setMatchedCC({ ...matchedCC, c: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-teal-400 py-1 font-mono-num font-bold"
                            />
                            <div className="text-[10px] text-teal-800 font-bold">c（病例+对照-）</div>
                          </td>
                          <td className="p-1.5 border border-slate-200">
                            <input
                              type="number"
                              value={matchedCC.d}
                              onChange={(e) =>
                                setMatchedCC({ ...matchedCC, d: numVal(e.target.value) })
                              }
                              className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                            />
                            <div className="text-[10px] text-slate-400">d（均未暴露）</div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="lg:col-span-7 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3">
                      <div className="text-[11px] font-bold text-orange-800">配对 OR = c / b（总对子 {matchedRes.totalPairs}）</div>
                      <div className="text-2xl font-extrabold text-orange-950 font-mono-num">
                        {Number.isFinite(matchedRes.or) ? matchedRes.or.toFixed(2) : '—'}
                      </div>
                      <div className="text-[10.5px] text-orange-800">
                        分子 c={matchedCC.c}（病例+对照-）/ 分母 b={matchedCC.b}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="text-[11px] font-bold text-slate-600">
                        McNemar χ²（b+c={matchedRes.discordant}{matchedRes.useYates ? '<40 校正' : '≥40 直接'}）
                      </div>
                      <div className="text-lg font-extrabold text-[#0F233C] font-mono-num">
                        χ² = {matchedRes.chi2Used.toFixed(2)}
                      </div>
                      <div className="text-[10.5px] text-slate-600 font-mono-num">
                        P {MathLib.fmtP(matchedRes.pValue)} · 精确二项 P {MathLib.fmtP(matchedRes.pExactBinom)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
                      <div className="text-[11px] font-bold text-indigo-800">Miettinen 法 95%CI</div>
                      <div className="text-base font-extrabold text-indigo-950 font-mono-num">
                        {Number.isFinite(matchedRes.ciMiettinen[0])
                          ? `${matchedRes.ciMiettinen[0].toFixed(2)} ~ ${matchedRes.ciMiettinen[1].toFixed(2)}`
                          : '—'}
                      </div>
                    </div>
                    <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3">
                      <div className="text-[11px] font-bold text-teal-800">Woolf 法 95%CI</div>
                      <div className="text-base font-extrabold text-teal-950 font-mono-num">
                        {Number.isFinite(matchedRes.ciWoolf[0])
                          ? `${matchedRes.ciWoolf[0].toFixed(2)} ~ ${matchedRes.ciWoolf[1].toFixed(2)}`
                          : '—'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3C: Stratified MH */}
              {ccSub === 'stratified' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {strataCC.map((st, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-[#0F233C]">层 {idx + 1}：{st.name}</span>
                          <span className="font-mono-num font-extrabold text-indigo-800">
                            OR_{idx + 1} = {stratifiedRes.strataResults[idx]?.or.toFixed(2)}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {(['a', 'b', 'c', 'd'] as const).map((k) => (
                            <label key={k} className="space-y-0.5 text-center">
                              <span className="text-[10.5px] font-bold text-slate-500">{k}_{idx + 1}</span>
                              <input
                                type="number"
                                value={st[k]}
                                onChange={(e) => {
                                  const next = strataCC.map((r, i) =>
                                    i === idx ? { ...r, [k]: numVal(e.target.value) } : r
                                  );
                                  setStrataCC(next);
                                }}
                                className="w-full text-center rounded border border-slate-300 bg-white py-1 font-mono-num"
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="text-[11px] font-bold text-slate-500">分层前粗 cOR</div>
                      <div className="text-xl font-extrabold text-slate-800 font-mono-num">
                        {stratifiedRes.crude.or.toFixed(2)}
                      </div>
                      <div className="text-[10.5px] text-slate-500 font-mono-num">
                        χ² = {stratifiedRes.crude.chi2Pearson.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
                      <div className="text-[11px] font-bold text-teal-800">分层后 Mantel-Haenszel OR_MH</div>
                      <div className="text-xl font-extrabold text-teal-950 font-mono-num">
                        {stratifiedRes.orMH.toFixed(2)}
                      </div>
                      <div className="text-[10.5px] text-teal-800 font-mono-num">
                        95%CI：{stratifiedRes.ciMHMiettinen[0].toFixed(2)} ~ {stratifiedRes.ciMHMiettinen[1].toFixed(2)} · χ²_MH = {stratifiedRes.chi2MH.toFixed(2)}
                      </div>
                    </div>
                    <div
                      className={`rounded-xl border p-3 ${
                        stratifiedRes.isHomogeneous
                          ? 'border-indigo-200 bg-indigo-50/70'
                          : 'border-rose-300 bg-rose-50'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-indigo-900">Woolf 齐性检验</div>
                      <div className="text-base font-extrabold font-mono-num">
                        χ² = {stratifiedRes.woolfChi2Hom.toFixed(2)}（P {MathLib.fmtP(stratifiedRes.woolfPHom)}）
                      </div>
                      <div className="text-[10.5px] font-bold">
                        {stratifiedRes.isHomogeneous ? '各层同质 → 可合并' : '各层异质 → 交互作用！'}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 font-bold text-amber-950">
                    结论判定：{stratifiedRes.confoundingVerdict}
                  </div>
                </div>
              )}

              {/* 3D: Graded Dose-Response */}
              {ccSub === 'graded' && (
                <div className="space-y-3">
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-center border-collapse bg-white">
                      <thead className="bg-slate-100 text-[11px] font-bold">
                        <tr>
                          <th className="p-2 border-b border-slate-200">暴露等级</th>
                          <th className="p-2 border-b border-slate-200">病例 (aᵢ)</th>
                          <th className="p-2 border-b border-slate-200">对照 (bᵢ)</th>
                          <th className="p-2 border-b border-slate-200">ORᵢ = aᵢd / bᵢc</th>
                          <th className="p-2 border-b border-slate-200">95%CI (Miettinen)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gradedCC.map((lv, idx) => {
                          const r = gradedRes.levels[idx];
                          return (
                            <tr key={idx} className="border-t border-slate-100">
                              <td className="p-2 font-bold text-slate-800">{lv.label}</td>
                              <td className="p-1.5">
                                <input
                                  type="number"
                                  value={lv.cases}
                                  onChange={(e) =>
                                    setGradedCC(
                                      gradedCC.map((x, i) =>
                                        i === idx ? { ...x, cases: numVal(e.target.value) } : x
                                      )
                                    )
                                  }
                                  className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                                />
                              </td>
                              <td className="p-1.5">
                                <input
                                  type="number"
                                  value={lv.controls}
                                  onChange={(e) =>
                                    setGradedCC(
                                      gradedCC.map((x, i) =>
                                        i === idx ? { ...x, controls: numVal(e.target.value) } : x
                                      )
                                    )
                                  }
                                  className="w-20 text-center rounded border border-slate-300 py-1 font-mono-num"
                                />
                              </td>
                              <td className="p-2 font-mono-num font-extrabold text-orange-800">
                                {r.or.toFixed(2)}
                              </td>
                              <td className="p-2 font-mono-num text-slate-600">
                                {idx === 0
                                  ? '参照组'
                                  : `${r.ciMiettinen[0].toFixed(2)} ~ ${r.ciMiettinen[1].toFixed(2)}`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[11px] font-bold text-slate-600">总体 R × C 卡方检验</div>
                      <div className="text-lg font-extrabold font-mono-num text-[#0F233C]">
                        χ² = {gradedRes.overallChi2.toFixed(2)}（ν = {gradedRes.overallDf}，P {MathLib.fmtP(gradedRes.overallP)}）
                      </div>
                    </div>
                    <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3">
                      <div className="text-[11px] font-bold text-teal-800">Cochran-Armitage 线性趋势检验</div>
                      <div className="text-lg font-extrabold font-mono-num text-teal-950">
                        趋势 χ² = {gradedRes.trendChi2.toFixed(2)}（ν = 1，P {MathLib.fmtP(gradedRes.trendP)}）
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= MODE 4: EXPERIMENTAL / RCT / VACCINE ================= */}
          {mode === 'rct' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#0F233C]">试验组 vs 对照组数据</span>
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setRct({ ...rct, outcomeType: 'adverse' })}
                      className={`rounded px-2 py-0.5 ${
                        rct.outcomeType === 'adverse' ? 'bg-[#0F233C] text-white' : 'text-slate-600'
                      }`}
                    >
                      发病/不良结局
                    </button>
                    <button
                      type="button"
                      onClick={() => setRct({ ...rct, outcomeType: 'benefit' })}
                      className={`rounded px-2 py-0.5 ${
                        rct.outcomeType === 'benefit' ? 'bg-[#0F233C] text-white' : 'text-slate-600'
                      }`}
                    >
                      有效/治愈结局
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="font-bold text-teal-800">试验组事件数</span>
                    <input
                      type="number"
                      value={rct.expEvents}
                      onChange={(e) => setRct({ ...rct, expEvents: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">试验组总人数</span>
                    <input
                      type="number"
                      value={rct.expTotal}
                      onChange={(e) => setRct({ ...rct, expTotal: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-rose-800">对照组事件数</span>
                    <input
                      type="number"
                      value={rct.ctrlEvents}
                      onChange={(e) => setRct({ ...rct, ctrlEvents: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-slate-600">对照组总人数</span>
                    <input
                      type="number"
                      value={rct.ctrlTotal}
                      onChange={(e) => setRct({ ...rct, ctrlTotal: numVal(e.target.value) })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num"
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3">
                  <div className="text-[11px] font-bold text-teal-800">保护率 PR / RRR</div>
                  <div className="text-xl font-extrabold text-teal-950 font-mono-num">
                    {Number.isFinite(rctRes.rrrOrPr) ? `${rctRes.rrrOrPr.toFixed(2)}%` : '—'}
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3">
                  <div className="text-[11px] font-bold text-indigo-800">效果指数 IE = CER/EER</div>
                  <div className="text-xl font-extrabold text-indigo-950 font-mono-num">
                    {Number.isFinite(rctRes.ie) ? rctRes.ie.toFixed(2) : '—'}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                  <div className="text-[11px] font-bold text-amber-900">需治疗人数 NNT</div>
                  <div className="text-xl font-extrabold text-amber-950 font-mono-num">
                    {Number.isFinite(rctRes.nnt) ? Math.ceil(rctRes.nnt) : '—'}
                  </div>
                  <div className="text-[10px] text-amber-800 font-mono-num">
                    ARR = {formatRateAuto(rctRes.arrOrAri).text}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-[11px] font-bold text-slate-600">试验组率 EER (P₂)</div>
                  <div className="text-base font-extrabold font-mono-num">
                    {formatRateAuto(rctRes.eer).text}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-[11px] font-bold text-slate-600">对照组率 CER (P₁)</div>
                  <div className="text-base font-extrabold font-mono-num">
                    {formatRateAuto(rctRes.cer).text}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] font-bold text-slate-600">组间 χ² 检验</div>
                  <div className="text-sm font-extrabold font-mono-num">
                    χ² = {rctRes.chi2.toFixed(2)}
                  </div>
                  <div className="text-[10.5px] text-slate-500 font-mono-num">
                    P {MathLib.fmtP(rctRes.pValue)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= MODE 5: SCREENING 2x2 + KAPPA ================= */}
          {mode === 'screening' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#0F233C]">真实性四格表（金标准）</span>
                  {onOpenSim && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSim('screening_roc');
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-teal-100 hover:bg-teal-200 text-teal-900 px-2 py-0.5 text-[10.5px] font-extrabold"
                    >
                      <FlaskConical className="w-3 h-3" /> 双峰/ROC 模拟
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-0.5">
                    <span className="font-bold text-emerald-800">真阳性 TP</span>
                    <input
                      type="number"
                      value={screen.tp}
                      onChange={(e) => setScreen({ ...screen, tp: numVal(e.target.value) })}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="font-bold text-rose-700">假阳性 FP</span>
                    <input
                      type="number"
                      value={screen.fp}
                      onChange={(e) => setScreen({ ...screen, fp: numVal(e.target.value) })}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="font-bold text-amber-800">假阴性 FN</span>
                    <input
                      type="number"
                      value={screen.fn}
                      onChange={(e) => setScreen({ ...screen, fn: numVal(e.target.value) })}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="font-bold text-indigo-800">真阴性 TN</span>
                    <input
                      type="number"
                      value={screen.tn}
                      onChange={(e) => setScreen({ ...screen, tn: numVal(e.target.value) })}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                    />
                  </label>
                </div>

                <div className="pt-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-700">目标人群患病率 P（Bayes 间接预测值）</span>
                    <span className="font-mono-num text-teal-800">
                      {((screen.prevalence ?? screenRes.samplePrev) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.01}
                    max={0.8}
                    step={0.01}
                    value={screen.prevalence ?? screenRes.samplePrev}
                    onChange={(e) =>
                      setScreen({ ...screen, prevalence: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 pt-1">
                  <input
                    type="checkbox"
                    checked={showRelTable}
                    onChange={(e) => setShowRelTable(e.target.checked)}
                  />
                  同时计算重测可靠性 Kappa（A/B/C/D）
                </label>
                {showRelTable && (
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        ['relA', '双阳 A'],
                        ['relB', 'B'],
                        ['relC', 'C'],
                        ['relD', '双阴 D'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <label key={k} className="text-center space-y-0.5">
                        <span className="text-[10px] font-bold text-slate-500">{lbl}</span>
                        <input
                          type="number"
                          value={screen[k] ?? 0}
                          onChange={(e) => setScreen({ ...screen, [k]: numVal(e.target.value) })}
                          className="w-full text-center rounded border border-slate-300 bg-white py-1 font-mono-num"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 content-start">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-3">
                  <div className="text-[11px] font-bold text-indigo-800">灵敏度 Se / 漏诊率</div>
                  <div className="text-lg font-extrabold text-indigo-950 font-mono-num">
                    {(screenRes.se * 100).toFixed(1)}%
                  </div>
                  <div className="text-[10.5px] text-indigo-700 font-mono-num">
                    漏诊率 {(screenRes.fnr * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3">
                  <div className="text-[11px] font-bold text-teal-800">特异度 Sp / 误诊率</div>
                  <div className="text-lg font-extrabold text-teal-950 font-mono-num">
                    {(screenRes.sp * 100).toFixed(1)}%
                  </div>
                  <div className="text-[10.5px] text-teal-700 font-mono-num">
                    误诊率 {(screenRes.fpr * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-[11px] font-bold text-slate-600">约登指数 / 似然比</div>
                  <div className="text-lg font-extrabold text-[#0F233C] font-mono-num">
                    {screenRes.youden.toFixed(2)}
                  </div>
                  <div className="text-[10.5px] text-slate-600 font-mono-num">
                    +LR={screenRes.lrPos.toFixed(2)} · -LR={screenRes.lrNeg.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                  <div className="text-[11px] font-bold text-rose-800">阳性预测值 Pr+ (Bayes)</div>
                  <div className="text-lg font-extrabold text-rose-950 font-mono-num">
                    {(screenRes.ppvBayes * 100).toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-rose-700 font-mono-num">
                    直接法 {(screenRes.ppvDirect * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <div className="text-[11px] font-bold text-emerald-800">阴性预测值 Pr- (Bayes)</div>
                  <div className="text-lg font-extrabold text-emerald-950 font-mono-num">
                    {(screenRes.npvBayes * 100).toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-emerald-700 font-mono-num">
                    直接法 {(screenRes.npvDirect * 100).toFixed(1)}%
                  </div>
                </div>
                {screenRes.reliability && (
                  <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3">
                    <div className="text-[11px] font-bold text-violet-900">可靠性 Kappa</div>
                    <div className="text-lg font-extrabold text-violet-950 font-mono-num">
                      {screenRes.reliability.kappa.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-violet-800">
                      符合率 {(screenRes.reliability.agreementRate * 100).toFixed(1)}% ·{' '}
                      {screenRes.reliability.kappaGrade.split(' ')[0]}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= MODE 6: COMBINED SERIAL VS PARALLEL ================= */}
          {mode === 'combined' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCombSub('table')}
                  className={`rounded-lg px-3 py-1 text-[11.5px] font-extrabold border ${
                    combSub === 'table'
                      ? 'bg-[#0F233C] text-white border-[#0F233C]'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  实测 4 组合表（PPT 表 7-2 OB+OA）
                </button>
                <button
                  type="button"
                  onClick={() => setCombSub('formula')}
                  className={`rounded-lg px-3 py-1 text-[11.5px] font-extrabold border ${
                    combSub === 'formula'
                      ? 'bg-[#0F233C] text-white border-[#0F233C]'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  条件独立理论推演（输入 Se₁/Sp₁/Se₂/Sp₂）
                </button>
              </div>

              {combSub === 'table' ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {(
                    [
                      ['p10', 'n10', '试验1(+), 试验2(-)'],
                      ['p01', 'n01', '试验1(-), 试验2(+)'],
                      ['p11', 'n11', '均阳 (+, +)'],
                      ['p00', 'n00', '均阴 (-, -)'],
                    ] as const
                  ).map(([pk, nk, lbl]) => (
                    <div key={pk} className="rounded-lg bg-white border border-slate-200 p-2 space-y-1">
                      <div className="text-[10.5px] font-extrabold text-[#0F233C]">{lbl}</div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={combTable[pk]}
                          onChange={(e) =>
                            setCombTable({ ...combTable, [pk]: numVal(e.target.value) })
                          }
                          className="w-1/2 rounded border border-slate-300 px-1.5 py-1 text-center font-mono-num"
                          title="病人"
                        />
                        <input
                          type="number"
                          value={combTable[nk]}
                          onChange={(e) =>
                            setCombTable({ ...combTable, [nk]: numVal(e.target.value) })
                          }
                          className="w-1/2 rounded border border-slate-300 px-1.5 py-1 text-center font-mono-num"
                          title="非病人"
                        />
                      </div>
                      <div className="flex justify-between text-[9.5px] text-slate-400 px-1">
                        <span>病人</span>
                        <span>非病人</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {(
                    [
                      ['se1', '试验1 Se₁'],
                      ['sp1', '试验1 Sp₁'],
                      ['se2', '试验2 Se₂'],
                      ['sp2', '试验2 Sp₂'],
                      ['prev', '人群患病率 P'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <label key={k} className="space-y-1">
                      <span className="font-bold text-slate-700">{lbl}</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max="0.99"
                        value={combInd[k]}
                        onChange={(e) => setCombInd({ ...combInd, [k]: numVal(e.target.value, 0.5) })}
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono-num"
                      />
                    </label>
                  ))}
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-center border-collapse bg-white text-xs">
                  <thead className="bg-slate-100 text-[11px] font-bold">
                    <tr>
                      <th className="p-2.5 text-left border-b border-slate-200">试验方案</th>
                      <th className="p-2.5 border-b border-slate-200">灵敏度 Se</th>
                      <th className="p-2.5 border-b border-slate-200">特异度 Sp</th>
                      <th className="p-2.5 border-b border-slate-200">约登指数</th>
                      <th className="p-2.5 border-b border-slate-200">阳性预测值 Pr+</th>
                      <th className="p-2.5 border-b border-slate-200">阴性预测值 Pr-</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(combSub === 'table' ? combTableRes.rows : combIndRes.rows).map((r) => (
                      <tr
                        key={r.label}
                        className={`border-t border-slate-100 ${
                          r.highlight === 'serial'
                            ? 'bg-teal-50/70 font-extrabold'
                            : r.highlight === 'parallel'
                              ? 'bg-indigo-50/70 font-extrabold'
                              : ''
                        }`}
                      >
                        <td className="p-2.5 text-left text-[#0F233C] font-bold">{r.label}</td>
                        <td className="p-2.5 font-mono-num">{(r.se * 100).toFixed(2)}%</td>
                        <td className="p-2.5 font-mono-num">{(r.sp * 100).toFixed(2)}%</td>
                        <td className="p-2.5 font-mono-num">{r.youden.toFixed(2)}</td>
                        <td className="p-2.5 font-mono-num">{(r.ppvBayes * 100).toFixed(1)}%</td>
                        <td className="p-2.5 font-mono-num">{(r.npvBayes * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Exam Answer Template Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-[#0F233C]">📝 规范闭卷分步答题模板</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F233C] hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? '已复制' : '一键复制'}
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-[11.8px] leading-relaxed text-slate-800 bg-white rounded-lg border border-slate-200 p-3">
              {currentExamTemplate}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
