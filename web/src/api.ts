export interface Conversion {
  id: number;
  km: string;
  miles: string;
  createdAt: string;
}

/** An error whose message is written for the person using the screen. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** True when the server refused the entered value, false when something else failed. */
    readonly isInvalidInput = false,
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 10_000;

export function fetchLatest(): Promise<Conversion[]> {
  return call<Conversion[]>('The last conversions could not be loaded.');
}

export function convert(km: string): Promise<Conversion> {
  return call<Conversion>('The conversion failed. Please try again.', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ km }),
  });
}

async function call<T>(fallbackMessage: string, init?: RequestInit): Promise<T> {
  let response: Response;
  let body: unknown;
  try {
    response = await fetch('/api/conversions', {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    body = await response.json();
  } catch {
    throw new ApiError(fallbackMessage);
  }
  if (!response.ok) {
    const message = validationMessage(body);
    throw new ApiError(message ?? fallbackMessage, message !== undefined);
  }
  return body as T;
}

function validationMessage(body: unknown): string | undefined {
  const { code, message } = (body ?? {}) as { code?: unknown; message?: unknown };
  return code === 'VALIDATION_ERROR' && typeof message === 'string' ? message : undefined;
}
