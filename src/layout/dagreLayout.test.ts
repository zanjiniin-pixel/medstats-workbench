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
import {
  DEFAULT_ED_EXPANDED,
  ED_CONVERGE_IDS,
  ED_DEFAULT_PROFILE,
  EPI_DESIGN_NODE_MAP,
  EPI_DESIGN_NODES,
  EPI_DESIGN_TERMINAL_IDS,
} from '../epi/epiDesignTree';
import {
  DEFAULT_EF_EXPANDED,
  EF_CONVERGE_IDS,
  EF_DEFAULT_PROFILE,
  EPI_FREQ_NODE_MAP,
  EPI_FREQ_NODES,
  EPI_FREQ_TERMINAL_IDS,
} from '../epi/epiFreqTree';
import {
  DEFAULT_ES_EXPANDED,
  EPI_SCREEN_NODE_MAP,
  EPI_SCREEN_NODES,
  EPI_SCREEN_TERMINAL_IDS,
  ES_CONVERGE_IDS,
  ES_DEFAULT_PROFILE,
} from '../epi/epiScreenTree';
import { EPI_AUX_TOPICS } from '../epi/epiAuxTopics';
import { BIAS_MATRIX, EPI_STATS_CROSS_LINKS } from '../epi/epiBiasData';
import { EPI_PRESETS } from '../epi/epiPresets';
import { BIAS_SPOTTER_BANK, EPI_PATH_QUIZ_BANK } from '../epi/epiQuizBank';
import { PRESETS } from '../stats/presets';
import {
  DEFAULT_UT_EXPANDED,
  UNIFIED_AUX_TOPICS,
  UNIFIED_TERMINAL_IDS,
  UNIFIED_TREE_NODE_MAP,
  UNIFIED_TREE_NODES,
  UT_CONVERGE_IDS,
  UT_DEFAULT_PROFILE,
} from '../unified/unifiedTree';
import {
  BRIDGE_CONCEPT_CARDS,
  DUAL_ERROR_COMPARISON,
  UNIFIED_CASE_STUDIES,
} from '../unified/unifiedData';
import { UNIFIED_QUIZ_BANK } from '../unified/unifiedQuizBank';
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

  it('enforces zero dead-ends, zero overlaps, exact 2022 syllabus levels, and valid cross-links across all 3 Epidemiology diamond trees', () => {
    const validLevels = new Set(['master', 'familiar', 'know']);
    const allMaps = {
      hypothesis: HYPOTHESIS_NODE_MAP,
      ci: CI_NODE_MAP,
      epi_design: EPI_DESIGN_NODE_MAP,
      epi_freq: EPI_FREQ_NODE_MAP,
      epi_screen: EPI_SCREEN_NODE_MAP,
    } as const;

    const epiTrees = [
      {
        name: 'epi_design',
        nodes: EPI_DESIGN_NODES,
        nodeMap: EPI_DESIGN_NODE_MAP,
        convergeIds: ED_CONVERGE_IDS,
        defaultProfile: ED_DEFAULT_PROFILE,
        defaultExpanded: DEFAULT_ED_EXPANDED,
        terminalId: 'ed_causal',
      },
      {
        name: 'epi_freq',
        nodes: EPI_FREQ_NODES,
        nodeMap: EPI_FREQ_NODE_MAP,
        convergeIds: EF_CONVERGE_IDS,
        defaultProfile: EF_DEFAULT_PROFILE,
        defaultExpanded: DEFAULT_EF_EXPANDED,
        terminalId: 'ef_desc',
      },
      {
        name: 'epi_screen',
        nodes: EPI_SCREEN_NODES,
        nodeMap: EPI_SCREEN_NODE_MAP,
        convergeIds: ES_CONVERGE_IDS,
        defaultProfile: ES_DEFAULT_PROFILE,
        defaultExpanded: DEFAULT_ES_EXPANDED,
        terminalId: 'es_bias',
      },
    ] as const;

    expect(EPI_DESIGN_TERMINAL_IDS).toHaveLength(11);
    expect(EPI_FREQ_TERMINAL_IDS).toHaveLength(10);
    expect(EPI_SCREEN_TERMINAL_IDS).toHaveLength(5);

    for (const tree of epiTrees) {
      // 1. Syllabus & reference checks
      for (const n of tree.nodes) {
        expect(validLevels.has(n.level), `Invalid level on ${n.id}`).toBe(true);
        for (const b of n.auxBadges ?? []) {
          if (!b.topicId.startsWith('__')) {
            expect(EPI_AUX_TOPICS[b.topicId], `Dangling Epi auxBadge ${b.topicId} on ${n.id}`).toBeDefined();
          }
        }
        const preset = n.detail.workedExample?.epiPreset || n.convergenceProfile?.epiPreset;
        if (preset) {
          expect(EPI_PRESETS[preset as keyof typeof EPI_PRESETS], `Missing epiPreset ${preset} on ${n.id}`).toBeDefined();
        }
        for (const link of [n.crossLink, n.convergenceProfile?.crossLink]) {
          if (link && link.view in allMaps) {
            const targetMap = allMaps[link.view as keyof typeof allMaps];
            expect(targetMap[link.nodeId], `Dangling crossLink ${link.view}:${link.nodeId} on ${n.id}`).toBeDefined();
          }
        }
      }

      // 2. Zero dead-ends in default & fully expanded states
      for (const expanded of [tree.defaultExpanded, expandAll(tree.nodes)]) {
        const { rfNodes, rfEdges } = buildVerticalDiamondGraph({
          nodes: tree.nodes,
          nodeMap: tree.nodeMap,
          expanded,
          convergeIds: tree.convergeIds,
          selectedNodeId: null,
          highlightNodeIds: new Set(),
          syllabusDimIds: new Set(),
          searchHitId: null,
          convergenceProfile: tree.defaultProfile,
          quizMode: false,
          quizSolvedIds: new Set(),
          quizNextParentId: null,
          quizWrongNodeId: null,
        });
        const outDeg = new Map<string, number>();
        for (const n of rfNodes) outDeg.set(n.id, 0);
        for (const e of rfEdges) outDeg.set(e.source, (outDeg.get(e.source) ?? 0) + 1);
        for (const n of rfNodes) {
          if (n.id === tree.terminalId) expect(outDeg.get(n.id)).toBe(0);
          else expect(outDeg.get(n.id), `${tree.name} dead-end: ${n.id}`).toBeGreaterThan(0);
        }
      }

      // 3. Zero overlaps when fully expanded
      const full = buildVerticalDiamondGraph({
        nodes: tree.nodes,
        nodeMap: tree.nodeMap,
        expanded: expandAll(tree.nodes),
        convergeIds: tree.convergeIds,
        selectedNodeId: null,
        highlightNodeIds: new Set(),
        syllabusDimIds: new Set(),
        searchHitId: null,
        convergenceProfile: tree.defaultProfile,
        quizMode: false,
        quizSolvedIds: new Set(),
        quizNextParentId: null,
        quizWrongNodeId: null,
      });
      expect(full.rfNodes).toHaveLength(tree.nodes.length);
      for (let i = 0; i < full.rfNodes.length; i++) {
        for (let j = i + 1; j < full.rfNodes.length; j++) {
          const a = full.rfNodes[i];
          const b = full.rfNodes[j];
          const aw = (a.style?.width as number) || 300;
          const bw = (b.style?.width as number) || 300;
          const overlapX = a.position.x < b.position.x + bw && a.position.x + aw > b.position.x;
          const overlapY = a.position.y < b.position.y + 150 && a.position.y + 150 > b.position.y;
          expect(overlapX && overlapY, `${tree.name} overlap: ${a.id} & ${b.id}`).toBe(false);
        }
      }
    }

    // 4. Validate all Epi Aux Topics, Bias Matrix, Cross Links, and Dual Quiz Banks
    for (const [id, topic] of Object.entries(EPI_AUX_TOPICS)) {
      expect(validLevels.has(topic.level), `Invalid level on Epi aux ${id}`).toBe(true);
      const anchorMap = allMaps[topic.anchorView as keyof typeof allMaps];
      expect(anchorMap?.[topic.anchorNodeId], `Dangling anchor ${topic.anchorView}:${topic.anchorNodeId}`).toBeDefined();
    }
    for (const b of BIAS_MATRIX) {
      const m = allMaps[b.jumpView as keyof typeof allMaps];
      expect(m?.[b.jumpNodeId], `Dangling bias jump ${b.jumpView}:${b.jumpNodeId}`).toBeDefined();
    }
    for (const xl of EPI_STATS_CROSS_LINKS) {
      expect(allMaps[xl.epiTarget.view as keyof typeof allMaps]?.[xl.epiTarget.nodeId]).toBeDefined();
      expect(allMaps[xl.statsTarget.view as keyof typeof allMaps]?.[xl.statsTarget.nodeId]).toBeDefined();
    }

    expect(EPI_PATH_QUIZ_BANK).toHaveLength(18);
    for (const q of EPI_PATH_QUIZ_BANK) {
      const map = allMaps[q.targetView];
      let prevParent =
        q.targetView === 'epi_design'
          ? 'ed_intervene'
          : q.targetView === 'epi_freq'
            ? 'ef_entry'
            : 'es_entry';
      for (const nid of q.targetPath) {
        const spec = map[nid];
        expect(spec, `Missing Epi quiz node ${nid}`).toBeDefined();
        expect(spec.parentId, `Broken Epi quiz chain in ${q.id} at ${nid}`).toBe(prevParent);
        prevParent = nid;
      }
      expect(map[q.targetPath[q.targetPath.length - 1]].isTerminalMethod).toBe(true);
    }

    expect(BIAS_SPOTTER_BANK).toHaveLength(10);
    for (const bq of BIAS_SPOTTER_BANK) {
      expect(bq.options.some((o) => o.id === bq.correctOptionId)).toBe(true);
    }
  });

  it('enforces zero dead-ends, zero overlaps, valid dual links/presets, and 12 chain quizzes in Unified tab (流统统一)', () => {
    const validLevels = new Set(['master', 'familiar', 'know']);
    const allMaps = {
      hypothesis: HYPOTHESIS_NODE_MAP,
      ci: CI_NODE_MAP,
      epi_design: EPI_DESIGN_NODE_MAP,
      epi_freq: EPI_FREQ_NODE_MAP,
      epi_screen: EPI_SCREEN_NODE_MAP,
      uni_tree: UNIFIED_TREE_NODE_MAP,
    } as const;

    expect(UNIFIED_TREE_NODES).toHaveLength(19);
    expect(UNIFIED_TERMINAL_IDS).toHaveLength(9);
    // Regression locks for 2022 official syllabus alignment
    expect(EPI_DESIGN_NODE_MAP.ed_ecological.level).toBe('know');
    expect(BIAS_MATRIX.find((b) => b.id === 'bias_ecological')?.level).toBe('know');
    expect(UNIFIED_TREE_NODE_MAP.ut_gate_epi.level).toBe('familiar');
    expect(UNIFIED_AUX_TOPICS.uni_aux_ci_vs_p.level).toBe('familiar');
    expect(BRIDGE_CONCEPT_CARDS.find((c) => c.id === 'br_ci_zero_vs_one')?.level).toBe('familiar');

    // 1. Syllabus levels, aux badges, dual cross-links, and dual presets on every unified node
    for (const n of UNIFIED_TREE_NODES) {
      expect(validLevels.has(n.level), `Invalid level on ${n.id}`).toBe(true);
      for (const b of n.auxBadges ?? []) {
        if (!b.topicId.startsWith('__')) {
          expect(
            UNIFIED_AUX_TOPICS[b.topicId],
            `Dangling Unified auxBadge ${b.topicId} on ${n.id}`
          ).toBeDefined();
        }
      }
      const statsPreset = n.detail.workedExample?.preset || n.convergenceProfile?.preset;
      if (statsPreset) {
        expect(PRESETS[statsPreset], `Missing stats preset ${statsPreset} on ${n.id}`).toBeDefined();
      }
      const epiPreset = n.detail.workedExample?.epiPreset || n.convergenceProfile?.epiPreset;
      if (epiPreset) {
        expect(
          EPI_PRESETS[epiPreset as keyof typeof EPI_PRESETS],
          `Missing epiPreset ${epiPreset} on ${n.id}`
        ).toBeDefined();
      }
      for (const link of [
        n.crossLink,
        n.secondaryCrossLink,
        n.convergenceProfile?.crossLink,
        n.convergenceProfile?.secondaryCrossLink,
      ]) {
        if (link && link.view in allMaps) {
          const targetMap = allMaps[link.view as keyof typeof allMaps];
          expect(
            targetMap[link.nodeId],
            `Dangling unified crossLink ${link.view}:${link.nodeId} on ${n.id}`
          ).toBeDefined();
        }
      }
    }

    for (const [id, topic] of Object.entries(UNIFIED_AUX_TOPICS)) {
      expect(validLevels.has(topic.level), `Invalid level on Unified aux ${id}`).toBe(true);
      expect(UNIFIED_TREE_NODE_MAP[topic.anchorNodeId], `Dangling Unified anchor ${id}`).toBeDefined();
    }

    // 2. Zero dead-ends in default & fully expanded states
    for (const expanded of [DEFAULT_UT_EXPANDED, expandAll(UNIFIED_TREE_NODES)]) {
      const { rfNodes, rfEdges } = buildVerticalDiamondGraph({
        nodes: UNIFIED_TREE_NODES,
        nodeMap: UNIFIED_TREE_NODE_MAP,
        expanded,
        convergeIds: UT_CONVERGE_IDS,
        selectedNodeId: null,
        highlightNodeIds: new Set(),
        syllabusDimIds: new Set(),
        searchHitId: null,
        convergenceProfile: UT_DEFAULT_PROFILE,
        quizMode: false,
        quizSolvedIds: new Set(),
        quizNextParentId: null,
        quizWrongNodeId: null,
      });
      const outDeg = new Map<string, number>();
      for (const n of rfNodes) outDeg.set(n.id, 0);
      for (const e of rfEdges) outDeg.set(e.source, (outDeg.get(e.source) ?? 0) + 1);
      for (const n of rfNodes) {
        if (n.id === 'ut_gate_ebm') expect(outDeg.get(n.id)).toBe(0);
        else expect(outDeg.get(n.id), `uni_tree dead-end: ${n.id}`).toBeGreaterThan(0);
      }
    }

    // 3. Zero overlaps when fully expanded
    const full = buildVerticalDiamondGraph({
      nodes: UNIFIED_TREE_NODES,
      nodeMap: UNIFIED_TREE_NODE_MAP,
      expanded: expandAll(UNIFIED_TREE_NODES),
      convergeIds: UT_CONVERGE_IDS,
      selectedNodeId: 'ut_cc_matched_stat',
      highlightNodeIds: computeCausalPath('ut_cc_matched_stat', UNIFIED_TREE_NODE_MAP, UT_CONVERGE_IDS),
      syllabusDimIds: new Set(),
      searchHitId: null,
      convergenceProfile: UNIFIED_TREE_NODE_MAP.ut_cc_matched_stat.convergenceProfile!,
      quizMode: false,
      quizSolvedIds: new Set(),
      quizNextParentId: null,
      quizWrongNodeId: null,
    });
    expect(full.rfNodes).toHaveLength(UNIFIED_TREE_NODES.length);
    for (let i = 0; i < full.rfNodes.length; i++) {
      for (let j = i + 1; j < full.rfNodes.length; j++) {
        const a = full.rfNodes[i];
        const b = full.rfNodes[j];
        const aw = (a.style?.width as number) || 300;
        const bw = (b.style?.width as number) || 300;
        const overlapX = a.position.x < b.position.x + bw && a.position.x + aw > b.position.x;
        const overlapY = a.position.y < b.position.y + 150 && a.position.y + 150 > b.position.y;
        expect(overlapX && overlapY, `uni_tree overlap: ${a.id} & ${b.id}`).toBe(false);
      }
    }

    // 4. Bridge data & 6 end-to-end case studies
    expect(DUAL_ERROR_COMPARISON).toHaveLength(6);
    expect(BRIDGE_CONCEPT_CARDS).toHaveLength(6);
    for (const card of BRIDGE_CONCEPT_CARDS) {
      expect(validLevels.has(card.level)).toBe(true);
      if (card.jumpStats && card.jumpStats.view in allMaps) {
        expect(allMaps[card.jumpStats.view as keyof typeof allMaps][card.jumpStats.nodeId]).toBeDefined();
      }
      if (card.jumpEpi && card.jumpEpi.view in allMaps) {
        expect(allMaps[card.jumpEpi.view as keyof typeof allMaps][card.jumpEpi.nodeId]).toBeDefined();
      }
    }

    expect(UNIFIED_CASE_STUDIES).toHaveLength(6);
    for (const cs of UNIFIED_CASE_STUDIES) {
      expect(cs.steps).toHaveLength(4);
      if (cs.statsPreset) expect(PRESETS[cs.statsPreset]).toBeDefined();
      if (cs.epiPreset) expect(EPI_PRESETS[cs.epiPreset]).toBeDefined();
      if (cs.jumpEpi.view in allMaps) {
        expect(allMaps[cs.jumpEpi.view as keyof typeof allMaps][cs.jumpEpi.nodeId]).toBeDefined();
      }
      if (cs.jumpStats.view in allMaps) {
        expect(allMaps[cs.jumpStats.view as keyof typeof allMaps][cs.jumpStats.nodeId]).toBeDefined();
      }
    }

    // 5. All 12 Unified two-step chain blind quizzes + candidate non-dim check
    expect(UNIFIED_QUIZ_BANK).toHaveLength(12);
    for (const q of UNIFIED_QUIZ_BANK) {
      expect(q.targetPath).toHaveLength(2);
      const [step1, step2] = q.targetPath;
      expect(UNIFIED_TREE_NODE_MAP[step1]?.parentId).toBe('ut_epi_stage');
      expect(UNIFIED_TREE_NODE_MAP[step2]?.parentId).toBe(step1);
      expect(UNIFIED_TREE_NODE_MAP[step2]?.isTerminalMethod).toBe(true);
      if (q.statsPreset) expect(PRESETS[q.statsPreset]).toBeDefined();
      if (q.epiPreset) expect(EPI_PRESETS[q.epiPreset]).toBeDefined();
    }

    const quizStage2 = buildVerticalDiamondGraph({
      nodes: UNIFIED_TREE_NODES,
      nodeMap: UNIFIED_TREE_NODE_MAP,
      expanded: {
        ut_entry: true,
        ut_epi_stage: true,
        ut_cc_design: true,
      },
      convergeIds: UT_CONVERGE_IDS,
      selectedNodeId: null,
      highlightNodeIds: new Set(['ut_entry', 'ut_epi_stage', 'ut_cc_design']),
      syllabusDimIds: new Set(),
      searchHitId: null,
      convergenceProfile: UT_DEFAULT_PROFILE,
      quizMode: true,
      quizSolvedIds: new Set(['ut_cc_design']),
      quizNextParentId: 'ut_cc_design',
      quizWrongNodeId: null,
    });
    const matchedLeaf = quizStage2.rfNodes.find((n) => n.id === 'ut_cc_matched_stat');
    expect(matchedLeaf?.data.quizState).toBe('target-next');
    expect(matchedLeaf?.data.isDimmedByPath).toBe(false);
  });
});
