'use client';

import { useState, type ReactNode } from 'react';

type DiagramState = 'tangled' | 'clean';

interface DiagramFrameProps {
  index: string;
  title: string;
  state: DiagramState;
  onChange: (next: DiagramState) => void;
  caption: string;
  children: ReactNode;
}

function DiagramFrame({ index, title, state, onChange, caption, children }: DiagramFrameProps) {
  return (
    <figure className="my-12 py-2">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 mb-6">
        <div className="t-meta flex items-baseline gap-2.5" style={{ color: 'var(--s-muted)' }}>
          <span className="tnum">图 {index}</span>
          <span style={{ color: 'var(--s-ink)' }}>{title}</span>
        </div>
        <div
          className="self-start sm:self-auto flex items-baseline gap-5 t-meta"
          role="tablist"
          aria-label={`图 ${index} ${title} 架构对照切换`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={state === 'tangled'}
            onClick={() => onChange('tangled')}
            className="pb-1 cursor-pointer transition-colors"
            style={{
              color: state === 'tangled' ? 'var(--s-tension)' : 'var(--s-muted)',
              borderBottom:
                state === 'tangled'
                  ? '1.5px solid var(--s-tension)'
                  : '1.5px solid transparent',
            }}
          >
            直觉堆砌
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={state === 'clean'}
            onClick={() => onChange('clean')}
            className="pb-1 cursor-pointer transition-colors"
            style={{
              color: state === 'clean' ? 'var(--s-accent)' : 'var(--s-muted)',
              borderBottom:
                state === 'clean'
                  ? '1.5px solid var(--s-accent)'
                  : '1.5px solid transparent',
            }}
          >
            原语归位
          </button>
        </div>
      </div>

      {children}

      <figcaption className="t-meta mt-4" style={{ color: 'var(--s-muted)' }}>
        {caption}
      </figcaption>
    </figure>
  );
}

export function MemoryDiagram() {
  const [state, setState] = useState<DiagramState>('tangled');

  const caption =
    state === 'tangled'
      ? '直觉堆砌：把对话、非标数据、业务状态全塞进统一 Memory，靠人为提炼与淘汰维持秩序——信息必然有损。点击右上角切到「原语归位」对照。'
      : '原语归位：原始历史保持无损，由 raw RAG + agentic search 消费；企业非标数据回归业务系统规范化与标准接口，由 Agent 按需查询。';

  return (
    <DiagramFrame index="01" title="Memory" state={state} onChange={setState} caption={caption}>
      <svg
        viewBox="0 0 560 198"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Memory 架构对比：有损提炼大一统 vs 原始历史与业务接口分离"
      >
        <g className={`diag-layer ${state === 'tangled' ? 'diag-visible' : 'diag-hidden'}`}>
          <rect x="16" y="24" width="106" height="34" rx="3" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1" />
          <text x="69" y="45" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">原始对话历史</text>

          <rect x="16" y="78" width="106" height="34" rx="3" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1" />
          <text x="69" y="99" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">ToB 非标数据</text>

          <rect x="16" y="132" width="106" height="34" rx="3" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1" />
          <text x="69" y="153" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">业务系统状态</text>

          <path d="M 122 41 C 154 41, 154 88, 186 88" fill="none" stroke="var(--s-muted)" strokeWidth="1.1" />
          <path d="M 122 95 L 186 95" fill="none" stroke="var(--s-muted)" strokeWidth="1.1" />
          <path d="M 122 149 C 154 149, 154 102, 186 102" fill="none" stroke="var(--s-muted)" strokeWidth="1.1" />

          <rect x="186" y="34" width="196" height="122" rx="4" fill="var(--s-tension-soft)" stroke="var(--s-tension)" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="284" y="57" textAnchor="middle" fill="var(--s-tension)" fontSize="11.5">统一 Memory 黑盒</text>

          <rect x="204" y="70" width="74" height="26" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1" />
          <text x="241" y="87" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">知识图谱</text>

          <rect x="290" y="70" width="74" height="26" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1" />
          <text x="327" y="87" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">OKF / 摘要</text>

          <rect x="204" y="106" width="160" height="26" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1" />
          <text x="284" y="123" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">人为预设的提炼与淘汰规则</text>

          <path d="M 284 156 L 284 174" stroke="var(--s-tension)" strokeWidth="1" strokeDasharray="2 3" />
          <text x="284" y="189" textAnchor="middle" fill="var(--s-tension)" fontSize="11.5">不可逆的信息损耗（替智能提前做了筛选）</text>

          <line x1="382" y1="95" x2="444" y2="95" stroke="var(--s-tension)" strokeWidth="1.2" strokeDasharray="3 3" />
          <rect x="444" y="74" width="98" height="42" rx="3" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.2" />
          <text x="493" y="99" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">Agent</text>
        </g>

        <g className={`diag-layer ${state === 'clean' ? 'diag-visible' : 'diag-hidden'}`}>
          <rect x="16" y="34" width="132" height="38" rx="3" fill="var(--s-node-fill)" stroke="var(--s-accent)" strokeWidth="1.3" />
          <text x="82" y="57" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">原始历史（无损）</text>

          <line x1="148" y1="53" x2="216" y2="53" stroke="var(--s-accent)" strokeWidth="1.25" />
          <rect x="216" y="34" width="152" height="38" rx="3" fill="var(--s-accent-soft)" stroke="var(--s-accent)" strokeWidth="1.2" />
          <text x="292" y="57" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">raw RAG + search</text>

          <rect x="16" y="114" width="132" height="38" rx="3" fill="var(--s-node-fill)" stroke="var(--s-rule)" strokeWidth="1.2" />
          <text x="82" y="137" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">数据规范化</text>

          <line x1="148" y1="133" x2="216" y2="133" stroke="var(--s-muted)" strokeWidth="1.2" />
          <rect x="216" y="114" width="152" height="38" rx="3" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.1" />
          <text x="292" y="137" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">业务系统查询接口</text>

          <path d="M 368 53 C 406 53, 406 86, 444 86" fill="none" stroke="var(--s-accent)" strokeWidth="1.4" />
          <path d="M 368 133 C 406 133, 406 102, 444 102" fill="none" stroke="var(--s-ink)" strokeWidth="1.3" />

          <rect x="444" y="72" width="98" height="44" rx="3" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.4" />
          <text x="493" y="98" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">Agent</text>

          <text x="280" y="186" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">历史归历史，业务归业务，由 Agent 按需消费</text>
        </g>
      </svg>
    </DiagramFrame>
  );
}

export function HarnessDiagram() {
  const [state, setState] = useState<DiagramState>('tangled');

  const caption =
    state === 'tangled'
      ? '直觉堆砌：持久化、隔离、调度、Compact 全塞在 Harness 内部，依赖纵横交错，系统能工作却说不清支撑结构。'
      : '原语归位：Harness 还原为极轻的纯状态机（State → Step → Next），把持久化、调度、隔离与执行彻底交还外部 Runtime。';

  return (
    <DiagramFrame index="02" title="Harness / Runtime" state={state} onChange={setState} caption={caption}>
      <svg
        viewBox="0 0 560 186"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Agent Harness 架构对比：职责混杂 vs 纯状态机与外部 Runtime 分离"
      >
        <g className={`diag-layer ${state === 'tangled' ? 'diag-visible' : 'diag-hidden'}`}>
          <rect x="64" y="18" width="432" height="142" rx="4" fill="var(--s-tension-soft)" stroke="var(--s-tension)" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="82" y="40" fill="var(--s-tension)" fontSize="11.5">Agent Harness（职责混杂）</text>

          <line x1="150" y1="74" x2="278" y2="124" stroke="var(--s-tension)" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="278" y1="74" x2="150" y2="124" stroke="var(--s-tension)" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="278" y1="74" x2="408" y2="124" stroke="var(--s-tension)" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="408" y1="74" x2="278" y2="124" stroke="var(--s-tension)" strokeOpacity="0.35" strokeWidth="1" />

          <rect x="92" y="56" width="116" height="32" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" />
          <text x="150" y="76" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">推理循环 Loop</text>

          <rect x="222" y="56" width="116" height="32" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" />
          <text x="280" y="76" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">持久化 / 恢复</text>

          <rect x="352" y="56" width="116" height="32" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" />
          <text x="410" y="76" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">Subagent 调度</text>

          <rect x="92" y="108" width="116" height="32" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" />
          <text x="150" y="128" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">强行 Compact</text>

          <rect x="222" y="108" width="116" height="32" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" />
          <text x="280" y="128" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">沙箱与执行器</text>

          <rect x="352" y="108" width="116" height="32" rx="2" fill="var(--s-node-fill)" stroke="var(--s-rule)" />
          <text x="410" y="128" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">重试与超时</text>
        </g>

        <g className={`diag-layer ${state === 'clean' ? 'diag-visible' : 'diag-hidden'}`}>
          <rect x="24" y="26" width="234" height="128" rx="4" fill="var(--s-accent-soft)" stroke="var(--s-accent)" strokeWidth="1.35" />
          <text x="42" y="48" fill="var(--s-accent)" fontSize="11.5">Harness = State Machine</text>

          <circle cx="72" cy="96" r="21" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.2" />
          <text x="72" y="100" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">State</text>

          <line x1="93" y1="96" x2="120" y2="96" stroke="var(--s-accent)" strokeWidth="1.25" />

          <circle cx="141" cy="96" r="21" fill="var(--s-node-fill)" stroke="var(--s-accent)" strokeWidth="1.3" />
          <text x="141" y="100" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">Step</text>

          <line x1="162" y1="96" x2="189" y2="96" stroke="var(--s-accent)" strokeWidth="1.25" />

          <circle cx="210" cy="96" r="21" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.2" />
          <text x="210" y="100" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">Next</text>

          <path d="M 210 117 C 210 140, 72 140, 72 117" fill="none" stroke="var(--s-accent)" strokeWidth="1.1" strokeDasharray="3 2" />

          <line x1="258" y1="90" x2="310" y2="90" stroke="var(--s-ink)" strokeWidth="1.4" />
          <text x="284" y="80" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">边界</text>

          <rect x="310" y="26" width="226" height="128" rx="4" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.2" />
          <text x="328" y="48" fill="var(--s-ink)" fontSize="11.5">External Runtime</text>

          <rect x="328" y="64" width="90" height="30" rx="2" fill="var(--s-bg)" stroke="var(--s-rule)" />
          <text x="373" y="83" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">持久化</text>

          <rect x="428" y="64" width="90" height="30" rx="2" fill="var(--s-bg)" stroke="var(--s-rule)" />
          <text x="473" y="83" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">调度与恢复</text>

          <rect x="328" y="106" width="90" height="30" rx="2" fill="var(--s-bg)" stroke="var(--s-rule)" />
          <text x="373" y="125" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">环境隔离</text>

          <rect x="428" y="106" width="90" height="30" rx="2" fill="var(--s-bg)" stroke="var(--s-rule)" />
          <text x="473" y="125" textAnchor="middle" fill="var(--s-body)" fontSize="11.5">工具执行</text>
        </g>
      </svg>
    </DiagramFrame>
  );
}

export function SubagentDiagram() {
  const [state, setState] = useState<DiagramState>('tangled');

  const caption =
    state === 'tangled'
      ? '直觉堆砌：为了支持 Subagent 把生命周期做成俄罗斯套娃，任一子任务异常都牵动整棵树的 durable 状态。'
      : '原语归位：每个 Agent 拥有互相独立的生命周期（各自虚线圈），Subagent 仅仅是节点之间的一条关系边与消息约定。';

  return (
    <DiagramFrame index="03" title="Subagent" state={state} onChange={setState} caption={caption}>
      <svg
        viewBox="0 0 560 186"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Subagent 生命周期对比：嵌套耦合 vs 独立节点与关系边"
      >
        <g className={`diag-layer ${state === 'tangled' ? 'diag-visible' : 'diag-hidden'}`}>
          <rect x="70" y="14" width="420" height="156" rx="6" fill="var(--s-tension-soft)" stroke="var(--s-tension)" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="90" y="36" fill="var(--s-tension)" fontSize="11.5">Parent Agent（强绑定全部子生命周期）</text>

          <rect x="108" y="48" width="344" height="106" rx="5" fill="var(--s-node-fill)" stroke="var(--s-tension)" strokeOpacity="0.7" strokeWidth="1.1" />
          <text x="126" y="69" fill="var(--s-body)" fontSize="11.5">Subagent A（级联持久化 / 挂起 / 恢复）</text>

          <rect x="148" y="82" width="264" height="56" rx="4" fill="var(--s-bg)" stroke="var(--s-muted)" strokeWidth="1" />
          <text x="280" y="114" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">Subagent B（任一异常牵连整棵树）</text>
        </g>

        <g className={`diag-layer ${state === 'clean' ? 'diag-visible' : 'diag-hidden'}`}>
          <path d="M 142 84 C 190 48, 224 48, 250 74" fill="none" stroke="var(--s-accent)" strokeWidth="1.35" />
          <path d="M 314 84 C 362 48, 396 48, 422 74" fill="none" stroke="var(--s-accent)" strokeWidth="1.35" />
          <path d="M 424 114 C 340 156, 220 156, 138 114" fill="none" stroke="var(--s-muted)" strokeWidth="1.1" strokeDasharray="3 3" />

          <text x="196" y="45" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">关系（delegate）</text>
          <text x="368" y="45" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">关系（delegate）</text>
          <text x="280" y="156" textAnchor="middle" fill="var(--s-muted)" fontSize="11.5">异步消息 / 事件通知</text>

          <circle cx="110" cy="94" r="34" fill="none" stroke="var(--s-rule)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="110" cy="94" r="24" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.4" />
          <text x="110" y="98" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">Agent A</text>

          <circle cx="282" cy="94" r="34" fill="none" stroke="var(--s-rule)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="282" cy="94" r="24" fill="var(--s-node-fill)" stroke="var(--s-accent)" strokeWidth="1.4" />
          <text x="282" y="98" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">Agent B</text>

          <circle cx="454" cy="94" r="34" fill="none" stroke="var(--s-rule)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="454" cy="94" r="24" fill="var(--s-node-fill)" stroke="var(--s-ink)" strokeWidth="1.4" />
          <text x="454" y="98" textAnchor="middle" fill="var(--s-ink)" fontSize="11.5">Agent C</text>

          <text x="282" y="178" textAnchor="middle" fill="var(--s-accent)" fontSize="11.5">虚线圈 = 各自独立的生命周期；Subagent 只是连接它们的边</text>
        </g>
      </svg>
    </DiagramFrame>
  );
}
