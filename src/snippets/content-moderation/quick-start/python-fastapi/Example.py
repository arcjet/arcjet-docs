import os

from arcjet.guard import ModerateContent, launch_arcjet
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

arcjet = launch_arcjet(key=os.environ["ARCJET_KEY"])
moderate = ModerateContent()

class MessageRequest(BaseModel):
    message: str

@app.post("/messages")
async def create_message(body: MessageRequest):
    decision = await arcjet.guard(
        label="message.received",
        rules=[moderate(body.message)],
    )

    if decision.reason == "ERROR":
        raise HTTPException(status_code=503, detail="Content check could not complete")

    if decision.conclusion != "ALLOW":
        raise HTTPException(
            status_code=400,
            detail="Message blocked by policy",
        )
    return {"ok": True}
