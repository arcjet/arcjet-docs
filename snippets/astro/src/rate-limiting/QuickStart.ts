import type { APIRoute } from "astro";
import aj, { tokenBucket } from "arcjet:client";

// Not needed in 'server' mode, see:
// https://docs.astro.build/en/guides/routing/#on-demand-dynamic-routes
export const prerender = false;

const rateLimitedAj = aj.withRule(
  // Create a token bucket rate limit. Other algorithms are supported.
  tokenBucket({
    mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
    characteristics: ["userId"], // track requests by a custom user ID
    refillRate: 5, // refill 5 tokens per interval
    interval: 10, // refill every 10 seconds
    capacity: 10, // bucket maximum capacity of 10 tokens
  }),
);

export const GET: APIRoute = async ({ request }) => {
  const userId = "user123"; // Replace with your authenticated user ID
  const decision = await rateLimitedAj.protect(request, {
    userId,
    requested: 5, // Deduct 5 tokens from the bucket
  });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    return Response.json({ error: "Too Many Requests" }, { status: 429 });
  }

  return Response.json({ message: "Hello world" });
};
