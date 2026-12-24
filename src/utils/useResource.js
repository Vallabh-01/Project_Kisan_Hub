import { useEffect, useState } from "react";

// Keep slow responses for the previous district out of the current view.
export function useResource(url) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then(data => {
        if (!controller.signal.aborted) setResult({ url, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ url, failed: true });
      });
    return () => controller.abort();
  }, [url, attempt]);

  const retry = () => {
    setResult(null);
    setAttempt(n => n + 1);
  };
  return result?.url === url ? { ...result, retry } : { loading: true };
}
