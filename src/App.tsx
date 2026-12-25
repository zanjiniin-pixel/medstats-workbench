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
import type {
  DynamicConvergenceProfile,
  SyllabusFilter,
  TreeNodeSpec,
  WorkbenchView,
} from './data/types';
import { buildVerticalDiamondGraph, computeCausalPath } from './layout/dagreLayout';
import type { PresetKey } from './stats/presets';
import { TopCommandBar } from './components/TopCommandBar';
import {
  DecisionCanvas,
  type CanvasCallbacks,
  type CanvasScrollMode,
} from './components/DecisionCanvas';
import { EquivalenceWorkbench } from './components/EquivalenceWorkbench';
import { DetailDrawer, type DrawerTarget } from './components/DetailDrawer';
import { ValidatorModal } from './components/ValidatorModal';
import { PowerSimulatorModal, type SimulatorTab } from './components/PowerSimulatorModal';
import { BlindQuizBar, type QuizScope } from './components/BlindQuizBar';
import { HelpModal } from './components/HelpModal';

interface SearchResultItem {
  kind: 'node' | 'aux';
  view: WorkbenchView;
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

export default function App() {
  const [activeView, setActiveView] = useState<WorkbenchView>('hypothesis');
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
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Expansion state per tree view
  const [htExpanded, setHtExpanded] = useState<Record<string, boolean>>(DEFAULT_HT_EXPANDED);
  const [ciExpanded, setCiExpanded] = useState<Record<string, boolean>>(DEFAULT_CI_EXPANDED);

  // Active selected path per tree view
  const [htSelectedId, setHtSelectedId] = useState<string | null>(null);
  const [ciSelectedId, setCiSelectedId] = useState<string | null>(null);

  // Canvas fit/focus triggers
  const [fitTrigger, setFitTrigger] = useState<number>(1);
  const [focusNodeId, setFocusNodeId] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState<number>(0);

  // Right detail drawer & modals
  const [drawerTarget, setDrawerTarget] = useState<DrawerTarget | null>(null);
  const [validatorOpen, setValidatorOpen] = useState<boolean>(false);
  const [validatorPreset, setValidatorPreset] = useState<PresetKey | null>(null);
  const [validatorPresetNonce, setValidatorPresetNonce] = useState<number>(0);
  const [powerSimOpen, setPowerSimOpen] = useState<boolean>(false);
  const [powerSimTab, setPowerSimTab] = useState<SimulatorTab>('power');
  const [powerSimNonce, setPowerSimNonce] = useState<number>(0);
  const [helpOpen, setHelpOpen] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchIdx, setSearchIdx] = useState<number>(0);
  const [searchHitNodeId, setSearchHitNodeId] = useState<string | null>(null);

  // Blind Quiz Mode state (supports Hypothesis Testing + Parameter Estimation!)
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

