export function trackEvent(event: string, payload: Record<string, unknown>) {
  console.debug("sponsored_listings_event", {
    event,
    userId: "test_merchant_001",
    timestamp: new Date().toISOString(),
    payload,
  });
}
