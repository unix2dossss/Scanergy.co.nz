// components/ui/ProfileMenu.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProfileMenuClient from "./ProfileMenuClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** Server Action to sign out (clears HttpOnly cookie) */
export async function signOutAction() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?message=signout");
}

export default async function ProfileMenu() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;

  // If you want to hide the menu completely when logged out, you can early return null.
  // Or show a minimal icon that links to /login. Here we pass nulls to client and it will render a generic menu.
  const email = user?.email ?? null;
  const meta = (user?.user_metadata as Record<string, unknown>) || {};
  const fullName =
    (meta.full_name as string) ||
    (meta.fullname as string) ||
    (meta.name as string) ||
    (meta.display_name as string) ||
    (meta.username as string) ||
    null;

  return (
    <ProfileMenuClient
      initialEmail={email}
      initialFullName={fullName}
      signOut={signOutAction}
    />
  );
}
