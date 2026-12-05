export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  taken: "That email or slug is already used.",
  inactive: "This account is inactive. Ask an admin to restore it.",
  fields: "Check the form and try again.",
  phone: "Phone may include digits, spaces, and + ( ) . - and must be 7 to 30 characters.",
  address: "Address must be 160 characters or fewer.",
  note: "That note must be between 2 and 180 characters, or left blank.",
  forbidden: "Your role cannot do that.",
  "path-off": "The path is frozen. pathEnabled is false, so stations cannot be marked done and READINESS jobs will not run.",
  "not-open": "Only an open station can be marked done. Locked stations wait for the previous one.",
  missing: "That record was not found.",
  role: "Choose a published target role.",
  "empty-path": "This target role has no stations yet.",
  already: "You are already enrolled in that target role.",
  slug: "Use a slug of lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  setting: "Check the setting values.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  confirm: "Confirm the deletion before continuing.",
  "user-missing": "That user was not found.",
  "user-self": "You cannot delete, deactivate, or change the role on your own account.",
  "user-last-admin": "Waymark must keep at least one active admin.",
  "user-admin": "Staff cannot change an admin account.",
  "user-role": "Choose a role you are allowed to assign.",
  "role-missing": "That role was not found.",
  "role-in-use": "Remove enrollments before deleting this target role.",
  "skill-in-use": "Unlink this skill from target roles and stations before deleting it.",
  "skill-missing": "That skill was not found.",
  "module-missing": "That station was not found.",
  position: "Station order must be a whole number from 1 to 99, and unique on the role.",
  hours: "Estimated reading time must be a whole number of hours from 1 to 40.",
  domain: "Choose a skill domain.",
  summary: "Enter a summary between 10 and 400 characters.",
  body: "Enter the station reading between 40 and 12,000 characters.",
  practice: "Enter a written practice between 10 and 2,000 characters.",
  horizon: "Enter a horizon between 2 and 40 characters, such as 14 weeks.",
  title: "Enter a title between 2 and 140 characters.",
  excerpt: "Enter a short excerpt between 20 and 280 characters.",
  content: "Enter the article body between 40 and 12,000 characters.",
  quote: "Enter a testimonial quote between 20 and 400 characters.",
  price: "Enter a price such as 0, 24, or 90.",
  features: "Add at least one feature, one per line.",
  media: "Enter a media name and a mime type.",
  path: "Path must look like /media/blaze.svg.",
  status: "Choose locked, open, or done.",
  "sort-order": "Sort order must be a whole number from 0 to 999.",
  "staff-guard": "Staff cannot hold users.delete or roles.write.",
  owner: "Choose an active learner.",
  "progress-note": "The practice note must be 500 characters or fewer.",
};

export const NOTICES: Record<string, string> = {
  created: "Saved.",
  saved: "Changes saved.",
  deleted: "Deleted.",
  registered: "Account created. You are signed in.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "settings-saved": "Preferences saved.",
  "contact-sent": "Message received. The ledger can read it in the app. No email is sent.",
  "notifications-read": "Notices marked read.",
  queued: "READINESS queued. Run due jobs to record the fraction.",
  enrolled: "Enrolled. The first station is open. Later stations stay locked.",
  "already-enrolled": "You were already on this target role. The trail is unchanged.",
  completed: "Station marked done. Linked required skills now count as covered.",
  "desk-settings-saved": "Cohort settings saved.",
  "role-saved": "Role permissions saved.",
  "user-saved": "User account saved.",
  "jobs-ran": "Due jobs finished.",
  "progress-saved": "Station status saved. Readiness uses the stations currently marked done.",
  "enrollment-saved": "Enrollment saved.",
};

export function flashError(code: string | undefined) {
  if (!code) return null;
  return ERRORS[code] ?? null;
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed: string | undefined, completed: string | undefined, failed: string | undefined) {
  if (processed === undefined) return null;
  const values = [processed, completed ?? "0", failed ?? "0"].map((item) => Number(item));
  if (values.some((item) => !Number.isInteger(item) || item < 0 || item > 1000)) return null;
  const [ran, done, bad] = values;
  return `Processed ${ran} due job${ran === 1 ? "" : "s"}: ${done} completed, ${bad} failed.`;
}
