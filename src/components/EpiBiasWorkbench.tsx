// View 4 (Epidemiology): 偏倚诊断矩阵 & 流行病学 ⇄ 医学统计学双向直通车

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  FlaskConical,
  Search,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import type { AnyWorkbenchView, Discipline, SyllabusLevel } from '../data/types';
import {
  BIAS_MATRIX,
  EPI_STATS_CROSS_LINKS,
  type BiasCategory,
} from '../epi/epiBiasData';
import { RichMathText } from './MathTex';

interface EpiBiasWorkbenchProps {
  onJumpToNode: (discipline: Discipline, view: AnyWorkbenchView, nodeId: string) => void;
  onOpenConfoundingSim: () => void;
  onOpenScreeningSim: () => void;
}

const CAT_META: Record<BiasCategory | 'all', { label: string; cls: string }> = {
  all: { label: '全部 12 种必考偏倚', cls: 'bg-[#0F233C] text-white' },
  selection: { label: '选择偏倚', cls: 'bg-rose-700 text-white' },
  information: { label: '信息偏倚', cls: 'bg-amber-700 text-white' },
  confounding: { label: '混杂 / 推论偏倚', cls: 'bg-indigo-700 text-white' },
  rct: { label: '实验实施偏倚', cls: 'bg-orange-700 text-white' },
  screening: { label: '筛检评价偏倚', cls: 'bg-teal-700 text-white' },
};

const LEVEL_PILL: Record<SyllabusLevel, { text: string; cls: string }> = {
  master: { text: '掌握', cls: 'bg-rose-50 text-rose-700 border-rose-300' },
  familiar: { text: '熟悉', cls: 'bg-blue-50 text-blue-700 border-blue-300' },
  know: { text: '了解', cls: 'bg-slate-100 text-slate-600 border-slate-300' },
};

