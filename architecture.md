# Architecture

## Overview

MERN Notes App: users sign up, log in and manage private notes with a rich text editor.

## Tech Stack

Node.js, Express 5, MongoDB (Mongoose), React, JWT auth, Pino (planned), Mocha/Chai and Jest (planned), SonarQube (planned).

## Backend Structure

backend/src: config (db), models (User, Note), controllers, routes, middleware, utils.
Flow: request → route → middleware (auth) → controller → model → response.

## Database Schema

- User: name, email (unique), password (hashed, hidden by default), timestamps
- Note: title, content, user (ObjectId → User), timestamps

## Authentication

- Passwords hashed with bcrypt (10 salt rounds)
- JWT issued on signup/login, sent as `Authorization: Bearer <token>`
- `protect` middleware verifies the token and attaches the user to `req`

## API Endpoints

| Method | Route            | Auth | Purpose                     |
| ------ | ---------------- | ---- | --------------------------- |
| POST   | /api/auth/signup | No   | Register                    |
| POST   | /api/auth/login  | No   | Log in                      |
| POST   | /api/auth/logout | Yes  | Log out                     |
| GET    | /api/auth/me     | Yes  | Current user                |
| POST   | /api/notes       | Yes  | Create a note               |
| GET    | /api/notes       | Yes  | List my notes               |
| GET    | /api/notes/:id   | Yes  | Get one of my notes         |
| PATCH  | /api/notes/:id   | Yes  | Update title and/or content |
| DELETE | /api/notes/:id   | Yes  | Delete a note               |

### Notes security

- Every query is filtered by the logged-in user's id, so users can only access their own notes (other users' notes return 404)
- Note HTML is sanitized on save (`sanitize-html`) to prevent XSS

## Frontend

- React (Vite, JavaScript) with React Router, Axios and Tailwind CSS v4
- Design tokens (colors, radii, shadows) are defined in `src/index.css` under `@theme`, based on DESIGN.md
- Structure: `src/api` (Axios instance), `src/pages`; `components`, `context` and `routes` are added with the features that use them
- API base URL comes from `VITE_API_URL`; the JWT is attached to requests by an Axios interceptor

### Authentication (frontend)

- `AuthProvider` (React Context) holds the user and exposes signup, login and logout via the `useAuth` hook
- The JWT is stored in `localStorage` and attached by the Axios interceptor; on load the session is restored via `GET /auth/me`
- `ProtectedRoute` guards private pages (redirects to /login); `PublicRoute` keeps logged-in users off login/signup
- API calls live in `src/api/auth.js`; pages handle errors with a single try/catch

### Dashboard

- Notes are loaded on mount from `GET /api/notes` through `src/api/notes.js`; the page handles loading, empty, error (with retry) and ready states
- Note cards show the title, a plain-text preview (HTML is stripped with `DOMParser` and never rendered as HTML) and the last-updated date
- `AppHeader` (brand, user name, logout) is shared by authenticated pages

### Note editor

- `/notes/new` and `/notes/:id` share one `NoteEditor` page for create, edit and delete (delete asks for confirmation)
- Rich text uses Tiptap (bold, italic, strikethrough, H1/H2, lists, quote); it outputs HTML that the backend sanitizes on save, and the toolbar only offers formatting the backend allows
- After saving, deleting or cancelling the user returns to the dashboard

### Profile

- `/profile` (protected) shows the user's initials, name and email from the auth context, with a logout button
- The user name in `AppHeader` links to it from every authenticated page

### Frontend tests

- Jest + React Testing Library (`npm test` in `frontend/`), jsdom environment, Babel for JSX
- API modules are mocked, so tests never touch the network; they cover utilities, the auth and notes API helpers, components, route guards, the auth provider and the login, signup, dashboard, note editor, profile and not-found pages (the rich text editor itself is replaced by a textarea in page tests)
- `npm run test:coverage` writes an lcov report to `frontend/coverage` (ignored by Git) for SonarQube

## Logging and Error Handling

- Pino logger (`src/config/logger.js`): pretty output in development, JSON in production; level set by `LOG_LEVEL`; authorization headers redacted
- `pino-http` logs every request and response (method, url, status, duration); `/health` is skipped
- User activity (signup, login, logout, note create/update/delete) is logged with ids only, never passwords or tokens
- Controllers pass errors to `next(err)`; the global `errorHandler` maps known errors (invalid JSON, validation, bad ids, duplicates) to 4xx and everything else to a generic 500, logging the full error with Pino; `notFound` handles unknown routes
