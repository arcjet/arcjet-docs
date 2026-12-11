import { launchArcjet, moderateContent } from "@arcjet/guard";
import Fastify from "fastify";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

const fastify = Fastify({ logger: true });

fastify.post<{ Body: { message: string } }>(
  "/",
  {
    // Reject a request that has no `message` string.
    schema: {
      body: {
        type: "object",
        required: ["message"],
        properties: { message: { type: "string" } },
      },
    },
  },
  async function (request, reply) {
    const decision = await arcjet.guard({
      label: "message.received",
      rules: [moderate(request.body.message)],
    });

    if (decision.reason === "ERROR") {
      return reply
        .status(503)
        .send({ error: "Content check could not complete" });
    }

    if (decision.conclusion !== "ALLOW") {
      return reply.status(400).send({ error: "Message blocked by policy" });
    }

    return reply.status(200).send({ ok: true });
  },
);

await fastify.listen({ port: 3000 });
