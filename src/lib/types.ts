export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  aimNote: string;
  notifyOnReady: boolean;
  role: AppRole;
  permissions: string[];
};

export type PageQuery = Record<string, string | string[] | undefined>;

export type SkillRef = {
  id: string;
  name: string;
  slug: string;
};

export type GapItem = SkillRef & {
  kind: "ahead" | "unmapped";
  stations: string[];
};

export type TrailStation = {
  id: string;
  progressId: string | null;
  title: string;
  slug: string;
  position: number;
  hours: number;
  status: string;
  summary: string;
  skillNames: string[];
  coversRequired: string[];
  note: string;
  completedAt: Date | null;
};

export type ReadinessReport = {
  enrollmentId: string;
  userId: string;
  learnerName: string;
  learnerEmail: string;
  roleId: string;
  roleName: string;
  roleSlug: string;
  active: boolean;
  notify: boolean;
  covered: SkillRef[];
  gaps: GapItem[];
  requiredCount: number;
  coveredCount: number;
  percent: number;
  stations: TrailStation[];
};
