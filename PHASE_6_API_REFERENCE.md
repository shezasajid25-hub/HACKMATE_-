# Phase 6 API Reference Guide

Quick reference for all Team Management & Collaboration endpoints.

## 🔐 Authentication

All endpoints require authentication via `requireAuth()`. User must be logged in.

---

## 📋 Team Member Management

### List Team Members

```http
GET /api/teams/{teamId}/members
```

**Access:** Team members only  
**Returns:** Array of team members with user details and skills

### Add Team Member

```http
POST /api/teams/{teamId}/members
Content-Type: application/json

{
  "userId": "uuid",
  "role": "MEMBER" | "ADMIN"  // Optional, default: MEMBER
}
```

**Access:** Team owner or admin  
**Returns:** Created team member record

### Update Member Role

```http
PATCH /api/teams/{teamId}/members/{userId}
Content-Type: application/json

{
  "role": "MEMBER" | "ADMIN"
}
```

**Access:** Team owner only  
**Returns:** Updated team member record

### Remove Member / Leave Team

```http
DELETE /api/teams/{teamId}/members/{userId}
```

**Access:** Team owner (to remove others) or self (to leave)  
**Returns:** Success message

---

## 📨 Team Invitations

### List Invitations

```http
GET /api/teams/{teamId}/invitations
```

**Access:** Team owner or admin  
**Returns:** Array of pending/responded invitations

### Send Invitation

```http
POST /api/teams/{teamId}/invitations
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Access:** Team owner or admin  
**Returns:** Created invitation record

### Respond to Invitation

```http
PATCH /api/teams/{teamId}/invitations/{invitationId}
Content-Type: application/json

{
  "status": "ACCEPTED" | "DECLINED"
}
```

**Access:** Invited user only  
**Returns:** Updated invitation record

### Cancel Invitation

```http
DELETE /api/teams/{teamId}/invitations/{invitationId}
```

**Access:** Team owner or admin  
**Returns:** Success message

---

## 🚪 Team Discovery

### Join Public Team

```http
POST /api/teams/{teamId}/join
```

**Access:** Any authenticated user  
**Returns:** Created team member record  
**Note:** Only works if team `isLookingForMembers` is true

---

## 💬 Team Messages

### Get Messages

```http
GET /api/teams/{teamId}/messages?limit=50&before={messageId}
```

**Access:** Team members only  
**Query Params:**

- `limit` (optional): Number of messages (default: 50, max: 100)
- `before` (optional): Message ID for pagination

**Returns:**

```json
{
  "messages": [...],
  "hasMore": boolean,
  "cursor": "messageId" | null
}
```

### Send Message

```http
POST /api/teams/{teamId}/messages
Content-Type: application/json

{
  "content": "Message text (max 5000 chars)"
}
```

**Access:** Team members only  
**Returns:** Created message with user details

---

## ✅ Team Tasks

### List Tasks

```http
GET /api/teams/{teamId}/tasks?status=TODO&assignedToId={userId}
```

**Access:** Team members only  
**Query Params:**

- `status` (optional): Filter by status
- `assignedToId` (optional): Filter by assigned user

**Returns:** Array of tasks with assignee and creator details

### Create Task

```http
POST /api/teams/{teamId}/tasks
Content-Type: application/json

{
  "title": "Task title (required, max 200 chars)",
  "description": "Task description (optional, max 2000 chars)",
  "assignedToId": "uuid (optional)",
  "status": "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED" | "CANCELLED",
  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  "dueDate": "2026-05-15T10:00:00Z (optional)"
}
```

**Access:** Team members only  
**Returns:** Created task with full details

### Update Task

```http
PATCH /api/teams/{teamId}/tasks/{taskId}
Content-Type: application/json

{
  "title": "Updated title (optional)",
  "description": "Updated description (optional)",
  "assignedToId": "uuid (optional, null to unassign)",
  "status": "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED" | "CANCELLED",
  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  "dueDate": "2026-05-15T10:00:00Z (optional, null to remove)"
}
```

**Access:** Team members only  
**Returns:** Updated task

### Delete Task

```http
DELETE /api/teams/{teamId}/tasks/{taskId}
```

**Access:** Task creator or team owner  
**Returns:** Success message

---

## 📁 Team Files

### List Files

```http
GET /api/teams/{teamId}/files
```

**Access:** Team members only  
**Returns:** Array of file metadata with uploader details

### Add File Reference

```http
POST /api/teams/{teamId}/files
Content-Type: application/json

