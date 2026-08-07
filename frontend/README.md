# TalentHub — Frontend

Next.js 16 client for the TalentHub professional social network. Selectors, search, feed, profiles, and networking all talk to the Express backend at `http://localhost:8080`.

## Tech Stack

- **Next.js 16** — Pages Router
- **React 19**
- **Redux Toolkit + React-Redux** — global state (auth, posts)
- **Axios** — HTTP client (single shared instance)
- **CSS Modules** — per-component scoped styling (Poppins)

## Setup

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Make sure the backend is running first — see [backend/README.md](../backend/README.md).

> The API base URL is `http://localhost:8080` (see `src/config/index.jsx`). To use a different host, change it there or point the axios instance at `process.env.NEXT_PUBLIC_API_URL` later.

## Pages

| Route         | File                 | Description                                      |
| ------------- | -------------------- | ------------------------------------------------ |
| `/`           | `pages/index.jsx`    | Landing page (logged out) / feed (logged in)    |
| `/login`      | `pages/login`        | Sign in & sign up                                |
| `/profile`    | `pages/profile`      | My profile — header, edit form, experience, education, my posts, resume |
| `/user/[id]`  | `pages/user/[id]`    | Another user's profile + "Connect"               |
| `/network`    | `pages/network`      | Connections / People / Received / Sent tabs     |
| `/dashboard`  | `pages/dashboard`    | Redirects to `/`                                |
| `/blog`       | `pages/blog`         | Placeholder                                     |

## Features

- **Auth flow** — login/register thunks persist `token` to `localStorage`; pages gate on it.
- **Feed** — create text/media posts, like/unlike (per-user toggle), comment add/delete.
- **Search** — navbar search by name/username with live dropdown (logged-in only).
- **Network** — connect, accept/reject requests, browse people, accepted connections list.
- **Profiles** — avatar upload, editable work/education, PDF resume download.
- **Home feed extras** — "People you may know" suggestion list + live connection/request counts.

## Redux Structure

```
src/config/redux/
├── store.js                    # configureStore (auth + post reducers)
├── action/
│   ├── authAction/index.js     # login, register, profile, connections thunks
│   └── postAction/index.js     # posts, likes, comments thunks
└── reducer/
    ├── authReducer/index.js    # auth + allUsers + connections + requests
    └── postReducer/index.js    # posts + comments cache
```

## Components

| Component | Path                     | Notes                       |
| --------- | ------------------------ | --------------------------- |
| Navbar    | `components/navbar`       | Links, search dropdown, avatar, logout |
| CreatePost | `components/createPost` | Text + media upload with preview |
| PostCard  | `components/postCard`     | Like/comment/delete, media render |
| CommentSection | `components/commentSection` | Comment list + input |

## Scripts

```bash
npm run dev      # start dev server
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint
```

## Notes

- Uploaded media/avatars are served by the backend (e.g. `http://localhost:8080/<filename>`); `src/config/index.jsx` exposes `mediaUrl()` to build those URLs.
- Auth state syncs from `localStorage` after mount (`markLoggedIn`) to avoid SSR hydration mismatches.
- UI uses `<img>` (lint warnings are expected and match project convention).