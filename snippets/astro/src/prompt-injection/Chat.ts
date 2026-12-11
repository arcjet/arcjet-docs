import { openai } from "@ai-sdk/openai";
import aj, { detectPromptInjection, shield } from "arcjet:client";
import type { APIRoute } from "astro";
import { generateText } from "ai";

// Not needed in 'server' mode, see:
// https://docs.astro.build/en/guides/routing/#on-demand-dynamic-routes
export const prerender = false;

const chatAj = aj
  // Shield protects against common web attacks such as SQL injection
  .withRule(shield({ mode: "LIVE" }))
  // Detect prompt injection attacks before they reach your AI model
  .withRule(
    detectPromptInjection({
      mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
    }),
  );

export const POST: APIRoute = async ({ request }) => {
  const { message } = await request.json().catch(() => ({}));

  if (typeof message !== "string" || message.length === 0) {
    return Response.json({ error: "Message is required" }, { status: 400 });
  }

  const decision = await chatAj.protect(request, {
    detectPromptInjectionMessage: message,
  });

  // Deny detected prompt injections, text over 128 KiB, and any other denial.
  if (decision.isDenied()) {
    if (decision.reason.isPromptInjection()) {
      console.warn("Request blocked due to prompt injection");
      return Response.json(
        { error: "Prompt injection detected – rephrase your message" },
        { status: 403 },
      );
    }
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    console.warn("Arcjet error", decision.reason.message);
    return Response.json({ error: "Service unavailable" }, { status: 503 });
  }

  // Arcjet approved – call your AI provider
  const result = await generateText({
    model: openai("gpt-4o"),
    prompt: message,
  });

  return Response.json({ text: result.text });
};
