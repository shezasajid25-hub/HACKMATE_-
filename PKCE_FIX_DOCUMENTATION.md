# PKCE Code Verifier Fix Documentation

## Problem Description

When users tried to verify their email after signup, they encountered the error:

```
PKCE code verifier not found in storage. This can happen if the auth flow was initiated in a different browser or device, or if the storage was cleared.
```

This error occurred because the Supabase client wasn't properly configured to store the PKCE (Proof Key for Code Exchange) code verifier in cookies during the authentication flow.

## Root Cause

The issue was in the client-side Supabase client configuration (`lib/supabase/client.ts`). The `@supabase/ssr` package requires explicit cookie handling configuration on both client and server sides to properly store and retrieve the PKCE code verifier during the OAuth/email verification flow.

Without proper cookie configuration:

1. User initiates signup/OAuth flow
2. PKCE code verifier is generated but not stored in cookies
3. User clicks email verification link or OAuth callback
4. Server tries to exchange code for session but can't find the code verifier
5. Authentication fails with "PKCE code verifier not found" error

## Solution Implemented

### 1. Fixed Client-Side Supabase Client (`lib/supabase/client.ts`)

Added proper cookie handling configuration to the browser client:

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          const value = `; ${document.cookie}`;
          const parts = value.split(`; ${name}=`);
          if (parts.length === 2) {
            return parts.pop()?.split(";").shift();
          }
        },
        set(name: string, value: string, options: any) {
          let cookie = `${name}=${value}`;
          if (options?.maxAge) cookie += `; max-age=${options.maxAge}`;
          if (options?.path) cookie += `; path=${options.path}`;
          if (options?.domain) cookie += `; domain=${options.domain}`;
          if (options?.sameSite) cookie += `; samesite=${options.sameSite}`;
          if (options?.secure) cookie += "; secure";
          document.cookie = cookie;
        },
        remove(name: string, options: any) {
          let cookie = `${name}=; max-age=0`;
          if (options?.path) cookie += `; path=${options.path}`;
          if (options?.domain) cookie += `; domain=${options.domain}`;
          document.cookie = cookie;
        },
      },
    }
  );
}
```

**Key Changes:**

- Added `cookies` configuration object
- Implemented `get()` to read cookies from `document.cookie`
- Implemented `set()` to write cookies with proper options (maxAge, path, domain, sameSite, secure)
- Implemented `remove()` to delete cookies by setting maxAge to 0

### 2. Enhanced Auth Callback Route (`app/auth/callback/route.ts`)

Improved the callback handler with better error handling and PKCE-specific error messages:

```typescript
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

      // Exchange the code for a session using PKCE code verifier from cookies
      const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error("Code exchange error:", exchangeError);

        // Provide specific error message for PKCE issues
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

      // Successful authentication
      return NextResponse.redirect(`${origin}${next}`);
    } catch (error) {
      console.error("Unexpected error in auth callback:", error);
      return NextResponse.redirect(
        `${origin}/login?error=auth_callback_error&message=Unexpected+error+occurred`
      );
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=no_code&message=Invalid+authentication+request`
  );
}
```

**Key Changes:**

- Added handling for error query parameters from OAuth providers
- Improved error messages, especially for PKCE-related issues
- Added `next` parameter support for flexible redirects
- Better logging for debugging
- Handles both email verification and OAuth callbacks

### 3. Updated Signup Form (`app/signup/signup-form.tsx`)

Updated redirect URLs to include the `next` parameter:

```typescript
// Email signup
const { data, error: signUpError } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { name },
    emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
  },
});

// OAuth signup
const { error } = await supabase.auth.signInWithOAuth({
  provider,
  options: {
    redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
  },
});
```

### 4. Updated Login Form (`app/login/login-form.tsx`)

Updated OAuth login to use consistent redirect URL:

```typescript
const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;
const { error } = await supabase.auth.signInWithOAuth({
  provider,
  options: {
    redirectTo,
    queryParams: {
      access_type: "offline",
      prompt: "consent",
    },
  },
});
```

## How It Works Now

### Email Verification Flow:

1. User signs up with email/password
2. Client-side Supabase client generates PKCE code verifier and stores it in cookies
3. User receives verification email with callback link containing authorization code
4. User clicks link → redirects to `/auth/callback?code=xxx&next=/dashboard`
5. Server-side callback handler:
   - Retrieves code verifier from cookies (via middleware)
   - Exchanges authorization code + code verifier for session
   - Creates authenticated session
   - Redirects to dashboard
6. User is successfully authenticated

### OAuth Flow:

1. User clicks "Sign in with Google/GitHub"
2. Client-side Supabase client generates PKCE code verifier and stores it in cookies
3. User is redirected to OAuth provider
4. User authorizes the app
5. OAuth provider redirects back to `/auth/callback?code=xxx&next=/dashboard`
6. Server-side callback handler:
   - Retrieves code verifier from cookies
   - Exchanges authorization code + code verifier for session
   - Creates authenticated session
   - Redirects to dashboard
7. User is successfully authenticated

## Testing the Fix

### Test Email Verification:

1. Go to `/signup`
2. Enter email, password, and name
3. Click "Sign Up"
4. Check email for verification link
5. Click verification link
6. Should redirect to `/dashboard` with successful authentication
7. Verify no PKCE errors in console

### Test OAuth:

1. Go to `/login` or `/signup`
2. Click "Google" or "GitHub" button
3. Complete OAuth flow
4. Should redirect to `/dashboard` with successful authentication
5. Verify no PKCE errors in console

### Test Error Handling:

1. Try using an expired verification link
2. Should see user-friendly error message
3. Should redirect to login page with error displayed

## Important Notes

1. **Cookie Configuration is Critical**: Both client and server Supabase clients must have proper cookie handling configured for PKCE to work.

2. **Middleware Role**: The middleware (`middleware.ts`) already has proper cookie handling for the server-side client, which works in conjunction with the callback route.

3. **Security**: PKCE adds an extra layer of security to the OAuth flow by ensuring that the authorization code can only be exchanged by the same client that initiated the flow.

4. **Browser Compatibility**: The cookie implementation uses standard `document.cookie` API, which is supported by all modern browsers.

5. **Production Considerations**:
   - Ensure cookies are set with `secure: true` in production (HTTPS)
   - Set appropriate `sameSite` policy based on your deployment
   - Consider cookie domain settings for subdomain deployments

## Files Modified

1. `lib/supabase/client.ts` - Added cookie handling configuration
2. `app/auth/callback/route.ts` - Enhanced error handling and PKCE support
3. `app/signup/signup-form.tsx` - Updated redirect URLs
4. `app/login/login-form.tsx` - Updated OAuth redirect URLs

## Related Documentation

- [Supabase SSR Documentation](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [PKCE Flow Explanation](https://oauth.net/2/pkce/)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)

## Troubleshooting

If users still experience PKCE errors:

1. **Clear Browser Cookies**: Old cookies might interfere
2. **Check Browser Console**: Look for cookie-related errors
3. **Verify Environment Variables**: Ensure Supabase URL and keys are correct
4. **Check Supabase Dashboard**: Verify email templates have correct callback URLs
5. **Test in Incognito**: Rule out browser extension interference

## Future Improvements

1. Add retry logic for failed code exchanges
2. Implement session refresh in middleware
3. Add telemetry for auth flow monitoring
4. Consider implementing magic link as alternative to email verification
