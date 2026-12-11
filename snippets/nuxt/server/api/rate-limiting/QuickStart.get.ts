// @ts-expect-error: the `@arcjet/nuxt` module generates the `#arcjet` virtual module.
import arcjetNuxt, { tokenBucket } from "#arcjet";

const arcjet = arcjetNuxt({
  rules: [
    // Create a token bucket rate limit. Other algorithms are supported.
    tokenBucket({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
      characteristics: ["userId"], // track requests by a custom user ID
      refillRate: 5, // refill 5 tokens per interval
      interval: 10, // refill every 10 seconds
      capacity: 10, // bucket maximum capacity of 10 tokens
    }),
  ],
});

export default defineEventHandler(async (event) => {
  const userId = "user123"; // Replace with your authenticated user ID
  const decision = await arcjet.protect(event, { userId, requested: 5 }); // Deduct 5 tokens from the bucket
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    throw createError({
      statusCode: 429,
      statusMessage: "Too Many Requests",
    });
  }

  return { message: "Hello world" };
});
