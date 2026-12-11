import { launchArcjet, moderateContent } from "@arcjet/guard";
import { cloudflareThinkContext } from "@arcjet/guard/cloudflare-think/v0";
import { Think } from "@cloudflare/think";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

// `npx wrangler types` generates `Env`. This placeholder lets the
// file type-check before that file exists.
interface Env {}

export class SupportAgent extends Think<Env> {
  getModel() {
    return "@cf/moonshotai/kimi-k2.7-code";
  }

  getSystemPrompt() {
    return "You are a support desk assistant.";
  }

  // Think has no inbound hook, so screen the text before the turn starts.
  // Pass an ID your application already owns, such as a conversation ID.
  async ask(conversationId: string, userText: string) {
    const decision = await arcjet.guard({
      label: "message.received",
      rules: [moderate(userText)],
      ...cloudflareThinkContext({ context: { sessionId: conversationId } }),
    });

    if (decision.conclusion !== "ALLOW" || decision.hasFailedOpen()) {
      throw new Error("Message did not pass content moderation");
    }

    return this.runTurn({ input: userText });
  }
}
