import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Copy, Check, AlertTriangle, ArrowUpRight, FlaskConical } from 'lucide-react';
import { MathLib, fmtP, fmtSpssSig } from '../stats/mathLib';
import {
  DEFAULT_CALC_VALUES,
  PRESET_LIST,
  PRESETS,
  type CalcMode,
  type CalcValues,
  type CaliberChoice,
  type Chi2Sub,
  type PresetKey,
  type TailType,
  type TwoTSub,
  type VarOpt,
} from '../stats/presets';
import { runStatEngine, type PlotSpec } from '../stats/engine';
import {
  RAW_DATA_PRESETS,
  computeDescriptiveStats,
  leveneTestTwoGroups,
  parseRawSeries,
  tryParseTwoColumnPaste,
  type RawDataShape,
} from '../stats/rawData';
import { RichMathText } from './MathTex';
import { RawDataLab, type RawHandoffPayload, type RawLabSeed } from './RawDataLab';

type ValidatorTab = 'raw_lab' | CalcMode;

interface ValidatorModalProps {
  open: boolean;
  initialPreset?: PresetKey | null;
  presetNonce: number;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const MODE_TABS: { id: CalcMode; label: string }[] = [
  { id: 'mean_ci', label: '① 总体均数 CI' },
  { id: 'mean_test', label: '② 单样本 t / Z' },
  { id: 'rate_ci', label: '③ 总体率 π CI' },
  { id: 'two_t', label: "④ 配对 / 两独立 t·t'" },
  { id: 'chi2_2x2', label: '⑤ 四格表 / McNemar' },
  { id: 'chi2_rc', label: '⑥ 动态 R×C 列表' },
];

const CHIP_TONE: Record<string, string> = {
  teal: 'bg-teal-50 border-teal-300 text-teal-800 hover:bg-teal-100',
  crimson: 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100',
  danger: 'bg-red-100 border-red-400 text-red-900 hover:bg-red-200',
  slate: 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200',
  indigo: 'bg-indigo-50 border-indigo-300 text-indigo-800 hover:bg-indigo-100',
  orange: 'bg-orange-50 border-orange-300 text-orange-800 hover:bg-orange-100',
  amber: 'bg-amber-50 border-amber-400 text-amber-900 hover:bg-amber-100',
};

function drawPlot(canvas: HTMLCanvasElement, plot: PlotSpec, overlayZ: boolean) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 560;
  const h = canvas.clientHeight || 220;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  if (plot.kind === 't_or_z') {
    const padL = 32;
    const padR = 20;
    const padT = 22;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const xMax = Math.max(4.2, Math.min(9, Math.max(Math.abs(plot.stat), Math.abs(plot.crit)) + 1.0));
    const xMin = -xMax;
    const pdf = (x: number) => (plot.useZ ? MathLib.normPdf(x) : MathLib.tPdf(x, plot.df));
    const yMax = Math.max(MathLib.normPdf(0), pdf(0)) * 1.14;

    const mx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const my = (y: number) => padT + plotH - (y / yMax) * plotH;

    const fillRange = (a: number, b: number, color: string) => {
      if (b <= a) return;
      ctx.beginPath();
      ctx.moveTo(mx(a), my(0));
      for (let i = 0; i <= 90; i++) {
        const xv = a + (b - a) * (i / 90);
        ctx.lineTo(mx(xv), my(pdf(xv)));
      }
      ctx.lineTo(mx(b), my(0));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    if (plot.tail === 'two') {
      fillRange(xMin, -plot.crit, 'rgba(185,28,58,0.26)');
      fillRange(plot.crit, xMax, 'rgba(185,28,58,0.26)');
      fillRange(xMin, -Math.max(0, Math.abs(plot.stat)), 'rgba(245,158,11,0.34)');
      fillRange(Math.max(0, Math.abs(plot.stat)), xMax, 'rgba(245,158,11,0.34)');
    } else if (plot.tail === 'gt') {
      fillRange(plot.crit, xMax, 'rgba(185,28,58,0.26)');
      fillRange(Math.max(xMin, plot.stat), xMax, 'rgba(245,158,11,0.34)');
    } else {
      fillRange(xMin, -plot.crit, 'rgba(185,28,58,0.26)');
      fillRange(xMin, Math.min(xMax, plot.stat), 'rgba(245,158,11,0.34)');
    }

    // Axes
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, my(0));
    ctx.lineTo(w - padR, my(0));
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(mx(0), padT);
    ctx.lineTo(mx(0), my(0));
    ctx.stroke();
    ctx.restore();

    // N(0,1) dashed reference
    if (overlayZ && !plot.useZ && plot.allowOverlayZ) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const xv = xMin + (xMax - xMin) * (i / 180);
        if (i === 0) ctx.moveTo(mx(xv), my(MathLib.normPdf(xv)));
        else ctx.lineTo(mx(xv), my(MathLib.normPdf(xv)));
      }
      ctx.stroke();
      ctx.restore();
    }

    // Main curve
    ctx.strokeStyle = '#0F233C';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const xv = xMin + (xMax - xMin) * (i / 200);
      if (i === 0) ctx.moveTo(mx(xv), my(pdf(xv)));
      else ctx.lineTo(mx(xv), my(pdf(xv)));
    }
    ctx.stroke();

    // Critical markers
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#B91C3A';
    ctx.lineWidth = 1.4;
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#B91C3A';
    ctx.textAlign = 'center';
    if (plot.tail === 'two' || plot.tail === 'gt') {
      ctx.beginPath();
      ctx.moveTo(mx(plot.crit), padT + 6);
      ctx.lineTo(mx(plot.crit), my(0));
      ctx.stroke();
      ctx.fillText('+' + plot.crit.toFixed(2), mx(plot.crit), my(0) + 13);
    }
    if (plot.tail === 'two' || plot.tail === 'lt') {
      ctx.beginPath();
      ctx.moveTo(mx(-plot.crit), padT + 6);
      ctx.lineTo(mx(-plot.crit), my(0));
      ctx.stroke();
      ctx.fillText('−' + plot.crit.toFixed(2), mx(-plot.crit), my(0) + 13);
    }
    ctx.restore();

    // Statistic pin
    const clamped = Math.max(xMin + 0.1, Math.min(xMax - 0.1, plot.stat));
    ctx.strokeStyle = '#B91C3A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(mx(clamped), padT + 14);
    ctx.lineTo(mx(clamped), my(0));
    ctx.stroke();
    ctx.fillStyle = '#B91C3A';
    ctx.beginPath();
    ctx.arc(mx(clamped), my(pdf(clamped)), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    const tagTxt =
      (plot.useZ ? 'Z=' : 't=') +
      plot.stat.toFixed(2) +
      (Math.abs(plot.stat) > xMax ? ' (超界)' : '');
    ctx.fillText(tagTxt, Math.max(padL + 36, Math.min(w - padR - 36, mx(clamped))), padT + 10);

    ctx.fillStyle = '#475569';
    ctx.font = '10px sans-serif';
    ctx.fillText('0', mx(0), my(0) + 13);
    return;
  }

  if (plot.kind === 'chi2') {
    const padL = 32;
    const padR = 20;
    const padT = 22;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    let xMax = Math.max(plot.crit * 2.1, plot.stat * 1.25, plot.df + 10);
    xMax = Math.min(80, Math.max(10, xMax));
    const xStart = plot.df === 1 ? 0.08 : 0.01;
    let yMax = 0;
    for (let k = 0; k <= 160; k++) {
      const xk = xStart + (xMax - xStart) * (k / 160);
      let yk = MathLib.chi2Pdf(xk, plot.df);
      if (plot.df === 1) yk = Math.min(yk, 1.0);
      if (yk > yMax) yMax = yk;
    }
    yMax *= 1.15;

    const mx = (x: number) => padL + (x / xMax) * plotW;
    const my = (y: number) => padT + plotH - (Math.min(y, yMax) / yMax) * plotH;

    const fillRight = (fromX: number, color: string) => {
      const fx = Math.max(xStart, Math.min(xMax, fromX));
      if (fx >= xMax) return;
      ctx.beginPath();
      ctx.moveTo(mx(fx), my(0));
      for (let i = 0; i <= 100; i++) {
        const xv = fx + (xMax - fx) * (i / 100);
        ctx.lineTo(mx(xv), my(MathLib.chi2Pdf(xv, plot.df)));
      }
      ctx.lineTo(mx(xMax), my(0));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    fillRight(plot.crit, 'rgba(185,28,58,0.26)');
    fillRight(plot.stat, 'rgba(245,158,11,0.36)');

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, my(0));
    ctx.lineTo(w - padR, my(0));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, my(0));
    ctx.stroke();

    ctx.strokeStyle = '#C44914';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const xv = xStart + (xMax - xStart) * (i / 200);
      const yv = MathLib.chi2Pdf(xv, plot.df);
      if (i === 0) ctx.moveTo(mx(xv), my(yv));
      else ctx.lineTo(mx(xv), my(yv));
    }
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#B91C3A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx(plot.crit), padT + 8);
    ctx.lineTo(mx(plot.crit), my(0));
    ctx.stroke();
    ctx.fillStyle = '#B91C3A';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('界值 ' + plot.crit.toFixed(2), mx(plot.crit), my(0) + 13);
    ctx.restore();

    const cx = Math.min(xMax - 0.1, Math.max(xStart, plot.stat));
    ctx.strokeStyle = '#B91C3A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(mx(cx), padT + 14);
    ctx.lineTo(mx(cx), my(0));
    ctx.stroke();
    ctx.fillStyle = '#B91C3A';
    ctx.beginPath();
    ctx.arc(mx(cx), my(MathLib.chi2Pdf(cx, plot.df)), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 10.5px sans-serif';
    ctx.textAlign = 'center';
    const chiTag = 'χ²=' + plot.stat.toFixed(2) + (plot.stat > xMax ? ' (超界)' : '');
    ctx.fillText(chiTag, Math.max(padL + 36, Math.min(w - padR - 36, mx(cx))), padT + 10);

    ctx.fillStyle = '#475569';
    ctx.font = '10px sans-serif';
    ctx.fillText('0', mx(0), my(0) + 13);
    ctx.fillText(xMax.toFixed(0), mx(xMax), my(0) + 13);
    return;
  }

  // Hypergeometric bar chart (Fisher exact)
  const padL = 36;
  const padR = 20;
  const padT = 24;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const kMinAll = Math.max(0, plot.c1 - plot.r2);
  const kMaxAll = Math.min(plot.r1, plot.c1);
  let kStart = kMinAll;
  let kEnd = kMaxAll;
  if (kMaxAll - kMinAll > 36) {
    const expK = Math.round((plot.r1 * plot.c1) / (plot.r1 + plot.r2));
    kStart = Math.max(kMinAll, Math.min(plot.obsA, expK) - 8);
    kEnd = Math.min(kMaxAll, Math.max(plot.obsA, expK) + 8);
    if (kEnd - kStart > 40) kEnd = kStart + 40;
  }

  const bars: { k: number; p: number }[] = [];
  let yMax = 0;
  for (let k = kStart; k <= kEnd; k++) {
    const pk = MathLib.hypergeomP(k, plot.r1, plot.r2, plot.c1);
    if (pk > yMax) yMax = pk;
    bars.push({ k, p: pk });
  }
  if (yMax <= 0) yMax = 1;
  yMax *= 1.18;

  const count = Math.max(1, bars.length);
  const slotW = plotW / count;
  const barW = Math.max(3, Math.min(36, slotW * 0.68));
  const baseY = padT + plotH;

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padL, baseY);
  ctx.lineTo(w - padR, baseY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, baseY);
  ctx.stroke();

  const obsY = baseY - (plot.pObs / yMax) * plotH;
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(padL, obsY);
  ctx.lineTo(w - padR, obsY);
  ctx.stroke();
  ctx.restore();

  const stepTick = count <= 16 ? 1 : Math.ceil(count / 12);
  bars.forEach((item, i) => {
    const cx = padL + (i + 0.5) * slotW;
    const bh = (item.p / yMax) * plotH;
    const isObs = item.k === plot.obsA;
    const inTail = item.p <= plot.pObs + 1e-12;
    ctx.fillStyle = isObs ? '#B91C3A' : inTail ? 'rgba(245,158,11,0.78)' : '#94a3b8';
    ctx.fillRect(cx - barW / 2, baseY - bh, barW, bh);

    if (isObs) {
      ctx.fillStyle = '#B91C3A';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        '观测 a=' + item.k,
        Math.max(padL + 28, Math.min(w - padR - 28, cx)),
        Math.max(padT + 9, baseY - bh - 6)
      );
    } else if (inTail && count <= 14) {
      ctx.fillStyle = '#b45309';
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.p.toFixed(3), cx, Math.max(padT + 10, baseY - bh - 4));
    }

    if (i % stepTick === 0 || isObs) {
      ctx.fillStyle = isObs ? '#B91C3A' : '#475569';
      ctx.font = (isObs ? 'bold ' : '') + '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('a=' + item.k, cx, baseY + 13);
    }
  });

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('双侧P ' + fmtP(plot.pTwo), w - padR, padT + 10);
}

