/**
 * @import { ReactNode } from "react"
 * @import { Route } from "../routes/+types/home"
 */

import arcjet, { tokenBucket } from "@arcjet/react-router";

// Get your Arcjet key at <https://console.arcjet.com>.
// Set it as an environment variable instead of hard coding it.
const arcjetKey = process.env.ARCJET_KEY;

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const aj = arcjet({
  key: arcjetKey,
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

/**
 * @returns {ReactNode}
 */
export default function Home() {
  return <>Hello world</>;
}

/**
 * @param {Route.LoaderArgs} loaderArguments
 * @returns {Promise<undefined>}
 */
export async function loader(loaderArguments) {
  const userId = "user123"; // Replace with your authenticated user ID
  const decision = await aj.protect(loaderArguments, { userId, requested: 5 }); // Deduct 5 tokens from the bucket
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    throw new Response("Too Many Requests", { status: 429 });
  }
}
