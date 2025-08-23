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

          <h2 className="text-xl font-medium mb-4">Welcome back</h2>

          <form className="w-full space-y-4 text-left">
            <div>
              <Label htmlFor="username">Username</Label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="username"
                  // placeholder="johndoe"
                  className="pl-9 pr-9"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  // placeholder="••••••••"
                  className="pl-9 pr-9"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-accent"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox id="remember" defaultChecked />
                <span>Remember me</span>
              </label>
              <Link
                href="#"
                className="text-sm underline underline-offset-4"
                onClick={(e) => e.preventDefault()}
              >
                Forgot password?
              </Link>
            </div>

            <Button type="button" className="w-full">
              Login
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              New here?{" "}
              <Link
                href="#"
                onClick={(e) => e.preventDefault()}
                className="underline underline-offset-4"
              >
                Create an account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
