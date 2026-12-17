import type { Portfolio } from "@shared/schema";
import SectionTitle from "./SectionTitle";
import PushPullSimulator from "../simulators/PushPullSimulator";
import AutoscalingSurgeSimulator from "../simulators/AutoscalingSurgeSimulator";

export default function Impact({ portfolio }: { portfolio: Portfolio }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="impact">
      <SectionTitle copy={portfolio.sections.impact} />

      {/* 6 High-Contrast Quantified Impact Bento Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {portfolio.metrics.map((metric) => (
          <article
            data-tilt
              className="panel bento-card fade-in rounded-xl p-6 border border-border bg-card/85 backdrop-blur-xl shadow-lg dark:border-white/10 dark:bg-[#080d1a]/80 hover:border-amber-500/40 hover:shadow-[0_0_25px_rgba(245,158,11,0.2)] group"
            data-testid={`card-impact-${metric.label}`}
            key={metric.label}
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-4xl font-semibold tracking-[-0.02em] tabular-nums text-foreground group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                {metric.value}
              </p>
              <span className="h-2 w-2 rounded-full bg-amber-500/60 dark:bg-amber-400/60 group-hover:bg-amber-500 dark:group-hover:bg-amber-400 transition-colors" />
            </div>
            <h3 className="mt-3 text-lg font-bold text-foreground">{metric.label}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{metric.detail}</p>
          </article>
        ))}
      </div>

      {/* Operational Simulators Workbench */}
      <div className="mt-12 space-y-8">
        <PushPullSimulator />
        <AutoscalingSurgeSimulator />
      </div>

      {/* Narrative SRE Tenets */}
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {portfolio.impactNarrative.map((item) => (
          <div
            data-tilt
            className="rounded-xl border border-border bg-card/70 p-5 text-sm font-medium leading-6 text-muted-foreground backdrop-blur-xl dark:border-white/10 dark:bg-[#070b16]/70 hover:border-border/80 dark:hover:border-white/20 transition-colors shadow-sm"
            key={item}
          >
            {item}
          </div>
        ))}
      </div>
    </section>
  );
}
