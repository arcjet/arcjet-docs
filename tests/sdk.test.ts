import { expect, test } from "@playwright/test";
import {
  docPathFromSdkPathname,
  entrySupportsFramework,
  hrefForLegacyFrameworkKey,
  isFrameworkSpecificEntry,
  isLegacyFrameworkHubPathname,
  isPlusVariantPathname,
  isRouteSdkKey,
  isSdkSwitcherOptionCurrent,
  legacyFrameworkVercelRedirects,
  LEGACY_F_DOC_PATHS,
  legacyKeyFromPathname,
  pathnameForLegacyFrameworkKey,
  pathnameForSdk,
  pathnameForSdkVariant,
  scopeHrefToCurrentSdk,
  scopeHrefToSdk,
  sdkDisplayLabelFromPathname,
  sdkFromPathname,
  sdkRoutePrefixFromLegacyFrameworkKey,
  sdkSwitcherOptionForLegacyKey,
  sdkSwitcherOptions,
  sdkVariantFromPathname,
  shouldExcludeFromSitemap,
  variantOnlySdkRedirectTarget,
  variantOnlySdkAstroRedirects,
  isMergedGuardSdkKey,
  MERGED_GUARD_SDK_KEYS,
  mergedGuardSdkAstroRedirects,
  mergedGuardSdkVercelRedirects,
  RETIRED_SDK_DOC_ROUTES,
  retiredSdkDocAstroRedirects,
} from "@/lib/sdk";
import { moveActiveIndex, typeaheadIndex } from "@/lib/sdk-switcher-keyboard";

test.describe("isRouteSdkKey", () => {
  test("accepts HTTP SDK keys and guard adapters", () => {
    expect(isRouteSdkKey("next")).toBe(true);
    expect(isRouteSdkKey("langchain")).toBe(true);
    expect(isRouteSdkKey("microsoft-agent-framework")).toBe(true);
    expect(isRouteSdkKey("go")).toBe(true);
  });
});

test.describe("entrySupportsFramework", () => {
  test("follows the frameworks frontmatter", () => {
    const data = { frameworks: ["next-js", "python-flask"] } as const;
    expect(
      entrySupportsFramework({ frameworks: [...data.frameworks] }, "next-js"),
    ).toBe(true);
    expect(
      entrySupportsFramework({ frameworks: [...data.frameworks] }, "nuxt"),
    ).toBe(false);
  });

  test("supports every framework without a frameworks list", () => {
    expect(entrySupportsFramework({}, "nuxt")).toBe(true);
    expect(entrySupportsFramework({ frameworks: [] }, "nuxt")).toBe(true);
  });
});

test.describe("retiredSdkDocAstroRedirects", () => {
  const redirects = retiredSdkDocAstroRedirects();

  test("covers every retired route", () => {
    const count = Object.values(RETIRED_SDK_DOC_ROUTES).reduce(
      (total, prefixes) => total + prefixes.length,
      0,
    );
    expect(Object.keys(redirects)).toHaveLength(count);
  });

  test("sends unsupported SDKs to the unscoped page", () => {
    expect(redirects["/sdk/nuxt/ai-protection/budget-control"]).toBe(
      "/ai-protection/budget-control/",
    );
  });

  test("sends plus-variants to the base SDK when it has the page", () => {
    expect(redirects["/sdk/node/plus/express/rate-limiting/quick-start"]).toBe(
      "/sdk/node/rate-limiting/quick-start/",
    );
  });

  test("sends plus-variants to the unscoped page when the base SDK lacks it", () => {
    expect(redirects["/sdk/node/plus/hono/ai-protection/budget-control"]).toBe(
      "/ai-protection/budget-control/",
    );
    expect(redirects["/sdk/python/plus/flask/nosecone/quick-start"]).toBe(
      "/nosecone/quick-start/",
    );
  });
});

