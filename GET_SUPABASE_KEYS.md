# How to Get Your Complete Supabase Keys

## The Problem

Your `.env` file has **incomplete/truncated** Supabase keys:

- `NEXT_PUBLIC_SUPABASE_ANON_KEY` ends with `...6_` (incomplete)
- `SUPABASE_SERVICE_ROLE_KEY` ends with `...Pk_` (incomplete)

This causes the "Invalid API key" error.

## Solution: Get the Full Keys

### Step 1: Go to Supabase Dashboard

1. Visit: https://supabase.com/dashboard
2. Select your project: `uimvhhqhuzcgeivelzvv`

### Step 2: Get API Keys

1. Click on **Settings** (gear icon in sidebar)
2. Click **API** in the settings menu
3. You'll see two sections:

#### Project URL

```
https://uimvhhqhuzcgeivelzvv.supabase.co
```

✅ This is correct in your .env

#### Project API keys

**anon public key:**

- This is a LONG key (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)
- Click the **Copy** button (don't manually select)
- This goes in `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**service_role secret key:**

- Also a LONG key (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)
- Click **Reveal** first, then **Copy**
- This goes in `SUPABASE_SERVICE_ROLE_KEY`

### Step 3: Update Your .env File

1. Open `.env` file in VS Code
2. Replace lines 3-4 with the COMPLETE keys you copied:

```env
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpbXZoaHFodXpjZ2VpdmVsenZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY4OTI4NzcsImV4cCI6MjA2MjQ2ODg3N30.COMPLETE_KEY_HERE
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpbXZoaHFodXpjZ2VpdmVsenZ2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0Njg5Mjg3NywiZXhwIjoyMDYyNDY4ODc3fQ.COMPLETE_KEY_HERE
```

3. **IMPORTANT:** Make sure there are NO line breaks in the keys
4. Each key should be on ONE line
5. Save the file

### Step 4: Restart Dev Server

**MUST restart for .env changes to take effect:**

1. Stop the current server (Ctrl+C in terminal)
2. Start again:
   ```bash
   npm run dev
   ```

### Step 5: Test Again

1. Go to http://localhost:3000/signup
2. Try creating an account
3. Should work now!

## How to Verify Keys Are Correct

The keys should look like this (example):

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpbXZoaHFodXpjZ2VpdmVsenZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY4OTI4NzcsImV4cCI6MjA2MjQ2ODg3N30.yiA11Anf9FXbGLjyLe8Ugw_oZUlbc6_COMPLETE_SIGNATURE_HERE
```

- Starts with `eyJ`
- Has two dots (`.`) separating three parts
- Ends with a random string (not `_`)
- Very long (200+ characters)

## Common Mistakes

❌ **Don't do this:**

- Manually typing the key
- Copying only part of the key
- Adding line breaks in the middle
- Adding quotes around the key

✅ **Do this:**

- Use the Copy button in Supabase Dashboard
- Paste the entire key on one line
- No quotes needed in .env file
- Restart dev server after changes

## Still Not Working?

If you still get "Invalid API key" after updating:

1. **Check the .env file:**
   - Open it in VS Code
   - Make sure keys are complete (no `...` or `_` at the end)
   - No line breaks in the middle of keys

2. **Verify in Supabase Dashboard:**
   - Settings → API
   - Compare the first and last few characters

3. **Clear browser cache:**
   - Press Ctrl+Shift+Delete
   - Clear cached images and files
   - Try again

4. **Check terminal output:**
   - Look for any .env loading errors
   - Should say "Environment variables loaded from .env"
