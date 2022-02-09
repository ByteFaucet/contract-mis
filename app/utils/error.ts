// (todo): Add MISError Class for handling errors and passing it along
// to sentry for tracking...

class MISError extends Error {
  constructor(message: string) {
    super(message);

    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export {};
