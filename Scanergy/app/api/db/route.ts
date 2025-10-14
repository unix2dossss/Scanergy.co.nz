/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const, @typescript-eslint/no-unused-vars */

import { NextResponse } from 'next/server'
import { extractionToDatabase } from './service'

export async function POST(req: Request) {
    try {
        const parsed = await req.json()
        if (!parsed) throw new Error("No extraction data found")

        const text = (parsed.output_text ?? "").replace(/```json\s*([\s\S]*?)```/i, "$1").trim();
        const extraction = JSON.parse(text)

        // get userId from the frontend request (should change this preferentially)
        const userId = parsed.userId
        if (!userId) throw new Error("No user ID provided")

        const supabaseImagePath = parsed.supabaseFilename
        if (!supabaseImagePath) throw new Error("No image path provided")

        await extractionToDatabase(extraction, userId, supabaseImagePath)
        return NextResponse.json({ success: true, message: 'Data successfully saved to database'})

    } catch (err: any) {
        console.error("Error inserting in database.", err)
        return NextResponse.json({ success: false, error: err.message }, { status: 500 })
    }

}