import React, { useState } from 'react';
import {
  CATEGORY_STATS,
  EVOLUTION_LOOPS,
  GETTING_STARTED_STEPS,
  ORCHESTRATOR_STAGES,
  PIPELINE_AGENTS,
} from '../data/platformData';

interface PipelineModuleProps {
  onSelectChallenges?: () => void;
}

export const PipelineModule: React.FC<PipelineModuleProps> = ({ onSelectChallenges }) => {
  const [selectedAgentIdx, setSelectedAgentIdx] = useState(0);
  const [selectedStageId, setSelectedStageId] = useState(ORCHESTRATOR_STAGES[0].id);
  const [selectedLoopCmd, setSelectedLoopCmd] = useState(EVOLUTION_LOOPS[0].command);
  const [selectedGuideIdx, setSelectedGuideIdx] = useState(0);

  const activeAgent = PIPELINE_AGENTS[selectedAgentIdx];
  const activeStage =
    ORCHESTRATOR_STAGES.find((s) => s.id === selectedStageId) ?? ORCHESTRATOR_STAGES[0];
  const activeLoop =
    EVOLUTION_LOOPS.find((loop) => loop.command === selectedLoopCmd) ?? EVOLUTION_LOOPS[0];

  const mainStages = ORCHESTRATOR_STAGES.filter((s) => !s.branch);
  const branchStages = ORCHESTRATOR_STAGES.filter((s) => Boolean(s.branch));

  return (
    <div className="space-y-14">
      {/* Model Council: 9 Specialist Agents */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              01. The Model Council · Nuclear Core v2.0
            </span>
            <h2 className="font-headline text-3xl font-bold tracking-tight mt-1 text-balance">
              Nine specialist roles. One evidence-gated pipeline.
            </h2>
            <p className="mt-2 font-serif text-base text-ink-muted max-w-3xl leading-relaxed">
              Creative by design, proven before play. Specialist models design, narrate, lint, validate, exploit, repair, and calibrate through SAGE—so promotion is bound to an immutable revision rather than a reviewer&apos;s guess.
            </p>
          </div>
          <span className="font-mono text-xs text-ink-muted shrink-0">
            Select any agent to inspect output
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PIPELINE_AGENTS.map((agent, idx) => {
            const isActive = idx === selectedAgentIdx;
            return (
              <button
                key={agent.code}
                type="button"
                onClick={() => setSelectedAgentIdx(idx)}
                aria-pressed={isActive}
                className={`text-left p-5 border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-paper-alt border-ink ring-1 ring-ink'
                    : 'bg-paper border-ink hover:bg-paper-alt/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                  <span className={isActive ? 'text-vermilion font-semibold' : 'text-ink-muted'}>
                    {agent.code}
                  </span>
                  <span className="text-ink-muted">{agent.stage}</span>
                </div>
                <h3 className="font-headline text-lg font-bold text-ink mt-1.5">
                  {agent.name}
                </h3>
                <p className="mt-1.5 font-serif text-sm text-ink-muted leading-relaxed">
                  {agent.description}
                </p>
              </button>
            );
          })}
        </div>

        <article className="bg-paper-alt border border-ink p-6">
          <header className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-rule">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                LEDGER · AGENT STAGE VERIFICATION
              </span>
              <h3 className="font-headline text-lg font-bold text-ink">
                {activeAgent.code} — {activeAgent.name} ({activeAgent.stage})
              </h3>
            </div>
            <span className="px-2.5 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[11px] font-semibold uppercase">
              GATE ACTIVE
            </span>
          </header>
          <p className="font-mono text-xs text-ink">{activeAgent.sampleOutput}</p>
        </article>
      </section>

      {/* Orchestrator.py 6-Stage + 2-Branch State Machine */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              02. orchestrator.py · Validation State Machine
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Six linear stages with bounded Repair and Discard branches.
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            Click any stage or branch to inspect trace
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {mainStages.map((stage) => {
            const active = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStageId(stage.id)}
                aria-pressed={active}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper border-ink hover:bg-paper-alt'
                }`}
              >
                <div className={`font-mono text-[10px] uppercase ${active ? 'text-paper/80' : 'text-vermilion font-semibold'}`}>
                  STAGE {stage.step}
                </div>
                <div className="font-headline text-base font-bold mt-1">{stage.label}</div>
                <div className={`font-mono text-[11px] mt-1 ${active ? 'text-paper/80' : 'text-ink-muted'}`}>
                  {stage.artifact}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branchStages.map((branch) => {
            const active = branch.id === activeStage.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => setSelectedStageId(branch.id)}
                aria-pressed={active}
                className={`text-left p-4 border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                  active
                    ? 'bg-vermilion text-paper border-vermilion'
                    : 'bg-paper-alt border-ink hover:bg-paper'
                }`}
              >
                <div>
                  <span className={`font-mono text-[10px] uppercase tracking-wider font-semibold ${active ? 'text-paper/90' : 'text-vermilion'}`}>
                    {branch.label}
                  </span>
                  <div className="font-serif text-sm mt-1">
                    {branch.summary}
                  </div>
                </div>
                <span className="font-mono text-[11px] uppercase shrink-0">
                  {branch.artifact}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Orchestrator Trace & 30-Day Skill Vector Delta Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <article className="lg:col-span-7 bg-paper-alt border border-ink p-6 flex flex-col justify-between">
            <div>
              <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
                <span className="font-mono text-xs font-semibold text-ink">
                  {activeStage.artifact} · Stage {activeStage.step} ({activeStage.label})
                </span>
                <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[10px] font-semibold uppercase">
                  IMMUTABLE REVISION
                </span>
              </header>
              <p className="font-serif text-sm text-ink-muted mb-4 leading-relaxed">
                {activeStage.summary}
              </p>
              <div className="font-mono text-xs space-y-2 text-ink leading-relaxed">
                {activeStage.logs.map((entry, idx) => (
                  <p key={idx}>
                    <span className="text-ink-muted">[{entry.timestamp}]</span>{' '}
                    {entry.command}{' '}
                    {entry.highlight && (
                      <span className="text-vermilion font-medium">{entry.highlight}</span>
                    )}
                  </p>
                ))}
              </div>
            </div>
            <footer className="mt-5 pt-3 border-t border-rule font-mono text-[11px] text-ink-muted flex justify-between">
              <span>Lineage bound via Ed25519 in SAGE</span>
              <span>One command revokes descendants</span>
            </footer>
          </article>

          <aside className="lg:col-span-5 bg-paper border border-ink p-6 flex flex-col justify-between">
            <div>
              <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
                <span className="font-mono text-xs font-semibold text-ink">
                  skill-vector · last 30 days
                </span>
                <span className="font-mono text-[10px] uppercase text-ink-muted">
                  LOOP 04 · LEARN
                </span>
              </header>
              <dl className="space-y-2 font-mono text-xs tabular-nums">
                {CATEGORY_STATS.slice(0, 7).map((cat) => (
                  <div
                    key={cat.name}
                    className="flex items-center justify-between border-b border-rule pb-1.5"
                  >
                    <dt className="text-ink">{cat.name}</dt>
                    <dd className="flex items-center gap-3">
                      <span className="font-semibold text-ink">{cat.baseElo}</span>
                      <span
                        className={
                          cat.delta30d >= 0 ? 'text-sage font-medium' : 'text-vermilion'
                        }
                      >
                        {cat.delta30d >= 0 ? `+${cat.delta30d}` : cat.delta30d}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-4 font-mono text-[11px] text-ink-muted">
              Matchmaker queues the next box inside your active growth zone.
            </div>
          </aside>
        </div>
      </section>

      {/* Five Overnight Evolution Loops */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-rule items-stretch">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              03. Five Loops at 00:01 UTC · Execution Order B → A → C → D → E
            </span>
            <h2 className="font-headline text-2xl font-bold tracking-tight mt-1 text-balance">
              How the catalogue prevents calibration drift and stale prompts.
            </h2>
            <p className="mt-2 font-serif text-base text-ink-muted leading-relaxed">
              Loops execute strictly in order B → A → C → D → E so recalibration opens gaps that Loop D fills immediately, while Loop E only retires settled work.
            </p>
          </div>

          <div className="divide-y divide-rule border border-ink bg-paper">
            {EVOLUTION_LOOPS.map((loop) => {
              const selected = loop.command === selectedLoopCmd;
              return (
                <button
                  key={loop.command}
                  type="button"
                  onClick={() => setSelectedLoopCmd(loop.command)}
                  className={`w-full text-left p-4 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                    selected ? 'bg-paper-alt' : 'hover:bg-paper-alt/50'
                  }`}
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-vermilion">
                      {loop.order} · {loop.command}{' '}
                      <span className="text-ink-muted font-normal">({loop.trigger})</span>
                    </div>
                    <p className="font-serif text-sm text-ink mt-1">{loop.description}</p>
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted whitespace-nowrap shrink-0 tabular-nums">
                    {loop.lastRunMetric}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-5 bg-paper-alt border border-ink p-6 flex flex-col justify-between">
          <div>
            <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule">
              <span className="font-mono text-xs font-semibold text-ink">
                REACTOR.EVOLUTION · 00:01 UTC
              </span>
              <span className="px-2 py-0.5 bg-sage-soft text-sage border border-sage font-mono text-[10px] font-semibold uppercase">
                0 ROLLBACKS
              </span>
            </header>

            <div className="font-mono text-xs space-y-2 text-ink leading-relaxed tabular-nums">
              <p>
                <span className="text-sage">▶</span> 00:01:00 evolution.start · seed 8c2f
              </p>
              <p>
                <span className="text-sage">✓</span> 00:02:17 recalibrate{' '}
                <span className="text-ink-muted">ELO drift -0.4</span>
              </p>
              <p>
                <span className="text-vermilion">▶</span> 00:11:08 evo.mutate{' '}
                <span className="text-ink-muted">12 variants queued</span>
              </p>
              <p>
                <span className="text-vermilion">!</span> 00:19:40 prompt.evolve{' '}
                <span className="text-ink-muted">web/ssti.v3 deprecated</span>
              </p>
              <p>
                <span className="text-sage">✓</span> 00:28:09 gap.fill{' '}
                <span className="text-ink-muted">3 drafts promoted</span>
              </p>
              <p>
                <span className="text-sage">✓</span> 00:31:18 validator.run{' '}
                <span className="text-ink-muted">11/12 passed → publish</span>
              </p>
              <p>
                <span className="text-sage">✓</span> 00:34:11 retire{' '}
                <span className="text-ink-muted">2 demoted · 2 archived</span>
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-rule font-mono text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-ink-muted">Selected Worker Loop</span>
                <span className="font-semibold text-ink">{activeLoop.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Trigger Condition</span>
                <span className="text-ink">{activeLoop.trigger}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Validated &amp; Deployed</span>
                <span className="text-sage font-medium">11 of 12 deployed</span>
              </div>
            </div>
          </div>

          <footer className="mt-6 pt-3 border-t border-rule font-mono text-[11px] text-ink-muted flex justify-between">
            <span>SAGE BFT CONSENSUS</span>
            <span>NEXT RUN · 23h 26m</span>
          </footer>
        </aside>
      </section>

      {/* SAGE Open-Source Substrate & Incident.Ingest Roadmap */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-rule">
        <article className="lg:col-span-6 bg-paper border border-ink p-6 space-y-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              04. Open-Source Memory Layer · SAGE
            </span>
            <h3 className="font-headline text-2xl font-bold text-ink mt-1">
              Built on BFT consensus and Ed25519 lineage.
            </h3>
            <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
              SAGE is the orchestration substrate carrying critique and lessons across specialist roles: Repair reads what Validator learned, Calibrator reads Exploit timing, and topic-scoped routing stops cross-contamination.
            </p>
          </div>
          <ul className="space-y-2 border-t border-rule pt-4 font-mono text-xs text-ink">
            <li>· BFT consensus gates every committed challenge memory</li>
            <li>· Ed25519-signed commits for deterministic revision lineage</li>
            <li>· Domain-scoped routing with permissive open-source licence</li>
          </ul>
        </article>

        <article className="lg:col-span-6 bg-paper-alt border border-ink p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-xs text-ink-muted uppercase tracking-wider">
                05. Roadmap · incident.ingest
              </span>
              <h3 className="font-headline text-2xl font-bold text-ink mt-1">
                Paste a breach report, build a scenario.
              </h3>
            </div>
            <span className="px-2 py-0.5 bg-paper border border-ink font-mono text-[10px] uppercase tracking-wider shrink-0">
              IN DEVELOPMENT
            </span>
          </div>
          <p className="font-serif text-sm text-ink-muted leading-relaxed">
            Upcoming extension ingesting public URLs (rekt.news, CISA advisories, vendor PIRs, DFIR reports) into deterministic per-player Purple stages in days rather than weeks.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 font-mono text-[11px]">
            {[
              '01 Initial Access',
              '02 Lateral Movement',
              '03 Exfiltration',
              '04 Impact',
            ].map((st) => (
              <div key={st} className="bg-paper border border-ink px-3 py-2 text-ink font-medium">
                {st}
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* 06. Getting Started — 6 Steps to First Flag */}
      <section id="getting-started" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              06. Getting Started · Zero to First Flag in 20 Minutes
            </span>
            <h2 className="font-headline text-3xl font-bold tracking-tight mt-1 text-balance">
              From zero to first flag in about 20 minutes.
            </h2>
            <p className="mt-2 font-serif text-base text-ink-muted max-w-3xl leading-relaxed">
              No local homelab or VM setup required. Sign up, choose Red, Blue, Purple, or OT, boot an isolated sandbox, and calibrate your 16-axis ELO rating.
            </p>
          </div>
          {onSelectChallenges && (
            <button
              type="button"
              onClick={onSelectChallenges}
              className="bg-ink text-paper border border-ink px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider hover:bg-vermilion hover:border-vermilion transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Challenges →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GETTING_STARTED_STEPS.map((item, idx) => {
            const active = idx === selectedGuideIdx;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setSelectedGuideIdx(idx)}
                aria-pressed={active}
                className={`text-left p-5 border flex flex-col justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-paper-alt border-ink ring-1 ring-ink'
                    : 'bg-paper border-ink hover:bg-paper-alt/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-rule font-mono text-[11px] uppercase tracking-wider">
                    <span className={active ? 'text-vermilion font-semibold' : 'text-ink-muted'}>
                      STEP {item.step}
                    </span>
                    <span className="text-ink-muted tabular-nums">~3–5 MIN</span>
                  </div>
                  <h3 className="font-headline text-lg font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 font-serif text-sm text-ink-muted leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <ul className="mt-4 pt-3 border-t border-rule space-y-1.5 font-mono text-[11px] text-ink">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>· {bullet}</li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
