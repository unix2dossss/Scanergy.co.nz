import { getAppliances } from '../app/api/appliances/repo'
import{ insertAppliance } from '../app/api/db/repo'
import { createClient } from "@supabase/supabase-js";
import { openAIExtraction } from '../app/api/openai/openAILogic'
import { LogIn } from '../app/api/login/loginLogic'
import fs from "fs"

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

// describe('open AI integration test', () => {
//     it('tests an image to check it extracts', async () => {
//         const imagePath = "./testImages/20250101_150452.jpeg";
        
//         const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

//         const resp = await openAIExtraction(`data:image/jpeg;base64,${base64Img}`)
        
//         const outputText = resp.output_text ??
//         resp.output?.[0]?.content?.[0]?.text ??
//         null

//         if (outputText) {
//             const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
//             const parsed = JSON.parse(jsonString);
//             expect(parsed.brand).toBe("CAMEC")
//             expect(parsed.model_number).toBe("041834")
//             expect(parsed.volts).toEqual(["240"])
//             expect(parsed.watts).toEqual(["850"])
//         } else {
//             console.log("No output");
//         }

//     }, 30000)
// })

// describe('login test', () => {
//     it('tests the login function with a correct password and username', async () => {
//         const email = 'integrationtest@gmail.com'
//         const password = 'password1'
//         const { data, error } = await LogIn(email, password)

//         expect(error).toBeNull();
//         expect(data).toBeDefined();
//         expect(data?.user?.email).toBe(email);
//         expect(data?.session?.access_token).toBeTruthy();

//     })
// })

// describe('login test wrong username', () => {
//     it('tests the login function with a wrong username', async () => {

//     } )
// })

// describe('login test wrong password', () => {
//     it('tests the login function with a wrong username', async () => {
        
//     } )
// })