test.describe("isFrameworkSpecificEntry", () => {
  test("matches entries with frameworks frontmatter", () => {
    expect(
      isFrameworkSpecificEntry({ frameworks: ["next-js", "node-js"] }),
    ).toBe(true);
  });

  test("matches entries with titleByFramework frontmatter", () => {
    expect(
      isFrameworkSpecificEntry({
        titleByFramework: { "next-js": "Next.js guide" },
      }),
    ).toBe(true);
  });

  test("skips framework-agnostic entries", () => {
    expect(isFrameworkSpecificEntry({})).toBe(false);
  });
});

test.describe("sdkFromPathname", () => {
  const cases: [string, string | undefined][] = [
    ["/sdk/next/get-started/", "next"],
    ["/sdk/bun/plus/hono/get-started/", "bun"],
    ["/sdk/python/plus/fastapi/get-started/", "python"],
    ["/sdk/langchain/guards/quick-start/", "langchain"],
    ["/get-started/", undefined],
    ["/sdk/go/get-started/", "go"],
  ];

  for (const [pathname, expected] of cases) {
    test(`${pathname} → ${expected}`, () => {
      expect(sdkFromPathname(pathname)).toBe(expected);
    });
  }
});

test.describe("sdkVariantFromPathname", () => {
  test("resolves bun + hono", () => {
    const variant = sdkVariantFromPathname("/sdk/bun/plus/hono/get-started/");
    expect(variant?.key).toBe("hono");
    expect(variant?.legacyFrameworkKey).toBe("bun-hono");
  });

  test("returns undefined for plain SDK routes", () => {
    expect(sdkVariantFromPathname("/sdk/bun/get-started/")).toBeUndefined();
  });
});

test.describe("legacyKeyFromPathname", () => {
  const cases: [string, string | undefined][] = [
    ["/sdk/next/get-started/", "next-js"],
    ["/sdk/bun/plus/hono/get-started/", "bun-hono"],
    ["/sdk/node/plus/express/get-started/", "node-js-express"],
    ["/sdk/python/plus/flask/get-started/", "python-flask"],
    ["/sdk/langchain/guards/quick-start/", "langchain"],
  ];

  for (const [pathname, expected] of cases) {
    test(`${pathname} → ${expected}`, () => {
      expect(legacyKeyFromPathname(pathname)).toBe(expected);
    });
  }
});

test.describe("sdkDisplayLabelFromPathname", () => {
  const cases: [string, string | undefined][] = [
    ["/sdk/next/get-started/", "Next.js"],
    ["/sdk/bun/plus/hono/get-started/", "Bun + Hono"],
    ["/sdk/node/plus/express/get-started/", "Node.js + Express"],
    ["/sdk/python/plus/fastapi/get-started/", "Python + FastAPI"],
    ["/sdk/langchain/guards/quick-start/", "LangChain"],
  ];

  for (const [pathname, expected] of cases) {
    test(`${pathname} → ${expected}`, () => {
      expect(sdkDisplayLabelFromPathname(pathname)).toBe(expected);
    });
  }
});

test.describe("pathnameForSdk", () => {
  test("strips plus-variant segments when switching SDKs", () => {
    expect(
      pathnameForSdk("/sdk/bun/plus/hono/rate-limiting/quick-start/", "next"),
    ).toBe("/sdk/next/rate-limiting/quick-start/");
  });

  test("routes variant-only SDKs to their default plus-variant", () => {
    expect(pathnameForSdk("/sdk/next/get-started/", "python")).toBe(
      "/sdk/python/plus/fastapi/get-started/",
    );
  });
});

