import { supabase } from './supabase'

export async function insertAppliance(
    model: string,
    brand: string,
    category_id: number,
    subcategory_id: number,
    volts?: number | null,
    watts?: number | null,
    amps?: number | null,
    userId?:string
) {
    // function in supabase called insert_appliance which pushes all data atomically, no current support for transactions in supabase.
    const { data, error } = await supabase.rpc('insert_appliance', {
        model, 
        brand, 
        category_id, 
        subcategory_id, 
        volts, 
        isac: false,
        watts: watts ?? null,
        amps: amps ?? null,
        user_id: userId ?? null
    });
    if (error) throw error;

    return data;
}