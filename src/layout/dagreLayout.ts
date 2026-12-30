import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import { MarkerType } from '@xyflow/react';
import type { DynamicConvergenceProfile, TreeNodeSpec } from '../data/types';

export interface DagNodeData extends Record<string, unknown> {
  spec: TreeNodeSpec;
  hasChildren: boolean;
  isExpanded: boolean;
  isSelectedLeaf: boolean;
  isInHighlightPath: boolean;
  isDimmedByPath: boolean;
  isDimmedBySyllabus: boolean;
  isSearchHit: boolean;
  /** Injected into convergence nodes to dynamically preview the selected path */
  convergenceProfile?: DynamicConvergenceProfile;
  /** Quiz mode decorations */
  quizState?: 'idle' | 'solved' | 'target-next' | 'wrong-flash';
}

export interface LayoutConfig {
  nodes: TreeNodeSpec[];
  nodeMap: Record<string, TreeNodeSpec>;
  expanded: Record<string, boolean>;
  convergeIds: readonly string[];
  selectedNodeId: string | null;
  highlightNodeIds: Set<string>;
  syllabusDimIds: Set<string>;
  searchHitId: string | null;
  convergenceProfile: DynamicConvergenceProfile;
  quizMode: boolean;
  quizSolvedIds: Set<string>;
  quizNextParentId: string | null;
  quizWrongNodeId: string | null;
}

function estimateNodeSize(spec: TreeNodeSpec, isConverge: boolean): { width: number; height: number } {
  if (isConverge) {
    if (spec.convergeSlot === 0 || spec.id === 'ht_stat' || spec.id === 'ci_calc') {
      return { width: 490, height: 228 };
    }
    if (
      spec.convergeSlot === 1 ||
      spec.id === 'ht_pvalue' ||
      spec.id === 'ci_notes' ||
      spec.id === 'ci_interpret'
    ) {
      return { width: 490, height: 242 };
    }
    return { width: 490, height: 218 };
  }
  if (spec.role === 'entry' || spec.role === 'gate') {
    const extraCallout = spec.callout ? 36 : 0;
    return { width: 410, height: (spec.formulaTex ? 190 : 162) + extraCallout };
  }
  if (spec.role === 'category') {
    return { width: 354, height: spec.callout ? 252 : 210 };
  }
  if (spec.role === 'decision') {
    return { width: 312, height: 196 };
  }
  // Compact terminal method card
  return {
    width: 298,
    height: spec.formulaTex ? 208 : 168,
  };
}

/**
 * Builds a strict vertical diamond DAG with Dagre automatic hierarchical layout.
 * Key invariant: ZERO dead-end nodes in ANY expand/collapse state — every visible
 * frontier branch automatically emits a smooth convergence edge into the first
 * convergence node (ht_stat / ci_calc).
 */
