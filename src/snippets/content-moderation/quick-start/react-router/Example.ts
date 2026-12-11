import { launchArcjet, moderateContent } from "@arcjet/guard";
// @ts-expect-error: `react-router` generates such type files.
import type { Route } from "./+types/messages";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export async function action({ request }: Route.ActionArgs) {
  const { message }: { message: string } = await request.json();

  const decision = await arcjet.guard({
    label: "message.received",
    rules: [moderate(message)],
  });

  if (decision.reason === "ERROR") {
    return Response.json(
      { error: "Content check could not complete" },
      { status: 503 },
    );
  }

  if (decision.conclusion !== "ALLOW") {
    return Response.json(
      { error: "Message blocked by policy" },
      { status: 400 },
    );
  }

  return Response.json({ ok: true });
}
