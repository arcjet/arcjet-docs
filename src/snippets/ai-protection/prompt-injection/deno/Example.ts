import { openai } from "@ai-sdk/openai";
import arcjet, { detectPromptInjection, shield } from "@arcjet/deno";
import { generateText } from "ai";

// Get your Arcjet key at <https://console.arcjet.com>.
// Set it as an environment variable instead of hard coding it.
const arcjetKey = Deno.env.get("ARCJET_KEY");

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const aj = arcjet({
  key: arcjetKey,
  rules: [
    // Shield protects against common web attacks such as SQL injection
    shield({ mode: "LIVE" }),
    // Detect prompt injection attacks before they reach your AI model
    detectPromptInjection({
      mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
    }),
  ],
});

Deno.serve(
  { port: 3000 },
  aj.handler(async function (request) {
    if (request.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    const { message } = await request.json().catch(() => ({}));

    if (typeof message !== "string" || message.length === 0) {
      return Response.json({ error: "Message is required" }, { status: 400 });
    }

    const decision = await aj.protect(request, {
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
  }),
);
