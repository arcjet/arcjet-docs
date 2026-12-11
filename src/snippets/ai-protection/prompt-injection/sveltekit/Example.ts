import { env } from "$env/dynamic/private";
import { openai } from "@ai-sdk/openai";
import arcjet, { detectPromptInjection, shield } from "@arcjet/sveltekit";
import { error, json, type RequestEvent } from "@sveltejs/kit";
import { generateText } from "ai";

const aj = arcjet({
  key: env.ARCJET_KEY!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    // Shield protects against common web attacks such as SQL injection
    shield({ mode: "LIVE" }),
    // Detect prompt injection attacks before they reach your AI model
    detectPromptInjection({
      mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
    }),
  ],
});

export async function POST(event: RequestEvent): Promise<Response> {
  const { message } = await event.request.json().catch(() => ({}));

  if (typeof message !== "string" || message.length === 0) {
    error(400, "Message is required");
  }

  const decision = await aj.protect(event, {
    detectPromptInjectionMessage: message,
  });

  // Deny detected prompt injections, text over 128 KiB, and any other denial.
  if (decision.isDenied()) {
    if (decision.reason.isPromptInjection()) {
      console.warn("Request blocked due to prompt injection");
      error(403, "Prompt injection detected – rephrase your message");
    }
    error(403, "Forbidden");
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    console.warn("Arcjet error", decision.reason.message);
    error(503, "Service unavailable");
  }

  // Arcjet approved – call your AI provider
  const result = await generateText({
    model: openai("gpt-4o"),
    prompt: message,
  });

  return json({ text: result.text });
}
