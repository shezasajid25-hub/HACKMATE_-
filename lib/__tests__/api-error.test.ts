import {
  ApiError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  InternalServerError,
  formatErrorResponse,
  successResponse,
  paginatedResponse,
} from "../api-error";
import { ZodError, z } from "zod";
import { Prisma } from "@prisma/client";
import "@jest/globals";
import { describe, it, expect, jest } from "@jest/globals";

describe("API Error Utilities", () => {
  describe("Error Classes", () => {
    it("should create ApiError with correct properties", () => {
      const error = new ApiError(400, "Test error", "TEST_CODE");

      expect(error.statusCode).toBe(400);
      expect(error.message).toBe("Test error");
      expect(error.code).toBe("TEST_CODE");
      expect(error.name).toBe("ApiError");
    });

    it("should create BadRequestError", () => {
      const error = new BadRequestError("Bad request");

      expect(error.statusCode).toBe(400);
      expect(error.message).toBe("Bad request");
      expect(error.code).toBe("BAD_REQUEST");
    });

    it("should create UnauthorizedError", () => {
      const error = new UnauthorizedError();

      expect(error.statusCode).toBe(401);
      expect(error.message).toBe("Unauthorized");
      expect(error.code).toBe("UNAUTHORIZED");
    });

    it("should create ForbiddenError", () => {
      const error = new ForbiddenError();

      expect(error.statusCode).toBe(403);
      expect(error.message).toBe("Forbidden");
      expect(error.code).toBe("FORBIDDEN");
    });

    it("should create NotFoundError", () => {
      const error = new NotFoundError("User not found");

      expect(error.statusCode).toBe(404);
      expect(error.message).toBe("User not found");
      expect(error.code).toBe("NOT_FOUND");
    });

    it("should create ConflictError", () => {
      const error = new ConflictError("Email already exists");

      expect(error.statusCode).toBe(409);
      expect(error.message).toBe("Email already exists");
      expect(error.code).toBe("CONFLICT");
    });

    it("should create ValidationError", () => {
      const errors = [{ field: "email", message: "Invalid email" }];
      const error = new ValidationError("Validation failed", errors);

      expect(error.statusCode).toBe(422);
      expect(error.message).toBe("Validation failed");
      expect(error.code).toBe("VALIDATION_ERROR");
      expect(error.errors).toEqual(errors);
    });

    it("should create InternalServerError", () => {
      const error = new InternalServerError();

      expect(error.statusCode).toBe(500);
      expect(error.message).toBe("Internal server error");
      expect(error.code).toBe("INTERNAL_SERVER_ERROR");
    });
  });

  describe("formatErrorResponse", () => {
    it("should format ApiError correctly", async () => {
      const error = new BadRequestError("Invalid input");
      const response = formatErrorResponse(error);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json).toEqual({
        error: {
          message: "Invalid input",
          code: "BAD_REQUEST",
        },
      });
    });

    it("should format ValidationError with errors", async () => {
      const errors = [{ field: "email", message: "Invalid email" }];
      const error = new ValidationError("Validation failed", errors);
      const response = formatErrorResponse(error);
      const json = await response.json();

      expect(response.status).toBe(422);
      expect(json).toEqual({
        error: {
          message: "Validation failed",
          code: "VALIDATION_ERROR",
          errors,
        },
      });
    });

    it("should format ZodError correctly", async () => {
      const schema = z.object({
        email: z.string(),
      });

      // This will create a real ZodError
      let zodError: ZodError;
      try {
        schema.parse({ email: 123 });
      } catch (error) {
        zodError = error as ZodError;
      }

      const response = formatErrorResponse(zodError!);
      const json = await response.json();

      expect(response.status).toBe(422);
      expect(json.error.message).toBe("Validation failed");
      expect(json.error.code).toBe("VALIDATION_ERROR");
      expect(json.error.errors).toBeDefined();
      expect(Array.isArray(json.error.errors)).toBe(true);
      expect(json.error.errors.length).toBeGreaterThan(0);
      expect(json.error.errors[0].path).toBe("email");
    });

    it("should format Prisma unique constraint error", async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "5.0.0",
        meta: { target: ["email"] },
      });

      const response = formatErrorResponse(prismaError);
      const json = await response.json();

      expect(response.status).toBe(409);
      expect(json.error.code).toBe("CONFLICT");
      expect(json.error.field).toBe("email");
    });

    it("should format Prisma not found error", async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError("Record not found", {
        code: "P2025",
        clientVersion: "5.0.0",
      });

      const response = formatErrorResponse(prismaError);
      const json = await response.json();

      expect(response.status).toBe(404);
      expect(json.error.code).toBe("NOT_FOUND");
    });

    it("should format Prisma foreign key error", async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        "Foreign key constraint failed",
        {
          code: "P2003",
          clientVersion: "5.0.0",
        }
      );

      const response = formatErrorResponse(prismaError);
      const json = await response.json();

      expect(response.status).toBe(400);
      expect(json.error.code).toBe("BAD_REQUEST");
    });

    it("should format generic errors as internal server error", async () => {
      // Suppress expected console.error
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

      const error = new Error("Something went wrong");
      const response = formatErrorResponse(error);
      const json = await response.json();

      expect(response.status).toBe(500);
      expect(json.error.message).toBe("An unexpected error occurred");
      expect(json.error.code).toBe("INTERNAL_SERVER_ERROR");

      // Verify console.error was called
      expect(consoleErrorSpy).toHaveBeenCalledWith("Unhandled error:", error);
      consoleErrorSpy.mockRestore();
    });
  });

  describe("successResponse", () => {
    it("should create success response with default status", async () => {
      const data = { id: 1, name: "Test" };
      const response = successResponse(data);
      const json = await response.json();

      expect(response.status).toBe(200);
      expect(json).toEqual({ data });
    });

    it("should create success response with custom status", async () => {
      const data = { id: 1, name: "Test" };
      const response = successResponse(data, 201);
      const json = await response.json();

      expect(response.status).toBe(201);
      expect(json).toEqual({ data });
    });
  });

  describe("paginatedResponse", () => {
    it("should create paginated response correctly", async () => {
      const data = [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
      ];
      const response = paginatedResponse(data, 1, 10, 25);
      const json = await response.json();

      expect(json.data).toEqual(data);
      expect(json.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 25,
        totalPages: 3,
        hasMore: true,
      });
    });

    it("should indicate no more pages when on last page", async () => {
      const data = [{ id: 1, name: "Item 1" }];
      const response = paginatedResponse(data, 3, 10, 25);
      const json = await response.json();

      expect(json.pagination.hasMore).toBe(false);
      expect(json.pagination.totalPages).toBe(3);
    });

    it("should handle exact page boundary", async () => {
      const data = Array.from({ length: 10 }, (_, i) => ({ id: i + 1 }));
      const response = paginatedResponse(data, 2, 10, 20);
      const json = await response.json();

      expect(json.pagination.hasMore).toBe(false);
      expect(json.pagination.totalPages).toBe(2);
    });
  });
});
