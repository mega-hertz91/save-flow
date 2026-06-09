import { type FastifyInstance, type FastifyPluginAsync } from "fastify";
import { Pool, type PoolConfig } from "pg";
import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyInstance {
    pg: Pool;
  }
}

const pgPlugin: FastifyPluginAsync<PoolConfig> = async (
  fastify: FastifyInstance,
  options: PoolConfig,
): Promise<void> => {
  // Create new pool
  const ClientPG = new Pool(options);

  // Event handler from reload db, and micro time connection abort
  ClientPG.on("error", (err) => fastify.log.error({ err }));

  try {
    const client = await ClientPG.connect();
    fastify.log.info("Connection successful");
    client.release();
  } catch (err) {
    fastify.log.error("Connection failed");
    throw err;
  }

  fastify.addHook("onClose", async () => {
    await ClientPG.end();
    fastify.log.info("PostgreSQL pool closed");
  });

  fastify.decorate("pg", ClientPG);
};

export const DatabasePlugin = fp(pgPlugin, {
  name: "api-postgres",
});
