// Tab 3 Blind Quiz HUD: 流统综合连环盲测 (12 Questions)
// Two-step chain right on uni_tree: Step 1 Pick Epidemiology Design -> Step 2 Pick Matching MedStats Method!

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Link2,
  Shuffle,
  Trophy,
  X,
} from 'lucide-react';
import type { EpiPresetKey } from '../epi/epiPresets';
import type { PresetKey } from '../stats/presets';
import type { UnifiedQuizQuestion } from '../unified/unifiedQuizBank';
import { UNIFIED_TREE_NODE_MAP } from '../unified/unifiedTree';
import { RichMathText } from './MathTex';

interface UnifiedBlindQuizBarProps {
  question: UnifiedQuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  solvedSteps: string[];
  isCompleted: boolean;
  wrongFeedback: string | null;
  firstTryCorrect: number;
  attempted: number;
  streak: number;
  onNext: () => void;
  onRandom: () => void;
  onExit: () => void;
  onOpenStatsPreset: (preset: PresetKey) => void;
  onOpenEpiPreset: (preset: EpiPresetKey) => void;
}

export const UnifiedBlindQuizBar: React.FC<UnifiedBlindQuizBarProps> = ({
  question,
  questionIndex,
  totalQuestions,
  solvedSteps,
  isCompleted,
  wrongFeedback,
  firstTryCorrect,
  attempted,
  streak,
  onNext,
  onRandom,
  onExit,
  onOpenStatsPreset,
  onOpenEpiPreset,
}) => {
  const stepPrompt =
    solvedSteps.length === 0
      ? '第 1 关：先点击下方对应的【流行病学设计】分支 (1/2)'
      : '第 2 关：再点击匹配的【医学统计学方法】叶子 (2/2)';

  return (
    <div className="relative z-20 bg-white border-b-2 border-indigo-200 shadow-sm px-3 sm:px-5 py-3">
      <div className="max-w-6xl mx-auto space-y-2.5">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-700 text-white px-2.5 py-1 text-[11px] font-extrabold shadow-xs">
              <Link2 className="w-3.5 h-3.5" /> 流统综合连环盲测 ({totalQuestions})
            </span>

            <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
              第 {questionIndex + 1} / {totalQuestions} 题 · {question.chapterTag}
            </span>

            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800 font-mono-num">
              <Trophy className="w-3 h-3" />
              一次全对 {firstTryCorrect}/{attempted} · 连胜 {streak}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRandom}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1 text-[11px] font-bold"
            >
              <Shuffle className="w-3 h-3" /> 随机换题
            </button>
            <button
              type="button"
              onClick={onNext}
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

        {/* Question Stem */}
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 px-3.5 py-2.5 text-[12.8px] leading-relaxed text-slate-900">
          <span className="inline-block rounded px-1.5 py-0.5 text-[10.5px] font-extrabold text-white bg-[#0F233C] mr-1.5">
            流病 → 统计连环题
          </span>
          <RichMathText text={question.stem} />
        </div>

        {/* 2-Step Chain Breadcrumbs */}
        <div className="flex items-center gap-1.5 flex-wrap text-[11.5px]">
          <span className="font-bold text-slate-500">双步连环推演：</span>
          <span className="rounded bg-slate-200 px-2 py-0.5 font-bold text-slate-800">
            先定流行病学设计
          </span>
          {solvedSteps.map((nid) => (
            <React.Fragment key={nid}>
              <span className="text-slate-400">→</span>
              <span className="rounded bg-emerald-100 border border-emerald-300 px-2 py-0.5 font-bold text-emerald-900">
                ✓ <RichMathText text={UNIFIED_TREE_NODE_MAP[nid]?.title ?? nid} />
              </span>
            </React.Fragment>
          ))}
          {!isCompleted && (
            <>
              <span className="text-slate-400">→</span>
              <span className="rounded bg-sky-100 border border-sky-300 px-2 py-0.5 font-extrabold text-sky-900">
                ？{stepPrompt}
              </span>
            </>
          )}
        </div>

        {/* Wrong Feedback */}
        {wrongFeedback && !isCompleted && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <div className="font-semibold">
              <RichMathText text={wrongFeedback} />
            </div>
          </div>
        )}

        {/* Completion Banner */}
        {isCompleted && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-3.5 py-2.5 text-xs text-emerald-950 space-y-1.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                两关全对！已自动点亮「流行病学设计 → 医学统计检验 → 双关把关」完整闭环！
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {question.epiPreset && (
                  <button
                    type="button"
                    onClick={() => onOpenEpiPreset(question.epiPreset!)}
                    className="inline-flex items-center gap-1 rounded-md bg-teal-700 hover:bg-teal-800 text-white px-2.5 py-1 text-[11px] font-bold"
                  >
                    <Calculator className="w-3.5 h-3.5" /> 流病计算器复算
                  </button>
                )}
                {question.statsPreset && (
                  <button
                    type="button"
                    onClick={() => onOpenStatsPreset(question.statsPreset!)}
                    className="inline-flex items-center gap-1 rounded-md bg-indigo-700 hover:bg-indigo-800 text-white px-2.5 py-1 text-[11px] font-bold"
                  >
                    <Calculator className="w-3.5 h-3.5" /> 统计验证器复算
                  </button>
                )}
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 text-[11px] font-bold"
                >
                  挑战下一题 <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
            <ul className="space-y-0.5 pl-1 text-[11.8px]">
              {question.successRubric.map((line, i) => (
                <li key={i}>
                  <RichMathText text={line} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
