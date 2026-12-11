import { launchArcjet, localDetectSensitiveInfo } from "@arcjet/guard";
import { guardHooks } from "@arcjet/guard/cloudflare-think/v0";
import { Think } from "@cloudflare/think";
import { tool } from "ai";
import { z } from "zod";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });

// Workers can't load the Rampart model, so this rule uses the built-in
// WebAssembly detector, which detects these four types.
const detectPii = localDetectSensitiveInfo({
  deny: ["EMAIL", "PHONE_NUMBER", "IP_ADDRESS", "CREDIT_CARD_NUMBER"],
});

const saveNoteInput = z.object({ orderId: z.string(), note: z.string() });

const hooks = guardHooks(arcjet, {
  action: ({ toolName }) =>
    toolName === "save_note" ? "note.saved" : "tool.invoked",
  // Scan the free-text note. The order ID has no personal information.
  rules: ({ toolName, input }) => {
    if (toolName !== "save_note") {
      return [];
    }
    const { note } = saveNoteInput.parse(input);
    return [detectPii(note)];
  },
});

// `npx wrangler types` generates `Env`. This placeholder lets the
// file type-check before that file exists.
interface Env {}

export class NotesAgent extends Think<Env> {
  getModel() {
    return "@cf/moonshotai/kimi-k2.7-code";
  }

  getSystemPrompt() {
    return "Save notes on orders with save_note.";
  }

  getTools() {
    return {
      save_note: tool({
        description: "Save a free-text note on an order",
        inputSchema: saveNoteInput,
        execute: async ({ orderId, note }) => ({ orderId, note }),
      }),
    };
  }

  beforeToolCall = hooks.beforeToolCall;
}
