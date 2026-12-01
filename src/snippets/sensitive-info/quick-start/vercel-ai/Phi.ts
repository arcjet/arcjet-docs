import { launchArcjet, policyInput } from "@arcjet/guard";
import { guardTool } from "@arcjet/guard/vercel-ai/v7";
import { tool } from "ai";
import { z } from "zod";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });

// Before the agent runs: reject a note that carries PHI, so the model never
// receives it.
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

// When the agent calls the tool: stop the tool if its note carries PHI.
// The model has already read this text.
export const saveNote = guardTool(
  arcjet,
  tool({
    description: "Save a free-text note on an order",
    inputSchema: z.object({ orderId: z.string(), note: z.string() }),
    execute: async ({ orderId, note }) => ({ orderId, note }),
  }),
  {
    action: "note.saved",
    // Fails closed: if Arcjet can't complete the check, the tool doesn't run.
    // Set "allow" to run the tool anyway.
    onGuardError: "deny",
    // On a denial, tell the model how to recover.
    onDeny: () => ({
      error: "The note contains health identifiers. Remove them and retry.",
    }),
    // Arcjet's server-side detector reads the note for PHI.
    inputs: (input) => ({ note: policyInput.server.string(input.note) }),
  },
);