test.describe("sdkSwitcherOptions", () => {
  test("lists Python variants instead of bare Python", () => {
    const labels = sdkSwitcherOptions("/sdk/next/get-started/").map(
      (option) => option.label,
    );
    expect(labels).toContain("Python + FastAPI");
    expect(labels).toContain("Python + Flask");
    expect(labels).not.toContain("Python");
  });

  test("includes base and variant entries for Node.js", () => {
    const labels = sdkSwitcherOptions("/sdk/next/get-started/").map(
      (option) => option.label,
    );
    expect(labels).toContain("Node.js");
    expect(labels).toContain("Node.js + Express");
    expect(labels).toContain("Node.js + Hono");
  });

  test("lists guard adapters on guard-scoped pages", () => {
    const options = sdkSwitcherOptions("/sdk/langchain/guards/quick-start/", [
      "langchain",
      "crewai",
      "claude-agent-sdk",
      "claude-managed-agents",
    ]);
    const labels = options.map((option) => option.label);
    expect(labels).toEqual([
      "Claude Agent SDK",
      "Claude Managed Agents",
      "CrewAI",
      "LangChain",
    ]);
    expect(options.find((option) => option.sdkKey === "langchain")?.href).toBe(
      "/sdk/langchain/guards/quick-start/",
    );
    expect(
      options.find((option) => option.sdkKey === "claude-agent-sdk")?.href,
    ).toBe("/sdk/claude-agent-sdk/guards/quick-start/");
    expect(labels).not.toContain("Next.js");
  });

  test("includes HTTP SDKs and guards on mixed get-started pages", () => {
    const fromNext = sdkSwitcherOptions("/sdk/next/get-started/", [
      "next-js",
      "crewai",
      "langchain",
      "claude-agent-sdk",
    ]);
    const fromNextLabels = fromNext.map((option) => option.label);
    expect(fromNextLabels).toContain("Next.js");
    expect(fromNextLabels).toContain("CrewAI");
    expect(fromNextLabels).toContain("LangChain");
    expect(fromNextLabels).toContain("Claude Agent SDK");
    expect(fromNext.find((option) => option.sdkKey === "crewai")?.href).toBe(
      "/sdk/crewai/get-started/",
    );
    expect(
      fromNext.find((option) => option.sdkKey === "claude-agent-sdk")?.href,
    ).toBe("/sdk/claude-agent-sdk/get-started/");

    const fromCrewai = sdkSwitcherOptions("/sdk/crewai/get-started/", [
      "next-js",
      "crewai",
      "langchain",
    ]);
    expect(fromCrewai.find((option) => option.sdkKey === "next")?.href).toBe(
      "/sdk/next/get-started/",
    );
  });

  test("sorts options alphabetically by label", () => {
    const guardLabels = sdkSwitcherOptions(
      "/sdk/langchain/guards/quick-start/",
      [
        "vercel-eve",
        "claude-agent-sdk",
        "claude-managed-agents",
        "langchain",
        "crewai",
      ],
    ).map((option) => option.label);
    expect(guardLabels).toEqual([
      "Claude Agent SDK",
      "Claude Managed Agents",
      "CrewAI",
      "LangChain",
      "Vercel Eve",
    ]);

    const httpLabels = sdkSwitcherOptions("/sdk/next/get-started/").map(
      (option) => option.label,
    );
    expect(httpLabels).toEqual(
      [...httpLabels].sort((a, b) => a.localeCompare(b, "en")),
    );
  });

  test("builds SDK-scoped hrefs from hub pathnames", () => {
    const options = sdkSwitcherOptions("/get-started/", [
      "next-js",
      "crewai",
      "python-fastapi",
    ]);
    expect(options.find((option) => option.sdkKey === "next")?.href).toBe(
      "/sdk/next/get-started/",
    );
    expect(options.find((option) => option.sdkKey === "crewai")?.href).toBe(
      "/sdk/crewai/get-started/",
    );
    expect(
      options.find((option) => option.label === "Python + FastAPI")?.href,
    ).toBe("/sdk/python/plus/fastapi/get-started/");
    expect(options.map((option) => option.label)).toEqual(
      [...options.map((option) => option.label)].sort((a, b) =>
        a.localeCompare(b, "en"),
      ),
    );
  });

  test("omits HTTP SDKs the page does not support", () => {
    const options = sdkSwitcherOptions("/sdk/next/rate-limiting/quick-start/", [
      "next-js",
      "node-js",
      "python-fastapi",
    ]);
    expect(options.map((option) => option.label)).toEqual([
      "Next.js",
      "Node.js",
      "Python + FastAPI",
    ]);
  });

  test("lists only guard adapters on hub guard pages", () => {
    const options = sdkSwitcherOptions("/guards/quick-start/", [
      "langchain",
      "crewai",
      "claude-agent-sdk",
    ]);
    expect(options.map((option) => option.label)).toEqual([
      "Claude Agent SDK",
      "CrewAI",
      "LangChain",
    ]);
    expect(options.find((option) => option.sdkKey === "langchain")?.href).toBe(
      "/sdk/langchain/guards/quick-start/",
    );
    expect(options.some((option) => option.sdkKey === "next")).toBe(false);
  });
});

