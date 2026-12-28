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
import { AUX_TOPICS } from '../data/auxTopics';
import { QUIZ_BANK } from '../data/quizBank';
import { formatRichMathNodes } from '../components/MathTex';
import { buildVerticalDiamondGraph, computeCausalPath } from './dagreLayout';

function expandAll(nodes: typeof HYPOTHESIS_NODES): Record<string, boolean> {
  const m: Record<string, boolean> = {};
  for (const n of nodes) {
    if (n.childrenIds?.length) m[n.id] = true;
  }
  return m;
}

describe('Vertical diamond DAG layout & 2022 syllabus invariants', () => {
  it('strictly aligns all key node and aux syllabus levels with the official 2022 .doc syllabus', () => {
    // Chapter 5: Parameter Estimation & Hypothesis Testing
    expect(CI_NODE_MAP.ci_sampling.level).toBe('familiar'); // 熟悉：样本均数的抽样分布与标准误
    expect(CI_NODE_MAP.ci_point.level).toBe('know'); // 了解：大纲未列掌握/熟悉，仅作PPT概念引出
    expect(CI_NODE_MAP.ci_mean_sigma.level).toBe('master'); // 掌握：总体均数的区间估计
    expect(CI_NODE_MAP.ci_mean_t.level).toBe('master'); // 掌握：总体均数的区间估计 (t分布法)
    expect(CI_NODE_MAP.ci_mean_z.level).toBe('master'); // 掌握：总体均数的区间估计 (正态近似法)
    expect(CI_NODE_MAP.ci_notes.level).toBe('master'); // 掌握：置信区间的注意事项
    expect(CI_NODE_MAP.ci_ref_range.level).toBe('familiar'); // 第三章熟悉：医学参考值范围的制定
    expect(CI_NODE_MAP.ci_one_sided.level).toBe('know'); // 了解：单侧延伸
    expect(CI_NODE_MAP.ci_diff.level).toBe('know'); // 了解：CI与检验关系延伸
    expect(CI_NODE_MAP.ci_rate.level).toBe('know'); // 了解：教材拓展
    expect(CI_NODE_MAP.ci_interpret.level).toBe('know'); // 了解：置信区间估计和假设检验的关系

    // Chapter 6: t-test
    expect(HYPOTHESIS_NODE_MAP.ht_one_sample.level).toBe('master');
    expect(HYPOTHESIS_NODE_MAP.ht_paired_t.level).toBe('master');
    expect(HYPOTHESIS_NODE_MAP.ht_ind_eq.level).toBe('master');
    expect(HYPOTHESIS_NODE_MAP.ht_ind_welch.level).toBe('know'); // 了解：t'检验

    // Chapter 8: Chi-square
    expect(HYPOTHESIS_NODE_MAP.ht_qual.level).toBe('familiar'); // 熟悉：χ²检验的基本思想
    expect(HYPOTHESIS_NODE_MAP.ht_chi_pearson.level).toBe('master'); // 掌握：四格表资料χ²
    expect(HYPOTHESIS_NODE_MAP.ht_chi_yates.level).toBe('master'); // 掌握：四格表校正公式
    expect(HYPOTHESIS_NODE_MAP.ht_chi_fisher.level).toBe('know'); // 了解：Fisher确切概率法
    expect(HYPOTHESIS_NODE_MAP.ht_mc_std.level).toBe('master'); // 掌握：配对设计两样本率χ²
    expect(HYPOTHESIS_NODE_MAP.ht_mc_corr.level).toBe('master'); // 掌握：配对校正公式
    expect(HYPOTHESIS_NODE_MAP.ht_chi_rc.level).toBe('familiar'); // 熟悉：R×C列联表χ²

    // Decoupled Aux Topics
    expect(AUX_TOPICS.aux_ci_notes.level).toBe('master');
    expect(AUX_TOPICS.aux_ref_vs_ci.level).toBe('master');
    expect(AUX_TOPICS.aux_spss_tables.level).toBe('master');
    expect(AUX_TOPICS.aux_ladder.level).toBe('familiar');
    expect(AUX_TOPICS.aux_se_clt.level).toBe('familiar');
    expect(AUX_TOPICS.aux_t_dist.level).toBe('familiar');
    expect(AUX_TOPICS.aux_design_skew.level).toBe('familiar');
    expect(AUX_TOPICS.aux_alpha_confound.level).toBe('familiar');
    expect(AUX_TOPICS.aux_chi2_z2.level).toBe('familiar');
    expect(AUX_TOPICS.aux_ch8_traps.level).toBe('familiar');
    expect(AUX_TOPICS.aux_errors_power.level).toBe('familiar');
    expect(AUX_TOPICS.aux_one_two_tail.level).toBe('know');
    expect(AUX_TOPICS.aux_8_redlines.level).toBe('know');
    expect(AUX_TOPICS.aux_equiv.level).toBe('know');

    // Every single node and aux topic MUST declare a valid 2022 syllabus level,
    // and every auxBadge topicId must resolve cleanly
    const validLevels = new Set(['master', 'familiar', 'know']);
    for (const n of [...HYPOTHESIS_NODES, ...CI_NODES]) {
      expect(validLevels.has(n.level), `Missing/invalid syllabus level on node ${n.id}`).toBe(true);
      for (const b of n.auxBadges ?? []) {
        if (!b.topicId.startsWith('__')) {
          expect(AUX_TOPICS[b.topicId], `Dangling auxBadge ${b.topicId} on ${n.id}`).toBeDefined();
        }
      }
    }
    for (const [id, topic] of Object.entries(AUX_TOPICS)) {
      expect(validLevels.has(topic.level), `Missing/invalid syllabus level on aux ${id}`).toBe(true);
    }
  });

  it('guarantees zero dead-end nodes in default and fully expanded states (View 1 & View 2)', () => {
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
      for (const e of rfEdges) outDeg.set(e.source, (outDeg.get(e.source) ?? 0) + 1);
      for (const n of rfNodes) {
        if (n.id === 'ht_conclusion') expect(outDeg.get(n.id)).toBe(0);
        else expect(outDeg.get(n.id), `HT dead-end: ${n.id}`).toBeGreaterThan(0);
      }
    }

    for (const expanded of [DEFAULT_CI_EXPANDED, expandAll(CI_NODES)]) {
      const { rfNodes, rfEdges } = buildVerticalDiamondGraph({
        nodes: CI_NODES,
        nodeMap: CI_NODE_MAP,
        expanded,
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
    }
  });

  it('guarantees zero overlapping bounding boxes when View 1 and View 2 are fully expanded', () => {
    const checkNoOverlap = (rfNodes: ReturnType<typeof buildVerticalDiamondGraph>['rfNodes']) => {
      for (let i = 0; i < rfNodes.length; i++) {
        for (let j = i + 1; j < rfNodes.length; j++) {
          const a = rfNodes[i];
          const b = rfNodes[j];
          const aw = (a.style?.width as number) || 300;
          const bw = (b.style?.width as number) || 300;
          const ah = 150;
          const bh = 150;
          const overlapX = a.position.x < b.position.x + bw && a.position.x + aw > b.position.x;
          const overlapY = a.position.y < b.position.y + bh && a.position.y + ah > b.position.y;
          expect(overlapX && overlapY, `Overlap between ${a.id} and ${b.id}`).toBe(false);
        }
      }
    };

    const htAll = buildVerticalDiamondGraph({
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
    expect(htAll.rfNodes).toHaveLength(HYPOTHESIS_NODES.length);
    checkNoOverlap(htAll.rfNodes);

    const ciAll = buildVerticalDiamondGraph({
      nodes: CI_NODES,
      nodeMap: CI_NODE_MAP,
      expanded: expandAll(CI_NODES),
      convergeIds: CI_CONVERGE_IDS,
      selectedNodeId: 'ci_mean_t',
      highlightNodeIds: computeCausalPath('ci_mean_t', CI_NODE_MAP, CI_CONVERGE_IDS),
      syllabusDimIds: new Set(),
      searchHitId: null,
      convergenceProfile: CI_NODE_MAP.ci_mean_t.convergenceProfile!,
      quizMode: false,
      quizSolvedIds: new Set(),
      quizNextParentId: null,
      quizWrongNodeId: null,
    });
    expect(ciAll.rfNodes).toHaveLength(CI_NODES.length);
    checkNoOverlap(ciAll.rfNodes);
  });

  it('validates all 18 Blind Quiz questions (12 Hypothesis + 6 Parameter Estimation) and bright candidate highlight', () => {
    expect(HYPOTHESIS_TERMINAL_IDS).toHaveLength(10);
    expect(CI_TERMINAL_IDS).toHaveLength(8);
    expect(QUIZ_BANK).toHaveLength(18);
    expect(QUIZ_BANK.filter((q) => q.targetView === 'hypothesis')).toHaveLength(12);
    expect(QUIZ_BANK.filter((q) => q.targetView === 'ci')).toHaveLength(6);

    for (const q of QUIZ_BANK) {
      const map = q.targetView === 'ci' ? CI_NODE_MAP : HYPOTHESIS_NODE_MAP;
      let prevParent = q.targetView === 'ci' ? 'ci_entry' : 'ht_var_type';
      for (const nid of q.targetPath) {
        const spec = map[nid];
        expect(spec, `missing quiz node ${nid}`).toBeDefined();
        expect(spec.parentId, `broken parent chain in ${q.id} at ${nid}`).toBe(prevParent);
        prevParent = nid;
      }
      const last = map[q.targetPath[q.targetPath.length - 1]];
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

  it('formats inline prose statistical symbols cleanly without raw underscore/caret leaks', () => {
    const sample = 't_(0.05/2, 24) = 2.064，S_X̄ = S/√n，S_(X̄₁−X̄₂)，χ²_c，T_min，α_总 = 1 − 0.95^m，t\'_α';
    const nodes = formatRichMathNodes(sample);
    // All raw ASCII math underscores and ^m should be transformed into React elements
    const rawStrings = nodes.filter((n): n is string => typeof n === 'string').join('');
    expect(rawStrings).not.toContain('_');
    expect(rawStrings).not.toContain('^m');
    expect(nodes.length).toBeGreaterThan(8);
  });
});
