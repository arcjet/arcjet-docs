import "jsr:@std/dotenv/load";
import arcjetNode, { tokenBucket } from "@arcjet/node";
import http from "node:http";

const arcjetKey = Deno.env.get("ARCJET_KEY");

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const arcjet = arcjetNode({
  key: arcjetKey,
  rules: [
    tokenBucket({
      capacity: 10,
      characteristics: ["userId"],
      interval: 10,
      mode: "LIVE",
      refillRate: 5,
    }),
  ],
});

const server = http.createServer(async function (
  req: http.IncomingMessage,
  res: http.ServerResponse,
) {
  // Replace `userId` with your authenticated user ID.
  const userId = "user123";
  const decision = await arcjet.protect(req, {
    requested: 5,
    userId,
  });

  if (decision.isDenied()) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello world");
  }
});

server.listen(3000);
