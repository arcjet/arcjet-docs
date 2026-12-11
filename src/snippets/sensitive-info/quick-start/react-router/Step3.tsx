import arcjet, { sensitiveInfo } from "@arcjet/react-router";
import { rampart } from "@arcjet/sensitive-info-rampart";
import type { ReactNode } from "react";
// @ts-expect-error: `react-router` generates such type files.
import type { Route } from "./+types/home";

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

export default function Home(): ReactNode {
  return <>Hello world</>;
}

// The action runs on non-GET requests, such as form submissions that might
// contain sensitive information.
export async function action(actionArguments: Route.ActionArgs): Promise<null> {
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
