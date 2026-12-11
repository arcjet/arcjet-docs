import { openai } from "@ai-sdk/openai";
// @ts-expect-error
// The `#arcjet` virtual module is created when using @arcjet/nuxt
import arcjetNuxt, { detectPromptInjection, shield } from "#arcjet";
import { generateText } from "ai";

const arcjet = arcjetNuxt({
  rules: [
    // Shield protects against common web attacks such as SQL injection
    shield({ mode: "LIVE" }),
    // Detect prompt injection attacks before they reach your AI model
    detectPromptInjection({
      mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
    }),
  ],
});

export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}));
  const message: unknown = body?.message;

  if (typeof message !== "string" || message.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Message is required",
    });
  }

  const decision = await arcjet.protect(event, {
    detectPromptInjectionMessage: message,
  });

  // Deny detected prompt injections, text over 128 KiB, and any other denial.
  if (decision.isDenied()) {
    if (decision.reason.isPromptInjection()) {
      console.warn("Request blocked due to prompt injection");
      throw createError({
        statusCode: 403,
        statusMessage: "Prompt injection detected – rephrase your message",
      });
    }
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
    });
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    console.warn("Arcjet error", decision.reason.message);
    throw createError({
      statusCode: 503,
      statusMessage: "Service unavailable",
    });
  }

  // Arcjet approved – call your AI provider
  const result = await generateText({
    model: openai("gpt-4o"),
    prompt: message,
  });

  return { text: result.text };
});
