# Project Management System — Standalone API Package

## Overview

This package contains **12 standalone REST APIs** for all grids and modules of the Project Management System. Each API runs independently on its own port.

**No frontend required.** These are pure JSON APIs that any client (Postman, curl, your app, a third-party system) can call.

---

## Quick Start

### Prerequisites
- **Node.js** (v16 or later)
- **MongoDB** (local or cloud — e.g., MongoDB Atlas)

### Setup

```bash
# 1. Install dependencies for ALL grids (run from this folder)
cd grids/auth && npm install
cd ../assumptions && npm install
cd ../dependencies && npm install
cd ../features && npm install
cd ../milestones && npm install
cd ../out-of-scope && npm install
cd ../project-schedule && npm install
cd ../streams && npm install
cd ../queries-responses && npm install
cd ../resources && npm install
cd ../projects && npm install
cd ../technical-stack && npm install
cd ../../

# 2. (Optional) Set AUTH_ENABLED=false to disable JWT authentication for testing
#    Create a .env file in each grid's folder with:
#      AUTH_ENABLED=false
#      MONGO_URI=mongodb://localhost:27017/<db_name>

# 3. Start all servers at once
node start-all.js

# OR start individual servers:
node grids/auth/server.js
node grids/assumptions/server.js
# ... etc
```

---

## API Authentication

Each grid has JWT authentication middleware that can be **disabled** for testing:

```
# In the grid's .env file or environment:
AUTH_ENABLED=false   # ← Set this to disable auth
```

When auth is enabled, pass the token as:
- `Authorization: Bearer <token>` header, or
- `?token=<token>` query parameter, or
- `x-auth-token: <token>` header

Default JWT secret: `pms-jwt-secret-key-change-in-production`

---

## API Endpoints Reference

### 1. Auth API → Port `5008`
Base: `http://localhost:5008/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with `{ username, password }` — returns JWT token |
| POST | `/api/auth/register-first-admin` | Register first admin: `{ username, password, displayName }` |
| GET | `/api/auth/admin-exists` | Check if any admin exists |
| GET | `/api/auth/me` | Get current user profile (requires auth) |
| PUT | `/api/auth/password` | Change password: `{ currentPassword, newPassword }` |
| GET | `/api/admin/users` | List all users (admin only) |
| GET | `/api/admin/users/:id` | Get user by ID |
| PUT | `/api/admin/users/:id` | Update user |
| DELETE | `/api/admin/users/:id` | Deactivate user |
| POST | `/api/admin/users/reset-password/:id` | Reset user's password |
| GET | `/api/admin/stats` | Get user statistics |
| GET | `/api/health` | Health check |

---

### 2. Assumptions Grid → Port `5004`
Base: `http://localhost:5004/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/assumptions` | List all assumptions |
| | | `?search=keyword` — filter by text |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/assumptions` | Create: `{ text, projectName, version }` |
| PUT | `/api/assumptions/:id` | Update: `{ text }` |
| DELETE | `/api/assumptions/:id` | Delete an assumption |
| GET | `/api/health` | Health check |

---

### 3. Dependencies Grid → Port `5005`
Base: `http://localhost:5005/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dependencies` | List all dependencies |
| | | `?search=keyword` — filter by text |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/dependencies` | Create: `{ text, projectName, version }` |
| PUT | `/api/dependencies/:id` | Update: `{ text }` |
| DELETE | `/api/dependencies/:id` | Delete a dependency |
| GET | `/api/health` | Health check |

---

### 4. Features Grid → Port `5006`
Base: `http://localhost:5006/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/features` | List all features |
| | | `?search=keyword` — search across all fields |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/features` | Create: `{ projectName, version, platform, module, subModule, question, answer, effortsHours }` |
| PUT | `/api/features/:id` | Update any fields |
| DELETE | `/api/features/:id` | Delete a feature |
| GET | `/api/health` | Health check |

---

### 5. Milestones Grid → Port `5009`
Base: `http://localhost:5009/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/milestones` | List all milestones |
| | | `?search=keyword` — filter by name/date |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/milestones` | Create: `{ milestone, date, projectName, version }` |
| PUT | `/api/milestones/:id` | Update: `{ milestone, date }` |
| DELETE | `/api/milestones/:id` | Delete a milestone |
| GET | `/api/health` | Health check |

---

### 6. Out of Scope Grid → Port `5012`
Base: `http://localhost:5012/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/out-of-scope` | List all out-of-scope items |
| | | `?search=keyword` — filter by text |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/out-of-scope` | Create: `{ text, projectName, version }` |
| PUT | `/api/out-of-scope/:id` | Update: `{ text }` |
| DELETE | `/api/out-of-scope/:id` | Delete an item |
| GET | `/api/health` | Health check |

---

### 7. Project Schedule Grid → Port `5011`
Base: `http://localhost:5011/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/schedule` | List all schedule items |
| | | `?search=keyword` — filter by task/subtask |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/schedule` | Create: `{ projectName, version, task, subTask, plannedStartDate, plannedEndDate, actualStartDate, actualEndDate, percentage, milestone }` |
| PUT | `/api/schedule/:id` | Update task fields |
| DELETE | `/api/schedule/:id` | Delete a schedule item |
| GET | `/api/health` | Health check |

---

### 8. Streams Grid → Port `5007`
Base: `http://localhost:5007/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/streams` | List all streams |
| | | `?search=keyword` — filter by name |
| | | `?projectName=xxx&version=yyy` — filter by project |
| POST | `/api/streams` | Create: `{ streamName, percentage, projectName, version }` |
| POST | `/api/streams/seed` | Seed default streams: `{ projectName, version }` |
| PUT | `/api/streams/:id` | Update: `{ streamName, percentage }` |
| DELETE | `/api/streams/:id` | Delete a stream |
| GET | `/api/health` | Health check |

