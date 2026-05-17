# 🔌 HackMate API Documentation

Complete API reference for HackMate platform.

## Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Matches](#matches)
4. [Events](#events)
5. [Teams](#teams)
6. [Projects](#projects)
7. [Notifications](#notifications)
8. [Error Handling](#error-handling)
9. [Rate Limiting](#rate-limiting)

---

## Base URL

```
Production: https://hackmate.vercel.app/api
Development: http://localhost:3000/api
```

## Authentication

All authenticated endpoints require a valid session cookie.

### Sign Up

Create a new user account.

```http
POST /api/auth/signup
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe"
}
```

**Response:** `201 Created`

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "message": "Account created successfully"
}
```

### Sign In

Authenticate and create a session.

```http
POST /api/auth/signin
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "message": "Signed in successfully"
}
```

### Get Session

Get current user session.

```http
GET /api/auth/session
```

**Response:** `200 OK`

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "avatar": "https://...",
    "bio": "Full-stack developer..."
  }
}
```

### Sign Out

End current session.

```http
POST /api/auth/signout
```

**Response:** `200 OK`

```json
{
  "message": "Signed out successfully"
}
```

---

## Users

### Get User Profile

Get a user's public profile.

```http
GET /api/users/:userId
```

**Response:** `200 OK`

```json
{
  "id": "uuid",
  "name": "John Doe",
  "avatar": "https://...",
  "bio": "Full-stack developer passionate about AI",
  "location": "San Francisco, CA",
  "githubUrl": "https://github.com/johndoe",
  "linkedinUrl": "https://linkedin.com/in/johndoe",
  "skills": [
    {
      "skillName": "JavaScript",
      "proficiency": "ADVANCED",
      "yearsOfExp": 5
    }
  ],
  "interests": ["AI/ML", "Web Development"],
  "lookingForTeam": true,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Update User Profile

Update current user's profile.

```http
PATCH /api/users/:userId
```

**Request Body:**

```json
{
  "name": "John Doe",
  "bio": "Updated bio",
  "location": "New York, NY",
  "githubUrl": "https://github.com/johndoe",
  "lookingForTeam": true
}
```

**Response:** `200 OK`

```json
{
  "user": {
    /* updated user object */
  },
  "message": "Profile updated successfully"
}
```

### Update User Skills

Update user's skills.

```http
PUT /api/users/:userId/skills
```

**Request Body:**

```json
{
  "skills": [
    {
      "skillName": "JavaScript",
      "proficiency": "ADVANCED",
      "yearsOfExp": 5
    },
    {
      "skillName": "Python",
      "proficiency": "INTERMEDIATE",
      "yearsOfExp": 2
    }
  ]
}
```

**Response:** `200 OK`

```json
{
  "skills": [
    /* updated skills array */
  ],
  "message": "Skills updated successfully"
}
```

---

## Matches

### Get Matches

Get AI-recommended matches for current user.

```http
GET /api/matches?limit=20&offset=0
```

**Query Parameters:**

- `limit` (optional): Number of matches to return (default: 20, max: 50)
- `offset` (optional): Pagination offset (default: 0)
- `minScore` (optional): Minimum compatibility score (0-100)

**Response:** `200 OK`

```json
{
  "matches": [
    {
      "id": "uuid",
      "matchedUser": {
        "id": "uuid",
        "name": "Jane Smith",
        "avatar": "https://...",
        "bio": "Frontend developer...",
        "skills": [...]
      },
      "compatibilityScore": 85,
      "scoreBreakdown": {
        "skillCompatibility": 90,
        "proficiencyBalance": 85,
        "interestAlignment": 80,
        "availabilityMatch": 85
      },
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 100,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

### Update Match Status

Like, pass, or connect with a match.

```http
PATCH /api/matches/:matchId
```

**Request Body:**

```json
{
  "status": "LIKED" // or "PASSED"
}
```

**Response:** `200 OK`

```json
{
  "match": {
    /* updated match object */
  },
  "connected": true, // true if both users liked each other
  "message": "Match updated successfully"
}
```

### Get Match History

Get user's match history.

```http
GET /api/matches/history?status=CONNECTED
```

**Query Parameters:**

- `status` (optional): Filter by status (PENDING, LIKED, PASSED, CONNECTED)
- `limit` (optional): Number of results (default: 20)
- `offset` (optional): Pagination offset

**Response:** `200 OK`

```json
{
  "matches": [
    /* array of match objects */
  ],
  "pagination": {
    /* pagination info */
  }
}
```

### Form Team from Match

Create a team with a matched user.

```http
POST /api/matches/form-team
```

**Request Body:**

```json
{
  "matchId": "uuid",
  "teamName": "Awesome Team",
  "description": "Building something cool",
  "eventId": "uuid" // optional
}
```

**Response:** `201 Created`

```json
{
  "team": {
    /* team object */
  },
  "message": "Team created successfully"
}
```

---

## Events

### List Events

Get all hackathon events.

```http
GET /api/events?status=UPCOMING&limit=20
```

**Query Parameters:**

- `status` (optional): UPCOMING, ONGOING, COMPLETED, CANCELLED
- `city` (optional): Filter by city
- `country` (optional): Filter by country
- `isVirtual` (optional): true/false
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `limit` (optional): Results per page (default: 20)
- `offset` (optional): Pagination offset

**Response:** `200 OK`

```json
{
  "events": [
    {
      "id": "uuid",
      "title": "AI Hackathon 2024",
      "description": "Build AI-powered applications...",
      "shortDesc": "24-hour AI hackathon",
      "organizerName": "Tech Corp",
      "website": "https://...",
      "isVirtual": false,
      "venue": "Tech Hub",
      "city": "San Francisco",
      "country": "USA",
      "latitude": 37.7749,
      "longitude": -122.4194,
      "startDate": "2024-06-01T09:00:00Z",
      "endDate": "2024-06-02T18:00:00Z",
      "registrationDeadline": "2024-05-25T23:59:59Z",
      "maxTeamSize": 4,
      "minTeamSize": 1,
      "maxParticipants": 200,
      "prizePool": "$10,000",
      "tags": ["AI", "Machine Learning"],
      "status": "UPCOMING",
      "registrationCount": 150
    }
  ],
  "pagination": {
    /* pagination info */
  }
}
```

### Get Event Details

Get detailed information about an event.

```http
GET /api/events/:eventId
```

**Response:** `200 OK`

```json
{
  "event": {
    /* full event object */
  },
  "isRegistered": true,
  "registrationStatus": "REGISTERED"
}
```

### Register for Event

Register for a hackathon event.

```http
POST /api/events/:eventId/register
```

**Request Body:**

```json
{
  "teamId": "uuid" // optional, register with existing team
}
```

**Response:** `201 Created`

```json
{
  "registration": {
    "id": "uuid",
    "eventId": "uuid",
    "userId": "uuid",
    "teamId": "uuid",
    "status": "REGISTERED",
    "registeredAt": "2024-01-01T00:00:00Z"
  },
  "message": "Registered successfully"
}
```

### Get Nearby Events

Get events near a location.

```http
GET /api/events/nearby?lat=37.7749&lng=-122.4194&radius=50
```

**Query Parameters:**

- `lat` (required): Latitude
- `lng` (required): Longitude
- `radius` (optional): Radius in km (default: 50)
- `limit` (optional): Results limit

**Response:** `200 OK`

```json
{
  "events": [
    /* array of nearby events */
  ],
  "center": { "lat": 37.7749, "lng": -122.4194 },
  "radius": 50
}
```

---

## Teams

### List Teams

Get all teams.

```http
GET /api/teams?eventId=uuid&isLookingForMembers=true
```

**Query Parameters:**

- `eventId` (optional): Filter by event
- `isLookingForMembers` (optional): Filter teams looking for members
- `limit` (optional): Results per page
- `offset` (optional): Pagination offset

**Response:** `200 OK`

```json
{
  "teams": [
    {
      "id": "uuid",
      "name": "Awesome Team",
      "description": "Building cool stuff",
      "eventId": "uuid",
      "ownerId": "uuid",
      "isLookingForMembers": true,
      "maxMembers": 4,
      "requiredSkills": ["JavaScript", "Python"],
      "memberCount": 2,
      "members": [
        {
          "user": {
            /* user object */
          },
          "role": "OWNER",
          "joinedAt": "2024-01-01T00:00:00Z"
        }
      ],
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    /* pagination info */
  }
}
```

### Create Team

Create a new team.

```http
POST /api/teams
```

**Request Body:**

```json
{
  "name": "Awesome Team",
  "description": "Building something amazing",
  "eventId": "uuid", // optional
  "maxMembers": 4,
  "requiredSkills": ["JavaScript", "Python"],
  "isLookingForMembers": true
}
```

**Response:** `201 Created`

```json
{
  "team": {
    /* team object */
  },
  "message": "Team created successfully"
}
```

### Get Team Details

Get detailed team information.

```http
GET /api/teams/:teamId
```

**Response:** `200 OK`

```json
{
  "team": {
    /* full team object with members */
  },
  "isMember": true,
  "role": "OWNER"
}
```

### Update Team

Update team information.

```http
PATCH /api/teams/:teamId
```

**Request Body:**

```json
{
  "name": "Updated Team Name",
  "description": "Updated description",
  "isLookingForMembers": false,
  "requiredSkills": ["JavaScript", "React"]
}
```

**Response:** `200 OK`

```json
{
  "team": {
    /* updated team object */
  },
  "message": "Team updated successfully"
}
```

### Join Team

Join an existing team.

```http
POST /api/teams/:teamId/join
```

**Response:** `200 OK`

```json
{
  "member": {
    /* team member object */
  },
  "message": "Joined team successfully"
}
```

### Leave Team

Leave a team.

```http
DELETE /api/teams/:teamId/members/:userId
```

**Response:** `200 OK`

```json
{
  "message": "Left team successfully"
}
```

### Team Messages

Get team chat messages.

```http
GET /api/teams/:teamId/messages?limit=50&before=timestamp
```

**Response:** `200 OK`

```json
{
  "messages": [
    {
      "id": "uuid",
      "content": "Hello team!",
      "userId": "uuid",
      "user": {
        /* user object */
      },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "hasMore": true
}
```

Send a message:

```http
POST /api/teams/:teamId/messages
```

**Request Body:**

```json
{
  "content": "Hello team!"
}
```

### Team Tasks

Get team tasks.

```http
GET /api/teams/:teamId/tasks
```

**Response:** `200 OK`

```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Implement login",
      "description": "Add user authentication",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "assignedTo": "uuid",
      "dueDate": "2024-01-15T00:00:00Z",
      "createdBy": "uuid",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

Create a task:

```http
POST /api/teams/:teamId/tasks
```

**Request Body:**

```json
{
  "title": "Implement feature",
  "description": "Detailed description",
  "assignedTo": "uuid",
  "priority": "HIGH",
  "dueDate": "2024-01-15T00:00:00Z"
}
```

---

## Projects

### List Projects

Get all projects.

```http
GET /api/projects?tags=AI,Web&limit=20
```

**Query Parameters:**

- `tags` (optional): Comma-separated tags
- `userId` (optional): Filter by user
- `teamId` (optional): Filter by team
- `limit` (optional): Results per page
- `offset` (optional): Pagination offset

**Response:** `200 OK`

```json
{
  "projects": [
    {
      "id": "uuid",
      "title": "AI Chat App",
      "description": "Real-time chat with AI",
      "technologies": ["React", "Node.js", "OpenAI"],
      "githubUrl": "https://github.com/...",
      "liveUrl": "https://...",
      "imageUrl": "https://...",
      "tags": ["AI", "Chat"],
      "teamId": "uuid",
      "userId": "uuid",
      "likeCount": 42,
      "commentCount": 15,
      "isLiked": false,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    /* pagination info */
  }
}
```

### Create Project

Upload a new project.

```http
POST /api/projects
```

**Request Body:**

```json
{
  "title": "AI Chat App",
  "description": "Real-time chat application with AI",
  "technologies": ["React", "Node.js", "OpenAI"],
  "githubUrl": "https://github.com/user/project",
  "liveUrl": "https://project.com",
  "tags": ["AI", "Chat"],
  "teamId": "uuid" // optional
}
```

**Response:** `201 Created`

```json
{
  "project": {
    /* project object */
  },
  "message": "Project created successfully"
}
```

### Like Project

Like or unlike a project.

```http
POST /api/projects/:projectId/like
```

**Response:** `200 OK`

```json
{
  "liked": true,
  "likeCount": 43,
  "message": "Project liked"
}
```

### Project Comments

Get project comments.

```http
GET /api/projects/:projectId/comments
```

**Response:** `200 OK`

```json
{
  "comments": [
    {
      "id": "uuid",
      "content": "Great project!",
      "userId": "uuid",
      "user": {
        /* user object */
      },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

Add a comment:

```http
POST /api/projects/:projectId/comments
```

**Request Body:**

```json
{
  "content": "Great project!"
}
```

---

## Notifications

### Get Notifications

Get user notifications.

```http
GET /api/notifications?unreadOnly=true&limit=20
```

**Query Parameters:**

- `unreadOnly` (optional): Show only unread notifications
- `limit` (optional): Results per page

**Response:** `200 OK`

```json
{
  "notifications": [
    {
      "id": "uuid",
      "type": "MATCH",
      "title": "New Match!",
      "message": "You matched with Jane Smith",
      "data": { "matchId": "uuid" },
      "read": false,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "unreadCount": 5
}
```

### Mark as Read

Mark notification as read.

```http
PATCH /api/notifications/:notificationId
```

**Request Body:**

```json
{
  "read": true
}
```

**Response:** `200 OK`

```json
{
  "notification": {
    /* updated notification */
  },
  "message": "Notification marked as read"
}
```

---

## Error Handling

All errors follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    /* additional error details */
  }
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

### Common Error Codes

- `VALIDATION_ERROR` - Invalid input data
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource conflict
- `RATE_LIMIT_EXCEEDED` - Too many requests

---

## Rate Limiting

API endpoints are rate-limited to prevent abuse.

### Limits

- **Authenticated requests**: 100 requests per minute
- **Unauthenticated requests**: 20 requests per minute
- **Embedding generation**: 10 requests per minute

### Headers

Rate limit information is included in response headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640000000
```

### Rate Limit Exceeded

When rate limit is exceeded:

```json
{
  "error": "Rate limit exceeded",
  "code": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 60
}
```

---

## Webhooks (Coming Soon)

Subscribe to real-time events:

- New matches
- Team invitations
- Event registrations
- Project comments

---

## SDKs (Coming Soon)

Official SDKs:

- JavaScript/TypeScript
- Python
- Go

---

**API Version**: 1.0.0  
**Last Updated**: 2026-05-11  
**Support**: api@hackmate.com
