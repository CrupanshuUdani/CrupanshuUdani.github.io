/**
 * Maps a URL to a GoatCounter click event identifier.
 * Returns:
 * - "out-email" for mailto: links
 * - "out-resume" for PDF files or external resume links
 * - "out-<domain>" for external links (e.g., out-github, out-linkedin)
 * - undefined for internal links (anchors, relative routes, self-domain)
 */
export function getGoatCounterClickEvent(href: string): string | undefined {
  if (!href || typeof href !== "string") return undefined;
  const cleanHref = href.trim();
  if (!cleanHref) return undefined;
  if (/^mailto:/i.test(cleanHref)) return "out-email";
  if (cleanHref.startsWith("#")) return undefined;

  try {
    const url = new URL(cleanHref, "https://crupanshuudani.com");
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();

    // Check if link belongs to self-domain or relative route
    if (host === "crupanshuudani.com") {
      const pathname = url.pathname.toLowerCase();
      // Internal resume document downloads
      if (pathname.endsWith(".pdf") || pathname.endsWith("/resume") || pathname === "/resume") {
        return "out-resume";
      }
      return undefined;
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return undefined;
    }

    const pathname = url.pathname.toLowerCase();
    if (pathname.endsWith(".pdf") || cleanHref.toLowerCase().includes("resume")) {
      return "out-resume";
    }

    const domain = host.split(".")[0]?.toLowerCase();
    if (!domain) return undefined;
    return `out-${domain}`;
  } catch {
    return undefined;
  }
}
