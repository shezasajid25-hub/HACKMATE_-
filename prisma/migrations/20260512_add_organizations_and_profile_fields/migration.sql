-- Add profile completion fields to User table
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "profileCompleted" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "onboardingStep" INTEGER NOT NULL DEFAULT 0;

-- Create Organization table
CREATE TABLE IF NOT EXISTS "organizations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'COLLEGE',
    "email" TEXT NOT NULL,
    "website" TEXT,
    "description" TEXT,
    "logo" TEXT,
    "contactName" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- Add organizationId to events table
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "organizationId" TEXT;

-- Create unique constraint on organization email
CREATE UNIQUE INDEX IF NOT EXISTS "organizations_email_key" ON "organizations"("email");

-- Create indexes for organizations
CREATE INDEX IF NOT EXISTS "organizations_type_idx" ON "organizations"("type");
CREATE INDEX IF NOT EXISTS "organizations_isVerified_idx" ON "organizations"("isVerified");

-- Create index for events organizationId
CREATE INDEX IF NOT EXISTS "events_organizationId_idx" ON "events"("organizationId");

-- Add foreign key constraint
ALTER TABLE "events" ADD CONSTRAINT "events_organizationId_fkey" 
    FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") 
    ON DELETE SET NULL ON UPDATE CASCADE;

-- Made with Bob
