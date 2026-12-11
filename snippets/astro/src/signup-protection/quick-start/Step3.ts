import type { APIRoute } from "astro";
import arcjet, { protectSignup } from "arcjet:client";

// Not needed in 'server' mode, see:
// https://docs.astro.build/en/guides/routing/#on-demand-dynamic-routes
export const prerender = false;

const aj = arcjet.withRule(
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
);

export const POST: APIRoute = async ({ request }) => {
  // Get the email address from the JSON request body
  const body = await request.json().catch(() => null);
  const email = body?.email;

  if (typeof email !== "string") {
    return Response.json({ error: "Email is required" }, { status: 400 });
  }

  const decision = await aj.protect(request, { email });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    if (decision.reason.isEmail()) {
      // If the email is invalid then return an error message
      return Response.json({ error: "Invalid email" }, { status: 400 });
    } else {
      // We get here if the client is a bot or the rate limit has been exceeded
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return Response.json({ message: "Valid email" });
};
