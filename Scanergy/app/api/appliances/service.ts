/* eslint-disable @typescript-eslint/no-explicit-any */

import { getAppliances } from "./repo"
import { getImages } from "./repo"

export async function getAppliancesMapped(user_id: string) {
    const data = await getAppliances(user_id)

    return (data || []).map((a: any) => {
        const { volts, amps, watts, powertypes, pf, sf } = voltagesHelper(a.ApplianceVoltage || [])
        const { category, subcategory } = mapCategoryAndSubcategory(a.categoryID, a.subCategoryID)
        console.log(volts, amps, watts, powertypes)
        return {
            id: a.applianceID.toString(),
            user_id: user_id,
            brand: a.brand,
            model_number: a.model || "",
            category: category,
            subcategory: subcategory,
            power_type: powertypes,
            volts: volts,
            watts: watts,
            amps: amps,
            wattHours: a.wattHours,
            always_on: false,
            powerFactor: pf,
            surgeFactor: sf,
            image_url: getImages(a.applianceImage.toString(), user_id),
            // idk if we need this
            created_at: new Date().toISOString()
        }
    })
}

function voltagesHelper(appliancevoltage: any[]) {
    const finalVoltages: string[] = []
    const finalWatts: string[] = []
    const finalAmps: string[] = []
    const finalPowerTypes: string[] = []
    const finalPowerFactor: string[] = []
    const finalSurgeFactor: string[] = []
    

    for (let i = 0; i < appliancevoltage.length; i++) {
        finalVoltages[i] = appliancevoltage[i]?.Voltage.voltage?.toString() || ""
        finalWatts[i] = appliancevoltage[i]?.watts?.toString() || ""
        finalAmps[i] = appliancevoltage[i]?.amps?.toString() || ""
        finalPowerTypes[i] = appliancevoltage[i]?.Voltage.isAC === true ? "AC" : appliancevoltage[i]?.Voltage.isAC === false ? "DC" : "—"
        finalPowerFactor[i] = appliancevoltage[i]?.powerFactor ?? "—"
        finalSurgeFactor[i] = appliancevoltage[i]?.surgeFactor ?? "—"
    }
    return { volts: finalVoltages, amps: finalAmps, watts: finalWatts, powertypes: finalPowerTypes, pf: finalPowerFactor, sf: finalSurgeFactor }
}

const categories: Record<number, string> = {
    1: "Refrigerator",
    2: "Electronics",
    3: "Lights",
    4: "Other",
    5: "Kitchen Appliance",
    6: "Water Pump"
}

const subcategories: Record<number, string> = {
    1: "80 litre fridge",
    2: "40 litre fridge",
    3: "TV",
    4: "Laptop",
    5: "Mobile",
    6: "LED",
    7: "Halogen",
    8: "Miscellaneous",
    9: "Microwave",
    10: "Blender",
    11: "Toaster",
    12: "Coffee Machine",
    13: "Water Pump",
    14: "Refrigerator - Other",
    15: "Electronics - Other",
    16: "Lights - Other",
    17: "Kitchen Appliance - Other",
    18: "Water Pump - Other"
}

function mapCategoryAndSubcategory(categoryID: string, subCategoryID: string) {
    const category = categories[parseInt(categoryID)]
    const subcategory = subcategories[parseInt(subCategoryID)]
    return { category, subcategory }
}