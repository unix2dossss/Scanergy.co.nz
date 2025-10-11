// components/GlobalThemeToggle.tsx
"use client";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function GlobalThemeToggle() {
  const pathname = usePathname();

  // Hide the floating toggle on pages that already render a header toggle
  const HIDE_ON = ["/capture", "/extract", "/submit", "/appliancedisplay"];
  if (pathname && HIDE_ON.some((p) => pathname.startsWith(p))) {
    return null;
  }

  return (
    <div className="fixed top-3 right-3 z-50">
      <ThemeToggle />
    </div>
  );
}
