import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { userEmail, userPassword, remember } = await req.json();

    if (!userEmail || !userPassword) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: userPassword,
    });

    if (error || !data?.session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accessMaxAge = remember ? 60 * 60 * 24 * 30 : undefined;
    const refreshMaxAge = remember ? 60 * 60 * 24 * 90 : undefined;

    const cookieBase = {
      httpOnly: true,
      secure: true,
      sameSite: "lax" as const,
      path: "/",
    };

    const c = await cookies();
    c.set("sb-access-token", data.session.access_token, {
      ...cookieBase,
      ...(accessMaxAge ? { maxAge: accessMaxAge } : {}),
    });
    c.set("sb-refresh-token", data.session.refresh_token, {
      ...cookieBase,
      ...(refreshMaxAge ? { maxAge: refreshMaxAge } : {}),
    });

    return NextResponse.json({ ok: true, user: { id: data.user.id, email: data.user.email } });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
