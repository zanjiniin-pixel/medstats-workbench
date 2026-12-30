// View 3 (Epidemiology): 筛检与诊断试验评价 · 竖向闭环决策树 (Ch 8)
// Strict vertical diamond DAG: entry -> gold standard gate -> 3 evaluation dimensions -> 3 convergence spine nodes
// Strictly aligned to Shen Hongbing 《流行病学》9th Ed., FJMU PPT 07 筛检, and 2022 Syllabus

import type { DynamicConvergenceProfile, TreeNodeSpec } from '../data/types';

export const ES_CONVERGE_IDS = ['es_cutoff', 'es_yield', 'es_bias'] as const;

export const ES_DEFAULT_PROFILE: DynamicConvergenceProfile = {
  pathName: '请点击上方任一筛检评价维度节点，查看对应公式、截断值规律与筛检偏倚',
  familyLabel: '第8章总览',
  statTitle: '筛检试验核心评价体系',
  statTex: String.raw`Se = \frac{TP}{TP+FN},\quad Sp = \frac{TN}{FP+TN},\quad \text{Youden} = Se + Sp - 1`,
  dfLabel: '三大维度：真实性（效度）｜ 可靠性（信度）｜ 预测值（随患病率变化）',
  dfNote: '真实性与可靠性是试验固有属性（不受患病率影响）；预测值受人群现患率 P 强烈影响！',
  pvalueTableGuide: '串联试验（均阳才阳）→ 特异度 Sp↑、阳性预测值 Pr+↑、灵敏度 Se↓。',
  pvalueSpssGuide: '并联试验（任一阳即阳）→ 灵敏度 Se↑、阴性预测值 Pr-↑、特异度 Sp↓。',
  conclusionReject: '筛检四大偏倚（领先时间 / 病程长短 / 志愿者 / 过度诊断）方向一致：全部【高估】筛检效果！',
  conclusionKeep: '评价远期生物学效果的金指标：严格 RCT 中的人群“疾病归因死亡率”是否下降，而非仅看 5 年生存率。',
  slot0Tag: '评价维度公式与界值',
  slot1LabelA: '串联策略：',
  slot1LabelB: '并联策略：',
};

