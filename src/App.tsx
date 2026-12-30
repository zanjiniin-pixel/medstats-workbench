import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_HT_EXPANDED,
  HT_CONVERGE_IDS,
  HT_DEFAULT_PROFILE,
  HYPOTHESIS_NODE_MAP,
  HYPOTHESIS_NODES,
  HYPOTHESIS_TERMINAL_IDS,
} from './data/hypothesisTree';
import {
  CI_CONVERGE_IDS,
  CI_DEFAULT_PROFILE,
  CI_NODE_MAP,
  CI_NODES,
  CI_TERMINAL_IDS,
  DEFAULT_CI_EXPANDED,
} from './data/ciTree';
import { AUX_TOPIC_LIST, AUX_TOPICS } from './data/auxTopics';
import { QUIZ_BANK } from './data/quizBank';
import {
  DEFAULT_ED_EXPANDED,
  ED_CONVERGE_IDS,
  ED_DEFAULT_PROFILE,
  EPI_DESIGN_NODE_MAP,
  EPI_DESIGN_NODES,
  EPI_DESIGN_TERMINAL_IDS,
} from './epi/epiDesignTree';
import {
  DEFAULT_EF_EXPANDED,
  EF_CONVERGE_IDS,
  EF_DEFAULT_PROFILE,
  EPI_FREQ_NODE_MAP,
  EPI_FREQ_NODES,
  EPI_FREQ_TERMINAL_IDS,
} from './epi/epiFreqTree';
import {
  DEFAULT_ES_EXPANDED,
  EPI_SCREEN_NODE_MAP,
  EPI_SCREEN_NODES,
  EPI_SCREEN_TERMINAL_IDS,
  ES_CONVERGE_IDS,
  ES_DEFAULT_PROFILE,
} from './epi/epiScreenTree';
import { EPI_AUX_TOPIC_LIST, EPI_AUX_TOPICS } from './epi/epiAuxTopics';
import {
  BIAS_SPOTTER_BANK,
  EPI_PATH_QUIZ_BANK,
  type EpiTreeView,
} from './epi/epiQuizBank';
import {
  DEFAULT_UT_EXPANDED,
  UNIFIED_AUX_TOPIC_LIST,
  UNIFIED_AUX_TOPICS,
  UNIFIED_TERMINAL_IDS,
  UNIFIED_TREE_NODE_MAP,
  UNIFIED_TREE_NODES,
  UT_CONVERGE_IDS,
  UT_DEFAULT_PROFILE,
} from './unified/unifiedTree';
import { UNIFIED_QUIZ_BANK } from './unified/unifiedQuizBank';
import type { EpiPresetKey } from './epi/epiPresets';
import type {
  AnyWorkbenchView,
  AuxTopic,
  CrossDisciplineLink,
  Discipline,
  DynamicConvergenceProfile,
  SyllabusFilter,
  TreeNodeSpec,
} from './data/types';
import { buildVerticalDiamondGraph, computeCausalPath } from './layout/dagreLayout';
import type { PresetKey } from './stats/presets';
import { TopCommandBar } from './components/TopCommandBar';
import {
  DETAIL_BRANCH_NODE_ID,
  DecisionCanvas,
  type CanvasCallbacks,
  type CanvasScrollMode,
} from './components/DecisionCanvas';
import type { DetailBranchNodeData } from './components/DetailBranchNode';
import { EquivalenceWorkbench } from './components/EquivalenceWorkbench';
import { EpiBiasWorkbench } from './components/EpiBiasWorkbench';
import { UnifiedBridgeWorkbench } from './components/UnifiedBridgeWorkbench';
import { UnifiedCasesWorkbench } from './components/UnifiedCasesWorkbench';
import { DetailDrawer, type DrawerTarget } from './components/DetailDrawer';
import { ValidatorModal } from './components/ValidatorModal';
import { EpiValidatorModal } from './components/EpiValidatorModal';
import { PowerSimulatorModal, type SimulatorTab } from './components/PowerSimulatorModal';
import { EpiSimulatorModal, type EpiSimulatorTab } from './components/EpiSimulatorModal';
import { BlindQuizBar, type QuizScope } from './components/BlindQuizBar';
import {
  EpiBlindQuizBar,
  type EpiPathScope,
  type EpiQuizModeKind,
} from './components/EpiBlindQuizBar';
import { UnifiedBlindQuizBar } from './components/UnifiedBlindQuizBar';
import { HelpModal } from './components/HelpModal';

type TreeViewId =
  | 'hypothesis'
  | 'ci'
  | 'epi_design'
  | 'epi_freq'
  | 'epi_screen'
  | 'uni_tree';

interface TreeConfig {
  discipline: Discipline;
  nodes: TreeNodeSpec[];
  nodeMap: Record<string, TreeNodeSpec>;
  convergeIds: readonly string[];
  defaultProfile: DynamicConvergenceProfile;
  defaultExpanded: Record<string, boolean>;
  terminalIds: string[];
  quickBarLabel: string;
}

const TREE_CONFIGS: Record<TreeViewId, TreeConfig> = {
  hypothesis: {
    discipline: 'stats',
    nodes: HYPOTHESIS_NODES,
    nodeMap: HYPOTHESIS_NODE_MAP,
    convergeIds: HT_CONVERGE_IDS,
    defaultProfile: HT_DEFAULT_PROFILE,
    defaultExpanded: DEFAULT_HT_EXPANDED,
    terminalIds: HYPOTHESIS_TERMINAL_IDS,
    quickBarLabel: '⚡ 10 大假设检验选法推演：',
  },
  ci: {
    discipline: 'stats',
    nodes: CI_NODES,
    nodeMap: CI_NODE_MAP,
    convergeIds: CI_CONVERGE_IDS,
    defaultProfile: CI_DEFAULT_PROFILE,
    defaultExpanded: DEFAULT_CI_EXPANDED,
    terminalIds: CI_TERMINAL_IDS,
    quickBarLabel: '⚡ 参数估计 8 路径推演：',
  },
  epi_design: {
    discipline: 'epi',
    nodes: EPI_DESIGN_NODES,
    nodeMap: EPI_DESIGN_NODE_MAP,
    convergeIds: ED_CONVERGE_IDS,
    defaultProfile: ED_DEFAULT_PROFILE,
    defaultExpanded: DEFAULT_ED_EXPANDED,
    terminalIds: EPI_DESIGN_TERMINAL_IDS,
    quickBarLabel: '⚡ 11 种流行病学研究设计推演：',
  },
  epi_freq: {
    discipline: 'epi',
    nodes: EPI_FREQ_NODES,
    nodeMap: EPI_FREQ_NODE_MAP,
    convergeIds: EF_CONVERGE_IDS,
    defaultProfile: EF_DEFAULT_PROFILE,
    defaultExpanded: DEFAULT_EF_EXPANDED,
    terminalIds: EPI_FREQ_TERMINAL_IDS,
    quickBarLabel: '⚡ 疾病频率与负担 10 指标推演：',
  },
  epi_screen: {
    discipline: 'epi',
    nodes: EPI_SCREEN_NODES,
    nodeMap: EPI_SCREEN_NODE_MAP,
    convergeIds: ES_CONVERGE_IDS,
    defaultProfile: ES_DEFAULT_PROFILE,
    defaultExpanded: DEFAULT_ES_EXPANDED,
    terminalIds: EPI_SCREEN_TERMINAL_IDS,
    quickBarLabel: '⚡ 筛检与诊断 5 维评价推演：',
  },
  uni_tree: {
    discipline: 'unified',
    nodes: UNIFIED_TREE_NODES,
    nodeMap: UNIFIED_TREE_NODE_MAP,
    convergeIds: UT_CONVERGE_IDS,
    defaultProfile: UT_DEFAULT_PROFILE,
    defaultExpanded: DEFAULT_UT_EXPANDED,
    terminalIds: UNIFIED_TERMINAL_IDS,
    quickBarLabel: '⚡ 9 条「流病 → 统计」全链路推演：',
  },
};

const ALL_AUX_TOPICS: Record<string, AuxTopic> = {
  ...AUX_TOPICS,
  ...EPI_AUX_TOPICS,
  ...UNIFIED_AUX_TOPICS,
};
const ALL_AUX_LIST: AuxTopic[] = [
  ...AUX_TOPIC_LIST,
  ...EPI_AUX_TOPIC_LIST,
  ...UNIFIED_AUX_TOPIC_LIST,
];

function isTreeView(v: AnyWorkbenchView): v is TreeViewId {
  return (
    v !== 'equivalence' &&
    v !== 'epi_bias' &&
    v !== 'uni_bridge' &&
    v !== 'uni_cases'
  );
}

function disciplineOfView(v: AnyWorkbenchView): Discipline {
  if (v.startsWith('uni_')) return 'unified';
  if (v.startsWith('epi_')) return 'epi';
  return 'stats';
}

function defaultViewForDiscipline(d: Discipline): AnyWorkbenchView {
  if (d === 'unified') return 'uni_tree';
  if (d === 'epi') return 'epi_design';
  return 'hypothesis';
}

interface SearchResultItem {
  kind: 'node' | 'aux';
  discipline: Discipline;
  view: AnyWorkbenchView;
  nodeId: string;
  auxId?: string;
}

function getAllExpanded(nodes: TreeNodeSpec[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const n of nodes) {
    if (n.childrenIds && n.childrenIds.length > 0) map[n.id] = true;
  }
  return map;
}

