/**
 * Shared API client basics.
 *
 * Every admin API module needs the same base URL and the same "parse the JSON
 * error body, else throw" behaviour. Centralising it keeps error messages
 * consistent across projects, blogs, skills, journey and the data import.
 */

export const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3001/api' : '/api';

/** Read `{ error }` (or `{ message }`) from a failed response. */
export async function readApiError(response: Response, fallback: string): Promise<string> {
  const payload = await response.json().catch(() => null);
  if (payload && typeof payload === 'object') {
    const message = (payload as { error?: unknown; message?: unknown }).error
      ?? (payload as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}

/** `fetch` + JSON parse + uniform error handling. */
export async function requestJson<T>(
  input: string,
  init: RequestInit = {},
  fallbackError = 'Request failed'
): Promise<T> {
  const response = await fetch(input, init);

  if (!response.ok) {
    throw new Error(await readApiError(response, `${fallbackError} (${response.status})`));
  }

  return (await response.json()) as T;
}
