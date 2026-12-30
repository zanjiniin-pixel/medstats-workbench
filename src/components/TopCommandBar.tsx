import React, { useState } from 'react';
import {
  Activity,
  Calculator,
  Eye,
  EyeOff,
  GitBranch,
  HelpCircle,
  Maximize2,
  Minimize2,
  MousePointer2,
  Search,
  SlidersHorizontal,
  Target,
  Layers,
  X,
} from 'lucide-react';
import type {
  AnyWorkbenchView,
  Discipline,
  SyllabusFilter,
} from '../data/types';
import type { CanvasScrollMode } from './DecisionCanvas';

interface TopCommandBarProps {
  discipline: Discipline;
  onChangeDiscipline: (d: Discipline) => void;
  activeView: AnyWorkbenchView;
  onChangeView: (v: AnyWorkbenchView) => void;
  syllabusFilter: SyllabusFilter;
  onChangeSyllabus: (f: SyllabusFilter) => void;
  accordionMode: boolean;
  onToggleAccordion: () => void;
  scrollMode: CanvasScrollMode;
  onToggleScrollMode: () => void;
  maskMode: boolean;
  onToggleMask: () => void;
  quizMode: boolean;
  onToggleQuiz: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchHitLabel: string;
  onSearchNext: () => void;
  hasActiveHighlight: boolean;
  onClearHighlight: () => void;
  onExpandAll: () => void;
  onCollapseDefault: () => void;
  onFitView: () => void;
  onOpenValidator: () => void;
  onOpenStatsValidator: () => void;
  onOpenEpiValidator: () => void;
  onOpenPowerSim: () => void;
  onOpenHelp: () => void;
}

const STATS_VIEWS: ReadonlyArray<readonly [AnyWorkbenchView, string]> = [
  ['hypothesis', '假设检验 · 菱形树'],
  ['ci', '参数估计 · 菱形树'],
  ['equivalence', 'CI ⇄ 检验对照'],
];

const EPI_VIEWS: ReadonlyArray<readonly [AnyWorkbenchView, string]> = [
  ['epi_design', '研究设计 · 菱形树'],
  ['epi_freq', '疾病频率 · 菱形树'],
  ['epi_screen', '筛检评价 · 闭环树'],
  ['epi_bias', '偏倚诊断矩阵'],
];

const UNIFIED_VIEWS: ReadonlyArray<readonly [AnyWorkbenchView, string]> = [
  ['uni_tree', '全链路融合树'],
  ['uni_bridge', '双误差与桥梁'],
  ['uni_cases', '一条龙实战案例'],
];

