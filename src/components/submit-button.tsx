"use client";

import { useFormStatus } from "react-dom";
import { btnDanger, btnGhost, btnGold, btnPrimary } from "@/components/styles";

export function SubmitButton({
  label,
  pendingLabel = "Saving…",
  variant = "primary",
}: {
  label: string;
  pendingLabel?: string;
  variant?: "primary" | "ghost" | "danger" | "gold";
}) {
  const { pending } = useFormStatus();
  const className =
    variant === "danger" ? btnDanger : variant === "ghost" ? btnGhost : variant === "gold" ? btnGold : btnPrimary;
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