export function buildVerticalDiamondGraph(cfg: LayoutConfig): {
  rfNodes: Node<DagNodeData>[];
  rfEdges: Edge[];
} {
  const convergeSet = new Set<string>(cfg.convergeIds);
  const firstConvergeId = cfg.convergeIds[0];

  // 1. Determine visible non-convergence nodes by top-down traversal
  const visibleIds = new Set<string>();
  const rootSpec = cfg.nodes.find((n) => !n.parentId && !convergeSet.has(n.id));

  function walk(id: string) {
    const spec = cfg.nodeMap[id];
    if (!spec) return;
    visibleIds.add(id);
    if (spec.childrenIds && spec.childrenIds.length > 0 && cfg.expanded[id]) {
      for (const childId of spec.childrenIds) {
        walk(childId);
      }
    }
  }

  if (rootSpec) walk(rootSpec.id);
  for (const cid of cfg.convergeIds) visibleIds.add(cid);

  // 2. Build edges:
  //    a) Normal parent -> child tree edges
  //    b) Convergence edges: from EVERY visible non-convergence node that currently has NO visible children
  //       (either a terminal method leaf OR a currently collapsed branch!) -> firstConvergeId
  //       Special case: ci_ref_range connects with a dashed contrast edge to ci_interpret instead of ci_calc
  //    c) Spine edges between convergence nodes (ht_stat -> ht_pvalue -> ht_conclusion)
  interface RawEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
    isConverge: boolean;
    isContrast?: boolean;
    themeColor: string;
  }

  const rawEdges: RawEdge[] = [];

  const themeStroke = (theme: TreeNodeSpec['theme']) => {
    switch (theme) {
      case 'quant':
        return '#2B4EC7';
      case 'qual':
        return '#C44914';
      case 'est':
        return '#0D7A6F';
      case 'warn':
        return '#B45309';
      case 'converge':
        return '#0F233C';
      default:
        return '#0F233C';
    }
  };

  for (const spec of cfg.nodes) {
    if (!visibleIds.has(spec.id)) continue;

    if (convergeSet.has(spec.id)) {
      if (spec.parentId && visibleIds.has(spec.parentId)) {
        rawEdges.push({
          id: `e-${spec.parentId}-${spec.id}`,
          source: spec.parentId,
          target: spec.id,
          label: spec.edgeLabel,
          isConverge: false,
          themeColor: '#0F233C',
        });
      }
      continue;
    }

    // Parent -> child edge
    if (spec.parentId && visibleIds.has(spec.parentId)) {
      rawEdges.push({
        id: `e-${spec.parentId}-${spec.id}`,
        source: spec.parentId,
        target: spec.id,
        label: spec.edgeLabel,
        isConverge: false,
        themeColor: themeStroke(spec.theme),
      });
    }

    // Check if this node is currently a visible frontier (no visible children)
    const hasVisibleChild =
      !!spec.childrenIds && spec.childrenIds.some((cid) => visibleIds.has(cid));
    if (!hasVisibleChild && firstConvergeId) {
      const isContrastRef = spec.id === 'ci_ref_range';
      const targetId =
        isContrastRef && cfg.convergeIds.includes('ci_notes')
          ? 'ci_notes'
          : firstConvergeId;
      rawEdges.push({
        id: `ec-${spec.id}-${targetId}`,
        source: spec.id,
        target: targetId,
        label: isContrastRef
          ? '严格对比 (S vs SE)'
          : spec.isTerminalMethod
            ? undefined
            : '展开细分 / 汇流',
        isConverge: true,
        isContrast: isContrastRef,
        themeColor: themeStroke(spec.theme),
      });
    }
  }

  // 3. Run Dagre vertical hierarchical layout (TB)
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'TB',
    nodesep: 46,
    ranksep: 92,
    edgesep: 28,
    marginx: 44,
    marginy: 40,
    ranker: 'network-simplex',
  });

  const sizes = new Map<string, { width: number; height: number }>();
  // Also respect syllabus dimming on convergence nodes!
  for (const id of visibleIds) {
    const spec = cfg.nodeMap[id];
    const sz = estimateNodeSize(spec, convergeSet.has(id));
    sizes.set(id, sz);
    g.setNode(id, { width: sz.width, height: sz.height });
  }
  for (const edge of rawEdges) {
    g.setEdge(edge.source, edge.target, {
      minlen: edge.isContrast ? 2 : 1,
      weight: edge.isConverge ? 1 : 3,
    });
  }

  dagre.layout(g);

  const hasHighlight = cfg.highlightNodeIds.size > 0;

  // 4. Emit React Flow nodes with zero hardcoded positions
  const rfNodes: Node<DagNodeData>[] = [];
  // Also respect syllabus dimming on convergence nodes!
  for (const id of visibleIds) {
    const spec = cfg.nodeMap[id];
    const pos = g.node(id);
    const sz = sizes.get(id)!;
    const isConv = convergeSet.has(id);
    const inPath = cfg.highlightNodeIds.has(id);

    let quizState: DagNodeData['quizState'] = 'idle';
    if (cfg.quizMode) {
      if (cfg.quizWrongNodeId === id) quizState = 'wrong-flash';
      else if (cfg.quizSolvedIds.has(id)) quizState = 'solved';
      else if (spec.parentId && spec.parentId === cfg.quizNextParentId) quizState = 'target-next';
    }

    rfNodes.push({
      id,
      type: isConv ? 'convergeNode' : 'decisionNode',
      initialWidth: sz.width,
      initialHeight: sz.height,
      position: {
        x: Math.round(pos.x - sz.width / 2),
        y: Math.round(pos.y - sz.height / 2),
      },
      style: {
        width: sz.width,
      },
      data: {
        spec,
        hasChildren: !!(spec.childrenIds && spec.childrenIds.length > 0),
        isExpanded: !!cfg.expanded[id],
        isSelectedLeaf: cfg.selectedNodeId === id,
        isInHighlightPath: inPath,
        isDimmedByPath:
          hasHighlight &&
          !inPath &&
          quizState !== 'target-next' &&
          quizState !== 'wrong-flash',
        isDimmedBySyllabus: cfg.syllabusDimIds.has(id),
        isSearchHit: cfg.searchHitId === id,
        convergenceProfile: isConv ? cfg.convergenceProfile : undefined,
        quizState,
      },
    });
  }

  // 5. Emit React Flow edges with causal flow highlight
  const rfEdges: Edge[] = rawEdges.map((e) => {
    const inPath =
      hasHighlight &&
      cfg.highlightNodeIds.has(e.source) &&
      cfg.highlightNodeIds.has(e.target);

    const stroke = inPath ? '#B91C3A' : e.themeColor;
    const opacity = hasHighlight ? (inPath ? 1 : 0.16) : e.isConverge ? 0.62 : 0.88;
    const strokeWidth = inPath ? 3.5 : e.isConverge ? 1.8 : 2.2;

    return {
      id: e.id,
      source: e.source,
      target: e.target,
      type: 'smoothstep',
      animated: inPath,
      label: e.label,
      style: {
        stroke,
        strokeWidth,
        opacity,
        strokeDasharray: e.isContrast ? '6 5' : e.isConverge && !inPath ? '5 4' : undefined,
      },
      labelStyle: {
        fill: inPath ? '#9F1239' : '#334155',
        fontWeight: 700,
        fontSize: 11,
      },
      labelBgStyle: {
        fill: inPath ? '#FFF1F2' : '#FFFFFF',
        fillOpacity: hasHighlight && !inPath ? 0.45 : 0.94,
        stroke: inPath ? '#FDA4AF' : '#CBD5E1',
        strokeWidth: 1,
      },
      labelBgPadding: [6, 3] as [number, number],
      labelBgBorderRadius: 6,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: stroke,
        width: 18,
        height: 18,
      },
    };
  });

  return { rfNodes, rfEdges };
}

