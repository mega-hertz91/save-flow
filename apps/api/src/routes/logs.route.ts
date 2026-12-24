import type { FastifyInstance } from "fastify";
import type { PaginationEntity, UUIDRule } from "@repo/shared-types";
import { ZodError, prettifyError } from "zod";
import { LogItemArraySchema, LogItemSchema } from "@repo/shared-types";
import { PaginationSchema, UUIDSchema, ResponseCode } from "@repo/shared-types";

export default async (fastify: FastifyInstance) => {
  fastify.get<{ Querystring: PaginationEntity }>(
    "/",
    { schema: { querystring: PaginationSchema } },
    async (request) => {
      try {
        const { limit, offset } = request.query;

        const { rows } = await fastify.pg.query(
          "SELECT * FROM transaction_logs ORDER BY created_at DESC LIMIT $1 OFFSET $2",
          [limit, offset],
        );

        const parsedRows = LogItemArraySchema.parse(rows);

        return parsedRows;
      } catch (error) {
        fastify.log.error(error);
        if (error instanceof ZodError) {
          throw new Error(prettifyError(error));
        }
        throw error;
      }
    },
  );

  fastify.get<{ Params: UUIDRule }>(
    "/:id",
    { schema: { params: UUIDSchema } },
    async (request, reply) => {
      const { id } = request.params;

      try {
        const { rows } = await fastify.pg.query(
          "SELECT * FROM transaction_logs WHERE id = $1",
          [id],
        );

        if (!rows.length) {
          reply.code(ResponseCode.NOT_FOUND);
          return "Not found";
        }

        const parsedRow = LogItemSchema.parse(rows[0]);

        return parsedRow;
      } catch (error) {
        if (error instanceof ZodError) {
          throw new Error(prettifyError(error));
        }
        return error;
      }
    },
  );
};