test.describe("sdkSwitcherOptionForLegacyKey", () => {
  test("matches plus-variant and guard keys", () => {
    const options = sdkSwitcherOptions("/get-started/", [
      "next-js",
      "python-fastapi",
      "crewai",
    ]);
    expect(
      sdkSwitcherOptionForLegacyKey(options, "python-fastapi")?.label,
    ).toBe("Python + FastAPI");
    expect(sdkSwitcherOptionForLegacyKey(options, "crewai")?.sdkKey).toBe(
      "crewai",
    );
  });
});

test.describe("isSdkSwitcherOptionCurrent", () => {
  test("matches plus-variant paths", () => {
    const options = sdkSwitcherOptions("/sdk/python/plus/fastapi/get-started/");
    const fastapi = options.find(
      (option) => option.label === "Python + FastAPI",
    );
    expect(fastapi).toBeDefined();
    expect(
      isSdkSwitcherOptionCurrent(
        "/sdk/python/plus/fastapi/get-started/",
        fastapi!,
      ),
    ).toBe(true);
  });
});

test.describe("variantOnlySdkRedirectTarget", () => {
  test("redirects bare Python SDK paths to FastAPI", () => {
    expect(variantOnlySdkRedirectTarget("/sdk/python/get-started/")).toBe(
      "/sdk/python/plus/fastapi/get-started/",
    );
  });

  test("leaves plus-variant Python paths unchanged", () => {
    expect(
      variantOnlySdkRedirectTarget("/sdk/python/plus/flask/get-started/"),
    ).toBeUndefined();
  });

  test("leaves SDKs with base legacy keys unchanged", () => {
    expect(
      variantOnlySdkRedirectTarget("/sdk/next/get-started/"),
    ).toBeUndefined();
  });
});

test.describe("variantOnlySdkAstroRedirects", () => {
  test("redirects bare Python SDK paths to FastAPI", () => {
    const redirects = variantOnlySdkAstroRedirects();
    expect(redirects["/sdk/python/get-started"]).toBe(
      "/sdk/python/plus/fastapi/get-started/",
    );
  });

  // `trailingSlash` is `ignore`, so the key above answers `/x` and `/x/`
  // alike. Emitting both forms makes Astro report a route collision.
  test("emits one key per route", () => {
    const redirects = variantOnlySdkAstroRedirects();
    expect(redirects["/sdk/python/get-started/"]).toBeUndefined();
    expect(redirects["/sdk/python/"]).toBeUndefined();
  });
});

test.describe("pathnameForSdkVariant", () => {
  test("injects a plus-variant segment", () => {
    expect(pathnameForSdkVariant("/sdk/bun/get-started/", "bun", "hono")).toBe(
      "/sdk/bun/plus/hono/get-started/",
    );
  });
});

test.describe("scopeHrefToCurrentSdk", () => {
  test("preserves plus-variant prefixes", () => {
    expect(
      scopeHrefToCurrentSdk(
        "/sdk/bun/plus/hono/get-started/",
        "/rate-limiting/quick-start/",
      ),
    ).toBe("/sdk/bun/plus/hono/rate-limiting/quick-start/");
  });
});

