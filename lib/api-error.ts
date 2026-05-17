import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

/**
 * API Error Handling Utilities
 * Provides consistent error responses across all API routes
 */

export class ApiError extends Error {
  public statusCode: number;
  public code?: string;
  constructor(statusCode: number, message: string, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = "ApiError";
  }
}

export class BadRequestError extends ApiError {
  constructor(message: string = "Bad Request") {
    super(400, message, "BAD_REQUEST");
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = "Unauthorized") {
    super(401, message, "UNAUTHORIZED");
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string = "Forbidden") {
    super(403, message, "FORBIDDEN");
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = "Resource not found") {
    super(404, message, "NOT_FOUND");
  }
}

export class ConflictError extends ApiError {
  constructor(message: string = "Resource already exists") {
    super(409, message, "CONFLICT");
  }
}

export class ValidationError extends ApiError {
  public errors?: unknown;
  constructor(message: string = "Validation failed", errors?: unknown) {
    super(422, message, "VALIDATION_ERROR");
    this.errors = errors;
  }
}

export class InternalServerError extends ApiError {
  constructor(message: string = "Internal server error") {
    super(500, message, "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Format error response
 */
export function formatErrorResponse(error: unknown) {
  // Handle ApiError instances
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: {
          message: error.message,
          code: error.code,
          ...(error instanceof ValidationError && error.errors ? { errors: error.errors } : {}),
        },
      },
      { status: error.statusCode }
    );
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          message: "Validation failed",
          code: "VALIDATION_ERROR",
          errors: error.issues.map((err) => ({
            path: err.path.join("."),
            message: err.message,
          })),
        },
      },
      { status: 422 }
    );
  }

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          error: {
            message: "A record with this value already exists",
            code: "CONFLICT",
            field: (error.meta?.target as string[])?.join(", "),
          },
        },
        { status: 409 }
      );
    }

    // Record not found
    if (error.code === "P2025") {
      return NextResponse.json(
        {
          error: {
            message: "Record not found",
            code: "NOT_FOUND",
          },
        },
        { status: 404 }
      );
    }

    // Foreign key constraint violation
    if (error.code === "P2003") {
      return NextResponse.json(
        {
          error: {
            message: "Related record not found",
            code: "BAD_REQUEST",
          },
        },
        { status: 400 }
      );
    }
  }

  // Handle generic errors
  console.error("Unhandled error:", error);
  return NextResponse.json(
    {
      error: {
        message: "An unexpected error occurred",
        code: "INTERNAL_SERVER_ERROR",
      },
    },
    { status: 500 }
  );
}

/**
 * Success response helper
 */
export function successResponse<T>(data: T, status: number = 200) {
  return NextResponse.json({ data }, { status });
}

/**
 * Paginated response helper
 */
export function paginatedResponse<T>(data: T[], page: number, limit: number, total: number) {
  return NextResponse.json({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
}
