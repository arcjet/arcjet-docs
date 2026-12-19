export const main = [
  {
    label: "Get started",
    link: "/get-started",
  },
  {
    label: "Agent get started",
    link: "/agent-get-started",
  },
  {
    label: "Coding agents",
    collapsed: false,
    items: [
      {
        label: "Overview",
        link: "/coding-agents",
      },
      {
        label: "Claude Code",
        link: "/coding-agents/claude-code",
      },
      {
        label: "Grok Build (formerly Cursor)",
        link: "/coding-agents/cursor",
      },
      {
        label: "GitHub Copilot",
        link: "/coding-agents/copilot",
      },
      {
        label: "Muse Code",
        link: "/coding-agents/muse-code",
      },
      {
        label: "OpenAI Codex",
        link: "/coding-agents/codex",
      },
      {
        label: "Coding agent policies",
        link: "/coding-agents/policies",
      },
      {
        label: "Session analysis",
        link: "/coding-agents/session-analysis",
      },
      {
        label: "Hook reference",
        link: "/coding-agents/hooks",
      },
      {
        label: "Block personal accounts",
        link: "/coding-agents/block-personal-accounts",
      },
    ],
  },
  {
    label: "Shadow AI discovery",
    collapsed: false,
    items: [
      {
        label: "Overview",
        link: "/shadow-ai",
      },
      {
        label: "Deploy the endpoint agent",
        link: "/shadow-ai/deploy",
      },
      {
        label: "What Discovery collects",
        link: "/shadow-ai/data-collected",
      },
      {
        label: "OpenTelemetry and Claude Compliance",
        link: "/observe",
      },
    ],
  },
  {
    label: "Custom agents",
    collapsed: false,
    items: [
      {
        label: "Overview",
        link: "/guards",
      },
      {
        label: "Quick start",
        link: "/guards/quick-start",
      },
      {
        label: "Framework integrations",
        link: "/guards/framework-integrations",
      },
      {
        label: "Frameworks",
        collapsed: true,
        items: [
          {
            label: "Claude Agent SDK",
            link: "/guards/claude-agent-sdk",
          },
          {
            label: "Claude Managed Agents",
            link: "/guards/claude-managed-agents",
          },
          {
            label: "Cloudflare Think",
            link: "/guards/cloudflare-think",
          },
          {
            label: "CrewAI",
            link: "/guards/crewai",
          },
          {
            label: "Genkit",
            link: "/guards/genkit",
          },
          {
            label: "Google ADK",
            link: "/guards/google-adk",
          },
          {
            label: "LangChain",
            link: "/guards/langchain",
          },
          {
            label: "LangGraph",
            link: "/guards/langgraph",
          },
          {
            label: "Mastra",
            link: "/guards/mastra",
          },
          {
            label: "Microsoft Agent Framework",
            link: "/guards/microsoft-agent-framework",
          },
          {
            label: "OpenAI Agents",
            link: "/guards/openai-agents",
          },
          {
            label: "Strands Agents",
            link: "/guards/strands-agents",
          },
          {
            label: "TanStack AI",
            link: "/guards/tanstack-ai",
          },
          {
            label: "Vercel AI SDK",
            link: "/guards/vercel-ai",
          },
          {
            label: "Vercel Eve",
            link: "/guards/vercel-eve",
          },
        ],
      },
      {
        label: "Capture events",
        link: "/guards/capture",
      },
      {
        label: "Testing and reference",
        link: "/guards/reference",
      },
    ],
  },
  {
    label: "Policies",
    collapsed: false,
    items: [
      {
        label: "Policy contract",
        link: "/guards/remote-policies",
      },
      {
        label: "Write policies in Rego",
        link: "/guards/rego",
      },
      {
        label: "Policy examples",
        link: "/guards/policy-examples",
      },
      {
        label: "Threat detection",
        link: "/guards/threat-detection",
      },
      {
        label: "Author and publish",
        link: "/guards/authoring",
      },
      {
        label: "Error codes",
        link: "/guards/errors",
      },
    ],
  },
  {
    label: "AI detections",
    collapsed: false,
    items: [
      {
        label: "Prompt injection",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature prompt-injection-detection" },
            label: "Intro",
            link: "/prompt-injection",
          },
          {
            attrs: { class: "feature prompt-injection-detection" },
            label: "Quick start",
            link: "/prompt-injection/quick-start",
          },
        ],
      },
      {
        label: "Content moderation",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature content-moderation" },
            label: "Intro",
            link: "/content-moderation",
          },
          {
            attrs: { class: "feature content-moderation" },
            label: "Quick start",
            link: "/content-moderation/quick-start",
          },
          {
            attrs: { class: "feature content-moderation" },
            label: "Policy",
            link: "/content-moderation/policy",
          },
        ],
      },
      {
        label: "Sensitive information",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature sensitive-information" },
            label: "Intro",
            link: "/sensitive-info",
          },
          {
            label: "Quick start",
            link: "/sensitive-info/quick-start",
            attrs: { class: "feature sensitive-information" },
          },
          {
            label: "Entity types",
            link: "/sensitive-info/entity-types",
          },
          {
            label: "Protected health information",
            link: "/sensitive-info/phi",
          },
          {
            label: "Secrets and API keys",
            link: "/sensitive-info/secrets",
          },
          {
            label: "Reference",
            link: "/sensitive-info/reference",
          },
        ],
      },
    ],
  },
  {
    label: "Request protection",
    collapsed: false,
    items: [
      {
        label: "Bot protection",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature bot-protection" },
            label: "Intro",
            link: "/bot-protection",
          },
          {
            label: "Quick start",
            link: "/bot-protection/quick-start",
            attrs: { class: "feature bot-protection" },
          },
          {
            label: "Detect AI agents",
            link: "/bot-protection/ai-agents",
          },
          {
            label: "Block malicious bots",
            link: "/bot-protection/malicious-bots",
          },
          {
            label: "Bot IDs and categories",
            link: "/bot-protection/identifying-bots",
          },
          {
            label: "Web Bot Auth",
            link: "/bot-protection/web-bot-auth",
          },
          {
            label: "Advanced signals",
            link: "/bot-protection/advanced-signals",
          },
          {
            label: "Reference",
            link: "/bot-protection/reference",
          },
        ],
      },
      {
        label: "Rate limiting",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature rate-limiting" },
            label: "Intro",
            link: "/rate-limiting",
          },
          {
            label: "Quick start",
            link: "/rate-limiting/quick-start",
            attrs: { class: "feature rate-limiting" },
          },
          {
            label: "Algorithms",
            link: "/rate-limiting/algorithms",
          },
          {
            label: "Configuration",
            link: "/rate-limiting/configuration",
          },
          {
            label: "Reference",
            link: "/rate-limiting/reference",
          },
        ],
      },
      {
        label: "Shield WAF",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature shield-waf" },
            label: "Intro",
            link: "/shield",
          },
          {
            label: "Quick start",
            link: "/shield/quick-start",
            attrs: { class: "feature shield-waf" },
          },
          {
            label: "Reference",
            link: "/shield/reference",
          },
        ],
      },
      {
        label: "Email validation",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature email-validation" },
            label: "Intro",
            link: "/email-validation",
          },
          {
            label: "Quick start",
            link: "/email-validation/quick-start",
            attrs: { class: "feature email-validation" },
          },
          {
            label: "Reference",
            link: "/email-validation/reference",
          },
        ],
      },
      {
        label: "Signup form protection",
        collapsed: true,
        items: [
          {
            attrs: { class: "feature signup-form-protection" },
            label: "Intro",
            link: "/signup-protection",
          },
          {
            label: "Quick start",
            link: "/signup-protection/quick-start",
            attrs: { class: "feature signup-form-protection" },
          },
          {
            label: "Reference",
            link: "/signup-protection/reference",
          },
        ],
      },
      {
        collapsed: true,
        items: [
          {
            attrs: { class: "feature filters" },
            label: "Intro",
            link: "/filters",
          },
          {
            attrs: { class: "feature filters" },
            label: "Quick start",
            link: "/filters/quick-start",
          },
          {
            attrs: { class: "feature filters" },
            label: "Reference",
            link: "/filters/reference",
          },
        ],
        label: "Filters",
      },
      {
        label: "IP threat intelligence",
        link: "/ip-threat-intelligence",
      },
      {
        label: "Remote rules",
        link: "/remote-rules",
      },
    ],
  },
  {
    label: "Use cases",
    collapsed: false,
    items: [
      {
        label: "AI app protection",
        collapsed: true,
        items: [
          {
            label: "Overview",
            link: "/ai-protection",
          },
          {
            label: "Abuse protection",
            link: "/ai-protection/abuse-protection",
          },
          {
            label: "Budget control",
            link: "/ai-protection/budget-control",
          },
          {
            label: "Data loss prevention",
            link: "/ai-protection/data-loss-prevention",
          },
          {
            label: "Content safety",
            link: "/ai-protection/content-safety",
          },
          {
            label: "Prompt injection detection",
            link: "/ai-protection/prompt-injection",
          },
        ],
      },
      {
        label: "Blueprints",
        collapsed: true,
        items: [
          {
            label: "AI quota control",
            link: "/blueprints/ai-quota-control",
          },
          {
            label: "Per-user quotas",
            link: "/blueprints/per-user-quotas",
          },
          {
            label: "Feedback forms",
            link: "/blueprints/feedback-form",
          },
          {
            label: "Payment forms",
            link: "/blueprints/payment-form",
          },
          {
            label: "Malicious traffic",
            link: "/blueprints/malicious-traffic",
          },
          {
            label: "VPN and proxy detection",
            link: "/blueprints/vpn-proxy-detection",
          },
          {
            label: "IP geolocation",
            link: "/blueprints/ip-geolocation",
          },
          {
            label: "Cookie banner",
            link: "/blueprints/cookie-banner",
          },
          {
            label: "Sampling traffic",
            link: "/blueprints/sampling",
          },
          {
            label: "Custom rules",
            link: "/blueprints/defining-custom-rules",
          },
        ],
      },
      {
        label: "Auth integrations",
        collapsed: true,
        items: [
          {
            label: "Better Auth",
            link: "/integrations/better-auth",
          },
          {
            label: "Clerk",
            link: "/integrations/clerk",
          },
        ],
      },
      {
        label: "Example apps",
        link: "/examples",
      },
    ],
  },
  {
    label: "Governance frameworks",
    collapsed: false,
    items: [
      {
        label: "Overview",
        link: "/governance-frameworks",
      },
      {
        label: "OWASP Top 10 for LLM Applications",
        link: "/governance-frameworks/owasp-llm-top-10",
      },
      {
        label: "NIST AI RMF",
        link: "/governance-frameworks/nist-ai-rmf",
      },
      {
        label: "ISO/IEC 42001",
        link: "/governance-frameworks/iso-42001",
      },
      {
        label: "EU AI Act",
        link: "/governance-frameworks/eu-ai-act",
      },
      {
        label: "OSFI E-23",
        link: "/governance-frameworks/osfi-e-23",
      },
    ],
  },
  {
    label: "Tools for AI",
    collapsed: false,
    items: [
      {
        label: "Overview",
        link: "/tools-for-ai",
      },
      {
        label: "Arcjet plugin",
        link: "/arcjet-plugin",
      },
      {
        label: "Arcjet skills",
        link: "https://github.com/arcjet/skills",
        attrs: { target: "_blank", class: "external-link" },
      },
      {
        label: "MCP server",
        link: "/mcp-server",
      },
      {
        label: "CLI",
        link: "/cli",
      },
      {
        label: "llms.txt",
        link: "/llms.txt",
        attrs: { target: "_blank", class: "external-link" },
      },
      {
        label: "llms-full.txt",
        link: "/llms-full.txt",
        attrs: { target: "_blank", class: "external-link" },
      },
    ],
  },
  {
    label: "Reference",
    collapsed: false,
    items: [
      {
        label: "SDK reference",
        collapsed: true,
        items: [
          {
            label: "Astro",
            link: "/reference/astro",
          },
          {
            label: "Bun",
            link: "/reference/bun",
          },
          {
            label: "Deno",
            link: "/reference/deno",
          },
          {
            label: "Fastify",
            link: "/reference/fastify",
          },
          {
            label: "Go",
            link: "/reference/go",
          },
          {
            label: "NestJS",
            link: "/reference/nestjs",
          },
          {
            label: "Next.js",
            link: "/reference/nextjs",
          },
          {
            label: "Node.js",
            link: "/reference/nodejs",
          },
          {
            label: "Nuxt",
            link: "/reference/nuxt",
          },
          {
            label: "Python",
            link: "/reference/python",
          },
          {
            label: "React Router",
            link: "/reference/react-router",
          },
          {
            label: "Remix",
            link: "/reference/remix",
          },
          {
            label: "SvelteKit",
            link: "/reference/sveltekit",
          },
        ],
      },
      {
        label: "Environment variables",
        link: "/environment",
      },
      {
        label: "Upgrading",
        collapsed: true,
        items: [
          {
            label: "SDK migration",
            link: "/upgrading/sdk-migration",
          },
          {
            label: "Changelog",
            link: "https://blog.arcjet.com/tag/changelog/",
            attrs: { target: "_blank", class: "external-link" },
          },
        ],
      },
      {
        label: "Troubleshooting",
        link: "/troubleshooting",
      },
      {
        label: "Testing",
        link: "/testing",
      },
      {
        label: "Best practices",
        link: "/best-practices",
      },
      {
        label: "Platform",
        collapsed: true,
        items: [
          {
            label: "Architecture",
            link: "/architecture",
          },
          {
            label: "Fingerprints",
            link: "/fingerprints",
          },
          {
            label: "Regions",
            link: "/regions",
          },
          {
            label: "Limitations",
            link: "/limitations",
          },
          {
            label: "Security webhooks",
            link: "/integrations/security-webhooks",
          },
        ],
      },
    ],
  },
  {
    label: "Utilities",
    collapsed: false,
    items: [
      {
        label: "Nosecone",
        collapsed: true,
        items: [
          {
            label: "Quick start",
            link: "/nosecone/quick-start",
          },
          {
            label: "Reference",
            link: "/nosecone/reference",
          },
        ],
      },
      {
        label: "@arcjet/inspect",
        link: "/inspect",
      },
      {
        label: "@arcjet/ip",
        link: "/ip",
      },
      {
        label: "@arcjet/redact",
        collapsed: true,
        items: [
          {
            label: "Quick start",
            link: "/redact/quick-start",
          },
          {
            label: "Reference",
            link: "/redact/reference",
          },
        ],
      },
    ],
  },
  {
    label: "Info",
    collapsed: false,
    items: [
      {
        label: "Security",
        link: "/security",
      },
      {
        label: "Trust",
        link: "https://trust.arcjet.com",
        attrs: { target: "_blank", class: "external-link" },
      },
      {
        label: "Privacy",
        link: "/privacy",
      },
      {
        label: "Support",
        link: "/support",
      },
      {
        label: "Pricing",
        link: "https://arcjet.com/pricing",
        attrs: { target: "_blank", class: "external-link" },
      },
    ],
  },
];
