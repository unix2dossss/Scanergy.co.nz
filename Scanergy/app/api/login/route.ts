import { createClient } from "@/lib/supabase/server";
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const {
            userEmail,
            userPassword
        } = await req.json();

    const supabase = await createClient();

    const { data: { session }, error: authError } = await supabase.auth
    .signInWithPassword({
        email: userEmail,
        password: userPassword,
    });
    
    if (authError) {
        return NextResponse.json({message:`unauthorised  ${session}`}, {status: 401});
    }

    if (session) {
        await supabase.auth.getSession();
    }

    return NextResponse.json({message:`authdata ${session}`}, {status: 200});

    }catch (error) {
        console.error('Error handling signup:', error);
        return NextResponse.json({ error: `Internal server error ${error}` }, { status: 500 });
    }
};