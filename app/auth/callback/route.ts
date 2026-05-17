import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Auth Callback Handler
 * Handles the authentication callback for:
 * - Email verification links
 * - OAuth providers (Google, GitHub, etc.)
 * - Password reset links
 * Exchanges the authorization code for a session using PKCE flow
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const error = requestUrl.searchParams.get("error");
  const error_description = requestUrl.searchParams.get("error_description");
  const origin = requestUrl.origin;
  const next = requestUrl.searchParams.get("next") || "/dashboard";

  // Handle OAuth/Auth errors
  if (error) {
    console.error("Auth callback error:", error, error_description);
    return NextResponse.redirect(
      `${origin}/login?error=${error}&message=${encodeURIComponent(error_description || "Authentication failed")}`
    );
  }

  if (code) {
    try {
      const supabase = await createClient();

      // Exchange the code for a session
      // This will use the PKCE code verifier stored in cookies
      const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error("Code exchange error:", exchangeError);

        // Provide more specific error messages
        let errorMessage = exchangeError.message;
        if (exchangeError.message.includes("code verifier")) {
          errorMessage = "Session expired or invalid. Please try signing up/logging in again.";
        }

        return NextResponse.redirect(
          `${origin}/login?error=auth_callback_error&message=${encodeURIComponent(errorMessage)}`
        );
      }

      if (!data.session) {
        console.error("No session created after code exchange");
        return NextResponse.redirect(
          `${origin}/login?error=no_session&message=Failed+to+create+session`
        );
      }

      // Successful authentication - redirect to intended destination
      // Use forwardedHost to handle proxies correctly
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";

      if (forwardedHost && !isLocalEnv) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      }

      return NextResponse.redirect(`${origin}${next}`);
    } catch (error) {
      console.error("Unexpected error in auth callback:", error);
      return NextResponse.redirect(
        `${origin}/login?error=auth_callback_error&message=Unexpected+error+occurred`
      );
    }
  }

  // No code provided - might be a direct access or invalid callback
  return NextResponse.redirect(
    `${origin}/login?error=no_code&message=Invalid+authentication+request`
  );
}
