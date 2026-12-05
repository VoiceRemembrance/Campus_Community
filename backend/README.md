# Campus Community Centre Backend
Independent Express + TypeScript REST API.

## Setup
1. Install Node.js 20+ and PostgreSQL 14+ (or use the database package Docker Compose).
2. Copy `.env.example` to `.env`; set strong distinct JWT secrets.
3. Set DATABASE_URL to the PostgreSQL database.
4. Run:
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
Health: `http://localhost:4000/api/v1/health`

Implemented in this starter: health check, security headers, CORS configuration, rate limiting, Zod validation, student registration, login, refresh-token rotation, logout, password hashing, and JWT middleware.

Not yet implemented: club/event/announcement/resource/discussion APIs, password-reset email delivery, email verification, automated tests, production deployment, and full refresh-token reuse detection. Public registration always creates STUDENT. Do not create ADMIN through the public API.

Prisma 6 is pinned for the conventional schema workflow and compatibility with the separate database package. Physical-device mobile testing must use your PC's LAN IP rather than localhost.
