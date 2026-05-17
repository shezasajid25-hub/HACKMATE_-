# Organization Portal Implementation Guide

## Overview

This document describes the complete implementation of the Organization Portal feature for HackMate, allowing organizations to manage events and register participant emails.

## Features Implemented

### 1. Database Schema Updates

- Added `authUserId` field to `Organization` model to link with Supabase authentication
- Created new `OrganizationEmail` model to store registered participant emails
- Added relationship between organizations, events, and registered emails

### 2. Organization Authentication

- **Login Page**: `/organizations/login`
  - Email/password authentication
  - Links to organization signup and user login
  - Animated UI with particle background

- **Signup Page**: `/organizations/signup`
  - Complete organization registration form
  - Fields: name, type, email, password, website, contact info, location
  - Creates both Supabase auth user and organization record
  - Automatic login after registration

### 3. Organization Dashboard

- **Route**: `/organizations/dashboard`
- **Features**:
  - View all events registered by the organization
  - Statistics: total events, registrations, registered emails, teams
  - Manage registered participant emails
  - Add/delete emails with optional event association
  - Import/export email lists (UI ready)
  - Interactive modals for email management

### 4. API Routes

#### Organization Email Management

- `GET /api/organizations/[organizationId]/emails` - List all registered emails
- `POST /api/organizations/[organizationId]/emails` - Add new email
- `DELETE /api/organizations/[organizationId]/emails/[emailId]` - Remove email

#### Organization Query Enhancement

- `GET /api/organizations?authUserId={userId}` - Find organization by auth user ID

### 5. Main Page Updates

- Added "Organization Portal" link on homepage
- Clear separation between user and organization flows

## User Flow

### For Organizations:

1. Visit homepage → Click "Organization Portal"
2. Sign up with organization details
3. Login to organization dashboard
4. View registered events
5. Manage participant email lists
6. Register emails for specific events or all events

### For Participants:

1. Organization registers their email
2. Participant receives notification (future feature)
3. Participant can register for events using registered email
4. Enhanced verification for organization-registered participants

## Database Schema

```prisma
model Organization {
  id               String    @id @default(uuid())
  name             String
  type             OrganizationType
  email            String    @unique
  authUserId       String?   @unique  // NEW: Links to Supabase auth
  // ... other fields
  registeredEmails OrganizationEmail[]  // NEW: Relationship
}

model OrganizationEmail {
  id             String    @id @default(uuid())
  organizationId String
  email          String
  name           String?
  eventId        String?   // Optional: specific event
  isRegistered   Boolean   @default(false)
  registeredAt   DateTime?
  createdAt      DateTime  @default(now())

  organization   Organization @relation(...)
  event          Event?       @relation(...)

  @@unique([organizationId, email, eventId])
}
```

## File Structure

```
app/
├── organizations/
│   ├── login/
│   │   ├── page.tsx
│   │   └── organization-login-form.tsx
│   ├── signup/
│   │   ├── page.tsx
│   │   └── organization-signup-form.tsx
│   └── dashboard/
│       └── page.tsx
├── api/
│   └── organizations/
│       ├── route.ts (updated)
│       └── [organizationId]/
│           └── emails/
│               ├── route.ts
│               └── [emailId]/
│                   └── route.ts
└── page.tsx (updated with org portal link)
```

## Key Features

### Interactive Dashboard

- Real-time statistics
- Glass morphism UI design
- Animated components with Framer Motion
- Responsive layout for mobile/desktop

### Email Management

- Bulk email registration
- Event-specific or general registration
- CSV import/export capability (UI ready)
- Delete individual emails
- Track registration status

### Security

- Authentication required for all organization routes
- Organization-specific data isolation
- Rate limiting on API endpoints
- Validation on all inputs

## Next Steps / Future Enhancements

1. **Email Notifications**
   - Send invitations to registered emails
   - Event reminders
   - Registration confirmations

2. **CSV Import/Export**
   - Implement file upload for bulk email import
   - Export participant lists

3. **Event Creation**
   - Create `/organizations/events/create` page
   - Allow organizations to create events directly

4. **Analytics**
   - Detailed event analytics
   - Participant engagement metrics
   - Registration trends

5. **Verification System**
   - Verify organization authenticity
   - Badge system for verified organizations

6. **Email Templates**
   - Customizable invitation emails
   - Branded communications

## Testing Checklist

- [ ] Organization signup flow
- [ ] Organization login flow
- [ ] Dashboard loads with correct data
- [ ] Add email functionality
- [ ] Delete email functionality
- [ ] Email list filtering by event
- [ ] API authentication
- [ ] Mobile responsiveness
- [ ] Error handling
- [ ] Session management

## API Examples

### Register Organization

```bash
POST /api/organizations
{
  "name": "Tech University",
  "email": "admin@techuni.edu",
  "type": "UNIVERSITY",
  "authUserId": "uuid-from-supabase",
  "website": "https://techuni.edu",
  "city": "San Francisco",
  "country": "USA"
}
```

### Add Participant Email

```bash
POST /api/organizations/{orgId}/emails
{
  "email": "student@example.com",
  "name": "John Doe",
  "eventId": "event-uuid" // optional
}
```

### Get Organization by Auth User

```bash
GET /api/organizations?authUserId={supabase-user-id}
```

## Environment Variables Required

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `DIRECT_URL`

## Migration Commands

```bash
# Generate Prisma client
npx prisma generate

# Create migration
npx prisma migrate dev --name add_organization_auth_and_emails

# Apply migration
npx prisma migrate deploy
```

## Made with Bob
