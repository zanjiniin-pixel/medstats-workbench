import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { DecisionCanvas, type CanvasCallbacks } from './components/DecisionCanvas';
import { EquivalenceWorkbench } from './components/EquivalenceWorkbench';
import { DetailDrawer, type DrawerTarget } from './components/DetailDrawer';
import { ValidatorModal } from './components/ValidatorModal';
import { PowerSimulatorModal } from './components/PowerSimulatorModal';
import { BlindQuizBar } from './components/BlindQuizBar';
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
  const [maskMode, setMaskMode] = useState<boolean>(false);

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
  const [helpOpen, setHelpOpen] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchIdx, setSearchIdx] = useState<number>(0);
  const [searchHitNodeId, setSearchHitNodeId] = useState<string | null>(null);

  // Blind Quiz Mode state (Module B)
  const [quizMode, setQuizMode] = useState<boolean>(false);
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

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setValidatorOpen(false);
        setPowerSimOpen(false);
        setHelpOpen(false);
        setDrawerTarget(null);
        return;
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '0') {
        setFitTrigger((v) => v + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Full-text search across View 1 + View 2 + all 13 decoupled aux topics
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

  const jumpToSearchHit = useCallback(
    (item: SearchResultItem) => {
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
    },
    []
  );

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

  // Blind Quiz helpers
  const activeQuiz = QUIZ_BANK[quizIdx % QUIZ_BANK.length];
  const quizCompleted = quizMode && quizSolvedSteps.length >= activeQuiz.targetPath.length;

  const startQuizQuestion = useCallback((idx: number) => {
    setQuizIdx(idx);
    setQuizSolvedSteps([]);
    setQuizWrongHint(null);
    setQuizWrongFlashId(null);
    setQuizHadMistake(false);
    setDrawerTarget(null);
    setHtSelectedId(null);
    setActiveView('hypothesis');
    // Show entry + var_type + quantitative/qualitative candidates immediately
    setHtExpanded({
      ht_entry: true,
      ht_var_type: true,
      ht_quant: false,
      ht_qual: false,
      ht_ind_t: false,
      ht_chi_2x2: false,
      ht_mcnemar: false,
    });
    setFitTrigger((v) => v + 1);
  }, []);

  const handleToggleQuiz = () => {
    if (quizMode) {
      setQuizMode(false);
      setQuizWrongHint(null);
      setHtExpanded(DEFAULT_HT_EXPANDED);
      setHtSelectedId(null);
      setFitTrigger((v) => v + 1);
      showToast('已退出听题寻路盲测模式');
    } else {
      setQuizMode(true);
      startQuizQuestion(quizIdx);
      showToast('已进入听题寻路盲测模式：请根据临床题干逐层点选节点！');
    }
  };

  // Quiz step validation when user clicks a node on the canvas
  const handleQuizNodeClick = useCallback(
    (nodeId: string) => {
      if (quizCompleted) {
        // After solving, allow inspecting any node normally
        const spec = HYPOTHESIS_NODE_MAP[nodeId];
        if (spec) setDrawerTarget({ kind: 'node', node: spec });
        return;
      }

      const stepIdx = quizSolvedSteps.length;
      const expectedNodeId = activeQuiz.targetPath[stepIdx];
      const expectedParentId = HYPOTHESIS_NODE_MAP[expectedNodeId]?.parentId;
      const clickedSpec = HYPOTHESIS_NODE_MAP[nodeId];
      if (!clickedSpec) return;

      // Ignore clicks on entry / already solved ancestors / convergence nodes
      if (
        nodeId === 'ht_entry' ||
        nodeId === 'ht_var_type' ||
        quizSolvedSteps.includes(nodeId) ||
        (HT_CONVERGE_IDS as readonly string[]).includes(nodeId)
      ) {
        return;
      }

      if (nodeId === expectedNodeId) {
        const nextSolved = [...quizSolvedSteps, nodeId];
        setQuizSolvedSteps(nextSolved);
        setQuizWrongHint(null);
        setQuizWrongFlashId(null);

        if (nextSolved.length >= activeQuiz.targetPath.length) {
          // Completed entire path! Light up full vertical diamond!
          setHtSelectedId(nodeId);
          setQuizAttemptedCount((c) => c + 1);
          if (!quizHadMistake) {
            setQuizFirstTryCount((c) => c + 1);
            setQuizStreak((s) => s + 1);
          } else {
            setQuizStreak(0);
          }
          showToast('🎉 选法正确！完整因果闭环已点亮');
        } else {
          // Expand the solved node to reveal next decision tier
          setHtExpanded((prev) => ({ ...prev, [nodeId]: true }));
        }
        setFitTrigger((v) => v + 1);
      } else {
        // Wrong branch clicked -> targeted anti-trap diagnostic feedback
        setQuizHadMistake(true);
        setQuizWrongFlashId(nodeId);
        window.setTimeout(() => setQuizWrongFlashId(null), 500);

        const hint =
          activeQuiz.wrongHints[nodeId] ||
          (clickedSpec.parentId !== expectedParentId
            ? `请先在当前蓝框高亮的这一层（${HYPOTHESIS_NODE_MAP[expectedParentId ?? '']?.title ?? '当前分支'} 的子节点）中做选择！`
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

  // Dynamic convergence profile based on selected leaf (or quiz solved leaf)
  const activeConvergenceProfile = useMemo<DynamicConvergenceProfile>(() => {
    if (isHtView) {
      const sel = curSelectedId ? HYPOTHESIS_NODE_MAP[curSelectedId] : undefined;
      return sel?.convergenceProfile ?? HT_DEFAULT_PROFILE;
    }
    const sel = curSelectedId ? CI_NODE_MAP[curSelectedId] : undefined;
    return sel?.convergenceProfile ?? CI_DEFAULT_PROFILE;
  }, [isHtView, curSelectedId]);

  // Compute highlighted causal path
  const highlightNodeIds = useMemo(() => {
    if (quizMode) {
      if (quizCompleted) {
        const leaf = activeQuiz.targetPath[activeQuiz.targetPath.length - 1];
        return computeCausalPath(leaf, HYPOTHESIS_NODE_MAP, HT_CONVERGE_IDS);
      }
      // During quiz, don't leak answer; only highlight already-solved prefix
      if (quizSolvedSteps.length === 0) return new Set<string>();
      const s = new Set<string>(['ht_entry', 'ht_var_type', ...quizSolvedSteps]);
      return s;
    }
    if (!curSelectedId) return new Set<string>();
    return computeCausalPath(curSelectedId, curNodeMap, curConvergeIds);
  }, [quizMode, quizCompleted, activeQuiz, quizSolvedSteps, curSelectedId, curNodeMap, curConvergeIds]);

  // Syllabus dimmed set
  const syllabusDimIds = useMemo(() => {
    const dim = new Set<string>();
    if (syllabusFilter === 'all') return dim;
    for (const n of curNodes) {
      if (syllabusFilter === 'master' && n.level !== 'master') dim.add(n.id);
      else if (syllabusFilter === 'mf' && n.level === 'know') dim.add(n.id);
    }
    return dim;
  }, [curNodes, syllabusFilter]);

  // Quiz next expected parent ID (highlights eligible options neutrally in blue)
  const quizNextParentId = useMemo(() => {
    if (!quizMode || quizCompleted) return null;
    const nextTargetId = activeQuiz.targetPath[quizSolvedSteps.length];
    return HYPOTHESIS_NODE_MAP[nextTargetId]?.parentId ?? null;
  }, [quizMode, quizCompleted, activeQuiz, quizSolvedSteps]);

  // Automatic Dagre Vertical Diamond Layout (zero hardcoded coords!)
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
      quizMode,
      quizSolvedIds: new Set(quizSolvedSteps),
      quizNextParentId,
      quizWrongNodeId: quizWrongFlashId,
    });
  }, [
    activeView,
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

  const handleOpenAux = useCallback(
    (topicId: string, parentNode?: TreeNodeSpec) => {
      const topic = AUX_TOPICS[topicId];
      if (!topic) return;
      setDrawerTarget({ kind: 'aux', topic, parentNode });
    },
    []
  );

  const handleCanvasNodeClick = useCallback(
    (nodeId: string) => {
      if (quizMode) {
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
      }
      setDrawerTarget((prev) => {
        if (!prev) setFitTrigger((t) => t + 1);
        return { kind: 'node', node: spec };
      });
    },
    [curNodeMap, handleQuizNodeClick, isHtView, quizMode, showToast]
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
        if (spec) setDrawerTarget({ kind: 'node', node: spec });
      },
      onOpenValidatorPreset: handleOpenValidatorPreset,
      onOpenPowerSim: () => setPowerSimOpen(true),
      maskMode,
      quizMode,
    }),
    [
      curNodeMap,
      curSelectedId,
      handleCanvasNodeClick,
      handleOpenAux,
      handleOpenValidatorPreset,
      handleToggleExpand,
      maskMode,
      quizMode,
    ]
  );

  // Quick-jump leaf method bar in View 1
  const jumpToMethodLeaf = (leafId: string) => {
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

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#F4F7FA]">
      <TopCommandBar
        activeView={activeView}
        onChangeView={(v) => {
          if (quizMode && v !== 'hypothesis') setQuizMode(false);
          setActiveView(v);
          setDrawerTarget(null);
          setFitTrigger((t) => t + 1);
        }}
        syllabusFilter={syllabusFilter}
        onChangeSyllabus={(f) => {
          setSyllabusFilter(f);
          showToast(
            f === 'master'
              ? '冲刺模式：仅高亮【掌握】核心考点'
              : f === 'mf'
                ? '已筛选：【掌握 + 熟悉】重点考点'
                : '已恢复全量考纲视图'
          );
        }}
        accordionMode={accordionMode}
        onToggleAccordion={() => {
          setAccordionMode((v) => {
            showToast(!v ? '互斥聚焦已开：展开一侧自动收起另一侧' : '互斥聚焦已关：可同时展开两侧');
            return !v;
          });
        }}
        maskMode={maskMode}
        onToggleMask={() => {
          setMaskMode((v) => {
            showToast(!v ? '🙈 公式遮罩已开启：悬停或点击公式原地翻牌' : '已退出公式遮罩模式');
            return !v;
          });
        }}
        quizMode={quizMode}
        onToggleQuiz={handleToggleQuiz}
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
        onOpenPowerSim={() => setPowerSimOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {/* Slim Quick Method Deduction Bar (View 1 normal mode only) */}
      {activeView === 'hypothesis' && !quizMode && (
        <div className="relative z-20 bg-white/90 border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto slim-scroll shrink-0">
          <span className="text-[11px] font-extrabold text-slate-500 whitespace-nowrap shrink-0">
            ⚡ 10 大方法选法推演：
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
                onClick={() => jumpToMethodLeaf(id)}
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

      {/* Module B: Blind Quiz Mode HUD */}
      {quizMode && activeView === 'hypothesis' && (
        <BlindQuizBar
          question={activeQuiz}
          questionIndex={quizIdx}
          totalQuestions={QUIZ_BANK.length}
          solvedSteps={quizSolvedSteps}
          isCompleted={quizCompleted}
          wrongFeedback={quizWrongHint}
          firstTryCorrectCount={quizFirstTryCount}
          attemptedCount={quizAttemptedCount}
          streak={quizStreak}
          onNext={() => startQuizQuestion((quizIdx + 1) % QUIZ_BANK.length)}
          onRandom={() => {
            let next = Math.floor(Math.random() * QUIZ_BANK.length);
            if (next === quizIdx && QUIZ_BANK.length > 1) next = (next + 1) % QUIZ_BANK.length;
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
          onOpenPowerSim={() => setPowerSimOpen(true)}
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

      {/* Module A: α / β / Power Dual-Peak Simulator */}
      <PowerSimulatorModal open={powerSimOpen} onClose={() => setPowerSimOpen(false)} />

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
