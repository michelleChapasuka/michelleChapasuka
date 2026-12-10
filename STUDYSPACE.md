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

## Automatic updates in the same Windows folder

Install [Git for Windows](https://git-scm.com/downloads/win) once using its default options. For the first connection, save the supplied `Connect-StudySpace.cmd` in your existing StudySpace folder beside `package.json`, then double-click it. This connector uses the same contents as the repository’s `Start-StudySpace.cmd` under a separate name so Git can install its managed launcher on the first update. After connection, double-click `Start-StudySpace.cmd` whenever you want to open the app and receive updates. The Node.js installation used for StudySpace is also used by the launcher.

The launcher connects that folder to `michelleChapasuka/StudySpace-Project` on GitHub and checks `main` every 60 seconds while its window is open. It checks immediately when you start it again. Updates are applied to that same folder and the app restarts at `http://localhost:5173/`. Dependency changes trigger `npm ci` automatically. Open that address in your usual browser to use your saved study records.

For a ZIP-based copy, the launcher first downloads its connection script from this repository over HTTPS. It clones a temporary checkout, backs up existing source files it replaces into a sibling folder named `…-before-link-…`, then connects the app folder in place. Local configuration and files outside the repository’s tracked paths are retained. If the connection fails during file copying, it restores the replaced files from that backup.

For an existing Git checkout, it reuses its origin. It can move a clean checkout onto `main` when its history is included in GitHub’s `main`. Updates pause when there are local code edits, local commits requiring review, a conflicting untracked file, or an origin pointing to another repository. Network and installation failures are shown in the launcher window and retried. Local work can be reviewed in your editor before resuming updates.

Stop an older StudySpace terminal with Ctrl+C before starting the launcher so port 5173 is available. Keep the launcher window open while you want updates. A running update can refresh the app, so save unfinished form entries before an update. Closing the launcher ends its checks. The next launch checks for changes made while it was closed.

`npm run desktop` starts the same updater from a connected checkout. `npm test` checks folder connection, backup, fast-forward updates and protection of local work using temporary Git repositories.

## Refresher and school learner programmes

Use **Change programme** to open the refresher programme or create a school programme. The refresher retains its 24-week mathematics and science sequence, study allocation, diagnostics and certificate pathways. Existing records belong to the refresher programme automatically.

For school learners, choose the country, curriculum, grade/year/stage, state or region, exam board and subjects. South Africa offers Grades 8–12, with Natural Sciences in Grades 8–9 and Physical Sciences and Life Sciences in Grades 10–12. School-system selectors also cover the UK nations, United States, India, Canada, Australia, Kenya and Nigeria. Cambridge International and custom school syllabuses can be selected for any country. Custom programmes accept the school’s own grade or stage name.

Curriculum authorities, the selected school’s syllabus, exam boards and relevant local practice resources are prioritised in **Resources**, **Curriculum** and **Assessments**. Khan Academy provides supporting topic practice. State/province-specific programmes need the local syllabus link and course sequence supplied by the learner or school. Country selection identifies relevant authorities; exact content depends on the selected curriculum, grade, subjects and examination year.

Editable maths and science starter outlines are supplied for CAPS, England, US school study, CBSE/NCERT and Cambridge pathways. Check these outlines against the current school syllabus before relying on their coverage or sequence. Add further subjects and paste the school’s topic list using `Subject | Study block number | Topic`. The source websites were blocked by the Cloud network policy during development, so current syllabus editions, link access and complete official alignment remain unverified.

Each school programme has its own topics, study plans, timer, journal, assessments, revision records, resources and progress. Switching programme pauses a running timer. Advancing to another grade is supported by creating another programme while retaining the previous programme’s history. The initial school independent-study target is 5–8 hours per week and can be customised during setup and in preferences. All programme dates currently use Africa/Johannesburg.

### Diagnostic checkpoints

School subjects use a checkpoint before each study block. Three correct answers out of three unlock that subject’s block, and earlier checkpoints must be passed before attempting later ones. Failed attempts are saved with feedback and can be repeated. Question responses and the question version determine the unlock. A manually entered percentage cannot grant access.

Built-in foundation questions are selected from maths and science learning areas in the preceding block, with the first block used for entry readiness. For other subjects or a different syllabus focus, choose **Use syllabus-specific questions** and enter three questions, answer options, correct answers and explanations. Changing the checkpoint questions requires a fresh passing attempt. Lesson completion is recorded using the topic status controls after study.

School profiles, question definitions and programme-tagged records use the existing private account storage. Full JSON backups include every programme and checkpoint attempt. Restoring records retains the currently selected view. Unit tests for the checkpoint model use Node’s TypeScript support, available in Node.js 22.18 and newer. Node.js 24 LTS is recommended for running the development checks.

### Topic resource guides

Click a topic in **Curriculum**, or choose **Resources and provider topic names**, to open its resource guide. School topic guides become available when the corresponding checkpoint is passed. The guide shows the learning objective, saved resource matches, the school’s priority curriculum sources, and suggested routes and search terms for Khan Academy, Siyavula, PhET, OpenStax and Amoeba Sisters where relevant.

Suggested routes and search vocabulary have not been verified against current provider pages. They are labelled accordingly and link to the provider’s homepage. A saved exact match can hold the provider name, lesson/unit name, course and unit path, and the actual lesson URL. Select **Checked by me** after confirming the wording on the provider’s website. The app records the check date. Editing the provider, lesson name, path, URL or subject resets that check for review.

Site-access additions for the learning providers were saved in the Cloud environment draft so their current lesson names can be checked directly after the owner reviews and saves the environment settings and publishes the environment. Draft persistence does not establish that the running machine can access those sites.
