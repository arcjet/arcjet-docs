import arcjet, { protectSignup } from "@arcjet/node";
import http from "node:http";
import { text } from "node:stream/consumers";

const aj = arcjet({
  key: Deno.env.get("ARCJET_KEY")!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    protectSignup({
      email: {
        mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
        // Block emails that are disposable, invalid, or have no MX records
        deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
      },
      bots: {
        mode: "LIVE",
        // configured with a list of bots to allow from
        // https://arcjet.com/bot-list
        // "allow none" would block every detected bot. Drop "CURL"
        // once you have finished testing from the terminal.
        allow: ["CURL"],
      },
      // It would be unusual for a form to be submitted more than 5 times in 10
      // minutes from the same IP address
      rateLimit: {
        // uses a sliding window rate limit
        mode: "LIVE",
        interval: "10m", // counts requests over a 10 minute sliding window
        max: 5, // allows 5 submissions within the window
      },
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
      // We get here if the client is a bot or the rate limit has been exceeded
      res.writeHead(403, { "Content-Type": "text/plain" });
      res.end("Forbidden");
    }
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Valid email");
  }
});

server.listen(3000);
