/* eslint-disable @typescript-eslint/no-explicit-any */

import { getAppliances } from "./repo"
import { getImages } from "./repo"

export async function getAppliancesMapped(user_id: string) {
    const data = await getAppliances(user_id)

    return (data || []).map((a: any) => {
        console.log(a.applianceImage.toString())
        return {
            id: a.applianceID.toString(),
            user_id: user_id,
            brand: a.brand,
            model_number: a.model || "",
            category: a.categoryID || "",
            subcategory: a.subCategoryID || "",
            power_type: a.ApplianceVoltage?.[0]?.Voltage.isAC ? "AC" : "DC",
            volts: a.ApplianceVoltage?.[0]?.Voltage.voltage?.toString() || "",
            watts: a.ApplianceVoltage?.[0].watts?.toString() || "",
            amps: a.ApplianceVoltage?.[0].amps?.toString() || "",
            always_on: false,
            image_url: getImages(a.applianceImage.toString(), user_id),
            created_at: new Date().toISOString()
        }
    })
}