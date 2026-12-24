import type { LogEntity, LogEntityArray } from "@repo/shared-types";
import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";

type LogItemSimple = Omit<LogEntity, "id">;

export type LogItemTuple = [id: string, LogItemSimple];

interface LogsStore {
  items: LogEntityArray;
  setItems: (items: LogEntityArray) => void;
}

export const LogsStore = createStore<LogsStore>((set) => ({
  items: [],
  setItems: (items) =>
    set(({ items: stateItems }) => {
      const next = [...stateItems, ...items];

      return { items: next };
    }),
}));

export const useLogsStore = <T>(selector: (state: LogsStore) => T) =>
  useStore(LogsStore, selector);
