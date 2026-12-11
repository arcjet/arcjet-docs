import { PassThrough } from "node:stream";

import type { EntryContext } from "@remix-run/node";
import { createReadableStreamFromReadable } from "@remix-run/node";
// @ts-expect-error: installed in a Remix app.
import { RemixServer } from "@remix-run/react";
// @ts-expect-error: installed in a Remix app.
import { isbot } from "isbot";
import { defaults, nosecone } from "nosecone";
import { renderToPipeableStream } from "react-dom/server";
// @ts-expect-error: `app/nonce.ts` from the previous step.
import { NonceContext } from "./nonce";

const ABORT_DELAY = 5_000;

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  remixContext: EntryContext,
) {
  // Create a new nonce for every request. Remix adds it to the inline scripts
  // it renders so the `Content-Security-Policy` header allows them.
  const nonce = crypto.randomUUID();
  const { directives } = defaults.contentSecurityPolicy;
  const securityHeaders = nosecone({
    ...defaults,
    contentSecurityPolicy: {
      directives: {
        ...directives,
        scriptSrc: [...directives.scriptSrc, `'nonce-${nonce}'`],
        // Vite injects inline styles while you develop
        styleSrc:
          process.env.NODE_ENV === "development"
            ? [...directives.styleSrc, "'unsafe-inline'"]
            : directives.styleSrc,
      },
    },
  });
  for (const [name, value] of securityHeaders) {
    responseHeaders.set(name, value);
  }

  // Wait for all content to load for bots and SPA mode, stream otherwise
  const readyOption =
    isbot(request.headers.get("user-agent")) || remixContext.isSpaMode
      ? "onAllReady"
      : "onShellReady";

  return new Promise((resolve, reject) => {
    let shellRendered = false;
    const { pipe, abort } = renderToPipeableStream(
      <NonceContext.Provider value={nonce}>
        <RemixServer
          context={remixContext}
          url={request.url}
          abortDelay={ABORT_DELAY}
          nonce={nonce}
        />
      </NonceContext.Provider>,
      {
        nonce,
        [readyOption]() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);

          responseHeaders.set("Content-Type", "text/html");

          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode,
            }),
          );

          pipe(body);
        },
        onShellError(error: unknown) {
          reject(error);
        },
        onError(error: unknown) {
          responseStatusCode = 500;
          // Log streaming rendering errors from inside the shell. Don't log
          // errors encountered during initial shell rendering since they'll
          // reject and get logged in handleDocumentRequest.
          if (shellRendered) {
            console.error(error);
          }
        },
      },
    );

    setTimeout(abort, ABORT_DELAY);
  });
}
