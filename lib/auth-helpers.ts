import { createClient } from "@/lib/supabase/server";
import { UnauthorizedError } from "./api-error";

/**
 * Authentication Helper Functions
 * Used to verify user authentication in API routes
 */

/**
 * Get the current authenticated user from Supabase session
 * Throws UnauthorizedError if user is not authenticated
 */
export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new UnauthorizedError("You must be logged in to access this resource");
  }

  return user;
}

/**
 * Get the current user's session (validated via getUser first)
 * Returns null if no valid session exists
 */
export async function getSession() {
  const supabase = await createClient();

  // Validate the user first via getUser() which hits the Supabase server
  // This prevents tampered JWTs from being trusted
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Now it's safe to read the session data
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session;
}

/**
 * Verify user is authenticated and return user ID
 * Throws UnauthorizedError if not authenticated
 */
export async function requireAuth(): Promise<string> {
  const user = await getCurrentUser();
  return user.id;
}

/**
 * Check if user owns a resource
 * Throws ForbiddenError if user doesn't own the resource
 */
export async function requireOwnership(resourceOwnerId: string) {
  const userId = await requireAuth();

  if (userId !== resourceOwnerId) {
    throw new UnauthorizedError("You do not have permission to access this resource");
  }

  return userId;
}

/**
 * Sign out the current user
 * Clears the session and redirects to login
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
