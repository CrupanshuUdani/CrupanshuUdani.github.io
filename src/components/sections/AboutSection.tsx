import type { Portfolio } from "@shared/schema";
import SectionTitle from "./SectionTitle";
import { Cpu, Sparkles } from "lucide-react";

export default function AboutSection({ portfolio }: { portfolio: Portfolio }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="about">
      <SectionTitle copy={portfolio.sections.about} />

      <div className="grid gap-6 lg:grid-cols-2">
        {portfolio.about.map((paragraph, index) => {
          const isMeta = index === 0;
          return (
            <div
              key={index}
              className="panel bento-card rounded-2xl border border-border bg-card/85 p-7 backdrop-blur-xl shadow-xl transition-colors transition-shadow duration-300 dark:border-white/10 dark:bg-[#080d1a]/80 hover:border-primary/40 dark:hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.18)] flex flex-col justify-between"
            >
              <div>
                {/* Header Badge */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 dark:border-white/10 dark:bg-black/40 px-3 py-1 text-xs font-mono font-bold">
                    {isMeta ? (
                      <>
                        <Cpu className="h-3.5 w-3.5 text-primary dark:text-cyan-400" />
                        <span className="text-primary dark:text-cyan-300">TIER-0 INFRASTRUCTURE PROVEN</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                        <span className="text-amber-600 dark:text-amber-300">STRATEGY + MLOPS LEAD</span>
                      </>
                    )}
                  </div>
                  <span className="font-mono text-xs text-muted-foreground/60">POD 0{index + 1}</span>
                </div>

                {/* Core Paragraph Text (Preserving data-testid) */}
                <p
                  className="text-base sm:text-lg leading-8 text-muted-foreground"
                  data-testid={`text-about-${index}`}
                >
                  {paragraph}
                </p>
              </div>

              {/* Bottom Telemetry Accent */}
              <div className="mt-6 pt-4 border-t border-border/60 dark:border-white/5 flex items-center justify-between text-xs font-mono text-muted-foreground/80">
                <span>{isMeta ? "Meta Core Data · 10B QPS · UTA MS CS" : "Westcliff MBA · InterviewKickstart · Unit Economics"}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-primary/80 dark:bg-cyan-400/80" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
