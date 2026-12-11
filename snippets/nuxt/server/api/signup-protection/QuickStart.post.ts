// @ts-expect-error
// The `#arcjet` virtual module is created when using @arcjet/nuxt
import arcjetNuxt, { protectSignup } from "#arcjet";

const arcjet = arcjetNuxt({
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
      // We get here if the client is a bot or the rate limit has been exceeded
      throw createError({
        statusCode: 403,
        statusMessage: "Forbidden",
      });
    }
  }

  return { message: "Valid email" };
});
