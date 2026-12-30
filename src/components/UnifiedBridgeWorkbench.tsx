// Tab 3 View 2 (流统统一): 双误差本质对照 · 6 大跨学科桥梁 · 8 组流统双向直通表

import React from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  Compass,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { AnyWorkbenchView, Discipline, SyllabusLevel, UnifiedView } from '../data/types';
import { EPI_STATS_CROSS_LINKS } from '../epi/epiBiasData';
import type { EpiPresetKey } from '../epi/epiPresets';
import type { PresetKey } from '../stats/presets';
import { BRIDGE_CONCEPT_CARDS, DUAL_ERROR_COMPARISON } from '../unified/unifiedData';
import { MathTex, RichMathText } from './MathTex';

interface UnifiedBridgeWorkbenchProps {
  maskMode: boolean;
  onJumpToNode: (discipline: Discipline, view: AnyWorkbenchView, nodeId: string) => void;
  onSwitchUnifiedView: (v: UnifiedView) => void;
  onOpenStatsValidator: (preset?: PresetKey) => void;
  onOpenEpiValidator: (preset?: EpiPresetKey) => void;
}

const LEVEL_PILL: Record<SyllabusLevel, { text: string; cls: string }> = {
  master: { text: '2022大纲·掌握', cls: 'bg-rose-50 text-rose-700 border-rose-300' },
  familiar: { text: '2022大纲·熟悉', cls: 'bg-blue-50 text-blue-700 border-blue-300' },
  know: { text: '2022大纲·了解', cls: 'bg-slate-100 text-slate-600 border-slate-300' },
};

