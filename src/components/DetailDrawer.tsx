import React from 'react';
import {
  X,
  Calculator,
  AlertTriangle,
  BookOpen,
  Compass,
  Sparkles,
  ArrowLeftRight,
} from 'lucide-react';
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
import { MathTex, RichMathText } from './MathTex';

const ALL_AUX_TOPICS: Record<string, AuxTopic> = {
  ...AUX_TOPICS,
  ...EPI_AUX_TOPICS,
  ...UNIFIED_AUX_TOPICS,
};

export type DrawerTarget =
  | { kind: 'node'; node: TreeNodeSpec }
  | { kind: 'aux'; topic: AuxTopic; parentNode?: TreeNodeSpec };

interface DetailDrawerProps {
  discipline: Discipline;
  target: DrawerTarget | null;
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

const LEVEL_META: Record<SyllabusLevel, { text: string; cls: string }> = {
  master: { text: '【掌握】', cls: 'bg-rose-100 text-rose-800 border-rose-300' },
  familiar: { text: '【熟悉】', cls: 'bg-blue-100 text-blue-800 border-blue-300' },
  know: { text: '【了解】', cls: 'bg-slate-200 text-slate-700 border-slate-300' },
};

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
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
}) => {
  if (!target) return null;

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

  return (
    <>
      {/* Mobile / Tablet backdrop overlay (< lg) */}
      <div
        className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden"
        onClick={onClose}
      />

      <aside className="fixed inset-y-0 right-0 z-50 lg:absolute lg:inset-y-0 lg:right-0 lg:z-30 w-full sm:w-[440px] lg:w-[420px] xl:w-[450px] max-w-full h-full bg-white shadow-[-8px_0_28px_rgba(15,35,60,0.14)] border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/90 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              <span
                className={`rounded border px-1.5 py-0.5 text-[10.5px] font-extrabold ${LEVEL_META[level].cls}`}
              >
                {LEVEL_META[level].text}
              </span>
              <span className="text-[11px] font-bold text-sky-800">
                <RichMathText text={tag} />
              </span>
            </div>
            <h2 className="text-[16px] font-extrabold text-[#0F233C] leading-snug">
              <RichMathText text={title} />
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭详情抽屉"
            className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Attached Aux Switcher Tabs (decoupled knowledge access) */}
        {parentNode &&
          (attachedBadges.length > 0 ||
            hasPowerBadge ||
            hasCiSimBadge ||
            hasEpiRocBadge ||
            hasEpiConfBadge) && (
          <div className="px-5 py-2 border-b border-slate-200 bg-white flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onBackToNode(parentNode)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                isNode
                  ? 'bg-[#0F233C] text-white border-[#0F233C]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
                  onClick={() => onSelectAux(b.topicId, parentNode)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                    active
                      ? 'bg-rose-700 text-white border-rose-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
                onClick={() => onOpenPowerSim('power')}
                className="rounded-full px-2.5 py-1 text-[11px] font-bold border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100 transition-colors"
              >
                📈 打开 α/β 双峰模拟器
              </button>
            )}
            {hasCiSimBadge && (
              <button
                type="button"
                onClick={() => onOpenPowerSim('ci_precision')}
                className="rounded-full px-2.5 py-1 text-[11px] font-bold border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100 transition-colors"
              >
                📏 打开 CI 精密度 &amp; 参考值模拟
              </button>
            )}
            {hasEpiRocBadge && (
              <button
                type="button"
                onClick={() => onOpenEpiSim?.('screening_roc')}
                className="rounded-full px-2.5 py-1 text-[11px] font-bold border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100 transition-colors"
              >
                📈 打开筛检双峰 / ROC / PPV 模拟
              </button>
            )}
            {hasEpiConfBadge && (
              <button
                type="button"
                onClick={() => onOpenEpiSim?.('confounding')}
                className="rounded-full px-2.5 py-1 text-[11px] font-bold border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors"
              >
                ⚖️ 打开混杂偏倚分层沙盘
              </button>
            )}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5 text-[13px] leading-relaxed text-slate-800">
          {/* Aux summary bullet highlights if viewing AuxTopic */}
          {!isNode && target.topic.summaryPoints.length > 0 && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
              <div className="text-xs font-extrabold text-sky-900 mb-1.5">📌 速记核心要点</div>
              <ul className="list-disc pl-4 space-y-1 text-[12.5px] text-slate-800">
                {target.topic.summaryPoints.map((pt, i) => (
                  <li key={i}>
                    <RichMathText text={pt} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 1. Principle */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="text-xs font-extrabold text-[#0F233C] mb-1 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              底层逻辑与核心原理
            </div>
            <p>
              <RichMathText text={detail.principle} />
            </p>
          </div>

          {/* 2. Caliber & SPSS */}
          <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3.5">
            <div className="text-xs font-extrabold text-violet-900 mb-1 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-violet-700" />
              考纲定位与本校口径 / SPSS 提示
            </div>
            <p>
              <RichMathText text={detail.caliber} />
            </p>
          </div>

          {/* 3. Worked Example */}
          {detail.workedExample && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5">
              <div className="text-xs font-extrabold text-teal-900 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                经典例题与详细考场解题步骤
              </div>
              <div className="mb-2">
                <span className="inline-block rounded-full bg-teal-700 text-white text-[10.5px] font-bold px-2 py-0.5 mr-1.5">
                  {detail.workedExample.badge}
                </span>
                <span className="font-extrabold text-[#0F233C]">
                  <RichMathText text={detail.workedExample.title} />
                </span>
              </div>
              <div className="rounded-lg bg-white border border-teal-200/80 p-2.5 text-[12.4px] mb-2.5">
                <b className="text-teal-900">【题干】</b>
                <RichMathText text={detail.workedExample.problem} />
              </div>
              <div className="space-y-2">
                {detail.workedExample.steps.map((st, idx) => (
                  <div
                    key={idx}
                    className="rounded-r-lg bg-white/95 border-l-[3px] border-teal-600 px-3 py-2 text-[12.3px]"
                  >
                    <div className="font-extrabold text-teal-900 text-[11.8px] mb-0.5">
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
                  onClick={() => {
                    onClose();
                    if (detail.workedExample!.epiPreset) {
                      onOpenEpiValidatorPreset?.(detail.workedExample!.epiPreset);
                    } else {
                      onOpenValidatorPreset(detail.workedExample!.preset);
                    }
                  }}
                  className="mt-3 w-full rounded-lg bg-gradient-to-r from-teal-700 to-sky-700 hover:brightness-105 text-white text-xs font-extrabold py-2 px-3 flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  {detail.workedExample.epiPreset
                    ? '将本例题一键代入流病验证器（实时演练 + 复制考场模板）'
                    : '将本例题一键代入验证器（看实时曲线 & SPSS 表）'}
                </button>
              )}
            </div>
          )}

          {/* 4. Trap */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/75 p-3.5">
            <div className="text-xs font-extrabold text-rose-800 mb-1 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
              考场高频排雷红线
            </div>
            <p className="text-rose-950">
              <RichMathText text={detail.trap} />
            </p>
          </div>

          {/* 5. Formulas Summary (KaTeX) */}
          {detail.formulas && detail.formulas.length > 0 && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-indigo-900">
                📐 本知识点会用到的公式汇总
              </div>
              {detail.formulas.map((fm, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white border border-indigo-200/80 p-2.5 drawer-katex"
                >
                  <div className="text-[11.5px] font-extrabold text-indigo-900 mb-1">
                    <RichMathText text={fm.label} />
                  </div>
                  <div className="rounded-md bg-slate-50 border border-indigo-100 px-2 py-1.5">
                    <MathTex tex={fm.tex} display masked={maskMode} />
                  </div>
                  {fm.note && (
                    <div className="mt-1 text-[11.3px] text-slate-600">
                      <RichMathText text={fm.note} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Quick Jump to Related Simulators if viewing an aux topic */}
          {!isNode && target.topic.id === 'aux_errors_power' && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPowerSim('power');
              }}
              className="w-full rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-xs py-2.5 px-3 transition-colors"
            >
              📈 打开 α / β / 检验效能双峰动态模拟器（实操高原双峰图）
            </button>
          )}
          {!isNode &&
            (target.topic.id === 'aux_ref_vs_ci' || target.topic.id === 'aux_ci_notes') && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPowerSim('ci_precision');
                }}
                className="w-full rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-xs py-2.5 px-3 transition-colors"
              >
                📏 打开 CI 精密度 &amp; 参考值范围同屏对比模拟器
              </button>
            )}
          {(activeCrossLink || activeSecondaryCrossLink) && onCrossLink && (
            <div className="space-y-2">
              {activeCrossLink && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCrossLink(activeCrossLink);
                  }}
                  className="w-full rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  直达原学科节点：{activeCrossLink.label}
                </button>
              )}
              {activeSecondaryCrossLink && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCrossLink(activeSecondaryCrossLink);
                  }}
                  className="w-full rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-extrabold text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  直达原学科节点：{activeSecondaryCrossLink.label}
                </button>
              )}
            </div>
          )}
          {!isNode && target.topic.id === 'epi_aux_cutoff_roc' && onOpenEpiSim && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEpiSim('screening_roc');
              }}
              className="w-full rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 font-extrabold text-xs py-2.5 px-3 transition-colors"
            >
              📈 打开筛检双峰截断值 + ROC + PPV 联动模拟器
            </button>
          )}
          {!isNode && target.topic.id === 'epi_aux_three_biases' && onOpenEpiSim && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEpiSim('confounding');
              }}
              className="w-full rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 font-extrabold text-xs py-2.5 px-3 transition-colors"
            >
              ⚖️ 打开混杂偏倚分层沙盘（亲测辛普森悖论）
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-white flex items-center gap-2">
          {isUnifiedDualMode ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenValidatorPreset(activePreset);
                }}
                className="flex-1 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-extrabold py-2 px-2.5 flex items-center justify-center gap-1 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                统计验证器
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenEpiValidatorPreset?.(activeEpiPreset);
                }}
                className="flex-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold py-2 px-2.5 flex items-center justify-center gap-1 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                流病计算器
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                if (isEpiItem) {
                  onOpenEpiValidatorPreset?.(activeEpiPreset);
                } else {
                  onOpenValidatorPreset(activePreset);
                }
              }}
              className="flex-1 rounded-lg bg-[#0F233C] hover:bg-slate-800 text-white text-xs font-extrabold py-2 px-3 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              {isEpiItem ? '打开流病六模式验证器演练' : '打开六模式验证器演练'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold py-2 px-3.5 transition-colors"
          >
            关闭
          </button>
        </div>
      </aside>
    </>
  );
};

export function getAuxTopicById(id: string): AuxTopic | undefined {
  return ALL_AUX_TOPICS[id];
}
