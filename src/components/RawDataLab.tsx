import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Sparkles,
} from 'lucide-react';
import { MathLib, fmtP, fmtSpssSig } from '../stats/mathLib';
import {
  RAW_DATA_PRESETS,
  applyRawTransform,
  buildRawExamTemplate,
  computeDescriptiveStats,
  leveneTestTwoGroups,
  parseRawSeries,
  tryParseTwoColumnPaste,
  type DescriptiveStats,
  type RawDataPreset,
  type RawDataShape,
  type RawTransform,
} from '../stats/rawData';
import { RichMathText } from './MathTex';

export interface RawHandoffPayload {
  target: 'mean_ci' | 'mean_test' | 'pair_t' | 'ind_t';
  xbar?: number;
  sd?: number;
  n?: number;
  mu0?: number;
  dbar?: number;
  sdD?: number;
  nP?: number;
  x1?: number;
  s1?: number;
  n1?: number;
  x2?: number;
  s2?: number;
  n2?: number;
  varOpt?: 'auto' | 'eq' | 'un';
  note: string;
}

export interface RawLabSeed {
  shape: RawDataShape;
  raw1: string;
  raw2?: string;
  mu0?: number;
  nonce: number;
}

interface RawDataLabProps {
  externalSeed?: RawLabSeed | null;
  onHandoff: (payload: RawHandoffPayload) => void;
  onNotify: (msg: string) => void;
}

function drawHistogram(canvas: HTMLCanvasElement, stats: DescriptiveStats, label: string) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 260;
  const h = canvas.clientHeight || 190;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const padL = 28;
  const padR = 14;
  const padT = 22;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const baseY = padT + plotH;

  const { sorted, n, mean, sd, median, min, max } = stats;
  const span = Math.max(1e-6, max - min);
  const kBins = Math.max(4, Math.min(12, Math.round(1 + 3.322 * Math.log10(Math.max(2, n)))));
  const binW = (span * 1.04) / kBins;
  const xMin = min - span * 0.02;
  const xMax = xMin + binW * kBins;

  const counts = new Array<number>(kBins).fill(0);
  for (const v of sorted) {
    const bi = Math.min(kBins - 1, Math.max(0, Math.floor((v - xMin) / binW)));
    counts[bi]++;
  }

  // Convert counts to density so normal PDF overlays on exact same vertical scale!
  const densities = counts.map((c) => c / (n * binW));
  const peakPdf = sd > 1e-12 ? MathLib.normPdf(0) / sd : 0;
  const yMax = Math.max(...densities, peakPdf, 1e-6) * 1.18;

  const mx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const my = (y: number) => baseY - (y / yMax) * plotH;

  // Bars
  for (let i = 0; i < kBins; i++) {
    const bx1 = mx(xMin + i * binW);
    const bx2 = mx(xMin + (i + 1) * binW);
    const bh = (densities[i] / yMax) * plotH;
    ctx.fillStyle = 'rgba(13, 122, 111, 0.28)';
    ctx.strokeStyle = '#0D7A6F';
    ctx.lineWidth = 1;
    ctx.fillRect(bx1 + 1, baseY - bh, Math.max(2, bx2 - bx1 - 2), bh);
    ctx.strokeRect(bx1 + 1, baseY - bh, Math.max(2, bx2 - bx1 - 2), bh);
  }

  // Fitted Normal curve
  if (sd > 1e-12) {
    ctx.strokeStyle = '#0F233C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const xv = xMin + (xMax - xMin) * (i / 120);
      const yv = MathLib.normPdf((xv - mean) / sd) / sd;
      if (i === 0) ctx.moveTo(mx(xv), my(yv));
      else ctx.lineTo(mx(xv), my(yv));
    }
    ctx.stroke();
  }

  // Mean & Median vertical markers
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = '#B91C3A';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(mx(mean), padT + 4);
  ctx.lineTo(mx(mean), baseY);
  ctx.stroke();

  ctx.strokeStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(mx(median), padT + 14);
  ctx.lineTo(mx(median), baseY);
  ctx.stroke();
  ctx.restore();

  // Axes
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(padL, baseY);
  ctx.lineTo(w - padR, baseY);
  ctx.stroke();

  // Axis ticks & title
  ctx.fillStyle = '#475569';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(min.toFixed(1), padL, baseY + 14);
  ctx.textAlign = 'center';
  ctx.fillText(mean.toFixed(1), mx(mean), baseY + 14);
  ctx.textAlign = 'right';
  ctx.fillText(max.toFixed(1), w - padR, baseY + 14);

  ctx.fillStyle = '#0F233C';
  ctx.font = 'bold 10.5px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`直方图+正态线 (${label})`, padL, 13);
}

