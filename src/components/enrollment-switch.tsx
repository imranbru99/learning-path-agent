import { inputClass, btnGhost } from "@/components/styles";

export function EnrollmentSwitch({
  options,
  current,
  path,
}: {
  options: { id: string; active: boolean; targetRole: { name: string } }[];
  current: string | null;
  path: string;
}) {
  if (options.length < 2) return null;
  return (
    <form action={path} method="get" className="no-print flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-sm">
        <span className="font-semibold">Target role on this desk</span>
        <select name="enrollment" defaultValue={current ?? ""} className={inputClass}>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.targetRole.name}
              {option.active ? "" : " (paused)"}
            </option>
          ))}
        </select>
      </label>
      <button className={btnGhost} type="submit">
        Open
      </button>
    </form>
  );
}
