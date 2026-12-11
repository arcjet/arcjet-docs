import { launchArcjet, policyInput } from "@arcjet/guard";

const arcjet = launchArcjet({ key: Deno.env.get("ARCJET_KEY")! });

// Call this before you store the note or pass it to a model.
export async function screenNote(userId: string, note: string) {
  const decision = await arcjet.guard({
    label: "note.saved",
    actor: userId,
    // Arcjet's server-side detector reads the note for PHI.
    inputs: { note: policyInput.server.string(note) },
  });

  if (
    decision.conclusion !== "ALLOW" ||
    decision.policyEvaluation?.status !== "APPLIED"
  ) {
    throw new Error("The note did not pass the required PHI check");
  }
}
