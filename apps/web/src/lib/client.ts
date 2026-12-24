import z from "zod";
import type { PaginationEntity } from "@repo/shared-types";
import { LogItemSchema, LogItemArraySchema, PaginationSchema } from "../../../../packages/shared-types";

type DataPagination<T extends z.ZodType> = (config: RequestInit, params: PaginationEntity) => Promise<z.ZodSafeParseResult<z.infer<T>>>
type DataByID<T extends z.ZodType> = (config: RequestInit, id: number) => Promise<z.ZodSafeParseResult<z.infer<T>>>

export const getLogs: DataPagination<typeof LogItemArraySchema> = async (config, params) => {
  try {
    const { limit, offset } = PaginationSchema.parse(params);

    const response = await fetch(`/api/v1/logs?limit=${limit}&offset=${offset}`, config);
    if (!response.ok) {
      throw new Error(`Ошибка при получении логов: ${response.statusText}`);
    }

    const data = await response.json();
    return LogItemArraySchema.safeParse(data);
  } catch (error) {
    console.error("Ошибка при получении логов:", error);
    throw error;
  }
};

export const getLogById: DataByID<typeof LogItemSchema> = async (config, id) => {
  try {
    const response = await fetch(`/api/v1/logs/${id}`, config);
    if (!response.ok) {
      throw new Error(`Ошибка при получении лога по ID: ${response.statusText}`);
    }

    const data = await response.json();
    return LogItemSchema.safeParse(data);
  } catch (error) {
    console.error(`Ошибка при получении лога с ID ${id}:`, error);
    throw error;
  }
};
