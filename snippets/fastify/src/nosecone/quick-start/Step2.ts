import Fastify from "fastify";
import { nosecone } from "nosecone";

const fastify = Fastify({ logger: true });

// Set the Nosecone security headers on every response. A route can still
// override a header with `reply.header()`.
fastify.addHook("onRequest", async (request, reply) => {
  reply.headers(Object.fromEntries(nosecone()));
});

fastify.get("/", async (request, reply) => {
  return reply.type("text/plain").send("Hello world");
});

await fastify.listen({ port: 3000 });
