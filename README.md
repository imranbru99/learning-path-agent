# Waymark — learning path

Waymark is a field book for a learner who has a target role. The role names the skills it requires. Stations sit in order and each station names the skills it teaches. Marking a station done covers those skills for that enrollment. Readiness is covered required skills divided by required skills. The gap list prints the missing skill names.

There is no video hosting and no embedded player. A station is a reading and a written practice.

The public journal, pricing, and testimonials are the marketing site. They are not stations on a trail.

Website: https://imrandev.bd

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma, SQLite, bcryptjs, and jose (httpOnly JWT). No paid APIs.

## Setup

```bash
cd apps/learning-path-agent
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you are starting clean. `JWT_SECRET` must be at least 32 characters. The database file is `prisma/dev.db`.

Process the queue from the shell:

```bash
npm run jobs
```

Or use **Run due jobs** at `/admin/jobs`. Both paths run `READINESS`.

## Sign-in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@waymark.test | Admin12345! |
| Staff | staff@waymark.test | Staff12345! |
| Learner | user@waymark.test | User12345! |

The seeded learner is Nora Hale on **Platform Steward**. Stations 1 and 2 are done, station 3 is open, and stations 4–6 are locked. Done stations cover Service maps, Incident pages, and Handoff notes. Five required skills remain. The fraction is 3/8, and the percent is 38 because Waymark rounds to the nearest whole number. A pending `READINESS` job records that same sentence when you run the queue. `pathEnabled` starts on.

## How readiness is counted

A required skill is covered when at least one station on that enrollment is `done` and links the skill. Locked and open stations do not cover it. Optional skills are stored but left out of the fraction. If the role has no required skills, the percent stays 0.

`percent = round(covered / required × 100)`

The screen, the notice, the job result, and the CSV all use that function. Hours on a station are estimated reading time. They do not change the percent.

`pathEnabled` set to false freezes new enrollments, refuses marking a station done, and fails `READINESS` jobs. Stations already marked done still count.

## Permissions

Permissions are rows on each role. Admins pass every check so the ledger cannot lock itself out, and their role row still stores the full set. Staff have every permission except `users.delete` and `roles.write`. The save action also rejects those two keys on the STAFF role, and only an admin account can delete a user or save a role. Learners have `path.read.own` and `path.write.own`.

## Routes

Public: `/`, `/method`, `/atlas`, `/waypoints`, `/about`, `/pricing`, `/journal`, `/journal/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/forbidden`, `/server-error`.

Desk: `/desk`, `/trail`, `/gaps`, `/modules`, `/modules/[id]`, `/skills`, `/skills/[id]`, `/enroll`, `/readiness`, `/notifications`, `/profile`, `/account`.

Ledger: `/admin` plus target roles, skills, stations, enrollments, jobs, users, access roles, notices, messages, audit, journal, content, media, and settings. Readiness CSV: `/api/path/export`.

Runtime errors render through `error.tsx`. There is no `/500` route.

## Contact

Imran Ahmed  
me@imrandev.bd  
https://github.com/imranbru99

## Honest gaps

- Plans are published prices only. There is no card checkout, and the desk does not lock features by plan.
- The media register stores paths such as `/media/blaze.svg`. It does not accept a binary upload.
- Notices stay in the app. No email is sent.
- One SQLite file. A new learner starts with an empty desk and enrolls in a published role.
- Readiness does not call a language model. It counts skill links on done stations.
- Marking a station done does not issue a certificate or update a system outside this app.
- Waymark does not host video.
- Staff cannot edit access roles or delete users. Admins can.
- The public home shows the seeded trail's fraction so the number can be checked. It is demo data.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
