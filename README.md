# 🚀 HackMate - Find Your Perfect Hackathon Team

<div align="center">

![HackMate Logo](public/logo.png)

**AI-Powered Teammate Matching for Hackathons**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16.2-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Live Demo](https://hackmate.vercel.app) • [Documentation](USER_GUIDE.md) • [API Docs](API_DOCUMENTATION.md) • [Contributing](CONTRIBUTING.md)

</div>

---

## 📖 Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 About

HackMate is an intelligent platform that connects hackathon participants with compatible teammates using AI-powered matching algorithms. Whether you're a seasoned developer or a first-time hacker, HackMate helps you find the perfect team to bring your ideas to life.

### Why HackMate?

- 🤖 **AI-Powered Matching**: Advanced algorithms analyze skills, interests, and experience to find your ideal teammates
- 🗺️ **Event Discovery**: Find hackathons near you or join virtual events worldwide
- 💬 **Team Collaboration**: Built-in chat, task management, and file sharing
- 🏆 **Project Showcase**: Share your hackathon projects with the community
- 📊 **Smart Analytics**: Track your progress and team performance

---

## ✨ Features

### For Participants

- **Smart Matching Algorithm**
  - Skill-based compatibility scoring
  - Interest alignment analysis
  - Experience level balancing
  - Real-time match recommendations

- **Event Discovery**
  - Interactive map view
  - Advanced filtering (location, date, theme)
  - Event registration and tracking
  - Virtual and in-person events

- **Team Management**
  - Real-time team chat
  - Task board with assignments
  - File sharing and collaboration
  - Activity feed and notifications

- **Project Showcase**
  - Upload and share projects
  - Community feedback and likes
  - GitHub integration
  - Live demo links

### For Organizers

- **Event Management**
  - Create and manage events
  - Track registrations
  - Team formation tools
  - Analytics dashboard

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: Next.js 16.2 (App Router)
- **Language**: TypeScript 5.0
- **Styling**: Tailwind CSS 4.0
- **UI Components**: Shadcn/ui, Radix UI
- **Animations**: Framer Motion, Lottie
- **Maps**: Mapbox GL JS, React Leaflet
- **Charts**: Recharts

### Backend

- **Runtime**: Node.js 18+
- **API**: Next.js API Routes
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma 5.22
- **Authentication**: Supabase Auth
- **Caching**: Upstash Redis
- **File Storage**: Supabase Storage

### AI & ML

- **Embeddings**: OpenAI text-embedding-3-small
- **Vector Search**: Pinecone
- **Matching Algorithm**: Custom similarity scoring

### DevOps

- **Hosting**: Vercel
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry
- **Analytics**: Vercel Analytics
- **Testing**: Jest, Playwright, React Testing Library

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- PostgreSQL database (or Supabase account)
- Redis instance (or Upstash account)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/hackmate.git
   cd hackmate
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in your environment variables:

   ```env
   # Database
   DATABASE_URL="postgresql://..."
   DIRECT_URL="postgresql://..."

   # Supabase
   NEXT_PUBLIC_SUPABASE_URL="https://..."
   NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
   SUPABASE_SERVICE_ROLE_KEY="..."

   # OpenAI
   OPENAI_API_KEY="sk-..."

   # Redis
   UPSTASH_REDIS_REST_URL="https://..."
   UPSTASH_REDIS_REST_TOKEN="..."

   # Mapbox
   NEXT_PUBLIC_MAPBOX_TOKEN="pk...."

   # Auth
   NEXTAUTH_SECRET="..."
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**

   ```bash
   # Generate Prisma client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Seed database (optional)
   npm run db:seed
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

### Quick Setup Script

For a guided setup experience:

```bash
npm run setup
```

---

## 📦 Deployment

### Deploy to Vercel (Recommended)

1. **Install Vercel CLI**

   ```bash
   npm i -g vercel
   ```

2. **Deploy**

   ```bash
   vercel --prod
   ```

3. **Set environment variables**

   Add all required environment variables in the Vercel dashboard.

### Manual Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed deployment instructions including:

- Environment variable setup
- Database migrations
- CDN configuration
- Monitoring setup
- CI/CD pipeline

---

## 📚 Documentation

- **[User Guide](USER_GUIDE.md)** - Complete guide for using HackMate
- **[API Documentation](API_DOCUMENTATION.md)** - REST API reference
- **[Deployment Guide](DEPLOYMENT_GUIDE.md)** - Production deployment instructions
- **[Setup Guide](SETUP_GUIDE.md)** - Development environment setup
- **[Contributing Guide](CONTRIBUTING.md)** - How to contribute to the project

---

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# E2E tests
npm run test:e2e

# E2E with UI
npm run test:e2e:ui
```

### Test Coverage

Current coverage: **85%+**

- Unit Tests: 90%
- Integration Tests: 80%
- E2E Tests: Critical user flows

---

## 🔧 Development

### Project Structure

```
hackmate/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Dashboard pages
│   ├── events/            # Event pages
│   ├── matches/           # Matching pages
│   ├── teams/             # Team pages
│   └── projects/          # Project pages
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── events/           # Event components
│   ├── matches/          # Matching components
│   └── teams/            # Team components
├── lib/                   # Utility functions
│   ├── api/              # API clients
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Helper functions
│   └── validations/      # Zod schemas
├── prisma/               # Database schema
├── public/               # Static assets
└── scripts/              # Utility scripts
```

### Available Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:seed          # Seed database
npm run db:studio        # Open Prisma Studio

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
npm run format           # Format with Prettier
npm run type-check       # TypeScript type checking

# Testing
npm test                 # Run all tests
npm run test:unit        # Run unit tests
npm run test:integration # Run integration tests
npm run test:e2e         # Run E2E tests
```

---

## 🤝 Contributing

We welcome contributions from the community! Please read our [Contributing Guide](CONTRIBUTING.md) to get started.

### Quick Start for Contributors

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the [TypeScript style guide](https://google.github.io/styleguide/tsguide.html)
- Write tests for new features
- Update documentation as needed
- Keep PRs focused and atomic

---

## 🐛 Bug Reports

Found a bug? Please [open an issue](https://github.com/yourusername/hackmate/issues/new?template=bug_report.md) with:

- Clear description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details

---

## 💡 Feature Requests

Have an idea? [Submit a feature request](https://github.com/yourusername/hackmate/issues/new?template=feature_request.md) with:

- Problem description
- Proposed solution
- Alternative solutions
- Additional context

---

## 📊 Project Status

- ✅ Phase 1: Foundation Setup
- ✅ Phase 2: Backend Foundation
- ✅ Phase 3: AI Matching Engine
- ✅ Phase 4: Event Discovery
- ✅ Phase 5: Frontend Polish
- ✅ Phase 6: Team Management
- ✅ Phase 7: Project Showcase
- ✅ Phase 8: Testing & QA
- 🚀 Phase 9: Deployment & Launch (In Progress)

---

## 🌟 Roadmap

### Q2 2026

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Team recommendations
- [ ] Skill endorsements

### Q3 2026

- [ ] Video chat integration
- [ ] Mentorship program
- [ ] Hackathon organizer tools
- [ ] API webhooks

### Q4 2026

- [ ] AI project idea generator
- [ ] Code collaboration tools
- [ ] Achievement system
- [ ] Community forums

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [Vercel](https://vercel.com/) - Hosting and deployment
- [Supabase](https://supabase.com/) - Database and authentication
- [OpenAI](https://openai.com/) - AI embeddings
- [Shadcn/ui](https://ui.shadcn.com/) - UI components
- All our amazing [contributors](https://github.com/yourusername/hackmate/graphs/contributors)

---

## 📞 Support

- **Email**: support@hackmate.com
- **Discord**: [Join our community](https://discord.gg/hackmate)
- **Twitter**: [@hackmate](https://twitter.com/hackmate)
- **Documentation**: [docs.hackmate.com](https://docs.hackmate.com)

---

## 🔗 Links

- **Website**: [hackmate.vercel.app](https://hackmate.vercel.app)
- **Documentation**: [User Guide](USER_GUIDE.md)
- **API Docs**: [API Documentation](API_DOCUMENTATION.md)
- **Blog**: [blog.hackmate.com](https://blog.hackmate.com)
- **Status**: [status.hackmate.com](https://status.hackmate.com)

---

<div align="center">

**Built with ❤️ by the HackMate Team**

[⬆ Back to Top](#-hackmate---find-your-perfect-hackathon-team)

</div>
