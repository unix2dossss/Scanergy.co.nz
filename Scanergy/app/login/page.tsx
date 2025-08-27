"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Eye, EyeOff, User, Lock } from "lucide-react";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = useMemo(() => {
    const q = searchParams.get("tab");
    return q === "signup" ? "signup" : "login";
  }, [searchParams]);

  const [tab, setTab] = useState<"login" | "signup">(initialTab as "login" | "signup");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    if (url.toString() !== window.location.href) {
      router.replace(`${url.pathname}?${url.searchParams.toString()}`);
    }
  }, [tab, router]);

  return (
    <main className="min-h-dvh flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-sm border-0 shadow-none">
        <CardContent className="p-0 flex flex-col items-center text-center">
          <div className="mt-2 mb-6">
            <h1 className="text-3xl font-semibold tracking-tight">Scanergy</h1>
          </div>

          <div className="mb-6">
            <Image
              src="/icon.png"
              alt="Scanergy"
              width={96}
              height={96}
              className="rounded-xl"
            />
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
