import { launchArcjet, moderateContent } from "@arcjet/guard";
import { NextResponse } from "next/server";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export async function POST(req: Request) {
  const { message }: { message: string } = await req.json();

  const decision = await arcjet.guard({
    label: "message.received",
    rules: [moderate(message)],
  });

  if (decision.reason === "ERROR") {
    return NextResponse.json(
      { error: "Content check could not complete" },
      { status: 503 },
    );
  }

  if (decision.conclusion !== "ALLOW") {
    return NextResponse.json(
      { error: "Message blocked by policy" },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true });
}
