# New Features Documentation

This document describes the three major features added to HackMate:

## 1. Organization/College Event Management System

### Overview

Organizations (colleges, universities, companies) can now register and manage their events on HackMate.

### Database Schema Changes

- **New Model: `Organization`**
  - Fields: name, type, email, website, description, logo, contact info, location, verification status
  - Types: COLLEGE, UNIVERSITY, COMPANY, COMMUNITY, OTHER
  - Verification system for trusted organizations

- **Updated Model: `Event`**
  - Added `organizationId` field to link events to organizations
  - Organizations can host multiple events

### API Endpoints

#### Organizations

- `GET /api/organizations` - List all organizations with filtering
  - Query params: search, type, isVerified, page, limit
- `POST /api/organizations` - Create new organization (requires auth)
- `GET /api/organizations/[id]` - Get organization details with events
- `PATCH /api/organizations/[id]` - Update organization (requires auth)
- `DELETE /api/organizations/[id]` - Delete organization (requires auth)

### Pages

- `/organizations` - Browse all organizations
- `/organizations/create` - Register new organization
- `/organizations/[id]` - Organization detail page with events

### Features

- Organization registration with complete profile
- Event listing per organization
- Verification badge for verified organizations
- Search and filter by organization type
- Organization logo and branding

---

## 2. Enhanced Signup with Profile Editing

### Overview

Users can now complete their entire profile during the signup process in a multi-step wizard.

### Database Schema Changes

- **Updated Model: `User`**
  - Added `profileCompleted` (Boolean) - tracks if user finished onboarding
  - Added `onboardingStep` (Integer) - tracks current step in signup process

### Signup Flow (4 Steps)

#### Step 1: Credentials

- Full name
- Email
- Password
- Password confirmation

#### Step 2: Profile Information

- Bio
- Location
- GitHub URL
- LinkedIn URL
- Portfolio URL
- Looking for team (checkbox)
- Available for hire (checkbox)

#### Step 3: Skills

- Add multiple skills with:
  - Skill name (with autocomplete from popular skills)
  - Proficiency level (BEGINNER, INTERMEDIATE, ADVANCED, EXPERT)
  - Years of experience
- Visual skill tags with remove option

#### Step 4: Interests

- Select from popular interests:
  - Web Development, Mobile Development, ML, AI, Blockchain, etc.
- Multi-select with visual feedback

### Implementation

- **Component**: `app/signup/enhanced-signup-form.tsx`
- **Features**:
  - Step indicator showing progress
  - Form validation at each step
  - Back/Next navigation
  - Data persistence across steps
  - Particle background animation
  - Responsive design

### API Integration

1. Creates Supabase auth account
2. Creates user profile via `/api/users`
3. Adds skills via `/api/users/[id]/skills`
4. Adds interests via `/api/users/[id]/interests`
5. Sets `profileCompleted = true`

---

## 3. AI Skill Matching for Signed-Up Users Only

### Overview

The matching algorithm now only matches users who have completed their profiles, ensuring quality matches.

### Changes to Matching Algorithm

#### Updated Function: `findMatches()`

Location: `lib/matching.ts`

**Key Changes:**

1. **Profile Completion Check**

   ```typescript
   if (!user.profileCompleted) {
     throw new Error("Please complete your profile before finding matches");
   }
   ```

2. **Filter Candidates**
   - Only includes users with `profileCompleted = true`
   - Only includes users with `lookingForTeam = true`
   - Excludes incomplete profiles from matching pool

3. **Quality Assurance**
   - Ensures all matched users have:
     - Complete profile information
     - Skills and interests defined
     - Vector embeddings generated
     - Active account status

### Benefits

- **Higher Match Quality**: All users in matching pool have complete profiles
- **Better Recommendations**: More data points for AI algorithm
- **User Experience**: No matches with incomplete/inactive profiles
- **Data Integrity**: Ensures embeddings exist for all matched users

