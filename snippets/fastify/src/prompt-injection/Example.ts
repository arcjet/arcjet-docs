import { openai } from "@ai-sdk/openai";
import arcjet, { detectPromptInjection, shield } from "@arcjet/fastify";
import { generateText } from "ai";
import Fastify from "fastify";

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

const fastify = Fastify({ logger: true });

fastify.post<{ Body: { message?: unknown } }>(
  "/chat",
  async (request, reply) => {
    const message = request.body?.message;

    if (typeof message !== "string" || message.length === 0) {
      return reply.status(400).send({ error: "Message is required" });
    }

    const decision = await aj.protect(request, {
      detectPromptInjectionMessage: message,
    });

    // Deny detected prompt injections, text over 128 KiB, and any other denial.
    if (decision.isDenied()) {
      if (decision.reason.isPromptInjection()) {
        console.warn("Request blocked due to prompt injection");
        return reply
          .status(403)
          .send({ error: "Prompt injection detected – rephrase your message" });
      }
      return reply.status(403).send({ error: "Forbidden" });
    }

    // Fail closed when Arcjet couldn't complete the check.
    if (decision.isErrored()) {
      console.warn("Arcjet error", decision.reason.message);
      return reply.status(503).send({ error: "Service unavailable" });
    }

    // Arcjet approved – call your AI provider
    const result = await generateText({
      model: openai("gpt-4o"),
      prompt: message,
    });

    return reply.send({ text: result.text });
  },
);

await fastify.listen({ port: 3000 });