export const UnifiedBridgeWorkbench: React.FC<UnifiedBridgeWorkbenchProps> = ({
  maskMode,
  onJumpToNode,
  onSwitchUnifiedView,
  onOpenStatsValidator,
  onOpenEpiValidator,
}) => {
  return (
    <div className="w-full h-full overflow-y-auto bg-[#F4F7FA] px-3 sm:px-6 py-5">
      <div className="max-w-6xl mx-auto space-y-6 pb-10">
        {/* Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0F233C] via-[#272D6B] to-[#0D5D63] text-white p-5 shadow-md">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold">
                <Scale className="w-3.5 h-3.5 text-amber-300" />
                流统统一 · 底层方法论打通（随机误差 × 系统偏倚）
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                双误差铁律 &amp; 医学统计学 ⇄ 流行病学六大概念桥梁
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                流行病学决定<b>“研究方向准不准（控制选择/信息/混杂系统偏倚）”</b>，医学统计学决定<b>“抽样波动大不大（用标准误、95%CI 与 P 值控制随机误差）”</b>。两道关卡必须同时通过，研究结论才算真正过硬！
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onSwitchUnifiedView('uni_tree')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F233C] px-3.5 py-2 text-xs font-extrabold shadow-sm transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                回全链路融合树
              </button>
              <button
                type="button"
                onClick={() => onSwitchUnifiedView('uni_cases')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white px-3.5 py-2 text-xs font-extrabold transition-colors"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                看 6 大一条龙实战案例
              </button>
            </div>
          </div>
        </div>

        {/* Section 1: Random Error vs Systematic Bias 6-Dimension Matrix */}
        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-700" />
              <h3 className="text-[15px] font-extrabold text-[#0F233C]">
                一、随机误差（统计学）vs 系统误差 / 偏倚（流行病学）六维对照
              </h3>
            </div>
            <span className="rounded-full bg-rose-50 border border-rose-200 text-rose-800 px-2.5 py-0.5 text-[11px] font-extrabold">
              铁律：增大样本量 n 绝不能消除偏倚！
            </span>
          </div>

          {/* Desktop / Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-slate-100/90 text-[#0F233C] border-b border-slate-200">
                  <th className="py-2.5 px-4 font-extrabold w-44">比较维度</th>
                  <th className="py-2.5 px-4 font-extrabold text-indigo-900 bg-indigo-50/60">
                    随机误差（抽样误差）· 医学统计学主控
                  </th>
                  <th className="py-2.5 px-4 font-extrabold text-teal-900 bg-teal-50/60">
                    系统误差（偏倚）· 流行病学主控
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {DUAL_ERROR_COMPARISON.map((row) => (
                  <tr key={row.dimension} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-extrabold text-[#0F233C] bg-slate-50/60">
                      {row.dimension}
                    </td>
                    <td className="py-3 px-4 text-slate-800 leading-relaxed">
                      <RichMathText text={row.randomError} />
                    </td>
                    <td className="py-3 px-4 text-slate-800 leading-relaxed">
                      <RichMathText text={row.systematicBias} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone Stacked Cards (zero horizontal overflow on 390px) */}
          <div className="md:hidden divide-y divide-slate-200">
            {DUAL_ERROR_COMPARISON.map((row) => (
              <div key={row.dimension} className="p-3.5 space-y-2 text-[12px]">
                <div className="font-extrabold text-[#0F233C]">{row.dimension}</div>
                <div className="rounded-lg bg-indigo-50/70 border border-indigo-200/80 px-2.5 py-2 text-slate-800">
                  <span className="font-extrabold text-indigo-900">随机误差（统计）：</span>
                  <RichMathText text={row.randomError} />
                </div>
                <div className="rounded-lg bg-teal-50/70 border border-teal-200/80 px-2.5 py-2 text-slate-800">
                  <span className="font-extrabold text-teal-900">系统偏倚（流病）：</span>
                  <RichMathText text={row.systematicBias} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: 6 Deep Cross-Discipline Bridge Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-700" />
              <h3 className="text-[15px] font-extrabold text-[#0F233C]">
                二、打通两门课的 6 座高频核心桥梁
              </h3>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenStatsValidator()}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-2.5 py-1 text-[11px] font-extrabold"
              >
                <Calculator className="w-3.5 h-3.5" /> 打开统计验证器
              </button>
              <button
                type="button"
                onClick={() => onOpenEpiValidator()}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 px-2.5 py-1 text-[11px] font-extrabold"
              >
                <Calculator className="w-3.5 h-3.5" /> 打开流病计算器
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {BRIDGE_CONCEPT_CARDS.map((card) => {
              const lvl = LEVEL_PILL[card.level];
              return (
                <article
                  key={card.id}
                  className="rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="rounded-md bg-[#0F233C] text-white px-2 py-0.5 text-[10.5px] font-extrabold">
                        {card.badge}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-extrabold ${lvl.cls}`}
                      >
                        {lvl.text}
                      </span>
                    </div>

                    <h4 className="text-[14.5px] font-extrabold text-[#0F233C] leading-snug">
                      <RichMathText text={card.title} />
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] leading-relaxed">
                      <div className="rounded-lg bg-indigo-50/75 border border-indigo-200/80 p-2.5 text-slate-800">
                        <div className="text-[11px] font-extrabold text-indigo-900 mb-0.5">
                          📐 医学统计学视角
                        </div>
                        <RichMathText text={card.statsSide} />
                      </div>
                      <div className="rounded-lg bg-teal-50/75 border border-teal-200/80 p-2.5 text-slate-800">
                        <div className="text-[11px] font-extrabold text-teal-900 mb-0.5">
                          🔬 流行病学视角
                        </div>
                        <RichMathText text={card.epiSide} />
                      </div>
                    </div>

                    {card.formulaTex && (
                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 overflow-x-auto">
                        <MathTex tex={card.formulaTex} display masked={maskMode} />
                      </div>
                    )}

                    <div className="rounded-lg bg-amber-50/90 border border-amber-200 px-3 py-2 text-[12px] leading-relaxed text-amber-950">
                      <b>💡 统一合龙：</b>
                      <RichMathText text={card.unifiedTakeaway} />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2 flex-wrap">
                    {card.jumpStats && (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToNode('stats', card.jumpStats!.view, card.jumpStats!.nodeId)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-900 px-2.5 py-1 text-[11px] font-extrabold transition-colors"
                      >
                        {card.jumpStats.label} <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    {card.jumpEpi && (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToNode('epi', card.jumpEpi!.view, card.jumpEpi!.nodeId)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 px-2.5 py-1 text-[11px] font-extrabold transition-colors"
                      >
                        {card.jumpEpi.label} <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 3: Migrated 8-Row Bidirectional Cross-Link Matrix */}
        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#0D7A6F]" />
              <h3 className="text-[15px] font-extrabold text-[#0F233C]">
                三、流行病学 ⇄ 医学统计学 8 大场景双向直通表（点击直达原学科节点）
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-500">
              从流行病学设计一键直达医学统计学对应检验方法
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
