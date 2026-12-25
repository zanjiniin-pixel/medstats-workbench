import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { MathLib } from '../stats/mathLib';

interface PowerSimulatorModalProps {
  open: boolean;
  onClose: () => void;
}

interface PowerPreset {
  id: string;
  label: string;
  mu0: number;
  delta: number;
  sigma: number;
  n: number;
  alpha: number;
  sided: 'one' | 'two';
  note: string;
}

const POWER_PRESETS: PowerPreset[] = [
  {
    id: 'plateau_ppt',
    label: '高原血红蛋白原图 (PPT 4.1)',
    mu0: 140,
    delta: 12,
    sigma: 24,
    n: 60,
    alpha: 0.05,
    sided: 'one',
    note: '复刻王梦瑶老师 PPT 4.1/4.2：H₀: μ=140 vs H₁: μ=152，σ=24, n=60, 单侧 α=0.05',
  },
  {
    id: 'rct_alpha',
    label: '严控 α：高风险新药 Ⅲ 期 RCT',
    mu0: 140,
    delta: 10,
    sigma: 20,
    n: 80,
    alpha: 0.01,
    sided: 'two',
    note: '压低假阳性 α=0.01（双侧），防止无效有毒新药误批上市；代价是 β 上升，需靠增大 n 补偿',
  },
  {
    id: 'screen_beta',
    label: '严控 β：传染病口岸初筛',
    mu0: 140,
    delta: 12,
    sigma: 24,
    n: 60,
    alpha: 0.1,
    sided: 'one',
    note: '适度放宽 α=0.10 换取极低漏诊率 β（高检验效能 1−β），宁可初筛多复查也不漏放真病例',
  },
  {
    id: 'big_n',
    label: '唯一双赢：增大样本量 n=160',
    mu0: 140,
    delta: 12,
    sigma: 24,
    n: 160,
    alpha: 0.01,
    sided: 'one',
    note: '仅增大样本量 n 可收窄 SE=σ/√n，在不放宽 α (0.01) 的同时把 β 压低到极小！',
  },
];

