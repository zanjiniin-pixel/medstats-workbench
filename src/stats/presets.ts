export type CalcMode = 'mean_ci' | 'mean_test' | 'rate_ci' | 'two_t' | 'chi2_2x2' | 'chi2_rc';
export type TailType = 'two' | 'gt' | 'lt';
export type CaliberChoice = 'ppt' | 'z' | 't';
export type TwoTSub = 'pair' | 'ind';
export type Chi2Sub = 'ind2x2' | 'mcnemar';
export type VarOpt = 'auto' | 'eq' | 'un';

export type PresetKey =
  | 'pulse'
  | 'sigma_known'
  | 'boy150'
  | 'mountain'
  | 'plateau'
  | 'reverse'
  | 'bp_drug'
  | 'anemia'
  | 'coffee'
  | 'ind_eq'
  | 'mice_uneq'
  | 'chi_std'
  | 'chi_yates'
  | 'chi_fisher'
  | 'chi_mcnemar'
  | 'chi_mc_eq'
  | 'chi_rc'
  | 'chi_ex83';

export interface PresetConfig {
  key: PresetKey;
  label: string;
  chipTone: 'teal' | 'crimson' | 'danger' | 'slate' | 'indigo' | 'orange' | 'amber';
  mode: CalcMode;
  sub?: TwoTSub | Chi2Sub;
  xbar?: number;
  sd?: number;
  n?: number;
  mu0?: number;
  sigma?: 'yes' | 'no';
  alpha: '0.05' | '0.01';
  tail?: TailType;
  x?: number;
  nR?: number;
  dbar?: number;
  sdD?: number;
  nP?: number;
  x1?: number;
  s1?: number;
  n1?: number;
  x2?: number;
  s2?: number;
  n2?: number;
  varOpt?: VarOpt;
  a?: number;
  b?: number;
  c?: number;
  d?: number;
  r?: number;
  cCols?: number;
  mat?: number[][];
}

