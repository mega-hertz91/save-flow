import type { FastifyInstance } from "fastify";
import type { PaginationInput, ByIdInput, LogItem } from "@repo/shared-types";
import { PaginationSchema, ByIdSchema, ResponseCode } from "@repo/shared-types";

export default async (fastify: FastifyInstance) => {
  /**
   * Get All logs with pagination
   * @param { number } limit
   * @param { number } offset
   * @returns { LogItem[] }
   */
  fastify.get<{ Querystring: PaginationInput }>(
    "/",
    { schema: { querystring: PaginationSchema } },
    async (request): Promise<LogItem[]> => {
      const { limit, offset } = request.query;

      const { rows } = await fastify.pg.query<LogItem>(
        "SELECT * FROM transaction_logs ORDER BY created_at DESC LIMIT $1 OFFSET $2",
        [limit, offset],
      );

      return rows;
    },
  );
  /**
   * Get log by ID
   * @param { number } id
   * @returns { LogItem }
   */
  fastify.get<{ Params: ByIdInput }>(
    "/:id",
    { schema: { params: ByIdSchema } },
    async (request, reply) => {
      const { id } = request.params;

      const { rows } = await fastify.pg.query(
        "SELECT * FROM transaction_logs WHERE id = $1",
        [id],
      );

      if (!rows.length) {
        reply.code(ResponseCode.NOT_FOUND);
        return "Not found";
      }

      return rows.at(0);
    },
  );
};
