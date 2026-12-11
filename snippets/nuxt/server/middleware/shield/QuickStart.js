// @ts-expect-error: the `@arcjet/nuxt` module generates the `#arcjet` virtual module.
import arcjetNuxt, { shield } from "#arcjet";

const arcjet = arcjetNuxt({
  rules: [
    // Shield protects your app from common attacks such as SQL injection
    shield({
      mode: "LIVE", // will block requests. Use "DRY_RUN" to log only
    }),
  ],
});

export default defineEventHandler(async (event) => {
  const decision = await arcjet.protect(event);

  if (decision.isDenied()) {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
    });
  }
});
