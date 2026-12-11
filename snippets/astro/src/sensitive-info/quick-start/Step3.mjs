import { rampart } from "@arcjet/sensitive-info-rampart";
import aj, { sensitiveInfo } from "arcjet:client";

// Render this route on demand so Arcjet can check each request.
export const prerender = false;

// The rule takes a runtime backend, so add it here with `withRule()` rather
// than in `astro.config.mjs`.
const routeAj = aj.withRule(
  sensitiveInfo({
    mode: "LIVE", // Will block requests, use "DRY_RUN" to log only
    // Detect names and email addresses. See the reference for the full list.
    deny: ["EMAIL", "GIVEN_NAME", "SURNAME"],
    // Run detection on-device with the Rampart NER model.
    backend: rampart(),
  }),
);

/** @type {import("astro").APIRoute} */
export const POST = async ({ request }) => {
  const message = await request.text();

  const decision = await routeAj.protect(request, {
    sensitiveInfoValue: message,
  });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    return Response.json(
      { error: "Bad request - sensitive information detected" },
      { status: 400 },
    );
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    return Response.json({ error: "Service unavailable" }, { status: 503 });
  }

  return Response.json({ message: "Hello world" });
};
