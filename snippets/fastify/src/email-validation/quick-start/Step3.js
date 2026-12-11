import arcjet, { validateEmail } from "@arcjet/fastify";
import Fastify from "fastify";

const aj = arcjet({
  key: process.env.ARCJET_KEY, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    validateEmail({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
      // block disposable, invalid, and email addresses with no MX records
      deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
    }),
  ],
});

const fastify = Fastify({ logger: true });

fastify.post(
  "/",
  {
    // Fastify rejects requests whose body doesn't match this schema
    schema: {
      body: {
        type: "object",
        properties: { email: { type: "string" } },
        required: ["email"],
      },
    },
  },
  async (request, reply) => {
    const { email } = /** @type {{ email: string }} */ (request.body);

    const decision = await aj.protect(request, { email });
    console.log("Arcjet decision", decision);

    if (decision.isDenied()) {
      if (decision.reason.isEmail()) {
        // If the email is invalid then return an error message
        return reply.status(400).send({ error: "Invalid email" });
      } else {
        return reply.status(403).send({ error: "Forbidden" });
      }
    }

    return reply.status(200).send({ message: "Valid email" });
  },
);

await fastify.listen({ port: 3000 });
