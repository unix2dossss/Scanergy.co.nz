import { getAppliances } from '../app/api/appliances/repo'
import{ insertAppliance } from '../app/api/db/repo'
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

describe('getAppliances integration test', () => {
  it('fetches appliances for a given user from Supabase', async () => {

    const testUserId = '0446f9c8-10f8-4700-b22e-a356adc8e036'

    const appliances = await getAppliances(testUserId)

    expect(Array.isArray(appliances)).toBe(true)

    if (appliances.length > 0) {
      const appliance = appliances[0]
      expect(appliance).toHaveProperty('applianceID')
      expect(appliance).toHaveProperty('model')
      expect(appliance).toHaveProperty('categoryID')
      expect(appliance).toHaveProperty('ApplianceVoltage')
      
      if (appliance.ApplianceVoltage && appliance.ApplianceVoltage.length > 0) {
        const voltage = appliance.ApplianceVoltage[0].Voltage
        expect(voltage).toHaveProperty('isAC')
        expect(voltage).toHaveProperty('voltage')
      }
    }
  })
})

// describe('upload image to supabase', () => {
//   it('inserts an image to supabase', async () => {

//   })
// })

describe('insertAppliances integration test', () => {
  it('inserts and fetches appliance', async () => {
    const model = 'test model'
    const brand = 'test brand'
    const category_id = 2
    const subcategory_id = 6
    const supabaseImagePath = 'images/test-image.jpg'
    const isAc = [true, false, false]
    const watthours = 8
    const volts = [12, 120, 240]
    const watts = [100, 200, 300]
    const amps = [0.5, 0.5, 0.5]
    const userId = '7b7ac315-00f8-41a0-bb78-aae7903b8e2e'
    const surgefactor = ["1", "1", "1"]
    const powerfactor = ["1", "1", "1"]

    const result = await insertAppliance(
      model,
      brand,
      category_id,
      subcategory_id,
      supabaseImagePath,
      isAc,
      watthours,
      volts,
      watts,
      amps,
      userId,
      surgefactor,
      powerfactor
    )

    expect(result).toBeTruthy()
    expect(result.appliance.model).toBe(model)
    expect(Array.isArray(result.voltageIDs)).toBe(true)
    expect(result.voltageIDs.length).toBe(volts.length)
  })
})