import type { FastifyInstance } from "fastify";
import logsRoute from "./logs.route.js";
import billingRoute from "./billing.route.js";

export default async (fastify: FastifyInstance): Promise<void> => {
  fastify.register(logsRoute, {
    prefix: "/logs",
  });

  fastify.register(billingRoute, {
    prefix: "/billing",
  });
};
