import { defaults, nosecone } from "nosecone";

// Matches inline `<script>` elements, which have no `src` attribute
const inlineScript = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;

async function sha256(content: string) {
  const data = new TextEncoder().encode(content);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

export default defineNitroPlugin((nitroApp) => {
  // Set the Nosecone security headers on every response
  nitroApp.hooks.hook("request", (event) => {
    setResponseHeaders(event, Object.fromEntries(nosecone()));
  });

  // Nuxt adds inline scripts to each page that it renders. Allow exactly
  // those scripts by their hash so the rest of the policy stays strict.
  nitroApp.hooks.hook("render:html", async (html, { event }) => {
    const hashes: `'sha256-${string}'`[] = [];
    for (const chunk of [...html.head, ...html.bodyAppend]) {
      for (const [, content = ""] of chunk.matchAll(inlineScript)) {
        hashes.push(`'sha256-${await sha256(content)}'`);
      }
    }

    const { directives } = defaults.contentSecurityPolicy;
    const securityHeaders = nosecone({
      ...defaults,
      contentSecurityPolicy: {
        directives: {
          ...directives,
          scriptSrc: [...directives.scriptSrc, ...hashes],
          // Vite injects inline styles while you develop
          styleSrc: import.meta.dev
            ? [...directives.styleSrc, "'unsafe-inline'"]
            : directives.styleSrc,
        },
      },
    });
    setResponseHeaders(event, Object.fromEntries(securityHeaders));
  });
});