test.describe("pathnameForLegacyFrameworkKey", () => {
  test("maps HTTP SDKs to /sdk routes", () => {
    expect(pathnameForLegacyFrameworkKey("next-js", "/get-started")).toBe(
      "/sdk/next/get-started/",
    );
    expect(pathnameForLegacyFrameworkKey("bun-hono", "/get-started")).toBe(
      "/sdk/bun/plus/hono/get-started/",
    );
  });

  test("maps guard frameworks on get-started to SDK get-started routes", () => {
    expect(pathnameForLegacyFrameworkKey("crewai", "/get-started")).toBe(
      "/sdk/crewai/get-started/",
    );
    expect(pathnameForLegacyFrameworkKey("tanstack-ai", "/get-started")).toBe(
      "/sdk/tanstack-ai/get-started/",
    );
    expect(pathnameForLegacyFrameworkKey("google-adk", "/get-started")).toBe(
      "/sdk/google-adk/get-started/",
    );
    expect(
      pathnameForLegacyFrameworkKey("cloudflare-think", "/get-started"),
    ).toBe("/sdk/cloudflare-think/get-started/");
    expect(
      pathnameForLegacyFrameworkKey(
        "microsoft-agent-framework",
        "/get-started",
      ),
    ).toBe("/sdk/microsoft-agent-framework/get-started/");
    expect(
      pathnameForLegacyFrameworkKey("strands-agents", "/get-started"),
    ).toBe("/sdk/strands-agents/get-started/");
  });

  test("maps Claude Agent SDK get-started to the SDK get-started route", () => {
    expect(
      pathnameForLegacyFrameworkKey("claude-agent-sdk", "/get-started"),
    ).toBe("/sdk/claude-agent-sdk/get-started/");
  });

  test("maps Claude Managed Agents get-started to the SDK get-started route", () => {
    expect(
      pathnameForLegacyFrameworkKey("claude-managed-agents", "/get-started"),
    ).toBe("/sdk/claude-managed-agents/get-started/");
  });

  test("maps guard frameworks on the agent guards quick start to SDK routes", () => {
    expect(
      pathnameForLegacyFrameworkKey("langchain", "/guards/quick-start"),
    ).toBe("/sdk/langchain/guards/quick-start/");
  });

  test("strips existing SDK prefixes from href", () => {
    expect(
      pathnameForLegacyFrameworkKey("next-js", "/sdk/bun/get-started/"),
    ).toBe("/sdk/next/get-started/");
  });
});

test.describe("hrefForLegacyFrameworkKey", () => {
  test("uses SDK routes for HTTP SDKs", () => {
    expect(hrefForLegacyFrameworkKey("next-js", "/get-started")).toBe(
      "/sdk/next/get-started/",
    );
  });

  test("uses SDK routes for guard frameworks on the agent guards quick start", () => {
    expect(hrefForLegacyFrameworkKey("langchain", "/guards/quick-start/")).toBe(
      "/sdk/langchain/guards/quick-start/",
    );
  });

  test("uses SDK get-started routes for guard frameworks", () => {
    expect(hrefForLegacyFrameworkKey("crewai", "/get-started/")).toBe(
      "/sdk/crewai/get-started/",
    );
  });
});

test.describe("scopeHrefToSdk", () => {
  test("uses SDK routes on non-SDK pages", () => {
    expect(scopeHrefToSdk("/reference/nodejs", "/get-started", "node")).toBe(
      "/sdk/node/get-started/",
    );
  });

  test("uses plus-variant routes for Python", () => {
    expect(scopeHrefToSdk("/reference/nodejs", "/get-started", "python")).toBe(
      "/sdk/python/plus/fastapi/get-started/",
    );
  });
});