function drawQQPlot(canvas: HTMLCanvasElement, stats: DescriptiveStats, label: string) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 260;
  const h = canvas.clientHeight || 190;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const padL = 36;
  const padR = 14;
  const padT = 22;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const baseY = padT + plotH;

  const { qqPoints, mean, sd } = stats;
  const zVals = qqPoints.map((p) => p.theoreticalZ);
  const yVals = qqPoints.map((p) => p.observed);
  const zAbsMax = Math.max(2.0, ...zVals.map((z) => Math.abs(z))) * 1.12;
  const zMin = -zAbsMax;
  const zMax = zAbsMax;

  const lineLo = mean + sd * zMin;
  const lineHi = mean + sd * zMax;
  const yLo = Math.min(...yVals, lineLo);
  const yHi = Math.max(...yVals, lineHi);
  const ySpan = Math.max(1e-6, yHi - yLo);
  const yMin = yLo - ySpan * 0.08;
  const yMax = yHi + ySpan * 0.08;

  const mx = (z: number) => padL + ((z - zMin) / (zMax - zMin)) * plotW;
  const my = (y: number) => baseY - ((y - yMin) / (yMax - yMin)) * plotH;

  // Grid & axes
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mx(0), padT);
  ctx.lineTo(mx(0), baseY);
  ctx.stroke();

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, baseY);
  ctx.lineTo(w - padR, baseY);
  ctx.stroke();

  // 45° Normal Reference Line
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = '#B91C3A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(mx(zMin), my(lineLo));
  ctx.lineTo(mx(zMax), my(lineHi));
  ctx.stroke();
  ctx.restore();

  // Observed points
  ctx.fillStyle = '#0D7A6F';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (const pt of qqPoints) {
    ctx.beginPath();
    ctx.arc(mx(pt.theoreticalZ), my(pt.observed), 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Labels
  ctx.fillStyle = '#475569';
  ctx.font = '9.5px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('理论正态分位数 Z', padL + plotW / 2, baseY + 16);
  ctx.textAlign = 'right';
  ctx.fillText(yHi.toFixed(1), padL - 3, padT + 8);
  ctx.fillText(yLo.toFixed(1), padL - 3, baseY);

  ctx.fillStyle = '#0F233C';
  ctx.font = 'bold 10.5px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`正态 Q-Q 图 (${label})`, padL, 13);
}

function drawBoxplot(
  canvas: HTMLCanvasElement,
  series: { label: string; stats: DescriptiveStats; color: string }[]
) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 260;
  const h = canvas.clientHeight || 190;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const padL = 36;
  const padR = 14;
  const padT = 22;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const baseY = padT + plotH;

  const allMin = Math.min(...series.map((s) => s.stats.min));
  const allMax = Math.max(...series.map((s) => s.stats.max));
  const span = Math.max(1e-6, allMax - allMin);
  const yMin = allMin - span * 0.1;
  const yMax = allMax + span * 0.1;
  const my = (v: number) => baseY - ((v - yMin) / (yMax - yMin)) * plotH;

  // Axes
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, baseY);
  ctx.lineTo(w - padR, baseY);
  ctx.stroke();

  const slotW = plotW / series.length;
  const boxW = Math.min(46, slotW * 0.44);

  series.forEach((item, idx) => {
    const cx = padL + (idx + 0.5) * slotW;
    const st = item.stats;

    // Whisker vertical line
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, my(st.whiskerHigh));
    ctx.lineTo(cx, my(st.whiskerLow));
    ctx.stroke();

    // Whisker caps
    ctx.beginPath();
    ctx.moveTo(cx - boxW * 0.35, my(st.whiskerHigh));
    ctx.lineTo(cx + boxW * 0.35, my(st.whiskerHigh));
    ctx.moveTo(cx - boxW * 0.35, my(st.whiskerLow));
    ctx.lineTo(cx + boxW * 0.35, my(st.whiskerLow));
    ctx.stroke();

    // IQR Box
    const yQ3 = my(st.q3);
    const yQ1 = my(st.q1);
    ctx.fillStyle = idx === 0 ? 'rgba(13, 122, 111, 0.22)' : 'rgba(43, 78, 199, 0.22)';
    ctx.fillRect(cx - boxW / 2, yQ3, boxW, Math.max(2, yQ1 - yQ3));
    ctx.strokeRect(cx - boxW / 2, yQ3, boxW, Math.max(2, yQ1 - yQ3));

    // Median line
    ctx.strokeStyle = '#0F233C';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - boxW / 2, my(st.median));
    ctx.lineTo(cx + boxW / 2, my(st.median));
    ctx.stroke();

    // Mean diamond marker
    const ym = my(st.mean);
    ctx.fillStyle = '#B91C3A';
    ctx.beginPath();
    ctx.moveTo(cx, ym - 4);
    ctx.lineTo(cx + 4, ym);
    ctx.lineTo(cx, ym + 4);
    ctx.lineTo(cx - 4, ym);
    ctx.closePath();
    ctx.fill();

    // Mild outliers (circle)
    for (const ov of st.mildOutliers) {
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, my(ov), 3.6, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Extreme outliers (crimson star/filled dot)
    for (const ev of st.extremeOutliers) {
      ctx.fillStyle = '#B91C3A';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', cx, my(ev) + 4);
    }

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, cx, baseY + 15);
  });

  // Y ticks & title
  ctx.fillStyle = '#475569';
  ctx.font = '9.5px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(allMax.toFixed(1), padL - 3, padT + 8);
  ctx.fillText(allMin.toFixed(1), padL - 3, baseY);

  ctx.fillStyle = '#0F233C';
  ctx.font = 'bold 10.5px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('箱线图 (○轻度 ★极端离群)', padL, 13);
}

