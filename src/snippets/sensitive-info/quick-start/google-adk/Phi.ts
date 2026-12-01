import { launchArcjet, policyInput } from "@arcjet/guard";
import type { PolicyInputMap } from "@arcjet/guard";
import { guardPlugin } from "@arcjet/guard/google-adk/v2";
import { FunctionTool, InMemoryRunner, LlmAgent } from "@google/adk";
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

const saveNoteInput = z.object({
  orderId: z.string(),
  note: z.string(),
});

const saveNote = new FunctionTool({
  name: "save_note",
  description: "Save a free-text note on an order",
  parameters: saveNoteInput,
  execute: ({ orderId, note }) => ({ orderId, note }),
});

const agent = new LlmAgent({
  name: "support_agent",
  model: "gemini-flash-latest",
  instruction: "Save the note the user dictates.",
  tools: [saveNote],
});

// When the agent calls `save_note`: stop the tool if its note carries PHI.
// The model has already read this text. The plugin gates every tool, so
// select the PHI policy only for `save_note`.
export const runner = new InMemoryRunner({
  agent,
  appName: "support",
  plugins: [
    guardPlugin(arcjet, {
      action: ({ toolName }) =>
        toolName === "save_note" ? "note.saved" : "tool.invoked",
      // Fails closed: if Arcjet can't complete the check, the tool doesn't run.
      // Set "allow" to run the tool anyway.
      onGuardError: "deny",
      // On a denial, the model receives the denial as the tool result.
      inputs: ({ toolName, input }): PolicyInputMap => {
        if (toolName !== "save_note") {
          return {};
        }
        const { note } = saveNoteInput.parse(input);
        // Arcjet's server-side detector reads the note for PHI.
        return { note: policyInput.server.string(note) };
      },
    }),
  ],
});
