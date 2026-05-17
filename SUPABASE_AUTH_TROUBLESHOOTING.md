# Supabase Authentication Troubleshooting Guide

## Understanding the Setup

Your app uses **TWO separate databases**:

1. **Supabase Auth Database** (Built-in)
   - Stores user authentication data (email, password, OAuth tokens)
   - Managed automatically by Supabase
   - Located at: `https://uimvhhqhuzcgeivelzvv.supabase.co`

2. **Prisma Database** (Your app data)
   - Stores user profiles, teams, projects, etc.
   - Uses the same Supabase PostgreSQL instance
   - Managed by Prisma schema

## How to View Your Databases

### 1. View Supabase Auth Users

1. Go to: https://supabase.com/dashboard
2. Select your project: `uimvhhqhuzcgeivelzvv`
3. Click **Authentication** → **Users**
4. You'll see all users who signed up (email or OAuth)

### 2. View Prisma Database Tables

1. In Supabase Dashboard, click **Table Editor**
2. You'll see tables like: `users`, `teams`, `projects`, etc.
3. These are your Prisma tables (currently empty)

### 3. View Database in VS Code

Run this command to open Prisma Studio:

```bash
npx prisma studio
```

This opens a web interface at http://localhost:5555 to view/edit data.

## Current Issues & Solutions

### Issue 1: "Authentication Error" with Google OAuth

**Cause:** The OAuth callback is failing to create a session.

**Debug Steps:**

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try Google login again
4. Look for error messages starting with "Error exchanging code for session:"

**Possible Causes:**

- Google OAuth credentials not properly saved in Supabase
- Redirect URI mismatch (should be fixed now)
- Supabase project settings issue

### Issue 2: "Invalid Key" with Email/Password Login

**Cause:** User doesn't exist in Supabase Auth database.

**Solution:** You need to sign up first, not sign in!

1. Go to http://localhost:3000/signup
2. Create an account with email/password
3. Then you can login

## Verify Google OAuth Setup

### Step 1: Check Supabase Google Provider

1. Supabase Dashboard → **Authentication** → **Providers**
2. Click **Google**
3. Verify:
   - ✅ Enabled toggle is ON
   - ✅ Client ID is filled
   - ✅ Client Secret is filled
   - ✅ Redirect URL shows: `https://uimvhhqhuzcgeivelzvv.supabase.co/auth/v1/callback`

### Step 2: Check Google Cloud Console

1. Go to: https://console.cloud.google.com/
2. Navigate to **APIs & Services** → **Credentials**
3. Click your OAuth 2.0 Client ID
4. Under **Authorized redirect URIs**, verify you have:
   ```
   https://uimvhhqhuzcgeivelzvv.supabase.co/auth/v1/callback
   ```
5. Click **Save** if you made changes

### Step 3: Test the Flow

1. Clear browser cache and cookies
2. Go to http://localhost:3000/login
3. Click "Google" button
4. Select Google account
5. Check browser console for errors

## Common Errors & Fixes

### Error: "Authentication failed. Please try again."

**Fix:** Check browser console for detailed error. Usually means:

- Google credentials not saved in Supabase
- OAuth consent screen not configured in Google Cloud

### Error: "Could not create session. Please try again."

**Fix:**

- Verify Supabase project is active
- Check if you have email confirmation enabled (disable it for testing)

### Error: "Invalid authentication request."

**Fix:**

- Clear browser cookies
- Restart dev server
- Try again

## Disable Email Confirmation (For Testing)

1. Supabase Dashboard → **Authentication** → **Providers**
2. Click **Email**
3. Scroll to **Email Confirmation**
4. Toggle OFF "Confirm email"
5. Click **Save**

This allows immediate login after signup without email verification.

## Check Auth Status

Run this in browser console on any page:

```javascript
const supabase =
  window.supabase || createClient("https://uimvhhqhuzcgeivelzvv.supabase.co", "your_anon_key");
const { data } = await supabase.auth.getSession();
console.log("Current session:", data);
```

## Next Steps

1. **First, try email/password signup** (not login):
   - Go to /signup
   - Create account
   - Should redirect to dashboard

2. **Then try Google OAuth**:
   - Go to /login
   - Click Google
   - Check console for errors

3. **View created users**:
   - Supabase Dashboard → Authentication → Users
   - You should see your account

## Need More Help?

Share the exact error message from:

1. Browser console (F12 → Console tab)
2. Network tab (F12 → Network tab, filter by "auth")
3. Screenshot of Supabase Auth → Providers → Google settings
