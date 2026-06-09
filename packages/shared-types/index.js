import { Type } from "@sinclair/typebox";
// 1. Создаем схему TypeBox
export const UserSchema = Type.Object({
    id: Type.String({ format: "uuid" }),
    email: Type.String({ format: "email" }),
    name: Type.String({ minLength: 2 }),
});
export const PaginationSchema = Type.Object({
    limit: Type.Number({ minimum: 1 }),
    offset: Type.Number({ minimum: 0 }),
});
export const ByIdSchema = Type.Object({
    id: Type.String({ format: "uuid" }),
});
export const ChargeSchema = Type.Object({
    userId: Type.Number(),
    amount: Type.Number({ minimum: 1 }),
});
export const ResponseCode = {
    NOT_FOUND: 404,
    PAYMENT_REQUIRED: 402,
};
