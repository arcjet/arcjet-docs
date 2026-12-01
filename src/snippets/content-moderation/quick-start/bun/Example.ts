import { launchArcjet, moderateContent } from "@arcjet/guard";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export default {
  port: 3000,
  fetch: async (req: Request) => {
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
  },
};
