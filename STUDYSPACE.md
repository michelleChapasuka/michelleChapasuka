# StudySpace

StudySpace is a personal study workspace for a 24-week mathematics, physics, chemistry and biology programme. It starts with the curriculum and suggested allocation. Your study history starts empty.

## Run locally

Using Node.js 22 or newer:

```sh
npm ci
npm run dev
```

`npm run build` type-checks the application and writes a production build to `dist/`.

Without Supabase configuration, records are stored in this browser on this site. The timer also uses this browser's storage so it can recover timestamps after a reload. Analytics lets you export or restore a JSON backup, download a CSV report, or print a report as PDF. Restore merges records by ID and replaces matching records after confirmation.

## Enable personal accounts and device sync

1. Create or select a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Enable email and password authentication. Add the deployment URL to the project's Auth URL configuration and configure email delivery before inviting users.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the project URL and public anon or publishable key.
4. Restart the development server or rebuild and redeploy. Sign in with the same account on each device.

The cloud schema stores each record under its owning account and category, with JSON payloads and row-level security. The browser keeps an account-scoped cache and retries pending changes when connectivity returns. Keep a JSON backup before clearing site data or moving from a local workspace to an account. To move local records, export a backup in local mode and restore it after signing into the configured app.

Reminders appear inside StudySpace. Active timers stay on the device that started them. Saved study sessions sync when account storage is configured.

## Milestone assessments and certificates

Open **Assessments → Explore pathways** or **Certificates**. Choose a subject and a milestone at weeks 4, 8, 12, 16, 20 or 24. Each pathway links topic practice, a timed milestone assessment and portfolio evidence. Suggested course timing helps planning. You can choose the date of each planned exam. Complete the provider’s full syllabus and check its award requirements before taking the external exam.

The course list uses the student’s suggested Saylor University and OpenLearn routes. DBE past papers support timed Mathematics, Physical Sciences and Life Sciences practice. Provider sites were blocked by the Cloud network policy during development, so link access, certificate availability, fees, passing scores and badge requirements remain unverified. Saylor maths and physics links lead to their catalogues. Search for the course code shown in StudySpace. Exams and badge activities are completed on the provider’s website.

Use **Plan certificate exam** to schedule an external exam, then **Record exam result** to update that planned record with your score. Repeated attempts stay in assessment history. Under **My certificates**, save the award’s exact title, issuer, completion date and credential link or PDF. You can add other providers using **Add credential**. Portfolio exports include the recorded details, and the full JSON backup includes PDF attachments.

Existing browser records and older JSON backups continue to work. If you already enabled Supabase, rerun `supabase/schema.sql` to permit the new `credentials` category under the same ownership and row-level security rules. This update preserves existing rows.
