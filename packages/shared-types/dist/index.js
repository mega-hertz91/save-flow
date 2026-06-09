import { Type } from "@sinclair/typebox";
// 1. Создаем схему TypeBox
export const UserSchema = Type.Object({
    id: Type.String({ format: "uuid" }),
    email: Type.String({ format: "email" }),
    name: Type.String({ minLength: 2 }),
});
export const PaginationSchema = Type.Object({
    limit: Type.Number({ minimum: 1 }),
    offset: Type.Number({ minimum: 1 }),
});
