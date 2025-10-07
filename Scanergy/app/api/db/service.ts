/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const, @typescript-eslint/no-unused-vars */
import { insertAppliance } from './repo'
import { insertVoltage } from './repo'
import { insertApplianceVoltage } from './repo'

export async function extractionToDatabase(extraction: any) {
            const subCategoriesMap: Record<string, number> = {
            "80 litre fridge": 1,
            "40 litre fridge": 2,
            "Refrigerator - Other": 14,
            "TV": 3,
            "Laptop": 4,
            "Mobile": 5,
            "Electronics - Other": 15,
            "LED": 6,
            "Halogen": 7,
            "Lights - Other": 16,
            "Miscellaneous": 8,
            "Microwave": 9,
            "Blender": 10,
            "Toaster": 11,
            "Coffee Machine": 12,
            "Kitchen Appliances - Other": 17,
            "Water Pump": 13,
            "Water Pump - Other": 18
        }

        const defaultSubCategory: Record<number, number> = {
            1: 8,
            2: 14,
            3: 15,
            4: 16,
            5: 17,
            6: 18
        }

        let category = parseInt(extraction.category)
        let subCategory = subCategoriesMap[extraction.subcategory]

        if (subCategory === undefined) {
            subCategory = defaultSubCategory[category] || 8
        }

        const appliance = await insertAppliance(extraction.model_number, category, subCategory, extraction.brand)

        let volts;
        if (extraction.volts != null) {
            volts = parseInt(extraction.volts)
        } else {
            volts = null;
        }

        const voltage = await insertVoltage(false, volts)

        let watts, amps;
        if (extraction.watts != null) {
            watts = parseInt(extraction.watts)
        } else {
            watts = null
        }

        if (extraction.amps != null) {
            amps = parseInt(extraction.amps)
        } else {
            amps = null
        }

        insertApplianceVoltage(appliance.applianceID, voltage.voltageID, watts, amps)

        return { appliance, voltage }
}