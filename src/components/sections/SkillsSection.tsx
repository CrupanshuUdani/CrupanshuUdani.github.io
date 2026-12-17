import { Award } from "lucide-react";
import type { Certification, Portfolio, SkillGroup } from "@shared/schema";
import SectionTitle from "./SectionTitle";

export default function SkillsSection({
  groups,
  certifications,
  sections,
}: {
  groups: SkillGroup[];
  certifications: Certification[];
  sections: Pick<Portfolio["sections"], "skills" | "certifications">;
}) {
  return (
    <section className="py-20" id="skills">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8">
        {/* Left Column: SRE & MLOps Tooling Matrix */}
        <div>
          <SectionTitle copy={sections.skills} />
          <div className="grid gap-5">
            {groups.map((group) => (
              <article
                key={group.title}
                data-tilt
                className="panel bento-card rounded-2xl border border-border bg-card/85 p-6 backdrop-blur-xl shadow-lg dark:border-white/10 dark:bg-[#080d1a]/80 hover:border-primary/40 dark:hover:border-cyan-500/40 hover:shadow-[0_0_25px_rgba(6,182,212,0.15)]"
                data-testid={`card-skill-${group.title}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-sans text-xl font-semibold tracking-[-0.014em] text-foreground">{group.title}</h3>
                  <span className="text-xs font-mono text-primary dark:text-cyan-400 font-bold">ACTIVE CAPABILITY</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-mono font-medium text-foreground dark:border-white/10 dark:bg-white/5 hover:border-primary/40 hover:text-primary dark:hover:border-cyan-500/40 dark:hover:text-cyan-300 transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Right Column: Continuous Learning Map / Certifications */}
        <div>
          <div className="mb-10">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-primary dark:text-cyan-400">
              {sections.certifications.kicker}
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium tracking-[-0.022em] leading-[1.12] text-foreground">
              {sections.certifications.title}
            </h2>
          </div>

          <div className="grid gap-5">
            {certifications.map((cert) => (
              <article
                key={cert.name}
                data-tilt
                className="panel bento-card rounded-2xl border border-border bg-card/85 p-6 backdrop-blur-xl shadow-lg dark:border-white/10 dark:bg-[#080d1a]/80 hover:border-emerald-500/40 hover:shadow-[0_0_25px_rgba(16,185,129,0.15)]"
                data-testid={`card-cert-${cert.name}`}
              >
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    <Award className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-sans text-lg font-semibold tracking-[-0.01em] text-foreground">{cert.name}</h3>
                      <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">VERIFIED</span>
                    </div>
                    <p className="text-sm font-mono text-muted-foreground mt-0.5">
                      {cert.issuer} · {cert.issued}
                    </p>
                    <p className="mt-3 text-xs font-mono font-medium uppercase tracking-[0.12em] text-muted-foreground/90">
                      {cert.skills.join(" / ")}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
