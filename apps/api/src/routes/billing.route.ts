import type { FastifyInstance, FastifyReply } from "fastify";
import type { ChargeInput, WalletEntity, LogEntity } from "@repo/shared-types";
import { EventEmitter } from "events";
import { ChargeSchema, ResponseCode } from "@repo/shared-types";

const EVENT_MANE_TRANSACTION = "new_transaction";

export default (fastify: FastifyInstance) => {
  const logEmitter = new EventEmitter();

  // Limit listeners
  logEmitter.setMaxListeners(100);

  /**
   * Operation charge
   * @returns { FastifyReply }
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
        const { rows } = await client.query<WalletEntity>(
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
        const { rows: rowsLog }: { rows: LogEntity[] } = await client.query(
          "INSERT INTO transaction_logs (wallet_id, amount, type, status, metadata) VALUES($1, $2, $3, $4, $5) RETURNING *",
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

        // Create event from SSE
        logEmitter.emit(EVENT_MANE_TRANSACTION, rowsLog.at(0));

        return { success: true, message: "Transaction completed!!!" };
      } catch (err) {
        await client.query("ROLLBACK");
        request.log.error({ err });
        throw err;
      } finally {
        // Give current pool
        client.release();
      }
    },
  );
  /**
   * SSE streaming logs
   * @returns { Stream } reply
   */
  fastify.get("/stream", async (request, reply) => {
    reply.raw.writeHead(ResponseCode.SUCCESS, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    const onTransaction = (log: LogEntity) => {
      // Формат SSE требует строгого синтаксиса: "data: JSON\n\n"
      reply.raw.write(`data: ${JSON.stringify(log)}\n\n`);
    };

    logEmitter.on(EVENT_MANE_TRANSACTION, onTransaction);

    request.raw.on("close", () => {
      logEmitter.off(EVENT_MANE_TRANSACTION, onTransaction);
      console.log("Client closet connect");
    });

    await reply;
  });
};
