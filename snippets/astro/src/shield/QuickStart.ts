import { defineMiddleware } from "astro:middleware";
import aj, { shield } from "arcjet:client";

const shieldAj = aj.withRule(
  // Shield protects your app from common attacks such as SQL injection
  shield({
    mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
  }),
);

export const onRequest = defineMiddleware(async (context, next) => {
  // Arcjet can be run in your middleware; however, Arcjet can only be run
  // on requests that are not prerendered.
  if (context.isPrerendered) {
    return next();
  }

  const decision = await shieldAj.protect(context.request);

  if (decision.isDenied()) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  return next();
});
