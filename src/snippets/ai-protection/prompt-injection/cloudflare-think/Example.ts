import { launchArcjet, detectPromptInjection } from "@arcjet/guard";
import { cloudflareThinkContext } from "@arcjet/guard/cloudflare-think/v0";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const inbound = detectPromptInjection();

// Call this before you start the Think turn, for example before `chat()`
// or `submitMessages()`.
export async function screenPrompt(conversationId: string, userText: string) {
  const appContext = { sessionId: conversationId };
  const decision = await arcjet.guard({
    label: "message.received",
    rules: [inbound(userText)],
    ...cloudflareThinkContext({ context: appContext }),
  });

  // Deny detected prompt injections, text over 128 KiB, and checks that
  // Arcjet couldn't complete.
  if (decision.conclusion !== "ALLOW" || decision.hasFailedOpen()) {
    throw new Error("Prompt did not pass the security check");
  }
}
