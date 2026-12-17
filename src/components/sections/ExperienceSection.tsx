import { CheckCircle2 } from "lucide-react";
import type { Experience, SectionCopy } from "@shared/schema";
import SectionTitle from "./SectionTitle";

function ExperienceCard({ item, index }: { item: Experience; index: number }) {
  const isMeta = item.company.includes("Meta");

  return (
    <article
      className={`panel bento-card relative grid gap-6 rounded-2xl border p-7 backdrop-blur-xl shadow-xl transition-colors transition-shadow duration-300 md:grid-cols-[0.28fr_0.72fr] ${
        isMeta
          ? "border-primary/40 bg-card/90 dark:border-cyan-500/30 dark:bg-[#080d1a]/85 hover:border-primary/60 dark:hover:border-cyan-500/60 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]"
          : "border-border bg-card/80 dark:border-white/10 dark:bg-[#080d1a]/75 hover:border-border/80 dark:hover:border-white/25 hover:shadow-md"
      }`}
      data-testid={`card-experience-${index}`}
    >
      {/* Left Column: Metadata & Role */}
      <div className="flex flex-col justify-between border-b border-border/60 pb-4 md:border-b-0 md:border-r md:border-border/60 dark:border-white/5 dark:md:border-white/10 md:pb-0 md:pr-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 dark:border-white/10 dark:bg-black/40 px-2.5 py-0.5 text-[11px] font-mono font-bold text-muted-foreground mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary dark:bg-cyan-400" />
            <span>{item.period}</span>
          </div>

          <h3 className="font-sans text-2xl font-semibold tracking-[-0.014em] text-foreground">{item.role}</h3>
          <p className="mt-1 text-sm font-semibold text-primary dark:text-cyan-300">{item.company}</p>
          <p className="mt-1 text-xs text-muted-foreground">{item.location}</p>
        </div>

        {isMeta && (
          <div className="mt-4 hidden md:block">
            <span className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/10 dark:border-cyan-500/30 dark:bg-cyan-950/40 px-2 py-0.5 text-[10px] font-mono text-primary dark:text-cyan-300">
              CORE DATA // TIER-0
            </span>
          </div>
        )}
      </div>

      {/* Right Column: Narrative & Highlights */}
      <div>
        <p className="text-base leading-7 text-muted-foreground">{item.summary}</p>

        <ul className="mt-5 grid gap-3">
          {item.highlights.map((highlight) => (
            <li className="flex gap-3 text-sm leading-6 text-foreground/90" key={highlight}>
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary dark:text-cyan-400" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2 pt-4 border-t border-border/60 dark:border-white/5">
          {item.technologies.map((tech) => (
            <span
              className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-mono font-medium text-foreground dark:border-white/10 dark:bg-white/5 dark:text-cyan-200/90 hover:border-primary/40 dark:hover:border-cyan-500/40 transition-colors"
              key={tech}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function ExperienceSection({ experience, copy }: { experience: Experience[]; copy: SectionCopy }) {
  return (
    <section className="py-20" id="experience">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle copy={copy} />
        <div className="grid gap-6">
          {experience.map((item, index) => (
            <ExperienceCard index={index} item={item} key={`${item.company}-${item.role}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
