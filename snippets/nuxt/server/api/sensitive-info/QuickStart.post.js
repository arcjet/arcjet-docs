// @ts-expect-error
// The `#arcjet` virtual module is created when using @arcjet/nuxt
import arcjetNuxt, { sensitiveInfo } from "#arcjet";
import { rampart } from "@arcjet/sensitive-info-rampart";

const arcjet = arcjetNuxt({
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

export default defineEventHandler(async (event) => {
  const message = (await readRawBody(event)) ?? "";

  const decision = await arcjet.protect(event, {
    sensitiveInfoValue: message,
  });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad request - sensitive information detected",
    });
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service unavailable",
    });
  }

  return { message: "Hello world" };
});
