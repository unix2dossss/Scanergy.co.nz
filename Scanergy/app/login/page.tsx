"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, EyeOff, User, Lock } from "lucide-react";

export default function Page() {
  const [showPassword, setShowPassword] = useState(false);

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