// src/utils/errors.ts

export class ApiError extends Error {
  constructor(
    public message: string,
    public status: number = 400,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ValidationError extends ApiError {
  constructor(
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message, 422, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

export class DatabaseError extends ApiError {
  constructor(message: string) {
    super(message, 500, "DATABASE_ERROR");
    this.name = "DatabaseError";
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string) {
    super(message, 401, "AUTHENTICATION_ERROR");
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string) {
    super(message, 403, "AUTHORIZATION_ERROR");
    this.name = "AuthorizationError";
  }
}

export class AIServiceError extends ApiError {
  constructor(message: string) {
    super(message, 502, "AI_SERVICE_ERROR");
    this.name = "AIServiceError";
  }
}
