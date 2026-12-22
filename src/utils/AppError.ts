
export class AppError extends Error {
  public statusCode: number;

  public errors?: {
    field: string;
    message: string;
  }[];

  constructor(
    message: string,
    statusCode: number = 500,
    errors?: {
      field: string;
      message: string;
    }[]
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}
