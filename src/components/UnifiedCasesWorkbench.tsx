// Tab 3 View 3 (流统统一): 6 大完整医学研究“流病定设计 → 统计算数据 → 排偏倚下结论”一条龙实战案例

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
} from 'lucide-react';
import type { AnyWorkbenchView, Discipline } from '../data/types';
import type { EpiPresetKey } from '../epi/epiPresets';
import type { PresetKey } from '../stats/presets';
import { UNIFIED_CASE_STUDIES, type UnifiedCaseStep } from '../unified/unifiedData';
import { MathTex, RichMathText } from './MathTex';

interface UnifiedCasesWorkbenchProps {
  maskMode: boolean;
  onJumpToNode: (discipline: Discipline, view: AnyWorkbenchView, nodeId: string) => void;
  onOpenStatsPreset: (preset?: PresetKey) => void;
  onOpenEpiPreset: (preset?: EpiPresetKey) => void;
}

const PHASE_STYLE: Record<
  UnifiedCaseStep['phase'],
  { border: string; badge: string; title: string; bg: string }
> = {
  epi_design: {
    border: 'border-teal-300',
    badge: 'bg-teal-700 text-white',
    title: 'text-teal-950',
    bg: 'bg-teal-50/50',
  },
  epi_metric: {
    border: 'border-emerald-300',
    badge: 'bg-emerald-700 text-white',
    title: 'text-emerald-950',
    bg: 'bg-emerald-50/50',
  },
  stats_test: {
    border: 'border-indigo-300',
    badge: 'bg-indigo-700 text-white',
    title: 'text-indigo-950',
    bg: 'bg-indigo-50/50',
  },
  dual_conclusion: {
    border: 'border-rose-300',
    badge: 'bg-[#0F233C] text-white',
    title: 'text-[#0F233C]',
    bg: 'bg-rose-50/40',
  },
};

export const UnifiedCasesWorkbench: React.FC<UnifiedCasesWorkbenchProps> = ({
  maskMode,
  onJumpToNode,
  onOpenStatsPreset,
  onOpenEpiPreset,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = UNIFIED_CASE_STUDIES[activeIdx] ?? UNIFIED_CASE_STUDIES[0];

  return (
    <div className="w-full h-full overflow-y-auto bg-[#F4F7FA] px-3 sm:px-6 py-5">
      <div className="max-w-5xl mx-auto space-y-5 pb-10">
        {/* Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0F233C] via-[#1D3557] to-[#272D6B] text-white p-5 shadow-md space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold">
                <BookOpenCheck className="w-3.5 h-3.5 text-amber-300" />
                教材 / PPT / 模拟试题原题解剖 · 6 大场景全链路贯通
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                一条龙实战案例：看懂完整医学研究如何无缝串联流病与统计
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setActiveIdx(
                    (i) => (i - 1 + UNIFIED_CASE_STUDIES.length) % UNIFIED_CASE_STUDIES.length
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-2.5 py-1.5 text-xs font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> 上一例
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((i) => (i + 1) % UNIFIED_CASE_STUDIES.length)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0F233C] px-3 py-1.5 text-xs font-extrabold"
              >
                下一例 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-slate-200">
            <span className="rounded-md bg-teal-500/25 border border-teal-300/40 px-2 py-0.5">
              1. 流病定设计
            </span>
            <span>→</span>
            <span className="rounded-md bg-emerald-500/25 border border-emerald-300/40 px-2 py-0.5">
              2. 流病算效应
            </span>
            <span>→</span>
            <span className="rounded-md bg-indigo-500/30 border border-indigo-300/40 px-2 py-0.5">
              3. 统计选检验 &amp; 95%CI
            </span>
            <span>→</span>
            <span className="rounded-md bg-rose-500/30 border border-rose-300/40 px-2 py-0.5">
              4. 排偏倚下双意义结论
            </span>
          </div>
        </div>

        {/* 6 Case Selector Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {UNIFIED_CASE_STUDIES.map((cs, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={cs.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`text-left rounded-xl border px-3 py-2.5 transition-all ${
                  active
                    ? 'bg-[#0F233C] text-white border-[#0F233C] shadow-md'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div
                  className={`text-[10.5px] font-extrabold mb-0.5 ${
                    active ? 'text-amber-300' : 'text-indigo-700'
                  }`}
                >
                  {cs.badge}
                </div>
                <div className="text-[12.5px] font-extrabold leading-snug line-clamp-2">
                  {cs.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Case Detail Card */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-full bg-[#0F233C] text-white px-2.5 py-0.5 text-[11px] font-extrabold">
                  {current.badge}
                </span>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 px-2.5 py-0.5 text-[11px] font-bold">
                  出处：{current.sourceTag}
                </span>
              </div>
              <span className="text-[11px] font-bold text-slate-500 font-mono-num">
                案例 {activeIdx + 1} / {UNIFIED_CASE_STUDIES.length}
              </span>
            </div>

            <h3 className="text-[17px] font-extrabold text-[#0F233C] leading-snug">
              {current.title}
            </h3>

            <div className="rounded-xl bg-white border border-slate-200 p-3 text-[12.8px] leading-relaxed text-slate-800">
              <span className="inline-flex items-center gap-1 font-extrabold text-[#0F233C] mr-1.5">
                <ClipboardCheck className="w-3.5 h-3.5 text-teal-700" />
                【研究背景与数据】
              </span>
              <RichMathText text={current.clinicalBackground} />
            </div>
          </div>

          {/* 4-Step Sequential Pipeline */}
          <div className="p-5 space-y-3.5">
            {current.steps.map((st, idx) => {
              const style = PHASE_STYLE[st.phase];
              return (
                <div
                  key={idx}
                  className={`rounded-xl border ${style.border} ${style.bg} p-4 space-y-2`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${style.badge}`}
                    >
                      {st.phaseTag}
                    </span>
                    <h4 className={`text-[14px] font-extrabold ${style.title}`}>
                      <RichMathText text={st.title} />
                    </h4>
                  </div>
                  <p className="text-[12.8px] leading-relaxed text-slate-800">
                    <RichMathText text={st.content} />
                  </p>
                  {st.formulaTex && (
                    <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 overflow-x-auto">
                      <MathTex tex={st.formulaTex} display masked={maskMode} />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Exam Takeaway Highlight */}
            <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-[12.8px] text-amber-950 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <b className="text-amber-900">考场一语道破：</b>
                <RichMathText text={current.examTakeaway} />
              </div>
            </div>

            {/* Action Strip: Dual Calculators + Dual Tree Jumps */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {current.epiPreset && (
                  <button
                    type="button"
                    onClick={() => onOpenEpiPreset(current.epiPreset)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-3.5 py-2 text-xs font-extrabold shadow-xs transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    代入流病计算器复算
                  </button>
                )}
                {current.statsPreset && (
                  <button
                    type="button"
                    onClick={() => onOpenStatsPreset(current.statsPreset)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white px-3.5 py-2 text-xs font-extrabold shadow-xs transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    代入统计验证器复算
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    onJumpToNode('epi', current.jumpEpi.view, current.jumpEpi.nodeId)
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 px-3 py-1.5 text-xs font-extrabold transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {current.jumpEpi.label}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onJumpToNode('stats', current.jumpStats.view, current.jumpStats.nodeId)
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-3 py-1.5 text-xs font-extrabold transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {current.jumpStats.label}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
