import type { AuthResponse, LoginPayload, RegisterPayload, PublicBusiness, UpdateBusinessPayload } from "../types";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/$/, "");

export class ApiError extends Error {
  readonly kind: "network" | "http" | "configuration" | "invalid-response";
  readonly url: string;
  readonly method: string;
  readonly status?: number;
  readonly statusText?: string;
  readonly responseBody?: unknown;

  constructor(
    message: string,
    kind: "network" | "http" | "configuration" | "invalid-response",
    url: string,
    method: string,
    status?: number,
    statusText?: string,
    responseBody?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.url = url;
    this.method = method;
    this.status = status;
    this.statusText = statusText;
    this.responseBody = responseBody;
  }
}

export function describeCaughtError(error: unknown, action: string): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string" && error.trim()) return `${action}: ${error.trim()}`;
  return `${action}: unexpected client error (${Object.prototype.toString.call(error)}).`;
}

let authToken: string | null =
  typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("auth_token", token);
    } else {
      localStorage.removeItem("auth_token");
    }
  }
}

function getAuthHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  const token =
    authToken ??
    (typeof window !== "undefined" ? localStorage.getItem("auth_token") : null);
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(getAuthHeaders());
  if (options.body instanceof FormData) {
    headers.delete("Content-Type");
  }
  new Headers(options.headers).forEach((value, key) => headers.set(key, value));

  const url = `${API_BASE_URL}${path}`;
  const method = (options.method ?? "GET").toUpperCase();

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (error) {
    const isProduction = typeof window !== "undefined" && window.location.protocol === "https:";
    let endpoint: URL | null = null;
    try {
      endpoint = new URL(url, typeof window !== "undefined" ? window.location.origin : undefined);
    } catch {
      // Keep endpoint null; the message below can still identify the configured URL.
    }
    if (
      isProduction &&
      (endpoint?.hostname === "localhost" || endpoint?.hostname === "127.0.0.1")
    ) {
      throw new ApiError(
        `API configuration error: VITE_API_BASE_URL points to ${url}, a local address that is not reachable from the deployed HTTPS site. Set VITE_API_BASE_URL to your deployed backend URL and redeploy.`,
        "configuration",
        url,
        method,
      );
    }
    if (isProduction && endpoint?.protocol === "http:") {
      throw new ApiError(
        `API configuration error: ${url} uses HTTP on an HTTPS site. Browsers block mixed content. Use an HTTPS backend URL (and configure CORS for this site), or use a same-origin HTTPS proxy.`,
        "configuration",
        url,
        method,
      );
    }
    const reason = error instanceof Error ? error.message : String(error);
    throw new ApiError(
      `Network request failed (${method} ${url}). Browser fetch error: ${reason}. The API may be offline or unreachable, the hostname/DNS may be invalid, CORS may reject this origin, or a proxy/firewall may block the request. Check the browser Network tab and API server/CORS logs.`,
      "network",
      url,
      method,
    );
  }

  const responseText = await response.text();
  let data: unknown = null;
  let parsedJson = true;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
      parsedJson = false;
    }
  }

  if (!response.ok) {
    const serverMessage = extractServerMessage(data);
    const detail = serverMessage
      ? `Server message: ${serverMessage}`
      : typeof data === "string" && data.trim()
        ? `Response body: ${data.trim()}`
        : "The response did not include a message body.";
    throw new ApiError(
      `API request failed (${method} ${url}) with HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}. ${detail}`,
      "http",
      url,
      method,
      response.status,
      response.statusText,
      data,
    );
  }

  if (!responseText) return null as T;
  if (
    !parsedJson &&
    response.headers.get("content-type")?.includes("application/json")
  ) {
    throw new ApiError(
      `API request (${method} ${url}) returned invalid JSON. Response body: ${data}`,
      "invalid-response",
      url,
      method,
      response.status,
      response.statusText,
      data,
    );
  }
  return data as T;
}

function extractServerMessage(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  for (const key of ["message", "error", "title", "detail"]) {
    const candidate = record[key];
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
  }
  for (const key of ["errors", "validationErrors"]) {
    const candidate = record[key];
    if (Array.isArray(candidate)) {
      const messages = candidate
        .map((item) =>
          typeof item === "string"
            ? item
            : item && typeof item === "object"
              ? Object.values(item as Record<string, unknown>)
                  .filter((value): value is string => typeof value === "string")
                  .join(": ")
              : null,
        )
        .filter((item): item is string => Boolean(item));
      if (messages.length) return messages.join("; ");
    }
  }
  return null;
}

export function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

function unwrapBusiness(response: unknown): PublicBusiness {
  if (response && typeof response === "object") {
    if ("business" in response && response.business && typeof response.business === "object") {
      return response.business as PublicBusiness;
    }
    if ("data" in response && response.data && typeof response.data === "object") {
      return response.data as PublicBusiness;
    }
  }
  return response as PublicBusiness;
}

export async function getBusiness(): Promise<PublicBusiness> {
  const data = await request<unknown>("/business");
  return unwrapBusiness(data);
}

export async function getPublicBusiness(id: number): Promise<PublicBusiness> {
  const data = await request<unknown>(`/business/public/${id}`);
  return unwrapBusiness(data);
}

export async function updateBusiness(payload: UpdateBusinessPayload): Promise<PublicBusiness> {
  const data = await request<unknown>("/business", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return unwrapBusiness(data);
}
