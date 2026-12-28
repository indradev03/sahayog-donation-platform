import { getCookie } from "../cookies";

const inFlight = new Map<string, Promise<unknown>>();

/**
 * Callers asking for the same resource while a request is still pending share
 * that request (navbar, sidebar and page all load the profile on mount).
 * Nothing is cached once it settles, so later calls always get fresh data.
 */
export function shareInFlight<T>(key: string, request: () => Promise<T>): Promise<T> {
  // Scoped to the session so one account never receives another's response
  const scopedKey = `${getCookie("token") ?? ""}:${key}`;

  const pending = inFlight.get(scopedKey);
  if (pending) return pending as Promise<T>;

  const promise = request().finally(() => inFlight.delete(scopedKey));
  inFlight.set(scopedKey, promise);
  return promise;
}
