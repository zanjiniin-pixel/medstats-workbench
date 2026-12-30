// Dual Visual Interactive Lab for Epidemiology:
// Tab 1: 筛检双峰截断值 + 实时 ROC + Bayes 患病率→PPV/NPV 联动模拟器
// Tab 2: 混杂偏倚分层沙盘（辛普森悖论 & Mantel-Haenszel 实时演示）

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Layers, RotateCcw, Sparkles, X } from 'lucide-react';
import { MathLib } from '../stats/mathLib';
import {
  calcScreeningSimulation,
  calcStratifiedCaseControl,
  type Stratum2x2,
} from '../epi/epiMath';

export type EpiSimulatorTab = 'screening_roc' | 'confounding';

interface EpiSimulatorModalProps {
  open: boolean;
  initialTab: EpiSimulatorTab;
  tabNonce: number;
  onClose: () => void;
}

export const EpiSimulatorModal: React.FC<EpiSimulatorModalProps> = ({
  open,
  initialTab,
  tabNonce,
  onClose,
}) => {
  const [tab, setTab] = useState<EpiSimulatorTab>(initialTab);

  // Tab 1: Bimodal Screening + ROC + Bayes PPV
  const [mu0] = useState(5.2);
  const [sd0] = useState(0.75);
  const [mu1, setMu1] = useState(7.4);
  const [sd1] = useState(0.95);
  const [cutoff, setCutoff] = useState(6.2);
  const [prev, setPrev] = useState(0.1);

  const bimodalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ppvCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 2: Confounding Sandbox (2 strata)
  const [confPresetLabel, setConfPresetLabel] = useState('经典辛普森悖论（关联方向完全翻转！）');
  const [strata, setStrata] = useState<Stratum2x2[]>([
    { name: '分层 1（低危层，如不吸烟/青年）', a: 18, b: 182, c: 2, d: 38 },
    { name: '分层 2（高危层，如重度吸烟/老年）', a: 12, b: 28, c: 90, d: 310 },
  ]);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab, tabNonce]);

  const sim = useMemo(
    () => calcScreeningSimulation(mu0, sd0, mu1, sd1, cutoff, prev),
    [mu0, sd0, mu1, sd1, cutoff, prev]
  );

  const confRes = useMemo(() => calcStratifiedCaseControl(strata), [strata]);

  // Draw High-DPI Canvas 1: Bimodal Distributions + Cut-off
  useEffect(() => {
    if (!open || tab !== 'screening_roc') return;
    const canvas = bimodalCanvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 540;
    const h = 220;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 34, r: 16, t: 24, b: 30 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const xMin = 2.5;
    const xMax = 11.0;
    const maxY = Math.max(MathLib.normPdf(0) / sd0, MathLib.normPdf(0) / sd1) * 1.12;

    const sx = (x: number) => pad.l + ((x - xMin) / (xMax - xMin)) * pw;
    const sy = (y: number) => pad.t + ph - (y / maxY) * ph;

    // Axes
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t + ph);
    ctx.lineTo(w - pad.r, pad.t + ph);
    ctx.stroke();

    // Fill FP (healthy >= cutoff) in rose
    ctx.fillStyle = 'rgba(225, 29, 72, 0.24)';
    ctx.beginPath();
    ctx.moveTo(sx(cutoff), sy(0));
    for (let x = cutoff; x <= xMax; x += 0.04) {
      ctx.lineTo(sx(x), sy(MathLib.normPdf((x - mu0) / sd0) / sd0));
    }
    ctx.lineTo(sx(xMax), sy(0));
    ctx.closePath();
    ctx.fill();

    // Fill FN (diseased <= cutoff) in amber
    ctx.fillStyle = 'rgba(217, 119, 6, 0.26)';
    ctx.beginPath();
    ctx.moveTo(sx(xMin), sy(0));
    for (let x = xMin; x <= cutoff; x += 0.04) {
      ctx.lineTo(sx(x), sy(MathLib.normPdf((x - mu1) / sd1) / sd1));
    }
    ctx.lineTo(sx(cutoff), sy(0));
    ctx.closePath();
    ctx.fill();

    // Healthy curve
    ctx.strokeStyle = '#0D7A6F';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = xMin; x <= xMax; x += 0.04) {
      const y = MathLib.normPdf((x - mu0) / sd0) / sd0;
      if (x === xMin) ctx.moveTo(sx(x), sy(y));
      else ctx.lineTo(sx(x), sy(y));
    }
    ctx.stroke();

    // Diseased curve
    ctx.strokeStyle = '#2B4EC7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = xMin; x <= xMax; x += 0.04) {
      const y = MathLib.normPdf((x - mu1) / sd1) / sd1;
      if (x === xMin) ctx.moveTo(sx(x), sy(y));
      else ctx.lineTo(sx(x), sy(y));
    }
    ctx.stroke();

    // Optimal Youden dashed guide
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(sx(sim.optimalCutoff), pad.t);
    ctx.lineTo(sx(sim.optimalCutoff), pad.t + ph);
    ctx.stroke();
    ctx.restore();

    // Active Cut-off red line
    ctx.strokeStyle = '#B91C3A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx(cutoff), pad.t - 4);
    ctx.lineTo(sx(cutoff), pad.t + ph);
    ctx.stroke();

    // Labels
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#0D7A6F';
    ctx.fillText('非病人群 (TN / FP)', sx(mu0) - 44, pad.t + 10);
    ctx.fillStyle = '#1E3A8A';
    ctx.fillText('患病人群 (FN / TP)', sx(mu1) - 42, pad.t + 10);
    ctx.fillStyle = '#B91C3A';
    ctx.fillText(`截断值 = ${cutoff.toFixed(2)}`, Math.min(w - 95, Math.max(pad.l, sx(cutoff) - 34)), pad.t - 8);

    // X ticks
    ctx.fillStyle = '#64748B';
    ctx.font = '10px monospace';
    for (let tick = 3; tick <= 10; tick += 1) {
      ctx.fillText(String(tick), sx(tick) - 4, pad.t + ph + 16);
    }
  }, [open, tab, mu0, sd0, mu1, sd1, cutoff, sim.optimalCutoff]);

  // Draw High-DPI Canvas 2: ROC Curve
  useEffect(() => {
    if (!open || tab !== 'screening_roc') return;
    const canvas = rocCanvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 260;
    const h = 210;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 38, r: 16, t: 18, b: 30 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const sx = (v: number) => pad.l + v * pw;
    const sy = (v: number) => pad.t + (1 - v) * ph;

    // Frame + chance diagonal
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(pad.l, pad.t, pw, ph);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(sx(0), sy(0));
    ctx.lineTo(sx(1), sy(1));
    ctx.stroke();
    ctx.restore();

    // Shaded AUC
    ctx.fillStyle = 'rgba(43, 78, 199, 0.12)';
    ctx.beginPath();
    ctx.moveTo(sx(0), sy(0));
    sim.rocPoints.forEach((pt) => ctx.lineTo(sx(pt.fpr), sy(pt.tpr)));
    ctx.lineTo(sx(1), sy(0));
    ctx.closePath();
    ctx.fill();

    // ROC Curve
    ctx.strokeStyle = '#2B4EC7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    sim.rocPoints.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(sx(pt.fpr), sy(pt.tpr));
      else ctx.lineTo(sx(pt.fpr), sy(pt.tpr));
    });
    ctx.stroke();

    // Active cut-off point
    ctx.fillStyle = '#B91C3A';
    ctx.beginPath();
    ctx.arc(sx(sim.fpr), sy(sim.se), 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#0F233C';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`ROC 曲线 (AUC = ${sim.auc.toFixed(3)})`, pad.l + 6, pad.t + 14);
    ctx.fillStyle = '#64748B';
    ctx.font = '10px sans-serif';
    ctx.fillText('1 - 特异度 (FPR)', pad.l + pw / 2 - 38, h - 8);
    ctx.fillText('Se', 10, pad.t + 12);
  }, [open, tab, sim]);

  // Draw High-DPI Canvas 3: Bayes PPV / NPV vs Prevalence
  useEffect(() => {
    if (!open || tab !== 'screening_roc') return;
    const canvas = ppvCanvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 260;
    const h = 210;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = { l: 38, r: 16, t: 18, b: 30 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const sx = (v: number) => pad.l + v * pw;
    const sy = (v: number) => pad.t + (1 - v) * ph;

    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(pad.l, pad.t, pw, ph);

    // PPV curve (rose)
    ctx.strokeStyle = '#BE123C';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    sim.ppvCurve.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(sx(pt.prev), sy(pt.ppv));
      else ctx.lineTo(sx(pt.prev), sy(pt.ppv));
    });
    ctx.stroke();

    // NPV curve (teal)
    ctx.strokeStyle = '#0D7A6F';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    sim.ppvCurve.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(sx(pt.prev), sy(pt.npv));
      else ctx.lineTo(sx(pt.prev), sy(pt.npv));
    });
    ctx.stroke();

    // Active prevalence marker
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = '#0F233C';
    ctx.beginPath();
    ctx.moveTo(sx(prev), pad.t);
    ctx.lineTo(sx(prev), pad.t + ph);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#BE123C';
    ctx.beginPath();
    ctx.arc(sx(prev), sy(sim.ppv), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0D7A6F';
    ctx.beginPath();
    ctx.arc(sx(prev), sy(sim.npv), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillStyle = '#BE123C';
    ctx.fillText(`Pr+ ${(sim.ppv * 100).toFixed(1)}%`, pad.l + 6, pad.t + 14);
    ctx.fillStyle = '#0D7A6F';
    ctx.fillText(`Pr- ${(sim.npv * 100).toFixed(1)}%`, pad.l + 78, pad.t + 14);
    ctx.fillStyle = '#64748B';
    ctx.font = '10px sans-serif';
    ctx.fillText('人群现患率 P (0% → 100%)', pad.l + pw / 2 - 58, h - 8);
  }, [open, tab, sim, prev]);

  const applyConfoundingPreset = (kind: 'simpson' | 'ppt_alcohol' | 'interaction') => {
    if (kind === 'simpson') {
      setConfPresetLabel('经典辛普森悖论（未分层表面负关联 cOR = 0.54 < 1 → 分层后真实正关联 OR_MH = 1.56 > 1！）');
      setStrata([
        { name: '低危层（如不吸烟 / 青年）', a: 18, b: 182, c: 2, d: 38 },
        { name: '高危层（如重度吸烟 / 老年）', a: 12, b: 28, c: 90, d: 310 },
      ]);
    } else if (kind === 'ppt_alcohol') {
      setConfPresetLabel('PPT P69–P71 原题：饮酒×食管癌按吸烟分层（弱正混杂，cOR 4.35 → OR_MH 4.05）');
      setStrata([
        { name: '不吸烟层', a: 62, b: 207, c: 16, d: 241 },
        { name: '吸烟层', a: 102, b: 190, c: 20, d: 138 },
      ]);
    } else {
      setConfPresetLabel('效应修饰（交互作用）：两层 OR 显著异质（Woolf P < 0.05），禁止强行合并！');
      setStrata([
        { name: '无基础病层（无显著关联）', a: 30, b: 120, c: 30, d: 120 },
        { name: '合并基础病层（强危险因素）', a: 95, b: 45, c: 15, d: 135 },
      ]);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0F233C] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-teal-300" />
            <div>
              <h2 className="text-[15px] sm:text-base font-extrabold">
                流行病学 · 双视觉互动模拟器
              </h2>
              <p className="text-[11px] text-slate-300">
                实时拖动滑块，吃透第 8 章筛检截断值/ROC/PPV 联动 与 第 6 章混杂偏倚/辛普森悖论
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭流病模拟器"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab('screening_roc')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
              tab === 'screening_roc'
                ? 'bg-[#0F233C] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> 筛检双峰截断值 + ROC + PPV 模拟
          </button>
          <button
            type="button"
            onClick={() => setTab('confounding')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all ${
              tab === 'confounding'
                ? 'bg-[#0F233C] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> 混杂偏倚分层沙盘（辛普森悖论）
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs text-slate-800">
          {tab === 'screening_roc' ? (
            <>
              {/* Clinical Scenario Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-extrabold text-teal-800 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> 经典截断原则一键切换：
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMu1(7.4);
                    setCutoff(5.55);
                    setPrev(0.1);
                  }}
                  className="rounded-full border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-2.5 py-0.5 text-[11px] font-bold"
                >
                  漏诊后果严重 → 左移保高 Se
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMu1(7.4);
                    setCutoff(Number(sim.optimalCutoff.toFixed(2)));
                    setPrev(0.1);
                  }}
                  className="rounded-full border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 px-2.5 py-0.5 text-[11px] font-bold"
                >
                  约登指数最大平衡点
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMu1(7.4);
                    setCutoff(6.95);
                    setPrev(0.1);
                  }}
                  className="rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-900 px-2.5 py-0.5 text-[11px] font-bold"
                >
                  误诊代价大 → 右移保高 Sp / Pr+
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMu1(7.4);
                    setCutoff(6.2);
                    setPrev(0.35);
                  }}
                  className="rounded-full border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 px-2.5 py-0.5 text-[11px] font-bold"
                >
                  高危人群策略（P 升至 35% 飙升 Pr+）
                </button>
              </div>

              {/* Sliders + Telemetry */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="text-rose-800">阳性截断值（红线）</span>
                      <span className="font-mono-num text-rose-800">{cutoff.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={4.2}
                      max={8.6}
                      step={0.05}
                      value={cutoff}
                      onChange={(e) => setCutoff(Number(e.target.value))}
                      className="w-full accent-rose-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="text-teal-800">目标人群现患率 P（仅影响 Pr+/Pr-）</span>
                      <span className="font-mono-num text-teal-800">{(prev * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.01}
                      max={0.6}
                      step={0.01}
                      value={prev}
                      onChange={(e) => setPrev(Number(e.target.value))}
                      className="w-full accent-teal-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="text-indigo-800">患者均值 μ₁（反映两峰分离度/AUC）</span>
                      <span className="font-mono-num text-indigo-800">{mu1.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={5.8}
                      max={8.8}
                      step={0.1}
                      value={mu1}
                      onChange={(e) => setMu1(Number(e.target.value))}
                      className="w-full accent-indigo-700"
                    />
                  </div>

                  {/* Live 6 Telemetry Cards */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-lg bg-white border border-indigo-200 p-2 text-center">
                      <div className="text-[10px] font-bold text-indigo-700">灵敏度 Se</div>
                      <div className="text-sm font-extrabold font-mono-num text-indigo-950">
                        {(sim.se * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-white border border-teal-200 p-2 text-center">
                      <div className="text-[10px] font-bold text-teal-700">特异度 Sp</div>
                      <div className="text-sm font-extrabold font-mono-num text-teal-950">
                        {(sim.sp * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-2 text-center">
                      <div className="text-[10px] font-bold text-slate-600">约登指数</div>
                      <div className="text-sm font-extrabold font-mono-num text-[#0F233C]">
                        {sim.youden.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-rose-50 border border-rose-200 p-2 text-center">
                      <div className="text-[10px] font-bold text-rose-700">阳性预测 Pr+</div>
                      <div className="text-sm font-extrabold font-mono-num text-rose-950">
                        {(sim.ppv * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-center">
                      <div className="text-[10px] font-bold text-emerald-700">阴性预测 Pr-</div>
                      <div className="text-sm font-extrabold font-mono-num text-emerald-950">
                        {(sim.npv * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-2 text-center">
                      <div className="text-[10px] font-bold text-slate-600">ROC AUC</div>
                      <div className="text-sm font-extrabold font-mono-num text-[#0F233C]">
                        {sim.auc.toFixed(3)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                    <canvas ref={bimodalCanvasRef} className="w-full h-[220px] block" />
                    <div className="text-[10.5px] text-slate-500 px-1 flex justify-between flex-wrap gap-1">
                      <span>粉红阴影 = 假阳性误诊 (α = 1-Sp) · 琥珀阴影 = 假阴性漏诊 (β = 1-Se)</span>
                      <span>灰虚线 = 约登指数最大平衡点 ({sim.optimalCutoff.toFixed(2)})</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower Dual Charts: ROC + PPV/NPV */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <canvas ref={rocCanvasRef} className="w-full h-[210px] block" />
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <canvas ref={ppvCanvasRef} className="w-full h-[210px] block" />
                </div>
              </div>
            </>
          ) : (
            /* ================= TAB 2: CONFOUNDING SANDBOX ================= */
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold text-teal-800 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> 经典混杂情景一键载入：
                </span>
                <button
                  type="button"
                  onClick={() => applyConfoundingPreset('simpson')}
                  className="rounded-full border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 px-3 py-1 text-[11px] font-bold"
                >
                  🔥 辛普森悖论（方向翻转！）
                </button>
                <button
                  type="button"
                  onClick={() => applyConfoundingPreset('ppt_alcohol')}
                  className="rounded-full border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 px-3 py-1 text-[11px] font-bold"
                >
                  📘 PPT 原题：饮酒×食管癌按吸烟分层
                </button>
                <button
                  type="button"
                  onClick={() => applyConfoundingPreset('interaction')}
                  className="rounded-full border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-3 py-1 text-[11px] font-bold"
                >
                  ⚡ 效应修饰交互作用（异质禁合并）
                </button>
                <button
                  type="button"
                  onClick={() => applyConfoundingPreset('simpson')}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600"
                >
                  <RotateCcw className="w-3 h-3" /> 重置
                </button>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-2.5 font-bold text-amber-950">
                当前沙盘：{confPresetLabel}
              </div>

              {/* Editable Strata Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {strata.map((st, idx) => {
                  const res = confRes.strataResults[idx];
                  return (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#0F233C]">{st.name}</span>
                        <span className="rounded-full bg-indigo-100 text-indigo-900 px-2.5 py-0.5 font-mono-num font-extrabold">
                          OR_{idx + 1} = {res.or.toFixed(2)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            ['a', '病例且暴露 (a)'],
                            ['b', '对照且暴露 (b)'],
                            ['c', '病例未暴露 (c)'],
                            ['d', '对照未暴露 (d)'],
                          ] as const
                        ).map(([k, lbl]) => (
                          <div key={k} className="rounded-lg bg-white border border-slate-200 p-2 space-y-1">
                            <div className="flex justify-between text-[10.5px] font-bold text-slate-600">
                              <span>{lbl}</span>
                              <span className="font-mono-num text-[#0F233C]">{st[k]}</span>
                            </div>
                            <input
                              type="range"
                              min={1}
                              max={350}
                              value={st[k]}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setStrata(
                                  strata.map((row, i) => (i === idx ? { ...row, [k]: val } : row))
                                );
                              }}
                              className="w-full accent-[#0F233C]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dramatic Crude vs Adjusted Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border-2 border-rose-300 bg-rose-50/70 p-3.5">
                  <div className="text-[11px] font-extrabold text-rose-800">未分层粗 cOR（含混杂）</div>
                  <div className="text-2xl font-extrabold font-mono-num text-rose-950 mt-0.5">
                    {confRes.crude.or.toFixed(2)}
                  </div>
                  <div className="text-[10.5px] text-rose-800 font-bold">
                    {confRes.crude.or > 1 ? '表面呈正关联 (>1)' : '表面呈负关联 (<1)'}
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
                  <div className="text-[11px] font-bold text-indigo-800">各层 OR 对比</div>
                  <div className="text-base font-extrabold font-mono-num text-indigo-950 mt-1">
                    OR₁ = {confRes.strataResults[0].or.toFixed(2)}
                    <br />
                    OR₂ = {confRes.strataResults[1].or.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl border-2 border-teal-400 bg-teal-50/80 p-3.5">
                  <div className="text-[11px] font-extrabold text-teal-800">调整后 OR_MH (aOR)</div>
                  <div className="text-2xl font-extrabold font-mono-num text-teal-950 mt-0.5">
                    {confRes.orMH.toFixed(2)}
                  </div>
                  <div className="text-[10.5px] text-teal-800 font-mono-num">
                    χ²_MH = {confRes.chi2MH.toFixed(2)} (P {MathLib.fmtP(confRes.pMH)})
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] font-bold text-slate-600">Woolf 齐性检验</div>
                  <div className="text-base font-extrabold font-mono-num text-[#0F233C] mt-1">
                    P {MathLib.fmtP(confRes.woolfPHom)}
                  </div>
                  <div
                    className={`text-[11px] font-extrabold mt-0.5 ${
                      confRes.isHomogeneous ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {confRes.isHomogeneous ? '同质（允许合并）' : '异质（存在交互作用）'}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-300 bg-white p-4 text-[12.5px] leading-relaxed font-semibold text-[#0F233C]">
                🔍 <b>实时流行病学诊断结论：</b>
                {confRes.confoundingVerdict}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
