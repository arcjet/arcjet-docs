/**
 * @import { ReactNode } from "react"
 * @import { Route } from "./+types/home"
 */

import arcjet, { sensitiveInfo } from "@arcjet/react-router";
import { rampart } from "@arcjet/sensitive-info-rampart";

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

/**
 * @returns {ReactNode}
 */
export default function Home() {
  return <>Hello world</>;
}

/**
 * The action runs on non-GET requests, such as form submissions that might
 * contain sensitive information.
 *
 * @param {Route.ActionArgs} actionArguments
 * @returns {Promise<null>}
 */
export async function action(actionArguments) {
  const decision = await aj.protect(actionArguments, {
    sensitiveInfoValue: await actionArguments.request.text(),
  });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    throw new Response("Bad request - sensitive information detected", {
      status: 400,
    });
  }

  // Fail closed when Arcjet couldn't complete the check.
  if (decision.isErrored()) {
    throw new Response("Service unavailable", { status: 503 });
  }

  return null;
}
