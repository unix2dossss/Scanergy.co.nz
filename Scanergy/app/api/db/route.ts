/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const, @typescript-eslint/no-unused-vars */

import { NextResponse } from 'next/server'
import { insertAppliance } from './repo'
import { insertVoltage } from './repo'
import { insertApplianceVoltage } from './repo'
import { extractionToDatabase } from './service'

// const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: Request) {
    try {
        const parsed = await req.json()
        if (!parsed) throw new Error("No extraction data found")

        const text = (parsed.output_text ?? "").replace(/```json\s*([\s\S]*?)```/i, "$1").trim();
        const extraction = JSON.parse(text)
        // let category = parseInt(extraction.category)

        // const subCategoriesMap: Record<string, number> = {
        //     "80 litre fridge": 1,
        //     "40 litre fridge": 2,
        //     "Refrigerator - Other": 14,
        //     "TV": 3,
        //     "Laptop": 4,
        //     "Mobile": 5,
        //     "Electronics - Other": 15,
        //     "LED": 6,
        //     "Halogen": 7,
        //     "Lights - Other": 16,
        //     "Miscellaneous": 8,
        //     "Microwave": 9,
        //     "Blender": 10,
        //     "Toaster": 11,
        //     "Coffee Machine": 12,
        //     "Kitchen Appliances - Other": 17,
        //     "Water Pump": 13,
        //     "Water Pump - Other": 18
        // }

        // const defaultSubCategory: Record<number, number> = {
        //     1: 8,
        //     2: 14,
        //     3: 15,
        //     4: 16,
        //     5: 17,
        //     6: 18
        // }

        // let subCategory = subCategoriesMap[extraction.subcategory]

        // if (subCategory === undefined) {
        //     subCategory = defaultSubCategory[category] || 8
        // }

        // const { data: A, error: e1 } = await supabase.from("Appliance").insert([
        //     {
        //         model: extraction.model_number,
        //         categoryID: category,
        //         subCategoryID: subCategory,
        //         brand: extraction.brand
        //     }
        // ]).select()

        // const appliance = await insertAppliance(extraction.model_number, category, subCategory, extraction.brand)

        // if (e1) throw e1
        // if (!A || A.length === 0) throw new Error("Appliance insert returned no rows")

        // const appID = A[0].applianceID

        // let volts;
        // if (extraction.volts != null) {
        //     volts = parseInt(extraction.volts)
        // } else {
        //     volts = null;
        // }

        // const { data: V, error: e2 } = await supabase.from("Voltage").insert([
        //     {
        //         //need to get the correct value
        //         isAC: false,
        //         voltage: volts
        //     }
        // ]).select()

        // if (e2) throw e2
        // if (!V || V.length === 0) throw new Error("Voltage insert returned no rows.")

        // const voltID = V[0].voltageID

        // const voltage = await insertVoltage(false, volts)

        // let watts, amps;
        // if (extraction.watts != null) {
        //     watts = parseInt(extraction.watts)
        // } else {
        //     watts = null
        // }

        // if (extraction.amps != null) {
        //     amps = parseInt(extraction.amps)
        // } else {
        //     amps = null
        // }

        // const applianceVoltage = await insertApplianceVoltage(appliance.applianceID, voltage.voltageID, watts, amps)
            
        // const { data: AP, error: e3 } = await supabase.from("ApplianceVoltage").insert([
        //     {
        //         applianceID: appID,
        //         voltageID: voltID,
        //         watts: watts,
        //         amps: amps
        //     }
        // ])

        //  if (e3) throw e3

        await extractionToDatabase(extraction)
        return NextResponse.json({ success: true, message: 'Data successfully saved to database'})

    } catch (err: any) {
        console.error("Error inserting in database.", err)
        return NextResponse.json({ success: false, error: err.message }, { status: 500 })
    }

}