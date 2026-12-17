import type { Portfolio } from "@shared/schema";
import ExternalLinkButton from "./ExternalLinkButton";
import PortraitHub from "./PortraitHub";
import BentoHud from "./BentoHud";

export default function Hero({ portfolio }: { portfolio: Portfolio }) {
  const { profile, metrics, heroPanel } = portfolio;
  const primaryLinks = profile.links;

  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-12 lg:pb-24" id="hero">
      <div className="absolute inset-0 control-grid opacity-50 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,0.15),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(245,158,11,0.12),transparent_35%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Two-Column Grid: Left Narrative + Right Portrait Hub */}
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          {/* Left Column: Platform Controller Identity */}
          <div className="flex flex-col justify-center">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-border dark:border-cyan-500/30 bg-card/80 dark:bg-[#080d1a]/80 px-4 py-2 text-xs sm:text-sm font-bold text-foreground dark:text-cyan-200 shadow-sm backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-primary dark:bg-cyan-400 animate-pulse" />
              {profile.availability}
            </div>

            <h1
              className="font-display max-w-4xl text-balance text-4xl font-medium tracking-[-0.022em] leading-[1.08] text-foreground sm:text-5xl lg:text-6xl"
              data-testid="text-hero-headline"
            >
              {profile.headline}
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-7 sm:leading-8 text-muted-foreground" data-testid="text-hero-summary">
              {profile.summary}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {primaryLinks.map((link, index) => (
                <ExternalLinkButton key={link.href} link={link} primary={index === 0} />
              ))}
            </div>
          </div>

          {/* Right Column: Root Platform Node Portrait Hub */}
          <div className="relative flex flex-col items-center justify-center">
            <div className="relative w-full max-w-md rounded-2xl border border-border dark:border-white/10 bg-card/85 dark:bg-[#070b16]/70 p-6 backdrop-blur-2xl shadow-2xl">
              <div className="flex items-center justify-between text-xs font-mono text-muted-foreground/80 mb-2 border-b border-border/60 dark:border-white/5 pb-2">
                <span className="tracking-wider">SYS.NODE // ROOT CONTROLLER</span>
                <span className="text-[10px] text-primary dark:text-cyan-400 font-bold">NODE 01</span>
              </div>

              <PortraitHub name={profile.name} role={profile.title} portrait={profile.portrait} />

              <div className="mt-4 rounded-xl border border-border/60 dark:border-white/5 bg-secondary/50 dark:bg-black/40 p-3 text-xs text-muted-foreground text-center">
                <span className="font-mono text-amber-500 dark:text-amber-400 font-bold uppercase tracking-wider">{heroPanel.directionLabel}</span>
                <p className="mt-1 text-[11px] leading-relaxed">{profile.rolesOfInterest}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Full-Width Bento Metric HUD (6 Metrics) */}
        <div className="mt-12 lg:mt-16">
          <BentoHud metrics={metrics} />
        </div>
      </div>
    </section>
  );
}
