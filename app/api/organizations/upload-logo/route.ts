import { NextRequest } from "next/server";
import { StorageClient } from "@/lib/storage";
import { formatErrorResponse, successResponse } from "@/lib/api-error";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * POST /api/organizations/upload-logo
 * Upload organization logo to Supabase Storage
 */
export async function POST(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, _context: { params?: unknown }) => {
    try {
      const formData = await request.formData();
      const file = formData.get("logo") as File;

      if (!file) {
        return formatErrorResponse(new Error("No logo file provided"));
      }

      // Validate file type
      const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
      if (!allowedTypes.includes(file.type)) {
        return formatErrorResponse(
          new Error("Invalid file type. Only JPEG, PNG, GIF, WebP, and SVG are allowed")
        );
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        return formatErrorResponse(new Error("File size exceeds 5MB limit"));
      }

      // Generate a temporary ID for the upload
      const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

      // Upload to Supabase Storage
      const storage = new StorageClient();
      const logoUrl = await storage.uploadOrganizationLogo(tempId, file);

      return successResponse({ logoUrl }, 200);
    } catch (error) {
      console.error("Logo upload error:", error);
      return formatErrorResponse(error);
    }
  })(request, context);
}
