// app/account/page.tsx
import * as React from 'react'
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import PasswordSection from "@/components/account/PasswordFieldWithStrength";
import { ArrowLeft } from "lucide-react";
import ProfileMenu from "@/components/ui/ProfileMenu";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getUserStrict() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;
  return data.user;
}

export async function updateProfile(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return { ok: false, message: "Not signed in." };

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();

  if (name.length < 2) return { ok: false, message: "Name must be at least 2 characters." };
  if (!/\S+@\S+\.\S+/.test(email)) return { ok: false, message: "Please enter a valid email." };

  const { error: metaErr } = await supabase.auth.updateUser({
    data: { full_name: name, fullname: name },
  });
  if (metaErr) return { ok: false, message: metaErr.message };

  const oldEmail = data.user.email ?? "";
  if (email !== oldEmail) {
    const { error: emailErr } = await supabase.auth.updateUser({ email });
    if (emailErr) {
      revalidatePath("/account");
      return { ok: true, message: `Name saved. Email change pending/blocked: ${emailErr.message}` };
    }
  }

  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function changePassword(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return { ok: false, message: "Not signed in." };

  const currentPw = String(formData.get("currentPw") || "");
  const newPw = String(formData.get("newPw") || "");
  const confirmPw = String(formData.get("confirmPw") || "");

  if (newPw !== confirmPw) return { ok: false, message: "Passwords do not match." };
  if (newPw.length < 8) return { ok: false, message: "Password must be at least 8 characters." };

  const { error: signInErr } = await supabase.auth.signInWithPassword({
    email: data.user.email!,
    password: currentPw,
  });
  if (signInErr) return { ok: false, message: "Current password is incorrect." };

  const { error: updErr } = await supabase.auth.updateUser({ password: newPw });
  if (updErr) return { ok: false, message: updErr.message };

  revalidatePath("/account");
  return { ok: true, message: "Password changed." };
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {

  const params = await searchParams;
  
  const user = await getUserStrict();
  if (!user) redirect("/login?message=unauthorized");

  const meta =
    (user.user_metadata?.full_name as string) ||
    (user.user_metadata?.fullname as string) ||
    "";

  const initialEmail = user.email ?? null;
  const initialFullName = meta || null;

  const flash = 
    typeof params?.flash === "string"
    ? params.flash
    : Array.isArray(params?.flash) ? params.flash[0] : null;
  const ftype =
    typeof params?.ftype === "string"
    ? params.ftype
    : Array.isArray(params?.ftype) ? params.ftype[0] : null;

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      {/* Header matches Capture width + acts as menu boundary */}
<header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
  {/* header row */}
  <div className="mx-auto w-full max-w-md px-4 py-3 flex items-center gap-2" data-menu-boundary>
    <Link
      href="/capture"
      aria-label="Back to Capture"
      className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent/50"
    >
      <ArrowLeft className="h-4 w-4" />
    </Link>

    <h1 className="ml-1 text-lg font-semibold tracking-tight">Account</h1>

    <div className="ml-auto">
      <ProfileMenu initialEmail={initialEmail} initialFullName={initialFullName} />
    </div>
  </div>

  {/* constrained divider (aligns with content) */}
  <div className="mx-auto w-full max-w-md px-4">
    <div className="h-px bg-border" />
  </div>
</header>

      {/* Content container now max-w-md like Capture */}
<div className="mx-auto w-full max-w-md px-4 pt-4 pb-8">
        {flash && (
          <div
            className={[
              "mb-6 rounded-lg border px-3 py-2 text-sm",
              ftype === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                : "border-red-500/40 bg-red-500/10 text-red-700",
            ].join(" ")}
          >
            {flash}
          </div>
        )}

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your name and email address.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              action={async (formData) => {
                "use server";
                const res = await updateProfile(formData);
                const q = new URLSearchParams({
                  ftype: res.ok ? "success" : "error",
                  flash: res.message,
                });
                redirect(`/account?${q.toString()}`);
              }}
              className="grid grid-cols-1 gap-4"
            >
              <div className="grid gap-2">
                <Label htmlFor="acct-name">Full name</Label>
                <Input
                  id="acct-name"
                  name="name"
                  defaultValue={initialFullName ?? ""}
                  minLength={2}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="acct-email">Email</Label>
                <Input
                  id="acct-email"
                  name="email"
                  type="email"
                  defaultValue={initialEmail ?? ""}
                  required
                />
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full">Save Profile</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Use a strong, unique password to keep your account secure.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              action={async (formData) => {
                "use server";
                const res = await changePassword(formData);
                const q = new URLSearchParams({
                  ftype: res.ok ? "success" : "error",
                  flash: res.message,
                });
                redirect(`/account?${q.toString()}`);
              }}
              className="grid grid-cols-1 gap-4"
            >
              <PasswordSection currentName="currentPw" newName="newPw" confirmName="confirmPw" />
              <div className="pt-2">
                <Button type="submit" className="w-full">Change Password</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
