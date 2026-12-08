# AJEITA — Architecture and setup

## Runtime architecture

- **Frontend:** React + TypeScript + Vite, deployed on Vercel.
- **API:** Vercel Node.js Functions under `/api`.
- **Authentication:** Clerk. The browser uses only `VITE_CLERK_PUBLISHABLE_KEY`; the API verifies bearer session tokens with `CLERK_SECRET_KEY`.
- **Database:** Neon PostgreSQL through `@neondatabase/serverless`. Only server functions receive `DATABASE_URL`.
- **Object storage:** Cloudflare R2 through its S3-compatible API. Uploads use short-lived, per-user presigned PUT URLs; R2 credentials remain server-side.
- **Source control:** GitHub.

## Required account setup

1. **Neon:** create a PostgreSQL project in an EU region, create a database/role, and copy the pooled connection string into Vercel as `DATABASE_URL`. Run `database/migrations/0001_initial.sql` once in the Neon SQL Editor.
2. **Clerk:** create an application, enable the desired sign-in methods, copy the publishable key and secret key. Set `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Set `CLERK_AUTHORIZED_PARTIES` to the exact production and preview origins, comma-separated.
3. **Cloudflare R2:** create a private bucket (suggested name: `ajeita-private`), create an R2 API token limited to that bucket with Object Read & Write, and set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME`. Do not enable public bucket access for private user documents.
4. **Vercel:** add server secrets to Preview and Production environments. Only `VITE_CLERK_PUBLISHABLE_KEY` is a browser-exposed variable. Never prefix database or storage secrets with `VITE_`.
5. **Clerk roles:** after creating the administrator account, insert its Clerk user ID into `public.user_roles` with role `admin` using the Neon SQL editor. Never accept role claims from editable user metadata.

## API foundation

- `GET /api/health`: database connectivity check; returns no credentials or database details.
- `POST /api/requests`: authenticated customer request creation.
- `GET /api/requests`: admin-only request listing.
- `POST /api/uploads/presign`: authenticated, owner-scoped upload URL for JPEG, PNG, WebP or PDF up to 10 MB; URL expires after five minutes.

## Security model

- All database and R2 access is server-side.
- API endpoints verify Clerk session tokens; administrative reads additionally check the database role table.
- New accounts receive no administrative privileges.
- R2 objects use private per-user key prefixes. Presigned URLs are bearer credentials and expire quickly.
- Do not use the prototype's localStorage admin panel with real customer data. Frontend screens still need to be migrated to Clerk/API before production.
- Add rate limiting, upload completion verification, malware scanning, retention rules, audit logging, privacy/consent flows, and end-to-end authorization tests before public launch.

## Local development

Copy `.env.example` to `.env.local`, fill in credentials, then run `npm install`, `npm run dev`, and `npm run build`. Vercel API functions can be exercised locally with `npx vercel dev` after linking the project.
