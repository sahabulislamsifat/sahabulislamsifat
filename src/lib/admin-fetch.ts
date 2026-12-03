export interface AdminFetchOptions {
  method?: string;
  headers?: HeadersInit;
  body?: unknown;
  timeoutMs?: number;
  signal?: AbortSignal;
  redirectOnUnauthorized?: boolean;
}

export type AdminFetchResult<T = Record<string, unknown>> =
  | {
      ok: true;
      status: number;
      data: T;
    }
  | {
      ok: false;
      status: number;
      error: string;
      timedOut?: boolean;
      unauthorized?: boolean;
      data?: unknown;
    };

export const ADMIN_FETCH_DEFAULT_TIMEOUT_MS = 15_000;

let unauthorizedHandler: (() => void) | null = null;

/**
 * Registers an App Router handler invoked whenever any Control Plane API returns HTTP 401.
 */
export function setAdminUnauthorizedHandler(
  handler: (() => void) | null
): void {
  unauthorizedHandler = handler;
}

function extractServerError(parsed: unknown): string | null {
  if (!parsed || typeof parsed !== "object") return null;
  const candidate = parsed as { error?: unknown; message?: unknown };
  if (typeof candidate.error === "string" && candidate.error.trim().length > 0) {
    return candidate.error.trim();
  }
  if (
    typeof candidate.message === "string" &&
    candidate.message.trim().length > 0
  ) {
    return candidate.message.trim();
  }
  return null;
}

function isBodySerializableAsJson(body: unknown): boolean {
  if (body === undefined || body === null) return false;
  if (typeof body === "string") return false;
  if (typeof FormData !== "undefined" && body instanceof FormData) return false;
  if (typeof Blob !== "undefined" && body instanceof Blob) return false;
  if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) {
    return false;
  }
  if (typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer) {
    return false;
  }
  return true;
}

/**
 * Bounded fetch wrapper for Control Plane actions:
 * - Enforces a default 15s AbortController timeout so pending promises never freeze UI buttons.
 * - Safely reads text before JSON parsing so HTML 500/502/504/401 responses never crash on response.json().
 * - Handles 401 unauthorized status consistently across all CMS forms and actions.
 */
export async function adminFetch<T = Record<string, unknown>>(
  url: string,
  options: AdminFetchOptions = {}
): Promise<AdminFetchResult<T>> {
  const {
    method = "GET",
    headers: rawHeaders,
    body,
    timeoutMs = ADMIN_FETCH_DEFAULT_TIMEOUT_MS,
    signal: externalSignal,
    redirectOnUnauthorized = true,
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const abortFromExternal = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", abortFromExternal, {
        once: true,
      });
    }
  }

  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, Math.max(100, timeoutMs));

  try {
    const headers = new Headers(rawHeaders);
    let resolvedBody: BodyInit | undefined;

    if (body !== undefined && body !== null) {
      if (isBodySerializableAsJson(body)) {
        if (!headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        resolvedBody = JSON.stringify(body);
      } else {
        resolvedBody = body as BodyInit;
      }
    }

    const response = await fetch(url, {
      method,
      headers,
      body: resolvedBody,
      credentials: "same-origin",
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: unknown = null;

    if (rawText.trim().length > 0) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }
    }

    if (response.status === 401) {
      const serverMessage = extractServerError(parsed);
      if (redirectOnUnauthorized && unauthorizedHandler) {
        unauthorizedHandler();
      }
      return {
        ok: false,
        status: 401,
        unauthorized: true,
        error:
          serverMessage ?? "Admin session expired. Please sign in again.",
        data: parsed ?? undefined,
      };
    }

    if (!response.ok) {
      const serverMessage = extractServerError(parsed);
      const fallback = response.statusText
        ? `Request failed (${response.status} ${response.statusText}).`
        : `Request failed with HTTP ${response.status}.`;
      return {
        ok: false,
        status: response.status,
        error: serverMessage ?? fallback,
        data: parsed ?? undefined,
      };
    }

    if (parsed === null && rawText.trim().length > 0) {
      return {
        ok: false,
        status: response.status,
        error: "Server returned an unexpected non-JSON response. Please retry.",
      };
    }

    return {
      ok: true,
      status: response.status,
      data: (parsed ?? {}) as T,
    };
  } catch (error) {
    if (timedOut) {
      const seconds = Math.max(1, Math.round(timeoutMs / 1000));
      return {
        ok: false,
        status: 408,
        timedOut: true,
        error: `Request timed out after ${seconds}s. Please check connection and retry.`,
      };
    }

    if (
      error instanceof Error &&
      (error.name === "AbortError" || controller.signal.aborted)
    ) {
      return {
        ok: false,
        status: 0,
        error: "Request was cancelled before completion.",
      };
    }

    const detail =
      error instanceof Error && error.message ? error.message : null;
    return {
      ok: false,
      status: 0,
      error: detail
        ? `Network error: ${detail}`
        : "Network error communicating with server.",
    };
  } finally {
    clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", abortFromExternal);
    }
  }
}
