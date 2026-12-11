import { defineMiddleware } from "astro:middleware";
import { nosecone } from "nosecone";

// Astro sets the `Content-Security-Policy` header, so Nosecone sets the others
const securityHeaders = nosecone({ contentSecurityPolicy: false });

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();

  for (const [name, value] of securityHeaders) {
    // Keep any header that a page already set
    if (!response.headers.has(name)) {
      response.headers.set(name, value);
    }
  }

  return response;
});
