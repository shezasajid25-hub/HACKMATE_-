/**
 * API Route: Generate User Embeddings
 *
 * POST /api/embeddings/generate
 *
 * Generates or updates embeddings for the authenticated user or specified user.
 * This endpoint can be called manually or triggered automatically when user profile changes.
 */

import { NextRequest, NextResponse } from "next/server";
import { generateAndStoreUserEmbedding, updateEmbeddingIfNeeded } from "@/lib/embeddings";
import { createClient } from "@/lib/supabase/server";
import { ApiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  try {
    // Check for API key authentication (for server-side/admin usage)
    const apiKey = request.headers.get("x-api-key");
    const isServerRequest = apiKey === process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Parse request body once
    const body = await request.json().catch(() => ({}));
    const { userId, force = false } = body;

    let authUser: { id: string } | null = null;
    let targetUserId: string;

    if (isServerRequest) {
      // Server-side request with valid API key - can process any user
      if (!userId) {
        return NextResponse.json(
          {
            error: { message: "userId is required for server-side requests", code: "BAD_REQUEST" },
          },
          { status: 400 }
        );
      }

      targetUserId = userId;
    } else {
      // Regular user authentication via Supabase session
      const supabase = await createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return NextResponse.json(
          { error: { message: "Unauthorized", code: "UNAUTHORIZED" } },
          { status: 401 }
        );
      }

      authUser = user;
      targetUserId = userId || authUser.id;

      // Only allow users to generate their own embeddings
      if (targetUserId !== authUser.id) {
        return NextResponse.json(
          {
            error: {
              message: "Forbidden: Can only generate embeddings for your own profile",
              code: "FORBIDDEN",
            },
          },
          { status: 403 }
        );
      }
    }

    // Check if update is needed (unless force is true)
    if (!force) {
      const updated = await updateEmbeddingIfNeeded(targetUserId);

      if (!updated) {
        return NextResponse.json({
          message: "Embedding is already up to date",
          updated: false,
        });
      }
    } else {
      // Force regeneration
      await generateAndStoreUserEmbedding(targetUserId);
    }

    return NextResponse.json({
      message: "Embedding generated successfully",
      updated: true,
    });
  } catch (error) {
    console.error("Error generating embedding:", error);

    if (error instanceof ApiError) {
      return NextResponse.json(
        { error: { message: error.message, code: error.code } },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { error: { message: "Failed to generate embedding", code: "INTERNAL_ERROR" } },
      { status: 500 }
    );
  }
}
