// components/account/PasswordFieldWithStrength.tsx
"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

/** Simple score: 0..5 */
function scorePassword(pw: string): number {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasNum = /\d/.test(pw);
  const hasSym = /[^A-Za-z0-9]/.test(pw);
  const variety = [hasLower, hasUpper, hasNum, hasSym].filter(Boolean).length;
  if (variety >= 2) s++;
  if (variety >= 3) s++;
  if (variety === 4) s++;
  return Math.min(s, 5);
}

function labelForScore(s: number) {
  switch (s) {
    case 0:
    case 1:
      return "Very weak";
    case 2:
      return "Weak";
    case 3:
      return "Good";
    case 4:
      return "Strong";
    case 5:
      return "Very strong";
    default:
      return "Unknown";
  }
}

export default function PasswordFieldWithStrength({
  inputId,
  name,
  label,
  autoComplete,
}: {
  inputId: string;
  name: string;
  label: string;
  autoComplete?: string;
}) {
  const [pw, setPw] = useState("");

  const score = useMemo(() => scorePassword(pw), [pw]);
  const percent = useMemo(() => Math.round((score / 5) * 100), [score]);
  const labelText = useMemo(() => labelForScore(score), [score]);
  const barClass =
    score <= 2 ? "bg-red-500" : score === 3 ? "bg-amber-500" : "bg-green-500";
  const labelClass =
    score <= 2
      ? "text-red-600 dark:text-red-400"
      : score === 3
      ? "text-amber-600 dark:text-amber-400"
      : "text-green-600 dark:text-green-400";

  return (
    <div className="grid gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      {/* This input is submitted with the form (name attribute) */}
      <Input
        id={inputId}
        name={name}
        type="password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        autoComplete={autoComplete}
        required
      />

      {/* Strength meter */}
      <div className="mt-1">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Strength</span>
          <span className={`font-medium ${labelClass}`}>{labelText}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full transition-all ${barClass}`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Use 8+ characters and mix upper/lowercase, numbers, and symbols.
        </p>
      </div>
    </div>
  );
}
