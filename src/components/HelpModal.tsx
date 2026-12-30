import React from 'react';
import { X } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[540px] max-h-[88dvh] flex flex-col rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#0F233C] text-white flex items-center justify-between shrink-0">
          <h2 className="text-[15px] font-extrabold">❓ 工作台操作与快捷键指南</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭帮助"
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 text-[13px] leading-relaxed text-slate-700 space-y-2.5">
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <b>三标签一键切换（流统统一）</b>：顶部胶囊随时切换「医学统计学（第 5/6/8 章：假设检验 / 参数估计 / CI⇄检验对照）」「流行病学（第 1~8 章：研究设计 / 疾病频率 / 筛检评价 / 偏倚诊断矩阵）」与「<b>流统统一</b>（全链路融合树 / 双误差与桥梁 / 6 大一条龙实战案例）」；支持 <code>?subject=stats</code> / <code>?subject=epi</code> / <code>?subject=unified</code> 直达书签并自动记忆上次状态，全部【掌握 / 熟悉 / 了解】徽章严格对齐 2022 版《医学统计学与流行病学》教学大纲。
            </li>
            <li>
              <b>一步步选法推演 + 双学科直达</b>：在「流统统一 · 全链路融合树」中点击任一融合叶子，自动从 PICO 入口经流行病学设计、匹配统计学方法一直高亮至底部双重核验（第一关：统计排随机误差 → 第二关：流病排系统偏倚 → 综合循证结论），并可一键直达两侧原学科节点与双学科计算器。
            </li>
            <li>
              <b>双学科六模式计算器与动态模拟器</b>：统计学内置原始数据实验室（Shapiro-Wilk / Levene / SPSS 红框表）+ α/β 与 CI 双峰模拟器；流行病学内置 6 模式计算验证器（14 道 PPT/模拟试题原题 + 考场模板）+ <b>筛检双峰/ROC/Bayes PPV 模拟器</b> + <b>混杂偏倚分层沙盘（辛普森悖论）</b>。
            </li>
            <li>
              <b>三套盲测刷题模式</b>：统计学含 18 道听题寻路盲测；流行病学支持「听题寻路盲测（18 题）」+「偏倚抓虫挑战（10 题）」；「流统统一」内置<b>12 道流统综合连环盲测</b>（第 1 关选流病设计 → 第 2 关配统计学方法），选错即时弹出防坑排雷。
            </li>
            <li>
              <b>公式遮罩 &amp; 考纲冲刺</b>：点击「公式遮罩」给全部 KaTeX 公式与条件打码，悬停或点击原地翻牌；「🔴 只看掌握」按 2022 大纲一键聚焦必考得分点。
            </li>
            <li>
              <b>鼠标 &amp; 触控板操控</b>：默认「滚轮:缩放」——滚轮以光标为中心缩放，左键按住拖拽平移；<b>点击任意卡片</b>将在卡片右侧以思维导图多条分支悬浮展开原理、考纲口径、例题、排雷与公式（原树位置与缩放不变，手机窄屏自动切换全屏抽屉）；<b>单击画布空白处</b>或按 <code>Esc</code> 即可收起分支。
            </li>
            <li>
              <b>键盘快捷键</b>：<code>↑ ↓ ← →</code> 平移画布（<code>Shift</code> 加速）；<code>+</code> / <code>-</code> 缩放；<code>0</code> 居中适配；<code>/</code> 或 <code>Ctrl+K</code> 跨学科全局搜索；<code>1</code> / <code>2</code> / <code>3</code>（流行病学支持 <code>4</code>）切换视角；<code>M</code> 开关公式遮罩；<code>Esc</code> 逐层关闭弹窗或抽屉。
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
