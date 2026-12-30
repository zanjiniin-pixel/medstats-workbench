// Mind-Map Floating Right-Side Branches Node for React Flow Canvas
// Renders each knowledge section (Principle, Caliber, Worked Example, Trap, Formulas, Actions)
// as an independent elevated branch card connected by pixel-accurate SVG Bezier curves
// extending from the right midpoint of the selected anchor card.

import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronUp,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import type {
  AuxTopic,
  CrossDisciplineLink,
  Discipline,
  NodeDetail,
  SyllabusLevel,
  TreeNodeSpec,
} from '../data/types';
import { AUX_TOPICS } from '../data/auxTopics';
import { EPI_AUX_TOPICS } from '../epi/epiAuxTopics';
import { UNIFIED_AUX_TOPICS } from '../unified/unifiedTree';
import type { PresetKey } from '../stats/presets';
import type { DrawerTarget } from './DetailDrawer';
import { MathTex, RichMathText } from './MathTex';

const ALL_AUX_TOPICS: Record<string, AuxTopic> = {
  ...AUX_TOPICS,
  ...EPI_AUX_TOPICS,
  ...UNIFIED_AUX_TOPICS,
};

const LEVEL_META: Record<SyllabusLevel, { text: string; cls: string }> = {
  master: { text: '【掌握】', cls: 'bg-rose-100 text-rose-800 border-rose-300' },
  familiar: { text: '【熟悉】', cls: 'bg-blue-100 text-blue-800 border-blue-300' },
  know: { text: '【了解】', cls: 'bg-slate-200 text-slate-700 border-slate-300' },
};

export interface DetailBranchNodeData extends Record<string, unknown> {
  anchorNodeId: string;
  anchorEstimatedHeight: number;
  topOffset: number;
  discipline: Discipline;
  target: DrawerTarget;
  maskMode: boolean;
  onClose: () => void;
  onSelectAux: (topicId: string, parentNode?: TreeNodeSpec) => void;
  onBackToNode: (node: TreeNodeSpec) => void;
  onOpenValidatorPreset: (preset?: PresetKey) => void;
  onOpenEpiValidatorPreset?: (preset?: string) => void;
  onOpenPowerSim: (tab?: 'power' | 'ci_precision') => void;
  onOpenEpiSim?: (tab: 'screening_roc' | 'confounding') => void;
  onCrossLink?: (link: CrossDisciplineLink) => void;
}

interface BranchCurve {
  y: number;
  color: string;
}

const GUTTER_W = 72;

