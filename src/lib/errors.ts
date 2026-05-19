export class BioscopeError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = this.constructor.name;
  }
}

export class HttpError extends BioscopeError {
  constructor(
    public readonly status: number,
    public readonly url: string,
    public readonly body?: string,
  ) {
    super(`HTTP ${status} for ${url}`);
  }
}

export class RateLimitError extends BioscopeError {
  constructor(
    public readonly retryAfterMs: number,
    public readonly host: string,
  ) {
    super(`Rate limited by ${host}; retry in ${retryAfterMs}ms`);
  }
}

export class ParseError extends BioscopeError {
  constructor(message: string, cause?: unknown) {
    super(`Parse error: ${message}`, cause);
  }
}

export class ConfigError extends BioscopeError {}
