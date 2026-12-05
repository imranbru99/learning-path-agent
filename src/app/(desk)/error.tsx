"use client";

import { ErrorState } from "@/components/error-state";

export default function DeskError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState reset={reset} />;
}
