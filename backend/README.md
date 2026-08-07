# TalentHub — Backend API

REST API powering the TalentHub professional network. Express + Mongoose (MongoDB Atlas), custom token-based auth, Multer file uploads, and PDFKit resume generation.

## Tech Stack

- **Node.js** (ES Modules) + **Express 5**
- **Mongoose 9** (MongoDB Atlas)
- **bcrypt** — password hashing
- **multer** — file (post media / avatar) uploads
- **pdfkit** — resume PDF generation
- **cors**, **dotenv**

## Requirements

- Node.js 18+
- A MongoDB cluster (Atlas or local) connection string

## Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?appName=Cluster0
CORS_ORIGIN=https://your-frontend-domain.com   # optional; defaults to allow all
```

> If `MONGODB_URI` is missing, the server falls back to a hardcoded connection string in `index.js`.

## Run

```bash
npm run dev      # nodemon, http://localhost:8080
# or
npm start        # node index.js
```

## Seed Demo Data

```bash
node seed.js
```

Creates/updates 5 demo profiles (Satya Nadella, Sundar Pichai, Mark Zuckerberg, Jensen Huang, Tim Cook) with rich work history and education. All share the password **`password123`**. The script is safe to run repeatedly (upserts).

## Authentication

- Login generates a 64-char hex token via `crypto.randomBytes(32)` and stores it on the user document.
- Protected endpoints read the token from `token` in the **request body** (`POST`) or the **`?token=` query string** (`GET`).
- No JWT / sessions. Logout is client-side (token removal).

## API Endpoints

### Auth & Users

| Method | Endpoint                   | Body / Params                       | Description                    |
| ------ | -------------------------- | ----------------------------------- | ------------------------------ |
| POST   | `/register`                | `name, email, password, username`   | Create account + empty profile |
| POST   | `/login`                   | `email, password`                   | Login, returns `token`         |
| POST   | `/user_update`             | `token, name?, username?, email?`   | Update user fields             |
| GET    | `/get_user_and_profile`    | `?token=`                           | Current user + profile         |
| POST   | `/update_profile_data`     | `token, bio?, currPost?, pastWork?, education?` | Update profile     |
| POST   | `/update_profile_picture`  | `token` + `profilePicture` (file)   | Upload avatar                  |
| GET    | `/user/get_all_users`      | —                                   | All profiles (populated)       |
| GET    | `/user/download_resume`    | `?id=<userId>`                      | Generate resume PDF, returns filename |

### Posts, Likes & Comments

| Method | Endpoint                   | Body / Params               | Description               |
| ------ | -------------------------- | --------------------------- | ------------------------- |
| GET    | `/posts`                   | `?token=`                   | All posts + `liked` state |
| POST   | `/post`                    | `token, body`, `media` (file) | Create post            |
| POST   | `/delete_post`             | `token, postId`             | Delete own post           |
| POST   | `/increment_post_likes`    | `token, postId`             | Like / unlike toggle      |
| POST   | `/comment`                 | `token, postId, comment`    | Add comment               |
| POST   | `/get_comments`            | `postId`                    | Comments for a post       |
| POST   | `/delete_comment`          | `token, comment_id`         | Delete own comment        |

### Connections

| Method | Endpoint                    | Body / Params                    | Description               |
| ------ | --------------------------- | -------------------------------- | ------------------------- |
| POST   | `/send_connection_request`  | `token, connectionId`            | Send request (no duplicates/self) |
| GET    | `/getConnectionsRequests`   | `?token=`                        | Requests I sent           |
| GET    | `/user_connection_request`  | `?token=`                        | Pending requests I received (`status_accepted: null`) |
| POST   | `/accept_connection_request`| `token, requestId, action_type`  | Accept (`accepted`) / reject |
| GET    | `/my_connections`           | `?token=`                        | Accepted connections      |

## Data Models

Located in `models/`:

| Model             | Collection  | Notes                                            |
| ----------------- | ----------- | ------------------------------------------------ |
| `User`            | `users`     | name, username (unique), email (unique), bcrypt password, `profilePicture`, auth `token` |
| `Profile`         | `profiles`  | `userId` ref, `bio`, `currPost`, `pastWork[]`, `education[]` |
| `Post`            | `posts`     | `userId` ref, `body`, `media`, `fileType`, `likes`, `likedBy[]` |
| `Comment`         | `comments`  | `userId` ref, `postId` ref, `body`                |
| `ConnectionRequest`| `connections` | `userId` (sender), `connectionId` (receiver), `status_accepted` (null = pending) |

## Project Structure

```
backend/
├── index.js                  # Server entrypoint (Express + Mongo connection)
├── seed.js                   # Demo data seeder
├── .env                      # MONGODB_URI (own file, not committed)
├── controllers/
│   ├── user.controller.js    # Auth, profiles, connections, resume
│   └── posts.controller.js   # Posts, likes, comments
├── routes/
│   ├── users.rotes.js        # User/auth endpoints
│   └── posts.routes.js       # Post endpoints
├── models/                   # Mongoose schemas
└── uploads/                  # Multer uploads + generated resumes (static-served)
```

## Notes

- Uploaded media and generated resumes are served statically at the server root (e.g. `http://localhost:8080/<filename>`).
- Remote (http) profile pictures are supported and fetched into the resume PDF.
- Resumes use `pdfkit`; generated files land in `uploads/`.