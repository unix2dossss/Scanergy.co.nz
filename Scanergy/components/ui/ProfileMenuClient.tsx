// components/ui/ProfileMenuClient.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { User as UserIcon, IdCard, Settings, HelpCircle, LogOut } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";

/** Derive initials from full name or email prefix */
function initialsFromName(name?: string | null, email?: string | null) {
  const base = (name && name.trim()) || (email && email.split("@")[0]) || "";
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return "U";
}

export default function ProfileMenuClient({
  initialEmail,
  initialFullName,
  signOut,
}: {
  initialEmail: string | null;
  initialFullName: string | null;
  /** Server action passed down; used in a <form action={signOut}> so cookies are cleared on the server */
  signOut: () => Promise<void>;
}) {
  // visible trigger state for touch; hover opens it on desktop
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(initialEmail);
  const [fullName, setFullName] = useState<string | null>(initialFullName);

  // Keep in sync when the server re-renders with updated props (e.g., after saving profile)
  useEffect(() => setEmail(initialEmail), [initialEmail]);
  useEffect(() => setFullName(initialFullName), [initialFullName]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);

  // Close a tap-opened menu when clicking outside
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!open) return;
      const t = e.target as Node;
      if (wrapRef.current && !wrapRef.current.contains(t)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      ref={wrapRef}
      className="fixed top-3 right-16 z-[9999] select-none"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      {/* Person icon (always visible) */}
      <button
        aria-label="Open user menu"
        aria-expanded={open}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border bg-card text-foreground shadow hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => setOpen((v) => !v)} // tap to toggle on touch
      >
        <UserIcon className="h-5 w-5" />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          role="menu"
          tabIndex={-1}
          className="absolute right-0 mt-2 w-80 rounded-2xl border bg-popover text-popover-foreground shadow-xl outline-none"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-muted font-medium">
              {initialsFromName(fullName, email)}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{fullName || "Your Account"}</div>
              <div className="truncate text-xs text-muted-foreground">{email || "—"}</div>
            </div>
          </div>
          <div className="border-t" />

          {/* Items */}
          <nav className="p-2" aria-label="Profile menu items">
            <Link
              href="/account"
              role="menuitem"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted focus:outline-none"
              onClick={() => setOpen(false)}
            >
              <IdCard className="h-4 w-4" />
              <div className="flex-1">
                <div className="leading-5">Profile</div>
                <div className="text-xs text-muted-foreground">View &amp; edit your details</div>
              </div>
            </Link>

            <Link
              href="/account"
              role="menuitem"
              className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted focus:outline-none"
              onClick={() => setOpen(false)}
            >
              <Settings className="h-4 w-4" />
              <div className="flex-1">
                <div className="leading-5">Account Settings</div>
                <div className="text-xs text-muted-foreground">Email, password, security</div>
              </div>
            </Link>

            <Link
              href="/help"
              role="menuitem"
              className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted focus:outline-none"
              onClick={() => setOpen(false)}
            >
              <HelpCircle className="h-4 w-4" />
              <div className="flex-1">
                <div className="leading-5">Help &amp; Support</div>
                <div className="text-xs text-muted-foreground">FAQ &amp; contact</div>
              </div>
            </Link>

            {/* Dark mode row */}
            <div
              role="menuitem"
              className="mt-1 flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted focus:outline-none"
              aria-label="Toggle dark mode"
            >
              <span>Dark mode</span>
              <ThemeToggle />
            </div>

            <div className="my-2 border-t" />

            {/* Use a server action to sign out (works with HttpOnly cookies) */}
            <form action={signOut}>
              <button
                role="menuitem"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-500/10 focus:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </form>
          </nav>
        </div>
      )}
    </div>
  );
}
