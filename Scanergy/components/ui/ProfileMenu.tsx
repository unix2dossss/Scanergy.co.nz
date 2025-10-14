"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User as UserIcon, Settings, HelpCircle, LogOut, List, Table, Download } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import createClient from "@/lib/supabase/client";

type Props = {
  initialEmail: string | null;
  initialFullName: string | null;
};

function initialsFromName(name?: string | null, email?: string | null) {
  const base = (name && name.trim()) || (email && email.split("@")[0]) || "";
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return "U";
}

export default function ProfileMenu({ initialEmail, initialFullName }: Props) {
  const supabase = createClient();
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(initialEmail ?? null);
  const [fullName, setFullName] = useState<string | null>(initialFullName ?? null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);

  // positioning state
  const [coords, setCoords] = useState<{ top: number; right: number } | null>(null);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [useFixed, setUseFixed] = useState(false); // true only when we fall back to body

  /** Compute position relative to boundary when present, else to viewport */
  const place = () => {
    if (!btnRef.current) return;

    const boundary = btnRef.current.closest("[data-menu-boundary]") as HTMLElement | null;
    const btnRect = btnRef.current.getBoundingClientRect();

    if (boundary) {
      const bRect = boundary.getBoundingClientRect();
      // absolute coordinates relative to boundary
      const top = Math.round(btnRect.bottom - bRect.top + 8);
      const right = Math.round(bRect.right - btnRect.right);
      setUseFixed(false);
      setPortalTarget(boundary);
      setCoords({ top, right });
    } else {
      // fallback to viewport/right alignment
      const top = Math.round(btnRect.bottom + 8);
      const right = Math.round(window.innerWidth - btnRect.right);
      setUseFixed(true);
      setPortalTarget(document.body);
      setCoords({ top, right });
    }
  };

  // ✅ Simplified user fetching using getUser()
  useEffect(() => {
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data?.user) {
        setEmail(null);
        setFullName(null);
        return;
      }

      const user = data.user;
      const meta = user.user_metadata || {};

      setEmail(user.email ?? null);
      setFullName(
        meta.full_name ||
          meta.fullname ||
          meta.name ||
          meta.username ||
          null
      );
    };

    fetchUser();
  }, [supabase]);

  useEffect(() => {
    if (!open) return;
    place();
    const onWin = () => place();
    window.addEventListener("resize", onWin);
    window.addEventListener("scroll", onWin, true);
    return () => {
      window.removeEventListener("resize", onWin);
      window.removeEventListener("scroll", onWin, true);
    };
  }, [open]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!open) return;
      const t = e.target as HTMLElement | null;
      if (wrapRef.current && t && wrapRef.current.contains(t)) return;
      if (t && t.closest?.('[data-profilemenu-portal="true"]')) return;
      setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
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

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push("/login?message=signout");
    } catch {}
  };

  const isAuthRoute =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgotpassword" ||
    (pathname ?? "").startsWith("/reset-password");

  if (isAuthRoute) return null;

  const menu = (
    <div
      role="menu"
      tabIndex={-1}
      data-profilemenu-portal="true"
      className={`${useFixed ? "fixed" : "absolute"} z-[9999] w-80 rounded-2xl border bg-popover text-popover-foreground shadow-xl outline-none`}
      style={coords ?? undefined}
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-muted font-medium">
          {initialsFromName(fullName, email)}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">{fullName || "Your Account"}</div>
          <div className="truncate text-xs text-muted-foreground">{email || "—"}</div>
        </div>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>

      <div className="border-t" />

      <nav className="p-2" aria-label="Profile menu">
        <Link
          href="/account"
          role="menuitem"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted"
          onClick={() => setOpen(false)}
        >
          <Settings className="h-4 w-4" />
          <div>
            <div className="leading-5">Account Settings</div>
            <div className="text-xs text-muted-foreground">Email, password, security</div>
          </div>
        </Link>

        <Link
          href="/appliancedisplay"
          role="menuitem"
          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted"
          onClick={() => setOpen(false)}
        >
          <List className="h-4 w-4" />
          <div>
            <div className="leading-5">My Appliances</div>
            <div className="text-xs text-muted-foreground">View your scanned appliances</div>
          </div>
        </Link>

        <Link
          href="/pwaguide"
          role="menuitem"
          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted"
          onClick={() => setOpen(false)}
        >
          <Download className="h-4 w-4" />
          <div>
            <div className="leading-5">Download Guide</div>
            <div className="text-xs text-muted-foreground">Guide to download this app</div>
          </div>
        </Link>

        <Link
          href="https://www.notion.so/27776ef8bb9e80b5b5d5e9aa82ac523c?v=27976ef8bb9e80a5b512000c0df0e31e&source=copy_link"
          role="menuitem"
          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted"
          onClick={() => setOpen(false)}
        >
          <HelpCircle className="h-4 w-4" />
          <div>
            <div className="leading-5">Help & Support</div>
            <div className="text-xs text-muted-foreground">FAQ & contact</div>
          </div>
        </Link>

        <div className="my-2 border-t" />

        <button
          role="menuitem"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-500/10 focus:bg-red-500/10"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </nav>
    </div>
  );

  return (
    <div
      ref={wrapRef}
      className="relative z-[1] select-none"
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
    >
      <button
        ref={btnRef}
        aria-label="Open user menu"
        aria-expanded={open}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border bg-card text-foreground shadow hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) place();
        }}
      >
        <UserIcon className="h-5 w-5" />
      </button>

      {open && coords && portalTarget && createPortal(menu, portalTarget)}
    </div>
  );
}
