import { SubmitButton } from "@/components/submit-button";
import { Field } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { APP_ROLES } from "@/lib/constants";
import { saveUser, deleteUser } from "@/server/admin-actions";

export function UserForm({
  actorRole,
  user,
}: {
  actorRole: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    aimNote: string;
    notifyOnReady: boolean;
    active: boolean;
    roleName: string;
  };
}) {
  const roles = actorRole === "ADMIN" ? APP_ROLES : APP_ROLES.filter((role) => role !== "ADMIN");
  return (
    <form action={saveUser} className="grid max-w-xl gap-4">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={user?.name ?? ""} /></Field>
      <Field label="Email"><input className={inputClass} name="email" type="email" required maxLength={120} defaultValue={user?.email ?? ""} autoComplete="off" /></Field>
      <Field label="Phone" hint="Optional."><input className={inputClass} name="phone" defaultValue={user?.phone ?? ""} maxLength={30} /></Field>
      <Field label="Address" hint="Optional. 160 characters or fewer."><input className={inputClass} name="address" defaultValue={user?.address ?? ""} maxLength={160} /></Field>
      <Field label="Aim note" hint="What this person is walking toward. Optional."><input className={inputClass} name="aimNote" defaultValue={user?.aimNote ?? ""} maxLength={180} /></Field>
      <Field label="Role">
        <select className={inputClass} name="role" defaultValue={user?.roleName ?? "USER"}>
          {roles.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </Field>
      <Field label={user ? "New password" : "Password"} hint={user ? "Leave blank to keep the current password." : "8 to 72 characters."}>
        <input className={inputClass} name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} maxLength={72} required={!user} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="yes" defaultChecked={user?.active ?? true} />
        Active
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="notifyOnReady" value="yes" defaultChecked={user?.notifyOnReady ?? true} />
        Notify when readiness is recorded
      </label>
      <SubmitButton label={user ? "Save account" : "Create account"} />
    </form>
  );
}

export function DeleteUserForm({ id }: { id: string }) {
  return (
    <form action={deleteUser} className="mt-8 grid max-w-xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm">Deleting removes the account, the trail, and the notices. Audit rows stay, with the actor cleared. Staff cannot do this.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" value="yes" />
        I understand this cannot be undone.
      </label>
      <SubmitButton label="Delete user" variant="danger" pendingLabel="Deleting…" />
    </form>
  );
}
