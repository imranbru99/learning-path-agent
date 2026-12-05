import bcrypt from "bcryptjs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { prisma } from "../src/lib/db";
import { loadEnrollmentReadiness, readinessSentence } from "../src/lib/readiness";

const skills = [
  { slug: "service-maps", name: "Service maps", domain: "operations", summary: "Name the services a request touches and what fails closed if each one stops." },
  { slug: "incident-pages", name: "Incident pages", domain: "writing", summary: "Write impact, start, current state, and the next check on one page." },
  { slug: "pipeline-reading", name: "Pipeline reading", domain: "delivery", summary: "Tell a test job from a deploy job without running the deploy." },
  { slug: "outage-sql", name: "Outage SQL", domain: "data", summary: "Shape a query that would show an error spike by hour." },
  { slug: "trust-boundaries", name: "Trust boundaries", domain: "security", summary: "Draw which data crosses from a user, the app, the database, and a third party." },
  { slug: "handoff-notes", name: "Handoff notes", domain: "writing", summary: "Leave the next person a note they can act on without asking you." },
  { slug: "capacity-sketches", name: "Capacity sketches", domain: "operations", summary: "Put requests, saturation, and headroom on one page." },
  { slug: "runbook-pages", name: "Runbook pages", domain: "writing", summary: "Write the trigger, the first check, and the rollback." },
  { slug: "queue-triage", name: "Queue triage", domain: "support", summary: "Sort a waiting queue by impact before you answer the oldest ticket." },
  { slug: "customer-timelines", name: "Customer timelines", domain: "support", summary: "Retell what the customer already tried, in order, without blame." },
  { slug: "retention-rules", name: "Retention rules", domain: "data", summary: "State how long a table is kept and who approves an exception." },
  { slug: "access-reviews", name: "Access reviews", domain: "security", summary: "List who can read a table and which grants should end." },
];

const platformModules = [
  {
    slug: "service-map",
    title: "Map the running services",
    position: 1,
    hours: 3,
    skills: ["service-maps"],
    summary: "Draw the services a checkout request actually touches before you change anything.",
    body: "Start from one user action, not from the server list. For Harbor checkout, that action is pay. Write the path the request takes: edge, checkout API, token service, ledger job. Next to each name, write what the user sees if that process stops.\n\nA service map is done when a new teammate can point at the token service and say sign-in fails closed. You are not tuning the process. You are naming it. Keep the page to one screen. If a box has no failure mode, you do not understand it yet.",
    practice: "Name three services on a system you know and write the user-visible failure if each one stops.",
  },
  {
    slug: "incident-page",
    title: "Write the incident page",
    position: 2,
    hours: 2,
    skills: ["incident-pages", "handoff-notes"],
    summary: "Leave impact, start time, current state, and the next check where the next person can find them.",
    body: "An incident page is four lines that stay true while the room is noisy. Impact says who cannot do what. Start is a time with a zone. Current is what is true now, not what you hope. Next is the check you will run, and when.\n\nThe handoff is the same page, not a second chat thread. If you leave, the next person should not need your memory. Strike a line when it stops being true. Do not add a timeline novel. The page is for the person who just woke up.",
    practice: "Write a five-line incident page for a made-up checkout timeout. Include impact, start, current, and next.",
  },
  {
    slug: "pipeline",
    title: "Read a pipeline without shipping it",
    position: 3,
    hours: 3,
    skills: ["pipeline-reading"],
    summary: "Identify the job that tests and the job that deploys, and leave the deploy job alone.",
    body: "Open the pipeline file and list every job by the verb it performs. Test, lint, build, and deploy are different promises. A green test job does not mean the deploy job is safe to press.\n\nMark the job you would refuse to run from a laptop. That is usually the one with production credentials or a push to a live target. Write one sentence on what it would change if it ran. Reading is the station. Shipping is not.",
    practice: "List the jobs in a pipeline you can see, and name the one you would not run from a laptop.",
  },
  {
    slug: "spike-query",
    title: "Query the spike",
    position: 4,
    hours: 4,
    skills: ["outage-sql"],
    summary: "Write the query shape that would show errors by hour, without pointing it at a live database.",
    body: "You need a count of failures bucketed by hour, limited to the window of the incident. Name the table you believe holds the errors, the time column, and the filter that drops health checks.\n\nWrite the query as text on the station note. Do not run it here. Waymark has no database connection to your production system. The skill is the shape: group by hour, count, and a where clause that matches the impact you already wrote.",
    practice: "Write a SQL shape that counts errors by hour for a two-hour window. Do not include a live host or a password.",
  },
  {
    slug: "trust-boundary",
    title: "Draw the trust boundary",
    position: 5,
    hours: 2,
    skills: ["trust-boundaries"],
    summary: "Show what crosses between the user, the app, the database, and one third party.",
    body: "Draw four boxes: person, application, database, and one outside service such as a payment token vendor. On each arrow, write the data that moves. A card number, a session id, and a ledger row are not the same trust.\n\nIf you cannot name what crosses a line, the line is decoration. Stop and look up the call. The station is the drawing plus the names, not a threat-model essay.",
    practice: "Name the data that crosses each line between user, app, database, and one third party.",
  },
  {
    slug: "capacity-runbook",
    title: "Capacity and the runbook",
    position: 6,
    hours: 3,
    skills: ["capacity-sketches", "runbook-pages"],
    summary: "Put headroom on one page, then write the trigger, the first check, and the rollback.",
    body: "A capacity sketch has three numbers you can defend: typical requests, the point where latency bends, and the headroom you still have. If you do not have the numbers, write the measurement you would take on the next busy hour. Do not invent a precise figure.\n\nThe runbook sits under the sketch. Trigger: the sentence that means you open the page. First check: the one command or query. Rollback: the change you undo if the check makes it worse. Three lines. The person on call can read them without you.",
    practice: "Write the trigger and the first check for a capacity page. Skip any number you cannot measure.",
  },
];

