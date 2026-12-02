import arcjet, { sensitiveInfo } from "@arcjet/bun";
import { rampart } from "@arcjet/sensitive-info-rampart";
import { env } from "bun";

const aj = arcjet({
  key: env.ARCJET_KEY!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    sensitiveInfo({
      deny: ["EMAIL"],
      mode: "LIVE",
      backend: rampart(),
    }),
  ],
});

export default {
  port: 3000,
  fetch: aj.handler(async (req) => {
    const decision = await aj.protect(req, {
      sensitiveInfoValue: await req.text(),
    });

    for (const { reason } of decision.results) {
      if (reason.isError()) {
        console.warn("Arcjet error", reason.message);
      }
    }

    if (decision.isErrored()) {
      // Arcjet couldn't screen the text, so fail closed.
      return new Response("Service unavailable", { status: 503 });
    }

    if (decision.isDenied()) {
      return new Response(
        "Your request contained unexpected sensitive information!",
        { status: 400 },
      );
    }

    return new Response("Hello world");
  }),
};
