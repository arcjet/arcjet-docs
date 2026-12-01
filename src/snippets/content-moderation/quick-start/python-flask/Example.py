import os

from arcjet.guard import ModerateContent, launch_arcjet_sync
from flask import Flask, jsonify, request

app = Flask(__name__)

arcjet = launch_arcjet_sync(key=os.environ["ARCJET_KEY"])
moderate = ModerateContent()

@app.post("/messages")
def create_message():
    text = request.get_json()["message"]
    decision = arcjet.guard(
        label="message.received",
        rules=[moderate(text)],
    )

    if decision.reason == "ERROR":
        return jsonify(error="Content check could not complete"), 503

    if decision.conclusion != "ALLOW":
        return jsonify(
            error="Message blocked by policy"
        ), 400
    return jsonify(ok=True)
