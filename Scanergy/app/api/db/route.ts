/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const, @typescript-eslint/no-unused-vars */

import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: Request) {
    try {
        const parsed = await req.json()
        if (!parsed) throw new Error("No extraction data found")

        const text = (parsed.output_text ?? "").replace(/```json\s*([\s\S]*?)```/i, "$1").trim();
        const extraction = JSON.parse(text)
        let category = parseInt(extraction.category)

        const { data: A, error: e1 } = await supabase.from("Appliance").insert([
            {
                model: extraction.model_number,
                categoryID: category
            }
        ]).select()

        if (e1) throw e1
        if (!A || A.length === 0) throw new Error("Appliance insert returned no rows")

        const appID = A[0].applianceID

        let volts;
        if (extraction.volts != null) {
            volts = parseInt(extraction.volts)
        } else {
            volts = null;
        }

        const { data: V, error: e2 } = await supabase.from("Voltage").insert([
            {
                //need to get the correct value
                isAC: false,
                voltage: volts
            }
        ]).select()

        if (e2) throw e2
        if (!V || V.length === 0) throw new Error("Voltage insert returned no rows.")

        const voltID = V[0].voltageID

        let watts, amps;
        if (extraction.watts != null) {
            watts = parseInt(extraction.watts)
        } else {
            watts = null
        }

        if (extraction.amps != null) {
            amps = parseInt(extraction.amps)
        } else {
            amps = null
        }
            
        const { data: AP, error: e3 } = await supabase.from("ApplianceVoltage").insert([
            {
                applianceID: appID,
                voltageID: voltID,
                watts: watts,
                amps: amps
            }
        ])

         if (e3) throw e3

        return NextResponse.json({ success: true, message: 'Data successfully saved to database'})

    } catch (err: any) {
        console.error("Error inserting in database.", err)
        return NextResponse.json({ success: false, error: err.message }, { status: 500 })
    }

}