import Fastify from "fastify";
import { ZodTypeProvider,  serializerCompiler, validatorCompiler } from "@fastify/type-provider-zod";
import routes from "./routes/index.js";
import { DatabasePlugin, ConfigPlugin } from "./plugins/index.js";

const fastify = Fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>();

fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

const start = async () => {
  // Register config env
  await fastify.register(ConfigPlugin);

  fastify.log.info(fastify.config);

  // Database connection
  await fastify.register(DatabasePlugin, {
    user: fastify.config.DB_USER,
    password: fastify.config.DB_PASSWORD,
    host: fastify.config.DB_HOST,
    port: fastify.config.DB_PORT,
    database: fastify.config.DB_NAME,
    max: fastify.config.DB_MAX_CONNECTIONS,
    idleTimeoutMillis: fastify.config.DB_IDLE_MAX_MILLISECOND,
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
    await fastify.listen({
      port: fastify.config.PORT,
      host: fastify.config.HOST,
    });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Start server
await start();
