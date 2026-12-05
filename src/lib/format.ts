export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatWhenTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    hourCycle: "h23",
  }).format(date);
}

export function withEnrollment(path: string, enrollmentId?: string | null) {
  if (!enrollmentId) return path;
  const join = path.includes("?") ? "&" : "?";
  return `${path}${join}enrollment=${encodeURIComponent(enrollmentId)}`;
}

export function statusLabel(status: string) {
  if (status === "done") return "Done";
  if (status === "open") return "Open";
  if (status === "locked") return "Locked";
  if (status === "pending") return "Pending";
  if (status === "processing") return "Processing";
  if (status === "completed") return "Completed";
  if (status === "failed") return "Failed";
  return status;
}

export function featureLines(features: string) {
  return features
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
