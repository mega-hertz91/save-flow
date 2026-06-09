import Fastify, { FastifyRequest } from "fastify";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";

import routes from "./routes/index.js";
import { DatabasePlugin } from "./plugins/pg.plugin.js";

const fastify = Fastify({
  logger: true,
}).withTypeProvider<TypeBoxTypeProvider>();

const start = async () => {
  // Database connection

  await fastify.register(DatabasePlugin, {
    // TODO: вынести в env переменные
    user: "safeflow",
    password: "root",
    host: "127.0.0.1",
    port: 5432,
    database: "safeflow",
    max: 20, // Максимум 20 соединений в пуле
    idleTimeoutMillis: 30000,
  });

  // Include routes
  fastify.register(routes, { prefix: "/api/v1" });

  fastify.get("/health", (request) => {
    return { message: "ok" };
  });

  // Event SIGTERM
  process.on("SIGTERM", async () => {
    console.log("⏳ Получен SIGTERM. Мягко гасим инфраструктуру...");
    await fastify.close();
    await fastify.pg.end();
    process.exit(0);
  });

  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Start server
await start();
