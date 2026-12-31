# Social Media Web Application

Full-stack social networking application built with React + Vite, Spring Boot, Spring Security/JWT, Spring Data JPA and MySQL.

## Features
- Account registration and login with BCrypt password hashing and JWT bearer authentication
- User profiles and profile updates
- Create, edit and delete posts (text + optional photo selected from your device and stored in Cloudinary)
- Feed, likes/unlikes, comments
- Follow/unfollow users, user search and suggested users
- Responsive React interface

## Requirements
- Java 17+, Maven 3.9+
- Node.js 20+ and npm
- MySQL 8+

## Run locally
1. Create a MySQL database (or run `database/schema.sql`).
2. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` (at least 32 characters). For Cloudinary photo uploads, also set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. Start backend:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   API runs at `http://localhost:8080`.
4. Start frontend in another terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

## Configuration
Backend defaults to `jdbc:mysql://localhost:3306/social_media_app`. Set `DB_USERNAME` and `DB_PASSWORD` for your MySQL account. Set `JWT_SECRET` to a long random secret before deployment. CORS allows the Vite dev origin `http://localhost:5173`.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/users/me`, `PUT /api/users/me`, `GET /api/users?search=`
- `GET /api/users/suggestions`, `POST /api/users/{id}/follow`, `DELETE /api/users/{id}/follow`
- `GET /api/posts/feed`, `POST /api/posts`, `PUT /api/posts/{id}`, `DELETE /api/posts/{id}`
- `POST /api/media/upload` (authenticated multipart upload; fields: `file`, optional `folder=posts|profile`)
- `POST /api/posts/{id}/like`, `DELETE /api/posts/{id}/like`
- `GET /api/posts/{id}/comments`, `POST /api/posts/{id}/comments`

This is a starter implementation. For production, add email verification, rate limiting, moderation, pagination, automated tests, and stronger operational secrets management.

## Cloudinary photo uploads

The app supports profile photos and one image per post. In the feed, click **Add photo** to open the device file picker. Images are selected from the user's device in the React interface, uploaded through the authenticated Spring Boot API, and stored in Cloudinary. MySQL stores only the returned image URL in `users.avatar_url` (via the existing `avatarUrl` field) and `posts.image_url` (via the existing `imageUrl` field); Hibernate updates the schema automatically.

### Configure Cloudinary

1. In Cloudinary, open **Product Environment → API Keys** and copy the Cloud Name, API Key, and API Secret.
2. In the same terminal window used to start the backend, set the environment variables (PowerShell example):

```powershell
$env:CLOUDINARY_CLOUD_NAME="ro6dgftx"
$env:CLOUDINARY_API_KEY="YOUR_API_KEY"
$env:CLOUDINARY_API_SECRET="YOUR_API_SECRET"
```

3. Start the backend from the `backend` folder as usual. The API Secret must remain server-side; never add it to React environment variables or commit it to Git.

### Upload rules

- Supported formats: JPG/JPEG, PNG, WebP.
- Maximum file size: 10 MB.
- Authenticated endpoint: `POST /api/media/upload` with multipart form fields `file` and `folder` (`profile` or `posts`).
- The response contains `imageUrl`; the frontend saves it to the user's profile or post.
