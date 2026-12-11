// @ts-expect-error
// The `#arcjet` virtual module is created when using @arcjet/nuxt
import arcjetNuxt, { validateEmail } from "#arcjet";

const arcjet = arcjetNuxt({
  rules: [
    validateEmail({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
      // block disposable, invalid, and email addresses with no MX records
      deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
    }),
  ],
});

export default defineEventHandler(async (event) => {
  // Get the email address from the request body
  const body = await readBody(event);
  const email = body?.email;

  if (typeof email !== "string") {
    throw createError({
      statusCode: 400,
      statusMessage: "Email is required",
    });
  }

  const decision = await arcjet.protect(event, { email });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    if (decision.reason.isEmail()) {
      // If the email is invalid then return an error message
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid email",
      });
    } else {
      throw createError({
        statusCode: 403,
        statusMessage: "Forbidden",
      });
    }
  }

  return { message: "Valid email" };
});
