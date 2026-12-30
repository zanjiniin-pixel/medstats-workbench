// Dual-Mode Epidemiology Blind Quiz HUD:
// Mode A: 听题寻路盲测 (18 Questions across epi_design / epi_freq / epi_screen)
// Mode B: 偏倚抓虫挑战 (10 Real-World Study-Flaw Challenges)

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bug,
  Calculator,
  CheckCircle2,
  ShieldCheck,
  Shuffle,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { TreeNodeSpec } from '../data/types';
import { EPI_DESIGN_NODE_MAP } from '../epi/epiDesignTree';
import { EPI_FREQ_NODE_MAP } from '../epi/epiFreqTree';
import { EPI_SCREEN_NODE_MAP } from '../epi/epiScreenTree';
import type { EpiPresetKey } from '../epi/epiPresets';
import type { BiasSpotterQuestion, EpiPathQuizQuestion } from '../epi/epiQuizBank';
import { RichMathText } from './MathTex';

export type EpiQuizModeKind = 'path' | 'bias';
export type EpiPathScope = 'all' | 'epi_design' | 'epi_freq' | 'epi_screen';

interface EpiBlindQuizBarProps {
  quizKind: EpiQuizModeKind;
  onChangeQuizKind: (k: EpiQuizModeKind) => void;
  // Mode A: Pathfinding
  pathScope: EpiPathScope;
  onChangePathScope: (s: EpiPathScope) => void;
  pathQuestion: EpiPathQuizQuestion;
  pathIndex: number;
  pathTotal: number;
  solvedSteps: string[];
  pathCompleted: boolean;
  pathWrongFeedback: string | null;
  firstTryCorrect: number;
  attempted: number;
  streak: number;
  onPathNext: () => void;
  onPathRandom: () => void;
  onOpenEpiPreset: (preset: EpiPresetKey) => void;
  // Mode B: Bias Spotter
  biasQuestion: BiasSpotterQuestion;
  biasIndex: number;
  biasTotal: number;
  biasPickedId: string | null;
  biasCorrectCount: number;
  biasAttempted: number;
  onPickBiasOption: (optId: string) => void;
  onBiasNext: () => void;
  onBiasRandom: () => void;
  onExit: () => void;
}

