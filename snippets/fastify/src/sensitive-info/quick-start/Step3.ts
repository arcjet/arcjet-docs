import arcjet, { sensitiveInfo } from "@arcjet/fastify";
import { rampart } from "@arcjet/sensitive-info-rampart";
import Fastify from "fastify";

// Get your Arcjet key at <https://console.arcjet.com>.
// Set it as an environment variable instead of hard coding it.
const arcjetKey = process.env.ARCJET_KEY;

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const aj = arcjet({
  key: arcjetKey,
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

const fastify = Fastify({ logger: true });

// Fastify parses `text/plain` bodies as a string.
fastify.post<{ Body: unknown }>("/", async function (request, reply) {
  if (typeof request.body !== "string") {
    return reply.status(415).send({ error: "Send the message as text/plain" });
  }

  const decision = await aj.protect(request, {
    sensitiveInfoValue: request.body,
  });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    return reply
      .status(400)
      .send({ error: "Bad request - sensitive information detected" });
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    return reply.status(503).send({ error: "Service unavailable" });
  }

  return reply.status(200).send({ message: "Hello world" });
});

await fastify.listen({ port: 3000 });
