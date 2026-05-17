# Next Steps - Organization Registration Fix

## Quick Start Guide

Follow these steps in order to complete the implementation:

---

## Step 1: Create Supabase Storage Bucket (5 minutes)

1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **Storage** in left sidebar
4. Click **"New bucket"** button
5. Enter bucket name: `organization-logos`
6. Toggle **"Public bucket"** to ON
7. Click **"Create bucket"**

---

## Step 2: Set Bucket Policies (3 minutes)

1. Click on the `organization-logos` bucket
2. Go to **"Policies"** tab
3. Click **"New Policy"**
4. Add these three policies:

### Policy 1: Public Read Access

```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'organization-logos' );
```

### Policy 2: Allow Upload

```sql
CREATE POLICY "Allow Upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'organization-logos' );
```

### Policy 3: Allow Delete

```sql
CREATE POLICY "Allow Delete"
ON storage.objects FOR DELETE
USING ( bucket_id = 'organization-logos' );
```

---

## Step 3: Verify Environment Variables (1 minute)

Check your `.env` file contains:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

---

## Step 4: Start Development Server (1 minute)

```bash
npm run dev
```

Wait for server to start on http://localhost:3000

---

## Step 5: Test Organization Registration (5 minutes)

1. Open browser: http://localhost:3000/organizations/create

2. Fill in the form:
   - **Organization Name:** Test University
   - **Type:** University
   - **Email:** test@university.edu
   - **Website:** https://test-university.edu
   - **Logo:** Click upload area and select an image
   - **Description:** Test organization
   - **Contact Name:** John Doe
   - **Contact Email:** john@university.edu
   - **Contact Phone:** +1234567890
   - **Address:** 123 Test St
   - **City:** Test City
   - **Country:** USA

3. Click **"Create Organization"**

4. Verify:
   - ✅ No "unexpected error"
   - ✅ Redirected to organization page
   - ✅ Logo displays correctly

---

## Step 6: Verify in Database (2 minutes)

```bash
npx prisma studio
```

1. Open **Organizations** table
2. Find your test organization
3. Check:
   - ✅ Logo field contains Supabase URL
   - ✅ All fields populated correctly

---

## Troubleshooting

### Problem: "Failed to upload logo"

**Fix:**

- Verify bucket `organization-logos` exists
- Check bucket is PUBLIC
- Verify policies are set

### Problem: "An unexpected error occurred"

**Fix:**

- Check browser console for errors
- Verify environment variables
- Check server logs

### Problem: Logo not displaying

**Fix:**

- Ensure bucket is PUBLIC
- Check logo URL in database
- Verify CORS settings

---

## What Was Fixed

✅ **Authentication Error** - Organizations can now be created without login
✅ **Logo Upload** - Changed from URL input to file upload
✅ **Logo Required** - Logo is now compulsory
✅ **Backend Integration** - Connected to Supabase Storage
✅ **Image Preview** - Shows logo before submission
✅ **Better UX** - Drag-and-drop upload interface

---

## Files Modified

1. `lib/validations/organization.ts` - Made logo required
2. `lib/storage.ts` - Added uploadOrganizationLogo method
3. `app/api/organizations/route.ts` - Fixed auth requirement
4. `app/api/organizations/upload-logo/route.ts` - NEW upload endpoint
5. `app/organizations/create/page.tsx` - Added file upload UI

---

## Testing Checklist

- [ ] Supabase bucket created
- [ ] Bucket set to PUBLIC
- [ ] Policies configured
- [ ] Environment variables verified
- [ ] Server running
- [ ] Can upload logo
- [ ] Logo preview works
- [ ] Form submits successfully
- [ ] No errors occur
- [ ] Organization created in DB
- [ ] Logo displays correctly

---

## Need Help?

Refer to the detailed guide: `ORGANIZATION_REGISTRATION_FIX_GUIDE.md`

---

## Estimated Time: 15-20 minutes

Most time is spent on Supabase configuration. The code changes are already complete!
