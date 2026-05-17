import { NextRequest, NextResponse } from "next/server";
import { UnauthorizedError, BadRequestError, formatErrorResponse } from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";
import { uploadFile, validateFile } from "@/lib/file-upload";

/**
 * POST /api/projects/upload
 * Upload project images/videos
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new UnauthorizedError();
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      throw new BadRequestError("No file provided");
    }

    // Validate file
    const validation = validateFile(file, {
      maxSizeMB: 10,
      allowedTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
      ],
    });

    if (!validation.valid) {
      throw new BadRequestError(validation.error || "Invalid file");
    }

    // Upload file
    const result = await uploadFile(file, {
      bucket: "projects",
      folder: `users/${user.id}/projects`,
    });

    return NextResponse.json(
      {
        url: result.url,
        path: result.path,
        size: result.size,
        type: result.type,
      },
      { status: 201 }
    );
  } catch (error) {
    return formatErrorResponse(error);
  }
}