export const RawDataLab: React.FC<RawDataLabProps> = ({ externalSeed, onHandoff, onNotify }) => {
  const [activePresetId, setActivePresetId] = useState<string>('exam_girls9');
  const [shape, setShape] = useState<RawDataShape>('single');
  const [transform, setTransform] = useState<RawTransform>('orig');
  const [col1Label, setCol1Label] = useState('17岁女生身高 (cm)');
  const [col2Label, setCol2Label] = useState('组 2 / 治疗后');
  const [raw1, setRaw1] = useState(RAW_DATA_PRESETS[0].raw1);
  const [raw2, setRaw2] = useState('');
  const [mu0Str, setMu0Str] = useState('160');
  const [indInspectGroup, setIndInspectGroup] = useState<1 | 2>(1);
  const [copied, setCopied] = useState(false);

  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const qqCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!externalSeed) return;
    setActivePresetId('');
    setShape(externalSeed.shape);
    setTransform('orig');
    setRaw1(externalSeed.raw1);
    setRaw2(externalSeed.raw2 ?? '');
    if (externalSeed.shape === 'single') {
      setCol1Label('原始样本数据');
      setMu0Str(externalSeed.mu0 !== undefined && Number.isFinite(externalSeed.mu0) ? String(externalSeed.mu0) : '');
    } else if (externalSeed.shape === 'pair') {
      setCol1Label('列 1（治疗前 / 甲法）');
      setCol2Label('列 2（治疗后 / 乙法）');
    } else {
      setCol1Label('组 1 原始数据');
      setCol2Label('组 2 原始数据');
      setIndInspectGroup(1);
    }
  }, [externalSeed]);

  const applyPreset = (p: RawDataPreset) => {
    setActivePresetId(p.id);
    setShape(p.shape);
    setTransform('orig');
    setCol1Label(p.col1Label);
    setCol2Label(p.col2Label ?? '组 2 / 治疗后');
    setRaw1(p.raw1);
    setRaw2(p.raw2 ?? '');
    setMu0Str(p.mu0 !== undefined ? String(p.mu0) : '');
    setIndInspectGroup(1);
  };

  const handleBox1Change = (val: string) => {
    setActivePresetId('');
    if (shape !== 'single') {
      const two = tryParseTwoColumnPaste(val);
      if (two) {
        setRaw1(two.col1.join(', '));
        setRaw2(two.col2.join(', '));
        onNotify(`已智能识别 Excel/表格两列数据（各 ${two.col1.length} 条），自动分栏填充！`);
        return;
      }
    }
    setRaw1(val);
  };

  const analysis = useMemo(() => {
    const p1 = parseRawSeries(raw1);
    const p2 = shape === 'single' ? { values: [], invalidTokens: [] } : parseRawSeries(raw2);

    if (p1.values.length < 3) {
      return {
        error: `第 1 组有效数值不足 3 个（当前 ${p1.values.length} 个），无法进行正态性检验与描述统计。`,
        p1,
        p2,
      };
    }

    if (shape !== 'single' && p2.values.length < 3) {
      return {
        error: `第 2 组有效数值不足 3 个（当前 ${p2.values.length} 个），请补全第 2 列数据。`,
        p1,
        p2,
      };
    }

    if (shape === 'pair' && p1.values.length !== p2.values.length) {
      return {
        error: `配对设计要求两列例数完全相等（当前列 1 有 ${p1.values.length} 个，列 2 有 ${p2.values.length} 个）。`,
        p1,
        p2,
      };
    }

    const tf1 = applyRawTransform(p1.values, transform);
    if (tf1.error) return { error: tf1.error, p1, p2 };
    const tf2 =
      shape === 'single' ? { values: [] as number[] } : applyRawTransform(p2.values, transform);
    if (tf2.error) return { error: tf2.error, p1, p2 };

    // Also compute baseline original normality when transform !== 'orig' so user sees before/after rescue!
    let origNormP: number | null = null;
    if (transform !== 'orig') {
      if (shape === 'single') {
        origNormP = computeDescriptiveStats(p1.values)?.normality.primaryP ?? null;
      } else if (shape === 'pair') {
        const origDiff = p1.values.map((v, i) => v - p2.values[i]);
        origNormP = computeDescriptiveStats(origDiff)?.normality.primaryP ?? null;
      } else {
        const s1o = computeDescriptiveStats(p1.values)?.normality.primaryP ?? null;
        const s2o = computeDescriptiveStats(p2.values)?.normality.primaryP ?? null;
        origNormP = s1o !== null && s2o !== null ? Math.min(s1o, s2o) : null;
      }
    }

    if (shape === 'single') {
      const stats = computeDescriptiveStats(tf1.values)!;
      const template = buildRawExamTemplate({
        shape: 'single',
        transform,
        label1: col1Label,
        primaryStats: stats,
      });
      return { p1, p2, primaryStats: stats, origNormP, template };
    }

    if (shape === 'pair') {
      const diff = tf1.values.map((v, i) => v - tf2.values[i]);
      const g1Stats = computeDescriptiveStats(tf1.values)!;
      const g2Stats = computeDescriptiveStats(tf2.values)!;
      const diffStats = computeDescriptiveStats(diff)!;
      const template = buildRawExamTemplate({
        shape: 'pair',
        transform,
        label1: col1Label,
        label2: col2Label,
        primaryStats: diffStats,
      });
      return {
        p1,
        p2,
        primaryStats: diffStats,
        group1Stats: g1Stats,
        group2Stats: g2Stats,
        origNormP,
        template,
      };
    }

    // Two independent groups
    const g1Stats = computeDescriptiveStats(tf1.values)!;
    const g2Stats = computeDescriptiveStats(tf2.values)!;
    const levene = leveneTestTwoGroups(tf1.values, tf2.values)!;
    const inspectStats = indInspectGroup === 1 ? g1Stats : g2Stats;
    const template = buildRawExamTemplate({
      shape: 'ind',
      transform,
      label1: col1Label,
      label2: col2Label,
      primaryStats: inspectStats,
      group1Stats: g1Stats,
      group2Stats: g2Stats,
      levene,
    });
    return {
      p1,
      p2,
      primaryStats: inspectStats,
      group1Stats: g1Stats,
      group2Stats: g2Stats,
      levene,
      origNormP,
      template,
    };
  }, [raw1, raw2, shape, transform, col1Label, col2Label, indInspectGroup]);

  // Draw all 3 High-DPI Canvas charts
  useEffect(() => {
    if (!analysis.primaryStats) return;
    const drawAll = () => {
      const targetLabel =
        shape === 'pair'
          ? '差值 d'
          : shape === 'ind'
            ? indInspectGroup === 1
              ? '组 1'
              : '组 2'
            : transform === 'orig'
              ? '原值'
              : transform === 'log10'
                ? 'lg X'
                : '√X';

      if (histCanvasRef.current && analysis.primaryStats) {
        drawHistogram(histCanvasRef.current, analysis.primaryStats, targetLabel);
      }
      if (qqCanvasRef.current && analysis.primaryStats) {
        drawQQPlot(qqCanvasRef.current, analysis.primaryStats, targetLabel);
      }
      if (boxCanvasRef.current) {
        if (shape === 'ind' && analysis.group1Stats && analysis.group2Stats) {
          drawBoxplot(boxCanvasRef.current, [
            { label: '组 1', stats: analysis.group1Stats, color: '#0D7A6F' },
            { label: '组 2', stats: analysis.group2Stats, color: '#2B4EC7' },
          ]);
        } else if (analysis.primaryStats) {
          drawBoxplot(boxCanvasRef.current, [
            { label: targetLabel, stats: analysis.primaryStats, color: '#0D7A6F' },
          ]);
        }
      }
    };
    const raf = requestAnimationFrame(drawAll);
    window.addEventListener('resize', drawAll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', drawAll);
    };
  }, [analysis, shape, transform, indInspectGroup]);

  const handleCopyTemplate = async () => {
    if (!analysis.template) return;
    try {
      await navigator.clipboard.writeText(analysis.template);
      setCopied(true);
      onNotify('已复制原始数据描述与正态性答题模板！');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('复制失败，请手动选中文本框内容复制');
    }
  };

  const activePreset = RAW_DATA_PRESETS.find((p) => p.id === activePresetId);
  const st = analysis.primaryStats;
  const g1 = analysis.group1Stats;
  const g2 = analysis.group2Stats;
  const lev = analysis.levene;

  const bothNormalInd = shape === 'ind' && g1 && g2 ? g1.normality.isNormal05 && g2.normality.isNormal05 : true;
  const overallNormal = shape === 'ind' ? bothNormalInd : (st?.normality.isNormal05 ?? false);
  const anyGrayZone =
    (st?.normality.isGrayZone10 ?? false) ||
    (g1?.normality.isGrayZone10 ?? false) ||
    (g2?.normality.isGrayZone10 ?? false) ||
    (lev?.isGrayZone10 ?? false);

  const outlierCount =
    shape === 'ind' && g1 && g2
      ? g1.mildOutliers.length + g1.extremeOutliers.length + g2.mildOutliers.length + g2.extremeOutliers.length
      : (st?.mildOutliers.length ?? 0) + (st?.extremeOutliers.length ?? 0);

  return (
    <div className="space-y-3">
      {/* 4 Built-in Raw Data Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-extrabold text-slate-500 mr-1">
          🧪 原始数据原题预设：
        </span>
        {RAW_DATA_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-all ${
              activePresetId === p.id
                ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                : 'bg-teal-50/80 text-teal-900 border-teal-300 hover:bg-teal-100'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {activePreset && (
        <div className="rounded-lg border border-teal-200 bg-teal-50/55 px-3 py-1.5 text-[11.5px] text-teal-950">
          <span className="font-extrabold text-teal-800 mr-1.5">[{activePreset.badge}]</span>
          <RichMathText text={activePreset.description} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Left Input Column */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5 text-xs">
            <div className="font-extrabold text-[#0F233C]">📋 原始数据粘贴与形态</div>

            {/* 3 Data Shapes */}
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ['single', '单组样本'],
                  ['pair', '配对两列'],
                  ['ind', '两独立组'],
                ] as const
              ).map(([sh, lbl]) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => {
                    setActivePresetId('');
                    setShape(sh);
                    if (sh !== 'single' && !raw2.trim()) {
                      const defPreset = RAW_DATA_PRESETS.find((p) => p.shape === sh);
                      if (defPreset) {
                        setRaw1(defPreset.raw1);
                        setRaw2(defPreset.raw2 ?? '');
                        setCol1Label(defPreset.col1Label);
                        setCol2Label(defPreset.col2Label ?? '组 2');
                      }
                    }
                  }}
                  className={`rounded-md border py-1.5 text-[11px] font-bold transition-colors ${
                    shape === sh
                      ? 'bg-[#0F233C] text-white border-[#0F233C]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {/* Data Transform Switcher */}
            <div>
              <div className="text-[11px] font-bold text-slate-600 mb-1 flex items-center justify-between">
                <span>偏态救场：变量变换实时对比</span>
                {transform !== 'orig' &&
                  analysis.origNormP != null &&
                  st?.normality.primaryP != null && (
                    <span className="text-[10px] font-mono-num text-teal-800 bg-teal-100 rounded px-1.5 py-0.5 font-extrabold">
                      P: {analysis.origNormP < 0.001 ? '<.001' : analysis.origNormP.toFixed(3)} →{' '}
                      {st.normality.primaryP < 0.001 ? '<.001' : st.normality.primaryP.toFixed(3)}
                    </span>
                  )}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['orig', '原始值 X'],
                    ['log10', '对数 lg X'],
                    ['sqrt', '平方根 √X'],
                  ] as const
                ).map(([tf, lbl]) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTransform(tf)}
                    className={`rounded-md border py-1 text-[11px] font-bold transition-colors ${
                      transform === tf
                        ? 'bg-violet-700 text-white border-violet-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-violet-50'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea 1 */}
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                <span>
                  {shape === 'single' ? col1Label : shape === 'pair' ? '列 1（治疗前 / 甲法）' : '组 1 原始数据'}
                </span>
                <span className="font-mono-num text-teal-700">n = {analysis.p1.values.length}</span>
              </div>
              <textarea
                rows={4}
                value={raw1}
                onChange={(e) => handleBox1Change(e.target.value)}
                placeholder="粘贴数字，支持中英文逗号、空格、换行；配对/两独立可直接粘贴 Excel 两列自动拆分..."
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num text-[11.5px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </label>

            {/* Textarea 2 for paired / independent */}
            {shape !== 'single' && (
              <label className="block space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                  <span>{shape === 'pair' ? '列 2（治疗后 / 乙法）' : '组 2 原始数据（可不等长）'}</span>
                  <span className="font-mono-num text-indigo-700">n = {analysis.p2.values.length}</span>
                </div>
                <textarea
                  rows={4}
                  value={raw2}
                  onChange={(e) => {
                    setActivePresetId('');
                    setRaw2(e.target.value);
                  }}
                  placeholder="输入第 2 列原始数值..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono-num text-[11.5px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </label>
            )}

            {/* Single mode optional reference mu0 for direct handoff */}
            {shape === 'single' && (
              <label className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-bold text-slate-600">
                  灌入单样本检验时对比标准 μ₀（选填）
                </span>
                <input
                  type="number"
                  step="any"
                  value={mu0Str}
                  onChange={(e) => setMu0Str(e.target.value)}
                  placeholder="如 160"
                  className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1 font-mono-num font-bold text-right"
                />
              </label>
            )}

            {/* Ignored invalid tokens gentle warning */}
            {(analysis.p1.invalidTokens.length > 0 || analysis.p2.invalidTokens.length > 0) && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
                已自动跳过非数字字符：
                <code className="font-mono-num ml-1">
                  {[...analysis.p1.invalidTokens, ...analysis.p2.invalidTokens].slice(0, 6).join(', ')}
                </code>
              </div>
            )}

            {analysis.error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-800">
                ⚠️ {analysis.error}
              </div>
            )}

            {/* Paired difference preview */}
            {shape === 'pair' && st && (
              <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-2 text-[11px] text-indigo-950">
                <div className="font-extrabold mb-0.5">
                  已自动逐对计算差值 d = 列1 − 列2（共 {st.n} 对）：
                </div>
                <div className="font-mono-num text-[10.5px] text-slate-700 break-all">
                  {st.values.map((v) => Number(v.toFixed(2))).join(', ')}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Diagnostics, Charts, SPSS Tables & One-Click Handoff */}
        <div className="lg:col-span-8 space-y-3">
          {st && (
            <>
              {/* 1. Smart Statistical Advisor + One-Click Handoff */}
              <div
                className={`rounded-xl border-2 px-3.5 py-2.5 text-xs space-y-2 ${
                  overallNormal
                    ? 'border-teal-500 bg-teal-50/70 text-teal-950'
                    : 'border-amber-500 bg-amber-50/80 text-amber-950'
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="font-extrabold flex items-center gap-1.5 text-[12.5px]">
                    {overallNormal ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    )}
                    <span>
                      {shape === 'single'
                        ? overallNormal
                          ? '正态性通过 (P > 0.05) → 推荐用「均数 ± 标准差」描述，可直接做 t 检验 / 区间估计'
                          : '明显偏态 (P ≤ 0.05) → 推荐用「中位数 M (IQR)」描述，建议点击左侧「lg X 对数变换」救场！'
                        : shape === 'pair'
                          ? overallNormal
                            ? '差值 d 满足正态性 (P > 0.05) → 符合配对 t 检验前提！'
                            : '差值 d 明显偏态 (P ≤ 0.05) → 建议先试变量变换，或改用配对符号秩和检验（考纲外）'
                          : !overallNormal
                            ? '至少一组明显偏态 (P ≤ 0.05) → 建议先试 lg X 变换或两独立样本秩和检验'
                            : lev?.equalVar05
                              ? '两组均正态 + 真 Levene 方差齐 (Sig. > 0.05) → 推荐「普通合并方差 t 检验」(SPSS 第 1 行)'
                              : '两组均正态 + 真 Levene 方差不齐 (Sig. ≤ 0.05) → 推荐「近似 t\' 检验」(SPSS 第 2 行)'}
                    </span>
                  </div>

                  {/* Direct Handoff Buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {shape === 'single' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onHandoff({
                              target: 'mean_ci',
                              xbar: Number(st.mean.toFixed(4)),
                              sd: Number(st.sd.toFixed(4)),
                              n: st.n,
                              mu0: mu0Str !== '' && Number.isFinite(Number(mu0Str)) ? Number(mu0Str) : Number(st.mean.toFixed(2)),
                              note: `已将原始数据统计量（n=${st.n}, X̄=${st.mean.toFixed(3)}, S=${st.sd.toFixed(3)}）一键灌入「① 总体均数 CI」！`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-teal-700 hover:bg-teal-800 text-white px-2.5 py-1 text-[11px] font-bold transition-colors"
                        >
                          灌入 ① 均数 CI <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onHandoff({
                              target: 'mean_test',
                              xbar: Number(st.mean.toFixed(4)),
                              sd: Number(st.sd.toFixed(4)),
                              n: st.n,
                              mu0: mu0Str !== '' && Number.isFinite(Number(mu0Str)) ? Number(mu0Str) : Number(st.mean.toFixed(2)),
                              note: `已将原始数据一键灌入「② 单样本 t 检验」（n=${st.n}, X̄=${st.mean.toFixed(3)}, S=${st.sd.toFixed(3)}）！`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-[#0F233C] hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold transition-colors"
                        >
                          灌入 ② 单样本 t <ArrowRight className="w-3 h-3" />
                        </button>
                      </>
                    )}
                    {shape === 'pair' && (
                      <button
                        type="button"
                        onClick={() =>
                          onHandoff({
                            target: 'pair_t',
                            dbar: Number(st.mean.toFixed(4)),
                            sdD: Number(st.sd.toFixed(4)),
                            nP: st.n,
                            note: `已将配对差值（n=${st.n}对, d̄=${st.mean.toFixed(3)}, S_d=${st.sd.toFixed(3)}）一键灌入「④ 配对 t 检验」！`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-[#2B4EC7] hover:bg-indigo-800 text-white px-2.5 py-1 text-[11px] font-bold transition-colors"
                      >
                        灌入 ④ 配对 t 检验 <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    {shape === 'ind' && g1 && g2 && lev && (
                      <button
                        type="button"
                        onClick={() =>
                          onHandoff({
                            target: 'ind_t',
                            x1: Number(g1.mean.toFixed(4)),
                            s1: Number(g1.sd.toFixed(4)),
                            n1: g1.n,
                            x2: Number(g2.mean.toFixed(4)),
                            s2: Number(g2.sd.toFixed(4)),
                            n2: g2.n,
                            varOpt: lev.equalVar05 ? 'eq' : 'un',
                            note: `已将两组原始数据按真 Levene 结论（${lev.equalVar05 ? '方差齐 → 合并 t' : "方差不齐 → 近似 t'"}）一键灌入「④ 两独立 t / t'」！`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-[#2B4EC7] hover:bg-indigo-800 text-white px-2.5 py-1 text-[11px] font-bold transition-colors"
                      >
                        灌入 ④ 两独立 t / t&apos; <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Conservative Textbook alpha=0.10 Gray Zone Alert */}
                {anyGrayZone && (
                  <div className="rounded-lg border border-amber-400 bg-amber-100/80 px-2.5 py-1.5 text-[11px] font-bold text-amber-950">
                    ⚠️ 预检验灰区提醒 (0.05 &lt; P ≤ 0.10)：当前按 SPSS 常用 α = 0.05 判为通过；但教材保守预检口径常取 α = 0.10（防 Ⅱ 型错误 β），答题时请结合题干要求！
                  </div>
                )}

                {/* Real Levene's Test Highlight Bar in Independent 2-Group Mode */}
                {shape === 'ind' && lev && (
                  <div className="rounded-lg border border-violet-300 bg-white/90 px-2.5 py-1.5 text-[11.2px] text-violet-950">
                    <b>🔬 真 Levene 方差齐性检验（基于 |Xᵢⱼ − <RichMathText text="X̄" />ᵢ|，同 SPSS 第 1 栏）：</b>
                    Levene F = <b className="font-mono-num">{lev.fMean.toFixed(3)}</b>（df₁={lev.df1}, df₂={lev.df2}），
                    Sig. = <b className="font-mono-num text-rose-700">{fmtSpssSig(lev.pMean)}</b> →{' '}
                    <b>{lev.equalVar05 ? '方差齐（读第 1 行）' : "方差不齐（读第 2 行 t'）"}</b>
                    <span className="text-slate-500 ml-1.5">
                      （中位数法 Brown-Forsythe F = {lev.fMedian.toFixed(3)}, P {fmtP(lev.pMedian)}）
                    </span>
                  </div>
                )}
              </div>

              {/* 2. Core Descriptive KPI Grid */}
              {shape === 'ind' && g1 && g2 && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-600">
                    下方描述指标、直方图与 Q-Q 图当前展示：
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 font-bold">
                    <button
                      type="button"
                      onClick={() => setIndInspectGroup(1)}
                      className={`rounded-md px-2.5 py-0.5 ${
                        indInspectGroup === 1 ? 'bg-teal-700 text-white' : 'text-slate-600'
                      }`}
                    >
                      组 1 (n₁={g1.n})
                    </button>
                    <button
                      type="button"
                      onClick={() => setIndInspectGroup(2)}
                      className={`rounded-md px-2.5 py-0.5 ${
                        indInspectGroup === 2 ? 'bg-[#2B4EC7] text-white' : 'text-slate-600'
                      }`}
                    >
                      组 2 (n₂={g2.n})
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10.5px] font-bold text-slate-500">
                    <RichMathText text={shape === 'pair' ? '差值均数 d̄ ± S_d' : '算术均数 X̄ ± S'} />
                  </div>
                  <div className="font-mono-num text-sm font-extrabold text-[#0F233C] mt-0.5">
                    {st.mean.toFixed(3)} ± {st.sd.toFixed(3)}
                  </div>
                  <div className="text-[10.5px] text-slate-500 font-mono-num">
                    S² = {st.variance.toFixed(3)}
                  </div>
                </div>

                <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-2.5">
                  <div className="text-[10.5px] font-bold text-teal-800">
                    <RichMathText text={shape === 'pair' ? '差值标准误 S_d̄ & CV' : '均数标准误 S_X̄ (抽样误差)'} />
                  </div>
                  <div className="font-mono-num text-sm font-extrabold text-teal-900 mt-0.5">
                    SE = {st.se.toFixed(4)}
                  </div>
                  <div className="text-[10.5px] text-teal-800 font-mono-num">
                    {st.cv !== null ? `CV = ${st.cv.toFixed(2)}%` : 'CV = —'}
                    {st.geomMean !== null ? ` ｜ G = ${st.geomMean.toFixed(2)}` : ''}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/55 p-2.5">
                  <div className="text-[10.5px] font-bold text-amber-900">
                    中位数 M &amp; 四分位数间距 IQR
                  </div>
                  <div className="font-mono-num text-[12.5px] font-extrabold text-amber-950 mt-0.5 whitespace-nowrap">
                    M={st.median.toFixed(3)} ｜ IQR={st.iqr.toFixed(3)}
                  </div>
                  <div className="text-[10.5px] text-amber-900 font-mono-num">
                    P₂₅={st.q1.toFixed(2)} ~ P₇₅={st.q3.toFixed(2)} (SPSS算法)
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10.5px] font-bold text-slate-500">
                    95% 均数 CI（精确 t 法, ν={st.n - 1}）
                  </div>
                  <div className="font-mono-num text-[12.5px] font-extrabold text-teal-800 mt-0.5">
                    ({st.ci95Low.toFixed(3)}, {st.ci95High.toFixed(3)})
                  </div>
                  <div className="text-[10.5px] text-slate-500 font-mono-num">
                    99% CI: ({st.ci99Low.toFixed(2)}, {st.ci99High.toFixed(2)})
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10.5px] font-bold text-slate-500">
                    95% 参考值范围（正态 vs 百分位）
                  </div>
                  <div className="font-mono-num text-[12px] font-bold text-slate-800 mt-0.5">
                    ({st.refNorm95Low.toFixed(2)}, {st.refNorm95High.toFixed(2)})
                  </div>
                  <div className="text-[10.5px] text-slate-500 font-mono-num">
                    <RichMathText text={`(P_2.5, P_97.5): (${st.p2_5.toFixed(2)}, ${st.p97_5.toFixed(2)})`} />
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-2.5 ${
                    outlierCount > 0
                      ? 'border-rose-300 bg-rose-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="text-[10.5px] font-bold text-slate-600">
                    偏度 / 峰度 &amp; Tukey 离群点
                  </div>
                  <div className="font-mono-num text-[12px] font-bold text-slate-800 mt-0.5">
                    G₁={st.skewness?.toFixed(2) ?? '—'} ｜ G₂={st.kurtosis?.toFixed(2) ?? '—'}
                  </div>
                  <div
                    className={`text-[10.5px] font-bold ${
                      outlierCount > 0 ? 'text-rose-700' : 'text-teal-700'
                    }`}
                  >
                    {outlierCount === 0
                      ? '✓ 未检出 1.5×IQR 离群值'
                      : `⚠️ 检出 ${outlierCount} 个离群点（见箱线图）`}
                  </div>
                </div>
              </div>

              {/* 3. Triple High-DPI Canvas Visualizations */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <span className="text-xs font-extrabold text-[#0F233C] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                    分布形态与正态性诊断三联图（红虚线=均数/正态参考线，橙虚线=中位数）
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <canvas
                    ref={histCanvasRef}
                    className="w-full h-[192px] block bg-white border border-slate-200 rounded-lg"
                  />
                  <canvas
                    ref={qqCanvasRef}
                    className="w-full h-[192px] block bg-white border border-slate-200 rounded-lg"
                  />
                  <canvas
                    ref={boxCanvasRef}
                    className="w-full h-[192px] block bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* 4. SPSS Explore Simulation Red-Box Tables */}
              <div className="rounded-xl border-2 border-sky-700 bg-white p-3 text-xs space-y-2.5 overflow-x-auto">
                <div className="flex items-center justify-between flex-wrap gap-2 font-extrabold text-sky-900">
                  <span>💻 SPSS Explore 仿真输出表（Tests of Normality &amp; Descriptives）</span>
                  <span className="text-[11px] font-semibold text-sky-700">
                    Analyze → Descriptive Statistics → Explore → Plots (Normality)
                  </span>
                </div>

                {/* Descriptives Table (SPSS Explore) */}
                {shape === 'ind' && g1 && g2 ? (
                  <table className="w-full border-collapse text-[11px] font-mono-num min-w-[460px]">
                    <thead>
                      <tr className="bg-slate-200 text-slate-900 font-sans">
                        <th className="border border-slate-300 px-2 py-1 text-left">
                          Descriptives（描述性统计）
                        </th>
                        <th className="border border-slate-300 px-2 py-1">
                          {col1Label || '组 1'} (n={g1.n})
                        </th>
                        <th className="border border-slate-300 px-2 py-1">
                          {col2Label || '组 2'} (n={g2.n})
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans font-semibold">
                          Mean (Std. Error)
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            g1.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {g1.mean.toFixed(4)} ({g1.se.toFixed(4)})
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            g2.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {g2.mean.toFixed(4)} ({g2.se.toFixed(4)})
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          95% Confidence Interval for Mean
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          ({g1.ci95Low.toFixed(3)}, {g1.ci95High.toFixed(3)})
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          ({g2.ci95Low.toFixed(3)}, {g2.ci95High.toFixed(3)})
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          Std. Deviation / Variance
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {g1.sd.toFixed(4)} / {g1.variance.toFixed(3)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {g2.sd.toFixed(4)} / {g2.variance.toFixed(3)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans font-semibold">
                          Median / Interquartile Range
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            !g1.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {g1.median.toFixed(3)} / {g1.iqr.toFixed(3)}
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            !g2.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {g2.median.toFixed(3)} / {g2.iqr.toFixed(3)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          Skewness / Kurtosis
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {g1.skewness?.toFixed(3) ?? '—'} / {g1.kurtosis?.toFixed(3) ?? '—'}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {g2.skewness?.toFixed(3) ?? '—'} / {g2.kurtosis?.toFixed(3) ?? '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full border-collapse text-[11px] font-mono-num min-w-[460px]">
                    <thead>
                      <tr className="bg-slate-200 text-slate-900 font-sans">
                        <th className="border border-slate-300 px-2 py-1 text-left">
                          Descriptives（{shape === 'pair' ? '配对差值 d' : col1Label || '样本 X'}，n = {st.n}）
                        </th>
                        <th className="border border-slate-300 px-2 py-1">Statistic</th>
                        <th className="border border-slate-300 px-2 py-1">Std. Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={st.normality.isNormal05 ? 'bg-rose-50/50' : ''}>
                        <td className="border border-slate-300 px-2 py-1 font-sans font-semibold">
                          Mean {st.normality.isNormal05 ? '（正态首选）' : ''}
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            st.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {st.mean.toFixed(4)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {st.se.toFixed(4)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          95% Confidence Interval for Mean
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          Lower {st.ci95Low.toFixed(3)} ～ Upper {st.ci95High.toFixed(3)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">—</td>
                      </tr>
                      <tr className={!st.normality.isNormal05 ? 'bg-rose-50/50' : ''}>
                        <td className="border border-slate-300 px-2 py-1 font-sans font-semibold">
                          Median {!st.normality.isNormal05 ? '（偏态首选）' : ''}
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            !st.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {st.median.toFixed(4)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">—</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          Std. Deviation / Variance
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {st.sd.toFixed(4)} / {st.variance.toFixed(4)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">—</td>
                      </tr>
                      <tr className={!st.normality.isNormal05 ? 'bg-rose-50/50' : ''}>
                        <td className="border border-slate-300 px-2 py-1 font-sans font-semibold">
                          Interquartile Range (IQR = P₇₅ − P₂₅)
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center ${
                            !st.normality.isNormal05
                              ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                              : ''
                          }`}
                        >
                          {st.iqr.toFixed(4)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">—</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          Min ～ Max (Range)
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {st.min.toFixed(2)} ～ {st.max.toFixed(2)} ({st.range.toFixed(2)})
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">—</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-300 px-2 py-1 font-sans">
                          Skewness / Kurtosis
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {st.skewness?.toFixed(3) ?? '—'} / {st.kurtosis?.toFixed(3) ?? '—'}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {st.seSkew?.toFixed(3) ?? '—'} / {st.seKurt?.toFixed(3) ?? '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {/* Tests of Normality Table */}
                <table className="w-full border-collapse text-[11px] font-mono-num min-w-[460px]">
                  <thead>
                    <tr className="bg-slate-200 text-slate-900 font-sans">
                      <th className="border border-slate-300 px-2 py-1 text-left" rowSpan={2}>
                        检验变量
                      </th>
                      <th className="border border-slate-300 px-2 py-1" colSpan={3}>
                        Kolmogorov-Smirnovᵃ (n &gt; 50 读此列)
                      </th>
                      <th className="border border-slate-300 px-2 py-1" colSpan={3}>
                        Shapiro-Wilk (n ≤ 50 必读此列！)
                      </th>
                    </tr>
                    <tr className="bg-slate-100 text-slate-800 font-sans">
                      <th className="border border-slate-300 px-1.5 py-0.5">Statistic</th>
                      <th className="border border-slate-300 px-1.5 py-0.5">df</th>
                      <th className="border border-slate-300 px-1.5 py-0.5">Sig.</th>
                      <th className="border border-slate-300 px-1.5 py-0.5">Statistic</th>
                      <th className="border border-slate-300 px-1.5 py-0.5">df</th>
                      <th className="border border-slate-300 px-1.5 py-0.5">Sig.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(shape === 'ind' && g1 && g2
                      ? [
                          { name: col1Label || '组 1', s: g1 },
                          { name: col2Label || '组 2', s: g2 },
                        ]
                      : [
                          {
                            name: shape === 'pair' ? '配对差值 d = 列1 − 列2' : col1Label || '样本 X',
                            s: st,
                          },
                        ]
                    ).map((row) => {
                      const useSw = row.s.normality.recommendedTest === 'sw';
                      const ksSig =
                        row.s.normality.ksP === null
                          ? '—'
                          : row.s.normality.ksIsLowerBound200
                            ? '.200*'
                            : fmtSpssSig(row.s.normality.ksP);
                      const swSig =
                        row.s.normality.swP === null ? '—' : fmtSpssSig(row.s.normality.swP);
                      return (
                        <tr key={row.name} className="bg-rose-50/40 text-center">
                          <td className="border border-slate-300 px-2 py-1 text-left font-sans font-semibold">
                            {row.name}
                          </td>
                          <td className="border border-slate-300 px-1.5 py-1">
                            {row.s.normality.ksD?.toFixed(3) ?? '—'}
                          </td>
                          <td className="border border-slate-300 px-1.5 py-1">{row.s.n}</td>
                          <td
                            className={`border border-slate-300 px-1.5 py-1 ${
                              !useSw
                                ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                                : ''
                            }`}
                          >
                            {ksSig}
                          </td>
                          <td
                            className={`border border-slate-300 px-1.5 py-1 ${
                              useSw ? 'font-bold text-slate-900' : ''
                            }`}
                          >
                            {row.s.normality.swW?.toFixed(3) ?? '—'}
                          </td>
                          <td className="border border-slate-300 px-1.5 py-1">{row.s.n}</td>
                          <td
                            className={`border border-slate-300 px-1.5 py-1 ${
                              useSw
                                ? 'bg-rose-100 text-rose-800 font-extrabold ring-2 ring-inset ring-red-600'
                                : ''
                            }`}
                          >
                            {swSig}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <div className="text-[11px] text-slate-700 bg-slate-50 border-l-[3px] border-sky-700 rounded-r px-2.5 py-1.5 leading-relaxed">
                  <b>红框读表铁律：</b>
                  <code>*. This is a lower bound of the true significance. a. Lilliefors Significance Correction.</code>
                  <br />
                  样本量 <b>n ≤ 50</b> 盯右侧红框 <b>Shapiro-Wilk Sig.</b>；<b>n &gt; 50</b> 盯左侧{' '}
                  <b>Kolmogorov-Smirnov Sig.</b> 并结合上方 <b>Q-Q 图</b> 综合判断（Sig. &gt; 0.05 判正态；若 .000 卷面写 P &lt; 0.001）。
                </div>
              </div>

              {/* 5. Copyable Exam Answer Template */}
              {analysis.template && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold text-[#0F233C]">
                      ✍️ 原始数据统计描述与前提核验 · 规范作答模板
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyTemplate}
                      className="inline-flex items-center gap-1 rounded-md bg-[#0F233C] hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? '已复制' : '一键复制'}
                    </button>
                  </div>
                  <pre className="rounded-lg bg-[#0F172A] text-slate-100 p-3 text-[11.5px] leading-relaxed whitespace-pre-wrap font-mono-num max-h-[195px] overflow-y-auto">
                    {analysis.template}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
