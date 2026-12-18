import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, Check, RotateCcw } from 'lucide-react';
import {
  ENTERPRISE_PRODUCTS,
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  PORTAL_MODES,
} from '../data/platformData';
import type { PortalModeId } from '../types/events';
import { filterFaqItems } from '../utils/eventLogic';

interface EnterpriseModuleProps {
  onOpenHostModal: () => void;
  onSelectChallenges: () => void;
}

const API_ENDPOINTS = [
  {
    method: 'POST',
    path: '/evaluate',
    summary: 'Submit autonomous agent runtime or model endpoint against fresh sandboxed boxes.',
  },
  {
    method: 'GET',
    path: '/challenges',
    summary: 'Fetch curated non-memorisable evaluation suites with provenance hashes.',
  },
  {
    method: 'GET',
    path: '/results/{eval_id}',
    summary: 'Retrieve tool-call traces, retry patterns, par-time delta, and Human-vs-AI confidence.',
  },
  {
    method: 'GET',
    path: '/analytics',
    summary: 'Export cohort or baseline model solve distributions across the 16-axis skill matrix.',
  },
];

export const EnterpriseModule: React.FC<EnterpriseModuleProps> = ({
  onOpenHostModal,
  onSelectChallenges,
}) => {
  const [selectedMode, setSelectedMode] = useState<PortalModeId>('event');
  const [activeFramework, setActiveFramework] = useState<'SAGE' | 'LangChain' | 'Inspect AI' | 'HTTP'>('SAGE');
  const [inquiryNotice, setInquiryNotice] = useState<string | null>(null);
  const [faqCategory, setFaqCategory] = useState<string>('ALL');
  const [faqQuery, setFaqQuery] = useState<string>('');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([FAQ_ITEMS[0].id]);

  const activePortal =
    PORTAL_MODES.find((m) => m.id === selectedMode) ?? PORTAL_MODES[0];

  const filteredFaq = useMemo(
    () => filterFaqItems(FAQ_ITEMS, faqCategory, faqQuery),
    [faqCategory, faqQuery]
  );

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTierAction = (productCode: string, tierName: string) => {
    if (productCode === 'PRODUCT 02') {
      onOpenHostModal();
      return;
    }
    setInquiryNotice(
      `Staged scoping brief for ${productCode} · ${tierName}. Downloadable SOW summary ready for procurement or technical pilot.`
    );
  };

  return (
    <div className="space-y-14">
      {/* Intro & Mode-Aware Portal Switcher */}
      <section className="space-y-6 pb-12 border-b border-rule">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <span className="font-mono text-xs uppercase tracking-widest text-vermilion font-semibold">
              01. Portal Modes · Enterprise &amp; Public Sector
            </span>
            <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight mt-1 text-balance">
              One platform surface. Three mode-aware client portals.
            </h1>
            <p className="mt-2 font-serif text-base text-ink-muted max-w-3xl leading-relaxed">
              The portal adapts roles, navigation taxonomy, deliverables, and audit exports across Event Clients, Corporate SOC Programmes, and Academia / Ministry deployments—without a contact-sales wall on self-serve tiers.
            </p>
          </div>
          <div className="lg:col-span-4 bg-paper-alt border border-ink p-5 font-mono text-xs">
            <div className="text-[10px] uppercase tracking-wider text-ink-muted">
              Free Community Tier
            </div>
            <div className="font-headline text-xl font-bold text-ink mt-1">
              $0 Forever · Individual Practitioners
            </div>
            <p className="font-serif text-xs text-ink-muted mt-1">
              221 live challenges, 16-axis ELO, Daily Missions &amp; free 5-analyst Squads.
            </p>
            <button
              type="button"
              onClick={onSelectChallenges}
              className="mt-3 text-vermilion hover:underline uppercase tracking-wider cursor-pointer"
            >
              Browse Free Arsenal →
            </button>
          </div>
        </div>

        {/* Interactive Portal Mode Selector */}
        <div className="border border-ink bg-paper">
          <div
            role="tablist"
            aria-label="Client portal modes"
            className="grid grid-cols-1 sm:grid-cols-3 border-b border-ink divide-y sm:divide-y-0 sm:divide-x divide-ink"
          >
            {PORTAL_MODES.map((mode) => {
              const selected = mode.id === selectedMode;
              return (
                <button
                  key={mode.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setSelectedMode(mode.id)}
                  className={`p-4 text-left transition-colors cursor-pointer ${
                    selected ? 'bg-ink text-paper' : 'bg-paper-alt text-ink hover:bg-paper'
                  }`}
                >
                  <div
                    className={`font-mono text-[10px] uppercase tracking-wider ${
                      selected ? 'text-paper/75' : 'text-vermilion font-semibold'
                    }`}
                  >
                    {mode.productName}
                  </div>
                  <div className="font-headline text-lg font-bold mt-0.5">{mode.name}</div>
                </button>
              );
            })}
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Target Audience
                </div>
                <p className="font-serif text-base text-ink mt-1">{activePortal.audience}</p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-2">
                  Assigned Portal Roles
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  {activePortal.roles.map((role) => (
                    <div
                      key={role}
                      className="bg-paper-alt border border-rule px-3 py-2 text-ink font-medium"
                    >
                      {role}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4 border-t lg:border-t-0 lg:border-l border-rule pt-4 lg:pt-0 lg:pl-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-2">
                  Mode-Specific Navigation &amp; Deliverables
                </div>
                <p className="font-mono text-xs text-ink font-medium mb-3">
                  {activePortal.primaryNouns.join(' · ')}
                </p>
                <ul className="space-y-2 font-serif text-sm text-ink-muted">
                  {activePortal.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="font-mono text-vermilion font-bold">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-rule font-mono text-xs text-sage">
                Reporting Scope: {activePortal.reportFocus}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing Across 4 Products */}
      <section className="space-y-10 pb-12 border-b border-rule">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              02. Products &amp; Transparent Pricing
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Start free. Scale to a squad. Deploy sovereign nationwide.
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            Also available: OT Readiness Critical Infrastructure add-on
          </span>
        </div>

        {inquiryNotice && (
          <div
            role="status"
            className="bg-sage-soft border border-sage px-5 py-3.5 flex items-center justify-between gap-4 font-mono text-xs text-sage"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <Check className="w-4 h-4 shrink-0" />
              {inquiryNotice}
            </span>
            <button
              type="button"
              onClick={() => setInquiryNotice(null)}
              className="underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="space-y-10">
          {ENTERPRISE_PRODUCTS.map((product) => (
            <div key={product.code} className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 border-b border-ink pb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-vermilion font-semibold">
                    {product.code}
                  </span>
                  <h3 className="font-headline text-xl font-bold text-ink">
                    {product.title} — <span className="font-serif font-normal text-ink-muted">{product.subtitle}</span>
                  </h3>
                </div>
                <p className="font-serif text-xs text-ink-muted max-w-lg">
                  {product.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {product.tiers.map((tier) => (
                  <article
                    key={tier.name}
                    className={`border border-ink p-6 flex flex-col justify-between ${
                      tier.badge ? 'bg-paper-alt' : 'bg-paper'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                        <span className="font-semibold text-ink">{tier.name}</span>
                        {tier.badge && (
                          <span className="px-2 py-0.5 bg-vermilion text-paper text-[10px] font-semibold">
                            {tier.badge}
                          </span>
                        )}
                      </div>
                      <div className="mt-3 font-headline text-3xl font-bold tabular-nums text-ink">
                        {tier.price}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-ink-muted">
                        {tier.cadence}
                      </div>

                      <ul className="mt-5 pt-4 border-t border-rule space-y-2 font-serif text-sm text-ink-muted">
                        {tier.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="font-mono text-sage font-semibold">✓</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTierAction(product.code, tier.name)}
                      className={`mt-6 w-full px-4 py-2.5 border font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                        tier.badge
                          ? 'bg-ink text-paper border-ink hover:bg-vermilion hover:border-vermilion'
                          : 'bg-paper text-ink border-ink hover:bg-ink hover:text-paper'
                      }`}
                    >
                      {tier.ctaLabel}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Agent Evaluation REST API Spec */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-rule items-stretch">
        <div className="lg:col-span-6 space-y-4">
          <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
            03. AI Agent Evaluation · REST Surface
          </span>
          <h2 className="font-headline text-2xl font-bold">
            Measure agents on fresh scenarios, never memorised benchmarks.
          </h2>
          <p className="font-serif text-sm text-ink-muted leading-relaxed">
            Inspect every tool invocation, retry interval, hint reliance, and AI-vs-Human classifier confidence. Compatible out of the box with leading evaluation harnesses.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {(['SAGE', 'LangChain', 'Inspect AI', 'HTTP'] as const).map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setActiveFramework(fw)}
                className={`px-3 py-1.5 border font-mono text-xs uppercase tracking-wider cursor-pointer ${
                  activeFramework === fw
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-paper text-ink border-ink hover:bg-paper-alt'
                }`}
              >
                {fw}
              </button>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-6 bg-paper-alt border border-ink p-6 flex flex-col justify-between">
          <div>
            <header className="flex items-center justify-between pb-3 mb-4 border-b border-rule font-mono text-xs">
              <span className="font-semibold text-ink">
                EVAL API · Connector: {activeFramework}
              </span>
              <span className="text-sage font-semibold">DEVELOPER 1K CALLS FREE</span>
            </header>
            <div className="space-y-3 font-mono text-xs">
              {API_ENDPOINTS.map((ep) => (
                <div key={ep.path} className="border-b border-rule pb-2.5 last:border-b-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="text-vermilion font-semibold">{ep.method}</span>
                    <span className="text-ink font-semibold">{ep.path}</span>
                  </div>
                  <p className="font-serif text-xs text-ink-muted mt-0.5">{ep.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Full Searchable 11-Category FAQ */}
      <section id="faq-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-vermilion uppercase tracking-wider font-semibold">
              04. Knowledge Base · 11 Categories
            </span>
            <h2 className="font-headline text-2xl font-bold mt-1">
              Frequently Asked Questions
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            Showing {filteredFaq.length} of {FAQ_ITEMS.length} entries
          </span>
        </div>

        <div className="bg-paper border border-ink p-4 space-y-4">
          <div className="relative flex items-center max-w-md">
            <label htmlFor="faq-search" className="sr-only">
              Search FAQ
            </label>
            <Search className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none" />
            <input
              id="faq-search"
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search ELO, MITRE, split-infra, SAML, sandboxes..."
              className="w-full bg-paper-alt border border-ink pl-10 pr-3.5 py-2 font-mono text-xs text-ink focus:outline-none focus:bg-paper focus:border-vermilion"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FAQ_CATEGORIES.map((cat) => {
              const selected = faqCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFaqCategory(cat)}
                  className={`px-2.5 py-1.5 border font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper-alt text-ink border-rule hover:border-ink'
                  }`}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredFaq.length === 0 ? (
          <div className="bg-paper-alt border border-ink p-8 text-center space-y-3">
            <p className="font-headline text-lg font-bold text-ink">
              No FAQ entries match your query.
            </p>
            <button
              type="button"
              onClick={() => {
                setFaqCategory('ALL');
                setFaqQuery('');
              }}
              className="inline-flex items-center gap-2 bg-ink text-paper border border-ink px-4 py-2 font-mono text-xs uppercase tracking-wider cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset FAQ Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-ink border border-ink bg-paper">
            {filteredFaq.map((item) => {
              const isOpen = openFaqIds.includes(item.id);
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(item.id)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-paper-alt/60 transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-vermilion font-semibold">
                        {item.category}
                      </span>
                      <div className="font-headline text-base font-bold text-ink mt-0.5">
                        {item.question}
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-ink shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-ink shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 font-serif text-sm text-ink-muted leading-relaxed border-t border-rule bg-paper-alt/40">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