export const TopCommandBar: React.FC<TopCommandBarProps> = ({
  discipline,
  onChangeDiscipline,
  activeView,
  onChangeView,
  syllabusFilter,
  onChangeSyllabus,
  accordionMode,
  onToggleAccordion,
  scrollMode,
  onToggleScrollMode,
  maskMode,
  onToggleMask,
  quizMode,
  onToggleQuiz,
  searchInputRef,
  searchQuery,
  onSearchChange,
  searchHitLabel,
  onSearchNext,
  hasActiveHighlight,
  onClearHighlight,
  onExpandAll,
  onCollapseDefault,
  onFitView,
  onOpenValidator,
  onOpenStatsValidator,
  onOpenEpiValidator,
  onOpenPowerSim,
  onOpenHelp,
}) => {
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  const isTreeCanvas =
    activeView !== 'equivalence' &&
    activeView !== 'epi_bias' &&
    activeView !== 'uni_bridge' &&
    activeView !== 'uni_cases';
  const viewTabs =
    discipline === 'stats'
      ? STATS_VIEWS
      : discipline === 'epi'
        ? EPI_VIEWS
        : UNIFIED_VIEWS;

  return (
    <header className="relative z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs shrink-0">
      {/* Row 1: 3-Tab Discipline Switcher + Perspective Switcher + Core Action Tools */}
      <div className="px-2.5 sm:px-3.5 py-1.5 flex items-center justify-between gap-1.5 flex-wrap">
        {/* Three-Tab Discipline Switcher */}
        <div className="flex items-center gap-2 min-w-0">
          <div
            role="tablist"
            aria-label="学科切换"
            className="inline-flex items-center rounded-xl bg-[#0F233C] p-0.5 text-[11px] sm:text-[11.5px] font-extrabold shrink-0 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={discipline === 'stats'}
              onClick={() => onChangeDiscipline('stats')}
              className={`rounded-lg px-2 sm:px-2.5 py-1 transition-all whitespace-nowrap ${
                discipline === 'stats'
                  ? 'bg-white text-[#0F233C] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              医学统计学
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={discipline === 'epi'}
              onClick={() => onChangeDiscipline('epi')}
              className={`rounded-lg px-2 sm:px-2.5 py-1 transition-all whitespace-nowrap ${
                discipline === 'epi'
                  ? 'bg-teal-400 text-[#0F233C] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              流行病学
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={discipline === 'unified'}
              onClick={() => onChangeDiscipline('unified')}
              className={`rounded-lg px-2 sm:px-2.5 py-1 transition-all whitespace-nowrap ${
                discipline === 'unified'
                  ? 'bg-amber-400 text-[#0F233C] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              流统统一
            </button>
          </div>
          <div className="min-w-0 hidden 2xl:block">
            <h1 className="text-[12.5px] font-extrabold text-[#0F233C] leading-tight truncate">
              {discipline === 'stats'
                ? '第5/6/8章 · 竖向菱形计算答题工作台'
                : discipline === 'epi'
                  ? '第1~8章 · 研究设计 / 频率 / 筛检 / 偏倚工作台'
                  : '流病设计 × 统计检验 · 全链路贯通工作台'}
            </h1>
          </div>
        </div>

        {/* Perspective Segmented Switcher */}
        <nav
          aria-label="主画布视角切换"
          className="inline-flex items-center rounded-xl bg-slate-100 border border-slate-200 p-0.5 gap-0.5 overflow-x-auto max-w-full"
        >
          {viewTabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeView(id)}
              className={`rounded-lg px-2 sm:px-2.5 py-1 text-[11px] sm:text-[11.5px] font-bold transition-all whitespace-nowrap ${
                activeView === id
                  ? discipline === 'epi'
                    ? 'bg-[#0D7A6F] text-white shadow-xs'
                    : discipline === 'unified'
                      ? 'bg-[#272D6B] text-white shadow-xs'
                      : 'bg-[#0F233C] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F233C] hover:bg-white/60'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* High-Value Interactive Tools */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleQuiz}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-[11.5px] font-extrabold transition-all whitespace-nowrap ${
              quizMode
                ? 'bg-rose-700 text-white border-rose-700 shadow-sm'
                : discipline === 'unified'
                  ? 'bg-indigo-50 text-indigo-900 border-indigo-300 hover:bg-indigo-100'
                  : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>
              {quizMode
                ? '退出盲测'
                : discipline === 'epi'
                  ? '寻路 & 偏倚抓虫'
                  : discipline === 'unified'
                    ? '流统连环盲测'
                    : '听题寻路盲测'}
            </span>
          </button>

          {discipline === 'unified' ? (
            <>
              <button
                type="button"
                onClick={onOpenStatsValidator}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-[11.5px] font-extrabold transition-colors whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>统计验证</span>
              </button>
              <button
                type="button"
                onClick={onOpenEpiValidator}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#0D7A6F] to-[#0B5D7A] hover:brightness-105 text-white px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-[11.5px] font-extrabold shadow-xs transition-all whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>流病计算</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenPowerSim}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-900 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-[11.5px] font-extrabold transition-colors whitespace-nowrap"
              >
                <Activity className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {discipline === 'epi' ? 'ROC & 混杂模拟' : '双峰 & CI模拟'}
                </span>
                <span className="sm:hidden">模拟</span>
              </button>

              <button
                type="button"
                onClick={onOpenValidator}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#0D7A6F] to-[#0B5D7A] hover:brightness-105 text-white px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-[11.5px] font-extrabold shadow-xs transition-all whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">
                  {discipline === 'epi' ? '流病六模式计算器' : '原始数据 + 六模式验证'}
                </span>
                <span className="xl:hidden">
                  {discipline === 'epi' ? '流病计算器' : '六模式验证'}
                </span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileToolsOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-300 bg-white text-slate-700"
            title="展开/收起工具栏"
            aria-label="展开工具栏"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
            title="操作与快捷键"
            aria-label="帮助"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 2: Compact Study Controls (collapsible on narrow mobile screens) */}
      <div
        className={`${
          mobileToolsOpen ? 'flex' : 'hidden lg:flex'
        } px-3 sm:px-4 py-1.5 border-t border-slate-100 bg-slate-50/90 items-center justify-between gap-2 flex-wrap text-[11.5px]`}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Syllabus Filter */}
          <div className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5">
            {(
              [
                ['all', '全量'],
                ['master', '🔴 只看掌握'],
                ['mf', '掌+熟'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => onChangeSyllabus(k)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition-colors ${
                  syllabusFilter === k
                    ? k === 'master'
                      ? 'bg-rose-700 text-white'
                      : 'bg-[#0F233C] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {isTreeCanvas && !quizMode && (
            <>
              <button
                type="button"
                onClick={onCollapseDefault}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2 py-1 font-bold text-slate-700"
              >
                <Minimize2 className="w-3 h-3" /> 精简两层
              </button>
              <button
                type="button"
                onClick={onExpandAll}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2 py-1 font-bold text-slate-700"
              >
                <Maximize2 className="w-3 h-3" /> 展开全部
              </button>
              <button
                type="button"
                onClick={onFitView}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2 py-1 font-bold text-slate-700"
              >
                <Layers className="w-3 h-3" /> 居中适配
              </button>
              <button
                type="button"
                onClick={onToggleAccordion}
                title="展开一侧主分支时自动收起另一侧，保持大字号清晰视图"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-bold transition-colors ${
                  accordionMode
                    ? 'bg-indigo-50 text-indigo-800 border-indigo-300'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <GitBranch className="w-3 h-3" /> 互斥聚焦:{accordionMode ? '开' : '关'}
              </button>
              <button
                type="button"
                onClick={onToggleScrollMode}
                title={
                  scrollMode === 'zoom'
                    ? '当前鼠标直觉：滚轮直接缩放，左键按住拖拽平移（卡片上也可直接拖），触控板双指高灵敏捏合缩放；点击可切换为双指滑动平移'
                    : '当前触控平移：双指滑动/滚轮平移，双指高灵敏捏合或 Ctrl+滚轮缩放；点击可切回滚轮直接缩放'
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-bold transition-colors ${
                  scrollMode === 'zoom'
                    ? 'bg-teal-50 text-teal-800 border-teal-300'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <MousePointer2 className="w-3 h-3" />{' '}
                {scrollMode === 'zoom' ? '滚轮:缩放' : '触控/滚轮:平移'}
              </button>
            </>
          )}

          {/* Formula Mask */}
          <button
            type="button"
            onClick={onToggleMask}
            title="遮罩公式与关键条件，悬停或点击原地翻牌揭晓"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold transition-colors ${
              maskMode
                ? 'bg-amber-100 text-amber-900 border-amber-400'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {maskMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {maskMode ? '退出遮罩' : '公式遮罩'}
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="sm:hidden inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2 py-1 font-bold text-slate-700"
          >
            <HelpCircle className="w-3.5 h-3.5" /> 操作指南
          </button>

          {hasActiveHighlight && !quizMode && (
            <button
              type="button"
              onClick={onClearHighlight}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 px-2 py-1 font-bold"
            >
              <X className="w-3 h-3" /> 清除路径高亮
            </button>
          )}
        </div>

        {/* Full-Text Search (searches BOTH MedStats + Epidemiology!) */}
        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2 py-1 gap-1.5 w-full sm:w-auto">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSearchNext();
              } else if (e.key === 'Escape') {
                e.currentTarget.blur();
              }
            }}
            placeholder={
              discipline === 'epi'
                ? '搜 (/): OR / RR / 领先时间 / 串联 / Berkson...'
                : discipline === 'unified'
                  ? '搜 (/): 双误差 / McNemar / OR / RR / NNT / 标化...'
                  : '搜 (/): Yates / Kappa / Levene / OR / RR...'
            }
            className="outline-none text-[11.5px] text-slate-800 bg-transparent w-full sm:w-56"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-slate-400 hover:text-slate-700"
              aria-label="清空搜索"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onSearchNext}
            title="点击或回车跳至下一处命中（跨学科全局检索）"
            className="rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 shrink-0"
          >
            {searchHitLabel}
          </button>
        </div>
      </div>
    </header>
  );
};