export const PRESET_LIST: PresetConfig[] = [
  {
    key: 'pulse',
    label: '脉搏n=25 CI',
    chipTone: 'teal',
    mode: 'mean_ci',
    xbar: 72,
    sd: 8,
    n: 25,
    mu0: 70,
    sigma: 'no',
    alpha: '0.05',
    tail: 'two',
  },
  {
    key: 'sigma_known',
    label: '例1 已知σ=4.9 Z法CI',
    chipTone: 'teal',
    mode: 'mean_ci',
    xbar: 121.7,
    sd: 4.9,
    n: 25,
    mu0: 123.7,
    sigma: 'yes',
    alpha: '0.05',
    tail: 'two',
  },
  {
    key: 'boy150',
    label: '7岁男童n=150 CI',
    chipTone: 'teal',
    mode: 'mean_ci',
    xbar: 123.8,
    sd: 4.7,
    n: 150,
    mu0: 123,
    sigma: 'no',
    alpha: '0.05',
    tail: 'two',
  },
  {
    key: 'mountain',
    label: '例5-4 山区男童n=200',
    chipTone: 'crimson',
    mode: 'mean_test',
    xbar: 116.3,
    sd: 4.7,
    n: 200,
    mu0: 118.8,
    sigma: 'no',
    alpha: '0.05',
    tail: 'two',
  },
  {
    key: 'plateau',
    label: '高原血红蛋白单侧',
    chipTone: 'crimson',
    mode: 'mean_test',
    xbar: 146,
    sd: 24,
    n: 60,
    mu0: 140,
    sigma: 'no',
    alpha: '0.05',
    tail: 'gt',
  },
  {
    key: 'reverse',
    label: '⚠️ 单侧反方向陷阱',
    chipTone: 'danger',
    mode: 'mean_test',
    xbar: 135.2,
    sd: 14.2,
    n: 60,
    mu0: 140,
    sigma: 'no',
    alpha: '0.05',
    tail: 'gt',
  },
  {
    key: 'bp_drug',
    label: '新药降压单侧下限',
    chipTone: 'teal',
    mode: 'mean_ci',
    xbar: 12.7,
    sd: 5.6,
    n: 100,
    mu0: 10,
    sigma: 'no',
    alpha: '0.05',
    tail: 'gt',
  },
  {
    key: 'anemia',
    label: '例6-6 贫血率CI',
    chipTone: 'slate',
    mode: 'rate_ci',
    x: 86,
    nR: 250,
    alpha: '0.05',
  },
  {
    key: 'coffee',
    label: '咖啡配对t(n=12)',
    chipTone: 'indigo',
    mode: 'two_t',
    sub: 'pair',
    dbar: 0.8,
    sdD: 0.741,
    nP: 12,
    alpha: '0.05',
    tail: 'two',
  },
  {
    key: 'ind_eq',
    label: '两独立t(方差齐)',
    chipTone: 'indigo',
    mode: 'two_t',
    sub: 'ind',
    x1: 42.6,
    s1: 4.8,
    n1: 15,
    x2: 37.4,
    s2: 4.5,
    n2: 15,
    alpha: '0.05',
    tail: 'two',
    varOpt: 'auto',
  },
  {
    key: 'mice_uneq',
    label: "小白鼠t'(方差不齐)",
    chipTone: 'indigo',
    mode: 'two_t',
    sub: 'ind',
    x1: 45.75,
    s1: 4.2023,
    n1: 12,
    x2: 36.538,
    s2: 1.808,
    n2: 13,
    alpha: '0.05',
    tail: 'two',
    varOpt: 'auto',
  },
  {
    key: 'chi_std',
    label: '四格表Pearson',
    chipTone: 'orange',
    mode: 'chi2_2x2',
    sub: 'ind2x2',
    a: 46,
    b: 14,
    c: 30,
    d: 30,
    alpha: '0.05',
  },
  {
    key: 'chi_yates',
    label: '四格表Yates校正',
    chipTone: 'orange',
    mode: 'chi2_2x2',
    sub: 'ind2x2',
    a: 13,
    b: 1,
    c: 15,
    d: 13,
    alpha: '0.05',
  },
  {
    key: 'chi_fisher',
    label: '四格表Fisher精确',
    chipTone: 'orange',
    mode: 'chi2_2x2',
    sub: 'ind2x2',
    a: 1,
    b: 7,
    c: 6,
    d: 3,
    alpha: '0.05',
  },
  {
    key: 'chi_mcnemar',
    label: '配对McNemar',
    chipTone: 'orange',
    mode: 'chi2_2x2',
    sub: 'mcnemar',
    a: 25,
    b: 18,
    c: 4,
    d: 33,
    alpha: '0.05',
  },
  {
    key: 'chi_mc_eq',
    label: '⚠️ b=c≠一致',
    chipTone: 'amber',
    mode: 'chi2_2x2',
    sub: 'mcnemar',
    a: 35,
    b: 15,
    c: 15,
    d: 35,
    alpha: '0.05',
  },
  {
    key: 'chi_rc',
    label: 'DN组 ACE基因型 2×3',
    chipTone: 'orange',
    mode: 'chi2_rc',
    r: 2,
    cCols: 3,
    mat: [
      [24, 38, 18],
      [10, 42, 28],
    ],
    alpha: '0.05',
  },
  {
    key: 'chi_ex83',
    label: '例8-3 高血压3×2',
    chipTone: 'orange',
    mode: 'chi2_rc',
    r: 3,
    cCols: 2,
    mat: [
      [74, 6],
      [58, 22],
      [71, 9],
    ],
    alpha: '0.05',
  },
];

export const PRESETS: Record<PresetKey, PresetConfig> = PRESET_LIST.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<PresetKey, PresetConfig>
);

export interface CalcValues {
  xbar: number;
  sd: number;
  n: number;
  mu0: number;
  sigma: 'yes' | 'no';
  alpha: '0.05' | '0.01';
  tail: TailType;
  x: number;
  nR: number;
  dbar: number;
  sdD: number;
  nP: number;
  x1: number;
  s1: number;
  n1: number;
  x2: number;
  s2: number;
  n2: number;
  varOpt: VarOpt;
  a: number;
  b: number;
  c: number;
  d: number;
  rcRows: number;
  rcCols: number;
  rcMatrix: number[][];
}

export const DEFAULT_CALC_VALUES: CalcValues = {
  xbar: 72,
  sd: 8,
  n: 25,
  mu0: 70,
  sigma: 'no',
  alpha: '0.05',
  tail: 'two',
  x: 86,
  nR: 250,
  dbar: 0.8,
  sdD: 0.741,
  nP: 12,
  x1: 42.6,
  s1: 4.8,
  n1: 15,
  x2: 37.4,
  s2: 4.5,
  n2: 15,
  varOpt: 'auto',
  a: 46,
  b: 14,
  c: 30,
  d: 30,
  rcRows: 2,
  rcCols: 3,
  rcMatrix: [
    [24, 38, 18],
    [10, 42, 28],
  ],
};