export const DetailBranchGroupNode: React.FC<NodeProps> = ({ data }) => {
  const d = data as unknown as DetailBranchNodeData;
  const {
    anchorNodeId,
    anchorEstimatedHeight,
    topOffset,
    discipline,
    target,
    maskMode,
    onClose,
    onSelectAux,
    onBackToNode,
    onOpenValidatorPreset,
    onOpenEpiValidatorPreset,
    onOpenPowerSim,
    onOpenEpiSim,
    onCrossLink,
  } = d;

  const [exampleCollapsed, setExampleCollapsed] = useState(false);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const [svgState, setSvgState] = useState<{
    height: number;
    originY: number;
    curves: BranchCurve[];
  }>({
    height: 360,
    originY: topOffset + anchorEstimatedHeight / 2,
    curves: [],
  });

  const isNode = target.kind === 'node';
  const parentNode = isNode ? target.node : target.parentNode;
  const level: SyllabusLevel = isNode ? target.node.level : target.topic.level;
  const tag = isNode ? target.node.conditionTag || '核心节点' : target.topic.tag;
  const title = isNode ? target.node.title : target.topic.title;
  const detail: NodeDetail = isNode ? target.node.detail : target.topic.detail;
  const activePreset =
    detail.workedExample?.preset ||
    (isNode ? target.node.convergenceProfile?.preset : undefined);
  const activeEpiPreset =
    detail.workedExample?.epiPreset ||
    (isNode ? target.node.convergenceProfile?.epiPreset : undefined);
  const activeCrossLink = isNode
    ? target.node.crossLink || target.node.convergenceProfile?.crossLink
    : target.topic.crossLink;
  const activeSecondaryCrossLink = isNode
    ? target.node.secondaryCrossLink || target.node.convergenceProfile?.secondaryCrossLink
    : undefined;
  const isUnifiedDualMode =
    discipline === 'unified' || (!!activePreset && !!activeEpiPreset);
  const isEpiItem =
    !isUnifiedDualMode &&
    (discipline === 'epi' ||
      (!isNode && target.topic.discipline === 'epi') ||
      !!activeEpiPreset);

  const attachedBadges =
    parentNode?.auxBadges?.filter(
      (b) =>
        b.topicId !== '__open_power__' &&
        b.topicId !== '__open_ci_sim__' &&
        b.topicId !== '__open_epi_sim_roc__' &&
        b.topicId !== '__open_epi_sim_conf__'
    ) ?? [];
  const hasPowerBadge = parentNode?.auxBadges?.some((b) => b.topicId === '__open_power__');
  const hasCiSimBadge = parentNode?.auxBadges?.some((b) => b.topicId === '__open_ci_sim__');
  const hasEpiRocBadge = parentNode?.auxBadges?.some((b) => b.topicId === '__open_epi_sim_roc__');
  const hasEpiConfBadge = parentNode?.auxBadges?.some(
    (b) => b.topicId === '__open_epi_sim_conf__'
  );

  // Re-measure exact branch card vertical centers for silky pixel-accurate mind-map Bezier curves
  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;

    const measure = () => {
      const anchorEl = document.querySelector(
        `.react-flow__node[data-id="${CSS.escape(anchorNodeId)}"]`
      ) as HTMLElement | null;
      const anchorH = anchorEl?.offsetHeight || anchorEstimatedHeight;
      const originY = topOffset + anchorH / 2;

      const items = Array.from(stack.querySelectorAll<HTMLElement>('[data-branch-color]'));
      const curves: BranchCurve[] = items.map((el) => ({
        y: el.offsetTop + el.offsetHeight / 2,
        color: el.dataset.branchColor || '#0F233C',
      }));
      const maxH = Math.max(stack.offsetHeight, originY + 20, 120);
      setSvgState({ height: maxH, originY, curves });
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(stack);
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }
    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, [anchorNodeId, anchorEstimatedHeight, topOffset, target, exampleCollapsed, maskMode]);

  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className="pointer-events-auto relative flex items-start select-text"
      onClick={stop}
      onMouseDown={stop}
    >
      {/* Left Mind-Map Bezier Connector Gutter */}
      <svg
        width={GUTTER_W}
        height={svgState.height}
        viewBox={`0 0 ${GUTTER_W} ${svgState.height}`}
        className="shrink-0 overflow-visible pointer-events-none"
      >
        {/* Origin pulse dot on anchor card's exact right border */}
        <circle
          cx={2}
          cy={svgState.originY}
          r={5}
          fill="#B91C3A"
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        {svgState.curves.map((c, idx) => {
          const dPath = `M 3,${svgState.originY} C 38,${svgState.originY} 34,${c.y} ${GUTTER_W - 2},${c.y}`;
          return (
            <g key={idx}>
              <path
                d={dPath}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={5.5}
                strokeLinecap="round"
                opacity={0.92}
              />
              <path
                d={dPath}
                fill="none"
                stroke={c.color}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <circle
                cx={GUTTER_W - 2}
                cy={c.y}
                r={3.8}
                fill={c.color}
                stroke="#FFFFFF"
                strokeWidth={1.5}
              />
            </g>
          );
        })}
      </svg>

      {/* Right Stack of Independent Mind-Map Sub-Branch Cards */}
      <div
        ref={stackRef}
        className="w-[430px] flex flex-col gap-3 text-[12.8px] leading-relaxed text-slate-800"
      >
        {/* Branch 0: Header + Attached Aux Topic Switcher */}
        <div
          data-branch-color="#0F233C"
          className="rounded-xl bg-white border-2 border-[#0F233C]/80 shadow-[0_10px_28px_rgba(15,35,60,0.18)] overflow-hidden"
        >
          <div className="px-3.5 py-2.5 bg-[#0F233C] text-white flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${LEVEL_META[level].cls}`}
                >
                  {LEVEL_META[level].text}
                </span>
                <span className="text-[10.5px] font-semibold text-sky-200 leading-snug">
                  <RichMathText text={tag} />
                </span>
              </div>
              <div className="text-[14px] font-extrabold leading-snug">
                <RichMathText text={title} />
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="收起右侧分支"
              title="收起右侧分支 (Esc 或点击画布空白处)"
              className="nodrag shrink-0 inline-flex items-center gap-0.5 rounded-full bg-white/15 hover:bg-white/30 text-white px-2 py-1 text-[10.5px] font-bold transition-colors"
            >
              <X className="w-3.5 h-3.5" /> 收起
            </button>
          </div>

          {parentNode &&
            (attachedBadges.length > 0 ||
              hasPowerBadge ||
              hasCiSimBadge ||
              hasEpiRocBadge ||
              hasEpiConfBadge) && (
              <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBackToNode(parentNode);
                  }}
                  className={`nodrag rounded-full px-2.5 py-0.5 text-[10.8px] font-bold border transition-colors ${
                    isNode
                      ? 'bg-[#0F233C] text-white border-[#0F233C]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  主节点详析
                </button>
                {attachedBadges.map((b) => {
                  const active = !isNode && target.topic.id === b.topicId;
                  const topicLvl = ALL_AUX_TOPICS[b.topicId]?.level;
                  const lvlSuffix = topicLvl ? LEVEL_META[topicLvl].text : '';
                  return (
                    <button
                      key={b.topicId}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAux(b.topicId, parentNode);
                      }}
                      className={`nodrag rounded-full px-2.5 py-0.5 text-[10.8px] font-bold border transition-colors ${
                        active
                          ? 'bg-rose-700 text-white border-rose-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {b.label}
                      {lvlSuffix ? <span className="ml-0.5 opacity-80">{lvlSuffix}</span> : null}
                    </button>
                  );
                })}
                {hasPowerBadge && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPowerSim('power');
                    }}
                    className="nodrag rounded-full px-2.5 py-0.5 text-[10.8px] font-bold border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100"
                  >
                    📈 α/β 双峰模拟
                  </button>
                )}
                {hasCiSimBadge && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPowerSim('ci_precision');
                    }}
                    className="nodrag rounded-full px-2.5 py-0.5 text-[10.8px] font-bold border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100"
                  >
                    📏 CI 精密度模拟
                  </button>
                )}
                {hasEpiRocBadge && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenEpiSim?.('screening_roc');
                    }}
                    className="nodrag rounded-full px-2.5 py-0.5 text-[10.8px] font-bold border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100"
                  >
                    📈 筛检/ROC模拟
                  </button>
                )}
                {hasEpiConfBadge && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenEpiSim?.('confounding');
                    }}
                    className="nodrag rounded-full px-2.5 py-0.5 text-[10.8px] font-bold border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  >
                    ⚖️ 混杂分层沙盘
                  </button>
                )}
              </div>
            )}
        </div>

        {/* Optional Aux Summary Points Branch */}
        {!isNode && target.topic.summaryPoints.length > 0 && (
          <div
            data-branch-color="#0284C7"
            className="rounded-xl bg-white border border-sky-200 border-l-4 border-l-sky-600 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3.5"
          >
            <div className="text-[12px] font-extrabold text-sky-900 mb-1.5">📌 速记核心要点</div>
            <ul className="list-disc pl-4 space-y-1 text-[12.2px] text-slate-800">
              {target.topic.summaryPoints.map((pt, i) => (
                <li key={i}>
                  <RichMathText text={pt} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Branch 1: Principle */}
        <div
          data-branch-color="#0369A1"
          className="rounded-xl bg-white border border-slate-200 border-l-4 border-l-sky-700 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3.5"
        >
          <div className="text-[12px] font-extrabold text-[#0F233C] mb-1 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-sky-700 shrink-0" />
            底层逻辑与核心原理
          </div>
          <p>
            <RichMathText text={detail.principle} />
          </p>
        </div>

        {/* Branch 2: Caliber & SPSS */}
        <div
          data-branch-color="#7C3AED"
          className="rounded-xl bg-white border border-violet-200 border-l-4 border-l-violet-600 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3.5"
        >
          <div className="text-[12px] font-extrabold text-violet-900 mb-1 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-violet-700 shrink-0" />
            考纲定位与本校口径 / SPSS 提示
          </div>
          <p>
            <RichMathText text={detail.caliber} />
          </p>
        </div>

        {/* Branch 3: Worked Example (optional, individually collapsible) */}
        {detail.workedExample && (
          <div
            data-branch-color="#0F766E"
            className="rounded-xl bg-white border border-teal-200 border-l-4 border-l-teal-700 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3.5"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="text-[12px] font-extrabold text-teal-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                经典例题与考场解题步骤
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExampleCollapsed((v) => !v);
                }}
                className="nodrag inline-flex items-center gap-0.5 rounded-full border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 px-2 py-0.5 text-[10.5px] font-bold"
              >
                {exampleCollapsed ? (
                  <>
                    <ChevronDown className="w-3 h-3" /> 展开步骤
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3 h-3" /> 折叠
                  </>
                )}
              </button>
            </div>
            <div className="mb-1.5">
              <span className="inline-block rounded-full bg-teal-700 text-white text-[10px] font-bold px-2 py-0.5 mr-1.5">
                {detail.workedExample.badge}
              </span>
              <span className="font-extrabold text-[#0F233C] text-[12.5px]">
                <RichMathText text={detail.workedExample.title} />
              </span>
            </div>
            {!exampleCollapsed && (
              <>
                <div className="rounded-lg bg-teal-50/50 border border-teal-200/80 p-2 text-[12px] mb-2">
                  <b className="text-teal-900">【题干】</b>
                  <RichMathText text={detail.workedExample.problem} />
                </div>
                <div className="space-y-1.5">
                  {detail.workedExample.steps.map((st, idx) => (
                    <div
                      key={idx}
                      className="rounded-r-lg bg-slate-50 border-l-[3px] border-teal-600 px-2.5 py-1.5 text-[12px]"
                    >
                      <div className="font-extrabold text-teal-900 text-[11.5px] mb-0.5">
                        <RichMathText text={st.head} />
                      </div>
                      <div>
                        <RichMathText text={st.body} />
                      </div>
                    </div>
                  ))}
                </div>
                {(detail.workedExample.preset || detail.workedExample.epiPreset) && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (detail.workedExample!.epiPreset) {
                        onOpenEpiValidatorPreset?.(detail.workedExample!.epiPreset);
                      } else {
                        onOpenValidatorPreset(detail.workedExample!.preset);
                      }
                    }}
                    className="nodrag mt-2.5 w-full rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 hover:brightness-105 text-white text-[11.5px] font-extrabold py-1.5 px-3 flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    {detail.workedExample.epiPreset
                      ? '将本例题一键代入流病计算器'
                      : '将本例题一键代入验证器（看曲线 & SPSS 表）'}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Branch 4: Trap */}
        <div
          data-branch-color="#BE123C"
          className="rounded-xl bg-rose-50/95 border border-rose-200 border-l-4 border-l-rose-700 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3.5"
        >
          <div className="text-[12px] font-extrabold text-rose-800 mb-1 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-700 shrink-0" />
            考场高频排雷红线
          </div>
          <p className="text-rose-950">
            <RichMathText text={detail.trap} />
          </p>
        </div>

        {/* Branch 5: Formulas Summary (optional) */}
        {detail.formulas && detail.formulas.length > 0 && (
          <div
            data-branch-color="#4338CA"
            className="rounded-xl bg-white border border-indigo-200 border-l-4 border-l-indigo-600 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3.5 space-y-2"
          >
            <div className="text-[12px] font-extrabold text-indigo-900">
              📐 本知识点公式汇总
            </div>
            {detail.formulas.map((fm, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-indigo-50/40 border border-indigo-200/70 p-2 drawer-katex"
              >
                <div className="text-[11.2px] font-extrabold text-indigo-900 mb-1">
                  <RichMathText text={fm.label} />
                </div>
                <div className="rounded-md bg-white border border-indigo-100 px-2 py-1">
                  <MathTex tex={fm.tex} display fitToWidth masked={maskMode} />
                </div>
                {fm.note && (
                  <div className="mt-1 text-[11px] text-slate-600">
                    <RichMathText text={fm.note} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Branch 6: Actions — Cross-Discipline Links, Simulators & Calculators */}
        <div
          data-branch-color="#0D7A6F"
          className="rounded-xl bg-white border border-slate-200 border-l-4 border-l-teal-700 shadow-[0_8px_22px_rgba(15,35,60,0.13)] p-3 space-y-2"
        >
          {(activeCrossLink || activeSecondaryCrossLink) && onCrossLink && (
            <div className="flex flex-col gap-1.5">
              {activeCrossLink && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCrossLink(activeCrossLink);
                  }}
                  className="nodrag w-full rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-[11.5px] py-1.5 px-3 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  直达原学科节点：{activeCrossLink.label}
                </button>
              )}
              {activeSecondaryCrossLink && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCrossLink(activeSecondaryCrossLink);
                  }}
                  className="nodrag w-full rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-extrabold text-[11.5px] py-1.5 px-3 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  直达原学科节点：{activeSecondaryCrossLink.label}
                </button>
              )}
            </div>
          )}

          {!isNode && target.topic.id === 'aux_errors_power' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPowerSim('power');
              }}
              className="nodrag w-full rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-[11.5px] py-1.5 px-3"
            >
              📈 打开 α / β / 检验效能双峰模拟器
            </button>
          )}
          {!isNode &&
            (target.topic.id === 'aux_ref_vs_ci' || target.topic.id === 'aux_ci_notes') && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenPowerSim('ci_precision');
                }}
                className="nodrag w-full rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-[11.5px] py-1.5 px-3"
              >
                📏 打开 CI 精密度 &amp; 参考值范围模拟器
              </button>
            )}
          {!isNode && target.topic.id === 'epi_aux_cutoff_roc' && onOpenEpiSim && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenEpiSim('screening_roc');
              }}
              className="nodrag w-full rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-[11.5px] py-1.5 px-3"
            >
              📈 打开筛检双峰 / ROC / PPV 模拟器
            </button>
          )}
          {!isNode && target.topic.id === 'epi_aux_three_biases' && onOpenEpiSim && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenEpiSim('confounding');
              }}
              className="nodrag w-full rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 font-extrabold text-[11.5px] py-1.5 px-3"
            >
              ⚖️ 打开混杂偏倚分层沙盘（辛普森悖论）
            </button>
          )}

          <div className="flex items-center gap-2">
            {isUnifiedDualMode ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenValidatorPreset(activePreset);
                  }}
                  className="nodrag flex-1 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-[11.5px] font-extrabold py-1.5 px-2.5 flex items-center justify-center gap-1"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  统计验证器
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenEpiValidatorPreset?.(activeEpiPreset);
                  }}
                  className="nodrag flex-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-[11.5px] font-extrabold py-1.5 px-2.5 flex items-center justify-center gap-1"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  流病计算器
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isEpiItem) onOpenEpiValidatorPreset?.(activeEpiPreset);
                  else onOpenValidatorPreset(activePreset);
                }}
                className="nodrag flex-1 rounded-lg bg-[#0F233C] hover:bg-slate-800 text-white text-[11.5px] font-extrabold py-1.5 px-3 flex items-center justify-center gap-1.5"
              >
                <Calculator className="w-3.5 h-3.5" />
                {isEpiItem ? '打开流病六模式计算器演练' : '打开六模式验证器演练'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
