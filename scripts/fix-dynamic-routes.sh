#!/bin/bash

# Fix all dynamic route files to use Promise<params> for Next.js 15+

echo "Fixing dynamic route files..."

# Fix app/api/events/[eventId]/route.ts
sed -i '' 's/{ params }: { params: { eventId: string } }/{ params }: { params: Promise<{ eventId: string }> }/g' app/api/events/[eventId]/route.ts
sed -i '' '/export const GET = rateLimiters.api(async (/a\
  const { eventId } = await params;
' app/api/events/[eventId]/route.ts
sed -i '' '/export const PATCH = rateLimiters.write(async (/a\
  const { eventId } = await params;
' app/api/events/[eventId]/route.ts
sed -i '' '/export const DELETE = rateLimiters.write(async (/a\
  const { eventId } = await params;
' app/api/events/[eventId]/route.ts
sed -i '' 's/params\.eventId/eventId/g' app/api/events/[eventId]/route.ts

# Fix app/api/matches/[matchId]/route.ts
sed -i '' 's/{ params }: { params: { matchId: string } }/{ params }: { params: Promise<{ matchId: string }> }/g' app/api/matches/[matchId]/route.ts
sed -i '' '/export const GET = rateLimiters.api(async (/a\
  const { matchId } = await params;
' app/api/matches/[matchId]/route.ts
sed -i '' '/export const PATCH = rateLimiters.write(async (/a\
  const { matchId } = await params;
' app/api/matches/[matchId]/route.ts
sed -i '' '/export const DELETE = rateLimiters.write(async (/a\
  const { matchId } = await params;
' app/api/matches/[matchId]/route.ts
sed -i '' 's/params\.matchId/matchId/g' app/api/matches/[matchId]/route.ts

# Fix app/api/users/[userId]/route.ts
sed -i '' 's/{ params }: { params: { userId: string } }/{ params }: { params: Promise<{ userId: string }> }/g' app/api/users/[userId]/route.ts
sed -i '' '/export const GET = rateLimiters.api(async (/a\
  const { userId } = await params;
' app/api/users/[userId]/route.ts
sed -i '' '/export const PATCH = rateLimiters.write(async (/a\
  const { userId } = await params;
' app/api/users/[userId]/route.ts
sed -i '' 's/params\.userId/userId/g' app/api/users/[userId]/route.ts

# Fix app/api/users/[userId]/skills/route.ts
sed -i '' 's/{ params }: { params: { userId: string } }/{ params }: { params: Promise<{ userId: string }> }/g' app/api/users/[userId]/skills/route.ts
sed -i '' '/export const GET = rateLimiters.api(async (/a\
  const { userId } = await params;
' app/api/users/[userId]/skills/route.ts
sed -i '' '/export const POST = rateLimiters.write(async (/a\
  const { userId } = await params;
' app/api/users/[userId]/skills/route.ts
sed -i '' '/export const DELETE = rateLimiters.write(async (/a\
  const { userId } = await params;
' app/api/users/[userId]/skills/route.ts
sed -i '' 's/params\.userId/userId/g' app/api/users/[userId]/skills/route.ts

# Fix app/api/teams/[teamId]/route.ts
sed -i '' 's/{ params }: { params: { teamId: string } }/{ params }: { params: Promise<{ teamId: string }> }/g' app/api/teams/[teamId]/route.ts
sed -i '' '/export const GET = rateLimiters.api(async (/a\
  const { teamId } = await params;
' app/api/teams/[teamId]/route.ts
sed -i '' '/export const PATCH = rateLimiters.write(async (/a\
  const { teamId } = await params;
' app/api/teams/[teamId]/route.ts
sed -i '' '/export const DELETE = rateLimiters.write(async (/a\
  const { teamId } = await params;
' app/api/teams/[teamId]/route.ts
sed -i '' 's/params\.teamId/teamId/g' app/api/teams/[teamId]/route.ts

# Fix app/api/teams/[teamId]/join/route.ts
sed -i '' 's/{ params }: { params: { teamId: string } }/{ params }: { params: Promise<{ teamId: string }> }/g' app/api/teams/[teamId]/join/route.ts
sed -i '' '/export const POST = rateLimiters.write(async (/a\
  const { teamId } = await params;
' app/api/teams/[teamId]/join/route.ts
sed -i '' 's/params\.teamId/teamId/g' app/api/teams/[teamId]/join/route.ts

# Fix app/api/notifications/[notificationId]/route.ts
sed -i '' 's/{ params }: { params: { notificationId: string } }/{ params }: { params: Promise<{ notificationId: string }> }/g' app/api/notifications/[notificationId]/route.ts
sed -i '' '/export const PATCH = rateLimiters.write(async (/a\
  const { notificationId } = await params;
' app/api/notifications/[notificationId]/route.ts
sed -i '' 's/params\.notificationId/notificationId/g' app/api/notifications/[notificationId]/route.ts

echo "Done! All dynamic routes fixed."

# Made with Bob
