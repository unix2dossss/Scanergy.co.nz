import { supabase } from './supabase'

// all these need to be atomic transactions, e.g. if one fails, they all fail
export async function insertAppliance(model: string, categoryID: number, subCategoryID: number, brand: string) {
        const { data: A, error: e1 } = await supabase.from("Appliance").insert([
            {
                model: model,
                categoryID: categoryID,
                subCategoryID: subCategoryID,
                brand: brand
            }
        ]).select()
        
        if (e1) throw e1
        if (!A || A.length === 0) throw new Error("Appliance insert returned no rows")
        return A[0];
}

// needs fixing, volts cannot be null
export async function insertVoltage(isAC: boolean, voltage: number | null) {
        const { data: V, error: e2 } = await supabase.from("Voltage").insert([
            {
                isAC: isAC,
                voltage: voltage
            }
        ]).select()
        
        if (e2) throw e2
        if (!V || V.length === 0) throw new Error("Voltage insert returned no rows.")

        return V[0];
}

export async function insertApplianceVoltage(applianceID: number, voltageID: number, watts: number | null, amps: number | null) {
        const { data: AP, error: e3 } = await supabase.from("ApplianceVoltage").insert([
            {
                applianceID: applianceID,
                voltageID: voltageID,
                watts: watts,
                amps: amps
            }
        ])
        if (e3) throw e3
}