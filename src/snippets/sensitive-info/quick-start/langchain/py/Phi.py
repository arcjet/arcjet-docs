import os

from arcjet.guard import launch_arcjet, server_input
from arcjet.guard.langchain import guard_tool
from langchain_core.tools import tool

arcjet = launch_arcjet(key=os.environ["ARCJET_KEY"])


# Before the agent runs: reject a note that carries PHI, so the model never
# receives it.
async def screen_note(user_id: str, note: str) -> None:
    decision = await arcjet.guard(
        label="note.saved",
        actor=user_id,
        inputs={"note": server_input.string(note)},
    )
    if (
        decision.conclusion != "ALLOW"
        or decision.policy_evaluation is None
        or decision.policy_evaluation.status != "APPLIED"
    ):
        raise RuntimeError("The note did not pass the required PHI check")


@tool
async def save_note(order_id: str, note: str) -> dict:
    """Save a free-text note on an order."""
    return {"order_id": order_id, "note": note}


# A denial reaches the model as an error result instead of ending the run.
save_note.handle_tool_error = True

# When the agent calls the tool: stop the tool if its note carries PHI.
# The model has already read this text.
save_note = guard_tool(
    guard=arcjet,
    tool=save_note,
    action="note.saved",
    # Fails closed: if Arcjet can't complete the check, the tool doesn't run.
    # Set "allow" to run the tool anyway.
    on_guard_error="deny",
    # Arcjet's server-side detector reads the note for PHI.
    inputs=lambda arguments, _config: {"note": server_input.string(arguments["note"])},
)
