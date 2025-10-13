import { supabase } from './supabase'

export async function insertAppliance(
    model: string,
    brand: string,
    category_id: number,
    subcategory_id: number,
    isAc: boolean[] | null,
    supabaseImagePath: string,
    volts?: number[] | null,
    watts?: number[] | null,
    amps?: number[] | null,
    userId?:string
) {
    const { data, error } = await supabase.rpc('insert_multimetric', {
        model,
        brand,
        category_id,
        subcategory_id,
        supabaseImagePath,
        user_id: userId ?? null,
        volts: volts,
        isac:  isAc,
        watts: watts ?? null,
        amps:  amps,
    });
    if (error) throw error;

    return data;
}