const CiAxisMini: React.FC<{
  est: number;
  mu0: number;
  cl: number;
  cu: number;
  tail: TailType;
}> = ({ est, mu0, cl, cu, tail }) => {
  let loBound = isFinite(cl) ? Math.min(cl, mu0) : Math.min(est, mu0) - Math.abs(cu - est) * 1.4;
  let hiBound = isFinite(cu) ? Math.max(cu, mu0) : Math.max(est, mu0) + Math.abs(est - cl) * 1.4;
  const span = Math.max(1e-6, hiBound - loBound);
  loBound -= span * 0.16;
  hiBound += span * 0.16;
  const mapX = (v: number) => 14 + ((v - loBound) / (hiBound - loBound)) * 272;
  const x0 = mapX(mu0);
  const xe = mapX(est);
  const xl = isFinite(cl) ? mapX(cl) : 10;
  const xr = isFinite(cu) ? mapX(cu) : 290;
  const hit =
    tail === 'two' ? mu0 >= cl && mu0 <= cu : tail === 'gt' ? mu0 >= cl : mu0 <= cu;
  const barCol = hit ? '#0D7A6F' : '#B91C3A';

  return (
    <svg viewBox="0 0 300 46" className="w-full h-11 block my-1">
      <line x1="10" y1="26" x2="290" y2="26" stroke="#cbd5e1" strokeWidth="2" />
      <line x1={x0} y1="6" x2={x0} y2="40" stroke="#6d28d9" strokeWidth="2" strokeDasharray="3,2" />
      <text x={x0} y="44" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6d28d9">
        基准 {mu0}
      </text>
      <line x1={xl} y1="20" x2={xr} y2="20" stroke={barCol} strokeWidth="4" strokeLinecap="round" />
      {isFinite(cl) && <line x1={xl} y1="14" x2={xl} y2="26" stroke={barCol} strokeWidth="2" />}
      {isFinite(cu) && <line x1={xr} y1="14" x2={xr} y2="26" stroke={barCol} strokeWidth="2" />}
      <circle cx={xe} cy="20" r="4" fill={barCol} />
    </svg>
  );
};

