import { openai } from "@ai-sdk/openai";
import arcjet, { detectPromptInjection, shield } from "@arcjet/remix";
import type { ActionFunctionArgs } from "@remix-run/node";
import { generateText } from "ai";

const aj = arcjet({
  key: process.env.ARCJET_KEY!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    // Shield protects against common web attacks such as SQL injection
    shield({ mode: "LIVE" }),
    // Detect prompt injection attacks before they reach your AI model
    detectPromptInjection({
      mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
    }),
  ],
});

// The action function handles POST requests to this route.
export async function action(args: ActionFunctionArgs) {
  const { message } = await args.request.json().catch(() => ({}));

  if (typeof message !== "string" || message.length === 0) {
    return Response.json({ error: "Message is required" }, { status: 400 });
  }

  const decision = await aj.protect(args, {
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
}
