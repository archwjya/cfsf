// Centralized error handling utilities

export class AppError extends Error {
  public statusCode: number
  public isOperational: boolean

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational

    Error.captureStackTrace(this, this.constructor)
  }
}

export class ValidationError extends AppError {
  public errors: Record<string, string>

  constructor(message: string, errors: Record<string, string>) {
    super(message, 400)
    this.errors = errors
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404)
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized access") {
    super(message, 403)
  }
}

export function handleApiError(error: unknown): {
  message: string
  statusCode: number
  errors?: Record<string, string>
} {
  console.error("[v0] API Error:", error)

  if (error instanceof ValidationError) {
    return {
      message: error.message,
      statusCode: error.statusCode,
      errors: error.errors,
    }
  }

  if (error instanceof AppError) {
    return {
      message: error.message,
      statusCode: error.statusCode,
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      statusCode: 500,
    }
  }

  return {
    message: "Internal server error",
    statusCode: 500,
  }
}

export function logError(error: unknown, context?: string) {
  const timestamp = new Date().toISOString()
  const contextStr = context ? `[${context}] ` : ""

  if (error instanceof Error) {
    console.error(`[v0] ${timestamp} ${contextStr}Error: ${error.message}`)
    if (error.stack) {
      console.error(`[v0] Stack trace: ${error.stack}`)
    }
  } else {
    console.error(`[v0] ${timestamp} ${contextStr}Unknown error:`, error)
  }
}
