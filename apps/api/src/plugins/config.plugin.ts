import fp from "fastify-plugin";
import { FastifyInstance } from "fastify";
import fastifyEnv from "@fastify/env";
import { Type, Static } from "@sinclair/typebox";

const ConfigSchema = Type.Object({
  PORT: Type.Number({ default: 8080 }),
  HOST: Type.String({ default: "0.0.0.0" }),
  DB_USER: Type.String({ minLength: 1 }),
  DB_PASSWORD: Type.String({ minLength: 1 }),
  DB_NAME: Type.String({ minLength: 1 }),
  DB_HOST: Type.String({ minLength: 1 }),
  DB_PORT: Type.Number({ default: 5432 }),
  DB_MAX_CONNECTIONS: Type.Number({ default: 20 }),
  DB_IDLE_MAX_MILLISECOND: Type.Number({ default: 30000 }),
});

type ConfigType = Static<typeof ConfigSchema>;

export const ConfigPlugin = fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyEnv, {
    schema: ConfigSchema,
    dotenv: true,
  });
});

declare module "fastify" {
  interface FastifyInstance {
    config: ConfigType;
  }
}
