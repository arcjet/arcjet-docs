import arcjet, { detectBot, fixedWindow } from "@arcjet/node";
import http from "node:http";

const aj = arcjet({
  key: Deno.env.get("ARCJET_KEY")!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
    fixedWindow({
      mode: "LIVE",
      window: "1h",
      max: 60,
    }),
    detectBot({
      mode: "LIVE",
      allow: [], // "allow none" will block all detected bots
    }),
  ],
});

const server = http.createServer(async function (
  req: http.IncomingMessage,
  res: http.ServerResponse,
) {
  const decision = await aj.protect(req);
  console.log("Arcjet decision", decision);

  for (const result of decision.results) {
    console.log("Rule Result", result);

    if (result.reason.isRateLimit()) {
      console.log("Rate limit rule", result);
    }

    if (result.reason.isBot()) {
      console.log("Bot protection rule", result);
    }
  }

  if (decision.isDenied()) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello world");
  }
});

server.listen(3000);
