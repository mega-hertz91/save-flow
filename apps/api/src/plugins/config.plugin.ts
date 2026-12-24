import fp from "fastify-plugin";
import { FastifyInstance } from "fastify";
import fastifyEnv from "@fastify/env";
import z from "zod";

/**
 * Сехма для конфигурации приложения API
 */
const configSchema = z.object({
  PORT: z.number().default(3000),
  HOST: z.string().default("0.0.0.0"),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  DB_HOST: z.string().min(1),
  DB_PORT: z.number().default(5432),
  DB_MAX_CONNECTIONS: z.number().default(20),
  DB_IDLE_MAX_MILLISECOND: z.number().default(30000),
});

type ConfigType = z.infer<typeof configSchema>;

export const ConfigPlugin = fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyEnv, {
    confKey: "config",
    schema: z.toJSONSchema(configSchema, { target: 'draft-7' }),
    dotenv: true,
  });
});

declare module "fastify" {
  interface FastifyInstance {
    config: ConfigType;
  }
}
