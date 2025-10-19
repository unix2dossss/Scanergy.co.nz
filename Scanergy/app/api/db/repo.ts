import { supabase } from './supabase'

export async function insertAppliance(
  model: string,
  brand: string,
  category_id: number,
  subcategory_id: number,
  supabaseImagePath: string,
  isAc: boolean[] | null,
  wattHours: number | 0,
  volts?: number[] | null,
  watts?: number[] | null,
  amps?: number[] | null,
  userId?: string,
  surgeFactor?: number | null,
  powerFactor?: number | null
) {
  const payload = {
    model,
    brand,
    category_id,
    subcategory_id,
    supabaseImagePath,
    user_id: userId ?? null,
    volts,
    isac: isAc,
    //fix
    watthours: wattHours ?? 0,
    watts: watts ?? null,
    amps,
    surgefactor: surgeFactor,
    powerfactor: powerFactor,
  };
  console.log(payload)

  const { data, error } = await supabase.rpc('insert_db_values', payload);
  if (error) throw error;
  return data;
}