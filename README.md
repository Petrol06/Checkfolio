# Checkfolio

Checkfolio is a full-stack web app for tracking a personal game collection, backlog progress, ratings, and notes. It integrates with the RAWG API to search games, stores user data in PostgreSQL, and uses JWT authentication with `httpOnly` cookies.

The project was built as a portfolio piece to demonstrate a complete JavaScript application: frontend UX, backend API design, authentication, database modeling, external API integration, and CRUD workflows.

## Preview

Add screenshots here before publishing:

```txt
docs/screenshots/login.png
docs/screenshots/dashboard.png
docs/screenshots/game-detail.png
```

Example Markdown:

```md
![Login screen](docs/screenshots/login.png)
![Dashboard](docs/screenshots/dashboard.png)
![Game detail](docs/screenshots/game-detail.png)
```

## Features

- User registration, login, logout, and persisted sessions
- JWT authentication stored in `httpOnly` cookies
- Game search through the RAWG API via the backend
- Personal game collection with status tracking
- Status options: playing, done, dropped, wishlist
- Ratings from 1 to 5 stars
- Personal notes for each game
- Manual note saving with feedback
- Dashboard statistics and status filters
- Search and add-game modal with suggestions
- Visual status indicators, toasts, animations, and responsive UI
- PostgreSQL schema with relational data and constraints

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Tailwind CSS
- Lucide React icons

### Backend

- Node.js
- Express
- PostgreSQL
- `pg`
- JWT
- bcrypt
- Zod

### External API

- RAWG Video Games Database API

## Project Structure

```txt
checkfolio/
  client/        React frontend
  server/        Express API
  database/      PostgreSQL schema
  README.md
  package.json
```

## Requirements

- Node.js 20+
- PostgreSQL 15+
- RAWG API key: https://rawg.io/apidocs

## Environment Variables

Create these files locally. Do not commit real `.env` files.

### `server/.env`

```env
PORT=4000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/game_backlog
JWT_SECRET=change-me
RAWG_API_KEY=your-rawg-key
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### `client/.env`

```env
VITE_API_URL=http://localhost:4000/api
```

## Getting Started

Install dependencies from the repository root:

```bash
npm install
```

Create the database:

```bash
createdb game_backlog
```

Run the schema:

```bash
psql -d game_backlog -f database/schema.sql
```

Copy environment examples:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env` with your PostgreSQL connection string, JWT secret, and RAWG API key.

Run the app:

```bash
npm run dev
```

Frontend:

```txt
http://localhost:5173
```

Backend health check:

```txt
http://localhost:4000/api/health
```

## Windows Notes

If PowerShell blocks `npm`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

If `psql` is not in your PATH, use the full PostgreSQL binary path, for example:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres -p 5432 game_backlog
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -p 5432 -d game_backlog -f database\schema.sql
```

Adjust the PostgreSQL version and port if yours are different.

## Available Scripts

From the repository root:

```bash
npm run dev
npm run build
npm run lint
npm start
```

Workspace-specific examples:

```bash
npm run dev --workspace client
npm run dev --workspace server
npm run build --workspace client
npm run lint --workspace client
npm run lint --workspace server
```

## API Overview

### Auth

```txt
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Backlog

```txt
GET    /api/backlog
POST   /api/backlog
PATCH  /api/backlog/:id
DELETE /api/backlog/:id
```

### Games

```txt
GET /api/games/search?q=zelda
```

## Database Overview

Main tables:

- `users`
- `games`
- `backlog_entries`

Important constraints:

- Unique user email
- Unique RAWG game id in local cache
- Unique `(user_id, game_id)` pair so users cannot add the same game twice
- Rating check between 1 and 5
- Status enum for backlog states

## Portfolio Highlights

This project demonstrates:

- Full-stack JavaScript architecture
- REST API design
- Secure authentication with JWT cookies
- Password hashing with bcrypt
- PostgreSQL relational modeling
- External API integration with backend proxying
- Client-side routing and protected pages
- Form validation and API validation
- CRUD operations
- Responsive UI and UX polish
- Local development setup with npm workspaces

## Future Improvements

- Public user profiles
- Public reviews and private notes split
- Follow users and activity feed
- Tests for backend routes
- Better RAWG cache refresh strategy
- Docker Compose setup for app + PostgreSQL
- Deployment guide for Vercel + Render/Railway/Fly.io + Neon/Supabase

## Security Notes

- Never commit `.env` files.
- Keep `JWT_SECRET` private.
- Keep `RAWG_API_KEY` private.
- Use HTTPS and secure cookies in production.
- Configure CORS for the production frontend domain only.