test.describe("legacyFrameworkVercelRedirects", () => {
  test("leaves ?f= on the hub for frameworks the page does not support", () => {
    const redirects = legacyFrameworkVercelRedirects();
    expect(
      redirects.some(
        (r) =>
          r.source === "/rate-limiting/quick-start" &&
          r.has[0]?.value === "bun-hono",
      ),
    ).toBe(false);
    expect(
      redirects.find(
        (r) =>
          r.source === "/rate-limiting/quick-start" &&
          r.has[0]?.value === "next-js",
      )?.destination,
    ).toBe("/sdk/next/rate-limiting/quick-start/");
  });

  test("redirects legacy get-started URLs to SDK routes", () => {
    const redirects = legacyFrameworkVercelRedirects();
    const match = redirects.find(
      (r) =>
        r.source === "/get-started" &&
        r.has[0]?.value === "next-js" &&
        r.destination === "/sdk/next/get-started/",
    );
    expect(match).toBeDefined();
  });

  test("redirects guard get-started URLs to SDK get-started routes", () => {
    const redirects = legacyFrameworkVercelRedirects();
    const match = redirects.find(
      (r) =>
        r.source === "/get-started" &&
        r.has[0]?.value === "crewai" &&
        r.destination === "/sdk/crewai/get-started/",
    );
    expect(match).toBeDefined();
  });

  test("redirects retired Python guard get-started keys to the merged adapter", () => {
    const redirects = legacyFrameworkVercelRedirects();
    const match = redirects.find(
      (r) =>
        r.source === "/get-started" &&
        r.has[0]?.value === "claude-agent-sdk-py" &&
        r.destination === "/sdk/claude-agent-sdk/get-started/",
    );
    expect(match).toBeDefined();
  });

  test("redirects Google ADK and retired Strands Agents Python get-started to SDK routes", () => {
    const redirects = legacyFrameworkVercelRedirects();
    expect(
      redirects.find(
        (r) =>
          r.source === "/get-started" &&
          r.has[0]?.value === "google-adk" &&
          r.destination === "/sdk/google-adk/get-started/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/get-started" &&
          r.has[0]?.value === "google-adk-py" &&
          r.destination === "/sdk/google-adk/get-started/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/get-started" &&
          r.has[0]?.value === "cloudflare-think" &&
          r.destination === "/sdk/cloudflare-think/get-started/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/get-started" &&
          r.has[0]?.value === "strands-agents-py" &&
          r.destination === "/sdk/strands-agents/get-started/",
      ),
    ).toBeDefined();
  });

  // Vercel keeps the query string on a redirect, so a rule whose destination
  // is its own source answers every matching request with a redirect to
  // itself.
  test("never redirects a URL to itself", () => {
    const redirects = legacyFrameworkVercelRedirects();
    expect(redirects.filter((r) => r.source === r.destination)).toEqual([]);
  });

  test("does not redirect guard frameworks on HTTP-only pages", () => {
    const redirects = legacyFrameworkVercelRedirects();
    expect(
      redirects.some(
        (r) =>
          r.source === "/rate-limiting/quick-start" &&
          r.has[0]?.value === "crewai",
      ),
    ).toBe(false);
  });

  test("redirects legacy guards quick-start URLs to SDK routes", () => {
    const redirects = legacyFrameworkVercelRedirects();
    const match = redirects.find(
      (r) =>
        r.source === "/guards/quick-start" &&
        r.has[0]?.value === "langchain" &&
        r.destination === "/sdk/langchain/guards/quick-start/",
    );
    expect(match).toBeDefined();
  });

  test("redirects retired Python guard quick-start keys to the merged adapter", () => {
    const redirects = legacyFrameworkVercelRedirects();
    const match = redirects.find(
      (r) =>
        r.source === "/guards/quick-start" &&
        r.has[0]?.value === "claude-agent-sdk-py" &&
        r.destination === "/sdk/claude-agent-sdk/guards/quick-start/",
    );
    expect(match).toBeDefined();
  });

  test("redirects Claude Managed Agents guards quick-start URLs", () => {
    const redirects = legacyFrameworkVercelRedirects();
    expect(
      redirects.find(
        (r) =>
          r.source === "/guards/quick-start" &&
          r.has[0]?.value === "claude-managed-agents" &&
          r.destination === "/sdk/claude-managed-agents/guards/quick-start/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/guards/quick-start" &&
          r.has[0]?.value === "claude-managed-agents-py" &&
          r.destination === "/sdk/claude-managed-agents/guards/quick-start/",
      ),
    ).toBeDefined();
  });

  test("redirects Google ADK and retired Strands Agents Python guards quick-start URLs", () => {
    const redirects = legacyFrameworkVercelRedirects();
    expect(
      redirects.find(
        (r) =>
          r.source === "/guards/quick-start" &&
          r.has[0]?.value === "google-adk" &&
          r.destination === "/sdk/google-adk/guards/quick-start/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/guards/quick-start" &&
          r.has[0]?.value === "google-adk-py" &&
          r.destination === "/sdk/google-adk/guards/quick-start/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/guards/quick-start" &&
          r.has[0]?.value === "cloudflare-think" &&
          r.destination === "/sdk/cloudflare-think/guards/quick-start/",
      ),
    ).toBeDefined();
    expect(
      redirects.find(
        (r) =>
          r.source === "/guards/quick-start" &&
          r.has[0]?.value === "strands-agents-py" &&
          r.destination === "/sdk/strands-agents/guards/quick-start/",
      ),
    ).toBeDefined();
  });

  for (const docPath of [
    "/filters/reference",
    "/rate-limiting/reference",
    "/nosecone/quick-start",
    "/sensitive-info/quick-start",
    "/sensitive-info/reference",
  ] as const) {
    test(`redirects ${docPath}?f=next-js to the SDK route`, () => {
      const redirects = legacyFrameworkVercelRedirects();
      const source = docPath.replace(/\/$/, "") || "/";
      const destination = pathnameForLegacyFrameworkKey("next-js", docPath);
      const match = redirects.find(
        (r) =>
          r.source === source &&
          r.has[0]?.value === "next-js" &&
          r.destination === destination,
      );
      expect(match).toBeDefined();
    });
  }

  test("covers every legacy ?f= doc path", () => {
    expect(LEGACY_F_DOC_PATHS.length).toBeGreaterThanOrEqual(16);
  });
});

