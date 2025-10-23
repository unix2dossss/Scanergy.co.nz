import { openAIExtraction } from '../app/api/openai/openAILogic'
import fs from "fs"

// EXAMPLE TEST

// describe('accuracy test 1', () => {
//     it('tests an image to check its extraction accuracy', async () => {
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