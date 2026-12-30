import React, { useEffect, useMemo, useRef } from 'react';
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Handle,
  MiniMap,
  PanOnScrollMode,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type EdgeProps,
  type NodeProps,
} from '@xyflow/react';
import {
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Monitor,
  Lightbulb,
  Compass,
  Activity,
  Calculator,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import type {
  AnyWorkbenchView,
  AuxBadge,
  AuxTopic,
  CrossDisciplineLink,
  SyllabusLevel,
} from '../data/types';
import { AUX_TOPICS } from '../data/auxTopics';
import { EPI_AUX_TOPICS } from '../epi/epiAuxTopics';
import { UNIFIED_AUX_TOPICS } from '../unified/unifiedTree';
import type { DagNodeData } from '../layout/dagreLayout';
import type { PresetKey } from '../stats/presets';
import {
  DetailBranchGroupNode,
  type DetailBranchNodeData,
} from './DetailBranchNode';
import { MathTex, MaskChip, RichMathText } from './MathTex';

export const DETAIL_BRANCH_NODE_ID = '__detail_branch_group__';

const ALL_AUX_TOPICS: Record<string, AuxTopic> = {
  ...AUX_TOPICS,
  ...EPI_AUX_TOPICS,
  ...UNIFIED_AUX_TOPICS,
};

export type CanvasScrollMode = 'pan' | 'zoom';

export interface CanvasCallbacks {
  onNodeClick: (nodeId: string) => void;
  onPaneClick: () => void;
  onToggleExpand: (nodeId: string) => void;
  onOpenAux: (topicId: string, sourceNodeId?: string) => void;
  onOpenDetail: (nodeId: string) => void;
  onOpenValidatorPreset: (preset?: PresetKey) => void;
  onOpenEpiValidatorPreset?: (preset?: string) => void;
  onOpenPowerSim: (tab?: 'power' | 'ci_precision') => void;
  onOpenEpiSim?: (tab: 'screening_roc' | 'confounding') => void;
  onSwitchView: (view: AnyWorkbenchView) => void;
  onCrossLink?: (link: CrossDisciplineLink) => void;
  maskMode: boolean;
  quizMode: boolean;
  activeBranchAnchorId?: string | null;
}

const CanvasCallbacksContext = React.createContext<CanvasCallbacks | null>(null);

const LEVEL_STYLES: Record<SyllabusLevel, { label: string; cls: string }> = {
  master: {
    label: '掌握',
    cls: 'bg-rose-50 text-rose-700 border-rose-300',
  },
  familiar: {
    label: '熟悉',
    cls: 'bg-blue-50 text-blue-700 border-blue-300',
  },
  know: {
    label: '了解',
    cls: 'bg-slate-100 text-slate-600 border-slate-300',
  },
};

const THEME_ACCENT: Record<
  string,
  { border: string; rail: string; title: string; condBg: string; expandBg: string }
> = {
  navy: {
    border: 'border-slate-300',
    rail: 'bg-[#0F233C]',
    title: 'text-[#0F233C]',
    condBg: 'bg-slate-100 text-[#0F233C]',
    expandBg: 'border-[#0F233C]/30 text-[#0F233C] hover:bg-slate-100',
  },
  quant: {
    border: 'border-indigo-200',
    rail: 'bg-[#2B4EC7]',
    title: 'text-[#1E3A8A]',
    condBg: 'bg-indigo-50 text-indigo-800',
    expandBg: 'border-indigo-300 text-indigo-800 hover:bg-indigo-50',
  },
  qual: {
    border: 'border-orange-200',
    rail: 'bg-[#C44914]',
    title: 'text-[#9A3412]',
    condBg: 'bg-orange-50 text-orange-800',
    expandBg: 'border-orange-300 text-orange-800 hover:bg-orange-50',
  },
  est: {
    border: 'border-teal-200',
    rail: 'bg-[#0D7A6F]',
    title: 'text-[#115E59]',
    condBg: 'bg-teal-50 text-teal-800',
    expandBg: 'border-teal-300 text-teal-800 hover:bg-teal-50',
  },
  warn: {
    border: 'border-amber-300',
    rail: 'bg-amber-600',
    title: 'text-amber-900',
    condBg: 'bg-amber-50 text-amber-800',
    expandBg: 'border-amber-300 text-amber-900 hover:bg-amber-50',
  },
  converge: {
    border: 'border-slate-300',
    rail: 'bg-[#0F233C]',
    title: 'text-[#0F233C]',
    condBg: 'bg-slate-100 text-slate-800',
    expandBg: 'border-slate-300 text-slate-800 hover:bg-slate-100',
  },
};

function renderBadgeIcon(kind: AuxBadge['kind']) {
  switch (kind) {
    case 'trap':
      return <AlertTriangle className="w-3 h-3 shrink-0" />;
    case 'spss':
      return <Monitor className="w-3 h-3 shrink-0" />;
    case 'principle':
      return <Lightbulb className="w-3 h-3 shrink-0" />;
    case 'design':
      return <Compass className="w-3 h-3 shrink-0" />;
    case 'power':
      return <Activity className="w-3 h-3 shrink-0" />;
  }
}

const BADGE_LEVEL_PILL: Record<SyllabusLevel, { text: string; cls: string }> = {
  master: { text: '掌握', cls: 'bg-rose-600/12 text-rose-700 border-rose-300/80' },
  familiar: { text: '熟悉', cls: 'bg-blue-600/12 text-blue-700 border-blue-300/80' },
  know: { text: '了解', cls: 'bg-slate-600/10 text-slate-600 border-slate-300/80' },
};

function renderAuxBadgeLevelPill(topicId: string) {
  const topic = ALL_AUX_TOPICS[topicId];
  if (!topic) return null;
  const meta = BADGE_LEVEL_PILL[topic.level];
  return (
    <span
      className={`rounded border px-1 py-0 text-[9px] font-extrabold leading-tight ${meta.cls}`}
    >
      {meta.text}
    </span>
  );
}
const BADGE_STYLE: Record<AuxBadge['kind'], string> = {
  trap: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
  spss: 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100',
  principle: 'bg-violet-50 text-violet-800 border-violet-200 hover:bg-violet-100',
  design: 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100',
  power: 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100',
};

const DecisionNodeComponent: React.FC<NodeProps> = ({ data }) => {
  const cb = React.useContext(CanvasCallbacksContext);
  const d = data as unknown as DagNodeData;
  const { spec } = d;
  const theme = THEME_ACCENT[spec.theme] || THEME_ACCENT.navy;
  const lvl = LEVEL_STYLES[spec.level];

  const isDashedKnow = spec.level === 'know';
  const hasBranchOpen = !!cb?.activeBranchAnchorId;
  const isBranchAnchor = cb?.activeBranchAnchorId === spec.id;
  const dimClass = isBranchAnchor
    ? 'opacity-100'
    : d.isDimmedByPath
      ? 'opacity-20 grayscale-[70%]'
      : d.isDimmedBySyllabus
        ? 'opacity-20 grayscale-[80%] hover:opacity-85 hover:grayscale-0'
        : hasBranchOpen
          ? 'opacity-45 hover:opacity-95'
          : 'opacity-100';

  const ringClass =
    d.quizState === 'wrong-flash'
      ? 'ring-2 ring-rose-600 animate-wrong-shake'
      : d.quizState === 'solved'
        ? 'ring-2 ring-emerald-600 shadow-md'
        : d.quizState === 'target-next'
          ? 'ring-2 ring-sky-400/80 shadow-md'
          : isBranchAnchor
            ? 'ring-2 ring-[#B91C3A] shadow-xl'
            : d.isSelectedLeaf
              ? 'ring-2 ring-[#B91C3A] shadow-lg'
              : d.isInHighlightPath
                ? 'ring-2 ring-[#B91C3A]/75 shadow-md'
                : d.isSearchHit
                  ? 'ring-2 ring-amber-500 animate-search-hit'
                  : 'shadow-sm hover:shadow-md';

  const isGateOrEntry = spec.role === 'entry' || spec.role === 'gate';

  return (
    <div
      className={`pointer-events-auto relative rounded-xl bg-white border ${theme.border} ${
        isDashedKnow ? 'border-dashed' : ''
      } ${ringClass} ${dimClass} transition-all duration-150 overflow-hidden select-none`}
    >
      {/* Top or Left Role Rail */}
      {isGateOrEntry ? (
        <div className={`h-1.5 w-full ${theme.rail}`} />
      ) : (
        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${theme.rail}`} />
      )}

      {spec.role !== 'entry' && (
        <Handle type="target" position={Position.Top} className="!bg-slate-400" />
      )}

      <div className={`${isGateOrEntry ? 'px-3.5 py-2.5' : 'pl-4 pr-3 py-2.5'}`}>
        {/* Header row: condition tag + syllabus badge */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 min-w-0">
            {d.quizState === 'solved' && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            )}
            {spec.conditionTag && (
              <span
                className={`rounded px-1.5 py-0.5 text-[10.5px] font-bold leading-snug ${theme.condBg}`}
              >
                <RichMathText text={spec.conditionTag} />
              </span>
            )}
          </div>
          <span
            className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${lvl.cls}`}
          >
            {lvl.label}
          </span>
        </div>

        {/* Title & concise subtitle */}
        <div className={`text-[13.5px] font-extrabold leading-snug ${theme.title}`}>
          <RichMathText text={spec.title} />
        </div>
        {spec.subtitle && (
          <div className="mt-1 text-[11.2px] leading-snug text-slate-600">
            <RichMathText text={spec.subtitle} />
          </div>
        )}

        {/* Concise KaTeX formula well (auto-scaled, zero scrollbars) */}
        {spec.formulaTex && !cb?.quizMode && (
          <div className="mt-2 rounded-lg border border-slate-200/90 bg-slate-50/90 px-2 py-1.5 dag-katex text-slate-900">
            <MathTex tex={spec.formulaTex} display fitToWidth masked={cb?.maskMode} />
          </div>
        )}

        {/* Optional key-condition mask chips in formula-mask mode */}
        {cb?.maskMode && !cb?.quizMode && spec.maskKeys && spec.maskKeys.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {spec.maskKeys.map((k) => (
              <MaskChip key={k} text={k} masked={true} />
            ))}
          </div>
        )}

        {/* Optional lightweight callout (e.g., ANOVA >= 3 groups or cross-pillar switch) */}
        {spec.callout && !cb?.quizMode && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (spec.callout!.topicId === '__switch_ci__') cb?.onSwitchView('ci');
              else if (spec.callout!.topicId === '__switch_ht__') cb?.onSwitchView('hypothesis');
              else if (spec.callout!.topicId === '__switch_epi_freq__')
                cb?.onSwitchView('epi_freq');
              else if (spec.callout!.topicId === '__switch_epi_screen__')
                cb?.onSwitchView('epi_screen');
              else cb?.onOpenAux(spec.callout!.topicId, spec.id);
            }}
            className="mt-2 w-full text-left rounded-md border border-amber-300/80 bg-amber-50/90 px-2 py-1 text-[10.5px] font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
          >
            ↳ <RichMathText text={spec.callout.text} />
          </button>
        )}

        {/* Action Footer: Expand toggle + Decoupled Aux Badges + Detail icon */}
        <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            {d.hasChildren && !cb?.quizMode && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cb?.onToggleExpand(spec.id);
                }}
                className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10.5px] font-bold transition-colors ${theme.expandBg}`}
              >
                {d.isExpanded ? (
                  <>
                    <ChevronUp className="w-3 h-3" /> 收起
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" /> 展开 ({spec.childrenIds?.length})
                  </>
                )}
              </button>
            )}

            {!cb?.quizMode &&
              spec.auxBadges?.map((b) => (
                <button
                  key={b.topicId + b.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (b.topicId === '__open_power__') cb?.onOpenPowerSim('power');
                    else if (b.topicId === '__open_ci_sim__') cb?.onOpenPowerSim('ci_precision');
                    else if (b.topicId === '__open_epi_sim_roc__')
                      cb?.onOpenEpiSim?.('screening_roc');
                    else if (b.topicId === '__open_epi_sim_conf__')
                      cb?.onOpenEpiSim?.('confounding');
                    else cb?.onOpenAux(b.topicId, spec.id);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold transition-colors ${BADGE_STYLE[b.kind]}`}
                >
                  {renderBadgeIcon(b.kind)}
                  <span>{b.label.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '')}</span>
                  {renderAuxBadgeLevelPill(b.topicId)}
                </button>
              ))}
          </div>

          {!cb?.quizMode && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                cb?.onOpenDetail(spec.id);
              }}
              title="在卡片右侧展开思维导图详析分支"
              className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-sky-700 hover:text-sky-900 ml-auto"
            >
              <BookOpen className="w-3 h-3" /> 详析
            </button>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-slate-400" />
    </div>
  );
};

