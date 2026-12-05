import { NextResponse } from "next/server";
import { csvEscape } from "@/lib/csv";
import { loadAllReadiness } from "@/lib/readiness";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !can(user, "export.path")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const reports = await loadAllReadiness();
  const header = ["learner", "email", "targetRole", "active", "covered", "required", "percent", "coveredSkills", "gapSkills"];
  const lines = [header.join(",")];
  for (const row of reports) {
    lines.push(
      [
        csvEscape(row.learnerName),
        csvEscape(row.learnerEmail),
        csvEscape(row.roleName),
        csvEscape(row.active),
        csvEscape(row.coveredCount),
        csvEscape(row.requiredCount),
        csvEscape(row.percent),
        csvEscape(row.covered.map((skill) => skill.name).join("; ")),
        csvEscape(row.gaps.map((skill) => skill.name).join("; ")),
      ].join(","),
    );
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="readiness.csv"',
    },
  });
}
