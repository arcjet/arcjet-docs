import arcjet, { sensitiveInfo } from "@arcjet/deno";
import { rampart } from "@arcjet/sensitive-info-rampart";

const aj = arcjet({
  key: Deno.env.get("ARCJET_KEY")!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    sensitiveInfo({
      mode: "LIVE", // Will block requests, use "DRY_RUN" to log only
      // Detect names and email addresses. See the reference for the full list.
      deny: ["EMAIL", "GIVEN_NAME", "SURNAME"],
      // Run detection on-device with the Rampart NER model.
      backend: rampart(),
    }),
  ],
});

Deno.serve(
  { port: 3000 },
  aj.handler(async (req) => {
    const message = await req.text();

    const decision = await aj.protect(req, {
      sensitiveInfoValue: message,
    });
    console.log("Arcjet decision", decision);

    if (decision.isDenied()) {
      return new Response("Bad request - sensitive information detected", {
        status: 400,
      });
    }

    // Fail closed when Arcjet couldn't complete the check.
    if (decision.isErrored()) {
      return new Response("Service unavailable", { status: 503 });
    }

    return new Response("Hello world");
  }),
);
