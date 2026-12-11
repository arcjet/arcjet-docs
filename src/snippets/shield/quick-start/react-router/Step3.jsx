/**
 * @import { ReactNode } from "react"
 * @import { Route } from "../routes/+types/home"
 */

import arcjet, { shield } from "@arcjet/react-router";

// Get your Arcjet key at <https://console.arcjet.com>.
// Set it as an environment variable instead of hard coding it.
const arcjetKey = process.env.ARCJET_KEY;

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const aj = arcjet({
  key: arcjetKey,
  rules: [
    // Shield protects your app from common attacks such as SQL injection
    shield({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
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
  const decision = await aj.protect(loaderArguments);

  if (decision.isDenied()) {
    throw new Response("Forbidden", { status: 403 });
  }
}
