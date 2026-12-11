import { launchArcjet, moderateContent } from "@arcjet/guard";

const arcjet = launchArcjet({ key: Deno.env.get("ARCJET_KEY")! });
const moderate = moderateContent();

Deno.serve({ port: 3000 }, async (req) => {
  if (req.method !== "POST") {
    return new Response(null, { status: 405 });
  }

  const { message }: { message: string } = await req.json();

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
});
