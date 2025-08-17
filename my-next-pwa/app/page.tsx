"use client";
import { Button } from "@/components/ui/button";


export default function Home() {
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-semibold">Hello, PWA 👋</h1>
      <p className="mt-3 leading-relaxed">
        Basic NextJS PWA - Scanergy
      </p>
      <Button
        className="mt-6 w-full rounded-xl border px-4 py-3 text-base"
        onClick={() => alert("It works offline after first load!")}
      >
        Tap me
      </Button>
    </main>
  );
}
