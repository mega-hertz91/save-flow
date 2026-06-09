import type { FastifyInstance } from "fastify";
import type { ChargeInput, Wallet, LogItem } from "@repo/shared-types";
import { ChargeSchema, ResponseCode } from "@repo/shared-types";

export default (fastify: FastifyInstance) => {
  /**
   * Operation charge
   */
  fastify.post<{ Body: ChargeInput }>(
    "/charge",
    { schema: { body: ChargeSchema } },
    async (request, reply) => {
      const { amount, userId } = request.body;

      // Take one pool for transaction
      const client = await fastify.pg.connect();

      try {
        // Start transaction
        await client.query("BEGIN");

        // Blocking string for transaction
        const { rows } = await client.query<Wallet>(
          "SELECT * FROM wallets WHERE user_id = $1 FOR UPDATE",
          [userId],
        );

        const currentWallet = rows.at(0);

        if (!currentWallet) {
          reply.code(ResponseCode.NOT_FOUND);
          throw new Error("Wallet is not found");
        }

        if (currentWallet.balance - amount <= 0) {
          reply.code(ResponseCode.PAYMENT_REQUIRED);
          throw new Error("Insufficient funds to write off");
        }

        await client.query(
          "UPDATE wallets SET balance = balance - $1 WHERE id = $2",
          [amount, currentWallet.id],
        );

        // TODO: сделать автоматическую генерацию строки полей и значений, так же сделать тип для кортежа вставки
        await client.query<LogItem>(
          "INSERT INTO transaction_logs (wallet_id, amount, type, status, metadata) VALUES($1, $2, $3, $4, $5)",
          [
            currentWallet.id,
            amount,
            "deposit",
            "success",
            {
              gateway: "stripe",
              currency: "USD",
              payload_index: 0,
            },
          ],
        );

        // Commit transaction
        await client.query("COMMIT");

        return { success: true, message: "Transaction completed!!!" };
      } catch (err) {
        await client.query("ROLLBACK");
        request.log.error({ err });
        throw err;
      } finally {
        // Give current pool
        await client.release();
      }
    },
  );
};