export const EPI_SCREEN_NODES: TreeNodeSpec[] = [
  /* ===================== TOP SPINE ===================== */
  {
    id: 'es_entry',
    role: 'entry',
    theme: 'navy',
    level: 'master',
    conditionTag: '第8章 · 二级预防“三早”入口',
    title: '筛检与诊断试验评价入口',
    subtitle: '面向表面健康人群快速识别可疑患者（筛检≠确诊！）；先确立公认“金标准”并盲法对比整理四格表',
    formulaTex: String.raw`\text{表观健康人群} \xrightarrow{\text{筛检试验}} \text{疑似阳性者} \xrightarrow{\text{金标准诊断试验}} \text{确诊与治疗}`,
    maskKeys: ['筛检≠确诊', '二级预防三早', '金标准盲法对比'],
    childrenIds: ['es_validity_group', 'es_reliability', 'es_predictive'],
    auxBadges: [
      { topicId: 'epi_aux_screen_vs_diag', label: '筛检 vs 诊断六区别', kind: 'design' },
      { topicId: 'epi_aux_cutoff_roc', label: '截断值与ROC', kind: 'principle' },
    ],
    detail: {
      principle:
        '筛检是针对疾病临床前期或早期，运用快速、简便、安全、廉价的试验将表面健康人群中可能患病者与可能无病者初步区分开来的二级预防措施（早发现、早诊断、早治疗）。评价一项筛检试验需确立公认最可靠的“金标准”（活检、手术、病理、病原培养等），并采用盲法对比待评试验与金标准的结果。',
      caliber:
        '2022 考纲第 8 章【掌握】筛检和诊断试验的原理、意义、应用条件及评价指标计算；【熟悉】金标准确立与截断值判定原则。',
      trap: '07 筛检 PPT 课后第 3、4、6 题反复考查：筛检阳性结果绝对不能直接确诊，必须转入后续诊断试验进一步确诊！',
    },
  },

  /* ===================== BRANCH 1: VALIDITY (真实性 / 效度) ===================== */
  {
    id: 'es_validity_group',
    role: 'category',
    theme: 'quant',
    level: 'master',
    parentId: 'es_entry',
    edgeLabel: '测量值 vs 金标准真值',
    conditionTag: '真实性（效度 / Accuracy）',
    title: '真实性评价指标',
    subtitle: '反映试验正确区分真患者与非患者的能力；属试验固有特性，不受目标人群患病率影响',
    childrenIds: ['es_se_fnr', 'es_sp_fpr', 'es_youden_lr'],
    detail: {
      principle:
        '真实性（效度）通过比较待评试验与金标准的四格表（TP、FP、FN、TN）来评价：纵列算灵敏度与假阴性率（面向患者 C_1 = TP + FN），纵列算特异度与假阳性率（面向非患者 C_2 = FP + TN），再汇总成约登指数与似然比。',
      caliber: '2022 考纲第 8 章【掌握】全部真实性指标及其计算方法（07 筛检 PPT P22–P30, P47）。',
      trap: '模拟试题判断题第 10 题经典陷阱：“诊断试验的真实性是指重复多次试验获得相同结果的稳定程度”→ 错！那是【可靠性（信度）】，真实性是与金标准真值符合的程度！',
    },
  },
  {
    id: 'es_se_fnr',
    role: 'method',
    theme: 'quant',
    level: 'master',
    parentId: 'es_validity_group',
    edgeLabel: '在患者中查出病人的能力',
    conditionTag: '第8章 · 发现病人 / 防漏诊',
    title: '灵敏度 (Se) 与假阴性率 (漏诊率)',
    subtitle: '实际有病且判阳性的比例（真阳性率）；Se + 漏诊率 = 100%，漏诊后果严重时须高 Se',
    formulaTex: String.raw`Se = \frac{TP}{TP + FN}\times 100\%,\qquad \text{漏诊率} = \frac{FN}{TP + FN} = 1 - Se`,
    maskKeys: ['真阳性率 Se', '漏诊率 = 1 - Se', '并联试验提高 Se'],
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '灵敏度 (Se) 与假阴性率（漏诊率）',
      familyLabel: '真实性 · 第8章',
      statTitle: '灵敏度 Se 与假阴性率（漏诊率）',
      statTex: String.raw`Se = \frac{TP}{TP+FN}\times 100\%,\quad \text{假阴性率（漏诊率）} = 1 - Se`,
      dfLabel: '仅在金标准确诊患者列（C_1 = TP + FN）中计算，与人群患病率无关',
      dfNote: 'PPT P47 糖化血红蛋白例题：TP = 250, FN = 50 ⇒ Se = 250/300 = 83.3%，漏诊率 = 16.7%。',
      pvalueTableGuide: '截断值向健康人一侧移动（左移）→ Se 升高、漏诊减少，但 Sp 下降、假阳性增多。',
      pvalueSpssGuide: '若希望大幅提高总灵敏度、尽量不漏诊 → 采用【并联联合试验】（任一项阳性即判阳性）。',
      conclusionReject: '适用场景：漏诊后果严重、早期治疗效果显著优于晚期的疾病（如恶性肿瘤、烈性传染病筛检）。',
      conclusionKeep: '排雷：不要把“灵敏度（患者中筛阳的比例）”与“阳性预测值（筛阳者中真患者的比例）”搞反！',
      epiPreset: 'screen_hba1c_ppt',
      slot0Tag: '灵敏度与漏诊率',
      slot1LabelA: '截断值规律：',
      slot1LabelB: '联合策略：',
    },
    detail: {
      principle:
        '灵敏度（sensitivity，真阳性率）衡量筛检试验从实际患病者中正确检出病人的能力；其补数假阴性率（漏诊率）反映把真病人错判为阴性的风险。',
      caliber: '2022 考纲第 8 章【掌握】；07 筛检 PPT P28, P47, P51。',
      workedExample: {
        badge: '07 筛检 PPT P47',
        title: '糖化血红蛋白筛查糖尿病灵敏度与特异度计算',
        problem:
          '经金标准确诊糖尿病患者 300 名（筛阳 TP = 250，筛阴 FN = 50），非糖尿病者 385 名（筛阳 FP = 125，筛阴 TN = 260）。求真实性指标。',
        steps: [
          {
            head: '第一步：算灵敏度与漏诊率（看患者列）',
            body: 'Se = 250 / (250 + 50) = 83.3%；假阴性率（漏诊率）= 50 / 300 = 16.7%。',
          },
          {
            head: '第二步：算特异度与误诊率（看非患者列）',
            body: 'Sp = 260 / (125 + 260) = 67.5%；假阳性率（误诊率）= 125 / 385 = 32.5%。',
          },
          {
            head: '第三步：算综合真实性指标',
            body: '正确指数 = 0.833 + 0.675 - 1 = 0.51；+LR = 0.833 / 0.325 = 2.56；-LR = 0.167 / 0.675 = 0.25。',
          },
        ],
        epiPreset: 'screen_hba1c_ppt',
      },
      trap: '样本量估算（PPT P25）：病例组样本量按预期灵敏度 p = Se 代入 n = (z_α / δ)² p(1-p) 估算；非病例组按预期特异度 p = Sp 估算。',
    },
  },
  {
    id: 'es_sp_fpr',
    role: 'method',
    theme: 'quant',
    level: 'master',
    parentId: 'es_validity_group',
    edgeLabel: '在非患者中排除无病的能力',
    conditionTag: '第8章 · 排除非病人 / 防误诊',
    title: '特异度 (Sp) 与假阳性率 (误诊率)',
    subtitle: '实际无病且判阴性的比例（真阴性率）；Sp + 误诊率 = 100%，误诊代价大时须高 Sp',
    formulaTex: String.raw`Sp = \frac{TN}{FP + TN}\times 100\%,\qquad \text{误诊率} = \frac{FP}{FP + TN} = 1 - Sp`,
    maskKeys: ['真阴性率 Sp', '误诊率 = 1 - Sp', '串联试验提高 Sp'],
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '特异度 (Sp) 与假阳性率（误诊率）',
      familyLabel: '真实性 · 第8章',
      statTitle: '特异度 Sp 与假阳性率（误诊率）',
      statTex: String.raw`Sp = \frac{TN}{FP+TN}\times 100\%,\quad \text{假阳性率（误诊率）} = 1 - Sp`,
      dfLabel: '仅在非患者列（C_2 = FP + TN）中计算；与人群患病率无关',
      dfNote: '07 筛检 PPT 课后第 8 题原题：特异度 = 实际无病按阴性标准判断为无病的百分比！',
      pvalueTableGuide: '截断值向患者一侧移动（右移）→ Sp 升高、误诊减少、Pr+ 升高，但 Se 下降、漏诊增多。',
      pvalueSpssGuide: '若希望大幅提高特异度与阳性预测值、减少假阳性误诊 → 采用【串联联合试验】（全部阳性才判阳性）。',
      conclusionReject: '适用场景：误诊给受检者带来沉重心理负担、有创确诊风险大或治疗毒副作用大的疾病。',
      conclusionKeep: '排雷：高特异度对提升低患病率人群的阳性预测值 Pr+ 极其关键（减少庞大的健康人群假阳性数）。',
      epiPreset: 'screen_hba1c_ppt',
      slot0Tag: '特异度与误诊率',
      slot1LabelA: '截断值规律：',
      slot1LabelB: '联合策略：',
    },
    detail: {
      principle:
        '特异度（specificity，真阴性率）反映试验正确识别非病人的能力；其补数假阳性率（误诊率）反映把无病者错判为阳性的概率。',
      caliber: '2022 考纲第 8 章【掌握】；07 筛检 PPT P29 & 课后第 8 题。',
      trap: 'ROC 曲线的横轴正是【假阳性率 = 1 - 特异度】，纵轴是【灵敏度】！',
    },
  },
  {
    id: 'es_youden_lr',
    role: 'method',
    theme: 'quant',
    level: 'master',
    parentId: 'es_validity_group',
    edgeLabel: '综合评价真阳与真阴',
    conditionTag: '第8章 · 综合真实性指标',
    title: '正确指数 (约登指数) 与似然比 (+LR / -LR)',
    subtitle: '约登指数 ∈ [0, 1] 越大越好；+LR 越大确诊价值越高，-LR 越小排除价值越高',
    formulaTex: String.raw`\text{Youden} = Se + Sp - 1,\quad +LR = \frac{Se}{1-Sp},\quad -LR = \frac{1-Se}{Sp}`,
    maskKeys: ['Youden = Se + Sp - 1', '+LR 越大越好', '-LR 越小越好'],
    isTerminalMethod: true,
    convergenceProfile: {
      pathName: '约登指数与阳/阴性似然比 (+LR / -LR)',
      familyLabel: '综合真实性 · 第8章',
      statTitle: '约登指数与似然比公式',
      statTex: String.raw`\text{Youden} = Se + Sp - 1,\quad +LR = \frac{Se}{1-Sp},\quad -LR = \frac{1-Se}{Sp}`,
      dfLabel: '均同时整合 Se 与 Sp，且不受患病率影响；约登指数最大点对应平衡最优截断值',
      dfNote: '经验解读：+LR > 10 强支持确诊，-LR < 0.1 强支持排除；LR = 1 表示试验完全无鉴别价值。',
      pvalueTableGuide: '当假阳性与假阴性后果同等重要时，选约登指数最大处（ROC 曲线最靠近左上角点）作为最佳截断值。',
      pvalueSpssGuide: '验后比值 = 验前比值 × 似然比（Bayes 定理的似然比形式），便于临床序贯诊断推算。',
      conclusionReject: '约登指数越接近 1、ROC 曲线下面积 AUC 越接近 1，表明试验总体真实性越高。',
      conclusionKeep: '排雷：若 Se + Sp = 1（约登指数 = 0，AUC = 0.5），试验等同于抛硬币毫无鉴别意义！',
      epiPreset: 'screen_hba1c_ppt',
      slot0Tag: '综合真实性公式',
      slot1LabelA: '最优截断值：',
      slot1LabelB: '临床应用：',
    },
    detail: {
      principle:
        '约登指数（正确指数）综合体现试验发现真病人与真非病人的总能力；阳性似然比 (+LR) 是患者中阳性率与非患者中阳性率之比，阴性似然比 (-LR) 是患者中阴性率与非患者中阴性率之比。',
      caliber: '2022 考纲第 8 章【掌握】正确指数与似然比（07 筛检 PPT P30, P47, P51–P54）。',
      trap: '易算反：+LR 分子分母都是【阳性】率（真阳/假阳 = Se/(1-Sp)）；-LR 分子分母都是【阴性】率（假阴/真阴 = (1-Se)/Sp）！',
    },
  },

  /* ===================== BRANCH 2: RELIABILITY (可靠性 / 信度) ===================== */
  {
    id: 'es_reliability',
    role: 'method',
    theme: 'est',
    level: 'master',
    parentId: 'es_entry',
    edgeLabel: '同条件重复测量稳定性',
    conditionTag: '可靠性（信度 / 可重复性）',
    title: '可靠性评价（符合率 / Kappa / CV）',
    subtitle: '连续变量看标准差、变异系数 CV、相关 r；分类变量看符合率与扣除机遇一致的 Kappa 值',
    formulaTex: String.raw`\text{Kappa} = \frac{P_o - P_e}{1 - P_e} = \frac{N(A+D) - (R_1 N_1 + R_2 N_2)}{N^2 - (R_1 N_1 + R_2 N_2)}`,
    maskKeys: ['信度=重复一致性', 'Kappa<0.4差', '0.4~0.75中高', '≥0.75极好'],
    isTerminalMethod: true,
    crossLink: {
      discipline: 'stats',
      view: 'hypothesis',
      nodeId: 'ht_mcnemar',
      label: '统计联动：McNemar vs Kappa 排雷',
    },
    convergenceProfile: {
      pathName: '可靠性评价（符合率与 Kappa 系数）',
      familyLabel: '可靠性 · 第8章',
      statTitle: '符合率 P_o 与 Kappa 一致性系数',
      statTex: String.raw`P_o = \frac{A+D}{N},\quad P_e = \frac{R_1 N_1 + R_2 N_2}{N^2},\quad \text{Kappa} = \frac{P_o - P_e}{1 - P_e}`,
      dfLabel: 'Kappa 分级（PPT P33）：< 0.40 差 ｜ 0.40 ~ 0.75 中、高 ｜ ≥ 0.75 极好',
      dfNote: 'PPT P48 重测例题（A=300, B=20, C=75, D=290, N=685）：P_o = 86.13%，P_e = 49.70%，Kappa = 0.72（中、高）。',
      pvalueTableGuide: '影响可靠性的三大来源：① 受试对象生物学变异；② 观察者误差（自身与观察者间）；③ 实验室仪器试剂条件。',
      pvalueSpssGuide: '连续资料重测：同质样品看标准差与 CV；不同质对象重测看相关系数 r（≥ 0.90 较好）或 Bland-Altman 法。',
      conclusionReject: '真实性与可靠性互相独立：可能“可靠但不真实”（表不准但每次都偏同一边），合格筛检须二者兼备！',
      conclusionKeep: '排雷：Kappa 评价“两次判读一致性”，McNemar 检验比较“两种方法阳性率有无差异”，切勿混用！',
      epiPreset: 'screen_hba1c_ppt',
      slot0Tag: '符合率与 Kappa 公式',
      slot1LabelA: '影响因素：',
      slot1LabelB: '连续资料法：',
      crossLink: {
        discipline: 'stats',
        view: 'hypothesis',
        nodeId: 'ht_mcnemar',
        label: 'McNemar vs Kappa 排雷',
      },
    },
    detail: {
      principle:
        '可靠性（信度/精确度/可重复性）指相同条件下重复测量同一受试者获得相同结果的稳定一致程度。分类资料仅看粗符合率会受“纯靠随机机遇也能一致”的机遇一致率抬高，故用 Kappa 扣除机遇一致率。',
      caliber: '2022 考纲第 8 章【掌握】可靠性评价；07 筛检 PPT P31–P34, P48。',
      workedExample: {
        badge: '07 筛检 PPT P48',
        title: '糖化血红蛋白 685 例重复检测 Kappa 计算',
        problem:
          '第一次与第二次重测结果：双阳 A = 300，一阴二阳 B = 20，一阳二阴 C = 75，双阴 D = 290，总 N = 685。求符合率与 Kappa。',
        steps: [
          {
            head: '第一步：算实际观察一致率 P_o（符合率）',
            body: 'P_o = (300 + 290) / 685 = 590 / 685 = 86.13%。',
          },
          {
            head: '第二步：算机遇一致率 P_e',
            body: 'R_1 = 320, R_2 = 365, N_1 = 375, N_2 = 310 ⇒ P_e = (320×375 + 365×310) / 685² = 49.70%。',
          },
          {
            head: '第三步：算 Kappa 并定级',
            body: 'Kappa = (0.8613 - 0.4970) / (1 - 0.4970) = 0.724 ≈ 0.72（0.40 ~ 0.75，一致性属中、高水平）。',
          },
        ],
        epiPreset: 'screen_hba1c_ppt',
      },
      trap: '打靶类比：真实性 = 射得准不准（是否命中靶心/金标准）；可靠性 = 弹孔聚不聚（每次重复是否稳稳打在同一处）。',
    },
  },

  /* ===================== BRANCH 3: PREDICTIVE VALUE (预测值) ===================== */
  {
    id: 'es_predictive',
    role: 'method',
    theme: 'qual',
    level: 'master',
    parentId: 'es_entry',
    edgeLabel: '按筛检结果反推患病概率',
    conditionTag: '预测值 · 强依赖人群患病率 P',
    title: '阳性预测值 (Pr+) 与阴性预测值 (Pr-)',
    subtitle: '横断面直接算 TP/(TP+FP)；病例对照设计必须用 Bayes 公式结合人群患病率 P 间接计算！',
    formulaTex: String.raw`Pr^+ = \frac{Se \cdot P}{Se \cdot P + (1-Sp)(1-P)},\quad Pr^- = \frac{Sp(1-P)}{Sp(1-P)+(1-Se)P}`,
    maskKeys: ['Pr+ 随患病率 P 剧升', '高危人群大幅提 Pr+', '病例对照必须用 Bayes 法'],
    isTerminalMethod: true,
    auxBadges: [{ topicId: '__open_epi_sim_roc__', label: '双峰/ROC/PPV模拟器', kind: 'power' }],
    convergenceProfile: {
      pathName: '阳性预测值 (Pr+) 与阴性预测值 (Pr-)',
      familyLabel: '预测值 · 第8章',
      statTitle: '直接法（横断面）与 Bayes 间接法（病例对照）',
      statTex: String.raw`Pr^+_{\text{直接}} = \frac{TP}{TP+FP},\qquad Pr^+_{\text{Bayes}} = \frac{Se\cdot P}{Se\cdot P + (1-Sp)(1-P)}`,
      dfLabel: '三大影响因素：灵敏度 Se、特异度 Sp、目标人群现患率 P（其中 P 影响最剧烈！）',
      dfNote: 'PPT P49 实例：Se=83.3%, Sp=67.5%，当人群患病率 P=10% 时，Pr+ 仅 22.2%（近八成阳性是假阳性），Pr- 高达 97.3%！',
      pvalueTableGuide: '患病率 P 升高（在高危人群中筛检）→ Pr+ 显著升高、Pr- 略降；在低患病率全人群盲筛则 Pr+ 极低！',
      pvalueSpssGuide: '患病率一定时，特异度 Sp 对 Pr+ 的拉升作用远强于灵敏度 Se（因非病人基数庞大）。',
      conclusionReject: '临床实战意义：同一张阳性化验单，在高危老人身上真患病概率（Pr+）远高于无症状年轻体检者！',
      conclusionKeep: '排雷：病例对照研究人为把病例与对照按 1:1 凑齐（伪患病率 50%），绝不可直接用 TP/(TP+FP) 算人群预测值！',
      epiPreset: 'screen_hba1c_ppt',
      slot0Tag: '直接法 vs Bayes 间接法',
      slot1LabelA: '患病率规律：',
      slot1LabelB: '特异度规律：',
    },
    detail: {
      principle:
        '预测值回答临床医生最关心的问题：“化验单已经报阳性（或阴性）了，眼前这个人真得病（或真没病）的概率到底有多大？”横断面社区研究四格表可直接算 TP/(TP+FP) 和 TN/(FN+TN)；病例对照研究因样本比例不代表自然人群患病率，必须代入目标人群患病率 P 用 Bayes 公式计算。',
      caliber:
        '2022 考纲第 8 章【掌握】预测值及其与真实性指标、现患率的关系；07 筛检 PPT 课后第 2、7 题高频必考！',
      workedExample: {
        badge: '07 筛检 PPT P49 & 课后第 7 题',
        title: '患病率 10% 时糖化血红蛋白 Bayes 预测值推算',
        problem:
          '接例 1（Se = 83.3%, Sp = 67.5%），该试验原采用病例对照设计；现知 50 岁以上人群糖尿病患病率 P = 10%，求 Pr+ 与 Pr-。',
        steps: [
          {
            head: '第一步：识别设计选 Bayes 间接法',
            body: '因研究为医院病例对照设计（300 vs 385），不能直接用 250/(250+125)=66.7%，必须代入 P = 0.10 用 Bayes 公式！',
          },
          {
            head: '第二步：计算阳性预测值 Pr+',
            body: 'Pr+ = (0.833×0.10) / [0.833×0.10 + (1-0.675)×(1-0.10)] = 0.0833 / 0.3758 = 22.2%。',
          },
          {
            head: '第三步：计算阴性预测值 Pr-',
            body: 'Pr- = (0.675×0.90) / [0.675×0.90 + (1-0.833)×0.10] = 0.6075 / 0.6242 = 97.3%。',
          },
        ],
        epiPreset: 'screen_hba1c_ppt',
      },
      trap: '07 筛检 PPT 课后第 7 题妙解：甲人群患病率 10% < 乙人群 30%，同一筛检试验 Se、Sp、漏诊率、误诊率在两群完全相同，但甲人群阴性预测值 Pr- 更高 → 试验阴性者中假阴性占比（1 - Pr-）甲人群更低！',
    },
  },

  /* ===================== BOTTOM CONVERGENCE SPINE ===================== */
  {
    id: 'es_cutoff',
    role: 'converge',
    theme: 'converge',
    level: 'familiar',
    convergeSlot: 0,
    conditionTag: '汇流第一步 · 截断值与 ROC 权衡',
    title: '确定阳性截断值（Cut-off）与 ROC 曲线',
    subtitle: '点击「双峰/ROC/PPV 模拟器」拖动截断值红线，直观掌握 Se 与 Sp 此消彼长规律',
    auxBadges: [
      { topicId: 'epi_aux_cutoff_roc', label: '截断值三原则与ROC', kind: 'principle' },
      { topicId: '__open_epi_sim_roc__', label: '打开双峰/ROC模拟器', kind: 'power' },
    ],
    detail: {
      principle:
        '连续性测量指标需在重叠双峰分布中划定阳性截断值：漏诊后果严重→调低界值保高 Se；误诊后果严重→调高界值保高 Sp；两者相当→选约登指数最大点（ROC 曲线最左上角点）。',
      caliber: '2022 考纲第 8 章【熟悉】判定界值的原则和方法（也是本章教学难点）。',
      trap: '切记 ROC 曲线两坐标轴：纵轴 = 灵敏度（TPR），横轴 = 1 - 特异度（FPR），不要画反！',
    },
  },
  {
    id: 'es_yield',
    role: 'converge',
    theme: 'converge',
    level: 'familiar',
    parentId: 'es_cutoff',
    edgeLabel: '提高筛检收益',
    convergeSlot: 1,
    conditionTag: '汇流第二步 · 收益与联合试验',
    title: '联合试验（串联 vs 并联）与收益评价',
    subtitle: '高危人群策略 + 串联（均阳才阳→提 Sp/Pr+） vs 并联（任一阳即阳→提 Se/Pr-）',
    detail: {
      principle:
        '提高筛检收益（收获量：检出未发现病例的能力）的三大抓手：① 高危人群策略（拉高 P 从而猛增 Pr+）；② 选择高灵敏度方法；③ 采用联合试验——串联（全部阳性判阳）提高特异度和阳性预测值，并联（任一阳性判阳）提高灵敏度和阴性预测值！',
      caliber:
        '2022 考纲第 8 章【熟悉】收益与联合试验、生物学效果评价；模拟试题第 20 题与 07 筛检 PPT 表 7-2（OB+OA 大肠癌）高频原题！',
      workedExample: {
        badge: '07 筛检 PPT P63–P64 表 7-2',
        title: '粪便隐血 (OB) 与隐白蛋白 (OA) 联合筛检大肠癌',
        problem:
          '大肠癌 75 例、非病人 90 例：OB+OA- (19, 3)；OB-OA+ (23, 16)；OB+OA+ (27, 2)；OB-OA- (6, 69)。比较单检、串联与并联的 Se 与 Sp。',
        steps: [
          {
            head: '第一步：单检指标',
            body: 'OB：Se = (19+27)/75 = 61.33%，Sp = (16+69)/90 = 94.44%；OA：Se = (23+27)/75 = 66.67%，Sp = (3+69)/90 = 80.00%。',
          },
          {
            head: '第二步：串联试验（仅 OB+OA+ 判阳）',
            body: 'Se_串 = 27/75 = 36.00%（下降），Sp_串 = (3+16+69)/90 = 97.78%（显著升高！）。',
          },
          {
            head: '第三步：并联试验（任一项阳即判阳）',
            body: 'Se_并 = (19+23+27)/75 = 92.00%（显著升高！），Sp_并 = 69/90 = 76.67%（下降）。',
          },
        ],
        epiPreset: 'combined_ob_oa_ppt',
      },
      trap: '超级口诀：“串联像两道安检门——严进宽出，提【特异度 Sp 与阳性预测值 Pr+】；并联像双保险渔网——宽进严出，提【灵敏度 Se 与阴性预测值 Pr-】”！',
      formulas: [
        {
          label: '条件独立时串联与并联理论公式',
          tex: String.raw`\text{串联：}Se_{\text{串}} = Se_1 Se_2,\;Sp_{\text{串}} = Sp_1 + Sp_2 - Sp_1 Sp_2\qquad \text{并联：}Se_{\text{并}} = Se_1 + Se_2 - Se_1 Se_2,\;Sp_{\text{并}} = Sp_1 Sp_2`,
        },
      ],
    },
  },
  {
    id: 'es_bias',
    role: 'converge',
    theme: 'converge',
    level: 'know',
    parentId: 'es_yield',
    edgeLabel: '远期效果与偏倚排查',
    convergeSlot: 2,
    conditionTag: '汇流第三步 · 筛检效果与四大偏倚',
    title: '生物学/经济学效果与筛检四大偏倚',
    subtitle: '领先时间偏倚 ｜ 病程长短偏倚 ｜ 志愿者偏倚 ｜ 过度诊断偏倚（全部高估筛检效果！）',
    auxBadges: [{ topicId: 'epi_aux_screen_biases', label: '四大筛检偏倚精讲', kind: 'trap' }],
    detail: {
      principle:
        '筛查项目评价分三阶段（RCT 现场干预 → 多中心示范区 → 观察性验证应用），涵盖收益、生物学效果（归因死亡率下降是远期金指标）、卫生经济学（成本效益/效果/效用）、安全伦理与四大偏倚控制。',
      caliber: '2022 考纲第 8 章【了解】领先时间偏倚、病程长短偏倚、志愿者偏倚及卫生经济学评价（PPT 补充过度诊断偏倚）。',
      trap: '考场高频题（07 筛检 PPT 第 9 题）：筛检效果评价四大偏倚是【领先时间、病程长短、志愿者、过度诊断】，不包括回忆偏倚！',
    },
  },
];

export const EPI_SCREEN_NODE_MAP: Record<string, TreeNodeSpec> = Object.fromEntries(
  EPI_SCREEN_NODES.map((n) => [n.id, n])
);

export const EPI_SCREEN_TERMINAL_IDS: string[] = EPI_SCREEN_NODES.filter(
  (n) => n.isTerminalMethod
).map((n) => n.id);

export const DEFAULT_ES_EXPANDED: Record<string, boolean> = {
  es_entry: true,
  es_validity_group: true,
};
