import arcjet, { detectBot } from "@arcjet/node";
import { isMissingUserAgent } from "@arcjet/inspect";
import http from "node:http";

const aj = arcjet({
  key: Deno.env.get("ARCJET_KEY")!, // Get your Arcjet key from https://console.arcjet.com
  rules: [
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

  for (const { reason } of decision.results) {
    if (reason.isError()) {
      // Fail open by logging the error and continuing
      console.warn("Arcjet error", reason.message);
      // You could also fail closed here for very sensitive routes
      //res.writeHead(503, { "Content-Type": "text/plain" });
      //res.end("Service unavailable");
      //return;
    }
  }

  if (decision.isDenied()) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
  } else if (decision.results.some(isMissingUserAgent)) {
    // Requests without User-Agent headers might not be identified as any
    // particular bot and could be marked as an errored result. Most
    // legitimate clients send this header, so we recommend blocking requests
    // without it.
    // See https://docs.arcjet.com/bot-protection/reference#user-agent-header
    console.warn("User-Agent header is missing");

    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Bad request");
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello world");
  }
});

server.listen(3000);