function expandAncestors(
  nodeId: string,
  nodeMap: Record<string, TreeNodeSpec>,
  base: Record<string, boolean>
): Record<string, boolean> {
  const next = { ...base };
  let cur = nodeMap[nodeId];
  while (cur && cur.parentId) {
    next[cur.parentId] = true;
    cur = nodeMap[cur.parentId];
  }
  return next;
}

function collapseSubtree(
  nodeId: string,
  nodeMap: Record<string, TreeNodeSpec>,
  base: Record<string, boolean>
): Record<string, boolean> {
  const next = { ...base, [nodeId]: false };
  const spec = nodeMap[nodeId];
  if (spec?.childrenIds) {
    for (const cid of spec.childrenIds) {
      Object.assign(next, collapseSubtree(cid, nodeMap, next));
    }
  }
  return next;
}

function detectInitialDiscipline(): Discipline {
  try {
    const params = new URLSearchParams(window.location.search);
    const subj = params.get('subject')?.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (subj === 'unified' || hash === '#unified') return 'unified';
    if (subj === 'epi' || hash === '#epi') return 'epi';
    if (subj === 'stats' || hash === '#stats') return 'stats';
    const saved = window.localStorage.getItem('medstats_discipline_v1');
    if (saved === 'unified') return 'unified';
    if (saved === 'epi') return 'epi';
  } catch {
    // ignore storage/URL issues in restricted contexts
  }
  return 'stats';
}

