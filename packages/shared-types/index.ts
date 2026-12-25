import z from "zod";

/**
 * Users entity
 */
export const UserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string().min(2).max(50),
});

export type UserEntity = z.infer<typeof UserSchema>;

/**
 * Pagination schema
 */
export const PaginationSchema = z.object({
  limit: z.union([
    z.string().min(1).default("10").transform((val) => parseInt(val, 10)),
    z.number().min(1)
  ]),
  offset: z.union([
    z.string().min(0).default("0").transform((val) => parseInt(val, 10)),
    z.number().min(0)
  ]),
});

export type PaginationEntity = z.infer<typeof PaginationSchema>;

export const CursorSchema = z.object({
  cursor: z.coerce.date(),
  limit: z.union([
    z.string().min(1).default("10").transform((val) => parseInt(val, 10)),
    z.number().min(1)
  ]),
});

export type CursorEntity = z.infer<typeof CursorSchema>;

/**
 * UUID schema
 */
export const UUIDSchema = z.object({
  id: z.uuid(),
});

export type UUIDRule = z.infer<typeof UUIDSchema>;

/**
 * Schema for charge input
 */
export const ChargeSchema = z.object({
  userId: z.number(),
  amount: z.number().min(1),
});

export type ChargeInput = z.infer<typeof ChargeSchema>;

/**
 * Schema for log item
 */
export const LogItemSchema = z.object({
  id: z.uuid(),
  wallet_id: z.number(),
  amount: z.number(),
  type: z.union([z.literal("deposit"), z.literal("withdraw")]),
  status: z.union([z.literal("success"), z.literal("failed")]),
  metadata: z.object({
    gateway: z.literal("stripe"),
    currency: z.literal("USD"),
    payload_index: z.number(),
  }),
  created_at: z.coerce.date(),
});

export const LogItemArraySchema = z.array(LogItemSchema);

export type LogEntity = z.infer<typeof LogItemSchema>;
export type LogEntityArray = z.infer<typeof LogItemArraySchema>;

/**
 * Schema walet entity
 */
export const WalletSchema = z.object({
  id: z.number(),
  userId: z.number(),
  balance: z.number(),
  updated_at: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Invalid date-time format",
  }),
});

export const WalletArraySchema = z.array(WalletSchema);

export type WalletEntity = z.infer<typeof WalletSchema>;
export type WalletEntityArray = z.infer<typeof WalletArraySchema>;

export const ResponseCode = {
  NOT_FOUND: 404,
  PAYMENT_REQUIRED: 402,
  SUCCESS: 200,
  CREATED: 201,
} as const;
