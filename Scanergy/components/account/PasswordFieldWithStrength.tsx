"use client";

import { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type Props = {
  // These names must match your server action FormData keys
  currentName?: string;   // "currentPw"
  newName?: string;       // "newPw"
  confirmName?: string;   // "confirmPw"
};

export default function PasswordSection({
  currentName = "currentPw",
  newName = "newPw",
  confirmName = "confirmPw",
}: Props) {
  const [show, setShow] = useState<{ [k: string]: boolean }>({});
  const [pw, setPw] = useState("");

  // strength 0..4
  const strength = useMemo(() => {
    let s = 0;
    if (!pw) return 0;
    if (pw.length >= 8) s++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  }, [pw]);

  const pct = ["10%", "40%", "60%", "80%", "100%"][strength];
  const label = ["Very weak", "Weak", "Okay", "Strong", "Very strong"][strength];

  // accessibility: announce label only when user types
  useEffect(() => {
    // no-op; reserved for future aria-live if you want
  }, [strength]);

  const Eye = ({ id }: { id: string }) => (
    <button
      type="button"
      onClick={() => setShow((m) => ({ ...m, [id]: !m[id] }))}
      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 hover:bg-accent"
      aria-label={show[id] ? "Hide password" : "Show password"}
    >
      {/* simple lucide eye icon (inline) */}
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth="2">
        <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    </button>
  );

  return (
    <>
      {/* Current password */}
      <div className="grid gap-2">
        <Label htmlFor="pw-current">Current password</Label>
        <div className="relative">
          <Input
            id="pw-current"
            name={currentName}
            type={show["pw-current"] ? "text" : "password"}
            autoComplete="current-password"
            required
          />
          <Eye id="pw-current" />
        </div>
      </div>

      {/* New password + strength (hidden until typing) */}
      <div className="grid gap-2">
        <Label htmlFor="pw-new">New password</Label>
        <div className="relative">
          <Input
            id="pw-new"
            name={newName}
            type={show["pw-new"] ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            onChange={(e) => setPw(e.target.value)}
            required
          />
          <Eye id="pw-new" />
        </div>

        {/* Meter only shows once the user starts typing */}
        {pw && (
          <div>
            <div className="mt-2 h-2 w-full rounded bg-muted">
              <div
                className="h-2 rounded bg-emerald-500 transition-[width]"
                style={{ width: pct }}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </div>
        )}
      </div>

      {/* Confirm password */}
      <div className="grid gap-2">
        <Label htmlFor="pw-confirm">Confirm new password</Label>
        <div className="relative">
          <Input
            id="pw-confirm"
            name={confirmName}
            type={show["pw-confirm"] ? "text" : "password"}
            autoComplete="new-password"
            required
          />
          <Eye id="pw-confirm" />
        </div>
      </div>
    </>
  );
}