test.describe("shouldExcludeFromSitemap", () => {
  test("keeps SDK routes, plus-variants included", () => {
    expect(shouldExcludeFromSitemap("/sdk/bun/plus/hono/get-started/")).toBe(
      false,
    );
    expect(
      shouldExcludeFromSitemap(
        "/sdk/python/plus/flask/bot-protection/quick-start/",
      ),
    ).toBe(false);
    expect(shouldExcludeFromSitemap("/sdk/next/get-started/")).toBe(false);
  });

  test("excludes legacy framework hub routes", () => {
    expect(isLegacyFrameworkHubPathname("/get-started/")).toBe(true);
    expect(isLegacyFrameworkHubPathname("/sdk/next/get-started/")).toBe(false);
    expect(shouldExcludeFromSitemap("/bot-protection/quick-start/")).toBe(true);
    expect(shouldExcludeFromSitemap("/guards/quick-start/")).toBe(true);
    expect(shouldExcludeFromSitemap("/sdk/langchain/guards/quick-start/")).toBe(
      false,
    );
  });

  test("detects plus-variant pathnames", () => {
    expect(isPlusVariantPathname("/sdk/node/plus/express/get-started/")).toBe(
      true,
    );
    expect(isPlusVariantPathname("/sdk/node/get-started/")).toBe(false);
  });
});

test.describe("sdkRoutePrefixFromLegacyFrameworkKey", () => {
  test("resolves plus variants", () => {
    expect(sdkRoutePrefixFromLegacyFrameworkKey("node-js-express")).toBe(
      "/sdk/node/plus/express",
    );
  });
});

test.describe("docPathFromSdkPathname", () => {
  test("strips SDK and plus-variant prefixes", () => {
    expect(docPathFromSdkPathname("/sdk/bun/plus/hono/get-started/")).toBe(
      "/get-started/",
    );
  });
});

test.describe("sdk switcher keyboard helpers", () => {
  test("moveActiveIndex does not wrap", () => {
    expect(moveActiveIndex(5, 0, -1)).toBe(0);
    expect(moveActiveIndex(5, 4, 1)).toBe(4);
    expect(moveActiveIndex(5, 2, 10)).toBe(4);
    expect(moveActiveIndex(5, 2, 1)).toBe(3);
  });

  test("typeaheadIndex matches prefixes and cycles repeated letters", () => {
    const labels = ["Astro", "Bun", "NestJS", "Next.js", "Node.js"];
    expect(typeaheadIndex(labels, 0, "n")).toBe(2);
    expect(typeaheadIndex(labels, 2, "ne")).toBe(2);
    expect(typeaheadIndex(labels, 2, "nex")).toBe(3);
    expect(typeaheadIndex(labels, 2, "nn")).toBe(3);
    expect(typeaheadIndex(labels, 3, "nn")).toBe(4);
    expect(typeaheadIndex(labels, 4, "nn")).toBe(2);
  });
});

