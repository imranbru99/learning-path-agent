export const PERMISSIONS = [
  {
    key: "path.read.own",
    name: "Read own trail",
    description: "View the signed-in learner's stations, skills, gaps, and readiness.",
  },
  {
    key: "path.write.own",
    name: "Advance own trail",
    description: "Enroll in a published target role and mark an open station done.",
  },
  {
    key: "path.read.all",
    name: "Read every trail",
    description: "View enrollments, readiness fractions, and gap lists for every learner.",
  },
  {
    key: "path.write.all",
    name: "Edit the path catalog",
    description: "Edit target roles, skills, stations, and enrollment progress.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the user directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update user accounts. Does not include deletion.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove user accounts. Admins only. Staff cannot receive this permission.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot receive this permission.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the READINESS queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due jobs and enqueue READINESS work.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change cohort settings and the pathEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit journal",
    description: "Publish and edit field notes. These are separate from learning stations.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans, testimonials, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.path",
    name: "Export readiness",
    description: "Download the readiness register as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["path.read.own", "path.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isLedgerRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