---

### 9. Queries & Responses Grid → Port `5002`
Base: `http://localhost:5002/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/grids` | List all grids |
| GET | `/api/grids/:gridId` | Get grid with all rows |
| GET | `/api/grids/:gridId/rows` | Get rows (with pagination & search) |
| | | `?search=keyword&page=1&limit=100` |
| POST | `/api/grids/seed` | Seed default grid: `{ name }` |
| POST | `/api/grids/:gridId/rows` | Create a row: `{ data: { query, response } }` |
| PUT | `/api/grids/rows/:rowId` | Update a row's data: `{ data: { query, response } }` |
| DELETE | `/api/grids/rows/:rowId` | Delete a row |
| POST | `/api/share/generate` | Generate share link: `{ gridId }` |
| GET | `/api/share/:token` | Public Q&A page (HTML) |
| POST | `/api/share/:token` | Submit answer: `{ rowId, response }` |
| GET | `/api/health` | Health check |

---

### 10. Resource Grid → Port `5003`
Base: `http://localhost:5003/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/resources` | List all resources |
| POST | `/api/resources` | Create a resource |
| PUT | `/api/resources/:id` | Update a resource |
| DELETE | `/api/resources/:id` | Delete a resource |
| GET | `/` | Root health check |

---

### 11. Projects Grid → Port `5001`
Base: `http://localhost:5001/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List all projects |
| POST | `/api/projects` | Create a project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |
| GET | `/api/auth` | Auth endpoints |
| GET | `/api/health` | Health check |

---

### 12. Technical Stack Grid → Port `5000`
Base: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/grids` | List all technical stack items |
| POST | `/api/grids` | Create an item |
| PUT | `/api/grids/:id` | Update an item |
| DELETE | `/api/grids/:id` | Delete an item |
| GET | `/` | Root health check |

---

## Quick Test — Sample curl Commands

```bash
# Disable auth for testing, then test each API:

# Assumptions
curl http://localhost:5004/api/assumptions
curl -X POST http://localhost:5004/api/assumptions -H "Content-Type: application/json" -d '{"text":"Test assumption"}'

# Features
curl http://localhost:5006/api/features
curl -X POST http://localhost:5006/api/features -H "Content-Type: application/json" -d '{"platform":"Web","question":"Test?"}'

# Milestones
curl http://localhost:5009/api/milestones
curl -X POST http://localhost:5009/api/milestones -H "Content-Type: application/json" -d '{"milestone":"Phase 1","date":"2025-01-01"}'

# Streams
curl http://localhost:5007/api/streams
curl -X POST http://localhost:5007/api/streams -H "Content-Type: application/json" -d '{"streamName":"Testing","percentage":50}'
```

### 13. Dynamic Questionnaire → Port `3001`
Base: `http://localhost:3001/api/v1`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/questionnaires` | List all questionnaires |
| GET | `/api/v1/questionnaires/published` | List only published questionnaires |
| GET | `/api/v1/questionnaires/:id` | Get questionnaire by ID |
| POST | `/api/v1/questionnaires` | Create: `{ title, description }` |
| PUT | `/api/v1/questionnaires/:id` | Update: `{ title, description, status }` |
| DELETE | `/api/v1/questionnaires/:id` | Delete a questionnaire |
| POST | `/api/v1/questionnaires/:id/publish` | Publish a questionnaire |
| POST | `/api/v1/questionnaires/:id/copy` | Clone: `{ title, description }` |
| GET | `/api/v1/questions` | List all questions |
| GET | `/api/v1/questions/:id` | Get question by ID |
| GET | `/api/v1/questions/questionnaire/:questionnaireId` | Get questions for a questionnaire |
| POST | `/api/v1/questions` | Create: `{ questionnaireId, questionText, questionType }` |
| PUT | `/api/v1/questions/:id` | Update a question |
| DELETE | `/api/v1/questions/:id` | Delete a question |
| GET | `/api/v1/options/question/:questionId` | Get options for a question |
| POST | `/api/v1/options` | Create: `{ questionId, optionText, displayOrder }` |
| PUT | `/api/v1/options/:id` | Update an option |
| DELETE | `/api/v1/options/:id` | Delete an option |
| GET | `/api/v1/rules` | List all rules |
| POST | `/api/v1/rules` | Create: `{ questionId, optionId, nextQuestionId }` |
| DELETE | `/api/v1/rules/:id` | Delete a rule |
| POST | `/api/v1/engine/next-question` | Get next question: `{ questionId, selectedOptionId }` |
| GET | `/api/v1/submissions` | List all submissions |
| POST | `/api/v1/submissions` | Create: `{ questionnaireId, userId, answers }` |
| GET | `/api/v1/questionnaires/status` | Get all questionnaire statuses |
| GET | `/api/v1/questionnaires/status/:questionnaireId` | Get status for one questionnaire |
| GET | `/api/health` | Health check |

> **Note:** The Dynamic Questionnaire now uses **MongoDB** for persistence (same as all other grids). It connects to the database specified in `MONGO_URI`.

---

## Port Summary

| Grid | Port |
|------|------|
| Technical Stack | 5000 |
| Projects | 5001 |
| Queries & Responses | 5002 |
| Resources | 5003 |
| Assumptions | 5004 |
| Dependencies | 5005 |
| Features | 5006 |
| Streams | 5007 |
| Auth | 5008 |
| Milestones | 5009 |
| Project Schedule | 5011 |
| Out of Scope | 5012 |
| **Questionnaire** | **3001** |
