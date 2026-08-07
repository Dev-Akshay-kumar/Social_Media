# TalentHub

A LinkedIn-style professional social network. Built with a custom **Express + MongoDB** backend and a **Next.js** frontend, wired together with a token-based auth flow.

> "Connect with friends without exaggeration."

## Features

- **Auth** — Register, login, logout. Token-based sessions (no JWT), stored per-user.
- **Profiles** — Name, headline, bio, work history, education; avatar upload; live editing.
- **Resume** — One-click PDF resume generation from your profile (pdfkit).
- **Feed** — Text + image/video posts, single like per user (toggle), comments add/delete.
- **Network** — Search people by name/username, send/accept/reject connection requests, list your connections.
- **Search** — Navbar search across all profiles (logged-in only).
- **UI** — Clean Poppins-driven design, CSS Modules per component, responsive.

## Repository Structure

```
Social_Media/
├── backend/    # Express REST API (MongoDB, Multer, PDFKit)
└── frontend/   # Next.js 16 app (Pages Router, Redux Toolkit, Axios)
```

## Tech Stack

| Layer    | Tech                                                |
| -------- | --------------------------------------------------- |
| Backend  | Node.js, Express 5, Mongoose 9, bcrypt, Multer, PDFKit |
| Database | MongoDB Atlas                                       |
| Frontend | Next.js 16 (Pages Router), React 19, Redux Toolkit, Axios |
| Styling  | CSS Modules                                          |

## Quick Start

### 1. Backend

```bash
cd backend
npm install
# put your Mongo URI in backend/.env (see backend/.env.example / README)
npm run dev          # http://localhost:8080
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
```

### 3. Seed demo data (optional)

```bash
cd backend
node seed.js         # 5 demo users, password: password123
```

| Email              | Password     | Profile          |
| ------------------ | ------------ | ---------------- |
| `satya@example.com` | `password123` | Satya Nadella    |
| `sundar@example.com`| `password123` | Sundar Pichai    |
| `mark@example.com`  | `password123` | Mark Zuckerberg  |
| `jensen@example.com`| `password123` | Jensen Huang     |
| `tim@example.com`   | `password123` | Tim Cook         |

## API Overview

| Method | Endpoint                    | Description                 |
| ----- | --------------------------- | --------------------------- |
| POST  | `/register`                 | Create account              |
| POST  | `/login`                    | Login, returns token        |
| GET   | `/get_user_and_profile`     | My user + profile           |
| POST  | `/user_update`              | Update user fields          |
| POST  | `/update_profile_data`      | Update profile data         |
| POST  | `/update_profile_picture`   | Upload avatar               |
| GET   | `/user/get_all_users`       | All profiles                |
| GET   | `/user/download_resume?id=` | Download resume PDF         |
| GET   | `/posts?token=`             | All posts (with liked state)|
| POST  | `/post`                     | Create post (media upload)     |
| POST  | `/delete_post`              | Delete own post             |
| POST  | `/increment_post_likes`     | Like / unlike (toggle)         |
| POST  | `/comment`                  | Add comment                 |
| POST  | `/get_comments`             | Get comments for a post     |
| POST  | `/delete_comment`           | Delete own comment          |
| POST   | `/send_connection_request`  | Send connection request     |
| GET    | `/getConnectionsRequests`   | Requests I sent             |
| GET    | `/user_connection_request`  | Pending requests I received |
| POST   | `/accept_connection_request`| Accept / reject request     |
| GET    | `/my_connections`           | My accepted connections     |

All protected endpoints receive the token via `token` in the request body (or `?token=` query for GETs).

## Documentation

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)