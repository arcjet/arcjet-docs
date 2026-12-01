import os

from arcjet.guard import DetectPromptInjection, launch_arcjet_sync

# CrewAI hooks are synchronous, so use launch_arcjet_sync.
arcjet = launch_arcjet_sync(key=os.environ["ARCJET_KEY"])
inbound = DetectPromptInjection()


def screen_prompt(prompt: str) -> None:
    decision = arcjet.guard(
        label="message.received",
        rules=[inbound(prompt)],
    )

    print("conclusion", decision.conclusion)
    print("reason", decision.reason)
    print("errors", decision.error_results())

    for result in decision.results:
        print("rule result", result)