const ConvergeNodeComponent: React.FC<NodeProps> = ({ data }) => {
  const cb = React.useContext(CanvasCallbacksContext);
  const d = data as unknown as DagNodeData;
  const { spec, convergenceProfile: prof } = d;

  const isActive = d.isInHighlightPath;
  const hasBranchOpen = !!cb?.activeBranchAnchorId;
  const isBranchAnchor = cb?.activeBranchAnchorId === spec.id;
  const ringClass = isBranchAnchor
    ? 'ring-2 ring-[#B91C3A] shadow-xl'
    : isActive
      ? 'ring-2 ring-[#B91C3A] shadow-lg'
      : d.isSearchHit
        ? 'ring-2 ring-amber-500 animate-search-hit'
        : 'shadow-md';

  const isStatNode = spec.convergeSlot === 0 || spec.id === 'ht_stat' || spec.id === 'ci_calc';
  const isPvalNode =
    spec.convergeSlot === 1 || spec.id === 'ht_pvalue' || spec.id === 'ci_interpret';
  const isConclNode =
    spec.convergeSlot === 2 || spec.id === 'ht_conclusion' || spec.id === 'ci_notes';
  const isBottomTerminal =
    spec.convergeSlot === 2 || spec.id === 'ht_conclusion' || spec.id === 'ci_interpret';
  const lvl = LEVEL_STYLES[spec.level];

  const dimClass = isBranchAnchor
    ? 'opacity-100'
    : d.isDimmedBySyllabus
      ? 'opacity-25 grayscale-[75%] hover:opacity-90 hover:grayscale-0'
      : hasBranchOpen
        ? 'opacity-45 hover:opacity-95'
        : 'opacity-100';

  return (
    <div
      className={`pointer-events-auto relative rounded-xl bg-white border border-slate-300 ${ringClass} ${dimClass} overflow-hidden select-none transition-all duration-150`}
    >
      <Handle type="target" position={Position.Top} className="!bg-[#0F233C]" />

      {/* Authoritative Dark Navy Telemetry Header */}
      <div
        className={`px-3.5 py-2 flex items-center justify-between gap-2 ${
          isActive ? 'bg-[#9F1239] text-white' : 'bg-[#0F233C] text-white'
        }`}
      >
        <div className="min-w-0">
          <div className="text-[10px] font-semibold opacity-85 leading-snug">
            {spec.conditionTag ? <RichMathText text={spec.conditionTag} /> : null}
          </div>
          <div className="text-[13.5px] font-extrabold leading-snug">
            <RichMathText text={spec.title} />
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`rounded border px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${lvl.cls}`}
          >
            {lvl.label}
          </span>
          {prof && (
            <span className="rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-bold">
              {prof.familyLabel}
            </span>
          )}
        </div>
      </div>

      <div className="px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-700">
        {isStatNode && prof && (
          <>
            <div className="text-[11px] font-bold text-slate-600 mb-1 leading-snug">
              当前路径：<RichMathText text={prof.pathName} />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dag-katex text-slate-900">
              <MathTex tex={prof.statTex} display fitToWidth masked={cb?.maskMode} />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-[#2B4EC7]">
                {prof.slot0Tag ? `${prof.slot0Tag}：` : '自由度 / 判据：'}
                <RichMathText text={prof.dfLabel} />
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {prof.crossLink && !cb?.quizMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cb?.onCrossLink?.(prof.crossLink!);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-indigo-50 border border-indigo-300 text-indigo-800 px-2 py-0.5 text-[10.5px] font-bold hover:bg-indigo-100 transition-colors"
                  >
                    ⇄ {prof.crossLink.label}
                  </button>
                )}
                {prof.secondaryCrossLink && !cb?.quizMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cb?.onCrossLink?.(prof.secondaryCrossLink!);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-teal-50 border border-teal-300 text-teal-800 px-2 py-0.5 text-[10.5px] font-bold hover:bg-teal-100 transition-colors"
                  >
                    ⇄ {prof.secondaryCrossLink.label}
                  </button>
                )}
                {prof.preset && prof.epiPreset && !cb?.quizMode ? (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cb?.onOpenValidatorPreset(prof.preset);
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-indigo-700 text-white px-2 py-0.5 text-[10.5px] font-bold hover:bg-indigo-800 transition-colors"
                    >
                      <Calculator className="w-3 h-3" /> 统计验证
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cb?.onOpenEpiValidatorPreset?.(prof.epiPreset);
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-teal-700 text-white px-2 py-0.5 text-[10.5px] font-bold hover:bg-teal-800 transition-colors"
                    >
                      <Calculator className="w-3 h-3" /> 流病验证
                    </button>
                  </>
                ) : (prof.preset || prof.epiPreset) && !cb?.quizMode ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (prof.epiPreset) cb?.onOpenEpiValidatorPreset?.(prof.epiPreset);
                      else cb?.onOpenValidatorPreset(prof.preset);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-teal-700 text-white px-2 py-0.5 text-[10.5px] font-bold hover:bg-teal-800 transition-colors"
                  >
                    <Calculator className="w-3 h-3" /> 验证器实算
                  </button>
                ) : null}
              </div>
            </div>
          </>
        )}

        {isPvalNode && prof && (
          <div className="space-y-1.5">
            <div className="rounded-md bg-slate-50 border border-slate-200 px-2.5 py-1.5">
              <span className="font-extrabold text-[#0F233C]">
                {prof.slot1LabelA ?? (spec.id === 'ci_interpret' ? '查表 / 常数：' : '闭卷查表：')}
              </span>
              <RichMathText text={prof.pvalueTableGuide} />
            </div>
            <div className="rounded-md bg-sky-50/80 border border-sky-200 px-2.5 py-1.5">
              <span className="font-extrabold text-sky-900">
                {prof.slot1LabelB ?? (spec.id === 'ci_interpret' ? 'SPSS Explore：' : 'SPSS 读表：')}
              </span>
              <RichMathText text={prof.pvalueSpssGuide} />
            </div>
          </div>
        )}

        {isConclNode && prof && (
          <div className="space-y-1">
            <div className="rounded-md bg-rose-50/80 border border-rose-200 px-2.5 py-1 text-rose-950">
              <RichMathText text={prof.conclusionReject} />
            </div>
            <div className="rounded-md bg-teal-50/80 border border-teal-200 px-2.5 py-1 text-teal-950">
              <RichMathText text={prof.conclusionKeep} />
            </div>
          </div>
        )}

        {/* Footer badges */}
        <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            {spec.auxBadges?.map((b) => (
              <button
                key={b.topicId + b.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (b.topicId === '__open_power__') cb?.onOpenPowerSim('power');
                  else if (b.topicId === '__open_ci_sim__') cb?.onOpenPowerSim('ci_precision');
                  else cb?.onOpenAux(b.topicId, spec.id);
                }}
                className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold transition-colors ${BADGE_STYLE[b.kind]}`}
              >
                {renderBadgeIcon(b.kind)}
                <span>{b.label.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '')}</span>
                {renderAuxBadgeLevelPill(b.topicId)}
              </button>
            ))}
          </div>
          {!cb?.quizMode && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                cb?.onOpenDetail(spec.id);
              }}
              className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-sky-700 hover:text-sky-900 ml-auto"
            >
              <BookOpen className="w-3 h-3" /> 详析
            </button>
          )}
        </div>
      </div>

      {!isBottomTerminal && (
        <Handle type="source" position={Position.Bottom} className="!bg-[#0F233C]" />
      )}
    </div>
  );
};

const LabeledSmoothStepEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  label,
  data,
}) => {
  const ed = (data ?? {}) as {
    isConverge?: boolean;
    isContrast?: boolean;
    inPath?: boolean;
    hasHighlight?: boolean;
    label?: string;
  };
  const [edgePath, midX, midY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 10,
  });

  const text = (ed.label ?? (typeof label === 'string' ? label : '')) || '';

  // Place tree edge labels on each child's OWN vertical incoming arrow segment
  // (avoids all sibling busbar crossings & sibling label collisions!).
  // Place convergence edge labels cleanly right below the source node.
  const dy = targetY - sourceY;
  let lx = midX;
  let ly = midY;
  if (text) {
    if (ed.isConverge) {
      lx = sourceX;
      ly = sourceY + Math.min(34, Math.max(22, dy * 0.25));
    } else if (dy > 58 && Math.abs(targetX - sourceX) > 24) {
      lx = targetX;
      ly = targetY - 30;
    } else if (dy > 52) {
      lx = (sourceX + targetX) / 2;
      ly = (sourceY + targetY) / 2;
    }
  }

  return (
    <>
      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />
      {text && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${lx}px, ${ly}px)`,
              pointerEvents: 'none',
              opacity: ed.hasHighlight && !ed.inPath ? 0.35 : 1,
            }}
            className={`nodrag nopan rounded-md border px-2 py-0.5 text-[11px] font-bold leading-tight whitespace-nowrap shadow-xs ${
              ed.inPath
                ? 'bg-rose-50 text-rose-800 border-rose-300'
                : 'bg-white/95 text-slate-700 border-slate-300'
            }`}
          >
            {text}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

