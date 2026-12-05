# Waymark — learning path

Waymark is a field book for a learner who has a target role. The role names the skills it requires. Stations sit in order and each station names the skills it teaches. Marking a station done covers those skills for that enrollment. Readiness is covered required skills divided by required skills. The gap list prints the missing skill names.

There is no video hosting and no embedded player. A station is a reading and a written practice.

The public journal, pricing, and testimonials are the marketing site. They are not stations on a trail.

Website: https://imrandev.bd

## Features

- **Map the running services.** Start from one user action, not from the server list. For Harbor checkout, that action is pay. Write the path the request takes: edge, checkout API, token service, ledger job. Next to each name, write what the user sees if that process stops.\n\nA service map is done when a new teammate can point at the token service and say sign-in fails closed. You are not tuning the process. You are naming it. Keep the page to one screen. If a box has no failure mode, you do not understand it yet.
- **Write the incident page.** An incident page is four lines that stay true while the room is noisy. Impact says who cannot do what. Start is a time with a zone. Current is what is true now, not what you hope. Next is the check you will run, and when.\n\nThe handoff is the same page, not a second chat thread. If you leave, the next person should not need your memory. Strike a line when it stops being true. Do not add a timeline novel. The page is for the person who just woke up.
- **Read a pipeline without shipping it.** Open the pipeline file and list every job by the verb it performs. Test, lint, build, and deploy are different promises. A green test job does not mean the deploy job is safe to press.\n\nMark the job you would refuse to run from a laptop. That is usually the one with production credentials or a push to a live target. Write one sentence on what it would change if it ran. Reading is the station. Shipping is not.
- **Query the spike.** You need a count of failures bucketed by hour, limited to the window of the incident. Name the table you believe holds the errors, the time column, and the filter that drops health checks.\n\nWrite the query as text on the station note. Do not run it here. Waymark has no database connection to your production system. The skill is the shape: group by hour, count, and a where clause that matches the impact you already wrote.
- **Draw the trust boundary.** Draw four boxes: person, application, database, and one outside service such as a payment token vendor. On each arrow, write the data that moves. A card number, a session id, and a ledger row are not the same trust.\n\nIf you cannot name what crosses a line, the line is decoration. Stop and look up the call. The station is the drawing plus the names, not a threat-model essay.
- **Capacity and the runbook.** A capacity sketch has three numbers you can defend: typical requests, the point where latency bends, and the headroom you still have. If you do not have the numbers, write the measurement you would take on the next busy hour. Do not invent a precise figure.\n\nThe runbook sits under the sketch. Trigger: the sentence that means you open the page. First check: the one command or query. Rollback: the change you undo if the check makes it worse. Three lines. The person on call can read them without you.
- **Triage the queue.** Read the queue once and mark each item: blocked customer, broken workflow, or question. Answer blocked customers before you clear the easy questions.\n\nWrite the order you would work for the next hour. The station is the order, not the replies themselves.
- **Write the customer timeline.** A timeline is a list of attempts with times. It is not a verdict. If the customer restarted the app, say that. If you do not know, say you do not know.\n\nStop at the latest true fact. The next station is the handoff, not a longer story.
- **Hand the shift across.** The handoff names what is still open, what you already tried, and the next check. It points at the incident page if one exists.\n\nIf the next person would have to ask you a question you can answer now, the note is not done.
- **Retention on one page.** Pick one table. Write the retention window, the reason, and the person who can extend it. If the reason is only habit, say so.\n\nThis station does not delete rows. It names the rule the next review will use.
- **Review who can read the table.** List accounts and service roles that can select from the table. Mark each keep or end. A grant with no owner is an end, not a keep.\n\nPair the list with the outage query shape so the reviewer knows which column an incident would touch.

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
