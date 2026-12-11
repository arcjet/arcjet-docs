import arcjet, { validateEmail } from "@arcjet/node";
import http from "node:http";
import { text } from "node:stream/consumers";

const aj = arcjet({
  key: Deno.env.get("ARCJET_KEY")!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    validateEmail({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
      // block disposable, invalid, and email addresses with no MX records
      deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
    }),
  ],
});

const server = http.createServer(async function (
  req: http.IncomingMessage,
  res: http.ServerResponse,
) {
  // Get the email address from the submitted form
  const formData = new URLSearchParams(await text(req));
  const email = formData.get("email");

  if (typeof email !== "string") {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Email is required");
    return;
  }

  const decision = await aj.protect(req, { email });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    if (decision.reason.isEmail()) {
      // If the email is invalid then return an error message
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Invalid email");
    } else {
      res.writeHead(403, { "Content-Type": "text/plain" });
      res.end("Forbidden");
    }
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Valid email");
  }
});

server.listen(3000);