export const PowerSimulatorModal: React.FC<PowerSimulatorModalProps> = ({ open, onClose }) => {
  const [mu0, setMu0] = useState(140);
  const [delta, setDelta] = useState(12);
  const [sigma, setSigma] = useState(24);
  const [n, setN] = useState(60);
  const [alpha, setAlpha] = useState(0.05);
  const [sided, setSided] = useState<'one' | 'two'>('one');
  const [activeNote, setActiveNote] = useState(POWER_PRESETS[0].note);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const calc = useMemo(() => {
    const mu1 = mu0 + delta;
    const se = sigma / Math.sqrt(n);
    const zCrit = sided === 'one' ? MathLib.normInv(1 - alpha) : MathLib.normInv(1 - alpha / 2);
    const xCritHigh = mu0 + zCrit * se;
    const xCritLow = mu0 - zCrit * se;

    const beta =
      sided === 'one'
        ? MathLib.normCdf((xCritHigh - mu1) / se)
        : Math.max(
            0,
            MathLib.normCdf((xCritHigh - mu1) / se) - MathLib.normCdf((xCritLow - mu1) / se)
          );
    const power = Math.max(0, Math.min(1, 1 - beta));

    // Required n for 80% power (Z_0.80 = 0.8416)
    const zBeta80 = MathLib.normInv(0.8);
    const nReq80 = Math.ceil(Math.pow(((zCrit + zBeta80) * sigma) / Math.max(0.1, delta), 2));

    return { mu1, se, zCrit, xCritHigh, xCritLow, beta, power, nReq80 };
  }, [mu0, delta, sigma, n, alpha, sided]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 680;
      const h = canvas.clientHeight || 275;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const padL = 38;
      const padR = 24;
      const padT = 28;
      const padB = 34;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const xMin = mu0 - Math.max(3.6 * calc.se, 10);
      const xMax = calc.mu1 + Math.max(3.6 * calc.se, 10);
      const pdf0 = (x: number) => MathLib.normPdf((x - mu0) / calc.se) / calc.se;
      const pdf1 = (x: number) => MathLib.normPdf((x - calc.mu1) / calc.se) / calc.se;
      const yMax = pdf0(mu0) * 1.18;

      const mx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
      const my = (y: number) => padT + plotH - (y / yMax) * plotH;

      const fillCurve = (
        fn: (x: number) => number,
        from: number,
        to: number,
        color: string
      ) => {
        const a = Math.max(xMin, from);
        const b = Math.min(xMax, to);
        if (b <= a) return;
        ctx.beginPath();
        ctx.moveTo(mx(a), my(0));
        const steps = 110;
        for (let i = 0; i <= steps; i++) {
          const xv = a + (b - a) * (i / steps);
          ctx.lineTo(mx(xv), my(fn(xv)));
        }
        ctx.lineTo(mx(b), my(0));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      };

      // 1. Power (1-β) under H1 (teal)
      fillCurve(pdf1, calc.xCritHigh, xMax, 'rgba(13, 122, 111, 0.24)');
      if (sided === 'two') {
        fillCurve(pdf1, xMin, calc.xCritLow, 'rgba(13, 122, 111, 0.24)');
      }

      // 2. Type II error β under H1 (amber)
      if (sided === 'one') {
        fillCurve(pdf1, xMin, calc.xCritHigh, 'rgba(217, 119, 6, 0.34)');
      } else {
        fillCurve(pdf1, calc.xCritLow, calc.xCritHigh, 'rgba(217, 119, 6, 0.34)');
      }

      // 3. Type I error α under H0 (crimson)
      fillCurve(pdf0, calc.xCritHigh, xMax, 'rgba(185, 28, 58, 0.34)');
      if (sided === 'two') {
        fillCurve(pdf0, xMin, calc.xCritLow, 'rgba(185, 28, 58, 0.34)');
      }

      // Baseline X axis
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(padL, my(0));
      ctx.lineTo(w - padR, my(0));
      ctx.stroke();

      // Mean dashed lines
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#0F233C';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(mx(mu0), padT + 14);
      ctx.lineTo(mx(mu0), my(0));
      ctx.stroke();

      ctx.strokeStyle = '#0D7A6F';
      ctx.beginPath();
      ctx.moveTo(mx(calc.mu1), padT + 14);
      ctx.lineTo(mx(calc.mu1), my(0));
      ctx.stroke();
      ctx.restore();

      // H0 curve
      ctx.strokeStyle = '#0F233C';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const xv = xMin + (xMax - xMin) * (i / 220);
        if (i === 0) ctx.moveTo(mx(xv), my(pdf0(xv)));
        else ctx.lineTo(mx(xv), my(pdf0(xv)));
      }
      ctx.stroke();

      // H1 curve
      ctx.strokeStyle = '#0D7A6F';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const xv = xMin + (xMax - xMin) * (i / 220);
        if (i === 0) ctx.moveTo(mx(xv), my(pdf1(xv)));
        else ctx.lineTo(mx(xv), my(pdf1(xv)));
      }
      ctx.stroke();

      // Critical threshold vertical lines
      ctx.save();
      ctx.setLineDash([5, 3]);
      ctx.strokeStyle = '#B91C3A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx(calc.xCritHigh), padT);
      ctx.lineTo(mx(calc.xCritHigh), my(0));
      ctx.stroke();

      ctx.fillStyle = '#B91C3A';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `临界值 ${calc.xCritHigh.toFixed(1)}`,
        Math.max(padL + 42, Math.min(w - padR - 42, mx(calc.xCritHigh))),
        padT - 8
      );

      if (sided === 'two') {
        ctx.beginPath();
        ctx.moveTo(mx(calc.xCritLow), padT + 10);
        ctx.lineTo(mx(calc.xCritLow), my(0));
        ctx.stroke();
        ctx.fillText(
          `${calc.xCritLow.toFixed(1)}`,
          Math.max(padL + 26, mx(calc.xCritLow)),
          my(0) + 15
        );
      }
      ctx.restore();

      // Peak labels
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F233C';
      ctx.fillText(`H₀: μ₀ = ${mu0}`, mx(mu0), padT + 11);
      ctx.fillStyle = '#0D7A6F';
      ctx.fillText(`H₁: μ₁ = ${calc.mu1}`, mx(calc.mu1), padT + 11);

      // Axis labels
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(String(mu0), mx(mu0), my(0) + 15);
      ctx.fillText(String(calc.mu1), mx(calc.mu1), my(0) + 15);

      // Direct non-color region text annotations inside peaks
      ctx.font = 'bold 11px sans-serif';
      if (calc.beta > 0.04) {
        const bx = Math.min(calc.xCritHigh - calc.se * 0.45, calc.mu1 - calc.se * 0.45);
        ctx.fillStyle = '#92400E';
        ctx.fillText(`β=${(calc.beta * 100).toFixed(1)}%`, mx(bx), my(pdf1(bx) * 0.45));
      }
      if (calc.power > 0.08) {
        const px = Math.max(calc.xCritHigh + calc.se * 0.65, calc.mu1 + calc.se * 0.25);
        ctx.fillStyle = '#115E59';
        ctx.fillText(`1−β=${(calc.power * 100).toFixed(1)}%`, mx(px), my(pdf1(px) * 0.55));
      }
    };

    const raf = requestAnimationFrame(draw);
    window.addEventListener('resize', draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', draw);
    };
  }, [open, mu0, calc, sided]);

  if (!open) return null;

  const applyPreset = (p: PowerPreset) => {
    setMu0(p.mu0);
    setDelta(p.delta);
    setSigma(p.sigma);
    setN(p.n);
    setAlpha(p.alpha);
    setSided(p.sided);
    setActiveNote(p.note);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[940px] max-h-[92vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F233C] to-[#0D7A6F] text-white flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-teal-100">
              新增高提分互动模块 A · 复刻王梦瑶 PPT 4.1/4.2 高原血红蛋白双峰图
            </div>
            <h2 className="text-[15.5px] font-extrabold">
              α / β / 检验效能 (1 − β) 双峰动态模拟器
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭模拟器"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {/* Clinical Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-slate-500 mr-1">🎯 经典考场情景：</span>
            {POWER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className="rounded-full border border-slate-300 bg-slate-50 hover:bg-teal-50 hover:border-teal-400 text-slate-800 px-2.5 py-1 text-[11px] font-bold transition-colors"
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => applyPreset(POWER_PRESETS[0])}
              className="ml-auto inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="w-3 h-3" /> 重置原图
            </button>
          </div>

          {/* Live Readout KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-2.5">
              <div className="text-[11px] font-bold text-rose-800">Ⅰ型错误 α（假阳性）</div>
              <div className="text-xl font-extrabold font-mono-num text-rose-700 mt-0.5">
                {(alpha * 100).toFixed(1)}%
              </div>
              <div className="text-[10.5px] text-rose-700/80">弃真概率（人为预设）</div>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-2.5">
              <div className="text-[11px] font-bold text-amber-900">Ⅱ型错误 β（假阴性）</div>
              <div className="text-xl font-extrabold font-mono-num text-amber-800 mt-0.5">
                {(calc.beta * 100).toFixed(2)}%
              </div>
              <div className="text-[10.5px] text-amber-800/80">存伪漏检概率</div>
            </div>
            <div className="rounded-xl border border-teal-300 bg-teal-50/80 p-2.5">
              <div className="text-[11px] font-bold text-teal-900">检验效能 Power (1−β)</div>
              <div className="text-xl font-extrabold font-mono-num text-teal-700 mt-0.5">
                {(calc.power * 100).toFixed(2)}%
              </div>
              <div className="text-[10.5px] font-bold text-teal-800">
                {calc.power >= 0.8 ? '✓ 达标 (≥ 80%)' : `偏低（达80%需 n ≥ ${calc.nReq80}）`}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="text-[11px] font-bold text-slate-700">标准误 SE &amp; 临界线</div>
              <div className="text-lg font-extrabold font-mono-num text-[#0F233C] mt-0.5">
                SE = {calc.se.toFixed(2)}
              </div>
              <div className="text-[10.5px] font-mono-num text-slate-600">
                X_crit = {calc.xCritHigh.toFixed(2)} (Z={calc.zCrit.toFixed(2)})
              </div>
            </div>
          </div>

          {/* High-DPI Dual-Peak Canvas */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px] font-semibold text-slate-600">
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-3.5 h-0.5 bg-[#0F233C] inline-block" /> H₀ 分布 N(μ₀, σ²/n)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3.5 h-0.5 bg-[#0D7A6F] inline-block" /> H₁ 分布 N(μ₁, σ²/n)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-2 rounded-xs bg-rose-600/35 border border-rose-700 inline-block" />{' '}
                  α 拒绝域
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-2 rounded-xs bg-amber-500/40 border border-amber-700 inline-block" />{' '}
                  β 漏检区
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-2 rounded-xs bg-teal-600/25 border border-teal-700 inline-block" />{' '}
                  1−β 检验效能区
                </span>
              </div>
            </div>
            <canvas
              ref={canvasRef}
              className="w-full h-[265px] block bg-white border border-slate-200 rounded-lg"
            />
          </div>

          {/* Real-time Interactive Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
            <label className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex justify-between font-bold text-slate-700">
                <span>样本量 n</span>
                <span className="font-mono-num text-[#2B4EC7]">{n}</span>
              </div>
              <input
                type="range"
                min={10}
                max={300}
                step={2}
                value={n}
                onChange={(e) => setN(parseInt(e.target.value, 10))}
                className="w-full accent-[#2B4EC7] mt-1.5"
              />
              <div className="text-[10.5px] text-slate-500 mt-1">↑n 缩小 SE，双峰变瘦分离</div>
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex justify-between font-bold text-slate-700">
                <span>总体标准差 σ</span>
                <span className="font-mono-num text-orange-700">{sigma}</span>
              </div>
              <input
                type="range"
                min={6}
                max={45}
                step={1}
                value={sigma}
                onChange={(e) => setSigma(parseInt(e.target.value, 10))}
                className="w-full accent-orange-700 mt-1.5"
              />
              <div className="text-[10.5px] text-slate-500 mt-1">↓σ 降低个体变异，提高效能</div>
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex justify-between font-bold text-slate-700">
                <span>总体真差 Δ</span>
                <span className="font-mono-num text-teal-700">+{delta}</span>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                step={1}
                value={delta}
                onChange={(e) => setDelta(parseInt(e.target.value, 10))}
                className="w-full accent-teal-700 mt-1.5"
              />
              <div className="text-[10.5px] text-slate-500 mt-1">↑Δ 拉开两峰距离，β 骤降</div>
            </label>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex justify-between font-bold text-slate-700">
                <span>检验水准 α</span>
                <span className="font-mono-num text-rose-700">{alpha.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0.005}
                max={0.2}
                step={0.005}
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full accent-rose-700 mt-1.5"
              />
              <div className="flex gap-1 mt-1">
                {[0.01, 0.05, 0.1].map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAlpha(a)}
                    className={`flex-1 rounded border text-[10px] font-mono-num font-bold py-0.5 ${
                      Math.abs(alpha - a) < 0.001
                        ? 'bg-rose-700 text-white border-rose-700'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col justify-between">
              <div className="font-bold text-slate-700 mb-1.5">单 / 双侧检验</div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setSided('one')}
                  className={`rounded-md border py-1.5 text-[11px] font-bold ${
                    sided === 'one'
                      ? 'bg-[#0F233C] text-white border-[#0F233C]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  单侧 (μ&gt;μ₀)
                </button>
                <button
                  type="button"
                  onClick={() => setSided('two')}
                  className={`rounded-md border py-1.5 text-[11px] font-bold ${
                    sided === 'two'
                      ? 'bg-[#0F233C] text-white border-[#0F233C]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  双侧 (μ≠μ₀)
                </button>
              </div>
              <div className="text-[10.5px] text-slate-500 mt-1">方向正确时单侧效能更高</div>
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed">
            <b className="text-sky-900">💡 考场核心规律解读：</b>
            {activeNote}。牢记：<b>α + β ≠ 1</b>（二者分别建立在 H₀ 真与 H₁ 真两种不同世界下）；n 固定时
            α 与 β 此消彼长，唯有<b>增大样本量 n</b> 可在不放松 α 的前提下同步降低 β！
          </div>
        </div>
      </div>
    </div>
  );
};
