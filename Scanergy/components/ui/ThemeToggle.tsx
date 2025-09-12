// components/ThemeToggle.tsx
"use client";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [followingSystem, setFollowingSystem] = useState(true);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const stored = localStorage.getItem("theme");

    if (stored === "dark") {
      setIsDark(true);
      setFollowingSystem(false);
      document.documentElement.classList.add("dark");
    } else if (stored === "light") {
      setIsDark(false);
      setFollowingSystem(false);
      document.documentElement.classList.remove("dark");
    } else {
      const sys = mql.matches;
      setIsDark(sys);
      setFollowingSystem(true);
      document.documentElement.classList.toggle("dark", sys);
    }

    const onChange = (e: MediaQueryListEvent) => {
      if (followingSystem) {
        setIsDark(e.matches);
        document.documentElement.classList.toggle("dark", e.matches);
      }
    };

    try {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    } catch {
      mql.addListener(onChange);
      return () => {
        mql.removeListener(onChange);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    setFollowingSystem(false);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-[--card] text-foreground hover:bg-[--accent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
    </button>
  );
}
