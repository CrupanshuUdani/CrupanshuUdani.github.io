import { GraduationCap } from "lucide-react";
import type { Portfolio } from "@shared/schema";
import SectionTitle from "./SectionTitle";

export default function EducationSection({ portfolio }: { portfolio: Portfolio }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="education">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <SectionTitle copy={portfolio.sections.education} />
        <div className="grid gap-5">
          {portfolio.education.map((education) => (
            <article
              key={education.institution}
              data-tilt
              className="panel bento-card rounded-2xl border border-border bg-card/85 p-6 backdrop-blur-xl shadow-lg dark:border-white/10 dark:bg-[#080d1a]/80 hover:border-primary/40 dark:hover:border-cyan-500/40 hover:shadow-[0_0_25px_rgba(6,182,212,0.15)]"
            >
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 dark:border-cyan-500/30 dark:bg-cyan-950/40 text-primary dark:text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-sans text-xl font-semibold tracking-[-0.014em] text-foreground">{education.institution}</h3>
                    <span className="text-xs font-mono font-bold text-primary dark:text-cyan-300/80">{education.period}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground/90">{education.degree}</p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{education.detail}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
