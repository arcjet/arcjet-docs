/**
 * @import { ReactNode } from "react"
 * @import { Route } from "./+types/home"
 */

import arcjet, { protectSignup } from "@arcjet/react-router";
import { data, Form } from "react-router";

// Get your Arcjet key at <https://console.arcjet.com>.
// Set it as an environment variable instead of hard coding it.
const arcjetKey = process.env.ARCJET_KEY;

if (!arcjetKey) {
  throw new Error("Cannot find `ARCJET_KEY` environment variable");
}

const aj = arcjet({
  key: arcjetKey,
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

/**
 * The action function is called for non-GET requests, which is where you
 * typically handle signup form submissions.
 *
 * @param {Route.ActionArgs} args
 */
export async function action(args) {
  const formData = await args.request.formData();
  const email = formData.get("email");

  if (typeof email !== "string") {
    return data({ error: "Email is required" }, { status: 400 });
  }

  const decision = await aj.protect(args, { email });
  console.log("Arcjet decision", decision);

  if (decision.isDenied()) {
    if (decision.reason.isEmail()) {
      // If the email is invalid then return an error message
      return data({ error: "Invalid email" }, { status: 400 });
    } else {
      // We get here if the client is a bot or the rate limit has been exceeded
      return data({ error: "Forbidden" }, { status: 403 });
    }
  }

  return { message: "Valid email" };
}

/**
 * @param {Route.ComponentProps} props
 * @returns {ReactNode}
 */
export default function Home({ actionData }) {
  return (
    <Form method="post">
      <label htmlFor="email">Email:</label>
      <input type="email" id="email" name="email" required />
      <button type="submit">Sign up</button>
      {actionData ? (
        <p>{"error" in actionData ? actionData.error : actionData.message}</p>
      ) : null}
    </Form>
  );
}
