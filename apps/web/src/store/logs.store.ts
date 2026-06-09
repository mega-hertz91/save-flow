import type { LogItem } from "@repo/shared-types";
import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";

type LogItemSimple = Omit<LogItem, "id">;

export type LogItemTuple = [id: string, LogItemSimple];

interface LogsStore {
  items: Map<string, LogItemSimple>;
  setItems: (items: LogItemTuple[]) => void;
}

export const LogsStore = createStore<LogsStore>((set) => ({
  items: new Map(),
  setItems: (items) =>
    set(({ items: stateItems }) => {
      const next = new Map(stateItems);

      items.forEach(([id, item]) => {
        next.set(id, item);
      });

      return { items: next };
    }),
}));

export const useLogsStore = <T>(selector: (state: LogsStore) => T) =>
  useStore(LogsStore, selector);
