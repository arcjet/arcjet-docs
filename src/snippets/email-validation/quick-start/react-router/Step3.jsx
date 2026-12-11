/**
 * @import { ReactNode } from "react"
 * @import { Route } from "./+types/home"
 */

import arcjet, { validateEmail } from "@arcjet/react-router";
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
    validateEmail({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
      // block disposable, invalid, and email addresses with no MX records
      deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
    }),
  ],
});

/**
 * The action function is called for non-GET requests, which is where you
 * typically handle form submissions that might contain an email address.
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
      return data({ error: "Invalid email" }, { status: 400 });
    } else {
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
      <button type="submit">Submit</button>
      {actionData ? (
        <p>{"error" in actionData ? actionData.error : actionData.message}</p>
      ) : null}
    </Form>
  );
}
