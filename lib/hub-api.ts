let token: string | null = null;

export function setHubToken(value: string | null) {
  token = value;
}

export class HubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function hubFetch<T = any>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new HubError(response.status, data?.error ?? "Something went wrong. Please try again.");
  return data as T;
}

export const fetcher = <T = any>(url: string) => hubFetch<T>(url);

export const send = <T = any>(method: "POST" | "PUT" | "PATCH" | "DELETE", url: string, body?: unknown) =>
  hubFetch<T>(url, { method, body: body === undefined ? undefined : JSON.stringify(body) });

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
