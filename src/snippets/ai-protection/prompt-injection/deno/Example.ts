import { openai } from "@ai-sdk/openai";
import arcjet, { detectPromptInjection, shield } from "@arcjet/node";
import { generateText } from "ai";
import http from "node:http";
import { text } from "node:stream/consumers";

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

function sendJson(res: http.ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async function (
  req: http.IncomingMessage,
  res: http.ServerResponse,
) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  let message: unknown;
  try {
    ({ message } = JSON.parse(await text(req)));
  } catch {
    // Treat a body that isn't JSON as a missing message.
  }

  if (typeof message !== "string" || message.length === 0) {
    return sendJson(res, 400, { error: "Message is required" });
  }

  const decision = await aj.protect(req, {
    detectPromptInjectionMessage: message,
  });

  // Deny detected prompt injections, text over 128 KiB, and any other denial.
  if (decision.isDenied()) {
    if (decision.reason.isPromptInjection()) {
      console.warn("Request blocked due to prompt injection");
      return sendJson(res, 403, {
        error: "Prompt injection detected – rephrase your message",
      });
    }
    return sendJson(res, 403, { error: "Forbidden" });
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    console.warn("Arcjet error", decision.reason.message);
    return sendJson(res, 503, { error: "Service unavailable" });
  }

  // Arcjet approved – call your AI provider
  const result = await generateText({
    model: openai("gpt-4o"),
    prompt: message,
  });

  return sendJson(res, 200, { text: result.text });
});

server.listen(3000);
