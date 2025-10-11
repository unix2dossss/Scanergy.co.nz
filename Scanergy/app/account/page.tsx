// app/account/page.tsx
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
import PasswordFieldWithStrength from "@/components/account/PasswordFieldWithStrength";

/** Read live cookies/session */
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* ----------------- helpers (server) ----------------- */
async function getUserStrict() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;
  return data.user;
}

/* ----------------- Server Action: update profile ----------------- */
export async function updateProfile(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return { ok: false, message: "Not signed in." };

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();

  if (name.length < 2) return { ok: false, message: "Name must be at least 2 characters." };
  if (!/\S+@\S+\.\S+/.test(email)) return { ok: false, message: "Please enter a valid email." };

  // 1) Save display name in Auth metadata
  const { error: metaErr } = await supabase.auth.updateUser({
    data: { full_name: name, fullname: name },
  });
  if (metaErr) return { ok: false, message: metaErr.message };

  // 2) If email changed, try to update (may require confirmation)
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

/* ----------------- Server Action: change password ----------------- */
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

  // Re-authenticate to verify current password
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

/* ----------------- Page (Server Component) ----------------- */
export default async function AccountPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const user = await getUserStrict();
  if (!user) redirect("/login?message=unauthorized");

  const fullName =
    (user.user_metadata?.full_name as string) ||
    (user.user_metadata?.fullname as string) ||
    "";

  const flash = typeof searchParams?.flash === "string" ? searchParams.flash : null;
  const ftype = typeof searchParams?.ftype === "string" ? searchParams.ftype : null;

  return (
    <main className="min-h-dvh bg-background px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-accent"
          >
            ← Back to Login
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Account</h1>
        </div>

        {/* Flash banner */}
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

        {/* Profile card */}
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
                  defaultValue={fullName}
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
                  defaultValue={user.email ?? ""}
                  required
                />
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full">Save Profile</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Password card */}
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
              <div className="grid gap-2">
                <Label htmlFor="pw-current">Current password</Label>
                <Input
                  id="pw-current"
                  name="currentPw"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>

              {/* New password + strength (client sub-component) */}
              <PasswordFieldWithStrength
                inputId="pw-new"
                name="newPw"
                label="New password"
                autoComplete="new-password"
              />

              <div className="grid gap-2">
                <Label htmlFor="pw-confirm">Confirm new password</Label>
                <Input
                  id="pw-confirm"
                  name="confirmPw"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </div>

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