export default function App() {
  const [discipline, setDiscipline] = useState<Discipline>(() => detectInitialDiscipline());
  const [activeView, setActiveView] = useState<AnyWorkbenchView>(() =>
    defaultViewForDiscipline(detectInitialDiscipline())
  );
  const [lastViewByDisc, setLastViewByDisc] = useState<Record<Discipline, AnyWorkbenchView>>({
    stats: 'hypothesis',
    epi: 'epi_design',
    unified: 'uni_tree',
  });

  const [syllabusFilter, setSyllabusFilter] = useState<SyllabusFilter>('all');
  const [accordionMode, setAccordionMode] = useState<boolean>(true);
  const [scrollMode, setScrollMode] = useState<CanvasScrollMode>(() => {
    try {
      return window.localStorage.getItem('medstats_scroll_mode_v2') === 'pan' ? 'pan' : 'zoom';
    } catch {
      return 'zoom';
    }
  });
  const [maskMode, setMaskMode] = useState<boolean>(false);
  const [isWideCanvas, setIsWideCanvas] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 640px)').matches
      : true
  );
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = (e: MediaQueryListEvent) => setIsWideCanvas(e.matches);
    setIsWideCanvas(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Unified expansion & selection state across all 6 tree views
  const [expandedByView, setExpandedByView] = useState<
    Record<TreeViewId, Record<string, boolean>>
  >({
    hypothesis: DEFAULT_HT_EXPANDED,
    ci: DEFAULT_CI_EXPANDED,
    epi_design: DEFAULT_ED_EXPANDED,
    epi_freq: DEFAULT_EF_EXPANDED,
    epi_screen: DEFAULT_ES_EXPANDED,
    uni_tree: DEFAULT_UT_EXPANDED,
  });

  const [selectedByView, setSelectedByView] = useState<Record<TreeViewId, string | null>>({
    hypothesis: null,
    ci: null,
    epi_design: null,
    epi_freq: null,
    epi_screen: null,
    uni_tree: null,
  });

  // Canvas fit/focus triggers
  const [fitTrigger, setFitTrigger] = useState<number>(1);
  const [focusNodeId, setFocusNodeId] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState<number>(0);

  // Right detail drawer & modals (MedStats + Epidemiology)
  const [drawerTarget, setDrawerTarget] = useState<DrawerTarget | null>(null);
  const [validatorOpen, setValidatorOpen] = useState<boolean>(false);
  const [validatorPreset, setValidatorPreset] = useState<PresetKey | null>(null);
  const [validatorPresetNonce, setValidatorPresetNonce] = useState<number>(0);

  const [epiValidatorOpen, setEpiValidatorOpen] = useState<boolean>(false);
  const [epiValidatorPreset, setEpiValidatorPreset] = useState<EpiPresetKey | null>(null);
  const [epiValidatorNonce, setEpiValidatorNonce] = useState<number>(0);

  const [powerSimOpen, setPowerSimOpen] = useState<boolean>(false);
  const [powerSimTab, setPowerSimTab] = useState<SimulatorTab>('power');
  const [powerSimNonce, setPowerSimNonce] = useState<number>(0);

  const [epiSimOpen, setEpiSimOpen] = useState<boolean>(false);
  const [epiSimTab, setEpiSimTab] = useState<EpiSimulatorTab>('screening_roc');
  const [epiSimNonce, setEpiSimNonce] = useState<number>(0);

  const [helpOpen, setHelpOpen] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchIdx, setSearchIdx] = useState<number>(0);
  const [searchHitNodeId, setSearchHitNodeId] = useState<string | null>(null);

  // MedStats Blind Quiz state
  const [quizMode, setQuizMode] = useState<boolean>(false);
  const [quizScope, setQuizScope] = useState<QuizScope>('all');
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizSolvedSteps, setQuizSolvedSteps] = useState<string[]>([]);
  const [quizWrongHint, setQuizWrongHint] = useState<string | null>(null);
  const [quizWrongFlashId, setQuizWrongFlashId] = useState<string | null>(null);
  const [quizHadMistake, setQuizHadMistake] = useState<boolean>(false);
  const [quizFirstTryCount, setQuizFirstTryCount] = useState<number>(0);
  const [quizAttemptedCount, setQuizAttemptedCount] = useState<number>(0);
  const [quizStreak, setQuizStreak] = useState<number>(0);

  // Epidemiology Dual Blind Quiz state (Mode A: Pathfinding 18 + Mode B: Bias Spotter 10)
  const [epiQuizKind, setEpiQuizKind] = useState<EpiQuizModeKind>('path');
  const [epiPathScope, setEpiPathScope] = useState<EpiPathScope>('all');
  const [epiPathIdx, setEpiPathIdx] = useState<number>(0);
  const [epiSolvedSteps, setEpiSolvedSteps] = useState<string[]>([]);
  const [epiWrongHint, setEpiWrongHint] = useState<string | null>(null);
  const [epiWrongFlashId, setEpiWrongFlashId] = useState<string | null>(null);
  const [epiHadMistake, setEpiHadMistake] = useState<boolean>(false);
  const [epiFirstTryCount, setEpiFirstTryCount] = useState<number>(0);
  const [epiAttemptedCount, setEpiAttemptedCount] = useState<number>(0);
  const [epiStreak, setEpiStreak] = useState<number>(0);

  const [biasIdx, setBiasIdx] = useState<number>(0);
  const [biasPickedId, setBiasPickedId] = useState<string | null>(null);
  const [biasCorrectCount, setBiasCorrectCount] = useState<number>(0);
  const [biasAttemptedCount, setBiasAttemptedCount] = useState<number>(0);

  // Unified Cross-Discipline Chain Blind Quiz state (12 two-step questions on uni_tree)
  const [uniQuizIdx, setUniQuizIdx] = useState<number>(0);
  const [uniSolvedSteps, setUniSolvedSteps] = useState<string[]>([]);
  const [uniWrongHint, setUniWrongHint] = useState<string | null>(null);
  const [uniWrongFlashId, setUniWrongFlashId] = useState<string | null>(null);
  const [uniHadMistake, setUniHadMistake] = useState<boolean>(false);
  const [uniFirstTryCount, setUniFirstTryCount] = useState<number>(0);
  const [uniAttemptedCount, setUniAttemptedCount] = useState<number>(0);
  const [uniStreak, setUniStreak] = useState<number>(0);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const handleChangeDiscipline = useCallback(
    (nextDisc: Discipline, targetView?: AnyWorkbenchView) => {
      if (quizMode) setQuizMode(false);
      setDrawerTarget(null);
      setSearchHitNodeId(null);
      setDiscipline(nextDisc);
      const nextView =
        targetView ?? lastViewByDisc[nextDisc] ?? defaultViewForDiscipline(nextDisc);
      setActiveView(nextView);
      setLastViewByDisc((prev) => ({ ...prev, [nextDisc]: nextView }));
      setFitTrigger((v) => v + 1);
      try {
        window.localStorage.setItem('medstats_discipline_v1', nextDisc);
        if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
          const url = new URL(window.location.href);
          url.searchParams.set('subject', nextDisc);
          window.history.replaceState({}, '', url.toString());
        }
      } catch {
        // ignore
      }
      showToast(
        nextDisc === 'unified'
          ? '已切至【流统统一】（全链路融合树 + 双误差桥梁 + 6 大一条龙实战案例）'
          : nextDisc === 'epi'
            ? '已切至【流行病学工作台】（第 1~8 章 · 3 棵菱形树 + 偏倚诊断矩阵）'
            : '已切至【医学统计学工作台】（第 5/6/8 章 · 假设检验 + 参数估计）'
      );
    },
    [lastViewByDisc, quizMode, showToast]
  );

  const handleChangeView = useCallback(
    (v: AnyWorkbenchView) => {
      if (quizMode) setQuizMode(false);
      const d = disciplineOfView(v);
      if (d !== discipline) setDiscipline(d);
      setActiveView(v);
      setLastViewByDisc((prev) => ({ ...prev, [d]: v }));
      setDrawerTarget(null);
      setFitTrigger((t) => t + 1);
    },
    [discipline, quizMode]
  );

  // Bidirectional Cross-Discipline Jump (Epi <-> MedStats)
  const handleJumpToNode = useCallback(
    (targetDisc: Discipline, targetView: AnyWorkbenchView, nodeId: string) => {
      setQuizMode(false);
      setDiscipline(targetDisc);
      setActiveView(targetView);
      setLastViewByDisc((prev) => ({ ...prev, [targetDisc]: targetView }));
      if (isTreeView(targetView)) {
        const cfg = TREE_CONFIGS[targetView];
        setExpandedByView((prev) => ({
          ...prev,
          [targetView]: expandAncestors(nodeId, cfg.nodeMap, prev[targetView]),
        }));
        setSelectedByView((prev) => ({ ...prev, [targetView]: nodeId }));
        const spec = cfg.nodeMap[nodeId];
        if (spec) {
          setDrawerTarget({ kind: 'node', node: spec });
          showToast(
            `⇄ 已直达【${
              targetDisc === 'unified'
                ? '流统统一'
                : targetDisc === 'epi'
                  ? '流行病学'
                  : '医学统计学'
            }】${spec.title}`
          );
        }
      } else {
        setDrawerTarget(null);
        const viewLabel =
          targetView === 'equivalence'
            ? 'CI ⇄ 假设检验对照'
            : targetView === 'epi_bias'
              ? '流行病学偏倚诊断矩阵'
              : targetView === 'uni_bridge'
                ? '流统双误差与概念桥梁'
                : '流统一条龙实战案例';
        showToast(`⇄ 已直达【${viewLabel}】`);
      }
      setSearchHitNodeId(nodeId);
      setFocusNodeId(nodeId);
      setFocusNonce((v) => v + 1);
    },
    [showToast]
  );

  const handleCrossLink = useCallback(
    (link: CrossDisciplineLink) => {
      handleJumpToNode(link.discipline, link.view, link.nodeId);
    },
    [handleJumpToNode]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (e.key === 'Escape') {
        if (helpOpen) {
          setHelpOpen(false);
          return;
        }
        if (validatorOpen) {
          setValidatorOpen(false);
          return;
        }
        if (epiValidatorOpen) {
          setEpiValidatorOpen(false);
          return;
        }
        if (powerSimOpen) {
          setPowerSimOpen(false);
          return;
        }
        if (epiSimOpen) {
          setEpiSimOpen(false);
          return;
        }
        if (drawerTarget) {
          setDrawerTarget(null);
          return;
        }
        if (isTreeView(activeView) && (selectedByView[activeView] || searchHitNodeId)) {
          setSelectedByView((prev) => ({ ...prev, [activeView]: null }));
          setSearchHitNodeId(null);
        }
        return;
      }

      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const modalOpen =
        helpOpen || validatorOpen || epiValidatorOpen || powerSimOpen || epiSimOpen;
      if (modalOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        window.setTimeout(() => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }, 30);
        return;
      }
      if (e.key === '0') {
        setFitTrigger((v) => v + 1);
        return;
      }
      if (e.key === '1') {
        handleChangeView(
          discipline === 'unified'
            ? 'uni_tree'
            : discipline === 'epi'
              ? 'epi_design'
              : 'hypothesis'
        );
        return;
      }
      if (e.key === '2') {
        handleChangeView(
          discipline === 'unified'
            ? 'uni_bridge'
            : discipline === 'epi'
              ? 'epi_freq'
              : 'ci'
        );
        return;
      }
      if (e.key === '3') {
        handleChangeView(
          discipline === 'unified'
            ? 'uni_cases'
            : discipline === 'epi'
              ? 'epi_screen'
              : 'equivalence'
        );
        return;
      }
      if (e.key === '4' && discipline === 'epi') {
        handleChangeView('epi_bias');
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        setMaskMode((v) => {
          showToast(!v ? '公式遮罩已开启：悬停或点击公式原地翻牌' : '已退出公式遮罩模式');
          return !v;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeView,
    discipline,
    drawerTarget,
    epiSimOpen,
    epiValidatorOpen,
    handleChangeView,
    helpOpen,
    powerSimOpen,
    searchHitNodeId,
    selectedByView,
    showToast,
    validatorOpen,
  ]);

  const openStatsSimulator = useCallback(
    (tab?: SimulatorTab) => {
      const targetTab: SimulatorTab = tab ?? (activeView === 'ci' ? 'ci_precision' : 'power');
      setPowerSimTab(targetTab);
      setPowerSimNonce((v) => v + 1);
      setPowerSimOpen(true);
    },
    [activeView]
  );

  const openEpiSimulator = useCallback(
    (tab?: EpiSimulatorTab) => {
      const targetTab: EpiSimulatorTab =
        tab ?? (activeView === 'epi_bias' ? 'confounding' : 'screening_roc');
      setEpiSimTab(targetTab);
      setEpiSimNonce((v) => v + 1);
      setEpiSimOpen(true);
    },
    [activeView]
  );

  // Full-text search across ALL 5 trees + ALL 30 decoupled aux topics (prioritize current discipline)
  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: SearchResultItem[] = [];

    const matchNode = (n: TreeNodeSpec) => {
      const we = n.detail.workedExample;
      const blob = [
        n.title,
        n.subtitle,
        n.conditionTag,
        n.formulaTex,
        n.detail.principle,
        n.detail.caliber,
        n.detail.trap,
        we?.title,
        we?.problem,
        ...(we?.steps.map((s) => s.head + ' ' + s.body) ?? []),
        ...(n.detail.formulas?.map((f) => f.label + ' ' + f.tex + ' ' + (f.note ?? '')) ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    };

    const orderedTreeIds: TreeViewId[] =
      discipline === 'unified'
        ? ['uni_tree', 'epi_design', 'hypothesis', 'ci', 'epi_freq', 'epi_screen']
        : discipline === 'epi'
          ? ['epi_design', 'epi_freq', 'epi_screen', 'uni_tree', 'hypothesis', 'ci']
          : ['hypothesis', 'ci', 'uni_tree', 'epi_design', 'epi_freq', 'epi_screen'];

    for (const vid of orderedTreeIds) {
      const cfg = TREE_CONFIGS[vid];
      for (const n of cfg.nodes) {
        if (matchNode(n)) {
          hits.push({ kind: 'node', discipline: cfg.discipline, view: vid, nodeId: n.id });
        }
      }
    }

    const orderedAux =
      discipline === 'unified'
        ? [...UNIFIED_AUX_TOPIC_LIST, ...EPI_AUX_TOPIC_LIST, ...AUX_TOPIC_LIST]
        : discipline === 'epi'
          ? [...EPI_AUX_TOPIC_LIST, ...UNIFIED_AUX_TOPIC_LIST, ...AUX_TOPIC_LIST]
          : ALL_AUX_LIST;

    for (const aux of orderedAux) {
      const we = aux.detail.workedExample;
      const blob = [
        aux.title,
        aux.tag,
        ...aux.summaryPoints,
        aux.detail.principle,
        aux.detail.caliber,
        aux.detail.trap,
        we?.title,
        we?.problem,
        ...(we?.steps.map((s) => s.head + ' ' + s.body) ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (blob.includes(q)) {
        hits.push({
          kind: 'aux',
          discipline: aux.discipline ?? disciplineOfView(aux.anchorView),
          view: aux.anchorView,
          nodeId: aux.anchorNodeId,
          auxId: aux.id,
        });
      }
    }
    return hits;
  }, [searchQuery, discipline]);

  const jumpToSearchHit = useCallback((item: SearchResultItem) => {
    setQuizMode(false);
    setDiscipline(item.discipline);
    setActiveView(item.view);
    setLastViewByDisc((prev) => ({ ...prev, [item.discipline]: item.view }));
    setSearchHitNodeId(item.nodeId);
    if (isTreeView(item.view)) {
      const targetTree = item.view;
      const cfg = TREE_CONFIGS[targetTree];
      setExpandedByView((prev) => ({
        ...prev,
        [targetTree]: expandAncestors(item.nodeId, cfg.nodeMap, prev[targetTree]),
      }));
      setSelectedByView((prev) => ({ ...prev, [targetTree]: item.nodeId }));
    }
    setFocusNodeId(item.nodeId);
    setFocusNonce((v) => v + 1);
    if (item.kind === 'aux' && item.auxId && ALL_AUX_TOPICS[item.auxId]) {
      setDrawerTarget({ kind: 'aux', topic: ALL_AUX_TOPICS[item.auxId] });
    }
  }, []);

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setSearchIdx(0);
    if (!q.trim()) setSearchHitNodeId(null);
  };

  useEffect(() => {
    if (searchQuery.trim() && searchResults.length > 0) {
      jumpToSearchHit(searchResults[0]);
    }
  }, [searchQuery, searchResults, jumpToSearchHit]);

  const handleSearchNext = () => {
    if (!searchResults.length) {
      showToast('未匹配到相关节点或排雷知识点');
      return;
    }
    const next = (searchIdx + 1) % searchResults.length;
    setSearchIdx(next);
    jumpToSearchHit(searchResults[next]);
  };

  /* ===================== MEDSTATS BLIND QUIZ ===================== */
  const filteredQuizList = useMemo(() => {
    if (quizScope === 'all') return QUIZ_BANK;
    return QUIZ_BANK.filter((q) => q.targetView === quizScope);
  }, [quizScope]);

  const safeQuizIdx = quizIdx % Math.max(1, filteredQuizList.length);
  const activeQuiz = filteredQuizList[safeQuizIdx] ?? QUIZ_BANK[0];
  const quizCompleted =
    quizMode && discipline === 'stats' && quizSolvedSteps.length >= activeQuiz.targetPath.length;

  const startStatsQuizQuestion = useCallback(
    (idx: number, scopeOverride?: QuizScope) => {
      const sc = scopeOverride ?? quizScope;
      const list = sc === 'all' ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.targetView === sc);
      const q = list[idx % Math.max(1, list.length)] ?? QUIZ_BANK[0];
      setQuizIdx(idx % Math.max(1, list.length));
      setQuizSolvedSteps([]);
      setQuizWrongHint(null);
      setQuizWrongFlashId(null);
      setQuizHadMistake(false);
      setDrawerTarget(null);
      setSelectedByView((prev) => ({ ...prev, hypothesis: null, ci: null }));
      setActiveView(q.targetView);

      if (q.targetView === 'hypothesis') {
        setExpandedByView((prev) => ({
          ...prev,
          hypothesis: {
            ht_entry: true,
            ht_var_type: true,
            ht_quant: false,
            ht_qual: false,
            ht_ind_t: false,
            ht_chi_2x2: false,
            ht_mcnemar: false,
          },
        }));
      } else {
        setExpandedByView((prev) => ({
          ...prev,
          ci: {
            ci_entry: true,
            ci_sampling: false,
            ci_hub: false,
            ci_mean_branch: false,
          },
        }));
      }
      setFitTrigger((v) => v + 1);
    },
    [quizScope]
  );

  /* ===================== EPIDEMIOLOGY DUAL BLIND QUIZ ===================== */
  const filteredEpiQuizList = useMemo(() => {
    if (epiPathScope === 'all') return EPI_PATH_QUIZ_BANK;
    return EPI_PATH_QUIZ_BANK.filter((q) => q.targetView === epiPathScope);
  }, [epiPathScope]);

  const safeEpiPathIdx = epiPathIdx % Math.max(1, filteredEpiQuizList.length);
  const activeEpiQuiz = filteredEpiQuizList[safeEpiPathIdx] ?? EPI_PATH_QUIZ_BANK[0];
  const epiQuizCompleted =
    quizMode &&
    discipline === 'epi' &&
    epiQuizKind === 'path' &&
    epiSolvedSteps.length >= activeEpiQuiz.targetPath.length;

  const startEpiPathQuestion = useCallback(
    (idx: number, scopeOverride?: EpiPathScope) => {
      const sc = scopeOverride ?? epiPathScope;
      const list =
        sc === 'all'
          ? EPI_PATH_QUIZ_BANK
          : EPI_PATH_QUIZ_BANK.filter((q) => q.targetView === sc);
      const q = list[idx % Math.max(1, list.length)] ?? EPI_PATH_QUIZ_BANK[0];
      setEpiPathIdx(idx % Math.max(1, list.length));
      setEpiSolvedSteps([]);
      setEpiWrongHint(null);
      setEpiWrongFlashId(null);
      setEpiHadMistake(false);
      setDrawerTarget(null);
      setSelectedByView((prev) => ({
        ...prev,
        epi_design: null,
        epi_freq: null,
        epi_screen: null,
      }));
      setActiveView(q.targetView);

      if (q.targetView === 'epi_design') {
        setExpandedByView((prev) => ({
          ...prev,
          epi_design: {
            ed_entry: true,
            ed_intervene: true,
            ed_obs: false,
            ed_exp: false,
            ed_desc: false,
            ed_analytic: false,
            ed_cohort: false,
            ed_cc: false,
          },
        }));
      } else if (q.targetView === 'epi_freq') {
        setExpandedByView((prev) => ({
          ...prev,
          epi_freq: {
            ef_entry: true,
            ef_inc_group: false,
            ef_prev_group: false,
            ef_mort_group: false,
            ef_burden_group: false,
          },
        }));
      } else {
        setExpandedByView((prev) => ({
          ...prev,
          epi_screen: {
            es_entry: true,
            es_validity_group: false,
          },
        }));
      }
      setFitTrigger((v) => v + 1);
    },
    [epiPathScope]
  );

  const safeBiasIdx = biasIdx % BIAS_SPOTTER_BANK.length;
  const activeBiasQuestion = BIAS_SPOTTER_BANK[safeBiasIdx];

  /* ===================== UNIFIED CHAIN BLIND QUIZ ===================== */
  const safeUniQuizIdx = uniQuizIdx % UNIFIED_QUIZ_BANK.length;
  const activeUniQuiz = UNIFIED_QUIZ_BANK[safeUniQuizIdx] ?? UNIFIED_QUIZ_BANK[0];
  const uniQuizCompleted =
    quizMode && discipline === 'unified' && uniSolvedSteps.length >= activeUniQuiz.targetPath.length;

  const startUnifiedQuizQuestion = useCallback((idx: number) => {
    setUniQuizIdx(idx % UNIFIED_QUIZ_BANK.length);
    setUniSolvedSteps([]);
    setUniWrongHint(null);
    setUniWrongFlashId(null);
    setUniHadMistake(false);
    setDrawerTarget(null);
    setSelectedByView((prev) => ({ ...prev, uni_tree: null }));
    setActiveView('uni_tree');
    setExpandedByView((prev) => ({
      ...prev,
      uni_tree: {
        ut_entry: true,
        ut_epi_stage: true,
        ut_desc_design: false,
        ut_cohort_design: false,
        ut_cc_design: false,
        ut_rct_design: false,
        ut_screen_design: false,
      },
    }));
    setFitTrigger((v) => v + 1);
  }, []);

  const handleToggleQuiz = () => {
    if (quizMode) {
      setQuizMode(false);
      setQuizWrongHint(null);
      setEpiWrongHint(null);
      setUniWrongHint(null);
      setExpandedByView({
        hypothesis: DEFAULT_HT_EXPANDED,
        ci: DEFAULT_CI_EXPANDED,
        epi_design: DEFAULT_ED_EXPANDED,
        epi_freq: DEFAULT_EF_EXPANDED,
        epi_screen: DEFAULT_ES_EXPANDED,
        uni_tree: DEFAULT_UT_EXPANDED,
      });
      setSelectedByView({
        hypothesis: null,
        ci: null,
        epi_design: null,
        epi_freq: null,
        epi_screen: null,
        uni_tree: null,
      });
      setFitTrigger((v) => v + 1);
      showToast('已退出盲测刷题模式');
      return;
    }

    setQuizMode(true);
    if (discipline === 'unified') {
      startUnifiedQuizQuestion(0);
      showToast('已进入流统综合连环盲测：第 1 关选流行病学设计 → 第 2 关配医学统计方法！');
    } else if (discipline === 'stats') {
      const initialScope: QuizScope = activeView === 'ci' ? 'ci' : 'all';
      setQuizScope(initialScope);
      startStatsQuizQuestion(0, initialScope);
      showToast('已进入医学统计学盲测：请逐层点选蓝框候选节点！');
    } else {
      if (activeView === 'epi_bias') {
        setEpiQuizKind('bias');
        setBiasPickedId(null);
        showToast('已进入流行病学【偏倚抓虫挑战】：读方案揪出系统偏倚！');
      } else {
        const sc: EpiPathScope =
          activeView === 'epi_freq'
            ? 'epi_freq'
            : activeView === 'epi_screen'
              ? 'epi_screen'
              : 'all';
        setEpiQuizKind('path');
        setEpiPathScope(sc);
        startEpiPathQuestion(0, sc);
        showToast('已进入流行病学盲测（支持听题寻路 + 偏倚抓虫双模式）！');
      }
    }
  };

  const handleStatsQuizNodeClick = useCallback(
    (nodeId: string) => {
      const isCiQuiz = activeQuiz.targetView === 'ci';
      const qView: TreeViewId = isCiQuiz ? 'ci' : 'hypothesis';
      const cfg = TREE_CONFIGS[qView];
      const ignoreRoots = isCiQuiz ? ['ci_entry'] : ['ht_entry', 'ht_var_type'];

      if (quizCompleted) {
        const spec = cfg.nodeMap[nodeId];
        if (spec) setDrawerTarget({ kind: 'node', node: spec });
        return;
      }

      const stepIdx = quizSolvedSteps.length;
      const expectedNodeId = activeQuiz.targetPath[stepIdx];
      const expectedParentId = cfg.nodeMap[expectedNodeId]?.parentId;
      const clickedSpec = cfg.nodeMap[nodeId];
      if (!clickedSpec) return;

      if (
        ignoreRoots.includes(nodeId) ||
        quizSolvedSteps.includes(nodeId) ||
        cfg.convergeIds.includes(nodeId)
      ) {
        return;
      }

      if (nodeId === expectedNodeId) {
        const nextSolved = [...quizSolvedSteps, nodeId];
        setQuizSolvedSteps(nextSolved);
        setQuizWrongHint(null);
        setQuizWrongFlashId(null);

        if (nextSolved.length >= activeQuiz.targetPath.length) {
          setSelectedByView((prev) => ({ ...prev, [qView]: nodeId }));
          setQuizAttemptedCount((c) => c + 1);
          if (!quizHadMistake) {
            setQuizFirstTryCount((c) => c + 1);
            setQuizStreak((s) => s + 1);
          } else {
            setQuizStreak(0);
          }
          showToast('🎉 选法正确！完整因果闭环已点亮');
        } else {
          setExpandedByView((prev) => ({
            ...prev,
            [qView]: { ...prev[qView], [nodeId]: true },
          }));
        }
        setFitTrigger((v) => v + 1);
      } else {
        setQuizHadMistake(true);
        setQuizWrongFlashId(nodeId);
        window.setTimeout(() => setQuizWrongFlashId(null), 500);

        const hint =
          activeQuiz.wrongHints[nodeId] ||
          (clickedSpec.parentId !== expectedParentId
            ? `请先在当前蓝框候选层级（${cfg.nodeMap[expectedParentId ?? '']?.title ?? '当前分支'} 的子节点）中做选择！`
            : activeQuiz.defaultWrongHint);
        setQuizWrongHint(hint);
      }
    },
    [activeQuiz, quizCompleted, quizHadMistake, quizSolvedSteps, showToast]
  );

  const handleEpiQuizNodeClick = useCallback(
    (nodeId: string) => {
      const qView: EpiTreeView = activeEpiQuiz.targetView;
      const cfg = TREE_CONFIGS[qView];
      const ignoreRoots =
        qView === 'epi_design'
          ? ['ed_entry', 'ed_intervene']
          : qView === 'epi_freq'
            ? ['ef_entry']
            : ['es_entry'];

      if (epiQuizCompleted) {
        const spec = cfg.nodeMap[nodeId];
        if (spec) setDrawerTarget({ kind: 'node', node: spec });
        return;
      }

      const stepIdx = epiSolvedSteps.length;
      const expectedNodeId = activeEpiQuiz.targetPath[stepIdx];
      const expectedParentId = cfg.nodeMap[expectedNodeId]?.parentId;
      const clickedSpec = cfg.nodeMap[nodeId];
      if (!clickedSpec) return;

      if (
        ignoreRoots.includes(nodeId) ||
        epiSolvedSteps.includes(nodeId) ||
        cfg.convergeIds.includes(nodeId)
      ) {
        return;
      }

      if (nodeId === expectedNodeId) {
        const nextSolved = [...epiSolvedSteps, nodeId];
        setEpiSolvedSteps(nextSolved);
        setEpiWrongHint(null);
        setEpiWrongFlashId(null);

        if (nextSolved.length >= activeEpiQuiz.targetPath.length) {
          setSelectedByView((prev) => ({ ...prev, [qView]: nodeId }));
          setEpiAttemptedCount((c) => c + 1);
          if (!epiHadMistake) {
            setEpiFirstTryCount((c) => c + 1);
            setEpiStreak((s) => s + 1);
          } else {
            setEpiStreak(0);
          }
          showToast('🎉 寻路正确！流行病学决策闭环已点亮');
        } else {
          setExpandedByView((prev) => ({
            ...prev,
            [qView]: { ...prev[qView], [nodeId]: true },
          }));
        }
        setFitTrigger((v) => v + 1);
      } else {
        setEpiHadMistake(true);
        setEpiWrongFlashId(nodeId);
        window.setTimeout(() => setEpiWrongFlashId(null), 500);

        const hint =
          activeEpiQuiz.wrongHints[nodeId] ||
          (clickedSpec.parentId !== expectedParentId
            ? `请先在当前蓝框候选层级（${cfg.nodeMap[expectedParentId ?? '']?.title ?? '当前分支'} 的子节点）中做选择！`
            : activeEpiQuiz.defaultWrongHint);
        setEpiWrongHint(hint);
      }
    },
    [activeEpiQuiz, epiHadMistake, epiQuizCompleted, epiSolvedSteps, showToast]
  );

  const handleUnifiedQuizNodeClick = useCallback(
    (nodeId: string) => {
      const cfg = TREE_CONFIGS.uni_tree;
      const ignoreRoots = ['ut_entry', 'ut_epi_stage'];

      if (uniQuizCompleted) {
        const spec = cfg.nodeMap[nodeId];
        if (spec) setDrawerTarget({ kind: 'node', node: spec });
        return;
      }

      const stepIdx = uniSolvedSteps.length;
      const expectedNodeId = activeUniQuiz.targetPath[stepIdx];
      const expectedParentId = cfg.nodeMap[expectedNodeId]?.parentId;
      const clickedSpec = cfg.nodeMap[nodeId];
      if (!clickedSpec) return;

      if (
        ignoreRoots.includes(nodeId) ||
        uniSolvedSteps.includes(nodeId) ||
        cfg.convergeIds.includes(nodeId)
      ) {
        return;
      }

      if (nodeId === expectedNodeId) {
        const nextSolved = [...uniSolvedSteps, nodeId];
        setUniSolvedSteps(nextSolved);
        setUniWrongHint(null);
        setUniWrongFlashId(null);

        if (nextSolved.length >= activeUniQuiz.targetPath.length) {
          setSelectedByView((prev) => ({ ...prev, uni_tree: nodeId }));
          setUniAttemptedCount((c) => c + 1);
          if (!uniHadMistake) {
            setUniFirstTryCount((c) => c + 1);
            setUniStreak((s) => s + 1);
          } else {
            setUniStreak(0);
          }
          showToast('🎉 两关全对！流病设计 → 统计方法 → 双重核验闭环已点亮');
        } else {
          setExpandedByView((prev) => ({
            ...prev,
            uni_tree: { ...prev.uni_tree, [nodeId]: true },
          }));
        }
        setFitTrigger((v) => v + 1);
      } else {
        setUniHadMistake(true);
        setUniWrongFlashId(nodeId);
        window.setTimeout(() => setUniWrongFlashId(null), 500);

        const hint =
          activeUniQuiz.wrongHints[nodeId] ||
          (clickedSpec.parentId !== expectedParentId
            ? `请先在当前蓝框候选层级（${cfg.nodeMap[expectedParentId ?? '']?.title ?? '当前层级'} 的子节点）中做选择！`
            : activeUniQuiz.defaultWrongHint);
        setUniWrongHint(hint);
      }
    },
    [activeUniQuiz, showToast, uniHadMistake, uniQuizCompleted, uniSolvedSteps]
  );

  // Active tree config when on a canvas view
  const activeTreeId: TreeViewId | null = isTreeView(activeView) ? activeView : null;
  const activeTreeCfg = activeTreeId ? TREE_CONFIGS[activeTreeId] : null;
  const curSelectedId = activeTreeId ? selectedByView[activeTreeId] : null;
  const curExpanded = activeTreeId ? expandedByView[activeTreeId] : {};

  const activeConvergenceProfile = useMemo<DynamicConvergenceProfile>(() => {
    if (!activeTreeCfg) return HT_DEFAULT_PROFILE;
    const sel = curSelectedId ? activeTreeCfg.nodeMap[curSelectedId] : undefined;
    return sel?.convergenceProfile ?? activeTreeCfg.defaultProfile;
  }, [activeTreeCfg, curSelectedId]);

  const isStatsQuizCanvas =
    quizMode && discipline === 'stats' && activeView === activeQuiz.targetView;
  const isEpiPathQuizCanvas =
    quizMode &&
    discipline === 'epi' &&
    epiQuizKind === 'path' &&
    activeView === activeEpiQuiz.targetView;
  const isUniQuizCanvas =
    quizMode && discipline === 'unified' && activeView === 'uni_tree';
  const isActiveCanvasQuiz = isStatsQuizCanvas || isEpiPathQuizCanvas || isUniQuizCanvas;

  const highlightNodeIds = useMemo(() => {
    if (isStatsQuizCanvas) {
      const cfg = TREE_CONFIGS[activeQuiz.targetView];
      if (quizCompleted) {
        const leaf = activeQuiz.targetPath[activeQuiz.targetPath.length - 1];
        return computeCausalPath(leaf, cfg.nodeMap, cfg.convergeIds);
      }
      if (quizSolvedSteps.length === 0) return new Set<string>();
      const prefix =
        activeQuiz.targetView === 'ci' ? ['ci_entry'] : ['ht_entry', 'ht_var_type'];
      return new Set<string>([...prefix, ...quizSolvedSteps]);
    }
    if (isEpiPathQuizCanvas) {
      const cfg = TREE_CONFIGS[activeEpiQuiz.targetView];
      if (epiQuizCompleted) {
        const leaf = activeEpiQuiz.targetPath[activeEpiQuiz.targetPath.length - 1];
        return computeCausalPath(leaf, cfg.nodeMap, cfg.convergeIds);
      }
      if (epiSolvedSteps.length === 0) return new Set<string>();
      const prefix =
        activeEpiQuiz.targetView === 'epi_design'
          ? ['ed_entry', 'ed_intervene']
          : activeEpiQuiz.targetView === 'epi_freq'
            ? ['ef_entry']
            : ['es_entry'];
      return new Set<string>([...prefix, ...epiSolvedSteps]);
    }
    if (isUniQuizCanvas) {
      const cfg = TREE_CONFIGS.uni_tree;
      if (uniQuizCompleted) {
        const leaf = activeUniQuiz.targetPath[activeUniQuiz.targetPath.length - 1];
        return computeCausalPath(leaf, cfg.nodeMap, cfg.convergeIds);
      }
      if (uniSolvedSteps.length === 0) return new Set<string>();
      return new Set<string>(['ut_entry', 'ut_epi_stage', ...uniSolvedSteps]);
    }
    if (!activeTreeCfg || !curSelectedId) return new Set<string>();
    return computeCausalPath(curSelectedId, activeTreeCfg.nodeMap, activeTreeCfg.convergeIds);
  }, [
    activeEpiQuiz,
    activeQuiz,
    activeTreeCfg,
    activeUniQuiz,
    curSelectedId,
    epiQuizCompleted,
    epiSolvedSteps,
    isEpiPathQuizCanvas,
    isStatsQuizCanvas,
    isUniQuizCanvas,
    quizCompleted,
    quizSolvedSteps,
    uniQuizCompleted,
    uniSolvedSteps,
  ]);

  const syllabusDimIds = useMemo(() => {
    const dim = new Set<string>();
    if (!activeTreeCfg || syllabusFilter === 'all') return dim;
    for (const n of activeTreeCfg.nodes) {
      if (syllabusFilter === 'master' && n.level !== 'master') dim.add(n.id);
      else if (syllabusFilter === 'mf' && n.level === 'know') dim.add(n.id);
    }
    return dim;
  }, [activeTreeCfg, syllabusFilter]);

  const quizNextParentId = useMemo(() => {
    if (isStatsQuizCanvas && !quizCompleted) {
      const cfg = TREE_CONFIGS[activeQuiz.targetView];
      const nextTargetId = activeQuiz.targetPath[quizSolvedSteps.length];
      return cfg.nodeMap[nextTargetId]?.parentId ?? null;
    }
    if (isEpiPathQuizCanvas && !epiQuizCompleted) {
      const cfg = TREE_CONFIGS[activeEpiQuiz.targetView];
      const nextTargetId = activeEpiQuiz.targetPath[epiSolvedSteps.length];
      return cfg.nodeMap[nextTargetId]?.parentId ?? null;
    }
    if (isUniQuizCanvas && !uniQuizCompleted) {
      const cfg = TREE_CONFIGS.uni_tree;
      const nextTargetId = activeUniQuiz.targetPath[uniSolvedSteps.length];
      return cfg.nodeMap[nextTargetId]?.parentId ?? null;
    }
    return null;
  }, [
    activeEpiQuiz,
    activeQuiz,
    activeUniQuiz,
    epiQuizCompleted,
    epiSolvedSteps,
    isEpiPathQuizCanvas,
    isStatsQuizCanvas,
    isUniQuizCanvas,
    quizCompleted,
    quizSolvedSteps,
    uniQuizCompleted,
    uniSolvedSteps,
  ]);

  const { rfNodes, rfEdges } = useMemo(() => {
    if (!activeTreeCfg) return { rfNodes: [], rfEdges: [] };
    return buildVerticalDiamondGraph({
      nodes: activeTreeCfg.nodes,
      nodeMap: activeTreeCfg.nodeMap,
      expanded: curExpanded,
      convergeIds: activeTreeCfg.convergeIds,
      selectedNodeId: curSelectedId,
      highlightNodeIds,
      syllabusDimIds,
      searchHitId: searchHitNodeId,
      convergenceProfile: activeConvergenceProfile,
      quizMode: isActiveCanvasQuiz,
      quizSolvedIds: new Set(
        isUniQuizCanvas
          ? uniSolvedSteps
          : isEpiPathQuizCanvas
            ? epiSolvedSteps
            : quizSolvedSteps
      ),
      quizNextParentId,
      quizWrongNodeId: isUniQuizCanvas
        ? uniWrongFlashId
        : isEpiPathQuizCanvas
          ? epiWrongFlashId
          : quizWrongFlashId,
    });
  }, [
    activeConvergenceProfile,
    activeTreeCfg,
    curExpanded,
    curSelectedId,
    epiSolvedSteps,
    epiWrongFlashId,
    highlightNodeIds,
    isActiveCanvasQuiz,
    isEpiPathQuizCanvas,
    isUniQuizCanvas,
    quizNextParentId,
    quizSolvedSteps,
    quizWrongFlashId,
    searchHitNodeId,
    syllabusDimIds,
    uniSolvedSteps,
    uniWrongFlashId,
  ]);

  const handleToggleExpand = useCallback(
    (nodeId: string) => {
      if (!activeTreeId || !activeTreeCfg) return;
      const map = activeTreeCfg.nodeMap;
      setExpandedByView((allPrev) => {
        const prev = allPrev[activeTreeId];
        const isOpen = !!prev[nodeId];
        if (isOpen) {
          return { ...allPrev, [activeTreeId]: collapseSubtree(nodeId, map, prev) };
        }
        let next = { ...prev, [nodeId]: true };
        if (accordionMode) {
          if (activeTreeId === 'hypothesis') {
            if (nodeId === 'ht_quant') next = collapseSubtree('ht_qual', map, next);
            else if (nodeId === 'ht_qual') next = collapseSubtree('ht_quant', map, next);
            else if (nodeId === 'ht_chi_2x2') next = collapseSubtree('ht_mcnemar', map, next);
            else if (nodeId === 'ht_mcnemar') next = collapseSubtree('ht_chi_2x2', map, next);
          } else if (activeTreeId === 'epi_design') {
            if (nodeId === 'ed_obs') next = collapseSubtree('ed_exp', map, next);
            else if (nodeId === 'ed_exp') next = collapseSubtree('ed_obs', map, next);
            else if (nodeId === 'ed_cohort') next = collapseSubtree('ed_cc', map, next);
            else if (nodeId === 'ed_cc') next = collapseSubtree('ed_cohort', map, next);
          } else if (activeTreeId === 'uni_tree') {
            const utCats = [
              'ut_desc_design',
              'ut_cohort_design',
              'ut_cc_design',
              'ut_rct_design',
              'ut_screen_design',
            ];
            if (utCats.includes(nodeId)) {
              for (const other of utCats) {
                if (other !== nodeId) next = collapseSubtree(other, map, next);
              }
            }
          }
        }
        return { ...allPrev, [activeTreeId]: next };
      });
    },
    [accordionMode, activeTreeCfg, activeTreeId]
  );

  const handleOpenValidatorPreset = useCallback((preset?: PresetKey) => {
    if (preset) {
      setValidatorPreset(preset);
      setValidatorPresetNonce((v) => v + 1);
    }
    setValidatorOpen(true);
  }, []);

  const handleOpenEpiValidatorPreset = useCallback((preset?: string) => {
    if (preset) {
      setEpiValidatorPreset(preset as EpiPresetKey);
      setEpiValidatorNonce((v) => v + 1);
    }
    setEpiValidatorOpen(true);
  }, []);

  const handleOpenAux = useCallback((topicId: string, parentNode?: TreeNodeSpec) => {
    const topic = ALL_AUX_TOPICS[topicId];
    if (!topic) return;
    setDrawerTarget({ kind: 'aux', topic, parentNode });
  }, []);

  const handleCanvasNodeClick = useCallback(
    (nodeId: string) => {
      if (isStatsQuizCanvas) {
        handleStatsQuizNodeClick(nodeId);
        return;
      }
      if (isEpiPathQuizCanvas) {
        handleEpiQuizNodeClick(nodeId);
        return;
      }
      if (isUniQuizCanvas) {
        handleUnifiedQuizNodeClick(nodeId);
        return;
      }
      if (!activeTreeId || !activeTreeCfg) return;
      const spec = activeTreeCfg.nodeMap[nodeId];
      if (!spec) return;

      setSelectedByView((prev) => ({ ...prev, [activeTreeId]: nodeId }));
      if (spec.isTerminalMethod) {
        showToast(`已高亮因果闭环：${spec.title} → 下方汇流卡已同步公式与要点`);
      }
      setDrawerTarget({ kind: 'node', node: spec });
    },
    [
      activeTreeCfg,
      activeTreeId,
      handleEpiQuizNodeClick,
      handleStatsQuizNodeClick,
      handleUnifiedQuizNodeClick,
      isEpiPathQuizCanvas,
      isStatsQuizCanvas,
      isUniQuizCanvas,
      showToast,
    ]
  );

  const inlineBranchAnchorId = useMemo(() => {
    if (!isWideCanvas || !activeTreeCfg || !drawerTarget) return null;
    const candidateId =
      drawerTarget.kind === 'node'
        ? drawerTarget.node.id
        : drawerTarget.parentNode?.id ?? drawerTarget.topic.anchorNodeId;
    return rfNodes.some((n) => n.id === candidateId) ? candidateId : null;
  }, [activeTreeCfg, drawerTarget, isWideCanvas, rfNodes]);

  const showFallbackDrawer = !!drawerTarget && !inlineBranchAnchorId;

  const canvasCallbacks = useMemo<CanvasCallbacks>(
    () => ({
      onNodeClick: handleCanvasNodeClick,
      onPaneClick: () => setDrawerTarget(null),
      onToggleExpand: handleToggleExpand,
      onOpenAux: (topicId, sourceNodeId) => {
        const pid = sourceNodeId ?? curSelectedId;
        const parentNode = pid && activeTreeCfg ? activeTreeCfg.nodeMap[pid] : undefined;
        if (sourceNodeId && activeTreeId) {
          setSelectedByView((prev) => ({ ...prev, [activeTreeId]: sourceNodeId }));
        }
        handleOpenAux(topicId, parentNode);
      },
      onOpenDetail: (nodeId) => {
        const spec = activeTreeCfg?.nodeMap[nodeId];
        if (spec) {
          if (activeTreeId) {
            setSelectedByView((prev) => ({ ...prev, [activeTreeId]: nodeId }));
          }
          setDrawerTarget({ kind: 'node', node: spec });
        }
      },
      onOpenValidatorPreset: handleOpenValidatorPreset,
      onOpenEpiValidatorPreset: handleOpenEpiValidatorPreset,
      onOpenPowerSim: openStatsSimulator,
      onOpenEpiSim: openEpiSimulator,
      onSwitchView: handleChangeView,
      onCrossLink: handleCrossLink,
      maskMode,
      quizMode: isActiveCanvasQuiz,
      activeBranchAnchorId: inlineBranchAnchorId,
    }),
    [
      activeTreeCfg,
      activeTreeId,
      curSelectedId,
      handleCanvasNodeClick,
      handleChangeView,
      handleCrossLink,
      handleOpenAux,
      handleOpenEpiValidatorPreset,
      handleOpenValidatorPreset,
      handleToggleExpand,
      inlineBranchAnchorId,
      isActiveCanvasQuiz,
      maskMode,
      openEpiSimulator,
      openStatsSimulator,
    ]
  );

  const canvasNodes = useMemo(() => {
    if (!inlineBranchAnchorId || !drawerTarget) return rfNodes;
    const anchorRf = rfNodes.find((n) => n.id === inlineBranchAnchorId);
    if (!anchorRf) return rfNodes;
    const anchorW = (anchorRf.style?.width as number) || anchorRf.initialWidth || 332;
    const anchorH = anchorRf.initialHeight || 200;
    const topOffset = 20;

    const elevatedNodes = rfNodes.map((n) =>
      n.id === inlineBranchAnchorId ? { ...n, zIndex: 55 } : n
    );

    const branchNode = {
      id: DETAIL_BRANCH_NODE_ID,
      type: 'detailBranchGroup',
      position: {
        x: anchorRf.position.x + anchorW,
        y: anchorRf.position.y - topOffset,
      },
      zIndex: 60,
      draggable: false,
      selectable: false,
      focusable: false,
      data: {
        anchorNodeId: inlineBranchAnchorId,
        anchorEstimatedHeight: anchorH,
        topOffset,
        discipline,
        target: drawerTarget,
        maskMode,
        onClose: () => setDrawerTarget(null),
        onSelectAux: (tid: string, parentNode?: TreeNodeSpec) =>
          handleOpenAux(tid, parentNode),
        onBackToNode: (node: TreeNodeSpec) => setDrawerTarget({ kind: 'node', node }),
        onOpenValidatorPreset: handleOpenValidatorPreset,
        onOpenEpiValidatorPreset: handleOpenEpiValidatorPreset,
        onOpenPowerSim: openStatsSimulator,
        onOpenEpiSim: openEpiSimulator,
        onCrossLink: handleCrossLink,
      } as DetailBranchNodeData,
    };

    return [...elevatedNodes, branchNode];
  }, [
    discipline,
    drawerTarget,
    handleCrossLink,
    handleOpenAux,
    handleOpenEpiValidatorPreset,
    handleOpenValidatorPreset,
    inlineBranchAnchorId,
    maskMode,
    openEpiSimulator,
    openStatsSimulator,
    rfNodes,
  ]);

  const jumpToQuickLeaf = (leafId: string) => {
    if (!activeTreeId || !activeTreeCfg) return;
    setExpandedByView((allPrev) => {
      let base = accordionMode
        ? { ...activeTreeCfg.defaultExpanded }
        : { ...allPrev[activeTreeId] };
      base = expandAncestors(leafId, activeTreeCfg.nodeMap, base);
      return { ...allPrev, [activeTreeId]: base };
    });
    setSelectedByView((prev) => ({ ...prev, [activeTreeId]: leafId }));
    const spec = activeTreeCfg.nodeMap[leafId];
    if (spec) showToast(`已推演完整闭环：${spec.title}`);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#F4F7FA]">
      <TopCommandBar
        discipline={discipline}
        onChangeDiscipline={(d) => handleChangeDiscipline(d)}
        activeView={activeView}
        onChangeView={handleChangeView}
        syllabusFilter={syllabusFilter}
        onChangeSyllabus={(f) => {
          setSyllabusFilter(f);
          showToast(
            f === 'master'
              ? '严格对齐 2022 大纲：仅高亮【掌握】核心考点'
              : f === 'mf'
                ? '严格对齐 2022 大纲：高亮【掌握 + 熟悉】考点'
                : '已恢复全量考纲视图（掌握 / 熟悉 / 了解）'
          );
        }}
        accordionMode={accordionMode}
        onToggleAccordion={() => {
          setAccordionMode((v) => {
            showToast(!v ? '互斥聚焦已开：展开一侧自动收起另一侧' : '互斥聚焦已关：可同时展开两侧');
            return !v;
          });
        }}
        scrollMode={scrollMode}
        onToggleScrollMode={() => {
          setScrollMode((prev) => {
            const next: CanvasScrollMode = prev === 'zoom' ? 'pan' : 'zoom';
            try {
              window.localStorage.setItem('medstats_scroll_mode_v2', next);
            } catch {
              // ignore
            }
            showToast(
              next === 'zoom'
                ? '已切为「滚轮:缩放」：滚轮直接缩放、左键拖拽平移、触控板双指捏合缩放'
                : '已切为「触控/滚轮:平移」：双指滑动/滚轮平移、双指捏合或 Ctrl+滚轮缩放'
            );
            return next;
          });
        }}
        maskMode={maskMode}
        onToggleMask={() => {
          setMaskMode((v) => {
            showToast(!v ? '公式遮罩已开启：悬停或点击公式原地翻牌' : '已退出公式遮罩模式');
            return !v;
          });
        }}
        quizMode={quizMode}
        onToggleQuiz={handleToggleQuiz}
        searchInputRef={searchInputRef}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchHitLabel={
          searchResults.length ? `${searchIdx + 1}/${searchResults.length}` : '0/0'
        }
        onSearchNext={handleSearchNext}
        hasActiveHighlight={!!curSelectedId}
        onClearHighlight={() => {
          if (activeTreeId) {
            setSelectedByView((prev) => ({ ...prev, [activeTreeId]: null }));
          }
          setSearchHitNodeId(null);
        }}
        onExpandAll={() => {
          if (!activeTreeId || !activeTreeCfg) return;
          setExpandedByView((prev) => ({
            ...prev,
            [activeTreeId]: getAllExpanded(activeTreeCfg.nodes),
          }));
          setFitTrigger((t) => t + 1);
          showToast('已展开全部层级，自动重新排版防重叠');
        }}
        onCollapseDefault={() => {
          if (!activeTreeId || !activeTreeCfg) return;
          setExpandedByView((prev) => ({
            ...prev,
            [activeTreeId]: activeTreeCfg.defaultExpanded,
          }));
          setSelectedByView((prev) => ({ ...prev, [activeTreeId]: null }));
          setFitTrigger((t) => t + 1);
          showToast('已收起至清爽默认层级');
        }}
        onFitView={() => setFitTrigger((t) => t + 1)}
        onOpenValidator={() =>
          discipline === 'epi' ? setEpiValidatorOpen(true) : setValidatorOpen(true)
        }
        onOpenStatsValidator={() => setValidatorOpen(true)}
        onOpenEpiValidator={() => setEpiValidatorOpen(true)}
        onOpenPowerSim={() =>
          discipline === 'epi' ? openEpiSimulator() : openStatsSimulator()
        }
        onOpenHelp={() => setHelpOpen(true)}
      />

      {/* Slim Quick Deduction Chips Bar (Single swipeable row on phone/tablet; wraps cleanly on xl+ desktop!) */}
      {activeTreeCfg && !quizMode && (
        <div className="relative z-20 bg-white/90 border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto xl:flex-wrap xl:overflow-x-visible slim-scroll shrink-0">
          <span className="text-[10.5px] font-extrabold text-slate-500 whitespace-nowrap shrink-0">
            {activeTreeCfg.quickBarLabel}
          </span>
          {activeTreeCfg.terminalIds.map((id) => {
            const sp = activeTreeCfg.nodeMap[id];
            const active = curSelectedId === id;
            const shortTitle = sp.title
              .replace(/（.*）/g, '')
              .replace(/\(.*\)/g, '')
              .replace('配对 McNemar ', 'McNemar ');
            return (
              <button
                key={id}
                type="button"
                onClick={() => jumpToQuickLeaf(id)}
                className={`rounded-full border px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap transition-all shrink-0 ${
                  active
                    ? 'bg-[#B91C3A] text-white border-[#B91C3A] shadow-xs'
                    : sp.theme === 'quant'
                      ? 'bg-indigo-50/70 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                      : sp.theme === 'qual'
                        ? 'bg-orange-50/70 text-orange-900 border-orange-200 hover:bg-orange-100'
                        : sp.theme === 'warn'
                          ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                          : 'bg-teal-50/80 text-teal-900 border-teal-200 hover:bg-teal-100'
                }`}
              >
                {shortTitle}
              </button>
            );
          })}
        </div>
      )}

      {/* Blind Quiz HUD: MedStats vs Epidemiology Dual Mode */}
      {quizMode && discipline === 'stats' && (
        <BlindQuizBar
          scope={quizScope}
          onChangeScope={(sc) => {
            setQuizScope(sc);
            startStatsQuizQuestion(0, sc);
          }}
          question={activeQuiz}
          questionIndex={safeQuizIdx}
          totalQuestions={filteredQuizList.length}
          solvedSteps={quizSolvedSteps}
          isCompleted={quizCompleted}
          wrongFeedback={quizWrongHint}
          firstTryCorrectCount={quizFirstTryCount}
          attemptedCount={quizAttemptedCount}
          streak={quizStreak}
          onNext={() => startStatsQuizQuestion((safeQuizIdx + 1) % filteredQuizList.length)}
          onRandom={() => {
            let next = Math.floor(Math.random() * filteredQuizList.length);
            if (next === safeQuizIdx && filteredQuizList.length > 1) {
              next = (next + 1) % filteredQuizList.length;
            }
            startStatsQuizQuestion(next);
          }}
          onExit={handleToggleQuiz}
          onOpenValidatorPreset={handleOpenValidatorPreset}
        />
      )}

      {quizMode && discipline === 'epi' && (
        <EpiBlindQuizBar
          quizKind={epiQuizKind}
          onChangeQuizKind={(k) => {
            setEpiQuizKind(k);
            if (k === 'path') {
              startEpiPathQuestion(safeEpiPathIdx);
            } else {
              setBiasPickedId(null);
            }
          }}
          pathScope={epiPathScope}
          onChangePathScope={(sc) => {
            setEpiPathScope(sc);
            startEpiPathQuestion(0, sc);
          }}
          pathQuestion={activeEpiQuiz}
          pathIndex={safeEpiPathIdx}
          pathTotal={filteredEpiQuizList.length}
          solvedSteps={epiSolvedSteps}
          pathCompleted={epiQuizCompleted}
          pathWrongFeedback={epiWrongHint}
          firstTryCorrect={epiFirstTryCount}
          attempted={epiAttemptedCount}
          streak={epiStreak}
          onPathNext={() =>
            startEpiPathQuestion((safeEpiPathIdx + 1) % filteredEpiQuizList.length)
          }
          onPathRandom={() => {
            let next = Math.floor(Math.random() * filteredEpiQuizList.length);
            if (next === safeEpiPathIdx && filteredEpiQuizList.length > 1) {
              next = (next + 1) % filteredEpiQuizList.length;
            }
            startEpiPathQuestion(next);
          }}
          onOpenEpiPreset={(p) => handleOpenEpiValidatorPreset(p)}
          biasQuestion={activeBiasQuestion}
          biasIndex={safeBiasIdx}
          biasTotal={BIAS_SPOTTER_BANK.length}
          biasPickedId={biasPickedId}
          biasCorrectCount={biasCorrectCount}
          biasAttempted={biasAttemptedCount}
          onPickBiasOption={(optId) => {
            if (biasPickedId !== null) return;
            setBiasPickedId(optId);
            setBiasAttemptedCount((c) => c + 1);
            if (optId === activeBiasQuestion.correctOptionId) {
              setBiasCorrectCount((c) => c + 1);
              showToast('🐛 抓虫命中！看下方控制对策巩固记忆');
            }
          }}
          onBiasNext={() => {
            setBiasPickedId(null);
            setBiasIdx((i) => (i + 1) % BIAS_SPOTTER_BANK.length);
          }}
          onBiasRandom={() => {
            setBiasPickedId(null);
            let next = Math.floor(Math.random() * BIAS_SPOTTER_BANK.length);
            if (next === safeBiasIdx && BIAS_SPOTTER_BANK.length > 1) {
              next = (next + 1) % BIAS_SPOTTER_BANK.length;
            }
            setBiasIdx(next);
          }}
          onExit={handleToggleQuiz}
        />
      )}

      {quizMode && discipline === 'unified' && (
        <UnifiedBlindQuizBar
          question={activeUniQuiz}
          questionIndex={safeUniQuizIdx}
          totalQuestions={UNIFIED_QUIZ_BANK.length}
          solvedSteps={uniSolvedSteps}
          isCompleted={uniQuizCompleted}
          wrongFeedback={uniWrongHint}
          firstTryCorrect={uniFirstTryCount}
          attempted={uniAttemptedCount}
          streak={uniStreak}
          onNext={() =>
            startUnifiedQuizQuestion((safeUniQuizIdx + 1) % UNIFIED_QUIZ_BANK.length)
          }
          onRandom={() => {
            let next = Math.floor(Math.random() * UNIFIED_QUIZ_BANK.length);
            if (next === safeUniQuizIdx && UNIFIED_QUIZ_BANK.length > 1) {
              next = (next + 1) % UNIFIED_QUIZ_BANK.length;
            }
            startUnifiedQuizQuestion(next);
          }}
          onExit={handleToggleQuiz}
          onOpenStatsPreset={(p) => handleOpenValidatorPreset(p)}
          onOpenEpiPreset={(p) => handleOpenEpiValidatorPreset(p)}
        />
      )}

      {/* Main Stage */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <main className="flex-1 min-w-0 h-full relative">
          {activeView === 'equivalence' ? (
            <EquivalenceWorkbench
              maskMode={maskMode}
              onOpenValidatorPreset={handleOpenValidatorPreset}
              onOpenAux={(tid) => handleOpenAux(tid)}
            />
          ) : activeView === 'epi_bias' ? (
            <EpiBiasWorkbench
              onJumpToNode={handleJumpToNode}
              onOpenConfoundingSim={() => openEpiSimulator('confounding')}
              onOpenScreeningSim={() => openEpiSimulator('screening_roc')}
              onOpenUnifiedBridge={() => handleChangeDiscipline('unified', 'uni_bridge')}
            />
          ) : activeView === 'uni_bridge' ? (
            <UnifiedBridgeWorkbench
              maskMode={maskMode}
              onJumpToNode={handleJumpToNode}
              onSwitchUnifiedView={(v) => handleChangeView(v)}
              onOpenStatsValidator={(p) => handleOpenValidatorPreset(p)}
              onOpenEpiValidator={(p) => handleOpenEpiValidatorPreset(p)}
            />
          ) : activeView === 'uni_cases' ? (
            <UnifiedCasesWorkbench
              maskMode={maskMode}
              onJumpToNode={handleJumpToNode}
              onOpenStatsPreset={(p) => handleOpenValidatorPreset(p)}
              onOpenEpiPreset={(p) => handleOpenEpiValidatorPreset(p)}
            />
          ) : (
            <DecisionCanvas
              nodes={canvasNodes}
              edges={rfEdges}
              fitTrigger={fitTrigger}
              focusNodeId={focusNodeId}
              focusNonce={focusNonce}
              scrollMode={scrollMode}
              keyboardActive={
                !validatorOpen &&
                !epiValidatorOpen &&
                !powerSimOpen &&
                !epiSimOpen &&
                !helpOpen
              }
              drawerOpen={showFallbackDrawer}
              callbacks={canvasCallbacks}
            />
          )}
        </main>

        <DetailDrawer
          discipline={discipline}
          target={showFallbackDrawer ? drawerTarget : null}
          maskMode={maskMode}
          onClose={() => setDrawerTarget(null)}
          onSelectAux={(tid, parentNode) => handleOpenAux(tid, parentNode)}
          onBackToNode={(node) => setDrawerTarget({ kind: 'node', node })}
          onOpenValidatorPreset={handleOpenValidatorPreset}
          onOpenEpiValidatorPreset={handleOpenEpiValidatorPreset}
          onOpenPowerSim={openStatsSimulator}
          onOpenEpiSim={openEpiSimulator}
          onCrossLink={handleCrossLink}
        />
      </div>

      {/* MedStats 6-Mode Validator + SPSS Modal */}
      <ValidatorModal
        open={validatorOpen}
        initialPreset={validatorPreset}
        presetNonce={validatorPresetNonce}
        onClose={() => setValidatorOpen(false)}
        onNotify={showToast}
      />

      {/* Epidemiology 6-Mode Validator Modal */}
      <EpiValidatorModal
        open={epiValidatorOpen}
        initialPreset={epiValidatorPreset}
        presetNonce={epiValidatorNonce}
        onClose={() => setEpiValidatorOpen(false)}
        onNotify={showToast}
        onOpenSim={openEpiSimulator}
      />

      {/* MedStats Simulator Modal */}
      <PowerSimulatorModal
        open={powerSimOpen}
        initialTab={powerSimTab}
        tabNonce={powerSimNonce}
        onClose={() => setPowerSimOpen(false)}
      />

      {/* Epidemiology Dual Visual Simulator Modal */}
      <EpiSimulatorModal
        open={epiSimOpen}
        initialTab={epiSimTab}
        tabNonce={epiSimNonce}
        onClose={() => setEpiSimOpen(false)}
      />

      {/* Help Modal */}
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {/* Toast */}
      {toastMsg && (
        <div className="fixed left-1/2 bottom-6 -translate-x-1/2 z-50 rounded-full bg-[#0F233C]/95 text-white px-4 py-2 text-xs font-bold shadow-xl pointer-events-none">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
