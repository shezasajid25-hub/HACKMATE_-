# 🚀 HackMate Deployment Guide

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Variables](#environment-variables)
3. [Database Setup](#database-setup)
4. [Vercel Deployment](#vercel-deployment)
5. [Post-Deployment](#post-deployment)
6. [Monitoring & Analytics](#monitoring--analytics)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before deploying HackMate to production, ensure you have:

- ✅ Node.js 18+ installed
- ✅ Vercel account (free tier works)
- ✅ Supabase project created
- ✅ PostgreSQL database (via Supabase)
- ✅ Upstash Redis account
- ✅ OpenAI API key
- ✅ Mapbox account and token
- ✅ Sentry account (optional but recommended)
- ✅ GitHub repository

---

## Environment Variables

### Required Environment Variables

Create these environment variables in your Vercel project settings:

#### Database Configuration

```bash
# PostgreSQL Connection (from Supabase)
DATABASE_URL="postgresql://user:password@host:5432/database?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://user:password@host:5432/database"
```

#### Supabase Configuration

```bash
# Get these from Supabase Dashboard > Settings > API
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

#### Authentication

```bash
# Generate with: openssl rand -base64 32
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="https://your-domain.vercel.app"
```

#### AI & Embeddings

```bash
# OpenAI API Key for embeddings
OPENAI_API_KEY="sk-..."
```

#### Caching & Rate Limiting

```bash
# Upstash Redis (from Upstash Console)
UPSTASH_REDIS_REST_URL="https://your-redis.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-token"
```

#### Maps & Geolocation

```bash
# Mapbox Token (from Mapbox Dashboard)
NEXT_PUBLIC_MAPBOX_TOKEN="pk...."
```

#### Monitoring (Optional)

```bash
# Sentry DSN (from Sentry Project Settings)
SENTRY_DSN="https://...@sentry.io/..."
NEXT_PUBLIC_APP_URL="https://your-domain.vercel.app"
```

### Setting Environment Variables in Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings** > **Environment Variables**
3. Add each variable with appropriate scope:
   - **Production**: For live environment
   - **Preview**: For PR previews
   - **Development**: For local development

---

## Database Setup

### 1. Run Prisma Migrations

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to production database
npx prisma db push

# Seed initial data (optional)
npx prisma db seed
```

### 2. Enable Required Extensions

Run these SQL commands in your Supabase SQL Editor:

```sql
-- Enable vector extension for embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Enable PostGIS for geolocation
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enable pg_trgm for text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```

### 3. Create Indexes for Performance

```sql
-- User skills search
CREATE INDEX idx_user_skills_gin ON "User" USING gin(skills);

-- Event location search
CREATE INDEX idx_event_location ON "Event" USING gist(location);

-- Match status queries
CREATE INDEX idx_match_status ON "Match"(status);

-- Team member queries
CREATE INDEX idx_team_members ON "TeamMember"("teamId", "userId");
```

---

## Vercel Deployment

### Method 1: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

### Method 2: Deploy via GitHub Integration

1. **Connect Repository**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New Project"
   - Import your GitHub repository

2. **Configure Build Settings**
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

3. **Add Environment Variables**
   - Copy all variables from the section above
   - Set appropriate scopes (Production/Preview/Development)

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete (~3-5 minutes)

### Method 3: Manual Deployment

```bash
# Build the project locally
npm run build

# Deploy using Vercel CLI
vercel deploy --prod
```

---

## Post-Deployment

### 1. Verify Deployment

Check these endpoints:

```bash
# Health check
curl https://your-domain.vercel.app/api/health

# Database connection
curl https://your-domain.vercel.app/api/status

# Authentication
curl https://your-domain.vercel.app/api/auth/session
```

### 2. Run Database Migrations

```bash
# Connect to production database
DATABASE_URL="your-production-url" npx prisma migrate deploy
```

### 3. Generate Initial Embeddings

```bash
# Run embedding generation script
npm run generate-embeddings
```

### 4. Configure Custom Domain (Optional)

1. Go to Vercel Project Settings > Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `NEXTAUTH_URL` environment variable

### 5. Enable Vercel Analytics

```bash
# Install Vercel Analytics
npm install @vercel/analytics

# Already integrated in app/layout.tsx
```

---

## Monitoring & Analytics

### 1. Sentry Error Tracking

```bash
# Install Sentry
npm install @sentry/nextjs

# Initialize Sentry
npx @sentry/wizard@latest -i nextjs
```

Add to `next.config.ts`:

```typescript
const { withSentryConfig } = require("@sentry/nextjs");

module.exports = withSentryConfig(nextConfig, {
  silent: true,
  org: "your-org",
  project: "hackmate",
});
```

### 2. Vercel Analytics

Already integrated via `@vercel/analytics` in `app/layout.tsx`.

View metrics at: `https://vercel.com/your-team/hackmate/analytics`

### 3. Performance Monitoring

Monitor these metrics:

- **First Contentful Paint (FCP)**: < 1.8s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Time to Interactive (TTI)**: < 3.8s
- **Cumulative Layout Shift (CLS)**: < 0.1

### 4. Uptime Monitoring

Set up monitoring with:

- [UptimeRobot](https://uptimerobot.com/) (Free)
- [Pingdom](https://www.pingdom.com/)
- [Better Uptime](https://betteruptime.com/)

Monitor these endpoints:

- `https://your-domain.vercel.app/` (Homepage)
- `https://your-domain.vercel.app/api/health` (API Health)

---

## Troubleshooting

### Build Failures

**Issue**: Build fails with TypeScript errors

```bash
# Solution: Run type check locally
npm run type-check

# Fix errors and redeploy
```

**Issue**: Build fails with missing dependencies

```bash
# Solution: Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database Connection Issues

**Issue**: "Can't reach database server"

```bash
# Solution: Check DATABASE_URL format
# Ensure connection pooling is enabled
DATABASE_URL="postgresql://...?pgbouncer=true&connection_limit=1"
```

**Issue**: "Too many connections"

```bash
# Solution: Use connection pooling
# Update Prisma schema:
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### Authentication Issues

**Issue**: "NEXTAUTH_URL is not set"

```bash
# Solution: Set in Vercel environment variables
NEXTAUTH_URL="https://your-domain.vercel.app"
```

**Issue**: "Invalid callback URL"

```bash
# Solution: Update Supabase redirect URLs
# Go to Supabase Dashboard > Authentication > URL Configuration
# Add: https://your-domain.vercel.app/auth/callback
```

### Performance Issues

**Issue**: Slow API responses

```bash
# Solution: Enable Redis caching
# Check UPSTASH_REDIS_REST_URL is set
# Verify rate limiting is working
```

**Issue**: High memory usage

```bash
# Solution: Optimize bundle size
npm run analyze

# Use dynamic imports for large components
const HeavyComponent = dynamic(() => import('./HeavyComponent'))
```

### Environment Variable Issues

**Issue**: Environment variables not loading

```bash
# Solution: Redeploy after adding variables
vercel --prod --force

# Or trigger redeploy in Vercel dashboard
```

---

## Security Checklist

Before going live, verify:

- ✅ All environment variables are set in Vercel (not in code)
- ✅ `.env` files are in `.gitignore`
- ✅ CORS is properly configured
- ✅ Rate limiting is enabled
- ✅ CSRF protection is active
- ✅ SQL injection protection (using Prisma)
- ✅ XSS protection headers are set
- ✅ HTTPS is enforced
- ✅ Sensitive data is encrypted
- ✅ API routes have proper authentication

---

## Performance Optimization

### 1. Enable Edge Functions

Update `middleware.ts`:

```typescript
export const config = {
  matcher: ["/api/:path*", "/((?!_next/static|_next/image|favicon.ico).*)"],
  runtime: "edge",
};
```

### 2. Optimize Images

```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority
  quality={85}
/>
```

### 3. Enable Compression

Already configured in `vercel.json` headers.

### 4. Use ISR for Static Pages

```typescript
// app/events/page.tsx
export const revalidate = 3600; // Revalidate every hour
```

---

## Rollback Procedure

If deployment fails or issues arise:

### Via Vercel Dashboard

1. Go to Deployments tab
2. Find previous working deployment
3. Click "..." menu > "Promote to Production"

### Via CLI

```bash
# List deployments
vercel ls

# Rollback to specific deployment
vercel rollback [deployment-url]
```

---

## Maintenance

### Regular Tasks

**Daily:**

- Monitor error rates in Sentry
- Check uptime status
- Review performance metrics

**Weekly:**

- Update dependencies: `npm update`
- Review and optimize slow queries
- Check disk usage and clean up old data

**Monthly:**

- Security audit: `npm audit`
- Performance audit: Lighthouse CI
- Backup database
- Review and rotate API keys

---

## Support & Resources

- **Vercel Documentation**: https://vercel.com/docs
- **Next.js Documentation**: https://nextjs.org/docs
- **Prisma Documentation**: https://www.prisma.io/docs
- **Supabase Documentation**: https://supabase.com/docs

---

## Quick Reference

### Useful Commands

```bash
# Check deployment status
vercel ls

# View logs
vercel logs [deployment-url]

# Run migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# Seed database
npx prisma db seed

# Type check
npm run type-check

# Lint
npm run lint

# Build locally
npm run build

# Start production server locally
npm start
```

### Important URLs

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Supabase Dashboard**: https://app.supabase.com
- **Upstash Console**: https://console.upstash.com
- **Sentry Dashboard**: https://sentry.io
- **Mapbox Dashboard**: https://account.mapbox.com

---

**Last Updated**: 2026-05-11  
**Version**: 1.0.0  
**Maintained by**: HackMate Team
