import type { LogItem } from "@repo/shared-types";
import type { LogItemTuple } from "./store";
import { useEffect } from "react";
import { Virtuoso } from "react-virtuoso";
import "./App.css";

import { useLogsStore, LogsStore } from "./store";

function App() {
  const logs = useLogsStore((state) => state.items);
  const setLogs = LogsStore.getState().setItems;

  const normalizedLogs = Array.from(logs.entries());

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch("/api/logs/?limit=100&offset=0");

        if (response.ok) {
          const logs = (await response.json()) as LogItem[];
          setLogs(logs.map(({ id, ...other }) => [id, other]));
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchLogs();
  }, [setLogs]);

  return (
    <>
      <section className="container mx-auto py-4">
        <h1 className="text-4xl mb-8">Logs</h1>
        <Virtuoso
          style={{ height: "calc(100vh - 12vh)" }}
          data={normalizedLogs}
          itemContent={(_, [id, log]: LogItemTuple) => (
            <div
              style={{
                padding: "0.5rem",
                height: "50px",
                borderBottom: `1px solid var(--border)`,
              }}
            >
              <p>
                <strong>Transaction ID: {id}</strong>
              </p>
              <div>Date: {log.created_at}</div>
            </div>
          )}
        />
      </section>
    </>
  );
}

export default App;
