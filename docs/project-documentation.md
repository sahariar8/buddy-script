---
pdf_options:
  format: A4
  margin: 25mm 20mm
  headerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#999;">Buddy Script — Project Documentation</div>'
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#999;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
  displayHeaderFooter: true
stylesheet: []
body_class: markdown-body
---

# Buddy Script — Full Stack Social Media Application

## Project Documentation & Technical Guide

**Author:** Full Stack Engineer Candidate  
**Date:** April 2026  
**Stack:** Next.js 16 · TypeScript · Prisma 7 · SQLite · JWT Authentication

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Why](#2-tech-stack--why)
3. [Step-by-Step Project Setup](#3-step-by-step-project-setup)
4. [Database Model & Design](#4-database-model--design)
5. [Authentication & Security](#5-authentication--security)
6. [API Endpoints Reference](#6-api-endpoints-reference)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Features Implementation](#8-features-implementation)
9. [Project Structure](#9-project-structure)
10. [How to Run the Project](#10-how-to-run-the-project)
11. [Scalability Considerations](#11-scalability-considerations)

---

## 1. Project Overview

**Buddy Script** is a full-stack social media feed application built as a selection task for the Full Stack Engineer position at Appifylab.

The task required converting three provided HTML/CSS pages (Login, Register, Feed) into a fully functional application using React.js or Next.js with any backend and database of choice.

### What Was Built

- **Authentication System** — Registration and login with secure JWT-based sessions
- **Feed Page** — A protected route where users can create posts, like/unlike, comment, reply, and control post visibility (public/private)
- **Full REST API** — 13 API endpoints handling all CRUD operations
- **Responsive Design** — Using the exact provided HTML/CSS templates

---

## 2. Tech Stack & Why

| Layer | Technology | Version | Why Chosen |
|-------|-----------|---------|------------|
| **Framework** | Next.js (App Router) | 16.2.2 | Full-stack React framework; API routes + SSR + static pages in one project |
| **Language** | TypeScript | 5.x | Type safety, better DX, catches errors at compile time |
| **Frontend** | React | 19.x | Component-based UI, provided by Next.js |
| **Styling** | Bootstrap 5 + Custom CSS | 5.x | Matches the provided HTML templates exactly |
| **Database** | SQLite | — | Zero-config setup for easy review; schema portable to PostgreSQL |
| **ORM** | Prisma | 7.6.0 | Type-safe queries, auto-generated types, migration support |
| **DB Adapter** | better-sqlite3 | — | Native SQLite driver for Prisma 7 |
| **Auth** | jsonwebtoken + bcryptjs | — | Industry standard JWT auth + secure password hashing |
| **File Storage** | Local filesystem | — | Simple image upload to `/public/uploads/` |

### Why Next.js over plain React?

- **Built-in API routes** — No need for a separate Express/Fastify backend
- **Server-side middleware** (proxy) — Route protection before page render
- **File-based routing** — Clean, convention-based page structure
- **Full-stack deployment** — Single deployment target (Vercel, Docker, etc.)

### Why SQLite?

- Zero configuration — No database server to install
- Portable — Single file database, easy for reviewers to clone and run
- Schema is designed with proper indexes — Can be migrated to PostgreSQL with minimal changes
- Prisma ORM abstracts the database layer — Switching databases requires only changing the adapter

---

## 3. Step-by-Step Project Setup

### Step 1: Create the Next.js Project

```bash
npx create-next-app@latest buddy-script --typescript --tailwind --eslint --app --src-dir --use-npm
cd buddy-script
```

This scaffolds a Next.js 16 project with:
- TypeScript support
- App Router (src/app directory)
- ESLint configuration

### Step 2: Install Dependencies

```bash
# Database & ORM
npm install prisma @prisma/client @prisma/adapter-better-sqlite3 better-sqlite3

# Authentication
npm install bcryptjs jsonwebtoken cookie

# Type definitions
npm install -D @types/bcryptjs @types/jsonwebtoken @types/cookie @types/better-sqlite3
```

**Dependency breakdown:**
- `prisma` — CLI tool for migrations and schema management
- `@prisma/client` — Runtime client for database queries
- `@prisma/adapter-better-sqlite3` — SQLite driver adapter for Prisma 7
- `better-sqlite3` — Native Node.js SQLite library
- `bcryptjs` — Password hashing library
- `jsonwebtoken` — JWT token creation and verification
- `cookie` — Cookie parsing utility

### Step 3: Initialize Prisma

```bash
npx prisma init --datasource-provider sqlite
```

This creates:
- `prisma/schema.prisma` — Database schema file
- `prisma.config.ts` — Prisma configuration with datasource URL
- `.env` — Environment variables file

### Step 4: Define the Database Schema

Edit `prisma/schema.prisma` with the data models (User, Post, Comment, Like).

### Step 5: Generate Client & Create Database

```bash
# Generate TypeScript client from schema
npx prisma generate

# Create database file and apply schema
npx prisma db push
```

### Step 6: Copy Template Assets

```bash
# Copy provided CSS, JS, images, fonts to public/
cp -r template/assets/css public/css
cp -r template/assets/images public/images
cp -r template/assets/fonts public/fonts
cp -r template/assets/js public/js
```

### Step 7: Build the Application

1. Create API route handlers in `src/app/api/`
2. Create page components in `src/app/login/`, `src/app/register/`, `src/app/feed/`
3. Create shared components in `src/components/`
4. Set up authentication context in `src/context/`
5. Create route protection in `src/proxy.ts`

### Step 8: Run the Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 4. Database Model & Design

### Entity Relationship Diagram (Text)

```
┌─────────────┐       ┌─────────────────┐
│    User      │       │      Post       │
├─────────────┤       ├─────────────────┤
│ id (PK)     │──┐    │ id (PK)         │
│ firstName   │  │    │ content         │
│ lastName    │  │    │ imageUrl        │
│ email (UQ)  │  ├───>│ authorId (FK)   │
│ password    │  │    │ visibility      │
│ createdAt   │  │    │ createdAt       │
└─────────────┘  │    │ updatedAt       │
                 │    └────────┬────────┘
                 │             │
                 │    ┌────────┴────────┐
                 │    │    Comment      │
                 │    ├─────────────────┤
                 │    │ id (PK)         │
                 │    │ content         │
                 ├───>│ authorId (FK)   │
                 │    │ postId (FK)     │──> Post
                 │    │ parentId (FK)   │──> Comment (self)
                 │    │ createdAt       │
                 │    └────────┬────────┘
                 │             │
                 │    ┌────────┴────────┐
                 │    │      Like       │
                 │    ├─────────────────┤
                 │    │ id (PK)         │
                 ├───>│ userId (FK)     │
                      │ postId (FK?)    │──> Post (nullable)
                      │ commentId (FK?) │──> Comment (nullable)
                      │ createdAt       │
                      │                 │
                      │ UQ(userId,postId)    │
                      │ UQ(userId,commentId) │
                      └─────────────────┘
```

### Model Details

#### User Table
| Column    | Type     | Constraints          |
|-----------|----------|----------------------|
| id        | String   | Primary Key, CUID    |
| firstName | String   | Required             |
| lastName  | String   | Required             |
| email     | String   | Required, Unique     |
| password  | String   | Required (bcrypt)    |
| createdAt | DateTime | Default: now()       |

#### Post Table
| Column     | Type     | Constraints              |
|------------|----------|--------------------------|
| id         | String   | Primary Key, CUID        |
| content    | String   | Required                 |
| imageUrl   | String?  | Nullable                 |
| visibility | String   | Default: "PUBLIC"        |
| authorId   | String   | Foreign Key -> User      |
| createdAt  | DateTime | Default: now()           |
| updatedAt  | DateTime | Auto-updated             |

#### Comment Table
| Column    | Type     | Constraints                    |
|-----------|----------|--------------------------------|
| id        | String   | Primary Key, CUID              |
| content   | String   | Required                       |
| postId    | String   | Foreign Key -> Post            |
| authorId  | String   | Foreign Key -> User            |
| parentId  | String?  | Foreign Key -> Comment (self)  |
| createdAt | DateTime | Default: now()                 |

**parentId** enables nested replies: if `parentId` is null, it's a top-level comment; if set, it's a reply to another comment.

#### Like Table (Polymorphic)
| Column    | Type     | Constraints                         |
|-----------|----------|-------------------------------------|
| id        | String   | Primary Key, CUID                   |
| userId    | String   | Foreign Key -> User                 |
| postId    | String?  | Foreign Key -> Post (nullable)      |
| commentId | String?  | Foreign Key -> Comment (nullable)   |
| createdAt | DateTime | Default: now()                      |

**Unique Constraints:**
- `(userId, postId)` — One like per user per post
- `(userId, commentId)` — One like per user per comment

### Database Indexes

```sql
-- User
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- Post (optimized for feed queries)
CREATE INDEX "Post_authorId_idx" ON "Post"("authorId");
CREATE INDEX "Post_createdAt_idx" ON "Post"("createdAt");
CREATE INDEX "Post_visibility_createdAt_idx" ON "Post"("visibility", "createdAt");

-- Comment (optimized for loading comments per post)
CREATE INDEX "Comment_postId_createdAt_idx" ON "Comment"("postId", "createdAt");
CREATE INDEX "Comment_parentId_idx" ON "Comment"("parentId");
CREATE INDEX "Comment_authorId_idx" ON "Comment"("authorId");

-- Like (optimized for counting and checking likes)
CREATE INDEX "Like_postId_idx" ON "Like"("postId");
CREATE INDEX "Like_commentId_idx" ON "Like"("commentId");
CREATE UNIQUE INDEX "Like_userId_postId_key" ON "Like"("userId", "postId");
CREATE UNIQUE INDEX "Like_userId_commentId_key" ON "Like"("userId", "commentId");
```

### Why These Indexes?

| Index | Purpose |
|-------|---------|
| `Post_createdAt_idx` | Fast ordering for "newest first" feed |
| `Post_visibility_createdAt_idx` | Composite index for filtering public posts by date |
| `Comment_postId_createdAt_idx` | Fast loading of comments for a specific post |
| `Like_userId_postId_key` | Unique constraint + fast "has user liked this post?" check |

---

## 5. Authentication & Security

### Authentication Flow

```
1. REGISTER
   Client                           Server
   ──────                           ──────
   POST /api/auth/register    ──>   Validate input
   {firstName, lastName,            Hash password (bcrypt, 12 rounds)
    email, password}                Create User in DB
                              <──   Sign JWT token
                                    Set httpOnly cookie
                                    Return user data

2. LOGIN
   POST /api/auth/login       ──>   Find user by email
   {email, password}                Compare bcrypt hash
                              <──   Sign JWT token
                                    Set httpOnly cookie
                                    Return user data

3. AUTHENTICATED REQUEST
   GET /api/posts             ──>   Read cookie from request
   Cookie: token=eyJhb...           Verify JWT signature
                              <──   Extract userId from payload
                                    Query DB and return data

4. ROUTE PROTECTION (Proxy)
   GET /feed                  ──>   proxy.ts checks cookie
   No cookie?                 <──   Redirect to /login
   Has cookie?                <──   Allow through to page
```

### Password Security

```typescript
// Registration — hash with 12 salt rounds
const hashedPassword = await bcrypt.hash(password, 12);

// Login — compare submitted password with stored hash
const valid = await bcrypt.compare(password, user.password);
```

**Why bcrypt with 12 rounds?**
- bcrypt is designed specifically for password hashing (unlike SHA/MD5)
- 12 rounds provides ~250ms hashing time — fast enough for UX, slow enough to resist brute force
- Salt is automatically embedded in the hash — no separate salt storage needed

### JWT Token Configuration

```typescript
// Token creation
jwt.sign(
  { userId: user.id, email: user.email },  // Payload
  JWT_SECRET,                                // Secret key
  { expiresIn: "7d" }                       // Expires in 7 days
);

// Cookie settings
response.cookies.set("token", token, {
  httpOnly: true,      // Not accessible via JavaScript (prevents XSS)
  secure: true,        // HTTPS only in production
  sameSite: "lax",     // CSRF protection
  maxAge: 604800,      // 7 days in seconds
  path: "/",           // Available on all routes
});
```

### Security Measures Summary

| Threat | Protection |
|--------|------------|
| **XSS (Cross-Site Scripting)** | JWT stored in httpOnly cookie — JavaScript cannot access the token |
| **CSRF (Cross-Site Request Forgery)** | SameSite=Lax cookie policy — browser won't send cookie on cross-site requests |
| **Password Breach** | bcrypt hashing with 12 rounds — even if DB is leaked, passwords remain secure |
| **Brute Force** | bcrypt's intentional slowness makes brute force attacks impractical |
| **Unauthorized Access** | Server-side proxy redirects unauthenticated users before page renders |
| **Data Leak (Private Posts)** | API filters posts: private posts only returned to their author |
| **Malicious File Upload** | File type whitelist (JPEG, PNG, GIF, WebP) + 5MB size limit |
| **Token Expiry** | JWT expires after 7 days — limits damage window if token is compromised |
| **Duplicate Actions** | Unique constraints on Like table prevent duplicate likes |

### Route Protection (proxy.ts)

```typescript
export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  // Protected routes — redirect to login if no token
  if (pathname.startsWith("/feed")) {
    if (!token) return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect authenticated users away from auth pages
  if (pathname === "/login" || pathname === "/register") {
    if (token) return NextResponse.redirect(new URL("/feed", request.url));
  }
}
```

---

## 6. API Endpoints Reference

### Authentication Endpoints

#### POST /api/auth/register
**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```
**Response (201):**
```json
{
  "user": {
    "id": "cmni...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  }
}
```
Sets `token` httpOnly cookie.

#### POST /api/auth/login
**Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response (200):** Same as register. Sets `token` cookie.

#### POST /api/auth/logout
**Response (200):** Clears the `token` cookie.

#### GET /api/auth/me
**Response (200):** Returns current user data. Requires authentication.

### Post Endpoints

#### GET /api/posts?cursor={id}&limit={n}
Returns paginated posts (newest first). Respects visibility rules:
- Public posts visible to everyone
- Private posts visible only to the author

**Response:**
```json
{
  "posts": [
    {
      "id": "...",
      "content": "Hello World",
      "imageUrl": "/uploads/abc.jpg",
      "visibility": "PUBLIC",
      "author": { "id": "...", "firstName": "John", "lastName": "Doe" },
      "isLiked": false,
      "likeCount": 5,
      "commentCount": 3,
      "createdAt": "2026-04-03T..."
    }
  ],
  "nextCursor": "cmni..."
}
```

#### POST /api/posts
**Request:** `multipart/form-data`
- `content` (string) — Post text
- `visibility` (string) — "PUBLIC" or "PRIVATE"
- `image` (file, optional) — Image file (max 5MB)

#### DELETE /api/posts/[id]
Deletes the post. Only the author can delete their own post.

#### POST /api/posts/[id]/like
Toggles like/unlike. Returns `{ "liked": true/false }`.

#### GET /api/posts/[id]/likes
Returns list of users who liked the post.

### Comment Endpoints

#### GET /api/comments?postId={id}
Returns all comments and nested replies for a post.

#### POST /api/comments
**Request:**
```json
{
  "content": "Great post!",
  "postId": "...",
  "parentId": "..."  // Optional — set for replies
}
```

#### POST /api/comments/[id]/like
Toggles like/unlike on a comment or reply.

#### GET /api/comments/[id]/likes
Returns list of users who liked the comment.

---

## 7. Frontend Architecture

### Component Tree

```
App Layout (layout.tsx)
├── Login Page (/login)
│   └── AuthProvider
│       └── LoginForm
├── Register Page (/register)
│   └── AuthProvider
│       └── RegisterForm
└── Feed Page (/feed)
    └── AuthProvider
        └── FeedContent
            ├── Header (with logout dropdown)
            ├── CreatePost (text + image + visibility)
            └── PostCard (for each post)
                ├── Like/Unlike button
                ├── Comment toggle
                ├── CommentsSection
                │   ├── Comment input
                │   ├── Comment (with like + reply)
                │   │   └── Reply (with like)
                │   └── Reply input
                └── LikesModal (who liked)
```

### State Management

- **AuthContext** — Global auth state (user, login, register, logout functions)
- **Local state** — Each component manages its own state with `useState`
- **Optimistic updates** — Like/unlike updates the UI immediately without waiting for the API response

### Key Design Patterns

1. **Context Provider per page** — Each page wraps its content in `AuthProvider` to provide auth state
2. **Callback props** — Child components notify parents of changes (e.g., `onPostCreated`, `onLikeToggled`)
3. **Controlled forms** — All form inputs are controlled with React state for validation

---

## 8. Features Implementation

### Post Creation with Image Upload

```typescript
// Client: Send as FormData for file upload support
const formData = new FormData();
formData.append("content", content);
formData.append("visibility", visibility);
if (imageFile) formData.append("image", imageFile);

const res = await fetch("/api/posts", { method: "POST", body: formData });
```

```typescript
// Server: Handle file upload
const image = formData.get("image") as File;
const buffer = Buffer.from(await image.arrayBuffer());
await writeFile(path.join("public/uploads", filename), buffer);
```

### Like/Unlike Toggle

Uses a unique constraint `(userId, postId)` to implement toggle:

```typescript
const existing = await prisma.like.findUnique({
  where: { userId_postId: { userId, postId } },
});

if (existing) {
  await prisma.like.delete({ where: { id: existing.id } });
  return { liked: false };
}

await prisma.like.create({ data: { userId, postId } });
return { liked: true };
```

### Cursor-Based Pagination

```typescript
const posts = await prisma.post.findMany({
  orderBy: { createdAt: "desc" },
  take: limit + 1,  // Fetch one extra to check if there are more
  ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
});

const hasMore = posts.length > limit;
const nextCursor = hasMore ? posts[limit - 1].id : null;
```

### Private/Public Post Visibility

```typescript
// Only show public posts + user's own private posts
where: {
  OR: [
    { visibility: "PUBLIC" },
    { authorId: currentUserId, visibility: "PRIVATE" },
  ],
}
```

---

## 9. Project Structure

```
buddy-script/
│
├── prisma/
│   └── schema.prisma              # Database schema (4 models)
│
├── public/
│   ├── css/                       # Bootstrap + template CSS
│   ├── fonts/                     # Poppins font files
│   ├── images/                    # Template images, icons, logos
│   ├── js/                        # Bootstrap JS bundle
│   └── uploads/                   # User-uploaded images (gitignored)
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── register/route.ts   # POST - User registration
│   │   │   │   ├── login/route.ts      # POST - User login
│   │   │   │   ├── logout/route.ts     # POST - Clear session
│   │   │   │   └── me/route.ts         # GET  - Current user
│   │   │   ├── posts/
│   │   │   │   ├── route.ts            # GET (list) + POST (create)
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts        # DELETE post
│   │   │   │       ├── like/route.ts   # POST - Toggle like
│   │   │   │       └── likes/route.ts  # GET  - Who liked
│   │   │   └── comments/
│   │   │       ├── route.ts            # GET (list) + POST (create)
│   │   │       └── [id]/
│   │   │           ├── like/route.ts   # POST - Toggle like
│   │   │           └── likes/route.ts  # GET  - Who liked
│   │   │
│   │   ├── feed/page.tsx               # Protected feed page
│   │   ├── login/page.tsx              # Login page
│   │   ├── register/page.tsx           # Registration page
│   │   ├── layout.tsx                  # Root layout (CSS imports)
│   │   ├── globals.css                 # Minimal global styles
│   │   └── page.tsx                    # Root redirect -> /login
│   │
│   ├── components/
│   │   ├── Header.tsx                  # Nav bar + profile dropdown + logout
│   │   ├── FeedContent.tsx             # Feed container + post list
│   │   ├── CreatePost.tsx              # Post creation form
│   │   ├── PostCard.tsx                # Single post display
│   │   ├── CommentsSection.tsx         # Comments + replies + inputs
│   │   └── LikesModal.tsx              # Modal: who liked this
│   │
│   ├── context/
│   │   └── AuthContext.tsx             # Auth state + login/register/logout
│   │
│   ├── lib/
│   │   ├── prisma.ts                   # Prisma client singleton
│   │   ├── auth.ts                     # JWT sign/verify + getAuthUser()
│   │   └── utils.ts                    # timeAgo() helper
│   │
│   └── proxy.ts                        # Route protection middleware
│
├── .env                                # Environment variables
├── .env.example                        # Template for .env
├── .gitignore                          # Ignored files
├── package.json                        # Dependencies & scripts
├── prisma.config.ts                    # Prisma datasource config
├── tsconfig.json                       # TypeScript config
└── README.md                           # Project documentation
```

---

## 10. How to Run the Project

### Prerequisites

- **Node.js** v18 or higher
- **npm** (comes with Node.js)
- **Git** (for cloning)

### Commands

```bash
# Clone the repository
git clone <repo-url>
cd buddy-script

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env and set a strong JWT_SECRET

# Generate Prisma client
npx prisma generate

# Create database and tables
npx prisma db push

# Start development server
npm run dev
```

### Access the Application

| URL | Page | Auth Required |
|-----|------|---------------|
| `http://localhost:3000` | Redirects to /login | No |
| `http://localhost:3000/login` | Login page | No |
| `http://localhost:3000/register` | Registration page | No |
| `http://localhost:3000/feed` | Main feed | Yes |

### Build for Production

```bash
npm run build    # Creates optimized production build
npm start        # Starts production server
```

---

## 11. Scalability Considerations

The system is designed with scalability in mind, even though it uses SQLite for simplicity:

### Database

- **Cursor-based pagination** — O(1) performance regardless of offset depth, unlike OFFSET which degrades with large datasets
- **Composite indexes** — `(visibility, createdAt)` enables efficient filtered + sorted queries
- **Foreign key cascading** — Deleting a post automatically deletes its comments and likes
- **Database-agnostic ORM** — Switching to PostgreSQL requires only changing the Prisma adapter

### Application

- **Stateless authentication** — JWT tokens contain all needed info; no server-side session storage needed
- **Prisma client singleton** — Reuses database connections across requests
- **Image size limits** — 5MB cap prevents storage abuse
- **Type-safe queries** — Prisma generates TypeScript types, preventing runtime query errors

### What Would Change at Scale

| Current | At Scale |
|---------|----------|
| SQLite | PostgreSQL or MySQL |
| Local file storage | AWS S3 / Cloudflare R2 |
| Single server | Horizontal scaling with load balancer |
| No caching | Redis for feed caching + session store |
| Inline likes count | Denormalized like counts on Post/Comment tables |

---

*End of Documentation*
