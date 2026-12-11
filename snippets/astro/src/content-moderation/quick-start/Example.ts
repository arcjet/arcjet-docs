import { launchArcjet, moderateContent } from "@arcjet/guard";
import type { APIRoute } from "astro";

// Render this route on demand so Arcjet can check each request.
export const prerender = false;

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export const POST: APIRoute = async ({ request }) => {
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
};
