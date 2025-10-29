import { createClient } from "@/lib/supabase/server";
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const {
            userEmail,
        } = await req.json();

        const supabase = await createClient();

        const { data, error } = await supabase.auth.resetPasswordForEmail(userEmail,
            {
                redirectTo: 'http://localhost:3000/resetpassword',
            }
        );

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        return NextResponse.json({ message: "Password reset email send", data: data });

    } catch (error) {
        console.error("error handling resetpass", error);
        return NextResponse.json({ error: `Internal server error ${error}` }, { status: 500 });
    }

}
