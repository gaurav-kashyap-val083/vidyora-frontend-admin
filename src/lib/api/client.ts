export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details: ApiErrorDetail[];
  };
  request_id: string;
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  details: ApiErrorDetail[];
  requestId: string;

  constructor(status: number, body: ApiErrorBody) {
    super(body.error.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = body.error.code;
    this.details = body.error.details ?? [];
    this.requestId = body.request_id;
  }
}

const API_BASE = '/api/v1';
const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toApiErrorBody(status: number, payload: unknown, requestId: string): ApiErrorBody {
  if (
    isObject(payload) &&
    isObject(payload.error) &&
    typeof payload.error.code === 'string' &&
    typeof payload.error.message === 'string'
  ) {
    const details = Array.isArray(payload.error.details)
      ? payload.error.details.filter(
          (detail): detail is ApiErrorDetail =>
            isObject(detail) &&
            typeof detail.field === 'string' &&
            typeof detail.message === 'string',
        )
      : [];

    return {
      error: {
        code: payload.error.code,
        message: payload.error.message,
        details,
      },
      request_id: typeof payload.request_id === 'string' ? payload.request_id : requestId,
    };
  }

  const message =
    status === 401
      ? 'Administrator sign-in is required.'
      : status === 403
        ? 'You do not have access to this action.'
        : 'Request failed.';

  return {
    error: { code: status === 401 ? 'AUTH_REQUIRED' : 'INTERNAL_ERROR', message, details: [] },
    request_id: requestId,
  };
}

export function isAdminAuthError(error: unknown): error is ApiClientError {
  return (
    error instanceof ApiClientError &&
    (error.status === 401 ||
      error.code === 'AUTH_REQUIRED' ||
      error.code === 'TOKEN_EXPIRED' ||
      error.code === 'AUTH_INVALID')
  );
}

/** GET (or other) plain-text/admin binary-less downloads such as CSV exports. */
export async function apiTextRequest(path: string, options: RequestInit = {}): Promise<string> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: options.credentials ?? 'include',
      signal: options.signal ?? AbortSignal.timeout(DEFAULT_REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiClientError(0, {
        error: {
          code: 'REQUEST_TIMEOUT',
          message: 'The server took too long to respond. Check your connection and try again.',
          details: [],
        },
        request_id: 'unknown',
      });
    }
    throw error;
  }

  if (!response.ok) {
    const requestId = response.headers.get('X-Request-ID') ?? 'unknown';
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }
    throw new ApiClientError(response.status, toApiErrorBody(response.status, payload, requestId));
  }

  return response.text();
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: options.credentials ?? 'include',
      signal: options.signal ?? AbortSignal.timeout(DEFAULT_REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiClientError(0, {
        error: {
          code: 'REQUEST_TIMEOUT',
          message: 'The server took too long to respond. Check your connection and try again.',
          details: [],
        },
        request_id: 'unknown',
      });
    }
    throw error;
  }

  if (!response.ok) {
    const requestId = response.headers.get('X-Request-ID') ?? 'unknown';
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }
    throw new ApiClientError(response.status, toApiErrorBody(response.status, payload, requestId));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