test.describe("merged guard adapters", () => {
  test("retired language-specific keys are recognized", () => {
    expect(isMergedGuardSdkKey("claude-agent-sdk-py")).toBe(true);
    expect(isMergedGuardSdkKey("langchain-js")).toBe(true);
    expect(isMergedGuardSdkKey("claude-agent-sdk")).toBe(false);
    expect(isMergedGuardSdkKey("next-js")).toBe(false);
  });

  test("retired keys are no longer valid SDK route keys", () => {
    for (const retired of Object.keys(MERGED_GUARD_SDK_KEYS)) {
      expect(isRouteSdkKey(retired)).toBe(false);
    }
  });

  test("each retired key maps to a live guard adapter", () => {
    for (const merged of Object.values(MERGED_GUARD_SDK_KEYS)) {
      expect(isRouteSdkKey(merged)).toBe(true);
    }
  });

  test("Astro redirects cover the guard page and SDK-scoped routes", () => {
    const redirects = mergedGuardSdkAstroRedirects();
    expect(redirects["/guards/claude-agent-sdk-py"]).toBe(
      "/guards/claude-agent-sdk/",
    );
    expect(redirects["/guards/langchain-js"]).toBe("/guards/langchain/");
    expect(redirects["/sdk/claude-agent-sdk-py/get-started"]).toBe(
      "/sdk/claude-agent-sdk/get-started/",
    );
    expect(redirects["/sdk/langchain-js/guards/quick-start"]).toBe(
      "/sdk/langchain/guards/quick-start/",
    );
    expect(redirects["/sdk/strands-agents-py"]).toBe(
      "/sdk/strands-agents/get-started/",
    );
  });

  test("Vercel redirects are permanent and cover every retired key", () => {
    const redirects = mergedGuardSdkVercelRedirects();
    for (const [retired, merged] of Object.entries(MERGED_GUARD_SDK_KEYS)) {
      expect(
        redirects.find(
          (r) =>
            r.source === `/guards/${retired}` &&
            r.destination === `/guards/${merged}`,
        ),
      ).toBeDefined();
      expect(
        redirects.find(
          (r) =>
            r.source === `/sdk/${retired}/:path*` &&
            r.destination === `/sdk/${merged}/:path*`,
        ),
      ).toBeDefined();
    }
    expect(redirects.every((r) => r.permanent)).toBe(true);
  });

  test("the bare retired SDK route lands on a page that exists", () => {
    // Guard adapters have no `/sdk/:sdk/` index, so `/sdk/${merged}` is a 404.
    for (const [retired, merged] of Object.entries(MERGED_GUARD_SDK_KEYS)) {
      expect(
        mergedGuardSdkVercelRedirects().find(
          (r) => r.source === `/sdk/${retired}`,
        )?.destination,
      ).toBe(`/sdk/${merged}/get-started`);
      expect(mergedGuardSdkAstroRedirects()[`/sdk/${retired}`]).toBe(
        `/sdk/${merged}/get-started/`,
      );
    }
  });

  test("every page that accepted a retired ?f= value still redirects", () => {
    const redirects = legacyFrameworkVercelRedirects();

    // `langchain-js` was selectable on the building blocks, not just the two
    // hub pages, so those URLs have to keep working too.
    const langchainJsPaths = [
      "/ai-protection/abuse-protection",
      "/ai-protection/budget-control",
      "/ai-protection/data-loss-prevention",
      "/ai-protection/prompt-injection",
      "/content-moderation/quick-start",
      "/get-started",
      "/guards/quick-start",
      "/prompt-injection/quick-start",
      "/rate-limiting/quick-start",
      "/rate-limiting/reference",
      "/sensitive-info/quick-start",
    ];

    for (const docPath of langchainJsPaths) {
      expect(
        redirects.find(
          (r) => r.source === docPath && r.has[0]?.value === "langchain-js",
        )?.destination,
      ).toBe(`/sdk/langchain${docPath}/`);
    }

    // Every retired key has at least one `?f=` redirect.
    for (const retired of Object.keys(MERGED_GUARD_SDK_KEYS)) {
      expect(redirects.some((r) => r.has[0]?.value === retired)).toBe(true);
    }
  });
});
