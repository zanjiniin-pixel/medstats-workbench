import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Shuffle,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { QuizQuestion } from '../data/types';
import { HYPOTHESIS_NODE_MAP } from '../data/hypothesisTree';
import { CI_NODE_MAP } from '../data/ciTree';
import type { PresetKey } from '../stats/presets';
import { RichMathText } from './MathTex';

export type QuizScope = 'all' | 'hypothesis' | 'ci';

interface BlindQuizBarProps {
  scope: QuizScope;
  onChangeScope: (s: QuizScope) => void;
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  solvedSteps: string[];
  isCompleted: boolean;
  wrongFeedback: string | null;
  firstTryCorrectCount: number;
  attemptedCount: number;
  streak: number;
  onNext: () => void;
  onRandom: () => void;
  onExit: () => void;
  onOpenValidatorPreset: (preset: PresetKey) => void;
}

export const BlindQuizBar: React.FC<BlindQuizBarProps> = ({
  scope,
  onChangeScope,
  question,
  questionIndex,
  totalQuestions,
  solvedSteps,
  isCompleted,
  wrongFeedback,
  firstTryCorrectCount,
  attemptedCount,
  streak,
  onNext,
  onRandom,
  onExit,
  onOpenValidatorPreset,
}) => {
  const isCi = question.targetView === 'ci';
  const nodeMap = isCi ? CI_NODE_MAP : HYPOTHESIS_NODE_MAP;
  const startLabel = isCi ? '审题定范畴 (描述 vs 推断)' : '判断结局变量类型';

  return (
    <div className="relative z-20 bg-white border-b-2 border-rose-200 shadow-sm px-3 sm:px-5 py-3">
      <div className="max-w-6xl mx-auto space-y-2.5">
        {/* Top Meta Row + Scope Filter */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-700 text-white px-2.5 py-0.5 text-[11px] font-extrabold">
              <Target className="w-3.5 h-3.5" /> 听题寻路盲测
            </span>

            {/* 3-way Quiz Scope Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
              {(
                [
                  ['all', '全部综合 (18)'],
                  ['hypothesis', '假设检验 (12)'],
                  ['ci', '参数估计 (6)'],
                ] as const
              ).map(([s, lbl]) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeScope(s)}
                  className={`rounded-md px-2 py-0.5 transition-colors ${
                    scope === s
                      ? 'bg-[#0F233C] text-white'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
              第 {questionIndex + 1} / {totalQuestions} 题 · {question.chapterTag}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800 font-mono-num">
              <Trophy className="w-3 h-3" /> 一次全对 {firstTryCorrectCount}/{attemptedCount} · 连胜 {streak}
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

        {/* Clinical Stem */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[12.8px] leading-relaxed text-slate-900">
          <span
            className={`inline-block rounded px-1.5 py-0.5 text-[10.5px] font-extrabold text-white mr-1.5 ${
              isCi ? 'bg-teal-700' : 'bg-[#0F233C]'
            }`}
          >
            {isCi ? '参数估计题' : '假设检验题'}
          </span>
          <RichMathText text={question.stem} />
        </div>

        {/* Progress Breadcrumb */}
        <div className="flex items-center gap-1.5 flex-wrap text-[11.5px]">
          <span className="font-bold text-slate-500">请在下方竖向决策树中逐层点选正确节点：</span>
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
          {!isCompleted && (
            <>
              <span className="text-slate-400">→</span>
              <span className="rounded bg-sky-100 border border-sky-300 px-2 py-0.5 font-extrabold text-sky-900">
                ？点击下方蓝框候选节点 ({solvedSteps.length + 1}/{question.targetPath.length})
              </span>
            </>
          )}
        </div>

        {/* Targeted Anti-Trap Feedback on Wrong Click */}
        {wrongFeedback && !isCompleted && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <div className="font-semibold">
              <RichMathText text={wrongFeedback} />
            </div>
          </div>
        )}

        {/* Completion Rubric Banner */}
        {isCompleted && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 px-3.5 py-2.5 text-xs text-emerald-950 space-y-1.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                选法完全正确！已自动点亮从顶部入口到底部汇流的完整因果闭环！
              </div>
              <div className="flex items-center gap-1.5">
                {question.preset && (
                  <button
                    type="button"
                    onClick={() => onOpenValidatorPreset(question.preset!)}
                    className="inline-flex items-center gap-1 rounded-md bg-teal-700 hover:bg-teal-800 text-white px-2.5 py-1 text-[11px] font-bold"
                  >
                    <Calculator className="w-3.5 h-3.5" /> 代入验证器验算
                  </button>
                )}
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 text-[11px] font-bold"
                >
                  挑战下一题 <ArrowRight className="w-3.5 h-3.5" />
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
            {question.trapTakeaway && (
              <div className="text-[11.5px] font-bold text-teal-900 pt-0.5">
                💡 延伸提示：<RichMathText text={question.trapTakeaway} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
