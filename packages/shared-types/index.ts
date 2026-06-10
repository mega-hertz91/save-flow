import { Type, Static } from "@sinclair/typebox";

// 1. Создаем схему TypeBox
export const UserSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  email: Type.String({ format: "email" }),
  name: Type.String({ minLength: 2 }),
});

// 2. Экспортируем TypeScript-тип на основе схемы
export type User = Static<typeof UserSchema>;

export const PaginationSchema = Type.Object({
  limit: Type.Number({ minimum: 1 }),
  offset: Type.Number({ minimum: 0 }),
});

export type PaginationInput = Static<typeof PaginationSchema>;

export const ByIdSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
});

export type ByIdInput = Static<typeof ByIdSchema>;

export const ChargeSchema = Type.Object({
  userId: Type.Number(),
  amount: Type.Number({ minimum: 1 }),
});

export type ChargeInput = Static<typeof ChargeSchema>;

export interface LogItem {
  id: string;
  wallet_id: number;
  amount: number;
  type: "deposit" | "withdraw";
  status: "success" | "error";
  metadata: {
    gateway: "stripe";
    currency: "USD";
    payload_index: number;
  };
  created_at: string;
}

export interface Wallet {
  id: number;
  userId: number;
  balance: number;
  updated_at: string;
}

export const ResponseCode = {
  NOT_FOUND: 404,
  PAYMENT_REQUIRED: 402,
  SUCCESS: 200,
  CREATED: 201,
};
