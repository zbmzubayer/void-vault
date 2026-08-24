/**
 * Shape of NestJS's default error response (ValidationPipe / HttpException).
 * Adjust if your GlobalExceptionFilter returns a different structure.
 */
export interface ApiErrorShape {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/**
 * Thrown for any non-2xx response. Carries the HTTP status and the
 * full list of messages (useful for class-validator field errors).
 */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly errors: string[];

  constructor(statusCode: number, message: string, errors: string[] = [message]) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }

  get isUnauthorized(): boolean {
    return this.statusCode === 401;
  }

  get isForbidden(): boolean {
    return this.statusCode === 403;
  }
}

type EndpointPrefix =
  | "auth"
  | "users"
  | "roles"
  | "permissions"
  | "account-approvals"
  | "departments"
  | "designations"
  | "vault";

export type ApiEndpoint = `/${EndpointPrefix}` | `/${EndpointPrefix}/${string}`;

export interface ApiRequestInit extends Omit<RequestInit, "body"> {
  /** HTTP method for the request */
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** JSON-serializable body, or a FormData instance for file uploads */
  body?: unknown;
  /** Skip attaching the Authorization header entirely (e.g. public endpoints) */
  skipAuth?: boolean;
  /** Skip the 401 -> refresh -> retry flow (used internally by the refresh call) */
  skipRefreshOn401?: boolean;
}

export type ApiFetcher = <T>(url: string, init?: ApiRequestInit) => Promise<T>;
