import arcjet, { validateEmail } from "@arcjet/deno";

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

Deno.serve(
  { port: 3000 },
  aj.handler(async (req) => {
    // Get the email address from the submitted form
    const formData = await req.formData();
    const email = formData.get("email");

    if (typeof email !== "string") {
      return new Response("Email is required", { status: 400 });
    }

    const decision = await aj.protect(req, { email });
    console.log("Arcjet decision", decision);

    if (decision.isDenied()) {
      if (decision.reason.isEmail()) {
        // If the email is invalid then return an error message
        return new Response("Invalid email", { status: 400 });
      } else {
        return new Response("Forbidden", { status: 403 });
      }
    }

    return new Response("Valid email");
  }),
);