/** Computes the exact unique causal path from root -> nodeId -> convergence spine */
export function computeCausalPath(
  nodeId: string,
  nodeMap: Record<string, TreeNodeSpec>,
  convergeIds: readonly string[]
): Set<string> {
  const path = new Set<string>();
  const convergeSet = new Set<string>(convergeIds);
  if (!nodeMap[nodeId]) return path;

  // Walk upward to root
  let cur: TreeNodeSpec | undefined = nodeMap[nodeId];
  while (cur) {
    path.add(cur.id);
    cur = cur.parentId ? nodeMap[cur.parentId] : undefined;
  }

  // If the clicked node is a terminal method (or a non-convergence node), also light up its convergence spine!
  // Special case: ci_ref_range connects directly to ci_notes (contrast), bypassing ci_calc
  if (!convergeSet.has(nodeId)) {
    const startIdx =
      nodeId === 'ci_ref_range' && convergeIds.includes('ci_notes')
        ? convergeIds.indexOf('ci_notes')
        : 0;
    for (let i = startIdx; i < convergeIds.length; i++) {
      path.add(convergeIds[i]);
    }
  } else {
    // Clicked a convergence node itself -> include downstream convergence nodes
    const idx = convergeIds.indexOf(nodeId);
    for (let i = idx; i < convergeIds.length; i++) {
      path.add(convergeIds[i]);
    }
  }
  return path;
}