const NODE_TYPES = {
  decisionNode: DecisionNodeComponent,
  convergeNode: ConvergeNodeComponent,
  detailBranchGroup: DetailBranchGroupNode,
};

const EDGE_TYPES = {
  labeledSmoothStep: LabeledSmoothStepEdge,
};

type CanvasFlowNode = import('@xyflow/react').Node<DagNodeData | DetailBranchNodeData>;

interface InnerCanvasProps {
  nodes: CanvasFlowNode[];
  edges: import('@xyflow/react').Edge[];
  fitTrigger: number;
  focusNodeId: string | null;
  focusNonce: number;
  scrollMode: CanvasScrollMode;
  keyboardActive: boolean;
  drawerOpen: boolean;
  onNodeClick: (nodeId: string) => void;
  onPaneClick: () => void;
}

const MIN_ZOOM = 0.12;
const MAX_ZOOM = 2.2;
const FIT_VIEW_OPTIONS = {
  padding: 0.1,
  minZoom: MIN_ZOOM,
  maxZoom: 1.0,
} as const;

const FlowCanvasInner: React.FC<InnerCanvasProps> = ({
  nodes,
  edges,
  fitTrigger,
  focusNodeId,
  focusNonce,
  scrollMode,
  keyboardActive,
  drawerOpen,
  onNodeClick,
  onPaneClick,
}) => {
  const { fitView, setCenter, getNode, zoomIn, zoomOut, getViewport, setViewport } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const spacePressedRef = useRef<boolean>(false);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const suppressNodeClickRef = useRef<boolean>(false);
  const lastFitTriggerRef = useRef<number>(0);
  const lastWidthRef = useRef<number>(0);

  useEffect(() => {
    if (fitTrigger === lastFitTriggerRef.current) return;
    lastFitTriggerRef.current = fitTrigger;
    const isInitial = fitTrigger <= 1;
    let rafId = 0;
    const timer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        const treeTargets = nodes
          .filter((n) => n.id !== DETAIL_BRANCH_NODE_ID)
          .map((n) => ({ id: n.id }));
        fitView({
          ...FIT_VIEW_OPTIONS,
          nodes: treeTargets.length > 0 ? treeTargets : undefined,
          duration: isInitial ? 120 : 260,
        });
      });
    }, isInitial ? 100 : 120);
    return () => {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [fitTrigger, fitView, nodes]);

  // Re-fit smoothly on phone/tablet orientation or container width change
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    lastWidthRef.current = el.clientWidth;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (w > 0 && Math.abs(w - lastWidthRef.current) > 40) {
        lastWidthRef.current = w;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          fitView({ ...FIT_VIEW_OPTIONS, duration: 180 });
        }, 120);
      }
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [fitView]);

  useEffect(() => {
    if (!focusNodeId || focusNonce === 0) return;
    const timer = window.setTimeout(() => {
      const target = getNode(focusNodeId);
      if (target) {
        const w = (target.style?.width as number) || 320;
        const h = target.measured?.height || 150;
        const curZoom = getViewport().zoom;
        setCenter(target.position.x + w / 2, target.position.y + h / 2, {
          zoom: Math.max(curZoom, 0.85),
          duration: 340,
        });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusNodeId, focusNonce, getNode, getViewport, setCenter]);

  // Track Space key for temporary pan-on-scroll when in zoom mode
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') spacePressedRef.current = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') spacePressedRef.current = false;
    };
    const onBlur = () => {
      spacePressedRef.current = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Capture-phase high-sensitivity cursor-anchored zoom for:
  // 1) Windows/macOS trackpad pinch (ctrlKey=true, fixes @xyflow/system's 10x slower Windows factor=1)
  // 2) Crisp mouse wheel zoom when scrollMode === 'zoom'
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const onWheelCapture = (event: WheelEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.nowheel, .react-flow__controls, .react-flow__minimap')) {
        if (event.ctrlKey) event.preventDefault();
        return;
      }

      const isPinchOrCtrlWheel = event.ctrlKey;
      const shouldZoomHere =
        isPinchOrCtrlWheel || (scrollMode === 'zoom' && !spacePressedRef.current);

      if (!shouldZoomHere) return;

      event.preventDefault();
      event.stopPropagation();

      const rawDy =
        event.deltaMode === 1
          ? event.deltaY * 20
          : event.deltaMode === 2
            ? event.deltaY * 300
            : event.deltaY;
      if (rawDy === 0) return;

      let expDelta: number;
      if (isPinchOrCtrlWheel) {
        // Trackpad pinch emits small |rawDy| (1..45): apply 8x boosted sensitivity for crisp Windows/Mac pinch!
        // Ctrl+mouse wheel emits large notches (~100..120): keep smooth clamped notch speed.
        expDelta =
          Math.abs(rawDy) <= 45
            ? -rawDy * 0.016
            : Math.sign(-rawDy) * Math.min(0.26, Math.abs(rawDy) * 0.0022);
      } else {
        // Bare mouse wheel or smooth scroll in zoom mode
        expDelta =
          Math.abs(rawDy) >= 50
            ? Math.sign(-rawDy) * Math.min(0.24, Math.abs(rawDy) * 0.0019)
            : -rawDy * 0.0075;
      }

      const scaleFactor = Math.exp(expDelta);
      const vp = getViewport();
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, vp.zoom * scaleFactor));
      if (Math.abs(nextZoom - vp.zoom) < 1e-6) return;

      const rect = el.getBoundingClientRect();
      const sx = event.clientX - rect.left;
      const sy = event.clientY - rect.top;
      const ratio = nextZoom / vp.zoom;
      const nextX = sx - (sx - vp.x) * ratio;
      const nextY = sy - (sy - vp.y) * ratio;
      setViewport({ x: nextX, y: nextY, zoom: nextZoom }, { duration: 0 });
    };

    el.addEventListener('wheel', onWheelCapture, { passive: false, capture: true });
    return () => {
      el.removeEventListener('wheel', onWheelCapture, { capture: true });
    };
  }, [scrollMode, getViewport, setViewport]);

  // Smooth keyboard navigation on the canvas: +/- zoom, Arrow keys pan
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn({ duration: 160 });
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomOut({ duration: 160 });
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 260 : 140;
        const vp = getViewport();
        const dx = e.key === 'ArrowLeft' ? step : e.key === 'ArrowRight' ? -step : 0;
        const dy = e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0;
        setViewport({ x: vp.x + dx, y: vp.y + dy, zoom: vp.zoom }, { duration: 140 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardActive, zoomIn, zoomOut, getViewport, setViewport]);

  const isPanScroll = scrollMode === 'pan';

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full"
      onPointerDownCapture={(e) => {
        if (e.button === 0) {
          pointerDownRef.current = { x: e.clientX, y: e.clientY };
          suppressNodeClickRef.current = false;
        }
      }}
      onPointerMoveCapture={(e) => {
        if (!pointerDownRef.current) return;
        const dx = e.clientX - pointerDownRef.current.x;
        const dy = e.clientY - pointerDownRef.current.y;
        if (dx * dx + dy * dy > 36) {
          suppressNodeClickRef.current = true;
        }
      }}
      onPointerUpCapture={() => {
        pointerDownRef.current = null;
      }}
      onPointerCancelCapture={() => {
        pointerDownRef.current = null;
        suppressNodeClickRef.current = false;
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        onNodeClick={(_event, node) => {
          if (node.id === DETAIL_BRANCH_NODE_ID) return;
          if (suppressNodeClickRef.current) {
            suppressNodeClickRef.current = false;
            return;
          }
          onNodeClick(node.id);
        }}
        onPaneClick={() => {
          if (suppressNodeClickRef.current) {
            suppressNodeClickRef.current = false;
            return;
          }
          onPaneClick();
        }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        panOnDrag={true}
        panOnScroll={isPanScroll}
        panOnScrollMode={PanOnScrollMode.Free}
        panOnScrollSpeed={0.95}
        zoomOnScroll={!isPanScroll}
        zoomOnPinch={true}
        zoomOnDoubleClick={false}
        paneClickDistance={6}
        panActivationKeyCode="Space"
        proOptions={{ hideAttribution: true }}
      >
      <Background
        variant={BackgroundVariant.Dots}
        gap={24}
        size={1.2}
        color="#cbd5e1"
      />
      <MiniMap
        position="bottom-left"
        className="hidden md:block"
        pannable
        zoomable
        maskColor="rgba(15, 35, 60, 0.08)"
        nodeStrokeWidth={2}
        style={{
          backgroundColor: 'rgba(255,255,255,0.94)',
          border: '1px solid #cbd5e1',
          borderRadius: 10,
          width: 158,
          height: 108,
        }}
        nodeColor={(n) => {
          if (n.id === DETAIL_BRANCH_NODE_ID) return 'rgba(185, 28, 58, 0.22)';
          const nd = n.data as unknown as DagNodeData | undefined;
          if (nd?.isInHighlightPath) return '#B91C3A';
          switch (nd?.spec?.theme) {
            case 'quant':
              return '#2B4EC7';
            case 'qual':
              return '#C44914';
            case 'est':
              return '#0D7A6F';
            case 'warn':
              return '#D97706';
            default:
              return '#0F233C';
          }
        }}
      />
      <Controls
        showInteractive={false}
        position="bottom-right"
        className={
          drawerOpen
            ? 'transition-all duration-150 lg:!right-[436px] xl:!right-[466px]'
            : 'transition-all duration-150'
        }
      />
      </ReactFlow>
      {/* Compact 2022 Syllabus Level Legend */}
      <div className="pointer-events-none absolute left-3 top-2.5 z-10 hidden sm:flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-xs border border-slate-200 px-2.5 py-1 text-[10.5px] font-bold text-slate-600 shadow-xs">
        <span className="text-slate-500">2022大纲：</span>
        <span className="rounded border border-rose-300 bg-rose-50 px-1.5 py-0.5 text-[10px] text-rose-700">
          掌握
        </span>
        <span className="rounded border border-blue-300 bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-700">
          熟悉
        </span>
        <span className="rounded border border-dashed border-slate-400 bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
          了解
        </span>
      </div>
    </div>
  );
};

interface DecisionCanvasProps {
  nodes: CanvasFlowNode[];
  edges: import('@xyflow/react').Edge[];
  fitTrigger: number;
  focusNodeId: string | null;
  focusNonce: number;
  scrollMode: CanvasScrollMode;
  keyboardActive: boolean;
  drawerOpen: boolean;
  callbacks: CanvasCallbacks;
}

export const DecisionCanvas: React.FC<DecisionCanvasProps> = ({
  nodes,
  edges,
  fitTrigger,
  focusNodeId,
  focusNonce,
  scrollMode,
  keyboardActive,
  drawerOpen,
  callbacks,
}) => {
  const memoCb = useMemo(() => callbacks, [callbacks]);

  return (
    <CanvasCallbacksContext.Provider value={memoCb}>
      <div className="w-full h-full relative">
        <ReactFlowProvider>
          <FlowCanvasInner
            nodes={nodes}
            edges={edges}
            fitTrigger={fitTrigger}
            focusNodeId={focusNodeId}
            focusNonce={focusNonce}
            scrollMode={scrollMode}
            keyboardActive={keyboardActive}
            drawerOpen={drawerOpen}
            onNodeClick={callbacks.onNodeClick}
            onPaneClick={callbacks.onPaneClick}
          />
        </ReactFlowProvider>
      </div>
    </CanvasCallbacksContext.Provider>
  );
};
