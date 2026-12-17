import { ArrowUpRight, Star } from "lucide-react";
import { useMemo } from "react";
import type { Project, SectionCopy } from "@shared/schema";
import SectionTitle from "./SectionTitle";
import { getGoatCounterClickEvent } from "../../lib/tracking";

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article
      {...(project.featured ? {} : { "data-tilt": "" })}
      className={`panel bento-card rounded-2xl border p-7 backdrop-blur-xl transition-colors transition-shadow duration-300 flex flex-col justify-between ${
        project.featured
          ? "border-primary/50 bg-card/90 shadow-md dark:border-cyan-500/40 dark:bg-[#080d1a]/85 dark:shadow-[0_0_25px_rgba(6,182,212,0.18)] hover:border-primary dark:hover:border-cyan-400 md:col-span-2"
          : "border-border bg-card/80 shadow-sm dark:border-white/10 dark:bg-[#080d1a]/75 hover:border-border/80 dark:hover:border-white/25 hover:shadow-md"
      }`}
      data-testid={`card-project-${index}`}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 dark:border-white/10 dark:bg-black/40 px-3 py-1 text-xs font-mono font-bold text-muted-foreground">
              {project.featured ? (
                <>
                  <Star className="h-3 w-3 text-primary dark:text-cyan-400 fill-primary dark:fill-cyan-400" />
                  <span className="text-primary dark:text-cyan-300">FEATURED RESEARCH // MLOPS</span>
                </>
              ) : (
                <span>{project.period || "ENGINEERING PROJECT"}</span>
              )}
            </div>

            <h3 className="font-sans mt-3 text-2xl font-semibold tracking-[-0.014em] text-foreground">
              {project.name}
            </h3>
            <p className="mt-1 text-sm font-medium text-primary dark:text-cyan-300">{project.tagline}</p>
          </div>

          {project.links[0] ? (
            <a
              aria-label={`Open ${project.name}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-secondary text-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-primary dark:border-white/15 dark:bg-white/5 dark:hover:border-cyan-500/50 dark:hover:bg-cyan-500/20 dark:hover:text-cyan-300 dark:hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all"
              data-goatcounter-click={getGoatCounterClickEvent(project.links[0].href)}
              data-testid={`link-project-${index}`}
              href={project.links[0].href}
              rel="noopener noreferrer"
              target="_blank"
            >
              <ArrowUpRight className="h-5 w-5" />
            </a>
          ) : null}
        </div>

        <p className="mt-5 text-sm sm:text-base leading-7 text-muted-foreground">{project.description}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 pt-4 border-t border-border/60 dark:border-white/5">
        {project.stack.map((tech) => (
          <span
            className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-mono font-medium text-foreground dark:border-white/10 dark:bg-white/5 dark:text-cyan-200/90 hover:border-primary/40 dark:hover:border-cyan-500/30 transition-colors"
            key={tech}
          >
            {tech}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function ProjectsSection({ projects, copy }: { projects: Project[]; copy: SectionCopy }) {
  const sortedProjects = useMemo(() => [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)), [projects]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="projects">
      <SectionTitle copy={copy} />
      <div className="grid gap-6 md:grid-cols-2">
        {sortedProjects.map((project, index) => (
          <ProjectCard index={index} key={project.name} project={project} />
        ))}
      </div>
    </section>
  );
}
