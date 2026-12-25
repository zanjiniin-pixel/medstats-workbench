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
        className="bg-white w-full max-w-[540px] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#0F233C] text-white flex items-center justify-between">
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
        <div className="p-5 text-[13px] leading-relaxed text-slate-700 space-y-2.5">
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <b>三大主视角切换</b>：顶部一键切换「假设检验 · 竖向菱形树」「参数估计 · 菱形树」「CI ⇄ 检验对照」；全部【掌握 / 熟悉 / 了解】标签严格对齐 2022 版《医学统计学与流行病学》教学大纲。
            </li>
            <li>
              <b>一步步选法推演</b>：点击任意分支上的「展开」逐层钻取；点击任意方法叶子（假设检验 9 路 / 参数估计 8 路），系统自动从顶到底流光高亮唯一因果路径，底部汇流卡即时更新该路径专属公式、自由度、三大注意事项与 SPSS 红框读表法。
            </li>
            <li>
              <b>解耦辅助角标</b>：卡片底部的「排雷 / SPSS / 原理 / 设计」角标可在右侧抽屉随时查阅完整原内容、分步例题与公式汇总，不打乱主树排版。
            </li>
            <li>
              <b>公式遮罩 &amp; 考纲冲刺</b>：点击「🙈 公式遮罩」给全部 KaTeX 公式与条件打码，悬停或点击公式原地翻牌；「🔴 只看掌握」按 2022 大纲一键聚焦必考得分点。
            </li>
            <li>
              <b>两大提分模块</b>：「双峰 &amp; CI模拟」包含 α/β 检验效能双峰模拟器与 CI 精密度 vs 医学参考值范围同轴模拟器；「听题寻路盲测」覆盖假设检验 12 题 + 参数估计 6 题共 18 道临床原题，在竖向菱形树中逐层选法防踩坑。
            </li>
            <li>
              <b>快捷键</b>：<code>Esc</code> 关闭弹窗或右侧抽屉；<code>0</code> 自动居中适配当前可见节点；滚轮缩放、拖拽平移画布。
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