  // Global keyboard shortcuts (layered Esc dismissal + search focus + view switch + fit + mask)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K / Cmd+K focuses search from anywhere
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (e.key === 'Escape') {
        // Strictly close only the top-most active layer
        if (helpOpen) {
          setHelpOpen(false);
          return;
        }
        if (validatorOpen) {
          setValidatorOpen(false);
          return;
        }
        if (powerSimOpen) {
          setPowerSimOpen(false);
          return;
        }
        if (drawerTarget) {
          setDrawerTarget(null);
          setFitTrigger((t) => t + 1);
          return;
        }
        if (htSelectedId || ciSelectedId || searchHitNodeId) {
          setHtSelectedId(null);
          setCiSelectedId(null);
          setSearchHitNodeId(null);
        }
        return;
      }

      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const modalOpen = helpOpen || validatorOpen || powerSimOpen;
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
        if (quizMode) setQuizMode(false);
        setActiveView('hypothesis');
        setDrawerTarget(null);
        setFitTrigger((t) => t + 1);
        return;
      }
      if (e.key === '2') {
        if (quizMode) setQuizMode(false);
        setActiveView('ci');
        setDrawerTarget(null);
        setFitTrigger((t) => t + 1);
        return;
      }
      if (e.key === '3') {
        if (quizMode) setQuizMode(false);
        setActiveView('equivalence');
        setDrawerTarget(null);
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
    helpOpen,
    validatorOpen,
    powerSimOpen,
    drawerTarget,
    htSelectedId,
    ciSelectedId,
    searchHitNodeId,
    quizMode,
    showToast,
  ]);

  const openSimulator = useCallback((tab?: SimulatorTab) => {
    const targetTab: SimulatorTab = tab ?? (activeView === 'ci' ? 'ci_precision' : 'power');
    setPowerSimTab(targetTab);
    setPowerSimNonce((v) => v + 1);
    setPowerSimOpen(true);
  }, [activeView]);

  // Full-text search across View 1 + View 2 + all 14 decoupled aux topics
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

    for (const n of HYPOTHESIS_NODES) {
      if (matchNode(n)) hits.push({ kind: 'node', view: 'hypothesis', nodeId: n.id });
    }
    for (const n of CI_NODES) {
      if (matchNode(n)) hits.push({ kind: 'node', view: 'ci', nodeId: n.id });
    }
    for (const aux of AUX_TOPIC_LIST) {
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
          view: aux.anchorView,
          nodeId: aux.anchorNodeId,
          auxId: aux.id,
        });
      }
    }
    return hits;
  }, [searchQuery]);

  const jumpToSearchHit = useCallback((item: SearchResultItem) => {
    setQuizMode(false);
    setActiveView(item.view);
    setSearchHitNodeId(item.nodeId);
    if (item.view === 'hypothesis') {
      setHtExpanded((prev) => expandAncestors(item.nodeId, HYPOTHESIS_NODE_MAP, prev));
      setHtSelectedId(item.nodeId);
    } else if (item.view === 'ci') {
      setCiExpanded((prev) => expandAncestors(item.nodeId, CI_NODE_MAP, prev));
      setCiSelectedId(item.nodeId);
    }
    setFocusNodeId(item.nodeId);
    setFocusNonce((v) => v + 1);
    if (item.kind === 'aux' && item.auxId && AUX_TOPICS[item.auxId]) {
      setDrawerTarget({ kind: 'aux', topic: AUX_TOPICS[item.auxId] });
    }
  }, []);

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setSearchIdx(0);
    if (!q.trim()) {
      setSearchHitNodeId(null);
    }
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

  // Filtered Blind Quiz pool
  const filteredQuizList = useMemo(() => {
    if (quizScope === 'all') return QUIZ_BANK;
    return QUIZ_BANK.filter((q) => q.targetView === quizScope);
  }, [quizScope]);

  const safeQuizIdx = quizIdx % Math.max(1, filteredQuizList.length);
  const activeQuiz = filteredQuizList[safeQuizIdx] ?? QUIZ_BANK[0];
  const quizCompleted = quizMode && quizSolvedSteps.length >= activeQuiz.targetPath.length;

  const startQuizQuestion = useCallback(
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
      setHtSelectedId(null);
      setCiSelectedId(null);
      setActiveView(q.targetView);

      if (q.targetView === 'hypothesis') {
        setHtExpanded({
          ht_entry: true,
          ht_var_type: true,
          ht_quant: false,
          ht_qual: false,
          ht_ind_t: false,
          ht_chi_2x2: false,
          ht_mcnemar: false,
        });
      } else {
        setCiExpanded({
          ci_entry: true,
          ci_sampling: false,
          ci_hub: false,
          ci_mean_branch: false,
        });
      }
      setFitTrigger((v) => v + 1);
    },
    [quizScope]
  );

  const handleToggleQuiz = () => {
    if (quizMode) {
      setQuizMode(false);
      setQuizWrongHint(null);
      setHtExpanded(DEFAULT_HT_EXPANDED);
      setCiExpanded(DEFAULT_CI_EXPANDED);
      setHtSelectedId(null);
      setCiSelectedId(null);
      setFitTrigger((v) => v + 1);
      showToast('已退出听题寻路盲测模式');
    } else {
      const initialScope: QuizScope = activeView === 'ci' ? 'ci' : 'all';
      setQuizScope(initialScope);
      setQuizMode(true);
      startQuizQuestion(0, initialScope);
      showToast('已进入听题寻路盲测（涵盖假设检验 + 参数估计）：请逐层点选节点！');
    }
  };

  const handleQuizNodeClick = useCallback(
    (nodeId: string) => {
      const isCiQuiz = activeQuiz.targetView === 'ci';
      const qMap = isCiQuiz ? CI_NODE_MAP : HYPOTHESIS_NODE_MAP;
      const qConv: readonly string[] = isCiQuiz ? CI_CONVERGE_IDS : HT_CONVERGE_IDS;
      const ignoreRoots = isCiQuiz ? ['ci_entry'] : ['ht_entry', 'ht_var_type'];

      if (quizCompleted) {
        const spec = qMap[nodeId];
        if (spec) setDrawerTarget({ kind: 'node', node: spec });
        return;
      }

      const stepIdx = quizSolvedSteps.length;
      const expectedNodeId = activeQuiz.targetPath[stepIdx];
      const expectedParentId = qMap[expectedNodeId]?.parentId;
      const clickedSpec = qMap[nodeId];
      if (!clickedSpec) return;

      if (
        ignoreRoots.includes(nodeId) ||
        quizSolvedSteps.includes(nodeId) ||
        qConv.includes(nodeId)
      ) {
        return;
      }

      if (nodeId === expectedNodeId) {
        const nextSolved = [...quizSolvedSteps, nodeId];
        setQuizSolvedSteps(nextSolved);
        setQuizWrongHint(null);
        setQuizWrongFlashId(null);

        if (nextSolved.length >= activeQuiz.targetPath.length) {
          if (isCiQuiz) setCiSelectedId(nodeId);
          else setHtSelectedId(nodeId);
          setQuizAttemptedCount((c) => c + 1);
          if (!quizHadMistake) {
            setQuizFirstTryCount((c) => c + 1);
            setQuizStreak((s) => s + 1);
          } else {
            setQuizStreak(0);
          }
          showToast('🎉 选法正确！完整因果闭环已点亮');
        } else {
          if (isCiQuiz) setCiExpanded((prev) => ({ ...prev, [nodeId]: true }));
          else setHtExpanded((prev) => ({ ...prev, [nodeId]: true }));
        }
        setFitTrigger((v) => v + 1);
      } else {
        setQuizHadMistake(true);
        setQuizWrongFlashId(nodeId);
        window.setTimeout(() => setQuizWrongFlashId(null), 500);

        const hint =
          activeQuiz.wrongHints[nodeId] ||
          (clickedSpec.parentId !== expectedParentId
            ? `请先在当前蓝框候选层级（${qMap[expectedParentId ?? '']?.title ?? '当前分支'} 的子节点）中做选择！`
            : activeQuiz.defaultWrongHint);
        setQuizWrongHint(hint);
      }
    },
    [activeQuiz, quizCompleted, quizHadMistake, quizSolvedSteps, showToast]
  );

  // Active tree specs depending on View 1 vs View 2
  const isHtView = activeView === 'hypothesis';
  const curNodes = isHtView ? HYPOTHESIS_NODES : CI_NODES;
  const curNodeMap = isHtView ? HYPOTHESIS_NODE_MAP : CI_NODE_MAP;
  const curExpanded = isHtView ? htExpanded : ciExpanded;
  const curConvergeIds = isHtView ? HT_CONVERGE_IDS : CI_CONVERGE_IDS;
  const curSelectedId = isHtView ? htSelectedId : ciSelectedId;

  const activeConvergenceProfile = useMemo<DynamicConvergenceProfile>(() => {
    if (isHtView) {
      const sel = curSelectedId ? HYPOTHESIS_NODE_MAP[curSelectedId] : undefined;
      return sel?.convergenceProfile ?? HT_DEFAULT_PROFILE;
    }
    const sel = curSelectedId ? CI_NODE_MAP[curSelectedId] : undefined;
    return sel?.convergenceProfile ?? CI_DEFAULT_PROFILE;
  }, [isHtView, curSelectedId]);

  const highlightNodeIds = useMemo(() => {
    if (quizMode && activeView === activeQuiz.targetView) {
      const qMap = activeQuiz.targetView === 'ci' ? CI_NODE_MAP : HYPOTHESIS_NODE_MAP;
      const qConv = activeQuiz.targetView === 'ci' ? CI_CONVERGE_IDS : HT_CONVERGE_IDS;
      if (quizCompleted) {
        const leaf = activeQuiz.targetPath[activeQuiz.targetPath.length - 1];
        return computeCausalPath(leaf, qMap, qConv);
      }
      if (quizSolvedSteps.length === 0) return new Set<string>();
      const prefixRoots =
        activeQuiz.targetView === 'ci' ? ['ci_entry'] : ['ht_entry', 'ht_var_type'];
      return new Set<string>([...prefixRoots, ...quizSolvedSteps]);
    }
    if (!curSelectedId) return new Set<string>();
    return computeCausalPath(curSelectedId, curNodeMap, curConvergeIds);
  }, [
    quizMode,
    activeView,
    activeQuiz,
    quizCompleted,
    quizSolvedSteps,
    curSelectedId,
    curNodeMap,
    curConvergeIds,
  ]);

  const syllabusDimIds = useMemo(() => {
    const dim = new Set<string>();
    if (syllabusFilter === 'all') return dim;
    for (const n of curNodes) {
      if (syllabusFilter === 'master' && n.level !== 'master') dim.add(n.id);
      else if (syllabusFilter === 'mf' && n.level === 'know') dim.add(n.id);
    }
    return dim;
  }, [curNodes, syllabusFilter]);

  const quizNextParentId = useMemo(() => {
    if (!quizMode || quizCompleted || activeView !== activeQuiz.targetView) return null;
    const qMap = activeQuiz.targetView === 'ci' ? CI_NODE_MAP : HYPOTHESIS_NODE_MAP;
    const nextTargetId = activeQuiz.targetPath[quizSolvedSteps.length];
    return qMap[nextTargetId]?.parentId ?? null;
  }, [quizMode, quizCompleted, activeView, activeQuiz, quizSolvedSteps]);

  const { rfNodes, rfEdges } = useMemo(() => {
    if (activeView === 'equivalence') return { rfNodes: [], rfEdges: [] };
    return buildVerticalDiamondGraph({
      nodes: curNodes,
      nodeMap: curNodeMap,
      expanded: curExpanded,
      convergeIds: curConvergeIds,
      selectedNodeId: curSelectedId,
      highlightNodeIds,
      syllabusDimIds,
      searchHitId: searchHitNodeId,
      convergenceProfile: activeConvergenceProfile,
      quizMode: quizMode && activeView === activeQuiz.targetView,
      quizSolvedIds: new Set(quizSolvedSteps),
      quizNextParentId,
      quizWrongNodeId: quizWrongFlashId,
    });
  }, [
    activeView,
    activeQuiz.targetView,
    curNodes,
    curNodeMap,
    curExpanded,
    curConvergeIds,
    curSelectedId,
    highlightNodeIds,
    syllabusDimIds,
    searchHitNodeId,
    activeConvergenceProfile,
    quizMode,
    quizSolvedSteps,
    quizNextParentId,
    quizWrongFlashId,
  ]);

  const handleToggleExpand = useCallback(
    (nodeId: string) => {
      const setExp = isHtView ? setHtExpanded : setCiExpanded;
      const map = curNodeMap;
      setExp((prev) => {
        const isOpen = !!prev[nodeId];
        if (isOpen) {
          return collapseSubtree(nodeId, map, prev);
        }
        let next = { ...prev, [nodeId]: true };
        if (accordionMode && isHtView) {
          if (nodeId === 'ht_quant') next = collapseSubtree('ht_qual', map, next);
          else if (nodeId === 'ht_qual') next = collapseSubtree('ht_quant', map, next);
          else if (nodeId === 'ht_chi_2x2') next = collapseSubtree('ht_mcnemar', map, next);
          else if (nodeId === 'ht_mcnemar') next = collapseSubtree('ht_chi_2x2', map, next);
        }
        return next;
      });
      setFitTrigger((v) => v + 1);
    },
    [accordionMode, curNodeMap, isHtView]
  );

  const handleOpenValidatorPreset = useCallback((preset?: PresetKey) => {
    if (preset) {
      setValidatorPreset(preset);
      setValidatorPresetNonce((v) => v + 1);
    }
    setValidatorOpen(true);
  }, []);

  const handleOpenAux = useCallback((topicId: string, parentNode?: TreeNodeSpec) => {
    const topic = AUX_TOPICS[topicId];
    if (!topic) return;
    setDrawerTarget((prev) => {
      if (!prev) setFitTrigger((t) => t + 1);
      return { kind: 'aux', topic, parentNode };
    });
  }, []);

  const handleCanvasNodeClick = useCallback(
    (nodeId: string) => {
      if (quizMode && activeView === activeQuiz.targetView) {
        handleQuizNodeClick(nodeId);
        return;
      }
      const spec = curNodeMap[nodeId];
      if (!spec) return;

      if (isHtView) {
        setHtSelectedId(nodeId);
        if (spec.isTerminalMethod) {
          showToast(`已高亮因果闭环：${spec.title} → 下方汇流卡已同步公式与 SPSS 要点`);
        }
      } else {
        setCiSelectedId(nodeId);
        if (spec.isTerminalMethod) {
          showToast(`已高亮参数估计路径：${spec.title} → 下方汇流卡已同步 SE 与注意事项`);
        }
      }
      setDrawerTarget((prev) => {
        if (!prev) setFitTrigger((t) => t + 1);
        return { kind: 'node', node: spec };
      });
    },
    [activeQuiz.targetView, activeView, curNodeMap, handleQuizNodeClick, isHtView, quizMode, showToast]
  );

  const canvasCallbacks = useMemo<CanvasCallbacks>(
    () => ({
      onNodeClick: handleCanvasNodeClick,
      onToggleExpand: handleToggleExpand,
      onOpenAux: (topicId) => {
        const parentNode = curSelectedId ? curNodeMap[curSelectedId] : undefined;
        handleOpenAux(topicId, parentNode);
      },
      onOpenDetail: (nodeId) => {
        const spec = curNodeMap[nodeId];
        if (spec) {
          setDrawerTarget((prev) => {
            if (!prev) setFitTrigger((t) => t + 1);
            return { kind: 'node', node: spec };
          });
        }
      },
      onOpenValidatorPreset: handleOpenValidatorPreset,
      onOpenPowerSim: openSimulator,
      onSwitchView: (v) => {
        setActiveView(v);
        setDrawerTarget(null);
        setFitTrigger((t) => t + 1);
      },
      maskMode,
      quizMode: quizMode && activeView === activeQuiz.targetView,
    }),
    [
      activeQuiz.targetView,
      activeView,
      curNodeMap,
      curSelectedId,
      handleCanvasNodeClick,
      handleOpenAux,
      handleOpenValidatorPreset,
      handleToggleExpand,
      maskMode,
      openSimulator,
      quizMode,
    ]
  );

  // Quick-jump leaf method bar for View 1 & View 2
  const jumpToHtLeaf = (leafId: string) => {
    setHtExpanded((prev) => {
      let base = accordionMode ? { ...DEFAULT_HT_EXPANDED } : { ...prev };
      base = expandAncestors(leafId, HYPOTHESIS_NODE_MAP, base);
      return base;
    });
    setHtSelectedId(leafId);
    setFitTrigger((v) => v + 1);
    const spec = HYPOTHESIS_NODE_MAP[leafId];
    if (spec) showToast(`已推演完整闭环：${spec.title}`);
  };

  const jumpToCiLeaf = (leafId: string) => {
    setCiExpanded((prev) => expandAncestors(leafId, CI_NODE_MAP, prev));
    setCiSelectedId(leafId);
    setFitTrigger((v) => v + 1);
    const spec = CI_NODE_MAP[leafId];
    if (spec) showToast(`已推演参数估计闭环：${spec.title}`);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#F4F7FA]">
      <TopCommandBar
        activeView={activeView}
        onChangeView={(v) => {
          if (quizMode) setQuizMode(false);
          setActiveView(v);
          setDrawerTarget(null);
          setFitTrigger((t) => t + 1);
        }}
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
              // ignore storage errors in restricted contexts
            }
            showToast(
              next === 'zoom'
                ? '已切为「滚轮:缩放」：鼠标滚轮直接缩放、左键按住拖拽平移、触控板双指高灵敏捏合缩放'
                : '已切为「触控/滚轮:平移」：触控板双指滑动/滚轮平移、双指高灵敏捏合或 Ctrl+滚轮缩放'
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
          if (isHtView) setHtSelectedId(null);
          else setCiSelectedId(null);
          setSearchHitNodeId(null);
        }}
        onExpandAll={() => {
          if (isHtView) setHtExpanded(getAllExpanded(HYPOTHESIS_NODES));
          else setCiExpanded(getAllExpanded(CI_NODES));
          setFitTrigger((t) => t + 1);
          showToast('已展开全部层级，自动重新排版防重叠');
        }}
        onCollapseDefault={() => {
          if (isHtView) {
            setHtExpanded(DEFAULT_HT_EXPANDED);
            setHtSelectedId(null);
          } else {
            setCiExpanded(DEFAULT_CI_EXPANDED);
            setCiSelectedId(null);
          }
          setFitTrigger((t) => t + 1);
          showToast('已收起至清爽默认层级');
        }}
        onFitView={() => setFitTrigger((t) => t + 1)}
        onOpenValidator={() => setValidatorOpen(true)}
        onOpenPowerSim={() => openSimulator()}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {/* Slim Quick Deduction Bar (View 1: 10 Hypothesis Methods) */}
      {activeView === 'hypothesis' && !quizMode && (
        <div className="relative z-20 bg-white/90 border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto slim-scroll shrink-0">
          <span className="text-[11px] font-extrabold text-slate-500 whitespace-nowrap shrink-0">
            ⚡ 10 大假设检验选法推演：
          </span>
          {HYPOTHESIS_TERMINAL_IDS.map((id) => {
            const sp = HYPOTHESIS_NODE_MAP[id];
            const active = htSelectedId === id;
            const shortTitle = sp.title
              .replace(/（.*）/g, '')
              .replace(/\(.*\)/g, '')
              .replace('配对 McNemar ', 'McNemar ');
            return (
              <button
                key={id}
                type="button"
                onClick={() => jumpToHtLeaf(id)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-all shrink-0 ${
                  active
                    ? 'bg-[#B91C3A] text-white border-[#B91C3A] shadow-xs'
                    : sp.theme === 'quant'
                      ? 'bg-indigo-50/70 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                      : 'bg-orange-50/70 text-orange-900 border-orange-200 hover:bg-orange-100'
                }`}
              >
                {shortTitle}
              </button>
            );
          })}
        </div>
      )}

      {/* Slim Quick Deduction Bar (View 2: Full 8 Parameter Estimation Paths) */}
      {activeView === 'ci' && !quizMode && (
        <div className="relative z-20 bg-white/90 border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto slim-scroll shrink-0">
          <span className="text-[11px] font-extrabold text-slate-500 whitespace-nowrap shrink-0">
            ⚡ 参数估计 8 路径推演：
          </span>
          {CI_TERMINAL_IDS.map((id) => {
            const sp = CI_NODE_MAP[id];
            const active = ciSelectedId === id;
            const shortTitle = sp.title.replace(/（.*）/g, '').replace(/\(.*\)/g, '');
            return (
              <button
                key={id}
                type="button"
                onClick={() => jumpToCiLeaf(id)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-all shrink-0 ${
                  active
                    ? 'bg-[#B91C3A] text-white border-[#B91C3A] shadow-xs'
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

      {/* Module B: Blind Quiz Mode HUD (Hypothesis Testing + Parameter Estimation!) */}
      {quizMode && (
        <BlindQuizBar
          scope={quizScope}
          onChangeScope={(sc) => {
            setQuizScope(sc);
            startQuizQuestion(0, sc);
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
          onNext={() => startQuizQuestion((safeQuizIdx + 1) % filteredQuizList.length)}
          onRandom={() => {
            let next = Math.floor(Math.random() * filteredQuizList.length);
            if (next === safeQuizIdx && filteredQuizList.length > 1) {
              next = (next + 1) % filteredQuizList.length;
            }
            startQuizQuestion(next);
          }}
          onExit={handleToggleQuiz}
          onOpenValidatorPreset={handleOpenValidatorPreset}
        />
      )}

      {/* Main Stage: Split-pane on desktop (Canvas + Right Detail Drawer), slide-over on mobile */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <main className="flex-1 min-w-0 h-full relative">
          {activeView === 'equivalence' ? (
            <EquivalenceWorkbench
              maskMode={maskMode}
              onOpenValidatorPreset={handleOpenValidatorPreset}
              onOpenAux={(tid) => handleOpenAux(tid)}
            />
          ) : (
            <DecisionCanvas
              nodes={rfNodes}
              edges={rfEdges}
              fitTrigger={fitTrigger}
              focusNodeId={focusNodeId}
              focusNonce={focusNonce}
              scrollMode={scrollMode}
              keyboardActive={!validatorOpen && !powerSimOpen && !helpOpen}
              callbacks={canvasCallbacks}
            />
          )}
        </main>

        <DetailDrawer
          target={drawerTarget}
          maskMode={maskMode}
          onClose={() => {
            setDrawerTarget(null);
            setFitTrigger((t) => t + 1);
          }}
          onSelectAux={(tid, parentNode) => handleOpenAux(tid, parentNode)}
          onBackToNode={(node) => setDrawerTarget({ kind: 'node', node })}
          onOpenValidatorPreset={handleOpenValidatorPreset}
          onOpenPowerSim={openSimulator}
        />
      </div>

      {/* 6-Mode Validator + SPSS Modal */}
      <ValidatorModal
        open={validatorOpen}
        initialPreset={validatorPreset}
        presetNonce={validatorPresetNonce}
        onClose={() => setValidatorOpen(false)}
        onNotify={showToast}
      />

      {/* Interactive Dual Simulator: α/β Dual-Peak + CI Precision vs Reference Range */}
      <PowerSimulatorModal
        open={powerSimOpen}
        initialTab={powerSimTab}
        tabNonce={powerSimNonce}
        onClose={() => setPowerSimOpen(false)}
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
