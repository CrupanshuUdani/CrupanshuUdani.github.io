import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { getGoatCounterClickEvent } from "../src/lib/tracking";

describe("getGoatCounterClickEvent", () => {
  describe("Core Functional Requirements", () => {
    test("returns 'out-email' for mailto links", () => {
      assert.equal(getGoatCounterClickEvent("mailto:crupanshu@crupanshuudani.com"), "out-email");
      assert.equal(getGoatCounterClickEvent("mailto:user@example.com?subject=Hello"), "out-email");
    });

    test("returns 'out-resume' for pdf and resume links", () => {
      assert.equal(getGoatCounterClickEvent("/resume.pdf"), "out-resume");
      assert.equal(getGoatCounterClickEvent("https://crupanshuudani.com/resume.pdf"), "out-resume");
      assert.equal(getGoatCounterClickEvent("https://example.com/assets/crupanshu-resume"), "out-resume");
      assert.equal(getGoatCounterClickEvent("https://drive.google.com/file/d/xyz/view?usp=sharing&resume=true"), "out-resume");
    });

    test("returns 'out-<domain>' for external websites", () => {
      assert.equal(getGoatCounterClickEvent("https://github.com/CrupanshuUdani"), "out-github");
      assert.equal(getGoatCounterClickEvent("https://www.linkedin.com/in/crupanshu-udani/"), "out-linkedin");
      assert.equal(getGoatCounterClickEvent("https://x.com/crupanshu"), "out-x");
      assert.equal(getGoatCounterClickEvent("http://blog.example.org/post"), "out-blog");
    });

    test("returns undefined for internal anchors and relative routes", () => {
      assert.equal(getGoatCounterClickEvent("#about"), undefined);
      assert.equal(getGoatCounterClickEvent("#contact"), undefined);
      assert.equal(getGoatCounterClickEvent("/"), undefined);
      assert.equal(getGoatCounterClickEvent("/#projects"), undefined);
      assert.equal(getGoatCounterClickEvent("/writing/"), undefined);
    });

    test("returns undefined for self-domain links", () => {
      assert.equal(getGoatCounterClickEvent("https://crupanshuudani.com"), undefined);
      assert.equal(getGoatCounterClickEvent("https://crupanshuudani.com/#skills"), undefined);
      assert.equal(getGoatCounterClickEvent("https://crupanshuudani.com/writing/my-post"), undefined);
    });

    test("returns undefined for empty, invalid, or non-web inputs", () => {
      assert.equal(getGoatCounterClickEvent(""), undefined);
      assert.equal(getGoatCounterClickEvent(undefined as unknown as string), undefined);
      assert.equal(getGoatCounterClickEvent("javascript:void(0)"), undefined);
    });
  });

  describe("Boundary & Whitespace Handling", () => {
    const cases = [
      { name: "empty string", input: "", expected: undefined },
      { name: "undefined", input: undefined as unknown as string, expected: undefined },
      { name: "null", input: null as unknown as string, expected: undefined },
      { name: "whitespace only (spaces)", input: "   ", expected: undefined },
      { name: "whitespace only (tabs/newlines)", input: "\t\n  ", expected: undefined },
      { name: "leading/trailing whitespace on https url", input: "  https://github.com/CrupanshuUdani  ", expected: "out-github" },
      { name: "leading whitespace on mailto", input: "  mailto:crupanshu@crupanshuudani.com", expected: "out-email" },
      { name: "trailing whitespace on mailto", input: "mailto:crupanshu@crupanshuudani.com  ", expected: "out-email" },
    ];
    for (const tc of cases) {
      test(tc.name, () => {
        assert.equal(getGoatCounterClickEvent(tc.input), tc.expected);
      });
    }
  });

  describe("Dangerous Schemes & Pseudo-Protocols", () => {
    const cases = [
      { name: "javascript pseudo-protocol", input: "javascript:alert(1)", expected: undefined },
      { name: "javascript void", input: "javascript:void(0)", expected: undefined },
      { name: "uppercase JAVASCRIPT", input: "JAVASCRIPT:alert(1)", expected: undefined },
      { name: "data URL html", input: "data:text/html,<script>alert(1)</script>", expected: undefined },
      { name: "data URL base64", input: "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==", expected: undefined },
      { name: "ftp scheme", input: "ftp://files.example.com", expected: undefined },
      { name: "ftps scheme", input: "ftps://secure.example.com", expected: undefined },
      { name: "file scheme", input: "file:///etc/passwd", expected: undefined },
      { name: "blob scheme", input: "blob:https://example.com/uuid", expected: undefined },
      { name: "tel scheme", input: "tel:+18005550199", expected: undefined },
      { name: "sms scheme", input: "sms:+18005550199", expected: undefined },
      { name: "ssh scheme", input: "ssh://git@github.com", expected: undefined },
    ];
    for (const tc of cases) {
      test(tc.name, () => {
        assert.equal(getGoatCounterClickEvent(tc.input), tc.expected);
      });
    }
  });

  describe("Case Insensitivity", () => {
    const cases = [
      { name: "uppercase MAILTO:", input: "MAILTO:crupanshu@crupanshuudani.com", expected: "out-email" },
      { name: "mixed case MailTo:", input: "MailTo:crupanshu@crupanshuudani.com", expected: "out-email" },
      { name: "uppercase HTTPS and domain", input: "HTTPS://GITHUB.COM/CrupanshuUdani", expected: "out-github" },
      { name: "uppercase .PDF relative", input: "/assets/resume.PDF", expected: "out-resume" },
      { name: "uppercase .PDF on non-resume file", input: "/docs/whitepaper.PDF", expected: "out-resume" },
      { name: "uppercase .PDF external", input: "https://example.com/paper.PDF", expected: "out-resume" },
    ];
    for (const tc of cases) {
      test(tc.name, () => {
        assert.equal(getGoatCounterClickEvent(tc.input), tc.expected);
      });
    }
  });

  describe("Query Strings & URL Fragments", () => {
    const cases = [
      { name: "query string on external url", input: "https://github.com/CrupanshuUdani?tab=repositories#work", expected: "out-github" },
      { name: "query string on linkedin url", input: "https://linkedin.com/in/crupanshu?auth=123", expected: "out-linkedin" },
      { name: "query string on resume pdf", input: "/resume.pdf?v=2", expected: "out-resume" },
      { name: "fragment on resume pdf", input: "/resume.pdf#page=1", expected: "out-resume" },
      { name: "query string on non-resume pdf", input: "/docs/paper.pdf?v=1", expected: "out-resume" },
      { name: "url encoded characters in url", input: "https://github.com/%75ser", expected: "out-github" },
      { name: "encoded spaces in url", input: "https://github.com/foo%20bar", expected: "out-github" },
    ];
    for (const tc of cases) {
      test(tc.name, () => {
        assert.equal(getGoatCounterClickEvent(tc.input), tc.expected);
      });
    }
  });

  describe("Internal URLs and Self-Domain Normalization", () => {
    const cases = [
      { name: "hash only", input: "#", expected: undefined },
      { name: "section anchor", input: "#about", expected: undefined },
      { name: "slash route root", input: "/", expected: undefined },
      { name: "slash anchor", input: "/#about", expected: undefined },
      { name: "internal writing section", input: "/writing/", expected: undefined },
      { name: "internal writing article", input: "/writing/preview-placeholder/", expected: undefined },
      { name: "internal writing article without trailing slash", input: "/writing/preview-placeholder", expected: undefined },
      { name: "internal static asset svg", input: "/favicon.svg", expected: undefined },
      { name: "internal static asset rss", input: "/rss.xml", expected: undefined },
      { name: "self-domain root", input: "https://crupanshuudani.com", expected: undefined },
      { name: "self-domain trailing slash", input: "https://crupanshuudani.com/", expected: undefined },
      { name: "self-domain anchor", input: "https://crupanshuudani.com/#about", expected: undefined },
      { name: "self-domain writing", input: "https://crupanshuudani.com/writing/", expected: undefined },
      { name: "self-domain http", input: "http://crupanshuudani.com/", expected: undefined },
      { name: "self-domain www", input: "https://www.crupanshuudani.com/", expected: undefined },
      { name: "protocol-relative self-domain", input: "//crupanshuudani.com/about", expected: undefined },
    ];
    for (const tc of cases) {
      test(tc.name, () => {
        assert.equal(getGoatCounterClickEvent(tc.input), tc.expected);
      });
    }
  });

  describe("Subdomains & Host Parsing", () => {
    test("standard github", () => {
      assert.equal(getGoatCounterClickEvent("https://github.com/CrupanshuUdani"), "out-github");
    });
    test("www linkedin", () => {
      assert.equal(getGoatCounterClickEvent("https://www.linkedin.com/in/test"), "out-linkedin");
    });
    test("linkedin bare", () => {
      assert.equal(getGoatCounterClickEvent("https://linkedin.com/in/test"), "out-linkedin");
    });
    test("subdomain on github (e.g. gist)", () => {
      const actual = getGoatCounterClickEvent("https://gist.github.com/user/123");
      assert.ok(actual === "out-github" || actual === "out-gist", `got ${actual}`);
    });
    test("regional linkedin subdomain (uk.linkedin.com)", () => {
      const actual = getGoatCounterClickEvent("https://uk.linkedin.com/in/test");
      assert.ok(actual === "out-linkedin" || actual === "out-uk", `got ${actual}`);
    });
    test("attacker subdomain on self", () => {
      const actual = getGoatCounterClickEvent("https://crupanshuudani.com.attacker.com");
      assert.notEqual(actual, undefined, "Attacker domain spoofing self-domain must not be treated as internal");
    });
    test("user-info spoofing attempt", () => {
      assert.equal(getGoatCounterClickEvent("https://crupanshuudani.com@attacker.com"), "out-attacker");
    });
  });

  describe("Resume Links & Internal Route False Positives", () => {
    test("internal route mentioning resume in slug", () => {
      assert.equal(getGoatCounterClickEvent("/writing/how-to-tailor-your-sre-resume/"), undefined);
    });
    test("internal route query mentioning resume", () => {
      assert.equal(getGoatCounterClickEvent("/about?ref=resume"), undefined);
    });
    test("external article mentioning resume", () => {
      assert.equal(getGoatCounterClickEvent("https://blog.example.com/resume-guide"), "out-resume");
    });
    test("direct resume pdf", () => {
      assert.equal(getGoatCounterClickEvent("/resume.pdf"), "out-resume");
    });
    test("google drive resume link", () => {
      assert.equal(getGoatCounterClickEvent("https://drive.google.com/file/d/abc/view?resume=true"), "out-resume");
    });
  });
});
