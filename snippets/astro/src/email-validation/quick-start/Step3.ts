import type { APIRoute } from "astro";
import arcjet, { validateEmail } from "arcjet:client";

// Not needed in 'server' mode, see:
// https://docs.astro.build/en/guides/routing/#on-demand-dynamic-routes
export const prerender = false;

const aj = arcjet.withRule(
  validateEmail({
    mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
    // block disposable, invalid, and email addresses with no MX records
    deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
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
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return Response.json({ message: "Valid email" });
};
