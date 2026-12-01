import os

from arcjet.guard import launch_arcjet, server_input
from fastapi import HTTPException

arcjet = launch_arcjet(key=os.environ["ARCJET_KEY"])


# Call this before you store the note or pass it to a model.
async def screen_note(user_id: str, note: str) -> None:
    decision = await arcjet.guard(
        label="note.saved",
        actor=user_id,
        # Arcjet's server-side detector reads the note for PHI.
        inputs={"note": server_input.string(note)},
    )
    if decision.conclusion == "DENY" and decision.reason != "ERROR":
        raise HTTPException(403, "Note blocked by policy")
    if (
        decision.conclusion != "ALLOW"
        or decision.policy_evaluation is None
        or decision.policy_evaluation.status != "APPLIED"
    ):
        raise HTTPException(503, "The note did not pass the required PHI check")
