import { launchArcjet, moderateContent } from "@arcjet/guard";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

export default defineEventHandler(async (event) => {
  const { message } = await readBody<{ message: string }>(event);

  const decision = await arcjet.guard({
    label: "message.received",
    rules: [moderate(message)],
  });

  if (decision.reason === "ERROR") {
    throw createError({
      statusCode: 503,
      statusMessage: "Content check could not complete",
    });
  }

  if (decision.conclusion !== "ALLOW") {
    throw createError({
      statusCode: 400,
      statusMessage: "Message blocked by policy",
    });
  }

  return { ok: true };
});
