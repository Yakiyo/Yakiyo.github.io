import { useEffect, useState } from "react";
import { LOADING, UNAVAILABLE } from "../presence/types";

const TIMEOUT_MS = 10_000;

export type Loaded<T> = { state: "loading" } | { state: "ready"; value: T } | { state: "unavailable" };

/** Runs `load` once per page load. Pass a function defined outside the component. */
export function useLoad<T>(load: (signal: AbortSignal) => Promise<T>): Loaded<T> {
  const [result, setResult] = useState<Loaded<T>>(LOADING);

  useEffect(() => {
    const abort = new AbortController();
    load(AbortSignal.any([abort.signal, AbortSignal.timeout(TIMEOUT_MS)])).then(
      (value) => {
        if (!abort.signal.aborted) setResult({ state: "ready", value });
      },
      () => {
        if (!abort.signal.aborted) setResult(UNAVAILABLE);
      },
    );
    return () => abort.abort();
  }, [load]);

  return result;
}
