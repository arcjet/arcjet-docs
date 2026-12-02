import { env } from "$env/dynamic/private";
import arcjet, { sensitiveInfo } from "@arcjet/sveltekit";
import { rampart } from "@arcjet/sensitive-info-rampart";
import { error, json, type RequestEvent } from "@sveltejs/kit";

const aj = arcjet({
  key: env.ARCJET_KEY!,
  rules: [
    sensitiveInfo({
      deny: ["EMAIL"],
      mode: "LIVE",
      backend: rampart(),
    }),
  ],
});

export async function GET(event: RequestEvent) {
  const decision = await aj.protect(event, {
    sensitiveInfoValue: await event.request.text(),
  });

  for (const { reason } of decision.results) {
    if (reason.isError()) {
      console.warn("Arcjet error", reason.message);
    }
  }

  if (decision.isErrored()) {
    // Arcjet couldn't screen the text, so fail closed.
    return error(503, { message: "Service unavailable" });
  }

  if (decision.isDenied()) {
    return error(403, { message: "You are suspicious!" });
  }

  return json({ message: "Hello world" });
}