{
  "fileName": "document.pdf",
  "fileUrl": "https://storage.example.com/file.pdf",
  "fileSize": 1024000,  // bytes
  "mimeType": "application/pdf",
  "description": "Optional description (max 500 chars)"
}
```

**Access:** Team members only  
**Validation:** Max file size 50MB  
**Returns:** Created file record  
**Note:** This stores metadata only. Actual file upload should be handled separately.

---

## 📊 Team Activity Feed

### Get Activity Feed

```http
GET /api/teams/{teamId}/activity?limit=50&before={activityId}
```

**Access:** Team members only  
**Query Params:**

- `limit` (optional): Number of activities (default: 50, max: 100)
- `before` (optional): Activity ID for pagination

**Returns:**

```json
{
  "activities": [...],
  "hasMore": boolean,
  "cursor": "activityId" | null
}
```

**Activity Types:**

- `MEMBER_JOINED` - New member joined
- `MEMBER_LEFT` - Member left team
- `MEMBER_ROLE_CHANGED` - Role updated
- `TASK_CREATED` - New task created
- `TASK_ASSIGNED` - Task assigned to member
- `TASK_COMPLETED` - Task marked complete
- `FILE_UPLOADED` - File added
- `MESSAGE_SENT` - Message sent
- `TEAM_UPDATED` - Team settings changed

---

## 🔔 Automatic Notifications

The following actions trigger notifications:

| Action              | Recipient     | Type            |
| ------------------- | ------------- | --------------- |
| Member added        | Added user    | TEAM_INVITATION |
| Member removed      | Removed user  | SYSTEM          |
| Role changed        | Affected user | SYSTEM          |
| Invitation sent     | Invited user  | TEAM_INVITATION |
| Invitation accepted | Team owner    | TEAM_REQUEST    |
| Member joined       | Team owner    | TEAM_REQUEST    |
| Task assigned       | Assigned user | SYSTEM          |

---

## 📝 Common Response Formats

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "statusCode": 400
  }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

---

## 🚨 Common Error Codes

| Code               | Status | Description              |
| ------------------ | ------ | ------------------------ |
| `NOT_FOUND`        | 404    | Resource not found       |
| `FORBIDDEN`        | 403    | Insufficient permissions |
| `BAD_REQUEST`      | 400    | Invalid input data       |
| `UNAUTHORIZED`     | 401    | Not authenticated        |
| `VALIDATION_ERROR` | 400    | Schema validation failed |

---

## 💡 Usage Examples

### Complete Team Formation Flow

```javascript
// 1. Create team
POST /api/teams
{ "name": "Awesome Team", "maxMembers": 5 }

// 2. Invite members
POST /api/teams/{teamId}/invitations
{ "email": "member@example.com" }

// 3. Member accepts
PATCH /api/teams/{teamId}/invitations/{invitationId}
{ "status": "ACCEPTED" }

// 4. Create first task
POST /api/teams/{teamId}/tasks
{
  "title": "Setup project",
  "assignedToId": "{userId}",
  "priority": "HIGH"
}
```

### Task Management Flow

```javascript
// 1. Create task
POST /api/teams/{teamId}/tasks
{ "title": "Implement feature", "status": "TODO" }

// 2. Assign to member
PATCH /api/teams/{teamId}/tasks/{taskId}
{ "assignedToId": "{userId}", "status": "IN_PROGRESS" }

// 3. Mark complete
PATCH /api/teams/{teamId}/tasks/{taskId}
{ "status": "COMPLETED" }
```

### Real-time Updates (Polling)

```javascript
// Poll for new messages every 5 seconds
setInterval(async () => {
  const response = await fetch(`/api/teams/${teamId}/messages?limit=10`);
  const { messages } = await response.json();
  updateUI(messages);
}, 5000);
```

---

## 🔒 Permission Matrix

| Action           | Owner    | Admin | Member   |
| ---------------- | -------- | ----- | -------- |
| View team        | ✅       | ✅    | ✅       |
| Update team      | ✅       | ❌    | ❌       |
| Delete team      | ✅       | ❌    | ❌       |
| Add members      | ✅       | ✅    | ❌       |
| Remove members   | ✅       | ✅    | ❌       |
| Change roles     | ✅       | ❌    | ❌       |
| Send invitations | ✅       | ✅    | ❌       |
| Send messages    | ✅       | ✅    | ✅       |
| Create tasks     | ✅       | ✅    | ✅       |
| Update tasks     | ✅       | ✅    | ✅       |
| Delete tasks     | ✅ (any) | ❌    | ✅ (own) |
| Upload files     | ✅       | ✅    | ✅       |
| View activity    | ✅       | ✅    | ✅       |

---

_Made with ❤️ by Bob_
