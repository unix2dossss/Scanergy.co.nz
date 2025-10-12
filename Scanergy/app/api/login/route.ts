// app/api/login/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userEmail, userPassword } = await req.json();
    if (!userEmail || !userPassword) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: userPassword,
    });

    if (error || !data.session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Return tokens so the CLIENT can hydrate its local session
    // return NextResponse.json(
    //   {
    //     user: {
    //       id: data.user?.id,
    //       email: data.user?.email,
    //       user_metadata: data.user?.user_metadata ?? {},
    //     },
    //     session: {
    //       access_token: data.session.access_token,
    //       refresh_token: data.session.refresh_token,
    //       expires_at: data.session.expires_at,
    //     },
    //   },
    //   { status: 200 }
    // );
     return NextResponse.json({message:`authdata ${data.session}`}, {status: 200});
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
