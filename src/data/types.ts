import type { PresetKey } from '../stats/presets';

export type SyllabusLevel = 'master' | 'familiar' | 'know';
export type SyllabusFilter = 'all' | 'master' | 'mf';
export type WorkbenchView = 'hypothesis' | 'ci' | 'equivalence';

export type NodeRole =
  | 'entry'
  | 'gate'
  | 'category'
  | 'decision'
  | 'method'
  | 'converge';

export type NodeTheme =
  | 'navy'
  | 'quant'
  | 'qual'
  | 'est'
  | 'warn'
  | 'converge';

export interface WorkedStep {
  head: string;
  body: string;
}

export interface WorkedExample {
  badge: string;
  title: string;
  problem: string;
  steps: WorkedStep[];
  preset?: PresetKey;
}

export interface FormulaItem {
  label: string;
  tex: string;
  note?: string;
}

export interface NodeDetail {
  principle: string;
  caliber: string;
  workedExample?: WorkedExample;
  trap: string;
  formulas?: FormulaItem[];
}

export interface AuxBadge {
  topicId: string;
  label: string;
  kind: 'trap' | 'spss' | 'principle' | 'design' | 'power';
}

export interface DynamicConvergenceProfile {
  pathName: string;
  familyLabel: string;
  statTitle: string;
  statTex: string;
  dfLabel: string;
  dfNote: string;
  pvalueTableGuide: string;
  pvalueSpssGuide: string;
  conclusionReject: string;
  conclusionKeep: string;
  preset?: PresetKey;
}

export interface TreeNodeSpec {
  id: string;
  role: NodeRole;
  theme: NodeTheme;
  level: SyllabusLevel;
  conditionTag?: string;
  title: string;
  subtitle?: string;
  formulaTex?: string;
  maskKeys?: string[];
  parentId?: string;
  edgeLabel?: string;
  childrenIds?: string[];
  /** Optional lightweight callout displayed inside node (e.g., ANOVA >=3 groups hint) */
  callout?: {
    text: string;
    topicId: string;
  };
  /** Decoupled auxiliary badges opened in right drawer */
  auxBadges?: AuxBadge[];
  /** Whether this node is a terminal method that converges downward */
  isTerminalMethod?: boolean;
  /** Profile injected into convergence nodes when this method is selected */
  convergenceProfile?: DynamicConvergenceProfile;
  detail: NodeDetail;
}

export interface AuxTopic {
  id: string;
  level: SyllabusLevel;
  tag: string;
  title: string;
  badgeKind: 'trap' | 'spss' | 'principle' | 'design';
  summaryPoints: string[];
  /** Node ID in main/ci tree where search should center when matching this topic */
  anchorView: WorkbenchView;
  anchorNodeId: string;
  detail: NodeDetail;
}

export interface QuizQuestion {
  id: string;
  title: string;
  chapterTag: string;
  stem: string;
  /** Ordered sequence of clickable node IDs in View 1 starting from ht_var_type's children down to terminal leaf */
  targetPath: string[];
  /** Node-specific misconception explanation when user clicks a wrong branch */
  wrongHints: Record<string, string>;
  defaultWrongHint: string;
  successRubric: string[];
  preset?: PresetKey;
  /** Optional extra trap note shown after solving (e.g., ANOVA or ordered-data warning) */
  trapTakeaway?: string;
}
