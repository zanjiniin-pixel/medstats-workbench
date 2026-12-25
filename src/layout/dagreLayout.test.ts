import { describe, expect, it } from 'vitest';
import {
  DEFAULT_HT_EXPANDED,
  HT_CONVERGE_IDS,
  HT_DEFAULT_PROFILE,
  HYPOTHESIS_NODE_MAP,
  HYPOTHESIS_NODES,
  HYPOTHESIS_TERMINAL_IDS,
} from '../data/hypothesisTree';
import {
  CI_CONVERGE_IDS,
  CI_DEFAULT_PROFILE,
  CI_NODE_MAP,
  CI_NODES,
  CI_TERMINAL_IDS,
  DEFAULT_CI_EXPANDED,
} from '../data/ciTree';
import { QUIZ_BANK } from '../data/quizBank';
import { buildVerticalDiamondGraph, computeCausalPath } from './dagreLayout';

function expandAll(nodes: typeof HYPOTHESIS_NODES): Record<string, boolean> {
  const m: Record<string, boolean> = {};
  for (const n of nodes) {
    if (n.childrenIds?.length) m[n.id] = true;
  }
  return m;
}

describe('Vertical diamond DAG layout invariants', () => {
  it('guarantees zero dead-end nodes in default and fully expanded states (View 1)', () => {
    for (const expanded of [DEFAULT_HT_EXPANDED, expandAll(HYPOTHESIS_NODES)]) {
      const { rfNodes, rfEdges } = buildVerticalDiamondGraph({
        nodes: HYPOTHESIS_NODES,
        nodeMap: HYPOTHESIS_NODE_MAP,
        expanded,
        convergeIds: HT_CONVERGE_IDS,
        selectedNodeId: null,
        highlightNodeIds: new Set(),
        syllabusDimIds: new Set(),
        searchHitId: null,
        convergenceProfile: HT_DEFAULT_PROFILE,
        quizMode: false,
        quizSolvedIds: new Set(),
        quizNextParentId: null,
        quizWrongNodeId: null,
      });

      const outDeg = new Map<string, number>();
      for (const n of rfNodes) outDeg.set(n.id, 0);
      for (const e of rfEdges) {
        outDeg.set(e.source, (outDeg.get(e.source) ?? 0) + 1);
      }

      // Only the final conclusion node may have out-degree 0!
      for (const n of rfNodes) {
        if (n.id === 'ht_conclusion') {
          expect(outDeg.get(n.id)).toBe(0);
        } else {
          expect(outDeg.get(n.id), `dead-end node found: ${n.id}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('guarantees zero overlapping bounding boxes when View 1 is fully expanded', () => {
    const { rfNodes } = buildVerticalDiamondGraph({
      nodes: HYPOTHESIS_NODES,
      nodeMap: HYPOTHESIS_NODE_MAP,
      expanded: expandAll(HYPOTHESIS_NODES),
      convergeIds: HT_CONVERGE_IDS,
      selectedNodeId: 'ht_chi_yates',
      highlightNodeIds: computeCausalPath('ht_chi_yates', HYPOTHESIS_NODE_MAP, HT_CONVERGE_IDS),
      syllabusDimIds: new Set(),
      searchHitId: null,
      convergenceProfile: HYPOTHESIS_NODE_MAP.ht_chi_yates.convergenceProfile!,
      quizMode: false,
      quizSolvedIds: new Set(),
      quizNextParentId: null,
      quizWrongNodeId: null,
    });

    expect(rfNodes).toHaveLength(HYPOTHESIS_NODES.length);
    for (let i = 0; i < rfNodes.length; i++) {
      for (let j = i + 1; j < rfNodes.length; j++) {
        const a = rfNodes[i];
        const b = rfNodes[j];
        const aw = (a.style?.width as number) || 300;
        const bw = (b.style?.width as number) || 300;
        const ah = 140;
        const bh = 140;
        const overlapX = a.position.x < b.position.x + bw && a.position.x + aw > b.position.x;
        const overlapY = a.position.y < b.position.y + bh && a.position.y + ah > b.position.y;
        expect(overlapX && overlapY, `Overlap between ${a.id} and ${b.id}`).toBe(false);
      }
    }
  });

  it('guarantees zero dead-end nodes in View 2 (CI tree) and valid causal paths for all terminal leaves', () => {
    const { rfNodes, rfEdges } = buildVerticalDiamondGraph({
      nodes: CI_NODES,
      nodeMap: CI_NODE_MAP,
      expanded: DEFAULT_CI_EXPANDED,
      convergeIds: CI_CONVERGE_IDS,
      selectedNodeId: null,
      highlightNodeIds: new Set(),
      syllabusDimIds: new Set(),
      searchHitId: null,
      convergenceProfile: CI_DEFAULT_PROFILE,
      quizMode: false,
      quizSolvedIds: new Set(),
      quizNextParentId: null,
      quizWrongNodeId: null,
    });

    const outDeg = new Map<string, number>();
    for (const n of rfNodes) outDeg.set(n.id, 0);
    for (const e of rfEdges) outDeg.set(e.source, (outDeg.get(e.source) ?? 0) + 1);
    for (const n of rfNodes) {
      if (n.id === 'ci_interpret') expect(outDeg.get(n.id)).toBe(0);
      else expect(outDeg.get(n.id), `CI dead-end: ${n.id}`).toBeGreaterThan(0);
    }

    expect(HYPOTHESIS_TERMINAL_IDS).toHaveLength(10);
    for (const leafId of HYPOTHESIS_TERMINAL_IDS) {
      const p = computeCausalPath(leafId, HYPOTHESIS_NODE_MAP, HT_CONVERGE_IDS);
      expect(p.has('ht_entry')).toBe(true);
      expect(p.has('ht_var_type')).toBe(true);
      expect(p.has(leafId)).toBe(true);
      expect(p.has('ht_stat')).toBe(true);
      expect(p.has('ht_pvalue')).toBe(true);
      expect(p.has('ht_conclusion')).toBe(true);
    }

    expect(CI_TERMINAL_IDS).toHaveLength(6);
    for (const leafId of CI_TERMINAL_IDS) {
      const p = computeCausalPath(leafId, CI_NODE_MAP, CI_CONVERGE_IDS);
      expect(p.has('ci_entry')).toBe(true);
      expect(p.has(leafId)).toBe(true);
      expect(p.has('ci_interpret')).toBe(true);
    }
  });

  it('validates all Blind Quiz target paths form valid parent-to-leaf chains', () => {
    expect(QUIZ_BANK.length).toBeGreaterThanOrEqual(12);
    for (const q of QUIZ_BANK) {
      expect(q.targetPath.length).toBeGreaterThanOrEqual(2);
      let prevParent = 'ht_var_type';
      for (const nid of q.targetPath) {
        const spec = HYPOTHESIS_NODE_MAP[nid];
        expect(spec, `missing quiz node ${nid}`).toBeDefined();
        expect(spec.parentId, `broken parent chain in ${q.id} at ${nid}`).toBe(prevParent);
        prevParent = nid;
      }
      const last = HYPOTHESIS_NODE_MAP[q.targetPath[q.targetPath.length - 1]];
      expect(last.isTerminalMethod, `quiz ${q.id} must end at a terminal leaf`).toBe(true);
    }

    // Verify next-step candidate nodes are never dimmed while earlier steps are highlighted in quiz mode
    const { rfNodes } = buildVerticalDiamondGraph({
      nodes: HYPOTHESIS_NODES,
      nodeMap: HYPOTHESIS_NODE_MAP,
      expanded: { ...DEFAULT_HT_EXPANDED, ht_quant: true },
      convergeIds: HT_CONVERGE_IDS,
      selectedNodeId: null,
      highlightNodeIds: new Set(['ht_entry', 'ht_var_type', 'ht_quant']),
      syllabusDimIds: new Set(),
      searchHitId: null,
      convergenceProfile: HT_DEFAULT_PROFILE,
      quizMode: true,
      quizSolvedIds: new Set(['ht_quant']),
      quizNextParentId: 'ht_quant',
      quizWrongNodeId: null,
    });
    const pairedNode = rfNodes.find((n) => n.id === 'ht_paired_t');
    expect(pairedNode?.data.quizState).toBe('target-next');
    expect(pairedNode?.data.isDimmedByPath).toBe(false);
  });
});
