// Navigation must still work if telemetry is blocked or the beacon queue is full.
export function sendAnalytics(payload: string) {
  try {
    if (navigator.sendBeacon?.("/api/analytics", new Blob([payload], { type: "application/json" }))) return;
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Privacy extensions can throw synchronously. Leave the customer action alone.
  }
}