async function wipe() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.moduleProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.moduleSkill.deleteMany();
  await prisma.module.deleteMany();
  await prisma.roleSkill.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.targetRole.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
}

async function main() {
  await wipe();

  const permissionId = new Map<string, string>();
  for (const permission of PERMISSIONS) {
    const row = await prisma.permission.create({ data: permission });
    permissionId.set(permission.key, row.id);
  }

  const adminRole = await prisma.role.create({
    data: { name: "ADMIN", description: "Full ledger, including access-role edits and user deletion." },
  });
  const staffRole = await prisma.role.create({
    data: { name: "STAFF", description: "Runs the cohort. Cannot edit access roles or delete users." },
  });
  const userRole = await prisma.role.create({
    data: { name: "USER", description: "Learner. Reads and advances their own trail." },
  });

  async function grant(roleId: string, keys: readonly string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: permissionId.get(key) as string })),
    });
  }
  await grant(adminRole.id, PERMISSIONS.map((item) => item.key));
  await grant(staffRole.id, PERMISSIONS.map((item) => item.key).filter((key) => !STAFF_EXCLUDED.includes(key as (typeof STAFF_EXCLUDED)[number])));
  await grant(userRole.id, USER_PERMISSIONS);

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: "Leah Okonkwo",
      email: "admin@waymark.test",
      passwordHash: adminHash,
      roleId: adminRole.id,
      phone: "+1 555 010 2201",
      address: "12 Ledger Lane, Harbor",
      aimNote: "Keeps the Harbor cohort ledger honest.",
    },
  });
  const staff = await prisma.user.create({
    data: {
      name: "Elias Ward",
      email: "staff@waymark.test",
      passwordHash: staffHash,
      roleId: staffRole.id,
      phone: "+1 555 010 2208",
      address: "4 Shift House, Harbor",
      aimNote: "Opens stations for the cohort and leaves deletions to an admin.",
    },
  });
  const learner = await prisma.user.create({
    data: {
      name: "Nora Hale",
      email: "user@waymark.test",
      passwordHash: userHash,
      roleId: userRole.id,
      phone: "+1 555 010 2214",
      address: "18 Station Road, Harbor",
      aimNote: "Moving from support into platform stewardship at Harbor.",
      notifyOnReady: true,
    },
  });

  const skillId = new Map<string, string>();
  for (const skill of skills) {
    const row = await prisma.skill.create({ data: skill });
    skillId.set(skill.slug, row.id);
  }

  const platform = await prisma.targetRole.create({
    data: {
      name: "Platform Steward",
      slug: "platform-steward",
      summary: "Keeps a small production path understandable: services, incidents, pipelines, queries, trust, and a runbook.",
      horizon: "14 weeks",
      published: true,
    },
  });
  const support = await prisma.targetRole.create({
    data: {
      name: "Support Lead",
      slug: "support-lead",
      summary: "Runs a shift: triage the queue, write the customer timeline, and hand the next person a note.",
      horizon: "6 weeks",
      published: true,
    },
  });
  const warden = await prisma.targetRole.create({
    data: {
      name: "Data Warden",
      slug: "data-warden",
      summary: "States how long data is kept, who can read it, and how an outage query should be shaped.",
      horizon: "8 weeks",
      published: false,
    },
  });

  const platformRequired = [
    "service-maps",
    "incident-pages",
    "pipeline-reading",
    "outage-sql",
    "trust-boundaries",
    "handoff-notes",
    "capacity-sketches",
    "runbook-pages",
  ];
  await prisma.roleSkill.createMany({
    data: platformRequired.map((slug, index) => ({
      targetRoleId: platform.id,
      skillId: skillId.get(slug) as string,
      required: true,
      sortOrder: index + 1,
    })),
  });
  await prisma.roleSkill.createMany({
    data: ["queue-triage", "incident-pages", "customer-timelines", "handoff-notes"].map((slug, index) => ({
      targetRoleId: support.id,
      skillId: skillId.get(slug) as string,
      required: true,
      sortOrder: index + 1,
    })),
  });
  await prisma.roleSkill.createMany({
    data: ["retention-rules", "access-reviews", "outage-sql"].map((slug, index) => ({
      targetRoleId: warden.id,
      skillId: skillId.get(slug) as string,
      required: true,
      sortOrder: index + 1,
    })),
  });

  const moduleId = new Map<string, string>();
  for (const mod of platformModules) {
    const row = await prisma.module.create({
      data: {
        targetRoleId: platform.id,
        title: mod.title,
        slug: mod.slug,
        summary: mod.summary,
        body: mod.body,
        practice: mod.practice,
        position: mod.position,
        hours: mod.hours,
        moduleSkills: { create: mod.skills.map((slug) => ({ skillId: skillId.get(slug) as string })) },
      },
    });
    moduleId.set(mod.slug, row.id);
  }

  await prisma.module.create({
    data: {
      targetRoleId: support.id,
      title: "Triage the queue",
      slug: "triage",
      position: 1,
      hours: 2,
      summary: "Sort waiting work by who is blocked, not by which ticket arrived first.",
      body: "Read the queue once and mark each item: blocked customer, broken workflow, or question. Answer blocked customers before you clear the easy questions.\n\nWrite the order you would work for the next hour. The station is the order, not the replies themselves.",
      practice: "Take five imagined tickets and write the order you would open them, with one reason each.",
      moduleSkills: {
        create: ["queue-triage", "incident-pages"].map((slug) => ({ skillId: skillId.get(slug) as string })),
      },
    },
  });
  await prisma.module.create({
    data: {
      targetRoleId: support.id,
      title: "Write the customer timeline",
      slug: "timeline",
      position: 2,
      hours: 2,
      summary: "Retell what the customer already tried, in the order it happened.",
      body: "A timeline is a list of attempts with times. It is not a verdict. If the customer restarted the app, say that. If you do not know, say you do not know.\n\nStop at the latest true fact. The next station is the handoff, not a longer story.",
      practice: "Write six lines for a customer who could not finish checkout. Keep blame out of the lines.",
      moduleSkills: { create: [{ skillId: skillId.get("customer-timelines") as string }] },
    },
  });
  await prisma.module.create({
    data: {
      targetRoleId: support.id,
      title: "Hand the shift across",
      slug: "shift-handoff",
      position: 3,
      hours: 1,
      summary: "Leave the next shift a note they can act on without calling you.",
      body: "The handoff names what is still open, what you already tried, and the next check. It points at the incident page if one exists.\n\nIf the next person would have to ask you a question you can answer now, the note is not done.",
      practice: "Write a handoff of at most eight lines for the checkout timeline you just drafted.",
      moduleSkills: { create: [{ skillId: skillId.get("handoff-notes") as string }] },
    },
  });
  await prisma.module.create({
    data: {
      targetRoleId: warden.id,
      title: "Retention on one page",
      slug: "retention",
      position: 1,
      hours: 2,
      summary: "State how long a table is kept and who can approve a longer hold.",
      body: "Pick one table. Write the retention window, the reason, and the person who can extend it. If the reason is only habit, say so.\n\nThis station does not delete rows. It names the rule the next review will use.",
      practice: "Write the retention window for one table and the role that may extend it.",
      moduleSkills: { create: [{ skillId: skillId.get("retention-rules") as string }] },
    },
  });
  await prisma.module.create({
    data: {
      targetRoleId: warden.id,
      title: "Review who can read the table",
      slug: "access-review",
      position: 2,
      hours: 3,
      summary: "List the grants that can read a sensitive table and which ones should end.",
      body: "List accounts and service roles that can select from the table. Mark each keep or end. A grant with no owner is an end, not a keep.\n\nPair the list with the outage query shape so the reviewer knows which column an incident would touch.",
      practice: "List three imagined grants. Mark one keep and two end, with a reason that is not a name.",
      moduleSkills: {
        create: ["access-reviews", "outage-sql"].map((slug) => ({ skillId: skillId.get(slug) as string })),
      },
    },
  });

  const enrollment = await prisma.enrollment.create({
    data: {
      userId: learner.id,
      targetRoleId: platform.id,
      note: "Nora is moving from support into platform work. Stations 1 and 2 are already done.",
      startedAt: new Date("2026-11-16T09:00:00.000Z"),
      active: true,
      progress: {
        create: [
          { moduleId: moduleId.get("service-map") as string, status: "done", completedAt: new Date("2026-11-18T15:00:00.000Z"), note: "Checkout API, token service, and the nightly ledger job. If the token service stops, sign-in fails closed." },
          { moduleId: moduleId.get("incident-page") as string, status: "done", completedAt: new Date("2026-12-02T15:00:00.000Z"), note: "Impact: checkout timeouts. Start: 14:10 UTC. Current: error rate falling. Next: watch the token service for fifteen minutes." },
          { moduleId: moduleId.get("pipeline") as string, status: "open" },
          { moduleId: moduleId.get("spike-query") as string, status: "locked" },
          { moduleId: moduleId.get("trust-boundary") as string, status: "locked" },
          { moduleId: moduleId.get("capacity-runbook") as string, status: "locked" },
        ],
      },
    },
  });

  const report = await loadEnrollmentReadiness(enrollment.id);
  if (!report) throw new Error("Seeded enrollment did not load.");
  const covered = report.covered.map((skill) => skill.slug).join(",");
  if (covered !== "service-maps,incident-pages,handoff-notes") {
    throw new Error(`Unexpected covered skills: ${covered}`);
  }
  if (report.coveredCount !== 3 || report.requiredCount !== 8 || report.percent !== 38) {
    throw new Error(`Expected 3/8 = 38%, got ${report.coveredCount}/${report.requiredCount} = ${report.percent}%.`);
  }
  const gaps = report.gaps.map((gap) => gap.slug).join(",");
  if (gaps !== "pipeline-reading,outage-sql,trust-boundaries,capacity-sketches,runbook-pages") {
    throw new Error(`Unexpected gaps: ${gaps}`);
  }
  const statuses = report.stations.map((station) => station.status).join(",");
  if (statuses !== "done,done,open,locked,locked,locked") {
    throw new Error(`Unexpected station statuses: ${statuses}`);
  }

  const sentence = readinessSentence(report);
  await prisma.notification.create({
    data: {
      userId: learner.id,
      enrollmentId: enrollment.id,
      title: "Station 2 is done",
      body: sentence,
      read: false,
    },
  });
  await prisma.job.create({
    data: {
      type: "READINESS",
      payload: JSON.stringify({ enrollmentId: enrollment.id }),
      status: "pending",
      runAt: new Date(),
      enrollmentId: enrollment.id,
      createdById: admin.id,
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "path.seed",
      entity: "Enrollment",
      entityId: enrollment.id,
      detail: sentence,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Waymark" },
      { key: "supportEmail", value: "desk@waymark.test" },
      { key: "cohortName", value: "Harbor cohort" },
      { key: "pathEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "readiness-is-a-fraction",
        title: "Readiness is a fraction, not a feeling",
        excerpt: "Waymark rounds covered required skills divided by required skills. The seeded Platform Steward trail is 3 of 8, which is 38 percent.",
        authorName: "Leah Okonkwo",
        published: true,
        publishedAt: new Date("2026-11-20T12:00:00.000Z"),
        content: "A target role lists the skills it requires. A station lists the skills it teaches. When the station is marked done, those skills are covered for that enrollment. Skills still waiting on an open or locked station stay on the gap list, by name.\n\nThe percent is the nearest whole number of that fraction. Nora Hale's seeded Platform Steward trail has stations 1 and 2 done. Those stations cover Service maps, Incident pages, and Handoff notes. Five required skills remain. 3 divided by 8 is 0.375, and the nearest whole percent is 38.\n\nHours on a station are reading time. They do not weight the percent. Optional skills, if you add any, stay out of the denominator.",
      },
      {
        slug: "stations-not-videos",
        title: "Stations are readings, not videos",
        excerpt: "Each station is a short reading and a written practice. Waymark does not host a player and does not store a video file.",
        authorName: "Elias Ward",
        published: true,
        publishedAt: new Date("2026-11-27T12:00:00.000Z"),
        content: "The trail is text on purpose. A station explains one move, then asks for a written practice that fits in the note field. Marking it done is a status change in this app. It does not upload a recording and it does not call a course host.\n\nIf a cohort wants a film, they keep it somewhere else. Waymark will not embed it. The gap list still cares only about which required skills a done station links.",
      },
      {
        slug: "gaps-are-skill-names",
        title: "A gap list names the missing skills",
        excerpt: "The gap list is not a percentage in disguise. It is the required skills that no done station has covered yet.",
        authorName: "Waymark desk",
        published: true,
        publishedAt: new Date("2026-12-03T12:00:00.000Z"),
        content: "When a learner asks what is left, Waymark answers with names. Pipeline reading. Outage SQL. Trust boundaries. Capacity sketches. Runbook pages. Those are the gaps on the seeded steward trail after two stations.\n\nIf a required skill is not linked to any station, the list says it is unmapped. Finishing unrelated reading will not clear it. Someone has to link a station, and that station has to be marked done.",
      },
      {
        slug: "draft-cohort-note",
        title: "Draft: what the cohort will review next",
        excerpt: "An unpublished note about the next Harbor review. It stays off the public journal until an editor publishes it.",
        authorName: "Leah Okonkwo",
        published: false,
        publishedAt: new Date("2026-12-05T12:00:00.000Z"),
        content: "The next review should check that station 3, pipeline reading, is still the open station for Nora, and that the five gap names have not drifted. This draft is not a station and it does not cover a skill.",
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      { name: "Priya Raman", role: "Support lead, Harbor Mutual", quote: "I could see the three skills my first two stations covered, and the five names still sitting on the gap list. Nobody had to translate a score for me.", sortOrder: 1, published: true },
      { name: "Jonah Ellis", role: "New platform hire", quote: "The trail would not let me skip to the runbook. Station 3 stayed open until I finished the reading in front of it.", sortOrder: 2, published: true },
      { name: "Mara Quinn", role: "Engineering manager", quote: "We stopped arguing about a vibe percent. The ledger shows covered skills over required skills, and the gaps are the actual names.", sortOrder: 3, published: true },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      { name: "Field notes", price: "0", period: "per month", description: "One learner desk, the fraction, and the gap list.", features: "One or more published target roles\nReadiness from real station status\nIn-app notices", highlighted: false, sortOrder: 1 },
      { name: "Survey", price: "24", period: "per month", description: "A published price for a cohort that wants the ledger export.", features: "Everything in Field notes\nReadiness CSV for staff\nJournal and pricing edits", highlighted: true, sortOrder: 2 },
      { name: "Charter", price: "90", period: "per month", description: "A published price for a named cohort and staff seats.", features: "Everything in Survey\nStaff seats on the ledger\nCohort name on the public page", highlighted: false, sortOrder: 3 },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      { name: "Gold blaze", path: "/media/blaze.svg", mime: "image/svg+xml", note: "The diamond mark used on the charcoal bar." },
      { name: "Station stamp", path: "/media/station.svg", mime: "image/svg+xml", note: "A done stamp. It is a drawing, not a certificate." },
      { name: "Margin rule", path: "/media/margin.svg", mime: "image/svg+xml", note: "The gold margin line from the field book pages." },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Jonah Ellis",
      email: "jonah@fieldmail.test",
      subject: "Harbor cohort start",
      message: "I would like to walk Platform Steward beside Nora's trail. I do not need a video. I need the station order and the gap names.",
      userId: null,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: staff.id,
      action: "auth.seed",
      entity: "User",
      entityId: staff.id,
      detail: "Seeded Elias Ward as staff. Role edits and user deletion stay with admins.",
    },
  });

  const staffRoleRow = await prisma.role.findUnique({
    where: { name: "STAFF" },
    include: { permissions: { include: { permission: true } } },
  });
  const staffKeys = staffRoleRow?.permissions.map((row) => row.permission.key) ?? [];
  if (staffKeys.includes("users.delete") || staffKeys.includes("roles.write")) {
    throw new Error("Staff role was seeded with a forbidden permission.");
  }

  console.log(sentence);
  console.log("Seeded Waymark. Nora Hale is 3/8 = 38% on Platform Steward. A READINESS job is pending.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
