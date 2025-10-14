import * as React from "react";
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
import { Share } from "lucide-react"; // Import the Share icon

export const dynamic = "force-dynamic";
export const revalidate = 0;

import { updateProfile, changePassword } from "./test";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) redirect("/login?message=unauthorized");
  const user = data.user;

  const meta =
    (user.user_metadata?.fullname as string) ||
    (user.user_metadata?.full_name as string);
  ("");

  const initialEmail = user.email ?? null;
  const initialFullName = meta || null;

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div
          className="mx-auto w-full max-w-md px-4 py-3 flex items-center gap-2"
          data-menu-boundary
        >
          <Link
            href="/capture"
            aria-label="Back to Capture"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent/50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <h1 className="ml-1 text-lg font-semibold tracking-tight">Download Guide</h1>

          <div className="ml-auto">
            <ProfileMenu
              initialEmail={initialEmail}
              initialFullName={initialFullName}
            />
          </div>
        </div>

        <div className="mx-auto w-full max-w-md px-4">
          <div className="h-px bg-border" />
        </div>
      </header>

      <div className="mx-auto w-full max-w-md px-4 pt-4 pb-8">
        <Card>
            <CardHeader>
                <CardTitle>Install Scanergy as an App</CardTitle>
                <CardDescription>
                    Follow the steps below to add Scanergy to your home screen for quick access.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <Label className="font-semibold">Chrome (Android)</Label>
                    <ol className="list-decimal list-inside mt-2 space-y-1 text-sm text-muted-foreground">
                        <li>Tap the <span className="font-semibold">menu</span> (<span className="inline-block align-middle">⋮</span>) in the top-right corner.</li>
                        <li>Select <span className="font-semibold">Add to Home screen</span>.</li>
                        <li>Confirm by tapping <span className="font-semibold">Add</span>.</li>
                    </ol>
                </div>
                <div>
                    <Label className="font-semibold">Safari (iPhone/iPad)</Label>
                    <ol className="list-decimal list-inside mt-2 space-y-1 text-sm text-muted-foreground">
                        <li>Tap the <span className="font-semibold">Share</span> button ( <Share className="inline-block align-middle h-4 w-4" /> ) at the bottom.</li>
                        <li>Scroll down and tap <span className="font-semibold">Add to Home Screen</span>.</li>
                        <li>Tap <span className="font-semibold">Add</span> in the top-right corner.</li>
                    </ol>
                </div>
                <div>
                    <Label className="font-semibold">Edge (Android)</Label>
                    <ol className="list-decimal list-inside mt-2 space-y-1 text-sm text-muted-foreground">
                        <li>Tap the <span className="font-semibold">menu</span> (<span className="inline-block align-middle">⋯</span>) at the bottom.</li>
                        <li>Select <span className="font-semibold">Add to phone</span>.</li>
                        <li>Confirm by tapping <span className="font-semibold">Add</span>.</li>
                    </ol>
                </div>
                <div className="text-xs text-muted-foreground pt-2">
                    <span className="font-medium">Note:</span> If you don't see the install option, make sure you're using the latest version of your browser.
                </div>
            </CardContent>
        </Card>
      </div>
    </main>
  );
}