### Matching Criteria (Unchanged)

- Vector similarity (40%) - AI-based profile similarity
- Skill complementarity (30%) - How well skills complement
- Experience balance (20%) - Experience level compatibility
- Location proximity (10%) - Geographic proximity

---

## Migration Instructions

### 1. Run Database Migration

```bash
# Generate Prisma client with new schema
npx prisma generate

# Run the migration
npx prisma migrate deploy

# Or for development
npx prisma migrate dev
```

### 2. Update Existing Users (Optional)

```sql
-- Mark existing users with complete profiles
UPDATE users
SET "profileCompleted" = true
WHERE bio IS NOT NULL
  AND location IS NOT NULL
  AND EXISTS (SELECT 1 FROM user_skills WHERE user_skills."userId" = users.id);
```

### 3. Regenerate Embeddings

```bash
# Run embedding generation for users without embeddings
npm run embeddings:generate
```

---

## Testing Checklist

### Organization Management

- [ ] Create new organization
- [ ] View organization list
- [ ] Filter organizations by type
- [ ] Search organizations
- [ ] View organization details
- [ ] Update organization info
- [ ] Link events to organization

### Enhanced Signup

- [ ] Complete all 4 signup steps
- [ ] Validate form fields at each step
- [ ] Navigate back and forth between steps
- [ ] Add/remove skills
- [ ] Select/deselect interests
- [ ] Submit complete profile
- [ ] Verify profileCompleted flag is set

### Matching Algorithm

- [ ] Attempt matching with incomplete profile (should fail)
- [ ] Complete profile and find matches
- [ ] Verify all matches have complete profiles
- [ ] Check match quality scores
- [ ] Verify no incomplete profiles in results

---

## Usage Examples

### Creating an Organization

```typescript
const response = await fetch("/api/organizations", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "MIT",
    type: "UNIVERSITY",
    email: "events@mit.edu",
    website: "https://mit.edu",
    description: "Massachusetts Institute of Technology",
    city: "Cambridge",
    country: "United States",
  }),
});
```

### Enhanced Signup Flow

```typescript
// Step 1: Credentials
const authData = await supabase.auth.signUp({
  email,
  password,
  options: { data: { full_name: name } },
});

// Step 2-4: Profile, Skills, Interests
await fetch("/api/users", {
  method: "POST",
  body: JSON.stringify({
    email,
    name,
    bio,
    location,
    profileCompleted: true,
  }),
});

await fetch(`/api/users/${userId}/skills`, {
  method: "POST",
  body: JSON.stringify({ skills }),
});

await fetch(`/api/users/${userId}/interests`, {
  method: "POST",
  body: JSON.stringify({ interests }),
});
```

### Finding Matches (Only Completed Profiles)

```typescript
const response = await fetch("/api/matches?refresh=true");
const data = await response.json();
// All returned matches have profileCompleted = true
```

---

## Future Enhancements

### Organizations

- Organization admin dashboard
- Event analytics for organizations
- Bulk event creation
- Organization verification workflow
- Organization followers/subscribers

### Signup

- Social media profile import
- Resume/CV upload and parsing
- Profile completion percentage
- Onboarding tutorial
- Profile preview before submission

### Matching

- Match preferences (experience level, location radius)
- Match notifications
- Match history and analytics
- Team formation suggestions
- Skill gap analysis

---

## Support & Troubleshooting

### Common Issues

**Issue**: TypeScript errors about Organization model
**Solution**: Run `npx prisma generate` to update Prisma client

**Issue**: Migration fails
**Solution**: Check database connection and run `npx prisma migrate reset` (dev only)

**Issue**: Matches not working
**Solution**: Ensure user has `profileCompleted = true` and embeddings generated

**Issue**: Organization creation fails
**Solution**: Check email uniqueness and required fields

---

## API Reference

See `PHASE_6_API_REFERENCE.md` for complete API documentation.

---

Made with ❤️ by Bob
