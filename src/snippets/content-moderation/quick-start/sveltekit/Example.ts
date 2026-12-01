import { launchArcjet, moderateContent } from "@arcjet/guard";
import { error, json, type RequestEvent } from "@sveltejs/kit";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export async function POST({ request }: RequestEvent) {
  const { message }: { message: string } = await request.json();

  const decision = await arcjet.guard({
    label: "message.received",
    rules: [moderate(message)],
  });

  if (decision.reason === "ERROR") {
    return error(503, "Content check could not complete");
  }

  if (decision.conclusion !== "ALLOW") {
    return error(400, "Message blocked by policy");
  }

  return json({ ok: true });
}
