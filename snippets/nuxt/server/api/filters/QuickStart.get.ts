// @ts-expect-error
// The `#arcjet` virtual module is created when using @arcjet/nuxt
import arcjetNuxt, { filter } from "#arcjet";

const arcjet = arcjetNuxt({
  characteristics: ['http.request.headers["user-agent"]', "ip.src"],
  rules: [
    filter({
      // This will deny any traffic using a VPN, Tor, that matches the curl
      // user agent, or that has no user agent
      deny: [
        'ip.src.vpn or ip.src.tor or lower(http.request.headers["user-agent"]) matches "curl" or len(http.request.headers["user-agent"]) eq 0',
      ],
      // Block requests with `LIVE`, use `DRY_RUN` to log only.
      mode: "LIVE",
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

  return { message: "Hello world" };
});
