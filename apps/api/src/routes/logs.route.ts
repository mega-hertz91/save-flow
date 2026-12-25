import type { FastifyInstance } from "fastify";
import type { PaginationEntity, UUIDRule, CursorEntity } from "@repo/shared-types";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { ZodError, prettifyError } from "zod";
import { LogItemArraySchema, LogItemSchema,  PaginationSchema, UUIDSchema, CursorSchema } from "@repo/shared-types";

export default async (fastify: FastifyInstance) => {
  fastify.get<{ Querystring: CursorEntity }>(
    "/",
    { schema: { querystring: CursorSchema } },
    async (request) => {
      try {
        const { limit, cursor } = request.query;

        const { rows } = await fastify.pg.query(
          "SELECT * FROM transaction_logs WHERE created_at < $2 ORDER BY created_at DESC LIMIT $1",
          [limit, cursor],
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
          reply.code(StatusCodes.NOT_FOUND);
          return ReasonPhrases.NOT_FOUND;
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
