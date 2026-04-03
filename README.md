# Buddy Script - Social Media Feed Application

A full-stack social media application where users can register, log in, create posts (text + images), like/unlike content, comment, and reply — all within a clean, responsive UI.

---

## Project Details

This project was built as a **Selection Task for Full Stack Engineer at Appifylab**. It converts the provided HTML/CSS templates (Login, Register, Feed) into a fully functional **Next.js** application with a backend, database, and authentication system.

### What It Does

- **Register & Login**: Users create an account and securely log in. Authentication is handled via JWT tokens stored in httpOnly cookies.
- **Feed Page** (protected): Only logged-in users can access the feed. Users can:
  - Create posts with text and/or image uploads
  - Set post visibility to **Public** (everyone sees it) or **Private** (only the author sees it)
  - Like/unlike posts and see who liked them
  - Comment on posts
  - Reply to comments (nested replies)
  - Like/unlike comments and replies and see who liked them
- Posts are displayed **newest first** with cursor-based pagination for scalable loading.

---

## Tech Stack

| Layer          | Technology                                      |
| -------------- | ----------------------------------------------- |
| **Framework**  | Next.js 16 (App Router)                         |
| **Language**   | TypeScript                                      |
| **Frontend**   | React 19, Bootstrap 5, Custom CSS (provided)    |
| **Backend**    | Next.js API Routes (REST)                       |
| **Database**   | SQLite via Prisma ORM 7                         |
| **Auth**       | JWT (jsonwebtoken) + bcrypt password hashing     |
| **File Upload**| Server-side with Node.js `fs` (stored in `/public/uploads`) |
| **Middleware**  | Next.js Proxy (`proxy.ts`) for route protection |

---

## How to Run the Project

### Prerequisites

- **Node.js** v18 or higher — [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

### Step-by-Step Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd buddy-script

# 2. Install all dependencies
npm install

# 3. Create the environment file
cp .env.example .env
```

The `.env` file contains:
```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key-here"
```

> Change `JWT_SECRET` to a strong random string in production.

```bash
# 4. Generate the Prisma client (TypeScript types for DB access)
npx prisma generate

# 5. Create the SQLite database and apply the schema
npx prisma db push

# 6. Start the development server
npm run dev
```

### Open in Browser

Visit **http://localhost:3000**

| Page         | URL           | Description                     |
| ------------ | ------------- | ------------------------------- |
| Login        | `/login`      | Log in with email & password    |
| Register     | `/register`   | Create a new account            |
| Feed         | `/feed`       | Main feed (requires login)      |

### Usage Flow

1. Go to `/register` and create an account (first name, last name, email, password)
2. You are automatically logged in and redirected to `/feed`
3. Create a post (text, image, or both) — choose Public or Private visibility
4. Like posts, comment, reply to comments, and see who liked content
5. Click your name in the top-right to open the dropdown and **Logout**

---

## API Endpoints

| Method | Endpoint                     | Description                          |
| ------ | ---------------------------- | ------------------------------------ |
| POST   | `/api/auth/register`         | Register a new user                  |
| POST   | `/api/auth/login`            | Login and receive JWT cookie         |
| POST   | `/api/auth/logout`           | Clear auth cookie                    |
| GET    | `/api/auth/me`               | Get current logged-in user           |
| GET    | `/api/posts`                 | Fetch posts (paginated, newest first)|
| POST   | `/api/posts`                 | Create a post (FormData: text+image) |
| DELETE | `/api/posts/[id]`            | Delete own post                      |
| POST   | `/api/posts/[id]/like`       | Toggle like/unlike on a post         |
| GET    | `/api/posts/[id]/likes`      | List users who liked a post          |
| GET    | `/api/comments?postId=...`   | Get comments & replies for a post    |
| POST   | `/api/comments`              | Create a comment or reply            |
| POST   | `/api/comments/[id]/like`    | Toggle like/unlike on a comment      |
| GET    | `/api/comments/[id]/likes`   | List users who liked a comment       |

---

## Database Design

Four tables with proper indexing designed for scale:

- **User** — id, firstName, lastName, email, password (bcrypt hashed), createdAt
- **Post** — id, content, imageUrl, visibility (PUBLIC/PRIVATE), authorId, createdAt, updatedAt
- **Comment** — id, content, postId, authorId, parentId (self-referential for replies), createdAt
- **Like** — id, userId, postId (nullable), commentId (nullable), createdAt

### Key Design Decisions

- **Polymorphic likes**: A single `Like` table with nullable `postId` and `commentId` columns, with unique constraints `(userId, postId)` and `(userId, commentId)` to prevent duplicate likes
- **Self-referential comments**: `parentId` on the `Comment` table enables nested replies without a separate table
- **Indexes**: `authorId`, `createdAt`, `(visibility, createdAt)`, `(postId, createdAt)`, `parentId` for efficient querying at millions of rows

---

## Architecture Decisions

| Decision                         | Reasoning                                                           |
| -------------------------------- | ------------------------------------------------------------------- |
| **SQLite**                       | Zero-config setup for reviewers; schema designed for easy migration to PostgreSQL |
| **Cursor-based pagination**      | Better performance than offset pagination with large datasets       |
| **JWT in httpOnly cookies**      | Prevents XSS token theft; cookie-based auth works with SSR          |
| **Prisma ORM**                   | Type-safe database queries, auto-generated types, easy migrations   |
| **FormData for posts**           | Supports text + file upload in a single request                     |
| **Next.js API Routes**           | Full-stack in one project; no separate backend server needed        |
| **Next.js Proxy (middleware)**   | Protects routes at the edge before page rendering                   |

---

## Project Structure

```
buddy-script/
├── prisma/
│   └── schema.prisma            # Database schema definition
├── public/
│   ├── css/                     # Bootstrap + custom stylesheets
│   ├── fonts/                   # Font files
│   ├── images/                  # Template images and icons
│   ├── js/                      # Bootstrap JS
│   └── uploads/                 # User-uploaded images (gitignored)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/            # register, login, logout, me
│   │   │   ├── posts/           # CRUD, like/unlike, view likes
│   │   │   └── comments/        # Create, like/unlike, view likes
│   │   ├── feed/page.tsx        # Feed page (protected)
│   │   ├── login/page.tsx       # Login page
│   │   ├── register/page.tsx    # Registration page
│   │   ├── layout.tsx           # Root layout with CSS imports
│   │   └── page.tsx             # Redirects to /login
│   ├── components/
│   │   ├── Header.tsx           # Navigation bar with logout
│   │   ├── FeedContent.tsx      # Main feed container
│   │   ├── CreatePost.tsx       # Post creation form
│   │   ├── PostCard.tsx         # Individual post display
│   │   ├── CommentsSection.tsx  # Comments and replies
│   │   └── LikesModal.tsx       # Modal showing who liked
│   ├── context/
│   │   └── AuthContext.tsx      # Authentication state provider
│   ├── lib/
│   │   ├── prisma.ts            # Prisma client singleton
│   │   ├── auth.ts              # JWT sign/verify utilities
│   │   └── utils.ts             # Helper functions (timeAgo, etc.)
│   └── proxy.ts                 # Route protection (auth middleware)
├── .env.example                 # Environment variables template
├── package.json
└── README.md
```

---

## Security Considerations

- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT stored in **httpOnly** cookies (not accessible via JavaScript)
- **SameSite=Lax** cookie policy to prevent CSRF
- File upload validation: type whitelist (JPEG, PNG, GIF, WebP) and 5MB size limit
- Route protection via server-side proxy — unauthorized users are redirected before page renders
- Users can only delete their own posts
- Private posts are only visible to their author
