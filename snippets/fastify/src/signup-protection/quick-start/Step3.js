import arcjet, { protectSignup } from "@arcjet/fastify";
import Fastify from "fastify";

const aj = arcjet({
  key: process.env.ARCJET_KEY, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    protectSignup({
      email: {
        mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
        // Block emails that are disposable, invalid, or have no MX records
        deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
      },
      bots: {
        mode: "LIVE",
        // configured with a list of bots to allow from
        // https://arcjet.com/bot-list
        // "allow none" would block every detected bot. Drop "CURL"
        // once you have finished testing from the terminal.
        allow: ["CURL"],
      },
      // It would be unusual for a form to be submitted more than 5 times in 10
      // minutes from the same IP address
      rateLimit: {
        // uses a sliding window rate limit
        mode: "LIVE",
        interval: "10m", // counts requests over a 10 minute sliding window
        max: 5, // allows 5 submissions within the window
      },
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
        // We get here if the client is a bot or the rate limit has been exceeded
        return reply.status(403).send({ error: "Forbidden" });
      }
    }

    return reply.status(200).send({ message: "Valid email" });
  },
);

await fastify.listen({ port: 3000 });
