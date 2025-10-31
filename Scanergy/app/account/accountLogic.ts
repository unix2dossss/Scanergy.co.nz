"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return { ok: false, message: "Not signed in." };

  const name = String(formData.get("name") || "").trim();
  const newEmail = String(formData.get("email") || "").trim();

  if (name.length < 2) return { ok: false, message: "Name must be at least 2 characters." };
  if (!/\S+@\S+\.\S+/.test(newEmail)) return { ok: false, message: "Please enter a valid email." };

  const oldEmail = data.user.email ?? "";

  const { error: metaErr } = await supabase.auth.updateUser({
    data: { full_name: name, fullname: name },
  });
  if (metaErr) return { ok: false, message: metaErr.message };

  if (newEmail !== oldEmail) {
    const { error: emailErr } = await supabase.auth.updateUser({ email: newEmail });
    if (emailErr) {
      if (emailErr.message.includes("confirmation") || emailErr.message.includes("pending")) {
        revalidatePath("/account");
        return { ok: true, message: `Name saved. Email change sent to inbox.` };
      } else {
        return { ok: false, message: emailErr.message };
      }
    }
  }

  revalidatePath("/account");
  return { ok: true, message: "Profile updated successfully." };
}

export async function changePassword(formData: FormData) {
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