export const EpiBiasWorkbench: React.FC<EpiBiasWorkbenchProps> = ({
  onJumpToNode,
  onOpenConfoundingSim,
  onOpenScreeningSim,
}) => {
  const [catFilter, setCatFilter] = useState<BiasCategory | 'all'>('all');
  const [kw, setKw] = useState('');

  const filteredBiases = useMemo(() => {
    const q = kw.trim().toLowerCase();
    return BIAS_MATRIX.filter((b) => {
      if (catFilter !== 'all' && b.category !== catFilter) return false;
      if (!q) return true;
      const hay = [
        b.name,
        b.enName,
        b.categoryLabel,
        ...b.proneDesigns,
        ...b.stemKeywords,
        b.mechanism,
        b.controlMeasures,
        b.classicExample,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [catFilter, kw]);

  return (
    <div className="w-full h-full overflow-y-auto bg-[#F4F7FA] px-3 sm:px-6 py-5">
      <div className="max-w-6xl mx-auto space-y-6 pb-10">
        {/* Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0F233C] via-[#1B3A5C] to-[#0D5D63] text-white p-5 shadow-md">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                跨章节横向排雷 · 第 4 / 5 / 6 / 7 / 8 章偏倚总览 + 流统互通
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                流行病学高频偏倚诊断矩阵 &amp; 流病 ⇄ 统计学双向直通车
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                系统误差（偏倚）<b>无法通过增大样本量消除</b>。选择偏倚靠设计预防，信息偏倚靠盲法与客观记录控制，<b>混杂偏倚</b>是唯一可在分析阶段靠分层（Mantel-Haenszel）或多因素回归补救的偏倚。
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={onOpenConfoundingSim}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F233C] px-3.5 py-2 text-xs font-extrabold shadow-sm transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
                打开混杂偏倚分层沙盘（辛普森悖论）
              </button>
              <button
                type="button"
                onClick={onOpenScreeningSim}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white px-3.5 py-2 text-xs font-extrabold transition-colors"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                打开筛检双峰 / ROC / PPV 模拟
              </button>
            </div>
          </div>
        </div>

        {/* Section 1: 12-Bias Diagnostic Matrix */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                ['all', 'selection', 'information', 'confounding', 'rct', 'screening'] as const
              ).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`rounded-full px-3 py-1 text-xs font-bold border transition-all ${
                    catFilter === c
                      ? `${CAT_META[c].cls} border-transparent shadow-xs`
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {CAT_META[c].label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-3 py-1.5 gap-2 w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={kw}
                onChange={(e) => setKw(e.target.value)}
                placeholder="输入题干关键词定位偏倚..."
                className="outline-none text-xs text-slate-800 bg-transparent w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredBiases.map((b) => {
              const lvl = LEVEL_PILL[b.level];
              return (
                <div
                  key={b.id}
                  className="rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          <span className="rounded bg-slate-100 text-slate-700 px-1.5 py-0.5 text-[10.5px] font-extrabold">
                            {b.categoryLabel}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-extrabold ${lvl.cls}`}
                          >
                            2022大纲·{lvl.text}
                          </span>
                        </div>
                        <h3 className="text-[14.5px] font-extrabold text-[#0F233C] leading-snug">
                          {b.name}
                        </h3>
                        <div className="text-[11px] font-medium text-slate-400">{b.enName}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToNode('epi', b.jumpView, b.jumpNodeId)}
                        className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 px-2 py-1 text-[11px] font-bold"
                      >
                        定位节点 <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Trigger Keywords */}
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[10.5px] font-bold text-slate-500">题干信号词：</span>
                      {b.stemKeywords.map((k) => (
                        <span
                          key={k}
                          className="rounded-md bg-rose-50 border border-rose-200/80 text-rose-800 px-1.5 py-0.5 text-[10.5px] font-bold"
                        >
                          {k}
                        </span>
                      ))}
                    </div>

                    <div className="text-[12px] leading-relaxed text-slate-700 space-y-1.5">
                      <div>
                        <b className="text-slate-900">易发设计：</b>
                        {b.proneDesigns.join(' / ')}
                      </div>
                      <div>
                        <b className="text-slate-900">产生机制：</b>
                        <RichMathText text={b.mechanism} />
                      </div>
                      <div className="rounded-lg bg-amber-50/90 border border-amber-200 px-2.5 py-1.5 text-amber-950">
                        <b>偏倚方向：</b>
                        <RichMathText text={b.effectDirection} />
                      </div>
                      <div className="rounded-lg bg-emerald-50/80 border border-emerald-200 px-2.5 py-1.5 text-emerald-950">
                        <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-emerald-700 -mt-0.5" />
                        <b>控制对策：</b>
                        <RichMathText text={b.controlMeasures} />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-[11.2px] text-slate-500">
                    <b className="text-slate-700">教材/真题示例：</b>
                    <RichMathText text={b.classicExample} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: Epidemiology <-> Medical Statistics Bidirectional Bridge */}
        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#0D7A6F]" />
              <h3 className="text-[15px] font-extrabold text-[#0F233C]">
                流病 ⇄ 统计学双向直通对照表（点击按钮直接跨学科跳转节点）
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-500">
              打通《流行病学》研究设计与《医学统计学》第 5/6/8 章检验方法
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {EPI_STATS_CROSS_LINKS.map((row) => (
              <div
                key={row.id}
                className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center hover:bg-slate-50/70 transition-colors"
              >
                <div className="lg:col-span-4 space-y-1">
                  <div className="text-[12.5px] font-extrabold text-[#0F233C]">
                    <RichMathText text={row.epiScenario} />
                  </div>
                  <div className="text-[11.5px] font-bold text-teal-800">
                    流病指标：<RichMathText text={row.epiMetric} />
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-1">
                  <div className="text-[12px] font-extrabold text-indigo-900">
                    对应统计方法：<RichMathText text={row.statsMethod} />
                  </div>
                  <div className="text-[11.5px] text-slate-600 leading-relaxed">
                    <RichMathText text={row.bridgeExplanation} />
                  </div>
                </div>

                <div className="lg:col-span-4 flex items-center gap-2 flex-wrap lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onJumpToNode('epi', row.epiTarget.view, row.epiTarget.nodeId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 px-2.5 py-1.5 text-[11px] font-extrabold transition-colors"
                  >
                    流行病学：{row.epiTarget.label} <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToNode(
                        row.statsTarget.discipline,
                        row.statsTarget.view,
                        row.statsTarget.nodeId
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-900 px-2.5 py-1.5 text-[11px] font-extrabold transition-colors"
                  >
                    医学统计学：{row.statsTarget.label} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
