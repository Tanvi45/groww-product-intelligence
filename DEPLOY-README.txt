GROWW PRODUCT INTELLIGENCE — FULL APP UPDATE

Contents: latest approved src/app/page.tsx, the complete app/API structure, current review datasets, and updated package manifest.

IMPORTANT: .env.local is intentionally NOT included. Preserve your existing .env.local locally and the matching environment variables in Vercel. Do not upload secret values to GitHub. Required variable names are listed in .env.example.

Refresh behavior: the /api/analysis endpoint caches the dashboard read for five minutes in the server process and uses Next.js remote caching in production. After a completed analysis, the frontend requests a fresh snapshot once. This reduces repeated calls to the read-only Groww Dashboard API workflow during normal page refreshes.

Deploy steps:
1. Back up your current project folder and repository.
2. Extract this archive into the project root, merging/replacing the included files. Keep your .env.local file.
3. Run npm install (this synchronizes package-lock.json for jspdf 4.2.1), then npm run build. Commit package-lock.json after npm install completes.
4. Commit/push the full project to the same GitHub repository connected to Vercel.
5. Verify the Vercel build and dashboard. Do not change or re-import your n8n workflows.
