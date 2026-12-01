import { launchArcjet, moderateContent } from "@arcjet/guard";
import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export async function action({ request }: ActionFunctionArgs) {
  const { message }: { message: string } = await request.json();

  const decision = await arcjet.guard({
    label: "message.received",
    rules: [moderate(message)],
  });

  if (decision.reason === "ERROR") {
    return json({ error: "Content check could not complete" }, { status: 503 });
  }

  if (decision.conclusion !== "ALLOW") {
    return json({ error: "Message blocked by policy" }, { status: 400 });
  }

  return json({ ok: true });
}
