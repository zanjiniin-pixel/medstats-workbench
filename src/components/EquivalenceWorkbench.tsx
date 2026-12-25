import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Calculator, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { EQUIV_PAIR_ROWS } from '../data/equivalenceData';
import { MathLib, fmtP } from '../stats/mathLib';
import type { PresetKey, TailType } from '../stats/presets';
import { MathTex, RichMathText } from './MathTex';

interface EquivalenceWorkbenchProps {
  maskMode: boolean;
  onOpenValidatorPreset: (preset: PresetKey) => void;
  onOpenAux: (topicId: string) => void;
}

export const EquivalenceWorkbench: React.FC<EquivalenceWorkbenchProps> = ({
  maskMode,
  onOpenValidatorPreset,
  onOpenAux,
}) => {
  // Interactive live equivalence sync state (defaults near boundary so dragging immediately shows flip!)
  const [xbar, setXbar] = useState(124.8);
  const [mu0, setMu0] = useState(123.0);
  const [sd, setSd] = useState(4.7);
  const [n, setN] = useState(25);
  const [tail, setTail] = useState<TailType>('two');

  const sync = useMemo(() => {
    const df = n - 1;
    const se = sd / Math.sqrt(n);
    const crit = tail === 'two' ? MathLib.tInv(0.975, df) : MathLib.tInv(0.95, df);
    const tStat = (xbar - mu0) / se;
    const pVal =
      tail === 'two'
        ? 2 * (1 - MathLib.tCdf(Math.abs(tStat), df))
        : tail === 'gt'
          ? 1 - MathLib.tCdf(tStat, df)
          : MathLib.tCdf(tStat, df);
    const cl = tail === 'lt' ? -Infinity : xbar - crit * se;
    const cu = tail === 'gt' ? Infinity : xbar + crit * se;
    const reject =
      tail === 'two' ? Math.abs(tStat) >= crit : tail === 'gt' ? tStat >= crit : tStat <= -crit;
    const containsMu0 =
      tail === 'two' ? mu0 >= cl && mu0 <= cu : tail === 'gt' ? mu0 >= cl : mu0 <= cu;
    return { df, se, crit, tStat, pVal, cl, cu, reject, containsMu0 };
  }, [xbar, mu0, sd, n, tail]);

  // Axis coordinates for CI bar
  const axisMin = mu0 - 6;
  const axisMax = mu0 + 6;
  const mapX = (v: number) =>
    Math.max(12, Math.min(348, 12 + ((v - axisMin) / (axisMax - axisMin)) * 336));
  const xMu0 = mapX(mu0);
  const xEst = mapX(xbar);
  const xCl = isFinite(sync.cl) ? mapX(sync.cl) : 12;
  const xCu = isFinite(sync.cu) ? mapX(sync.cu) : 348;

  return (
    <div className="w-full h-full overflow-y-auto bg-[#F4F7FA] px-4 py-5 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-5 pb-10">
        {/* Top Algebraic Equivalence Principle Banner */}
        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-[#0F233C] text-white px-5 py-3.5 flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="text-[11px] font-semibold text-sky-200">
                视角 3 · 第五章核心桥梁（2022 考纲【了解】：置信区间估计和假设检验的关系）
              </div>
              <h2 className="text-base sm:text-lg font-extrabold">
                置信区间 (CI) ⇄ 假设检验 · 1:1 代数等价对照台
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenAux('aux_equiv')}
              className="rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 text-xs font-bold transition-colors"
            >
              查看完整原理与原题详析
            </button>
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-3.5 py-2.5">
                <div className="text-[11px] font-extrabold text-violet-900 mb-1">
                  纯代数恒等式（同分布、同检验水准 α）
                </div>
                <MathTex
                  tex={String.raw`\left|\frac{\bar{X} - \mu_0}{S_{\bar{X}}}\right| \ge t_{\alpha/2,\,\nu} \;\Longleftrightarrow\; \mu_0 \notin \left(\bar{X} - t_{\alpha/2,\,\nu} S_{\bar{X}},\; \bar{X} + t_{\alpha/2,\,\nu} S_{\bar{X}}\right)`}
                  display
                  masked={maskMode}
                />
              </div>
              <div className="text-xs leading-relaxed text-slate-600 space-y-1">
                <p>
                  <b className="text-teal-800">CI 独有优势：</b>
                  假设检验只回答“有无统计学意义（P≤α？）”；CI 除给出完全等价的检验结论外，还同步给出
                  <b>效应大小</b>与<b>估计精密度（区间宽度）</b>。
                </p>
                <p className="text-rose-700 font-semibold flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>
                    高频陷阱：两组各自 95% CI 略有重叠 ≠ P &gt; 0.05，严格等价必须看“差值 (μ₁−μ₂) 的 95% CI 是否包含 0”！
                  </span>
                </p>
              </div>
            </div>

            {/* Live Interactive Synchronized Equivalence Demo */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-extrabold text-[#0F233C] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                  拖动滑块实时验证：CI 越过 μ₀ 与 |t| 越过临界值同步翻转！
                </div>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-[11px] font-bold">
                  {(
                    [
                      ['two', '双侧'],
                      ['gt', '右侧单侧'],
                      ['lt', '左侧单侧'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTail(val)}
                      className={`px-2 py-0.5 rounded-md transition-colors ${
                        tail === val ? 'bg-[#0F233C] text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                <label className="bg-white rounded-lg border border-slate-200 px-2.5 py-1.5">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>
                      样本均数 <RichMathText text="X̄" />
                    </span>
                    <span className="font-mono-num text-[#2B4EC7]">{xbar.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={118}
                    max={128}
                    step={0.1}
                    value={xbar}
                    onChange={(e) => setXbar(parseFloat(e.target.value))}
                    className="w-full accent-[#2B4EC7] mt-1"
                  />
                </label>
                <label className="bg-white rounded-lg border border-slate-200 px-2.5 py-1.5">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>对比基准 μ₀</span>
                    <span className="font-mono-num text-violet-700">{mu0.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={120}
                    max={126}
                    step={0.1}
                    value={mu0}
                    onChange={(e) => setMu0(parseFloat(e.target.value))}
                    className="w-full accent-violet-700 mt-1"
                  />
                </label>
                <label className="bg-white rounded-lg border border-slate-200 px-2.5 py-1.5">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>样本量 n (S={sd})</span>
                    <span className="font-mono-num text-teal-700">n = {n}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={1}
                    value={n}
                    onChange={(e) => {
                      setN(parseInt(e.target.value, 10));
                      setSd(4.7);
                    }}
                    className="w-full accent-teal-700 mt-1"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Track A: CI Bar */}
                <div className="rounded-lg bg-white border border-teal-200 p-2.5 text-xs">
                  <div className="font-extrabold text-teal-800 mb-1">
                    左翼 · 95% 置信区间（ν={sync.df}）
                  </div>
                  <div className="font-mono-num text-[12px] font-bold text-slate-800">
                    ({isFinite(sync.cl) ? sync.cl.toFixed(2) : '−∞'},{' '}
                    {isFinite(sync.cu) ? sync.cu.toFixed(2) : '+∞'})
                  </div>
                  <svg viewBox="0 0 360 44" className="w-full h-11 mt-1">
                    <line x1="12" y1="22" x2="348" y2="22" stroke="#cbd5e1" strokeWidth="2" />
                    <line
                      x1={xMu0}
                      y1="4"
                      x2={xMu0}
                      y2="36"
                      stroke="#6d28d9"
                      strokeWidth="2"
                      strokeDasharray="4 2"
                    />
                    <text
                      x={xMu0}
                      y="43"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#6d28d9"
                    >
                      μ₀={mu0.toFixed(1)}
                    </text>
                    <line
                      x1={xCl}
                      y1="18"
                      x2={xCu}
                      y2="18"
                      stroke={sync.containsMu0 ? '#0d7a6f' : '#b91c3a'}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    <circle
                      cx={xEst}
                      cy="18"
                      r="4.5"
                      fill={sync.containsMu0 ? '#0d7a6f' : '#b91c3a'}
                    />
                  </svg>
                  <div
                    className={`font-bold text-[11.5px] ${
                      sync.containsMu0 ? 'text-teal-700' : 'text-rose-700'
                    }`}
                  >
                    {sync.containsMu0 ? '包含 μ₀ → 不拒绝 H₀' : '不包含 μ₀ → 拒绝 H₀'}
                  </div>
                </div>

                {/* Track B: t Test */}
                <div className="rounded-lg bg-white border border-rose-200 p-2.5 text-xs flex flex-col justify-between">
                  <div>
                    <div className="font-extrabold text-rose-800 mb-1">
                      右翼 · 单样本 t 检验（α=0.05）
                    </div>
                    <div className="font-mono-num text-[12px] text-slate-800 space-y-0.5">
                      <div>
                        t = <b>{sync.tStat.toFixed(3)}</b>，临界值 ={' '}
                        <b>
                          {tail === 'two' ? '±' : tail === 'gt' ? '+' : '−'}
                          {sync.crit.toFixed(3)}
                        </b>
                      </div>
                      <div>
                        精确 P <b>{fmtP(sync.pVal)}</b>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`mt-2 rounded-md px-2 py-1 text-[11.5px] font-bold flex items-center gap-1.5 ${
                      sync.reject
                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                        : 'bg-teal-50 text-teal-800 border border-teal-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {sync.reject ? '拒绝 H₀（与 CI 100% 同步！）' : '不拒绝 H₀（与 CI 100% 同步！）'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Symmetric 1:1 Pairs */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F233C]">
              四大核心场景 · 参数估计 (CI) ⇄ 假设检验 1:1 对称版图
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">
              点击任意场景右侧按钮，直接代入六模式验证器同屏验算
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {EQUIV_PAIR_ROWS.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-2 mb-3 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#0F233C] text-white px-2 py-0.5 text-xs font-extrabold">
                      <RichMathText text={row.scenario} />
                    </span>
                    <span className="rounded-md bg-violet-50 border border-violet-200 text-violet-800 px-2 py-0.5 text-[11px] font-bold">
                      无效基准值：<RichMathText text={row.nullValue} />
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenValidatorPreset(row.preset)}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-2.5 py-1 text-xs font-bold transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" /> 验证器双轨演练
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-stretch">
                  {/* CI Wing */}
                  <div className="md:col-span-5 rounded-xl border border-teal-200 bg-teal-50/40 p-3 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-extrabold text-teal-900 mb-1.5">
                        左翼 · <RichMathText text={row.ciTitle} />
                      </div>
                      <div className="rounded-lg bg-white border border-teal-200/80 px-2.5 py-1.5 mb-2">
                        <MathTex tex={row.ciTex} display masked={maskMode} />
                      </div>
                    </div>
                    <div className="text-[11.5px] font-semibold text-teal-900">
                      <RichMathText text={row.ciRule} />
                    </div>
                  </div>

                  {/* Center Bridge Icon */}
                  <div className="md:col-span-1 flex items-center justify-center">
                    <div className="w-9 h-9 rounded-full bg-violet-100 border border-violet-300 text-violet-800 flex items-center justify-center shadow-xs">
                      <ArrowLeftRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Hypothesis Test Wing */}
                  <div className="md:col-span-5 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-extrabold text-indigo-900 mb-1.5">
                        右翼 · <RichMathText text={row.testTitle} />
                      </div>
                      <div className="rounded-lg bg-white border border-indigo-200/80 px-2.5 py-1.5 mb-2">
                        <MathTex tex={row.testTex} display masked={maskMode} />
                      </div>
                    </div>
                    <div className="text-[11.5px] font-semibold text-indigo-900">
                      <RichMathText text={row.testRule} />
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5">
                  <b className="text-sky-800">SPSS 同步提示：</b>
                  <RichMathText text={row.spssNote} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
