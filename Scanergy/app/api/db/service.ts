/* eslint-disable @typescript-eslint/no-explicit-any, prefer-const, @typescript-eslint/no-unused-vars */
import { insertAppliance } from './repo'

export async function extractionToDatabase(extraction: any, userId: string, supabaseImagePath: string) {
        // Map strings from GPT to subcategory IDs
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
        // map subcategories to their default subcategory
        const defaultSubCategory: Record<number, number> = {
            1: 14,
            2: 15,
            3: 16,
            4: 8,
            5: 17,
            6: 18
        }

        let category = parseInt(extraction.category)
        let subCategory = subCategoriesMap[extraction.subcategory]

        if (subCategory === undefined) {
            subCategory = defaultSubCategory[category] || 8
        }

        let isAc = extraction.isac
        console.log(isAc)

        let volts;
        if (extraction.volts != null) {
            volts = extraction.volts.map((v: string) => parseInt(v)); 
        } else {
            volts = null;
        }

        let watts;
        if (extraction.watts != null) {
            watts = [parseInt(extraction.watts)];
        } else {
            watts = null
        }

        let amps;
        if (extraction.amps != null) {
            amps = extraction.amps.map((a: string) => parseFloat(a));
        } else {
            amps = null
        }

        console.log(extraction.hours_per_day)

        // call repo method
        const appliance = await insertAppliance(extraction.model_number, extraction.brand, category, subCategory, supabaseImagePath, isAc, extraction.hours_per_day, volts, watts, amps, userId, extraction.power_factor, extraction.surge_factor)


        return { appliance }
}