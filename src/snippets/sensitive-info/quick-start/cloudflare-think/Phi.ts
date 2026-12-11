import { launchArcjet, policyInput, type PolicyInputMap } from "@arcjet/guard";
import { guardHooks } from "@arcjet/guard/cloudflare-think/v0";
import { Think } from "@cloudflare/think";
import { tool } from "ai";
import { z } from "zod";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });

// Before the Think turn starts: reject a note that carries PHI, so the model
// never receives it.
export async function screenNote(userId: string, note: string) {
  const decision = await arcjet.guard({
    label: "note.saved",
    actor: userId,
    inputs: { note: policyInput.server.string(note) },
  });

  if (
    decision.conclusion !== "ALLOW" ||
    decision.policyEvaluation?.status !== "APPLIED"
  ) {
    throw new Error("The note did not pass the required PHI check");
  }
}

const saveNoteInput = z.object({ orderId: z.string(), note: z.string() });

// When the agent calls the tool: stop the tool if its note carries PHI.
// The model has already read this text.
const hooks = guardHooks(arcjet, {
  action: ({ toolName }) =>
    toolName === "save_note" ? "note.saved" : "tool.invoked",
  // Fails closed: if Arcjet can't complete the check, the tool doesn't run.
  // Set "allow" to run the tool anyway.
  onGuardError: "deny",
  // Arcjet's server-side detector reads the note for PHI.
  inputs: ({ toolName, input }): PolicyInputMap => {
    if (toolName !== "save_note") {
      return {};
    }
    const { note } = saveNoteInput.parse(input);
    return { note: policyInput.server.string(note) };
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
