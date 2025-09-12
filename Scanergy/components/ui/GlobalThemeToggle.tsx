// components/GlobalThemeToggle.tsx
"use client";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function GlobalThemeToggle() {
  const pathname = usePathname();
  if (pathname?.startsWith("/capture")) return null; // hide on Capture page
  return (
    <div className="fixed top-3 right-3 z-50">
      <ThemeToggle />
    </div>
  );
}
