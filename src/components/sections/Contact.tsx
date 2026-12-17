import { ArrowUpRight, Mail, Terminal } from "lucide-react";
import type { Portfolio } from "@shared/schema";
import { getGoatCounterClickEvent } from "../../lib/tracking";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24Z" />
    </svg>
  );
}

export default function Contact({ portfolio }: { portfolio: Portfolio }) {
  return (
    <footer className="relative border-t border-border bg-background/85 dark:border-white/10 dark:bg-[#05050a]/90 backdrop-blur-2xl transition-colors" id="contact">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Floating SRE Command Terminal Container */}
        <div
          className="panel bento-card relative rounded-2xl border border-border bg-card/90 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl transition-colors transition-shadow duration-300 dark:border-white/10 dark:bg-[#080d1a]/90 hover:border-emerald-500/30"
        >
          {/* Terminal Window Chrome Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 dark:border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
              <span className="h-3 w-3 rounded-full bg-green-500/80" />
              <span className="ml-2 font-mono text-xs font-bold text-muted-foreground select-none">
                crupanshu@tier0-control-plane:~$
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-950/40 px-3 py-1 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                <span>CLUSTER: PROD-US-WEST (ONLINE)</span>
              </span>
            </div>
          </div>

          {/* Terminal Body */}
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
                {portfolio.sections.contact.kicker}
              </p>
              <h2 className="font-display mt-3 text-3xl sm:text-4xl font-medium tracking-[-0.022em] leading-[1.12] text-foreground">
                {portfolio.sections.contact.title}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                {portfolio.sections.contact.subtitle}
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <Terminal className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Ready to talk reliable platforms, distributed storage, or ML serving.</span>
              </div>
            </div>

            {/* Terminal Command Quick-Connect Actions */}
            <div className="flex flex-col gap-3">
              {portfolio.profile.links.map((link) => {
                const isGithub = link.label === "GitHub";
                const isLinkedin = link.label === "LinkedIn";
                const commandText = isGithub
                  ? "ssh connect --github"
                  : isLinkedin
                  ? "ssh connect --linkedin"
                  : "ssh connect --email";

                return (
                  <a
                    key={link.href}
                    className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border bg-secondary/60 dark:border-white/10 dark:bg-black/40 px-5 py-3 text-sm font-mono font-bold text-foreground transition-all duration-200 hover:border-emerald-500/50 hover:bg-emerald-500/10 dark:hover:bg-emerald-950/20 hover:text-emerald-600 dark:hover:text-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                    data-goatcounter-click={getGoatCounterClickEvent(link.href)}
                    data-testid={`link-footer-${link.label.toLowerCase()}`}
                    href={link.href}
                    rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                  >
                    <span className="flex items-center gap-3">
                      {isGithub ? (
                        <GitHubIcon className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors" />
                      ) : isLinkedin ? (
                        <LinkedInIcon className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors" />
                      ) : (
                        <Mail className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors" />
                      )}
                      <span className="text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400/80 transition-colors">
                        $ {commandText}
                      </span>
                    </span>

                    <span className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                      <span>[{link.label}]</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Global Copyright / Telemetry Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between text-xs font-mono text-muted-foreground/60 border-t border-border/60 dark:border-white/5 pt-4">
          <span>© {new Date().getFullYear()} Crupanshu Udani. 3D MLOps Control Plane.</span>
          <span>LATENCY: ZERO-JANK 60 FPS // ASTRO STATIC SEO</span>
        </div>
      </div>
    </footer>
  );
}
