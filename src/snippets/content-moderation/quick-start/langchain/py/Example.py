import os

from arcjet.guard import ModerateContent, launch_arcjet

arcjet = launch_arcjet(key=os.environ["ARCJET_KEY"])
moderate = ModerateContent()

async def screen_message(text: str) -> None:
    decision = await arcjet.guard(
        label="message.received",
        rules=[moderate(text)],
    )

    if decision.conclusion != "ALLOW":
        raise RuntimeError("Message did not pass content moderation")
