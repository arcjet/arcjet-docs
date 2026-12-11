import arcjet, { shield } from "@arcjet/deno";

// Get your Arcjet key at <https://console.arcjet.com>.
// Set it as an environment variable instead of hard coding it.
const arcjetKey = Deno.env.get("ARCJET_KEY");

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const aj = arcjet({
  key: arcjetKey,
  rules: [
    // Shield protects your app from common attacks such as SQL injection
    shield({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
    }),
  ],
});

Deno.serve(
  { port: 3000 },
  aj.handler(async function (request) {
    const decision = await aj.protect(request);

    if (decision.isDenied()) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    return Response.json({ message: "Hello world" });
  }),
);
