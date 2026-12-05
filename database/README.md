# Campus Community Centre — Database

PostgreSQL schema package shared by the independent mobile backend.

## Option A: Docker (recommended for local development)
Install Docker Desktop, then from this folder run:
```bash
docker compose up -d
```
Local development connection string:
`postgresql://ccc_dev:ccc_local_dev_password@localhost:5432/campus_community_db?schema=public`

These credentials are for local development only. Never use them in production.

## Option B: Existing PostgreSQL installation
Create a database named `campus_community_db`, then configure DATABASE_URL in `.env`.

## Initialize schema
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```

The schema includes users/roles, clubs/memberships, announcements, events/registrations, resources, discussions/comments, notifications, bookmarks, refresh tokens, password-reset tokens and device tokens.

Public registration must always assign STUDENT. ADMIN must be provisioned through a controlled operator process. This package contains no production database dump or secrets.
