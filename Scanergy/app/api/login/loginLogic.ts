import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

export async function LogIn(userEmail: string, userPassword: string) {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: userPassword,
    });

    return { data, error }
}
