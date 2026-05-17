import { PrismaClient, SkillLevel, EventStatus, TeamRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Clean existing data
  console.log("🧹 Cleaning existing data...");
  await prisma?.notification?.deleteMany();
  await prisma?.match?.deleteMany();
  await prisma?.project?.deleteMany();
  await prisma?.teamInvitation?.deleteMany();
  await prisma?.teamMember?.deleteMany();
  await prisma?.team?.deleteMany();
  await prisma?.eventRegistration?.deleteMany();
  await prisma?.event?.deleteMany();
  await prisma?.userInterest?.deleteMany();
  await prisma?.userSkill?.deleteMany();
  await prisma?.user?.deleteMany();

  // Create sample users
  console.log("👥 Creating users...");
  const users = await Promise.all([
    prisma?.user?.create({
      data: {
        email: "alice@example.com",
        name: "Alice Johnson",
        bio: "Full-stack developer passionate about AI and web technologies",
        location: "San Francisco, CA",
        githubUrl: "https://github.com/alice",
        lookingForTeam: true,
        skills: {
          create: [
            { skillName: "React", proficiency: SkillLevel?.EXPERT, yearsOfExp: 5 },
            { skillName: "Node.js", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 4 },
            { skillName: "TypeScript", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 3 },
            { skillName: "Python", proficiency: SkillLevel?.INTERMEDIATE, yearsOfExp: 2 },
          ],
        },
        interests: {
          create: [
            { interest: "AI/ML" },
            { interest: "Web Development" },
            { interest: "Open Source" },
          ],
        },
      },
    }),
    prisma?.user?.create({
      data: {
        email: "bob@example.com",
        name: "Bob Smith",
        bio: "Backend engineer with expertise in scalable systems",
        location: "New York, NY",
        githubUrl: "https://github.com/bob",
        lookingForTeam: true,
        skills: {
          create: [
            { skillName: "Python", proficiency: SkillLevel?.EXPERT, yearsOfExp: 6 },
            { skillName: "Django", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 5 },
            { skillName: "PostgreSQL", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 4 },
            { skillName: "Docker", proficiency: SkillLevel?.INTERMEDIATE, yearsOfExp: 3 },
          ],
        },
        interests: {
          create: [
            { interest: "Backend Development" },
            { interest: "DevOps" },
            { interest: "Cloud Computing" },
          ],
        },
      },
    }),
    prisma?.user?.create({
      data: {
        email: "carol@example.com",
        name: "Carol Davis",
        bio: "UI/UX designer who codes",
        location: "Austin, TX",
        portfolioUrl: "https://carol.design",
        lookingForTeam: true,
        skills: {
          create: [
            { skillName: "Figma", proficiency: SkillLevel?.EXPERT, yearsOfExp: 4 },
            { skillName: "React", proficiency: SkillLevel?.INTERMEDIATE, yearsOfExp: 2 },
            { skillName: "CSS", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 5 },
            { skillName: "UI/UX Design", proficiency: SkillLevel?.EXPERT, yearsOfExp: 6 },
          ],
        },
        interests: {
          create: [
            { interest: "Design Systems" },
            { interest: "Accessibility" },
            { interest: "Frontend Development" },
          ],
        },
      },
    }),
    prisma?.user?.create({
      data: {
        email: "david@example.com",
        name: "David Lee",
        bio: "Mobile developer and blockchain enthusiast",
        location: "Seattle, WA",
        githubUrl: "https://github.com/david",
        lookingForTeam: true,
        skills: {
          create: [
            { skillName: "React Native", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 4 },
            { skillName: "Swift", proficiency: SkillLevel?.INTERMEDIATE, yearsOfExp: 3 },
            { skillName: "Solidity", proficiency: SkillLevel?.BEGINNER, yearsOfExp: 1 },
            { skillName: "JavaScript", proficiency: SkillLevel?.ADVANCED, yearsOfExp: 5 },
          ],
        },
        interests: {
          create: [
            { interest: "Mobile Development" },
            { interest: "Blockchain" },
            { interest: "Web3" },
          ],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${users?.length} users`);

  // Create sample events
  console.log("📅 Creating events...");
  const events = await Promise.all([
    prisma?.event?.create({
      data: {
        title: "TechCrunch Disrupt Hackathon 2024",
        description:
          "Build the next big thing in 48 hours! Join developers, designers, and entrepreneurs from around the world.",
        shortDesc: "Build innovative tech solutions in 48 hours",
        organizerName: "TechCrunch",
        website: "https://techcrunch.com/events",
        isVirtual: false,
        venue: "Moscone Center",
        address: "747 Howard St",
        city: "San Francisco",
        country: "USA",
        latitude: 37.7842,
        longitude: -122.4016,
        startDate: new Date("2024-09-15T09:00:00Z"),
        endDate: new Date("2024-09-17T18:00:00Z"),
        registrationDeadline: new Date("2024-09-10T23:59:59Z"),
        maxTeamSize: 5,
        minTeamSize: 1,
        maxParticipants: 500,
        prizePool: "$100,000",
        tags: ["AI", "Web3", "FinTech", "HealthTech"],
        status: EventStatus?.UPCOMING,
      },
    }),
    prisma?.event?.create({
      data: {
        title: "Global AI Hackathon",
        description:
          "Leverage AI to solve real-world problems. Build with GPT-4, Claude, and other cutting-edge AI models.",
        shortDesc: "AI-powered solutions for global challenges",
        organizerName: "AI Foundation",
        website: "https://aihackathon.org",
        isVirtual: true,
        startDate: new Date("2024-10-01T00:00:00Z"),
        endDate: new Date("2024-10-03T23:59:59Z"),
        registrationDeadline: new Date("2024-09-25T23:59:59Z"),
        maxTeamSize: 4,
        minTeamSize: 1,
        prizePool: "$50,000",
        tags: ["AI", "Machine Learning", "NLP", "Computer Vision"],
        status: EventStatus?.UPCOMING,
      },
    }),
    prisma?.event?.create({
      data: {
        title: "Sustainable Tech Challenge",
        description:
          "Create technology solutions for environmental sustainability and climate change.",
        shortDesc: "Tech for a sustainable future",
        organizerName: "Green Tech Alliance",
        isVirtual: false,
        venue: "Convention Center",
        city: "Austin",
        country: "USA",
        latitude: 30.2672,
        longitude: -97.7431,
        startDate: new Date("2024-11-10T09:00:00Z"),
        endDate: new Date("2024-11-12T18:00:00Z"),
        maxTeamSize: 6,
        prizePool: "$75,000",
        tags: ["Sustainability", "CleanTech", "IoT"],
        status: EventStatus?.UPCOMING,
      },
    }),
  ]);

  console.log(`✅ Created ${events?.length} events`);

  // Register users for events
  console.log("📝 Creating event registrations...");
  await Promise.all([
    prisma?.eventRegistration?.create({
      data: { userId: users?.[0]?.id, eventId: events?.[0]?.id },
    }),
    prisma?.eventRegistration?.create({
      data: { userId: users?.[1]?.id, eventId: events?.[0]?.id },
    }),
    prisma?.eventRegistration?.create({
      data: { userId: users?.[2]?.id, eventId: events?.[1]?.id },
    }),
    prisma?.eventRegistration?.create({
      data: { userId: users?.[3]?.id, eventId: events?.[1]?.id },
    }),
  ]);

  // Create sample teams
  console.log("👥 Creating teams...");
  const team1 = await prisma?.team?.create({
    data: {
      name: "AI Innovators",
      description: "Building the future of AI-powered applications",
      eventId: events?.[0]?.id,
      ownerId: users?.[0]?.id,
      maxMembers: 4,
      requiredSkills: ["React", "Python", "AI/ML"],
      members: {
        create: [
          { userId: users?.[0]?.id, role: TeamRole?.OWNER },
          { userId: users?.[1]?.id, role: TeamRole?.MEMBER },
        ],
      },
    },
  });

  const _team2 = await prisma?.team?.create({
    data: {
      name: "Design Wizards",
      description: "Creating beautiful and functional user experiences",
      eventId: events?.[1]?.id,
      ownerId: users?.[2]?.id,
      maxMembers: 3,
      requiredSkills: ["UI/UX Design", "React", "CSS"],
      members: {
        create: [{ userId: users?.[2]?.id, role: TeamRole?.OWNER }],
      },
    },
  });

  console.log(`✅ Created 2 teams`);

  // Create sample projects
  console.log("🚀 Creating projects...");
  await Promise.all([
    prisma?.project?.create({
      data: {
        title: "AI-Powered Code Review Assistant",
        description:
          "An intelligent code review tool that uses GPT-4 to provide detailed feedback on pull requests.",
        shortDesc: "Smart code reviews with AI",
        teamId: team1?.id,
        userId: users?.[0]?.id,
        githubUrl: "https://github.com/ai-innovators/code-review-ai",
        techStack: ["React", "Node.js", "OpenAI", "TypeScript"],
        tags: ["AI", "Developer Tools", "Productivity"],
        isPublished: true,
        publishedAt: new Date(),
        viewCount: 42,
        likeCount: 15,
      },
    }),
    prisma?.project?.create({
      data: {
        title: "EcoTrack - Carbon Footprint Tracker",
        description:
          "Mobile app to track and reduce your carbon footprint with personalized recommendations.",
        shortDesc: "Track your environmental impact",
        userId: users?.[3]?.id,
        liveUrl: "https://ecotrack.app",
        techStack: ["React Native", "Firebase", "Node.js"],
        tags: ["Sustainability", "Mobile", "IoT"],
        isPublished: true,
        publishedAt: new Date(),
        viewCount: 28,
        likeCount: 9,
      },
    }),
  ]);

  console.log(`✅ Created 2 projects`);

  // Create sample matches
  console.log("🤝 Creating matches...");
  await Promise.all([
    prisma?.match?.create({
      data: {
        userId: users?.[0]?.id,
        matchedUserId: users?.[1]?.id,
        compatibilityScore: 0.85,
        skillMatchScore: 0.75,
        interestMatchScore: 0.95,
        matchReason: "Strong technical compatibility with complementary skills",
        sharedSkills: ["Python", "TypeScript"],
        sharedInterests: ["AI/ML", "Open Source"],
        status: "VIEWED",
        viewedAt: new Date(),
      },
    }),
    prisma?.match?.create({
      data: {
        userId: users?.[2]?.id,
        matchedUserId: users?.[0]?.id,
        compatibilityScore: 0.78,
        skillMatchScore: 0.65,
        interestMatchScore: 0.9,
        matchReason: "Great collaboration potential between design and development",
        sharedSkills: ["React"],
        sharedInterests: ["Web Development"],
        status: "PENDING",
      },
    }),
  ]);

  console.log(`✅ Created 2 matches`);

  console.log("✨ Database seeded successfully!");
}

main()
  ?.catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  ?.finally(async () => {
    await prisma?.$disconnect();
  });
