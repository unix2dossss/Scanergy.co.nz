import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export async function getAppliances(user_id: string) {
    try {
        const { data, error } = await supabase.from("Appliance").
            select(`applianceID, model, categoryID, subCategoryID, brand, UID, applianceImage, wattHours, ApplianceVoltage ( voltageID, watts, amps, Voltage ( isAC, voltage ), surgeFactor, powerFactor )`)
            .eq("UID", user_id)

        if (error) throw error

        console.log(data)

        return data
    } catch (err) {
        throw err
    }
}

export function getImages(image_path: string, user_id: string) {
    try {
        const { data } = supabase.storage.from("image-uploads").getPublicUrl(`${user_id}/${image_path}`)
        return data.publicUrl
    } catch (err) {
        throw err
    }
}