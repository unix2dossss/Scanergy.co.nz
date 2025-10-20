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
  surgeFactor?: string[] | null,
  powerFactor?: string[] | null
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
    watthours: wattHours ?? 0,
    watts: watts ?? null,
    amps,
    //change to surgeFactor once FE is done
    surgefactor: surgeFactor,
    //change to powerFactor once FE is done
    powerfactor: powerFactor,
  };

  const { data, error } = await supabase.rpc('multimetrics_final', payload);
  if (error) throw error;
  return data;
}