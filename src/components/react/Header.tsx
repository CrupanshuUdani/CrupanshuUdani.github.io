import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Link } from "@shared/schema";
import { getGoatCounterClickEvent } from "../../lib/tracking";

function scrollToHash(hash: string) {
  const id = hash.replace("#", "");
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Logo({ name, tagline }: { name: string; tagline: string }) {
  return (
    <div className="flex items-center gap-3" data-testid="brand-logo">
      <div className="relative flex items-center justify-center">
        <svg
          aria-label={`${name} portfolio mark`}
          className="h-10 w-10 text-cyan-400 drop-shadow-[0_0_12px_rgba(6,182,212,0.6)]"
          fill="none"
          viewBox="0 0 48 48"
        >
          <rect width="42" height="42" x="3" y="3" rx="12" stroke="currentColor" strokeWidth="2.5" />
          <path d="M17 16c-4 0-7 3.1-7 8s3 8 7 8c2.8 0 5-1.1 6.4-3" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
          <path d="M27 15v10.2c0 4.2 2.3 6.8 6 6.8s6-2.6 6-6.8V15" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
        </svg>
        <span className="absolute h-1.5 w-1.5 rounded-full bg-cyan-300 animate-ping" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <p className="font-display text-base font-semibold leading-tight tracking-[-0.015em] text-foreground">{name}</p>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 dark:bg-cyan-950/40 px-2 py-0.5 text-[10px] font-mono font-bold text-primary dark:text-cyan-300">
            <span className="h-1 w-1 rounded-full bg-primary dark:bg-cyan-400" />
            NODE 01
          </span>
        </div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{tagline}</p>
      </div>
    </div>
  );
}

// Must stay in sync with the pre-paint init script in src/components/ThemeScript.astro.
const THEME_STORAGE_KEY = "theme";

function ThemeToggle() {
  function toggleTheme() {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage unavailable — the choice still applies for this session.
    }
  }

  return (
    <button
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-foreground shadow-xs hover:border-primary/40 hover:text-primary dark:border-white/10 dark:bg-[#080d1a]/80 dark:hover:border-cyan-500/40 dark:hover:text-cyan-300 dark:hover:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all"
      data-testid="button-theme-toggle"
      onClick={toggleTheme}
      type="button"
    >
      <Sun className="hidden h-4 w-4 dark:block text-amber-300" />
      <Moon className="h-4 w-4 dark:hidden text-foreground" />
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:inline">Switch to light mode</span>
    </button>
  );
}

// Section anchors are stored as "#about"; rendered root-relative so they work from /writing/<slug>/ too.
function navHref(href: string) {
  return href.startsWith("#") ? `/${href}` : href;
}

export default function Header({ navigation, name, tagline }: { navigation: Link[]; name: string; tagline: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleNavClick(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.startsWith("#") || window.location.pathname !== "/") return;
    event.preventDefault();
    window.history.pushState(null, "", href);
    scrollToHash(href);
  }

  useEffect(() => {
    if (window.location.pathname !== "/" || !window.location.hash) return;
    const hash = window.location.hash;
    document.fonts.ready.then(() => scrollToHash(hash));
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 dark:border-white/10 dark:bg-[#05050a]/85 backdrop-blur-2xl transition-colors">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          className="text-left"
          data-testid="button-scroll-home"
          href="/"
          onClick={(event) => {
            if (window.location.pathname !== "/") return;
            event.preventDefault();
            window.history.pushState(null, "", "/");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Logo name={name} tagline={tagline} />
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <a
              className="rounded-full px-3.5 py-1.5 text-[13.5px] font-sans font-medium text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground dark:hover:bg-white/10 dark:hover:text-cyan-300 dark:hover:shadow-[0_0_12px_rgba(6,182,212,0.2)]"
              data-goatcounter-click={getGoatCounterClickEvent(item.href)}
              data-testid={`link-nav-${item.label.toLowerCase()}`}
              href={navHref(item.href)}
              key={item.href}
              onClick={(event) => handleNavClick(event, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground md:hidden hover:border-primary/40 dark:border-white/10 dark:bg-[#080d1a]/80 dark:hover:border-cyan-500/40"
            data-testid="button-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="border-t border-border bg-background/95 dark:border-white/10 dark:bg-[#05050a]/95 px-4 py-4 md:hidden backdrop-blur-2xl" data-testid="nav-mobile">
          <div className="mx-auto grid max-w-7xl gap-2">
            {navigation.map((item) => (
              <a
                className="rounded-md px-3 py-2.5 text-left text-sm font-sans font-medium text-muted-foreground hover:bg-secondary hover:text-foreground dark:hover:bg-white/10 dark:hover:text-cyan-300"
                data-goatcounter-click={getGoatCounterClickEvent(item.href)}
                data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}
                href={navHref(item.href)}
                key={item.href}
                onClick={(event) => {
                  setMenuOpen(false);
                  handleNavClick(event, item.href);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
