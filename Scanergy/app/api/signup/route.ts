import { createClient } from "@/lib/supabase/server";
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const {
            userEmail,
            userPassword,
            userFullName
        } = await req.json();


        const supabase = await createClient();

        const { data: authData, error: authError } = await supabase.auth
            .signUp({
                email: userEmail,
                password: userPassword,
                options: {
                    data: { fullname: userFullName }
                }
            })

        if (authError)
            return NextResponse.json({ error: authError.message }, { status: 403 });

        else
            return NextResponse.json({ message: `authdata ${authData}` }, { status: 200 });

    } catch (error) {
        console.error('Error handling signup:', error);
        return NextResponse.json({ error: `Internal server error ${error}` }, { status: 500 });
    }

};