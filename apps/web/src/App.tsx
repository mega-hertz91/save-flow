import { ZodError, prettifyError } from "zod";
import { useEffect, useState, useTransition } from "react";
import { Virtuoso } from "react-virtuoso";
import "./App.css";
// import { debounce } from "./utils/";
import { getLogs } from "./lib/client";
import { useLogsStore, LogsStore } from "./store";

const LIMIT = 15;

const Footer = () => {
  return (
    <div className="flex justify-center items-center p-4">
      <p className="text-sm text-gray-500">Loading more logs...</p>
    </div>
  );
}

function App() {
  const [success, setSuccess] = useState(true);
  const [limit, setLimit] = useState(LIMIT);
  const [offset, setOffset] = useState(0);
  const logs = useLogsStore((state) => state.items);
  const setLogs = LogsStore.getState().setItems;
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const abortController = new AbortController();

    const fetchLogs = async () => {
      try {
        const { data, success } = await getLogs({ method: "GET", signal: abortController.signal
        }, { limit, offset });

        if (!success) return;
        setSuccess(success);

        setLogs(data);
      } catch (error) {
        if (error instanceof ZodError) {
          console.error("Ошибка валидации данных:", prettifyError(error));
        }
        console.error("Ошибка при получении логов:", error);
        setSuccess(false);
      }
    }

    startTransition(async () => {
      await fetchLogs();
    })


    // При анмаунте страницы мягко закрываем стрим на клиенте
    return () => {
      abortController.abort('Component unmounted, aborting fetch request');
    };
  }, [limit, offset, setLogs]);

  // const scrollHandler = useCallback((isAbottom: boolean) => {
  //   if (isAbottom) {
  //     return true; // can be 'auto' or false to avoid scrolling
  //   } else {
  //     return false;
  //   }
  // }, []);

  if (!success) {
    return (
      <section className="container mx-auto py-4">
        <h1 className="text-4xl mb-8 relative after:inline-block after:size-2 after:rounded after:bg-green-700 after:absolute after:top-0">
          Logs
        </h1>
        <p>Failed to fetch logs</p>
      </section>
    );
  }

  return (
    <>
      <section className="container mx-auto py-4">
        <h1 className="text-4xl mb-8 relative after:inline-block after:size-2 after:rounded after:bg-green-700 after:absolute after:top-0">
          Logs
        </h1>
        <Virtuoso
          style={{ height: "calc(100vh - 12vh)" }}
          data={logs}
          useWindowScroll
          context={{ isPending }}
          endReached={() => {
            setLimit((prevLimit) => prevLimit + LIMIT);
            setOffset((prevOffset) => prevOffset + LIMIT);
          }}
          components={{ Footer }}
          itemContent={(_, item) => (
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
                <p>{item.id}</p>
              </div>
              <div className="col-span-2">
                <p>Amount</p>
                <p>{item.amount} USD</p>
              </div>
              <div className="col-span-2">
                <p>Status</p>
                <p className="p-1 bg-amber-100 rounded inline">{item.status}</p>
              </div>
              <div className="col-span-4">
                <p>Date:</p>
                <p className="p-1">{String(item.created_at)}</p>
              </div>
            </div>
          )}

        />
      </section>
    </>
  );
}

export default App;