export const ValidatorModal: React.FC<ValidatorModalProps> = ({
  open,
  initialPreset,
  presetNonce,
  onClose,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<ValidatorTab>('mean_ci');
  const [mode, setMode] = useState<CalcMode>('mean_ci');
  const [caliberChoice, setCaliberChoice] = useState<CaliberChoice>('ppt');
  const [twoTSub, setTwoTSub] = useState<TwoTSub>('ind');
  const [chi2Sub, setChi2Sub] = useState<Chi2Sub>('ind2x2');
  const [vals, setVals] = useState<CalcValues>(DEFAULT_CALC_VALUES);
  const [overlayZ, setOverlayZ] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activePresetKey, setActivePresetKey] = useState<PresetKey | null>('pulse');
  const [rawLabSeed, setRawLabSeed] = useState<RawLabSeed | null>(null);

  // Inline "汇总统计量 ⇄ 粘贴原始数据" state for Modes ① / ② / ④
  const [singleInputKind, setSingleInputKind] = useState<'summary' | 'raw'>('summary');
  const [singleRawText, setSingleRawText] = useState<string>(RAW_DATA_PRESETS[0].raw1);
  const [pairInputKind, setPairInputKind] = useState<'summary' | 'raw'>('summary');
  const [pairRaw1, setPairRaw1] = useState<string>(RAW_DATA_PRESETS[2].raw1);
  const [pairRaw2, setPairRaw2] = useState<string>(RAW_DATA_PRESETS[2].raw2 ?? '');
  const [indInputKind, setIndInputKind] = useState<'summary' | 'raw'>('summary');
  const [indRaw1, setIndRaw1] = useState<string>(RAW_DATA_PRESETS[3].raw1);
  const [indRaw2, setIndRaw2] = useState<string>(RAW_DATA_PRESETS[3].raw2 ?? '');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const syncSingleRawToVals = (raw: string) => {
    const p = parseRawSeries(raw);
    if (p.values.length < 3) return;
    const st = computeDescriptiveStats(p.values);
    if (!st) return;
    setActivePresetKey(null);
    setVals((prev) => ({
      ...prev,
      xbar: Number(st.mean.toFixed(4)),
      sd: Number(st.sd.toFixed(4)),
      n: st.n,
      sigma: 'no',
    }));
  };

  const syncPairRawToVals = (r1: string, r2: string) => {
    const p1 = parseRawSeries(r1);
    const p2 = parseRawSeries(r2);
    if (p1.values.length < 3 || p1.values.length !== p2.values.length) return;
    const diff = p1.values.map((v, i) => v - p2.values[i]);
    const st = computeDescriptiveStats(diff);
    if (!st) return;
    setActivePresetKey(null);
    setVals((prev) => ({
      ...prev,
      dbar: Number(st.mean.toFixed(4)),
      sdD: Number(st.sd.toFixed(4)),
      nP: st.n,
    }));
  };

  const syncIndRawToVals = (r1: string, r2: string) => {
    const p1 = parseRawSeries(r1);
    const p2 = parseRawSeries(r2);
    if (p1.values.length < 3 || p2.values.length < 3) return;
    const s1 = computeDescriptiveStats(p1.values);
    const s2 = computeDescriptiveStats(p2.values);
    const lev = leveneTestTwoGroups(p1.values, p2.values);
    if (!s1 || !s2) return;
    setActivePresetKey(null);
    setVals((prev) => ({
      ...prev,
      x1: Number(s1.mean.toFixed(4)),
      s1: Number(s1.sd.toFixed(4)),
      n1: s1.n,
      x2: Number(s2.mean.toFixed(4)),
      s2: Number(s2.sd.toFixed(4)),
      n2: s2.n,
      varOpt: lev ? (lev.equalVar05 ? 'eq' : 'un') : prev.varOpt,
    }));
  };

  const inlineSingleDiag = useMemo(() => {
    const p = parseRawSeries(singleRawText);
    const stats = p.values.length >= 3 ? computeDescriptiveStats(p.values) : null;
    return { p, stats };
  }, [singleRawText]);

  const inlinePairDiag = useMemo(() => {
    const p1 = parseRawSeries(pairRaw1);
    const p2 = parseRawSeries(pairRaw2);
    const ok = p1.values.length >= 3 && p1.values.length === p2.values.length;
    const diff = ok ? p1.values.map((v, i) => v - p2.values[i]) : [];
    const stats = ok ? computeDescriptiveStats(diff) : null;
    return { p1, p2, stats };
  }, [pairRaw1, pairRaw2]);

  const inlineIndDiag = useMemo(() => {
    const p1 = parseRawSeries(indRaw1);
    const p2 = parseRawSeries(indRaw2);
    const s1 = p1.values.length >= 3 ? computeDescriptiveStats(p1.values) : null;
    const s2 = p2.values.length >= 3 ? computeDescriptiveStats(p2.values) : null;
    const levene = s1 && s2 ? leveneTestTwoGroups(p1.values, p2.values) : null;
    return { p1, p2, s1, s2, levene };
  }, [indRaw1, indRaw2]);

  const openInRawLab = (shape: RawDataShape, r1: string, r2?: string, mu0?: number) => {
    setRawLabSeed({ shape, raw1: r1, raw2: r2, mu0, nonce: Date.now() });
    setActiveTab('raw_lab');
  };

  const handleRawHandoff = (payload: RawHandoffPayload) => {
    setActivePresetKey(null);
    setSingleInputKind('summary');
    setPairInputKind('summary');
    setIndInputKind('summary');
    if (payload.target === 'mean_ci' || payload.target === 'mean_test') {
      setMode(payload.target);
      setActiveTab(payload.target);
      setVals((prev) => ({
        ...prev,
        xbar: payload.xbar ?? prev.xbar,
        sd: payload.sd ?? prev.sd,
        n: payload.n ?? prev.n,
        mu0: payload.mu0 ?? prev.mu0,
        sigma: 'no',
        alpha: '0.05',
        tail: 'two',
      }));
    } else if (payload.target === 'pair_t') {
      setMode('two_t');
      setActiveTab('two_t');
      setTwoTSub('pair');
      setVals((prev) => ({
        ...prev,
        dbar: payload.dbar ?? prev.dbar,
        sdD: payload.sdD ?? prev.sdD,
        nP: payload.nP ?? prev.nP,
        alpha: '0.05',
        tail: 'two',
      }));
    } else if (payload.target === 'ind_t') {
      setMode('two_t');
      setActiveTab('two_t');
      setTwoTSub('ind');
      setVals((prev) => ({
        ...prev,
        x1: payload.x1 ?? prev.x1,
        s1: payload.s1 ?? prev.s1,
        n1: payload.n1 ?? prev.n1,
        x2: payload.x2 ?? prev.x2,
        s2: payload.s2 ?? prev.s2,
        n2: payload.n2 ?? prev.n2,
        varOpt: payload.varOpt ?? 'auto',
        alpha: '0.05',
        tail: 'two',
      }));
    }
    onNotify(payload.note);
  };

  const applyPreset = (key: PresetKey) => {
    const p = PRESETS[key];
    if (!p) return;
    setActivePresetKey(key);
    setSingleInputKind('summary');
    setPairInputKind('summary');
    setIndInputKind('summary');
    setMode(p.mode);
    setActiveTab(p.mode);
    if (p.mode === 'two_t' && p.sub) setTwoTSub(p.sub as TwoTSub);
    if (p.mode === 'chi2_2x2' && p.sub) setChi2Sub(p.sub as Chi2Sub);
    setVals((prev) => ({
      ...prev,
      ...p,
      rcRows: p.r ?? prev.rcRows,
      rcCols: p.cCols ?? prev.rcCols,
      rcMatrix: p.mat ? p.mat.map((row) => row.slice()) : prev.rcMatrix,
    }));
  };

  useEffect(() => {
    if (open && initialPreset) {
      applyPreset(initialPreset);
    }
  }, [open, initialPreset, presetNonce]);

  const result = useMemo(
    () => runStatEngine({ mode, caliberChoice, twoTSub, chi2Sub, vals }),
    [mode, caliberChoice, twoTSub, chi2Sub, vals]
  );

  useEffect(() => {
    if (!open || activeTab === 'raw_lab' || !result.plot || !canvasRef.current) return;
    const draw = () => {
      if (canvasRef.current && result.plot) drawPlot(canvasRef.current, result.plot, overlayZ);
    };
    const raf = requestAnimationFrame(draw);
    window.addEventListener('resize', draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', draw);
    };
  }, [open, activeTab, result.plot, overlayZ]);

  if (!open) return null;

  const setNum = (key: keyof CalcValues, raw: string) => {
    setActivePresetKey(null);
    setVals((prev) => ({ ...prev, [key]: raw === '' ? NaN : Number(raw) }));
  };

  const setStr = <K extends keyof CalcValues>(key: K, value: CalcValues[K]) => {
    setActivePresetKey(null);
    setVals((prev) => ({ ...prev, [key]: value }));
  };

  const resizeRc = (nr: number, nc: number) => {
    setActivePresetKey(null);
    setVals((prev) => {
      const nextMat: number[][] = [];
      for (let r = 0; r < nr; r++) {
        const row: number[] = [];
        for (let c = 0; c < nc; c++) {
          row.push(prev.rcMatrix[r]?.[c] ?? 15);
        }
        nextMat.push(row);
      }
      return { ...prev, rcRows: nr, rcCols: nc, rcMatrix: nextMat };
    });
  };

  const updateRcCell = (r: number, c: number, raw: string) => {
    setActivePresetKey(null);
    const v = Math.max(0, parseInt(raw, 10) || 0);
    setVals((prev) => {
      const nextMat = prev.rcMatrix.map((row) => row.slice());
      nextMat[r][c] = v;
      return { ...prev, rcMatrix: nextMat };
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.answerText);
      setCopied(true);
      onNotify('已复制规范答题模板到剪贴板！');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = result.answerText;
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      onNotify('已复制规范答题模板！');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[1060px] max-h-[93vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0F233C] to-[#0B5D7A] text-white flex items-center justify-between gap-3">
          <div className="font-extrabold text-[15px]">
            🧮 第 5/6/8 章原始数据实验室 &amp; 六模式选法验证器 · 实时分布曲线 + SPSS 红框表
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭验证器"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {/* Tab 0 (Raw Data Lab) + 6 Mode Tabs */}
          <div className="flex flex-wrap gap-1.5 pb-2.5 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('raw_lab')}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all ${
                activeTab === 'raw_lab'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                  : 'bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              ⓪ 原始数据实验室
            </button>
            {MODE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setMode(t.id);
                  setActiveTab(t.id);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === t.id
                    ? 'bg-[#0F233C] text-white border-[#0F233C]'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'raw_lab' ? (
            <RawDataLab
              externalSeed={rawLabSeed}
              onHandoff={handleRawHandoff}
              onNotify={onNotify}
            />
          ) : (
            <>
              {/* 18 Classic Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-extrabold text-slate-500 mr-1">
                  📚 {PRESET_LIST.length} 道经典原题一键填入：
                </span>
                {PRESET_LIST.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => applyPreset(p.key)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-all ${
                      CHIP_TONE[p.chipTone]
                    } ${activePresetKey === p.key ? 'ring-2 ring-[#0F233C] ring-offset-1' : ''}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Main 2-column Calculator Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                {/* Left Inputs Column */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-xs font-extrabold text-[#0F233C] mb-2.5">📝 参数输入</div>

                    {(mode === 'mean_ci' || mode === 'mean_test') && (
                      <div className="space-y-2 text-xs">
                        {/* Inline Summary ⇄ Raw Data Toggle */}
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-0.5">
                          <button
                            type="button"
                            onClick={() => setSingleInputKind('summary')}
                            className={`rounded-md py-1 text-[11px] font-bold transition-colors ${
                              singleInputKind === 'summary'
                                ? 'bg-white text-[#0F233C] shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            汇总统计量
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSingleInputKind('raw');
                              syncSingleRawToVals(singleRawText);
                            }}
                            className={`rounded-md py-1 text-[11px] font-bold transition-colors ${
                              singleInputKind === 'raw'
                                ? 'bg-teal-700 text-white shadow-xs'
                                : 'text-teal-800 hover:bg-teal-100/70'
                            }`}
                          >
                            粘贴原始数据
                          </button>
                        </div>

                        {singleInputKind === 'raw' ? (
                          <div className="space-y-2">
                            <label className="block space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                                <span>粘贴一组原始数值（逗号/空格/换行）</span>
                                <span className="font-mono-num text-teal-700">
                                  n = {inlineSingleDiag.p.values.length}
                                </span>
                              </div>
                              <textarea
                                rows={3}
                                value={singleRawText}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setSingleRawText(v);
                                  syncSingleRawToVals(v);
                                }}
                                placeholder="例如：160, 161, 161, 161, 162, 163, 165, 165, 169"
                                className="w-full rounded-md border border-teal-300 bg-white px-2 py-1.5 font-mono-num text-[11.5px] focus:outline-none focus:ring-2 focus:ring-teal-500"
                              />
                            </label>

                            {inlineSingleDiag.stats ? (
                              <div
                                className={`rounded-lg border px-2.5 py-1.5 text-[11px] space-y-1 ${
                                  inlineSingleDiag.stats.normality.isNormal05
                                    ? 'border-teal-300 bg-teal-50/70 text-teal-950'
                                    : 'border-amber-400 bg-amber-50 text-amber-950'
                                }`}
                              >
                                <div className="font-mono-num font-bold">
                                  <RichMathText text="X̄" /> = {inlineSingleDiag.stats.mean.toFixed(3)} ｜ S ={' '}
                                  {inlineSingleDiag.stats.sd.toFixed(3)} ｜ SE ={' '}
                                  {inlineSingleDiag.stats.se.toFixed(4)}
                                </div>
                                <div className="flex items-center justify-between gap-1 flex-wrap">
                                  <span className="font-bold">
                                    {inlineSingleDiag.stats.normality.isNormal05
                                      ? `✓ SW 正态 Sig.=${fmtSpssSig(inlineSingleDiag.stats.normality.swP ?? 1)}`
                                      : `⚠️ 偏态 Sig.=${fmtSpssSig(inlineSingleDiag.stats.normality.swP ?? 0)}`}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => openInRawLab('single', singleRawText, undefined, vals.mu0)}
                                    className="inline-flex items-center gap-0.5 text-[10.5px] font-extrabold text-teal-800 hover:underline"
                                  >
                                    看三联图/变换 <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">
                                请输入至少 3 个有效数值
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                              <label className="col-span-2 flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">对比标准值 μ₀</span>
                                <input
                                  type="number"
                                  step="any"
                                  value={isNaN(vals.mu0) ? '' : vals.mu0}
                                  onChange={(e) => setNum('mu0', e.target.value)}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                                />
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">水准 α / 置信度</span>
                                <select
                                  value={vals.alpha}
                                  onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="0.05">α = 0.05 (95%)</option>
                                  <option value="0.01">α = 0.01 (99%)</option>
                                </select>
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">单 / 双侧方向</span>
                                <select
                                  value={vals.tail}
                                  onChange={(e) => setStr('tail', e.target.value as TailType)}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="two">双侧 (H₁: ≠)</option>
                                  <option value="gt">右侧单侧 (H₁: &gt;)</option>
                                  <option value="lt">左侧单侧 (H₁: &lt;)</option>
                                </select>
                              </label>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">
                                <RichMathText text="样本均数 X̄" />
                              </span>
                              <input
                                type="number"
                                step="any"
                                value={isNaN(vals.xbar) ? '' : vals.xbar}
                                onChange={(e) => setNum('xbar', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">标准差 (S 或 σ)</span>
                              <input
                                type="number"
                                step="any"
                                value={isNaN(vals.sd) ? '' : vals.sd}
                                onChange={(e) => setNum('sd', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">样本量 n</span>
                              <input
                                type="number"
                                step="1"
                                value={isNaN(vals.n) ? '' : vals.n}
                                onChange={(e) => setNum('n', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">对比标准值 μ₀</span>
                              <input
                                type="number"
                                step="any"
                                value={isNaN(vals.mu0) ? '' : vals.mu0}
                                onChange={(e) => setNum('mu0', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="col-span-2 flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">总体标准差 σ 是否已知</span>
                              <select
                                value={vals.sigma}
                                onChange={(e) => setStr('sigma', e.target.value as 'yes' | 'no')}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="no">未知（给的是样本 S）</option>
                                <option value="yes">已知（给的是总体 σ）</option>
                              </select>
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">水准 α / 置信度</span>
                              <select
                                value={vals.alpha}
                                onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="0.05">α = 0.05 (95%)</option>
                                <option value="0.01">α = 0.01 (99%)</option>
                              </select>
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">单 / 双侧方向</span>
                              <select
                                value={vals.tail}
                                onChange={(e) => setStr('tail', e.target.value as TailType)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="two">双侧 (H₁: ≠)</option>
                                <option value="gt">右侧单侧 (H₁: &gt;)</option>
                                <option value="lt">左侧单侧 (H₁: &lt;)</option>
                              </select>
                            </label>
                          </div>
                        )}
                      </div>
                    )}

                {mode === 'rate_ci' && (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-slate-600">阳性/事件数 X</span>
                      <input
                        type="number"
                        step="1"
                        value={isNaN(vals.x) ? '' : vals.x}
                        onChange={(e) => setNum('x', e.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-slate-600">总样本量 n</span>
                      <input
                        type="number"
                        step="1"
                        value={isNaN(vals.nR) ? '' : vals.nR}
                        onChange={(e) => setNum('nR', e.target.value)}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                      />
                    </label>
                    <label className="col-span-2 flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-slate-600">置信度 (1 − α)</span>
                      <select
                        value={vals.alpha}
                        onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                      >
                        <option value="0.05">95% (Z = 1.96)</option>
                        <option value="0.01">99% (Z = 2.58)</option>
                      </select>
                    </label>
                  </div>
                )}

                {mode === 'two_t' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTwoTSub('pair')}
                        className={`rounded-md border py-1.5 font-bold ${
                          twoTSub === 'pair'
                            ? 'bg-[#2B4EC7] text-white border-[#2B4EC7]'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        配对 t 检验
                      </button>
                      <button
                        type="button"
                        onClick={() => setTwoTSub('ind')}
                        className={`rounded-md border py-1.5 font-bold ${
                          twoTSub === 'ind'
                            ? 'bg-[#2B4EC7] text-white border-[#2B4EC7]'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        两独立样本 t / t&apos;
                      </button>
                    </div>

                    {twoTSub === 'pair' ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-0.5">
                          <button
                            type="button"
                            onClick={() => setPairInputKind('summary')}
                            className={`rounded-md py-1 text-[11px] font-bold transition-colors ${
                              pairInputKind === 'summary'
                                ? 'bg-white text-[#0F233C] shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            汇总统计量
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPairInputKind('raw');
                              syncPairRawToVals(pairRaw1, pairRaw2);
                            }}
                            className={`rounded-md py-1 text-[11px] font-bold transition-colors ${
                              pairInputKind === 'raw'
                                ? 'bg-teal-700 text-white shadow-xs'
                                : 'text-teal-800 hover:bg-teal-100/70'
                            }`}
                          >
                            粘贴原始两列
                          </button>
                        </div>

                        {pairInputKind === 'raw' ? (
                          <div className="space-y-2">
                            <label className="block space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                                <span>列 1（治疗前 / 支持 Excel 两列粘贴）</span>
                                <span className="font-mono-num text-teal-700">n = {inlinePairDiag.p1.values.length}</span>
                              </div>
                              <textarea
                                rows={2}
                                value={pairRaw1}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  const two = tryParseTwoColumnPaste(v);
                                  if (two) {
                                    const s1 = two.col1.join(', ');
                                    const s2 = two.col2.join(', ');
                                    setPairRaw1(s1);
                                    setPairRaw2(s2);
                                    syncPairRawToVals(s1, s2);
                                    onNotify(`已自动拆分两列配对数据（各 ${two.col1.length} 条）！`);
                                    return;
                                  }
                                  setPairRaw1(v);
                                  syncPairRawToVals(v, pairRaw2);
                                }}
                                className="w-full rounded-md border border-teal-300 bg-white px-2 py-1 font-mono-num text-[11px]"
                              />
                            </label>
                            <label className="block space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                                <span>列 2（治疗后）</span>
                                <span className="font-mono-num text-indigo-700">n = {inlinePairDiag.p2.values.length}</span>
                              </div>
                              <textarea
                                rows={2}
                                value={pairRaw2}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setPairRaw2(v);
                                  syncPairRawToVals(pairRaw1, v);
                                }}
                                className="w-full rounded-md border border-indigo-300 bg-white px-2 py-1 font-mono-num text-[11px]"
                              />
                            </label>
                            {inlinePairDiag.stats ? (
                              <div
                                className={`rounded-lg border px-2.5 py-1.5 text-[11px] space-y-1 ${
                                  inlinePairDiag.stats.normality.isNormal05
                                    ? 'border-teal-300 bg-teal-50/70 text-teal-950'
                                    : 'border-amber-400 bg-amber-50 text-amber-950'
                                }`}
                              >
                                <div className="font-mono-num font-bold">
                                  <RichMathText text="d̄" /> = {inlinePairDiag.stats.mean.toFixed(3)} ｜{' '}
                                  <RichMathText text="S_d" /> = {inlinePairDiag.stats.sd.toFixed(3)} ｜ n ={' '}
                                  {inlinePairDiag.stats.n}
                                </div>
                                <div className="flex items-center justify-between gap-1 flex-wrap">
                                  <span className="font-bold">
                                    {inlinePairDiag.stats.normality.isNormal05
                                      ? `✓ 差值 d 正态 Sig.=${fmtSpssSig(inlinePairDiag.stats.normality.swP ?? 1)}`
                                      : `⚠️ 差值 d 偏态 Sig.=${fmtSpssSig(inlinePairDiag.stats.normality.swP ?? 0)}`}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => openInRawLab('pair', pairRaw1, pairRaw2)}
                                    className="inline-flex items-center gap-0.5 text-[10.5px] font-extrabold text-teal-800 hover:underline"
                                  >
                                    看三联图 <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">
                                两列须等长且 ≥ 3 对（当前 {inlinePairDiag.p1.values.length} vs {inlinePairDiag.p2.values.length}）
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-2">
                              <label className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">检验水准 α</span>
                                <select
                                  value={vals.alpha}
                                  onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="0.05">α = 0.05 (95%)</option>
                                  <option value="0.01">α = 0.01 (99%)</option>
                                </select>
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">单 / 双侧</span>
                                <select
                                  value={vals.tail}
                                  onChange={(e) => setStr('tail', e.target.value as TailType)}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="two">双侧 (≠)</option>
                                  <option value="gt">右侧 (&gt;)</option>
                                  <option value="lt">左侧 (&lt;)</option>
                                </select>
                              </label>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">
                                <RichMathText text="差值均数 d̄" />
                              </span>
                              <input
                                type="number"
                                step="any"
                                value={isNaN(vals.dbar) ? '' : vals.dbar}
                                onChange={(e) => setNum('dbar', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">
                                <RichMathText text="差值标准差 S_d" />
                              </span>
                              <input
                                type="number"
                                step="any"
                                value={isNaN(vals.sdD) ? '' : vals.sdD}
                                onChange={(e) => setNum('sdD', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="col-span-2 flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">配对数 n (ν = n − 1)</span>
                              <input
                                type="number"
                                step="1"
                                value={isNaN(vals.nP) ? '' : vals.nP}
                                onChange={(e) => setNum('nP', e.target.value)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">检验水准 α</span>
                              <select
                                value={vals.alpha}
                                onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="0.05">α = 0.05 (95%)</option>
                                <option value="0.01">α = 0.01 (99%)</option>
                              </select>
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">单 / 双侧</span>
                              <select
                                value={vals.tail}
                                onChange={(e) => setStr('tail', e.target.value as TailType)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="two">双侧 (≠)</option>
                                <option value="gt">右侧 (&gt;)</option>
                                <option value="lt">左侧 (&lt;)</option>
                              </select>
                            </label>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-0.5">
                          <button
                            type="button"
                            onClick={() => setIndInputKind('summary')}
                            className={`rounded-md py-1 text-[11px] font-bold transition-colors ${
                              indInputKind === 'summary'
                                ? 'bg-white text-[#0F233C] shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            汇总统计量
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIndInputKind('raw');
                              syncIndRawToVals(indRaw1, indRaw2);
                            }}
                            className={`rounded-md py-1 text-[11px] font-bold transition-colors ${
                              indInputKind === 'raw'
                                ? 'bg-teal-700 text-white shadow-xs'
                                : 'text-teal-800 hover:bg-teal-100/70'
                            }`}
                          >
                            粘贴原始两组
                          </button>
                        </div>

                        {indInputKind === 'raw' ? (
                          <div className="space-y-2">
                            <label className="block space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                                <span>组 1 原始数据（支持 Excel 两列粘贴）</span>
                                <span className="font-mono-num text-teal-700">n₁ = {inlineIndDiag.p1.values.length}</span>
                              </div>
                              <textarea
                                rows={2}
                                value={indRaw1}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  const two = tryParseTwoColumnPaste(v);
                                  if (two) {
                                    const s1 = two.col1.join(', ');
                                    const s2 = two.col2.join(', ');
                                    setIndRaw1(s1);
                                    setIndRaw2(s2);
                                    syncIndRawToVals(s1, s2);
                                    onNotify(`已自动拆分两独立组数据（各 ${two.col1.length} 条）！`);
                                    return;
                                  }
                                  setIndRaw1(v);
                                  syncIndRawToVals(v, indRaw2);
                                }}
                                className="w-full rounded-md border border-teal-300 bg-white px-2 py-1 font-mono-num text-[11px]"
                              />
                            </label>
                            <label className="block space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                                <span>组 2 原始数据（支持不等长）</span>
                                <span className="font-mono-num text-indigo-700">n₂ = {inlineIndDiag.p2.values.length}</span>
                              </div>
                              <textarea
                                rows={2}
                                value={indRaw2}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setIndRaw2(v);
                                  syncIndRawToVals(indRaw1, v);
                                }}
                                className="w-full rounded-md border border-indigo-300 bg-white px-2 py-1 font-mono-num text-[11px]"
                              />
                            </label>

                            {inlineIndDiag.s1 && inlineIndDiag.s2 && inlineIndDiag.levene ? (
                              <div className="rounded-lg border border-violet-300 bg-violet-50/75 px-2.5 py-1.5 text-[10.8px] text-violet-950 space-y-1">
                                <div className="font-mono-num">
                                  组1: <b>{inlineIndDiag.s1.mean.toFixed(2)}±{inlineIndDiag.s1.sd.toFixed(2)}</b> (SW{' '}
                                  {fmtSpssSig(inlineIndDiag.s1.normality.swP ?? 1)})<br />
                                  组2: <b>{inlineIndDiag.s2.mean.toFixed(2)}±{inlineIndDiag.s2.sd.toFixed(2)}</b> (SW{' '}
                                  {fmtSpssSig(inlineIndDiag.s2.normality.swP ?? 1)})
                                </div>
                                <div className="flex items-center justify-between gap-1 flex-wrap font-bold">
                                  <span className={inlineIndDiag.levene.equalVar05 ? 'text-teal-800' : 'text-rose-700'}>
                                    真 Levene F={inlineIndDiag.levene.fMean.toFixed(3)}, Sig.=
                                    {fmtSpssSig(inlineIndDiag.levene.pMean)} →{' '}
                                    {inlineIndDiag.levene.equalVar05 ? '齐(t)' : "不齐(t')"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => openInRawLab('ind', indRaw1, indRaw2)}
                                    className="inline-flex items-center gap-0.5 text-teal-800 hover:underline"
                                  >
                                    看三联图 <ArrowUpRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">
                                两组均须输入至少 3 个有效数值
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                              <label className="col-span-2 flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">方差齐性判断（已按真 Levene 同步）</span>
                                <select
                                  value={vals.varOpt}
                                  onChange={(e) => setStr('varOpt', e.target.value as VarOpt)}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="auto">自动先跑 F 检验判齐性</option>
                                  <option value="eq">方差齐 (合并 t，第 1 行)</option>
                                  <option value="un">方差不齐 (近似 t&apos;，第 2 行)</option>
                                </select>
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">水准 α</span>
                                <select
                                  value={vals.alpha}
                                  onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="0.05">α = 0.05 (95%)</option>
                                  <option value="0.01">α = 0.01 (99%)</option>
                                </select>
                              </label>
                              <label className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">单 / 双侧</span>
                                <select
                                  value={vals.tail}
                                  onChange={(e) => setStr('tail', e.target.value as TailType)}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                                >
                                  <option value="two">双侧 (≠)</option>
                                  <option value="gt">右侧 (&gt;)</option>
                                  <option value="lt">左侧 (&lt;)</option>
                                </select>
                              </label>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                ['x1', '组1 均数 X̄₁'],
                                ['x2', '组2 均数 X̄₂'],
                                ['s1', '组1 标准差 S₁'],
                                ['s2', '组2 标准差 S₂'],
                                ['n1', '组1 例数 n₁'],
                                ['n2', '组2 例数 n₂'],
                              ] as const
                            ).map(([k, lbl]) => (
                              <label key={k} className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-600">
                                  <RichMathText text={lbl} />
                                </span>
                                <input
                                  type="number"
                                  step={k === 'n1' || k === 'n2' ? '1' : 'any'}
                                  value={isNaN(vals[k]) ? '' : vals[k]}
                                  onChange={(e) => setNum(k, e.target.value)}
                                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono-num font-bold"
                                />
                              </label>
                            ))}
                            <label className="col-span-2 flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">方差齐性判断</span>
                              <select
                                value={vals.varOpt}
                                onChange={(e) => setStr('varOpt', e.target.value as VarOpt)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="auto">自动先跑 F 检验判齐性</option>
                                <option value="eq">强制方差齐 (合并 t)</option>
                                <option value="un">强制方差不齐 (t&apos;)</option>
                              </select>
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">水准 α</span>
                              <select
                                value={vals.alpha}
                                onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="0.05">α = 0.05 (95%)</option>
                                <option value="0.01">α = 0.01 (99%)</option>
                              </select>
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[11px] font-bold text-slate-600">单 / 双侧</span>
                              <select
                                value={vals.tail}
                                onChange={(e) => setStr('tail', e.target.value as TailType)}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                              >
                                <option value="two">双侧 (≠)</option>
                                <option value="gt">右侧 (&gt;)</option>
                                <option value="lt">左侧 (&lt;)</option>
                              </select>
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {mode === 'chi2_2x2' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setChi2Sub('ind2x2')}
                        className={`rounded-md border py-1.5 font-bold ${
                          chi2Sub === 'ind2x2'
                            ? 'bg-[#C44914] text-white border-[#C44914]'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        独立四格表 (三档)
                      </button>
                      <button
                        type="button"
                        onClick={() => setChi2Sub('mcnemar')}
                        className={`rounded-md border py-1.5 font-bold ${
                          chi2Sub === 'mcnemar'
                            ? 'bg-[#C44914] text-white border-[#C44914]'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        配对 McNemar
                      </button>
                    </div>
                    <table className="w-full border-collapse bg-white text-center text-[11.5px]">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-300 p-1.5">
                            {chi2Sub === 'mcnemar' ? '甲 \\ 乙' : '组别 \\ 结局'}
                          </th>
                          <th className="border border-slate-300 p-1.5">阳性 (+)</th>
                          <th className="border border-slate-300 p-1.5">阴性 (−)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th className="border border-slate-300 bg-slate-50 p-1.5">
                            {chi2Sub === 'mcnemar' ? '甲法 +' : '组 1'}
                          </th>
                          <td className="border border-slate-300 p-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={isNaN(vals.a) ? '' : vals.a}
                              onChange={(e) => setNum('a', e.target.value)}
                              className="w-16 text-center rounded border border-slate-300 py-1 font-mono-num font-bold"
                            />
                          </td>
                          <td className="border border-slate-300 p-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={isNaN(vals.b) ? '' : vals.b}
                              onChange={(e) => setNum('b', e.target.value)}
                              className="w-16 text-center rounded border border-slate-300 py-1 font-mono-num font-bold"
                            />
                          </td>
                        </tr>
                        <tr>
                          <th className="border border-slate-300 bg-slate-50 p-1.5">
                            {chi2Sub === 'mcnemar' ? '甲法 −' : '组 2'}
                          </th>
                          <td className="border border-slate-300 p-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={isNaN(vals.c) ? '' : vals.c}
                              onChange={(e) => setNum('c', e.target.value)}
                              className="w-16 text-center rounded border border-slate-300 py-1 font-mono-num font-bold"
                            />
                          </td>
                          <td className="border border-slate-300 p-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={isNaN(vals.d) ? '' : vals.d}
                              onChange={(e) => setNum('d', e.target.value)}
                              className="w-16 text-center rounded border border-slate-300 py-1 font-mono-num font-bold"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-slate-600">检验水准 α</span>
                      <select
                        value={vals.alpha}
                        onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                      >
                        <option value="0.05">α = 0.05</option>
                        <option value="0.01">α = 0.01</option>
                      </select>
                    </label>
                  </div>
                )}

                {mode === 'chi2_rc' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-bold text-slate-600">行数 R (2~4)</span>
                        <select
                          value={vals.rcRows}
                          onChange={(e) => resizeRc(parseInt(e.target.value, 10), vals.rcCols)}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                        >
                          {[2, 3, 4].map((v) => (
                            <option key={v} value={v}>
                              {v} 行
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-bold text-slate-600">列数 C (2~4)</span>
                        <select
                          value={vals.rcCols}
                          onChange={(e) => resizeRc(vals.rcRows, parseInt(e.target.value, 10))}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                        >
                          {[2, 3, 4].map((v) => (
                            <option key={v} value={v}>
                              {v} 列
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse bg-white text-center text-[11px]">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-300 p-1">组\类</th>
                            {Array.from({ length: vals.rcCols }, (_, c) => (
                              <th key={c} className="border border-slate-300 p-1">
                                类{c + 1}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Array.from({ length: vals.rcRows }, (_, r) => (
                            <tr key={r}>
                              <th className="border border-slate-300 bg-slate-50 p-1">组{r + 1}</th>
                              {Array.from({ length: vals.rcCols }, (_, c) => (
                                <td key={c} className="border border-slate-300 p-1">
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={vals.rcMatrix[r]?.[c] ?? 0}
                                    onChange={(e) => updateRcCell(r, c, e.target.value)}
                                    className="w-12 text-center rounded border border-slate-300 py-0.5 font-mono-num font-bold"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-slate-600">检验水准 α</span>
                      <select
                        value={vals.alpha}
                        onChange={(e) => setStr('alpha', e.target.value as '0.05' | '0.01')}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                      >
                        <option value="0.05">α = 0.05</option>
                        <option value="0.01">α = 0.01</option>
                      </select>
                    </label>
                  </div>
                )}

                {result.error && (
                  <div className="mt-2.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-800">
                    ⚠️ {result.error}
                  </div>
                )}
              </div>

              {/* Critical Values Cheat Sheet */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <details>
                  <summary className="cursor-pointer text-xs font-bold text-sky-800">
                    📋 考场免查表高频界值速记贴（点击展开）
                  </summary>
                  <table className="w-full border-collapse mt-2 bg-white text-center text-[11px]">
                    <thead>
                      <tr className="bg-sky-50">
                        <th className="border border-slate-300 p-1">分布</th>
                        <th className="border border-slate-300 p-1">双侧 0.05</th>
                        <th className="border border-slate-300 p-1">单侧 0.05</th>
                        <th className="border border-slate-300 p-1">双侧 0.01</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono-num">
                      <tr>
                        <td className="border border-slate-300 p-1 font-sans font-bold">Z 正态</td>
                        <td className="border border-slate-300 p-1 font-bold">1.96</td>
                        <td className="border border-slate-300 p-1 font-bold">1.64</td>
                        <td className="border border-slate-300 p-1 font-bold">2.58</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 p-1 font-sans font-bold">t (ν=9)</td>
                        <td className="border border-slate-300 p-1">2.262</td>
                        <td className="border border-slate-300 p-1">1.833</td>
                        <td className="border border-slate-300 p-1">3.250</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 p-1 font-sans font-bold">t (ν=24)</td>
                        <td className="border border-slate-300 p-1">2.064</td>
                        <td className="border border-slate-300 p-1">1.711</td>
                        <td className="border border-slate-300 p-1">2.797</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 p-1 font-sans font-bold">χ² (ν=1)</td>
                        <td colSpan={2} className="border border-slate-300 p-1 font-bold">
                          3.84（仅右尾）
                        </td>
                        <td className="border border-slate-300 p-1 font-bold">6.63</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 p-1 font-sans font-bold">χ² (ν=2)</td>
                        <td colSpan={2} className="border border-slate-300 p-1 font-bold">
                          5.99（仅右尾）
                        </td>
                        <td className="border border-slate-300 p-1 font-bold">9.21</td>
                      </tr>
                    </tbody>
                  </table>
                </details>
              </div>
            </div>

            {/* Right Outputs Column */}
            <div className="lg:col-span-8 space-y-3">
              {/* Alert Banner */}
              {result.alertTitle && (
                <div className="rounded-xl border-2 border-red-600 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <div>
                    <b>{result.alertTitle}</b> {result.alertBody}
                  </div>
                </div>
              )}

              {/* Caliber Comparison Bar (n>50 sigma unknown) */}
              {result.caliberInfo && (
                <div className="rounded-xl border border-violet-300 bg-violet-50/80 px-3.5 py-2.5 text-xs text-violet-950 space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['ppt', '本校 PPT 口径'],
                        ['z', 'Z 正态近似'],
                        ['t', 'SPSS 精确 t 法'],
                      ] as const
                    ).map(([id, lbl]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCaliberChoice(id)}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                          caliberChoice === id
                            ? 'bg-violet-700 text-white border-violet-700'
                            : 'bg-white text-violet-800 border-violet-300 hover:bg-violet-100'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <div>
                    <b>n = {result.caliberInfo.n} &gt; 50 三轨对照：</b>Z 界值 ={' '}
                    <b className="font-mono-num">{result.caliberInfo.critZ.toFixed(3)}</b> vs t(ν=
                    {result.caliberInfo.df}) 界值 ={' '}
                    <b className="font-mono-num">{result.caliberInfo.critT.toFixed(3)}</b>；单边端点绝对差
                    Δ = <b className="font-mono-num">{result.caliberInfo.diffW.toFixed(4)}</b>。
                    <span className="text-violet-700">
                      （“本校 PPT 口径”求 CI 时用 Z，做假设检验时用 t）
                    </span>
                  </div>
                </div>
              )}

              {/* Two Independent F-test Pre-check Bar */}
              {result.indTInfo && (
                <div className="rounded-xl border border-violet-300 bg-violet-50/80 px-3.5 py-2.5 text-xs text-violet-950">
                  <b>方差齐性预检（经典 F 检验近似）：</b>F ={' '}
                  <b className="font-mono-num">{result.indTInfo.fStat.toFixed(3)}</b> (ν₁=
                  {result.indTInfo.dfF1}, ν₂={result.indTInfo.dfF2}, 双侧 P ={' '}
                  <b className="font-mono-num">{result.indTInfo.pF.toFixed(4)}</b>) →{' '}
                  {result.indTInfo.equalVar ? (
                    <b className="text-teal-800">
                      采用合并方差 t 检验（ν = {result.indTInfo.dfEq}，
                      <RichMathText text="S_c²" /> = {result.indTInfo.sc2.toFixed(3)}）
                    </b>
                  ) : (
                    <span className="text-rose-800 font-bold">
                      方差不齐！改用 t&apos; 检验｜手算 Cochran &amp; Cox{' '}
                      <RichMathText text={vals.tail === 'two' ? "t'_(α/2)" : "t'_α"} /> ={' '}
                      {result.indTInfo.tCoxCrit.toFixed(3)} ｜ SPSS
                      Satterthwaite ν&apos; = {result.indTInfo.dfUn.toFixed(2)}
                    </span>
                  )}
                  {result.indTInfo.preGrayZone && (
                    <div className="mt-1 text-amber-800 font-bold">
                      ⚠️ 预检验灰区 (0.05 &lt; <RichMathText text="P_F" /> ≤ 0.10)：教材保守取
                      α=0.10 判不齐 (t&apos;)，SPSS 常用 α=0.05 判齐 (t)！
                    </div>
                  )}
                </div>
              )}

              {/* High-DPI Canvas Plot */}
              {result.plot && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
                    <div className="text-xs font-extrabold text-[#0F233C]">
                      📈 {result.plot.title}
                    </div>
                    {result.plot.kind === 't_or_z' && result.plot.allowOverlayZ && (
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overlayZ}
                          onChange={(e) => setOverlayZ(e.target.checked)}
                        />
                        叠加 N(0,1) 虚线基准
                      </label>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-[10.5px] font-semibold text-slate-600 mb-1.5">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="w-3 h-2 rounded-xs inline-block"
                        style={{
                          background:
                            result.plot.kind === 'chi2'
                              ? '#C44914'
                              : result.plot.kind === 'hypergeom'
                                ? '#B91C3A'
                                : '#0F233C',
                        }}
                      />
                      {result.plot.kind === 'hypergeom'
                        ? '超几何概率柱（红=观测表，橙=计入双侧P）'
                        : result.plot.kind === 'chi2'
                          ? 'χ² 右偏态曲线'
                          : '当前 t / Z 分布曲线'}
                    </span>
                    {result.plot.kind !== 'hypergeom' && (
                      <>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-3 h-2 rounded-xs inline-block bg-rose-600/30 border border-rose-700" />
                          α 拒绝域
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-3 h-2 rounded-xs inline-block bg-amber-500/45 border border-amber-600" />
                          观测 P 值面积
                        </span>
                      </>
                    )}
                  </div>
                  <canvas
                    ref={canvasRef}
                    className="w-full h-[215px] block bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              )}

              {/* Dual Track / Result Summary Cards */}
              {!result.error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {/* Rate CI */}
                  {result.rateInfo && (
                    <div className="sm:col-span-2 rounded-xl border border-teal-300 bg-teal-50/70 p-3">
                      <div className="font-extrabold text-teal-900 mb-1">
                        🎯 总体率 π 的 {result.pctLabel} 置信区间计算结果
                      </div>
                      <div>
                        样本率 p = {result.rateInfo.x}/{result.rateInfo.n} ={' '}
                        <b className="font-mono-num">{(result.rateInfo.p * 100).toFixed(2)}%</b>
                        ；率标准误 <RichMathText text="S_p" /> ={' '}
                        <b className="font-mono-num">{result.rateInfo.sp.toFixed(4)}</b>
                      </div>
                      <div className="mt-1 text-sm font-extrabold font-mono-num text-[#0F233C]">
                        {result.pctLabel} CI = ({(result.ciLower! * 100).toFixed(2)}%,{' '}
                        {(result.ciUpper! * 100).toFixed(2)}%)
                      </div>
                    </div>
                  )}

                  {/* Mean CI / One-sample / Two-t Dual Track */}
                  {(mode === 'mean_ci' || mode === 'mean_test' || mode === 'two_t') &&
                    result.seValue !== undefined && (
                      <>
                        <div className="rounded-xl border border-teal-300 bg-teal-50/60 p-3">
                          <div className="font-extrabold text-teal-900 mb-1">
                            🎯 {result.pctLabel} 置信区间视角
                          </div>
                          <div className="font-mono-num">
                            点估计 = <b>{result.estValue!.toFixed(3)}</b> | SE ={' '}
                            <b>{result.seValue.toFixed(4)}</b>
                          </div>
                          <div className="font-mono-num mt-0.5">
                            区间：
                            <b>
                              ({isFinite(result.ciLower!) ? result.ciLower!.toFixed(3) : '−∞'},{' '}
                              {isFinite(result.ciUpper!) ? result.ciUpper!.toFixed(3) : '+∞'})
                            </b>
                          </div>
                          <CiAxisMini
                            est={result.estValue!}
                            mu0={result.ciRefValue!}
                            cl={result.ciLower!}
                            cu={result.ciUpper!}
                            tail={result.tail!}
                          />
                          <div
                            className={`font-bold ${
                              result.ciContainsRef ? 'text-teal-800' : 'text-rose-800'
                            }`}
                          >
                            {result.ciContainsRef
                              ? `包含基准 ${result.ciRefValue} → 不拒绝 H₀`
                              : `不含基准 ${result.ciRefValue} → 拒绝 H₀`}
                          </div>
                        </div>
                        <div className="rounded-xl border border-rose-300 bg-rose-50/60 p-3 flex flex-col justify-between">
                          <div className="space-y-1">
                            <div className="font-extrabold text-rose-900">
                              ⚖️ 假设检验视角（{result.statLabel}）
                            </div>
                            <div className="font-mono-num">
                              统计量：
                              <b>
                                {result.statLabel} = {result.statValue!.toFixed(3)}
                              </b>
                              {!result.useZ && result.df !== undefined
                                ? ` (ν = ${Number.isInteger(result.df) ? result.df : result.df.toFixed(2)})`
                                : ''}
                            </div>
                            <div className="font-mono-num">
                              界值：
                              <b>
                                {result.tail === 'two' ? '±' : result.tail === 'gt' ? '+' : '−'}
                                {result.critValue!.toFixed(3)}
                              </b>{' '}
                              | P <b>{fmtP(result.pValue!)}</b>
                            </div>
                            {result.lookPath && (
                              <div className="text-[11px] text-slate-600">{result.lookPath}</div>
                            )}
                          </div>
                          <div
                            className={`mt-2 font-extrabold ${
                              result.reject ? 'text-rose-700' : 'text-teal-800'
                            }`}
                          >
                            {result.reject
                              ? '拒绝 H₀（差异有统计学意义）'
                              : '不拒绝 H₀（差异无统计学意义）'}
                          </div>
                        </div>
                      </>
                    )}

                  {/* Independent 2x2 */}
                  {result.chi2IndInfo && (
                    <>
                      <div className="rounded-xl border border-orange-300 bg-orange-50/50 p-3">
                        <div className="font-extrabold text-orange-900 mb-1.5">
                          📋 实测 A 与理论频数 T 核验
                        </div>
                        <table className="w-full border-collapse bg-white text-center text-[11px] font-mono-num">
                          <thead>
                            <tr className="bg-slate-100 font-sans">
                              <th className="border border-slate-300 p-1">组别</th>
                              <th className="border border-slate-300 p-1">阳性</th>
                              <th className="border border-slate-300 p-1">阴性</th>
                              <th className="border border-slate-300 p-1">率</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <th className="border border-slate-300 p-1 font-sans">组1</th>
                              <td className="border border-slate-300 p-1">
                                {result.chi2IndInfo.a}
                                <span
                                  className={`block text-[10px] ${
                                    result.chi2IndInfo.t11 < 5 ? 'text-rose-700 font-bold' : 'text-slate-500'
                                  }`}
                                >
                                  T={result.chi2IndInfo.t11.toFixed(2)}
                                </span>
                              </td>
                              <td className="border border-slate-300 p-1">
                                {result.chi2IndInfo.b}
                                <span
                                  className={`block text-[10px] ${
                                    result.chi2IndInfo.t12 < 5 ? 'text-rose-700 font-bold' : 'text-slate-500'
                                  }`}
                                >
                                  T={result.chi2IndInfo.t12.toFixed(2)}
                                </span>
                              </td>
                              <td className="border border-slate-300 p-1 font-bold">
                                {(result.chi2IndInfo.rate1 * 100).toFixed(1)}%
                              </td>
                            </tr>
                            <tr>
                              <th className="border border-slate-300 p-1 font-sans">组2</th>
                              <td className="border border-slate-300 p-1">
                                {result.chi2IndInfo.c}
                                <span
                                  className={`block text-[10px] ${
                                    result.chi2IndInfo.t21 < 5 ? 'text-rose-700 font-bold' : 'text-slate-500'
                                  }`}
                                >
                                  T={result.chi2IndInfo.t21.toFixed(2)}
                                </span>
                              </td>
                              <td className="border border-slate-300 p-1">
                                {result.chi2IndInfo.d}
                                <span
                                  className={`block text-[10px] ${
                                    result.chi2IndInfo.t22 < 5 ? 'text-rose-700 font-bold' : 'text-slate-500'
                                  }`}
                                >
                                  T={result.chi2IndInfo.t22.toFixed(2)}
                                </span>
                              </td>
                              <td className="border border-slate-300 p-1 font-bold">
                                {(result.chi2IndInfo.rate2 * 100).toFixed(1)}%
                              </td>
                            </tr>
                          </tbody>
                        </table>
                        <div className="mt-1 text-[11px] font-mono-num">
                          n = <b>{result.chi2IndInfo.nTot}</b>，<RichMathText text="T_min" /> ={' '}
                          <b>{result.chi2IndInfo.minT.toFixed(2)}</b>
                        </div>
                      </div>
                      <div className="rounded-xl border border-rose-300 bg-rose-50/60 p-3 flex flex-col justify-between">
                        <div className="space-y-1">
                          <div className="font-extrabold text-rose-900">⚖️ 三档铁律判定</div>
                          <div>
                            必选方法：
                            <b>
                              <RichMathText text={result.chi2IndInfo.tierName} />
                            </b>
                          </div>
                          {result.chi2IndInfo.tier === 'fisher' ? (
                            <div className="font-mono-num">
                              Fisher 精确双侧 P <b>{fmtP(result.chi2IndInfo.fisherPTwo)}</b>（观测表
                              P₀={result.chi2IndInfo.fisherPObs.toFixed(4)}）
                            </div>
                          ) : (
                            <div className="font-mono-num">
                              统计量 = <b>{result.statValue!.toFixed(3)}</b> | 界值{' '}
                              <b>{result.critValue!.toFixed(3)}</b> | P <b>{fmtP(result.pValue!)}</b>
                            </div>
                          )}
                        </div>
                        <div
                          className={`mt-2 font-extrabold ${
                            result.reject ? 'text-rose-700' : 'text-teal-800'
                          }`}
                        >
                          {result.reject
                            ? '拒绝 H₀（两组总体率差异有统计学意义）'
                            : '不拒绝 H₀（尚不能认为两组总体率不同）'}
                        </div>
                      </div>
                    </>
                  )}

                  {/* McNemar */}
                  {result.mcNemarInfo && (
                    <>
                      <div className="rounded-xl border border-orange-300 bg-orange-50/50 p-3 space-y-1">
                        <div className="font-extrabold text-orange-900">📊 配对检出率与不一致格</div>
                        <div className="font-mono-num">
                          甲法检出率 = <b>{(result.mcNemarInfo.rateA * 100).toFixed(2)}%</b> ｜ 乙法 ={' '}
                          <b>{(result.mcNemarInfo.rateB * 100).toFixed(2)}%</b>
                        </div>
                        <div className="font-mono-num">
                          b + c = <b>{result.mcNemarInfo.bc}</b> ｜ 基本 χ² ={' '}
                          {result.mcNemarInfo.chiBase.toFixed(3)} ｜ 校正{' '}
                          <RichMathText text="χ²_c" /> = {result.mcNemarInfo.chiCorr.toFixed(3)}
                        </div>
                        <div className="text-violet-800 font-bold font-mono-num">
                          精确二项双侧 P {fmtP(result.mcNemarInfo.pBinom)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-rose-300 bg-rose-50/60 p-3 flex flex-col justify-between">
                        <div>
                          <div className="font-extrabold text-rose-900 mb-1">
                            ⚖️ McNemar 结论（差异性非一致！）
                          </div>
                          <div className="font-mono-num">
                            {result.mcNemarInfo.mcExactBinom ? (
                              `精确二项 (b+c=${result.mcNemarInfo.bc}<25)：P ${fmtP(result.mcNemarInfo.pBinom)}`
                            ) : (
                              <>
                                <RichMathText text={result.statLabel ?? 'χ²'} /> ={' '}
                                {result.statValue!.toFixed(3)} | P {fmtP(result.pValue!)}
                              </>
                            )}
                          </div>
                        </div>
                        <div
                          className={`mt-2 font-extrabold ${
                            result.reject ? 'text-rose-700' : 'text-teal-800'
                          }`}
                        >
                          {result.reject
                            ? '拒绝 H₀（两法总体阳性检出率不同）'
                            : '不拒绝 H₀（阳性率无差别 ≠ 两法一致！）'}
                        </div>
                      </div>
                    </>
                  )}

                  {/* R x C */}
                  {result.rcInfo && (
                    <>
                      <div className="rounded-xl border border-orange-300 bg-orange-50/50 p-3 overflow-x-auto">
                        <div className="font-extrabold text-orange-900 mb-1.5">
                          📋 R×C 实测 A 与理论频数 T 核验
                        </div>
                        <table className="w-full border-collapse bg-white text-center text-[10.5px] font-mono-num">
                          <thead>
                            <tr className="bg-slate-100 font-sans">
                              <th className="border border-slate-300 p-1">组\类</th>
                              {Array.from({ length: result.rcInfo.cols }, (_, c) => (
                                <th key={c} className="border border-slate-300 p-1">
                                  类{c + 1}
                                </th>
                              ))}
                              <th className="border border-slate-300 p-1">合计</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.rcInfo.expected.map((row, r) => (
                              <tr key={r}>
                                <th className="border border-slate-300 p-1 font-sans">组{r + 1}</th>
                                {row.map((tij, c) => (
                                  <td key={c} className="border border-slate-300 p-1">
                                    {result.rcInfo!.matrix[r]?.[c] ?? 0}
                                    <span
                                      className={`block text-[9.5px] ${
                                        tij < 5 ? 'text-rose-700 font-bold' : 'text-slate-500'
                                      }`}
                                    >
                                      T={tij.toFixed(2)}
                                    </span>
                                  </td>
                                ))}
                                <td className="border border-slate-300 p-1 font-bold">
                                  {result.rcInfo!.rowSum[r]}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="mt-1 text-[11px]">
                          T&lt;5 占比：<b>{result.rcInfo.pctLow5.toFixed(1)}%</b>（
                          {result.rcInfo.low5}/{result.rcInfo.totalCells}格）；T&lt;1：
                          <b>{result.rcInfo.low1}</b> 格
                        </div>
                      </div>
                      <div className="rounded-xl border border-rose-300 bg-rose-50/60 p-3 flex flex-col justify-between">
                        <div className="space-y-1 font-mono-num">
                          <div className="font-sans font-extrabold text-rose-900">
                            ⚖️ R×C χ² 检验结论 (ν={result.df})
                          </div>
                          <div>
                            χ² = <b>{result.statValue!.toFixed(3)}</b> | 界值{' '}
                            <b>{result.critValue!.toFixed(3)}</b>
                          </div>
                          <div>
                            精确 P <b>{fmtP(result.pValue!)}</b>
                          </div>
                        </div>
                        <div className="mt-2">
                          <div
                            className={`font-extrabold ${
                              result.reject ? 'text-rose-700' : 'text-teal-800'
                            }`}
                          >
                            {result.reject
                              ? '拒绝 H₀（各组总体率/构成比“不全相等”！）'
                              : '不拒绝 H₀（尚不能认为各组总体率/构成比不同）'}
                          </div>
                          {result.reject && (
                            <div className="mt-1 text-[11px] text-violet-900 font-semibold">
                              💡 行间两两比较须 Bonferroni 校正 α&apos; ={' '}
                              {result.rcInfo.bonferroniAlpha.toFixed(4)}（共 {result.rcInfo.pairNum}{' '}
                              次）
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* SPSS Red-Box Simulation Table */}
              {result.spss && (
                <div className="rounded-xl border-2 border-sky-700 bg-white p-3 text-xs overflow-x-auto">
                  <div className="flex items-center justify-between flex-wrap gap-2 font-extrabold text-sky-900 mb-2">
                    <span>💻 {result.spss.title}</span>
                    <span className="text-[11px] font-semibold text-sky-700">
                      {result.spss.menuPath}
                    </span>
                  </div>
                  {result.spss.headers.length > 0 && (
                    <table className="w-full border-collapse text-[11px] font-mono-num mb-2 min-w-[440px]">
                      <thead>
                        <tr className="bg-slate-200 text-slate-900 font-sans">
                          {result.spss.headers.map((h, i) => (
                            <th key={i} className="border border-slate-300 px-1.5 py-1">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {result.spss.rows.map((row, ri) => (
                          <tr
                            key={ri}
                            className={row.highlightRow ? 'bg-rose-50/90' : 'bg-white'}
                          >
                            {row.cells.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`border border-slate-300 px-1.5 py-1 ${
                                  cell.alignLeft ? 'text-left font-sans font-semibold' : 'text-center'
                                } ${
                                  cell.highlight
                                    ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                                    : ''
                                }`}
                              >
                                {cell.text}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div
                    className="text-[11px] text-slate-700 bg-slate-50 border-l-[3px] border-sky-700 rounded-r px-2.5 py-1.5 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: result.spss.footnoteHtml }}
                  />
                </div>
              )}

              {/* 3-Step Exam Answer Template */}
              {result.answerText && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold text-[#0F233C]">
                      ✍️ 闭卷规范 3 步满分答题模板
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 rounded-md bg-[#0F233C] hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? '已复制' : '一键复制'}
                    </button>
                  </div>
                  <pre className="rounded-lg bg-[#0F172A] text-slate-100 p-3 text-[11.8px] leading-relaxed whitespace-pre-wrap font-mono-num max-h-[210px] overflow-y-auto">
                    {result.answerText}
                  </pre>
                </div>
              )}
            </div>
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
