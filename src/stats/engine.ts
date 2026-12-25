import { MathLib, fmtP, fmtSpssSig } from './mathLib';
import type {
  CalcMode,
  CalcValues,
  CaliberChoice,
  Chi2Sub,
  TailType,
  TwoTSub,
} from './presets';

export type PlotSpec =
  | {
      kind: 't_or_z';
      title: string;
      useZ: boolean;
      df: number;
      alpha: number;
      tail: TailType;
      crit: number;
      stat: number;
      pVal: number;
      allowOverlayZ: boolean;
    }
  | {
      kind: 'chi2';
      title: string;
      df: number;
      alpha: number;
      crit: number;
      stat: number;
      pVal: number;
    }
  | {
      kind: 'hypergeom';
      title: string;
      r1: number;
      r2: number;
      c1: number;
      obsA: number;
      pObs: number;
      pTwo: number;
    };

export interface SpssCell {
  text: string;
  alignLeft?: boolean;
  highlight?: boolean;
}

export interface SpssRow {
  cells: SpssCell[];
  highlightRow?: boolean;
}

export interface SpssTableSpec {
  title: string;
  menuPath: string;
  headers: string[];
  rows: SpssRow[];
  footnoteHtml: string;
}

export interface EngineInput {
  mode: CalcMode;
  caliberChoice: CaliberChoice;
  twoTSub: TwoTSub;
  chi2Sub: Chi2Sub;
  vals: CalcValues;
}

export interface EngineResult {
  error?: string;
  alertTitle?: string;
  alertBody?: string;
  plot?: PlotSpec;
  spss?: SpssTableSpec;
  answerText: string;

  // Structured payload for rich UI & strict numeric unit tests
  mode: CalcMode;
  subMode?: string;
  statLabel?: string;
  statValue?: number;
  df?: number;
  critValue?: number;
  pValue?: number;
  reject?: boolean;

  // CI fields
  estValue?: number;
  seValue?: number;
  ciLower?: number;
  ciUpper?: number;
  ciRefValue?: number;
  ciContainsRef?: boolean;
  ciEquivAgree?: boolean;
  tail?: TailType;
  pctLabel?: string;
  useZ?: boolean;
  lookPath?: string;

  // Caliber comparison (n > 50, sigma unknown)
  caliberInfo?: {
    n: number;
    df: number;
    critZ: number;
    critT: number;
    diffW: number;
  };

  // Rate CI extras
  rateInfo?: {
    x: number;
    n: number;
    p: number;
    np: number;
    nq: number;
    sp: number;
  };

  // Two independent t extras
  indTInfo?: {
    fStat: number;
    dfF1: number;
    dfF2: number;
    pF: number;
    equalVar: boolean;
    sc2: number;
    dfEq: number;
    dfUn: number;
    tCoxCrit: number;
    preGrayZone: boolean;
    diff: number;
  };

  // Chi2 2x2 independent extras
  chi2IndInfo?: {
    a: number;
    b: number;
    c: number;
    d: number;
    nTot: number;
    t11: number;
    t12: number;
    t21: number;
    t22: number;
    minT: number;
    rate1: number;
    rate2: number;
    tier: 'pearson' | 'yates' | 'fisher';
    tierName: string;
    chiPearson: number;
    chiYates: number;
    pPearson: number;
    pYates: number;
    fisherPObs: number;
    fisherPTwo: number;
  };

  // McNemar extras
  mcNemarInfo?: {
    a: number;
    b: number;
    c: number;
    d: number;
    nTot: number;
    bc: number;
    rateA: number;
    rateB: number;
    chiBase: number;
    chiCorr: number;
    useCorr: boolean;
    mcExactBinom: boolean;
    pChi: number;
    pBinom: number;
  };

  // R x C extras
  rcInfo?: {
    rows: number;
    cols: number;
    matrix: number[][];
    expected: number[][];
    rowSum: number[];
    colSum: number[];
    grand: number;
    low5: number;
    low1: number;
    totalCells: number;
    pctLow5: number;
    minT: number;
    rcOk: boolean;
    pairNum: number;
    bonferroniAlpha: number;
  };
}

