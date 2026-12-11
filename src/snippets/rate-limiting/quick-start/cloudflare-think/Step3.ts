import { launchArcjet, tokenBucket } from "@arcjet/guard";
import { guardHooks } from "@arcjet/guard/cloudflare-think/v0";
import { Think } from "@cloudflare/think";
import { tool } from "ai";
import { z } from "zod";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });

const lookupLimit = tokenBucket({
  bucket: "lookups",
  refillRate: 5,
  intervalSeconds: 10,
  maxTokens: 10,
});

const lookupOrderInput = z.object({ orderId: z.string() });

const hooks = guardHooks(arcjet, {
  action: "order.looked-up",
  rules: ({ toolName, input }) => {
    if (toolName !== "lookup_order") {
      return [];
    }
    const { orderId } = lookupOrderInput.parse(input);
    return [lookupLimit({ key: orderId, requested: 5 })];
  },
});

// `npx wrangler types` generates `Env`. This placeholder lets the
// file type-check before that file exists.
interface Env {}

export class OrderAgent extends Think<Env> {
  getModel() {
    return "@cf/moonshotai/kimi-k2.7-code";
  }

  getSystemPrompt() {
    return "Look up orders with lookup_order.";
  }

  getTools() {
    return {
      lookup_order: tool({
        description: "Look up an order by ID",
        inputSchema: lookupOrderInput,
        execute: ({ orderId }) => ({ orderId, status: "shipped" }),
      }),
    };
  }

  beforeToolCall = hooks.beforeToolCall;
}
