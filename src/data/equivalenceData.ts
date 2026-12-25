import type { PresetKey } from '../stats/presets';

export interface EquivPairRow {
  id: string;
  scenario: string;
  nullValue: string;
  ciTitle: string;
  ciTex: string;
  ciRule: string;
  testTitle: string;
  testTex: string;
  testRule: string;
  spssNote: string;
  preset: PresetKey;
}

export const EQUIV_PAIR_ROWS: EquivPairRow[] = [
  {
    id: 'eq_one_sample',
    scenario: '① 单样本总体均数 μ vs 已知常模 μ₀',
    nullValue: 'μ₀',
    ciTitle: '总体均数 μ 的双侧 (1−α) CI',
    ciTex: String.raw`\bar{X} \pm t_{\alpha/2,\,n-1}\cdot \frac{S}{\sqrt{n}}`,
    ciRule: 'CI 不包含 μ₀ ⇔ 拒绝 H₀；包含 μ₀ ⇔ 不拒绝 H₀',
    testTitle: '单样本 t 检验 (H₀: μ = μ₀)',
    testTex: String.raw`t = \frac{\bar{X} - \mu_0}{S_{\bar{X}}} = \frac{\bar{X} - \mu_0}{S / \sqrt{n}},\quad \nu = n - 1`,
    testRule: '|t| ≥ t_(α/2, n−1) ⇔ P ≤ α ⇔ 拒绝 H₀',
    spssNote: 'One-Sample Test 与 Explore 均按精确 t(n−1) 输出，100% 一致',
    preset: 'mountain',
  },
  {
    id: 'eq_paired',
    scenario: '② 配对设计差值总体均数 μ_d vs 0',
    nullValue: '0',
    ciTitle: '差值均数 μ_d 的双侧 (1−α) CI',
    ciTex: String.raw`\bar{d} \pm t_{\alpha/2,\,n-1}\cdot \frac{S_d}{\sqrt{n}}`,
    ciRule: 'CI 不包含 0 ⇔ 拒绝 H₀；包含 0 ⇔ 不拒绝 H₀',
    testTitle: '配对 t 检验 (H₀: μ_d = 0)',
    testTex: String.raw`t = \frac{\bar{d} - \mu_d}{S_{\bar{d}}} = \frac{\bar{d}}{S_d / \sqrt{n}},\quad \nu = n - 1`,
    testRule: '|t| ≥ t_(α/2, n−1) ⇔ P ≤ α ⇔ 拒绝 H₀',
    spssNote: 'Paired Samples Test 同一行同时给出 t、Sig. 与差值 95% CI',
    preset: 'coffee',
  },
  {
    id: 'eq_ind',
    scenario: '③ 两独立样本总体均数差 (μ₁ − μ₂) vs 0',
    nullValue: '0',
    ciTitle: '均数差 (μ₁−μ₂) 的双侧 (1−α) CI',
    ciTex: String.raw`(\bar{X}_1-\bar{X}_2) \pm t_{\alpha/2,\,\nu}\cdot S_{\bar{X}_1-\bar{X}_2}`,
    ciRule: '差值 CI 不含 0 ⇔ 拒绝 H₀（切勿只看两组各自 CI 重叠！）',
    testTitle: "两独立 t / t' 检验 (H₀: μ₁ = μ₂)",
    testTex: String.raw`t = \frac{\bar{X}_1 - \bar{X}_2}{S_{\bar{X}_1-\bar{X}_2}},\quad \nu = n_1+n_2-2\text{ (或 }\nu'\text{)}`,
    testRule: '|t| ≥ t_(α/2, ν) ⇔ P ≤ α ⇔ 拒绝 H₀',
    spssNote: 'Independent Samples Test 第 1/2 行均同步打印差值 95% CI',
    preset: 'ind_eq',
  },
  {
    id: 'eq_one_sided',
    scenario: '④ 单侧置信限 vs 单侧假设检验',
    nullValue: 'μ₀',
    ciTitle: '单侧 (1−α) 下限 (C_L, +∞) 或上限 (−∞, C_U)',
    ciTex: String.raw`C_L = \bar{X} - t_{\alpha,\,\nu} S_{\bar{X}} \quad (\text{大样本 } Z_{0.05}=1.64)`,
    ciRule: '下限 C_L > μ₀ ⇔ 右侧单侧拒绝 H₀；上限 C_U < μ₀ ⇔ 左侧单侧拒绝 H₀',
    testTitle: '单侧假设检验 (H₁: μ > μ₀ 或 μ < μ₀)',
    testTex: String.raw`t = \frac{\bar{X}-\mu_0}{S_{\bar{X}}} \ge t_{\alpha,\,\nu} \quad (\text{且方向一致！})`,
    testRule: '方向一致且统计量越过单侧界值 ⇔ 单侧 P ≤ α',
    spssNote: 'SPSS 双侧 Sig. 核对方向后 ÷ 2，与单侧置信限结论完全同步',
    preset: 'bp_drug',
  },
];