export function runStatEngine(input: EngineInput): EngineResult {
  const { mode, caliberChoice, twoTSub, chi2Sub, vals } = input;

  // ---------- Mode 3: Rate CI ----------
  if (mode === 'rate_ci') {
    const x = Math.trunc(vals.x);
    const nR = Math.trunc(vals.nR);
    const alphaR = parseFloat(vals.alpha || '0.05');
    if (isNaN(x) || isNaN(nR) || nR < 1 || x < 0 || x > nR) {
      return { mode, error: '请输入合法的阳性数 X 与样本量 n（0 ≤ X ≤ n）', answerText: '' };
    }
    const p = x / nR;
    const np = x;
    const nq = nR - x;
    const zCrit = MathLib.normInv(1 - alphaR / 2);
    const sp = Math.sqrt((p * (1 - p)) / nR);
    const clR = Math.max(0, p - zCrit * sp);
    const cuR = Math.min(1, p + zCrit * sp);
    const pctR = Math.round((1 - alphaR) * 100) + '%';

    const alertTitle = np <= 5 || nq <= 5 ? '⚠️ 前提预警' : undefined;
    const alertBody =
      np <= 5 || nq <= 5
        ? `np = ${np}，n(1−p) = ${nq}，未同时 > 5！考试应改查二项分布精确置信界值表，下方仅作正态近似演示。`
        : undefined;

    const answerText =
      `【总体率 π 的 ${pctR} 置信区间 · 规范答题模板】\n` +
      `1. 条件判定：np = ${np}，n(1−p) = ${nq}` +
      (np > 5 && nq > 5 ? '（均 > 5，采用正态近似法）' : '（不满足均 > 5，宜查二项分布表）') +
      `\n2. 计算过程：\n` +
      `   p = ${x}/${nR} = ${p.toFixed(4)} (${(p * 100).toFixed(2)}%)\n` +
      `   S_p = √[p(1−p)/n] = ${sp.toFixed(4)}\n` +
      `   Z_(α/2) = ${zCrit.toFixed(2)}\n` +
      `   C_L = ${clR.toFixed(4)}，C_U = ${cuR.toFixed(4)}\n` +
      `3. 结论：该总体率的 ${pctR} 置信区间为 (${(clR * 100).toFixed(2)}%, ${(cuR * 100).toFixed(2)}%)。`;

    return {
      mode,
      alertTitle,
      alertBody,
      estValue: p,
      seValue: sp,
      critValue: zCrit,
      ciLower: clR,
      ciUpper: cuR,
      pctLabel: pctR,
      useZ: true,
      rateInfo: { x, n: nR, p, np, nq, sp },
      plot: {
        kind: 't_or_z',
        title: `总体率正态近似标准曲线 N(0,1) · ${pctR} 置信度`,
        useZ: true,
        df: 100,
        alpha: alphaR,
        tail: 'two',
        crit: zCrit,
        stat: 0,
        pVal: 1,
        allowOverlayZ: false,
      },
      spss: {
        title: 'SPSS 对应操作提示（定性率频率）',
        menuPath: 'Analyze → Descriptive Statistics → Frequencies',
        headers: [],
        rows: [],
        footnoteHtml: `SPSS 默认输出样本率 Valid Percent = <b>${(p * 100).toFixed(2)}%</b>；总体率精确置信区间可在 Nonparametric Tests → Binomial 或手动用正态近似（np=${np}, n(1−p)=${nq}）。`,
      },
      answerText,
    };
  }

  // ---------- Mode 4: Paired / Two Independent t & t' ----------
  if (mode === 'two_t') {
    const alpha6 = parseFloat(vals.alpha || '0.05');
    const tail6: TailType = vals.tail || 'two';
    const pct6 = Math.round((1 - alpha6) * 100) + '%';

    if (twoTSub === 'pair') {
      const dbar = vals.dbar;
      const sdD = vals.sdD;
      const nP = Math.trunc(vals.nP);
      if (isNaN(dbar) || isNaN(sdD) || sdD <= 0 || isNaN(nP) || nP < 2) {
        return { mode, subMode: 'pair', error: '请输入合法的 d̄、S_d (>0) 与配对数 n (≥2)', answerText: '' };
      }
      const dfP = nP - 1;
      const seP = sdD / Math.sqrt(nP);
      const tStatP = dbar / seP;
      const critP =
        tail6 === 'two' ? MathLib.tInv(1 - alpha6 / 2, dfP) : MathLib.tInv(1 - alpha6, dfP);
      const pValP =
        tail6 === 'two'
          ? 2 * (1 - MathLib.tCdf(Math.abs(tStatP), dfP))
          : tail6 === 'gt'
            ? 1 - MathLib.tCdf(tStatP, dfP)
            : MathLib.tCdf(tStatP, dfP);
      const rejP =
        tail6 === 'two'
          ? Math.abs(tStatP) >= critP
          : tail6 === 'gt'
            ? tStatP >= critP
            : tStatP <= -critP;
      const clP = tail6 === 'lt' ? -Infinity : dbar - critP * seP;
      const cuP = tail6 === 'gt' ? Infinity : dbar + critP * seP;
      const ciContP =
        tail6 === 'two' ? 0 >= clP && 0 <= cuP : tail6 === 'gt' ? 0 >= clP : 0 <= cuP;

      const reverseWarn = (tail6 === 'gt' && tStatP < 0) || (tail6 === 'lt' && tStatP > 0);
      const pTwoP = 2 * (1 - MathLib.tCdf(Math.abs(tStatP), dfP));
      const critTwoP = MathLib.tInv(1 - alpha6 / 2, dfP);

      const answerText =
        `【配对设计 t 检验 · 规范 3 步答题模板】\n` +
        `1. 建立假设，确定水准：H₀: μ_d = 0；H₁: μ_d ${tail6 === 'two' ? '≠' : tail6 === 'gt' ? '>' : '<'} 0；α = ${alpha6}\n` +
        `2. 计算统计量（查表坐标：行 ν=${dfP}，列 ${tail6 === 'two' ? '双侧' : '单侧'} α=${alpha6}）：\n` +
        `   S_d̄ = ${sdD}/√${nP} = ${seP.toFixed(4)}\n` +
        `   t = ${dbar}/${seP.toFixed(4)} = ${tStatP.toFixed(3)}，ν = ${dfP}\n` +
        `3. 确定 P 值并下结论：界值 t_crit = ${critP.toFixed(3)}，P ${fmtP(pValP)}。\n` +
        `   在 α=${alpha6} 水准上，` +
        (rejP ? '拒绝 H₀，接受 H₁，差值总体均数与 0 差异有统计学意义。' : '不拒绝 H₀，尚不能认为差值总体均数与 0 不同。');

      return {
        mode,
        subMode: 'pair',
        alertTitle: reverseWarn ? '🚨 单侧方向冲突警报！' : undefined,
        alertBody: reverseWarn
          ? `算得 t = ${tStatP.toFixed(3)} 与备择假设 H₁ 方向相反，P = ${pValP.toFixed(4)} > 0.5，绝不可拒绝 H₀！`
          : undefined,
        statLabel: 't',
        statValue: tStatP,
        df: dfP,
        critValue: critP,
        pValue: pValP,
        reject: rejP,
        estValue: dbar,
        seValue: seP,
        ciLower: clP,
        ciUpper: cuP,
        ciRefValue: 0,
        ciContainsRef: ciContP,
        ciEquivAgree: ciContP !== rejP,
        tail: tail6,
        pctLabel: pct6,
        useZ: false,
        plot: {
          kind: 't_or_z',
          title: `配对设计 t(${dfP}) 分布曲线与拒绝域`,
          useZ: false,
          df: dfP,
          alpha: alpha6,
          tail: tail6,
          crit: critP,
          stat: tStatP,
          pVal: pValP,
          allowOverlayZ: true,
        },
        spss: {
          title: 'SPSS 仿真表：Paired Samples Test（期末10分红框读表）',
          menuPath: 'Compare Means → Paired-Samples T Test',
          headers: ['Pair 1', 'Mean (d̄)', 'Std. Dev', 'Std. Error', `${pct6} CI Lower`, 'Upper', 't', 'df', 'Sig. (2-tailed)'],
          rows: [
            {
              highlightRow: true,
              cells: [
                { text: '前 − 后', alignLeft: true },
                { text: dbar.toFixed(3) },
                { text: sdD.toFixed(3) },
                { text: seP.toFixed(3) },
                { text: (dbar - critTwoP * seP).toFixed(3) },
                { text: (dbar + critTwoP * seP).toFixed(3) },
                { text: tStatP.toFixed(3), highlight: true },
                { text: String(dfP) },
                { text: fmtSpssSig(pTwoP), highlight: true },
              ],
            },
          ],
          footnoteHtml: `<b>红框读表要点：</b>直接读末三列 <b>t = ${tStatP.toFixed(3)}，df = ${dfP}，Sig.(2-tailed) = ${fmtSpssSig(pTwoP)}</b>${fmtSpssSig(pTwoP) === '.000' ? '（卷面必须写 P &lt; 0.001！）' : ''}${tail6 !== 'two' ? '；若做单侧检验，先核对 d̄ 方向一致，再把双侧 Sig. ÷ 2！' : '。'}`,
        },
        answerText,
      };
    }

    // Two Independent Samples t / t'
    const x1 = vals.x1;
    const s1 = vals.s1;
    const n1 = Math.trunc(vals.n1);
    const x2 = vals.x2;
    const s2 = vals.s2;
    const n2 = Math.trunc(vals.n2);
    const varOpt = vals.varOpt || 'auto';
    if ([x1, s1, n1, x2, s2, n2].some(isNaN) || s1 <= 0 || s2 <= 0 || n1 < 2 || n2 < 2) {
      return { mode, subMode: 'ind', error: '请输入合法的两组均数、标准差 (>0) 与例数 (≥2)', answerText: '' };
    }
    const v1 = s1 * s1;
    const v2 = s2 * s2;
    const fStat = v1 >= v2 ? v1 / v2 : v2 / v1;
    const dfF1 = v1 >= v2 ? n1 - 1 : n2 - 1;
    const dfF2 = v1 >= v2 ? n2 - 1 : n1 - 1;
    const pF = Math.min(1, 2 * (1 - MathLib.fCdf(fStat, dfF1, dfF2)));
    const equalVar = varOpt === 'eq' ? true : varOpt === 'un' ? false : pF > 0.05;

    const diff = x1 - x2;
    const dfEq = n1 + n2 - 2;
    const sc2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / dfEq;
    const seEq = Math.sqrt(sc2 * (1 / n1 + 1 / n2));
    const seUn = Math.sqrt(v1 / n1 + v2 / n2);
    const dfUn =
      Math.pow(v1 / n1 + v2 / n2, 2) /
      (Math.pow(v1 / n1, 2) / (n1 - 1) + Math.pow(v2 / n2, 2) / (n2 - 1));

    const useSe = equalVar ? seEq : seUn;
    const useDf = equalVar ? dfEq : dfUn;
    const statI = diff / useSe;
    const critI =
      tail6 === 'two' ? MathLib.tInv(1 - alpha6 / 2, useDf) : MathLib.tInv(1 - alpha6, useDf);
    const pValI =
      tail6 === 'two'
        ? 2 * (1 - MathLib.tCdf(Math.abs(statI), useDf))
        : tail6 === 'gt'
          ? 1 - MathLib.tCdf(statI, useDf)
          : MathLib.tCdf(statI, useDf);
    const rejI =
      tail6 === 'two'
        ? Math.abs(statI) >= critI
        : tail6 === 'gt'
          ? statI >= critI
          : statI <= -critI;
    const clI = tail6 === 'lt' ? -Infinity : diff - critI * useSe;
    const cuI = tail6 === 'gt' ? Infinity : diff + critI * useSe;
    const ciContI =
      tail6 === 'two' ? 0 >= clI && 0 <= cuI : tail6 === 'gt' ? 0 >= clI : 0 <= cuI;

    const reverseWarn = (tail6 === 'gt' && statI < 0) || (tail6 === 'lt' && statI > 0);
    const se1Sq = v1 / n1;
    const se2Sq = v2 / n2;
    const t1Cox =
      tail6 === 'two' ? MathLib.tInv(1 - alpha6 / 2, n1 - 1) : MathLib.tInv(1 - alpha6, n1 - 1);
    const t2Cox =
      tail6 === 'two' ? MathLib.tInv(1 - alpha6 / 2, n2 - 1) : MathLib.tInv(1 - alpha6, n2 - 1);
    const tCoxCrit = (se1Sq * t1Cox + se2Sq * t2Cox) / (se1Sq + se2Sq);

    const tEqStat = diff / seEq;
    const tUnStat = diff / seUn;
    const pEqTwo = 2 * (1 - MathLib.tCdf(Math.abs(tEqStat), dfEq));
    const pUnTwo = 2 * (1 - MathLib.tCdf(Math.abs(tUnStat), dfUn));

    const answerText =
      `【两独立样本 ${equalVar ? 't' : "t'"} 检验 · 规范 3 步答题模板】\n` +
      `1. 建立假设，确定水准：H₀: μ₁ = μ₂；H₁: μ₁ ${tail6 === 'two' ? '≠' : tail6 === 'gt' ? '>' : '<'} μ₂；α = ${alpha6}\n` +
      `2. 方差齐性预检与统计量计算：\n` +
      `   F = ${fStat.toFixed(3)} (P=${pF.toFixed(4)}) → ` +
      (equalVar
        ? `方差齐，S_c²=${sc2.toFixed(3)}，ν=${dfEq}`
        : `方差不齐，采用 t' 检验，Satterthwaite ν'=${dfUn.toFixed(2)}`) +
      `\n   ${equalVar ? 't' : "t'"} = (${x1} − ${x2}) / ${useSe.toFixed(4)} = ${statI.toFixed(3)}\n` +
      `3. 确定 P 值并下结论：临界值 = ${critI.toFixed(3)}，P ${fmtP(pValI)}。\n` +
      `   在 α=${alpha6} 水准上，` +
      (rejI ? '拒绝 H₀，两组总体均数差异有统计学意义。' : '不拒绝 H₀，尚不能认为两组总体均数不同。');

    return {
      mode,
      subMode: 'ind',
      alertTitle: reverseWarn ? '🚨 单侧方向冲突警报！' : undefined,
      alertBody: reverseWarn
        ? `算得统计量 = ${statI.toFixed(3)} 与备择假设 H₁ 方向相反，绝不可拒绝 H₀！`
        : undefined,
      statLabel: equalVar ? 't' : "t'",
      statValue: statI,
      df: useDf,
      critValue: critI,
      pValue: pValI,
      reject: rejI,
      estValue: diff,
      seValue: useSe,
      ciLower: clI,
      ciUpper: cuI,
      ciRefValue: 0,
      ciContainsRef: ciContI,
      ciEquivAgree: ciContI !== rejI,
      tail: tail6,
      pctLabel: pct6,
      useZ: false,
      indTInfo: {
        fStat,
        dfF1,
        dfF2,
        pF,
        equalVar,
        sc2,
        dfEq,
        dfUn,
        tCoxCrit,
        preGrayZone: varOpt === 'auto' && pF > 0.05 && pF <= 0.1,
        diff,
      },
      plot: {
        kind: 't_or_z',
        title: `${equalVar ? `两独立 t(${dfEq})` : `近似 t'(${dfUn.toFixed(1)})`} 分布曲线与拒绝域`,
        useZ: false,
        df: useDf,
        alpha: alpha6,
        tail: tail6,
        crit: critI,
        stat: statI,
        pVal: pValI,
        allowOverlayZ: true,
      },
      spss: {
        title: 'SPSS 仿真表：Independent Samples Test（头号10分红框表）',
        menuPath: 'Compare Means → Independent-Samples T Test',
        headers: ['方差齐性假设行', 'Levene F', 'Levene Sig.', 't', 'df', 'Sig. (2-tailed)', 'Mean Diff'],
        rows: [
          {
            highlightRow: equalVar,
            cells: [
              { text: 'Equal variances assumed (第1行)', alignLeft: true },
              { text: fStat.toFixed(3) },
              { text: fmtSpssSig(pF), highlight: true },
              { text: tEqStat.toFixed(3), highlight: equalVar },
              { text: String(dfEq) },
              { text: fmtSpssSig(pEqTwo), highlight: equalVar },
              { text: diff.toFixed(3) },
            ],
          },
          {
            highlightRow: !equalVar,
            cells: [
              { text: 'Equal variances not assumed (第2行)', alignLeft: true },
              { text: '' },
              { text: '' },
              { text: tUnStat.toFixed(3), highlight: !equalVar },
              { text: dfUn.toFixed(2) },
              { text: fmtSpssSig(pUnTwo), highlight: !equalVar },
              { text: diff.toFixed(3) },
            ],
          },
        ],
        footnoteHtml: `<b>两步红框秒杀：</b>① 先看 <b>Levene Sig. = ${fmtSpssSig(pF)}</b>（${equalVar ? '&gt; 0.05 方差齐 → 锁定<b>第 1 行</b>' : `≤ 0.05 方差不齐 → 锁定<b>第 2 行</b>，注意 df=${dfUn.toFixed(2)} 带小数`}）；② 再读对应行 <b>Sig.(2-tailed) = ${fmtSpssSig(equalVar ? pEqTwo : pUnTwo)}</b>${tail6 !== 'two' ? '（单侧检验先核方向再 ÷ 2）' : ''}。<i>注：SPSS 实际用基于离均差绝对值的 Levene 检验，此处以经典 F 检验作教学近似。</i>`,
      },
      answerText,
    };
  }

  // ---------- Mode 5: Chi-square 2x2 / McNemar ----------
  if (mode === 'chi2_2x2') {
    const a = Math.trunc(vals.a);
    const b = Math.trunc(vals.b);
    const c = Math.trunc(vals.c);
    const d = Math.trunc(vals.d);
    const alphaC = parseFloat(vals.alpha || '0.05');
    if ([a, b, c, d].some((v) => isNaN(v) || v < 0)) {
      return { mode, subMode: chi2Sub, error: '请输入非负整数频数 a, b, c, d', answerText: '' };
    }
    const nTot = a + b + c + d;
    if (nTot < 1) {
      return { mode, subMode: chi2Sub, error: '总例数须 ≥ 1', answerText: '' };
    }
    const critC = MathLib.chi2Inv(1 - alphaC, 1);

    if (chi2Sub === 'mcnemar') {
      const bc = b + c;
      if (bc === 0) {
        return { mode, subMode: 'mcnemar', error: '不一致格 b + c = 0，无法计算 McNemar χ²', answerText: '' };
      }
      const chiBaseM = Math.pow(b - c, 2) / bc;
      const chiCorrM = Math.pow(Math.max(0, Math.abs(b - c) - 1), 2) / bc;
      const useCorrM = bc < 40;
      const useStatM = useCorrM ? chiCorrM : chiBaseM;
      const pChiM = 1 - MathLib.chi2Cdf(useStatM, 1);
      const pBinomM = MathLib.binomTwoSided(b, c);
      const mcExactBinom = bc < 25;
      const pShowM = mcExactBinom ? pBinomM : pChiM;
      const rejM = mcExactBinom ? pBinomM <= alphaC : useStatM >= critC;

      const answerText =
        `【配对四格表 McNemar χ² 检验 · 规范 3 步答题模板】\n` +
        `1. 建立假设，确定水准：H₀: B = C（两法总体阳性率相同）；H₁: B ≠ C；α = ${alphaC}\n` +
        `2. 条件核验与计算：不一致格 b+c = ${b}+${c} = ${bc}` +
        (useCorrM
          ? ' < 40，手算选用校正公式：\n   χ²_c = (|b−c|−1)²/(b+c)'
          : ' ≥ 40，选用基本公式：\n   χ² = (b−c)²/(b+c)') +
        ` = ${useStatM.toFixed(3)}，ν = 1\n` +
        `3. 查界值/精确二项 P 并下结论：χ²_(${alphaC},1) = ${critC.toFixed(3)}，` +
        (mcExactBinom
          ? `精确二项双侧 P ${fmtP(pBinomM)}（近似 χ²_c P ${fmtP(pChiM)}）`
          : `P ${fmtP(pChiM)}`) +
        `。\n   在 α=${alphaC} 水准上，` +
        (rejM
          ? '拒绝 H₀，认为两种检测方法的总体阳性率不同。'
          : '不拒绝 H₀，尚不能认为两法总体阳性率不同（注意：≠ 诊断结果完全一致）。');

      return {
        mode,
        subMode: 'mcnemar',
        statLabel: useCorrM ? 'χ²_c' : 'χ²',
        statValue: useStatM,
        df: 1,
        critValue: critC,
        pValue: pShowM,
        reject: rejM,
        mcNemarInfo: {
          a,
          b,
          c,
          d,
          nTot,
          bc,
          rateA: (a + b) / nTot,
          rateB: (a + c) / nTot,
          chiBase: chiBaseM,
          chiCorr: chiCorrM,
          useCorr: useCorrM,
          mcExactBinom,
          pChi: pChiM,
          pBinom: pBinomM,
        },
        plot: {
          kind: 'chi2',
          title: '配对 McNemar χ²(ν=1) 右偏态分布与拒绝域',
          df: 1,
          alpha: alphaC,
          crit: critC,
          stat: useStatM,
          pVal: pShowM,
        },
        spss: {
          title: 'SPSS 仿真表：Chi-Square Tests (McNemar Test)',
          menuPath: 'Crosstabs → Statistics → 勾选 McNemar',
          headers: ['统计检验行', 'Value', 'df', 'Exact / Asymp. Sig. (2-sided)'],
          rows: [
            {
              highlightRow: true,
              cells: [
                { text: `McNemar Test (N=${nTot}, b+c=${bc})`, alignLeft: true },
                { text: mcExactBinom ? '—' : useStatM.toFixed(3), highlight: !mcExactBinom },
                { text: mcExactBinom ? '—' : '1' },
                { text: fmtSpssSig(pShowM), highlight: true },
              ],
            },
          ],
          footnoteHtml: `<b>读表要点：</b>${mcExactBinom ? `<code>b+c=${bc} &lt; 25：Binomial distribution used.</code> 已采用真实精确二项分布计算双侧 P = <b>${pBinomM.toFixed(4)}</b>。` : bc >= 40 ? `手算按基本公式 χ² = <b>${chiBaseM.toFixed(3)}</b>（b+c=${bc} ≥ 40）；注：SPSS 在 b+c ≥ 25 时统一按连续性校正计算（χ²<sub>c</sub> = ${chiCorrM.toFixed(3)}，P ${(1 - MathLib.chi2Cdf(chiCorrM, 1)) < 0.001 ? '&lt; 0.001' : '= ' + (1 - MathLib.chi2Cdf(chiCorrM, 1)).toFixed(4)}）。` : `b+c=${bc} ∈ [25, 40) 时手算与 SPSS 均采用 McNemar 校正 χ²<sub>c</sub> 与 Sig.。`}<br><b>排雷：</b>评价两法吻合程度须改用 <b>Kappa 一致性检验</b>（考纲外衔接）。`,
        },
        answerText,
      };
    }

    // Independent 2x2 three-tier rule
    const r1 = a + b;
    const r2 = c + d;
    const c1 = a + c;
    const c2 = b + d;
    if (!r1 || !r2 || !c1 || !c2) {
      return { mode, subMode: 'ind2x2', error: '四格表存在全零行或全零列，无法检验', answerText: '' };
    }
    const t11 = (r1 * c1) / nTot;
    const t12 = (r1 * c2) / nTot;
    const t21 = (r2 * c1) / nTot;
    const t22 = (r2 * c2) / nTot;
    const minT = Math.min(t11, t12, t21, t22);
    const denom = r1 * r2 * c1 * c2;
    const chiPearson = (nTot * Math.pow(a * d - b * c, 2)) / denom;
    const chiYates = (nTot * Math.pow(Math.max(0, Math.abs(a * d - b * c) - nTot / 2), 2)) / denom;
    const fisher = MathLib.fisher2x2(a, b, c, d);
    const pPearson = 1 - MathLib.chi2Cdf(chiPearson, 1);
    const pYates = 1 - MathLib.chi2Cdf(chiYates, 1);

    const tier: 'pearson' | 'yates' | 'fisher' =
      nTot >= 40 && minT >= 5 ? 'pearson' : nTot >= 40 && minT >= 1 ? 'yates' : 'fisher';
    const tierName =
      tier === 'pearson'
        ? 'Pearson 基本/专用公式 χ²'
        : tier === 'yates'
          ? 'Yates 连续性校正 χ²_c'
          : 'Fisher 确切概率法（超几何）';
    const useStat = tier === 'pearson' ? chiPearson : tier === 'yates' ? chiYates : chiPearson;
    const useP = tier === 'pearson' ? pPearson : tier === 'yates' ? pYates : fisher.pTwo;
    const rej = useP <= alphaC;
    const low5Cnt2 = (t11 < 5 ? 1 : 0) + (t12 < 5 ? 1 : 0) + (t21 < 5 ? 1 : 0) + (t22 < 5 ? 1 : 0);

    const answerText =
      `【独立四格表 χ² 检验 · 规范 3 步答题模板】\n` +
      `1. 建立假设，确定水准：H₀: π₁ = π₂；H₁: π₁ ≠ π₂；α = ${alphaC}\n` +
      `2. 条件核验与计算：n = ${nTot}，最小理论频数 T_min = ${minT.toFixed(2)} → 选用 ${tierName}\n` +
      (tier === 'fisher'
        ? `   Fisher 双侧精确概率 P ${fmtP(fisher.pTwo)}`
        : `   统计量 = ${useStat.toFixed(3)}，ν = 1，界值 = ${critC.toFixed(3)}，P ${fmtP(useP)}`) +
      `\n3. 统计与专业结论：在 α=${alphaC} 水准上，` +
      (rej ? '拒绝 H₀，接受 H₁，两组总体率差异有统计学意义。' : '不拒绝 H₀，尚不能认为两组总体率不同。');

    return {
      mode,
      subMode: 'ind2x2',
      statLabel: tier === 'yates' ? 'χ²_c' : tier === 'pearson' ? 'χ²' : 'Fisher',
      statValue: useStat,
      df: 1,
      critValue: critC,
      pValue: useP,
      reject: rej,
      chi2IndInfo: {
        a,
        b,
        c,
        d,
        nTot,
        t11,
        t12,
        t21,
        t22,
        minT,
        rate1: a / r1,
        rate2: c / r2,
        tier,
        tierName,
        chiPearson,
        chiYates,
        pPearson,
        pYates,
        fisherPObs: fisher.pObs,
        fisherPTwo: fisher.pTwo,
      },
      plot:
        tier === 'fisher'
          ? {
              kind: 'hypergeom',
              title: 'Fisher 确切概率法 · 离散超几何分布 P(k)（非 χ² 曲线！）',
              r1,
              r2,
              c1,
              obsA: a,
              pObs: fisher.pObs,
              pTwo: fisher.pTwo,
            }
          : {
              kind: 'chi2',
              title: '独立四格表 χ²(ν=1) 右偏态分布与拒绝域',
              df: 1,
              alpha: alphaC,
              crit: critC,
              stat: useStat,
              pVal: useP,
            },
      spss: {
        title: 'SPSS 仿真表：Chi-Square Tests（盯脚注定行！）',
        menuPath: 'Crosstabs → Chi-square + Cells(Expected)',
        headers: ['检验行', 'Value', 'df', 'Asymp. Sig. (2-sided)', 'Exact Sig. (2-sided)'],
        rows: [
          {
            highlightRow: tier === 'pearson',
            cells: [
              { text: 'Pearson Chi-Square', alignLeft: true },
              { text: chiPearson.toFixed(3), highlight: tier === 'pearson' },
              { text: '1' },
              { text: fmtSpssSig(pPearson), highlight: tier === 'pearson' },
              { text: '' },
            ],
          },
          {
            highlightRow: tier === 'yates',
            cells: [
              { text: 'Continuity Correctionᵇ', alignLeft: true },
              { text: chiYates.toFixed(3), highlight: tier === 'yates' },
              { text: '1' },
              { text: fmtSpssSig(pYates), highlight: tier === 'yates' },
              { text: '' },
            ],
          },
          {
            highlightRow: tier === 'fisher',
            cells: [
              { text: "Fisher's Exact Test", alignLeft: true },
              { text: '' },
              { text: '' },
              { text: '' },
              { text: fmtSpssSig(fisher.pTwo), highlight: tier === 'fisher' },
            ],
          },
        ],
        footnoteHtml: `<b>SPSS 必看脚注 a/b：</b><code>a. ${low5Cnt2} cells (${(low5Cnt2 * 25).toFixed(1)}%) have expected count less than 5. The minimum expected count is ${minT.toFixed(2)}. b. Computed only for a 2x2 table.</code>（N=${nTot} → 红框锁定 <b>${tier === 'pearson' ? 'Pearson Chi-Square' : tier === 'yates' ? 'Continuity Correction' : "Fisher's Exact Test"}</b>）`,
      },
      answerText,
    };
  }

  // ---------- Mode 6: Dynamic R x C ----------
  if (mode === 'chi2_rc') {
    const alphaRC = parseFloat(vals.alpha || '0.05');
    const rcRows = vals.rcRows;
    const rcCols = vals.rcCols;
    const rcMatrix = vals.rcMatrix;
    const rowSum = new Array<number>(rcRows).fill(0);
    const colSum = new Array<number>(rcCols).fill(0);
    let grand = 0;

    for (let r = 0; r < rcRows; r++) {
      for (let c = 0; c < rcCols; c++) {
        const v = Math.max(0, Math.trunc(rcMatrix[r]?.[c] ?? 0));
        rowSum[r] += v;
        colSum[c] += v;
        grand += v;
      }
    }
    if (grand < 1 || rowSum.some((v) => v === 0) || colSum.some((v) => v === 0)) {
      return { mode, error: '请确保每行、每列合计均 > 0', answerText: '' };
    }

    const expected: number[][] = [];
    let chiRC = 0;
    let low5 = 0;
    let low1 = 0;
    let minTRC = Infinity;

    for (let r = 0; r < rcRows; r++) {
      expected[r] = [];
      for (let c = 0; c < rcCols; c++) {
        const aij = Math.max(0, Math.trunc(rcMatrix[r]?.[c] ?? 0));
        const tij = (rowSum[r] * colSum[c]) / grand;
        expected[r][c] = tij;
        if (tij < 5) low5++;
        if (tij < 1) low1++;
        if (tij < minTRC) minTRC = tij;
        chiRC += Math.pow(aij - tij, 2) / tij;
      }
    }

    const totalCells = rcRows * rcCols;
    const pctLow5 = (low5 / totalCells) * 100;
    const dfRC = (rcRows - 1) * (rcCols - 1);
    const critRC = MathLib.chi2Inv(1 - alphaRC, dfRC);
    const pRC = 1 - MathLib.chi2Cdf(chiRC, dfRC);
    const rejRC = chiRC >= critRC;
    const pairNum = (rcRows * (rcRows - 1)) / 2;
    const rcOk = low1 === 0 && pctLow5 <= 20;

    const answerText =
      `【${rcRows}×${rcCols} 行×列表 χ² 检验 · 规范 3 步答题模板】\n` +
      `1. 建立假设，确定水准：H₀: 各组总体率/构成比相等；H₁: 各组总体率/构成比不全相等；α = ${alphaRC}\n` +
      `2. 条件核验与计算：T<5 占比 ${pctLow5.toFixed(1)}%，T<1 有 ${low1} 格；ν = (${rcRows}−1)(${rcCols}−1) = ${dfRC}；χ² = Σ(A−T)²/T = ${chiRC.toFixed(3)}\n` +
      `3. 查右尾界值并下结论：χ²_(${alphaRC},${dfRC}) = ${critRC.toFixed(3)}，P ${fmtP(pRC)}。\n` +
      `   在 α=${alphaRC} 水准上，` +
      (rejRC ? '拒绝 H₀，接受 H₁，各组总体率/构成比不全相等。' : '不拒绝 H₀，尚不能认为各组总体率/构成比不同。');

    return {
      mode,
      alertTitle: !rcOk ? '⚠️ R×C 适用条件不满足！' : undefined,
      alertBody: !rcOk
        ? `1≤T<5 占 ${pctLow5.toFixed(1)}%（超 20%）或存在 ${low1} 格 T<1。应：① 增大样本量；② 专业合理合并行列；③ 改用 SPSS Fisher-Freeman-Halton Exact 精确检验。`
        : undefined,
      statLabel: 'χ²',
      statValue: chiRC,
      df: dfRC,
      critValue: critRC,
      pValue: pRC,
      reject: rejRC,
      rcInfo: {
        rows: rcRows,
        cols: rcCols,
        matrix: rcMatrix,
        expected,
        rowSum,
        colSum,
        grand,
        low5,
        low1,
        totalCells,
        pctLow5,
        minT: minTRC,
        rcOk,
        pairNum,
        bonferroniAlpha: alphaRC / pairNum,
      },
      plot: {
        kind: 'chi2',
        title: `R×C 列表 χ²(ν=${dfRC}) 右偏态分布与拒绝域`,
        df: dfRC,
        alpha: alphaRC,
        crit: critRC,
        stat: chiRC,
        pVal: pRC,
      },
      spss: {
        title: 'SPSS 仿真表：Chi-Square Tests (R×C 列表)',
        menuPath: 'Crosstabs → Chi-square + Exact',
        headers: ['检验行', 'Value', 'df', 'Asymp. Sig. (2-sided)'],
        rows: [
          {
            highlightRow: rcOk,
            cells: [
              { text: `Pearson Chi-Square (N=${grand})`, alignLeft: true },
              { text: chiRC.toFixed(3), highlight: rcOk },
              { text: String(dfRC) },
              { text: fmtSpssSig(pRC), highlight: rcOk },
            ],
          },
        ],
        footnoteHtml: `<b>SPSS 必看脚注 a：</b><code>${low5} cells (${pctLow5.toFixed(1)}%) have expected count less than 5. The minimum expected count is ${minTRC.toFixed(2)}.</code> → ${rcOk ? '<b style="color:#0f766e;">满足 T&lt;5 不超 20% 且最小 T≥1，直接读 Pearson Chi-Square！</b>' : '<b style="color:#be123c;">超出 20% 或存在 T&lt;1，请改读 Fisher-Freeman-Halton Exact Test！</b>'}`,
      },
      answerText,
    };
  }

  // ---------- Mode 1 & 2: Mean CI / One-sample t or Z ----------
  const xbar = vals.xbar;
  const sd = vals.sd;
  const n = Math.trunc(vals.n);
  const mu0 = vals.mu0;
  const sigmaKnown = vals.sigma === 'yes';
  const alpha = parseFloat(vals.alpha || '0.05');
  const tail: TailType = vals.tail || 'two';
  const pct = Math.round((1 - alpha) * 100) + '%';

  if ([xbar, sd, n, mu0].some(isNaN) || sd <= 0 || n < 2) {
    return { mode, error: '请输入合法的 X̄、标准差 (>0)、样本量 n (≥2) 与 μ₀', answerText: '' };
  }

  const df = n - 1;
  const se = sd / Math.sqrt(n);
  const stat = (xbar - mu0) / se;
  const showCaliberBar = !sigmaKnown && n > 50;

  let useZ = sigmaKnown;
  if (showCaliberBar) {
    if (caliberChoice === 'z') useZ = true;
    else if (caliberChoice === 't') useZ = false;
    else useZ = mode === 'mean_ci'; // 本校 PPT 口径：CI n>50 用 Z，假设检验用 t
  }

  const crit = useZ
    ? tail === 'two'
      ? MathLib.normInv(1 - alpha / 2)
      : MathLib.normInv(1 - alpha)
    : tail === 'two'
      ? MathLib.tInv(1 - alpha / 2, df)
      : MathLib.tInv(1 - alpha, df);
  const pVal = useZ
    ? tail === 'two'
      ? 2 * (1 - MathLib.normCdf(Math.abs(stat)))
      : tail === 'gt'
        ? 1 - MathLib.normCdf(stat)
        : MathLib.normCdf(stat)
    : tail === 'two'
      ? 2 * (1 - MathLib.tCdf(Math.abs(stat), df))
      : tail === 'gt'
        ? 1 - MathLib.tCdf(stat, df)
        : MathLib.tCdf(stat, df);
  const reject =
    tail === 'two' ? Math.abs(stat) >= crit : tail === 'gt' ? stat >= crit : stat <= -crit;
  const cl = tail === 'lt' ? -Infinity : xbar - crit * se;
  const cu = tail === 'gt' ? Infinity : xbar + crit * se;
  const ciContainsMu0 =
    tail === 'two' ? mu0 >= cl && mu0 <= cu : tail === 'gt' ? mu0 >= cl : mu0 <= cu;
  const bothAgree = ciContainsMu0 !== reject;

  const reverseWarn = (tail === 'gt' && stat < 0) || (tail === 'lt' && stat > 0);

  let caliberInfo: EngineResult['caliberInfo'];
  if (showCaliberBar) {
    const critZ = tail === 'two' ? MathLib.normInv(1 - alpha / 2) : MathLib.normInv(1 - alpha);
    const critT = tail === 'two' ? MathLib.tInv(1 - alpha / 2, df) : MathLib.tInv(1 - alpha, df);
    caliberInfo = { n, df, critZ, critT, diffW: Math.abs((critT - critZ) * se) };
  }

  const ciStr = `${isFinite(cl) ? cl.toFixed(3) : '−∞'}, ${isFinite(cu) ? cu.toFixed(3) : '+∞'}`;
  const lookPath = useZ
    ? `免查表常数：Z = ${crit.toFixed(2)}`
    : `附表定位：行找 ν = ${df} → 列找 ${tail === 'two' ? '双侧' : '单侧'} α = ${alpha}`;

  const spssT = (xbar - mu0) / se;
  const spssPTwo = 2 * (1 - MathLib.tCdf(Math.abs(spssT), df));
  const spssCritT = MathLib.tInv(1 - alpha / 2, df);

  const answerText =
    mode === 'mean_ci'
      ? `【总体均数 μ 的 ${pct} 置信区间 · 规范答题模板】\n` +
        `1. 方法判定：${sigmaKnown ? 'σ 已知 → 正态分布法' : useZ ? `σ 未知且 n=${n}>50 → 正态近似法` : `σ 未知 → t 分布法 (ν=${df})`}\n` +
        `2. 计算过程：\n` +
        `   SE = ${sd}/√${n} = ${se.toFixed(4)}\n` +
        `   界值 = ${crit.toFixed(3)}（${lookPath}）\n` +
        `   ${pct} CI = (${ciStr})\n` +
        `3. 结论：按此区间估计方法重复抽样 100 次，平均约有 ${Math.round((1 - alpha) * 100)} 个区间包含总体均数 μ；推断该总体均数的 ${pct} 置信区间为 (${ciStr})。`
      : `【单样本均数 ${useZ ? 'Z' : 't'} 检验 · 规范 3 步答题模板】\n` +
        `1. 建立假设，确定水准：H₀: μ = ${mu0}；H₁: μ ${tail === 'two' ? '≠' : tail === 'gt' ? '>' : '<'} ${mu0}；α = ${alpha}\n` +
        `2. 计算统计量（${lookPath}）：\n` +
        `   ${useZ ? 'Z' : 't'} = (${xbar} − ${mu0}) / (${sd}/√${n}) = ${stat.toFixed(3)}${useZ ? '' : `，ν = ${df}`}\n` +
        `3. 确定 P 值并下结论：界值 = ${tail === 'two' ? '±' : tail === 'gt' ? '+' : '−'}${crit.toFixed(3)}，P ${fmtP(pVal)}。\n` +
        `   在 α=${alpha} 水准上，` +
        (reject ? '拒绝 H₀，接受 H₁，差异有统计学意义。' : `不拒绝 H₀，尚不能认为总体均数与 ${mu0} 不同。`);

  return {
    mode,
    alertTitle: reverseWarn ? '🚨 单侧反方向冲突警报！' : undefined,
    alertBody: reverseWarn
      ? `备择假设 H₁ 为 ${tail === 'gt' ? `μ > ${mu0}` : `μ < ${mu0}`}，但样本算出 ${useZ ? 'Z' : 't'} = ${stat.toFixed(3)}（落在反方向一尾，P = ${pVal.toFixed(4)} > 0.5），哪怕 |t| 再大也绝不可拒绝 H₀！`
      : undefined,
    statLabel: useZ ? 'Z' : 't',
    statValue: stat,
    df,
    critValue: crit,
    pValue: pVal,
    reject,
    estValue: xbar,
    seValue: se,
    ciLower: cl,
    ciUpper: cu,
    ciRefValue: mu0,
    ciContainsRef: ciContainsMu0,
    ciEquivAgree: bothAgree,
    tail,
    pctLabel: pct,
    useZ,
    lookPath,
    caliberInfo,
    plot: {
      kind: 't_or_z',
      title: `${useZ ? '标准正态 N(0,1)' : `t(ν=${df})`} 分布曲线 · 拒绝域与 P 值面积`,
      useZ,
      df,
      alpha,
      tail,
      crit,
      stat,
      pVal,
      allowOverlayZ: !useZ,
    },
    spss: {
      title: `SPSS 仿真表：Explore CI & One-Sample Test (Test Value = ${mu0})`,
      menuPath: 'Explore / One-Sample T Test',
      headers: ['过程', 't (精确t法)', 'df', 'Sig. (2-tailed)', 'Mean / Diff', `${pct} CI Lower`, 'Upper'],
      rows: [
        {
          highlightRow: mode === 'mean_ci',
          cells: [
            { text: 'Explore (95%/99% CI)', alignLeft: true },
            { text: '—' },
            { text: String(df) },
            { text: '—' },
            { text: xbar.toFixed(3) },
            { text: (xbar - spssCritT * se).toFixed(3), highlight: mode === 'mean_ci' },
            { text: (xbar + spssCritT * se).toFixed(3), highlight: mode === 'mean_ci' },
          ],
        },
        {
          highlightRow: mode === 'mean_test',
          cells: [
            { text: 'One-Sample Test', alignLeft: true },
            { text: spssT.toFixed(3), highlight: mode === 'mean_test' },
            { text: String(df) },
            { text: fmtSpssSig(spssPTwo), highlight: mode === 'mean_test' },
            { text: (xbar - mu0).toFixed(3) },
            { text: (xbar - mu0 - spssCritT * se).toFixed(3) },
            { text: (xbar - mu0 + spssCritT * se).toFixed(3) },
          ],
        },
      ],
      footnoteHtml: `<b>红框读表要点：</b>SPSS 一律采用精确 t 分布（ν=${df}）；${tail !== 'two' ? '<b style="color:#be123c;">单侧检验看 SPSS 时，先确认 X̄ 偏离方向与 H₁ 一致，再将 Sig.(2-tailed) 除以 2！</b>' : '双侧检验直接对比 Sig.(2-tailed) 与 α；若显示 .000 须规范写成 P &lt; 0.001。'}`,
    },
    answerText,
  };
}
