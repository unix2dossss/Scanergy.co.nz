import { supabase } from './supabase'

export async function insertAppliance(
    model: string,
    brand: string,
    category_id: number,
    subcategory_id: number,
    isAc: "AC" | "DC" | null,
    supabaseImagePath: string,
    volts?: number | null,
    watts?: number | null,
    amps?: number | null,
    userId?:string
) {
    let isAcResult
    if (isAc == "AC") {
        isAcResult = true
    } else if (isAc == "DC") {
        isAcResult = false
    } else {
        isAcResult = null
    }
    // function in supabase called insert_appliance which pushes all data atomically, no current support for transactions in supabase.
    const { data, error } = await supabase.rpc('insert_appliance', {
        model, 
        brand, 
        category_id, 
        subcategory_id, 
        supabaseImagePath,
        volts, 
        isac: isAcResult,
        watts: watts ?? null,
        amps: amps ?? null,
        user_id: userId ?? null
    });
    if (error) throw error;

    return data;
}