export const EpiBlindQuizBar: React.FC<EpiBlindQuizBarProps> = ({
  quizKind,
  onChangeQuizKind,
  pathScope,
  onChangePathScope,
  pathQuestion,
  pathIndex,
  pathTotal,
  solvedSteps,
  pathCompleted,
  pathWrongFeedback,
  firstTryCorrect,
  attempted,
  streak,
  onPathNext,
  onPathRandom,
  onOpenEpiPreset,
  biasQuestion,
  biasIndex,
  biasTotal,
  biasPickedId,
  biasCorrectCount,
  biasAttempted,
  onPickBiasOption,
  onBiasNext,
  onBiasRandom,
  onExit,
}) => {
  const nodeMap: Record<string, TreeNodeSpec> =
    pathQuestion.targetView === 'epi_design'
      ? EPI_DESIGN_NODE_MAP
      : pathQuestion.targetView === 'epi_freq'
        ? EPI_FREQ_NODE_MAP
        : EPI_SCREEN_NODE_MAP;

  const startLabel =
    pathQuestion.targetView === 'epi_design'
      ? '判断是否人为干预'
      : pathQuestion.targetView === 'epi_freq'
        ? '选择疾病频率指标'
        : '筛检评价入口';

  const treeTag =
    pathQuestion.targetView === 'epi_design'
      ? '研究设计树'
      : pathQuestion.targetView === 'epi_freq'
        ? '疾病频率树'
        : '筛检评价树';

  const biasAnswered = biasPickedId !== null;
  const biasIsRight = biasPickedId === biasQuestion.correctOptionId;

  return (
    <div className="relative z-20 bg-white border-b-2 border-rose-200 shadow-sm px-3 sm:px-5 py-3">
      <div className="max-w-6xl mx-auto space-y-2.5">
        {/* Top Row: Dual Mode Switcher + Score + Navigation */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-xl border border-rose-200 bg-rose-50 p-0.5 text-[11px] font-extrabold">
              <button
                type="button"
                onClick={() => onChangeQuizKind('path')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                  quizKind === 'path'
                    ? 'bg-rose-700 text-white shadow-xs'
                    : 'text-rose-800 hover:bg-white/70'
                }`}
              >
                <Target className="w-3.5 h-3.5" /> 听题寻路盲测 (18)
              </button>
              <button
                type="button"
                onClick={() => onChangeQuizKind('bias')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                  quizKind === 'bias'
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-amber-900 hover:bg-white/70'
                }`}
              >
                <Bug className="w-3.5 h-3.5" /> 偏倚抓虫挑战 (10)
              </button>
            </div>

            {quizKind === 'path' && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
                {(
                  [
                    ['all', '综合 (18)'],
                    ['epi_design', '设计 (9)'],
                    ['epi_freq', '频率 (5)'],
                    ['epi_screen', '筛检 (4)'],
                  ] as const
                ).map(([s, lbl]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChangePathScope(s)}
                    className={`rounded-md px-2 py-0.5 transition-colors ${
                      pathScope === s
                        ? 'bg-[#0F233C] text-white'
                        : 'text-slate-600 hover:bg-white/70'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
              {quizKind === 'path'
                ? `第 ${pathIndex + 1} / ${pathTotal} 题 · ${pathQuestion.chapterTag}`
                : `第 ${biasIndex + 1} / ${biasTotal} 题 · ${biasQuestion.chapterTag}`}
            </span>

            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800 font-mono-num">
              <Trophy className="w-3 h-3" />
              {quizKind === 'path'
                ? `一次全对 ${firstTryCorrect}/${attempted} · 连胜 ${streak}`
                : `抓虫命中 ${biasCorrectCount}/${biasAttempted}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={quizKind === 'path' ? onPathRandom : onBiasRandom}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1 text-[11px] font-bold"
            >
              <Shuffle className="w-3 h-3" /> 随机换题
            </button>
            <button
              type="button"
              onClick={quizKind === 'path' ? onPathNext : onBiasNext}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F233C] hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold"
            >
              下一题 <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 px-2 py-1 text-[11px] font-bold"
            >
              <X className="w-3 h-3" /> 退出
            </button>
          </div>
        </div>

        {/* ================= MODE A: TREE PATHFINDING ================= */}
        {quizKind === 'path' && (
          <>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[12.8px] leading-relaxed text-slate-900">
              <span className="inline-block rounded px-1.5 py-0.5 text-[10.5px] font-extrabold text-white bg-[#0D7A6F] mr-1.5">
                {treeTag}
              </span>
              <RichMathText text={pathQuestion.stem} />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap text-[11.5px]">
              <span className="font-bold text-slate-500">请在下方竖向决策树中逐层点选：</span>
              <span className="rounded bg-slate-200 px-2 py-0.5 font-bold text-slate-800">
                {startLabel}
              </span>
              {solvedSteps.map((nid) => (
                <React.Fragment key={nid}>
                  <span className="text-slate-400">→</span>
                  <span className="rounded bg-emerald-100 border border-emerald-300 px-2 py-0.5 font-bold text-emerald-900">
                    ✓ <RichMathText text={nodeMap[nid]?.title ?? ''} />
                  </span>
                </React.Fragment>
              ))}
              {!pathCompleted && (
                <>
                  <span className="text-slate-400">→</span>
                  <span className="rounded bg-sky-100 border border-sky-300 px-2 py-0.5 font-extrabold text-sky-900">
                    ？点击下方蓝框候选节点 ({solvedSteps.length + 1}/{pathQuestion.targetPath.length})
                  </span>
                </>
              )}
            </div>

            {pathWrongFeedback && !pathCompleted && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <div className="font-semibold">
                  <RichMathText text={pathWrongFeedback} />
                </div>
              </div>
            )}

            {pathCompleted && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-3.5 py-2.5 text-xs text-emerald-950 space-y-1.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    寻路完全正确！已自动点亮从顶层入口到底部汇流的完整逻辑闭环！
                  </div>
                  <div className="flex items-center gap-1.5">
                    {pathQuestion.epiPreset && (
                      <button
                        type="button"
                        onClick={() => onOpenEpiPreset(pathQuestion.epiPreset!)}
                        className="inline-flex items-center gap-1 rounded-md bg-teal-700 hover:bg-teal-800 text-white px-2.5 py-1 text-[11px] font-bold"
                      >
                        <Calculator className="w-3.5 h-3.5" /> 代入流病验证器实算
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onPathNext}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 text-[11px] font-bold"
                    >
                      挑战下一题 <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <ul className="space-y-0.5 pl-1 text-[11.8px]">
                  {pathQuestion.successRubric.map((line, i) => (
                    <li key={i}>
                      <RichMathText text={line} />
                    </li>
                  ))}
                </ul>
                {pathQuestion.trapTakeaway && (
                  <div className="text-[11.5px] font-bold text-teal-900 pt-0.5">
                    💡 排雷延伸：<RichMathText text={pathQuestion.trapTakeaway} />
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* ================= MODE B: BIAS SPOTTER CHALLENGE ================= */}
        {quizKind === 'bias' && (
          <div className="space-y-2.5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-[12.8px] leading-relaxed text-slate-900">
              <span className="inline-block rounded px-1.5 py-0.5 text-[10.5px] font-extrabold text-white bg-amber-700 mr-1.5">
                偏倚抓虫
              </span>
              <RichMathText text={biasQuestion.scenario} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {biasQuestion.options.map((opt) => {
                const picked = biasPickedId === opt.id;
                const isCorrectOpt = opt.id === biasQuestion.correctOptionId;
                let cls =
                  'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300';
                if (biasAnswered) {
                  if (isCorrectOpt) {
                    cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-400';
                  } else if (picked) {
                    cls = 'bg-rose-50 border-rose-500 text-rose-950 ring-1 ring-rose-400';
                  } else {
                    cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={biasAnswered}
                    onClick={() => onPickBiasOption(opt.id)}
                    className={`rounded-xl border px-3.5 py-2 text-left text-xs font-extrabold transition-all ${cls}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {biasAnswered && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs space-y-1.5 ${
                  biasIsRight
                    ? 'border-emerald-300 bg-emerald-50/90 text-emerald-950'
                    : 'border-rose-300 bg-rose-50/90 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="font-extrabold flex items-center gap-1.5">
                    {biasIsRight ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        抓虫成功！归类：【{biasQuestion.biasCategory}】
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-700" />
                        选错啦，正确归类为【{biasQuestion.biasCategory}】
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onBiasNext}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0F233C] hover:bg-slate-800 text-white px-2.5 py-1 text-[11px] font-bold"
                  >
                    下一道抓虫题 <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <p className="leading-relaxed">
                  <b>深度解析：</b>
                  <RichMathText text={biasQuestion.explanation} />
                </p>
                <p className="leading-relaxed text-teal-950 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-teal-700 -mt-0.5" />
                  <b>控制对策：</b>
                  <RichMathText text={biasQuestion.controlMeasure} />
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
