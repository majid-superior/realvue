import type { AuthResponse, LoginPayload, RegisterPayload, PublicBusiness, UpdateBusinessPayload } from "../types";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/$/, "");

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

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && "message" in data && typeof data.message === "string"
        ? data.message
        : null) ?? `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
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
