import type { LogItem } from "@repo/shared-types";
import type { LogItemTuple } from "./store";
import { useCallback, useEffect } from "react";
import { Virtuoso } from "react-virtuoso";
import "./App.css";
import { debounce } from "./utils/";

import { useLogsStore, LogsStore } from "./store";

function App() {
  const logs = useLogsStore((state) => state.items);
  const setLogs = LogsStore.getState().setItems;

  const normalizedLogs = Array.from(logs.entries());

  useEffect(() => {
    let isStreaming = true;

    const startLogStream = async () => {
      try {
        const response = await fetch("/api/billing/stream");
        if (!response.body) return;

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");

        while (isStreaming) {
          const { value, done } = await reader.read();
          if (done) break;

          const rawText = decoder.decode(value);
          const lines = rawText.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const jsonStr = line.replace("data: ", "").trim();
              if (!jsonStr) continue;

              try {
                const { id, ...logItem }: LogItem = JSON.parse(jsonStr);

                setLogs([[id, logItem]]);
              } catch (e) {
                console.error("Ошибка парсинга чанка лога:", e);
              }
            }
          }
        }
      } catch (err) {
        console.error("Ошибка стриминга:", err);
      }
    };

    startLogStream();

    // При анмаунте страницы мягко закрываем стрим на клиенте
    return () => {
      isStreaming = false;
    };
  }, [setLogs]);

  const scrollHandler = useCallback((isAbottom: boolean) => {
    if (isAbottom) {
      return true; // can be 'auto' or false to avoid scrolling
    } else {
      return false;
    }
  }, []);

  return (
    <>
      <section className="container mx-auto py-4">
        <h1 className="text-4xl mb-8 relative after:inline-block after:size-2 after:rounded after:bg-green-700 after:absolute after:top-0">
          Logs
        </h1>
        <Virtuoso
          style={{ height: "calc(100vh - 12vh)" }}
          data={normalizedLogs}
          useWindowScroll
          followOutput={debounce<boolean[], boolean>(scrollHandler, 300)}
          itemContent={(_, [id, log]: LogItemTuple) => (
            <div
              className="grid grid-cols-12 gap-x-2"
              style={{
                padding: "0.5rem",
                height: "100px",
                borderBottom: `1px solid var(--border)`,
              }}
            >
              <div className="col-span-4">
                <p>
                  <strong>Transaction ID</strong>
                </p>
                <p>{id}</p>
              </div>
              <div className="col-span-2">
                <p>Amount</p>
                <p>{log.amount} USD</p>
              </div>
              <div className="col-span-2">
                <p>Status</p>
                <p className="p-1 bg-amber-100 rounded inline">{log.status}</p>
              </div>
              <div className="text-sm col-span-3">
                <p>Date: </p>
                <p>{log.created_at}</p>
              </div>
            </div>
          )}
        />
      </section>
    </>
  );
}

export default App;
