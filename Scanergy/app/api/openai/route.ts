// import OpenAI from "openai";
import { openAIExtraction } from './openAILogic'
// open ai api route
// import { NextResponse } from 'next/server';
// import { createClient } from '@/lib/supabase/client';

export const runtime = "nodejs";

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_KEY || process.env.OPENAI_API_KEY,
// });

// interface OpenAIResponse {
//   output_text?: string;
//   output?: Array<{
//     content?: Array<{
//       text?: string;
//     }>;
//   }>;
// }

// const prompt = `
// You are extracting appliance label fields from an image.

// BEFORE READING THE TEXT:
// 1. Detect the correct text orientation — the image may be rotated sideways or upside-down.
// 2. Mentally rotate or deskew the image so all text is upright and readable.
// 3. Then read and extract the visible text fields.

// STRICT RULES:
// - Read only what's visibly present in the image. Do NOT infer or guess.
// - If a field is not clearly visible or legible, return null for that field.
// - If multiple candidates exist, pick the clearest one. If uncertain, use null.
// - If the image is clear and readable, extract the fields exactly as visible.
// - If the image is blurry, low quality, overexposed, contains multiple overlapping labels, or text is too small/unreadable, DO NOT attempt to infer or guess the data.
// - If you cannot confidently read the required information, or there are multiple labels making it unclear which is the correct one, RETURN EXACTLY this string: "RETAKE IMAGE"
// - Preserve units exactly as written (e.g., "A", "V", "W", "Hz") in the value string.
// - Trim whitespace. Do not add extra words or units that aren't there.
// - Each recognized numeric-unit pair (e.g., "12V", "1.0W", "2.5A", "50Hz") must be placed in its corresponding field if that unit matches **(V → volts, W → watts, A → amps, Hz → frequency)**.
// - **Treat “A” or “Amp” or “Amps” exactly the same. They all correspond to the amps field. Do NOT put them under other_markings.**
// - If multiple wattage values are visible (e.g., for wash, spin, or motor power), extract the highest numeric value among them. Do not just take the last one in order.
// - If multiple values for amps appear, use the highest numeric value.
// - Based on the information given, estimate a surge and power factor for the appliance. Set power_factor and surge_factor to null if you do not know.

// BRAND FIELD RULES:
// - The brand is the manufacturer or company name visibly printed on the product, packaging, price tag, or display label (e.g., “Samsung”, “LG”, “Sphere”).
// - Accept brand names even if they appear on a retail tag, price card, or store display label, as long as they clearly describe the appliance being shown.
// - Do not confuse the store name or retailer (e.g., “Harvey Norman”, “Noel Leeming”) with the brand.
// - Do not use model codes, serial numbers, or certification marks as brand names.
// - Ignore generic text such as “Made in”, “CE”, “UL”, “ISO”, “EAC”, or safety marks.
// - If multiple possible brands are visible, choose the most prominent or clearly associated with the appliance.
// - If no clear brand name is visible anywhere in the image, return null.
// - Preserve capitalization as it appears.
// - If two or more consecutive words appear visually grouped (same line, same logo area, or similar font/spacing) and at least one is capitalized, treat them as one brand phrase, unless the trailing word is a known generic category (like “LED,” “Microwave,” “Fridge,” “Light,” etc.).

// Where to look (priority order):
// Word(s) immediately preceding a model pattern like F2536, AB-123, or any letters+digits cluster → treat those preceding word(s) as the likely brand.
// Large/centered typography near the primary product photo.
// Logo text (stylized word mark) even if not in a sentence.
// Retail price cards or shelf labels only if they clearly describe the same item.

// Positive cues:
// Capitalized single token or short phrase (1-2 words) e.g., “EcoSpot”, “Samsung”.
// Appears verbatim on the packaging, card, or faceplate.
// Sits next to or above a model code.

// Negative cues (never return as brand):
// Retailers (Harvey Norman, Noel Leeming, Bunnings, Mitre 10).
// Generic category words (Lighting, LED, Warm White, Batch, Lumens, Nickel, Finish).

// Identify each AC or DC section separately.
// - Mentions of “AC”, “VAC”, or “~” → isac = true.
// - Mentions of “DC”, “VDC” → isac = false.

// Voltage extraction:
// - DC: include all voltages (even if range or slash).
// e.g. 12/24 V DC → ["12","24"].
// - AC: include only the highest from range or list.
// e.g. 100-240 V AC → ["240"].
// - Single voltage: include it normally as a single-item array.

// Amp extraction (important):
// - Search the entire label for amp values related to each voltage.
// - DC → take each corresponding amp (9.6 A at 12V, 4.2 A at 24V).
// - AC → take the amp value at the highest AC voltage (0.47 A at 240V).
// - If unclear or missing → null.

// Alignment:
// - volts, amps, isac, power_factor and surge_factor list MUST have the same length and same order.

// - If there is a value for watts, amps or voltage but appears inside parentheses, still extract the numeric value and unit (e.g., "(2.50A)" → "2.50A", "(12V)"  → "12V" or "(30W)" → "30W").
// - Return ONLY the JSON object described by the schema. No extra text.
// - We also need the category of appliance (fridge, microwave, etc.). Select 4 if you do not know. May need to use the internet for this.
// - The category field MUST be a string representation of a number, here are the mappings: refrigerator: 1, electronics: 2, lights: 3, other: 4, kitchen appliances: 5, water pump: 6.
// - If needed use the internet to help identify categories, and subcategories by using a combination of the product name, brand, and model number.
// - Choose a category only if there is clear, verbatim evidence from the text/logos on the product/box/label/tag. If not clearly matched, return category: "4", subcategory: "Miscellaneous".
// - The subcategory mappings are as follows (if you do not know, return null):
//   - For category 1 (refrigerator): "80 litre fridge", "40 litre fridge, Refrigerator - Other"
//   - For category 2 (electronics): "TV", "Laptop", "Mobile, Electronics - Other"
//   - For category 3 (lights): "LED", "Halogen, Lights - Other"
//   - For category 5 (kitchen appliances): "Microwave", "Blender", "Toaster", "Coffee Machine, Kitchen Appliances - Other"
//   - For category 6 (water pump): "Water Pump, Water Pump - Other"
//   - For category 4 (other): "Miscellaneous"

// FIELDS TO EXTRACT (exactly these keys):
// - brand: string | null
// - category: string
// - subcategory: string | null
// - model_number: string | null
// - amps: string[] | null
// - volts: string[] | null
// - watts: string[] | null
// - frequency: string | null
// - isac: boolean[] | null
// - power_factor: string[] | null
// - surge_factor: string[] | null

// SURGE & POWER FACTOR CALCULATION (apply per index i; align with volts[i], amps[i], isac[i]):

// General:
// - Always return number string arrays power_factor[] and surge_factor[] with the same length/order as volts[] and amps[].
// - Round to 2 decimal places. Clamp power_factor to [0.30, 1.00]. Minimum surge_factor is 1.00.
// - If a calculation requires a value that is not visible on the label, do NOT invent it. In that case, use the category-based defaults below.

// Detect explicit values on the label (highest priority):
// - If the label explicitly gives power factor as “PF”, “cos φ”, or “Power Factor” → use that exact numeric value.
// - If the label shows both “Starting/Surge/Peak Watts (or Amps)” and “Running Watts (or Amps)”, then:
//   - If watts given: surge_factor_i = StartingWatts / RunningWatts.
//   - If amps given: surge_factor_i = StartingAmps / RunningAmps.
// - If the label shows “LRA” (Locked Rotor Amps) and a normal running current, use surge_factor_i = LRA / running_amps.

// Computed from visible W, V, A (second priority):
// - For AC entries (isac[i] = true), if watts[i], volts[i], and amps[i] are all visible:
//   power_factor_i = watts[i] / (volts[i] * amps[i])  → round & clamp.
// - For DC entries (isac[i] = false):
//   - If PF is explicitly printed, use it.
//   - Otherwise set power_factor_i = 1.00.
// - If surge_factor_i was not obtained above but both “Starting/Max” and “Running” values are visible in either watts or amps, compute the ratio as surge_factor_i.

// Category-based estimation (fallback; use ONLY when the above are not possible):
// - If power_factor_i is still unknown:
//   Choose a default PF based on (category, subcategory):
//   • category "1" (refrigerator):
//     - "80 litre fridge": PF 0.85
//     - "40 litre fridge": PF 0.85
//     - "Refrigerator - Other": PF 0.85
//   • category "2" (electronics):
//     - "TV": PF 0.90
//     - "Laptop": PF 0.90
//     - "Mobile": PF 0.90
//     - "Electronics - Other": PF 0.90
//   • category "3" (lights):
//     - "LED": PF 0.90
//     - "Halogen": PF 1.00
//     - "Lights - Other": PF 0.95
//   • category "5" (kitchen appliances):
//     - "Microwave": PF 0.95
//     - "Blender": PF 1.00
//     - "Toaster": PF 1.00
//     - "Coffee Machine": PF 0.95
//     - "Kitchen Appliances - Other": PF 0.95
//   • category "6" (water pump):
//     - "Water Pump": PF 0.85
//     - "Water Pump - Other": PF 0.85
//   • category "4" (other):
//     - "Miscellaneous": PF 0.90

// - If surge_factor_i is still unknown:
//   Choose a default surge factor based on (category, subcategory):
//   • category "1" (refrigerator):
//     - All: surge 6.00
//   • category "2" (electronics):
//     - "TV": surge 1.20
//     - "Laptop": surge 1.30
//     - "Mobile": surge 1.10
//     - "Electronics - Other": surge 1.30
//   • category "3" (lights):
//     - "LED": surge 1.20
//     - "Halogen": surge 1.00
//     - "Lights - Other": surge 1.10
//   • category "5" (kitchen appliances):
//     - "Microwave": surge 2.00
//     - "Blender": surge 2.50
//     - "Toaster": surge 1.00
//     - "Coffee Machine": surge 2.00
//     - "Kitchen Appliances - Other": surge 1.50
//   • category "6" (water pump):
//     - "Water Pump": surge 4.00
//     - "Water Pump - Other": surge 4.00
//   • category "4" (other):
//     - "Miscellaneous": surge 1.50

// Replication across entries:
// - If an AC section yields a single PF or surge value but multiple entries exist for that same AC section, repeat the same PF and surge value for each corresponding index in that section so arrays remain aligned.

// Quality guardrails:
// - If a computed AC power_factor_i > 1.00 after rounding/clamping, set to 1.00.
// - If computed power_factor_i < 0.30, set to 0.30 (treat as poor PF).
// - If any default is used, still obey rounding to 2 decimals.

// Examples (do not output in results):
// - If isac[i]=true, V=240, A=0.5, W=90 → PF= 90/(240*0.5)=0.75 → 0.75; surge default depends on category.
// - If isac[i]=false (DC) and no PF on label → PF=1.00 by rule.
// - If fridge shows “Starting 1200W, Running 200W” → surge=1200/200=6.00 even if category default exists (explicit beats defaults).

// Final requirement:
// - Under no circumstances return null for power_factor or surge_factor. Always produce arrays with concrete numeric values using the precedence: explicit on-label > computed from visible W,V,A > category/subcategory default.
// `;

export async function POST(req: Request): Promise<Response> {
  try {
    const { base64 } = await req.json();

    if (!base64 || typeof base64 !== "string") {
      return new Response(
        JSON.stringify({ error: "Missing or invalid base64 image" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // const resp = await openai.responses.create({
    //   model: "gpt-4o",
    //   input: [
    //     {
    //       role: "user",
    //       content: [
    //         { type: "input_text", text: prompt },
    //         {
    //           type: "input_image",
    //           image_url: base64,
    //           detail: "high",
    //         },
    //       ],
    //     },
    //   ],
    // });

    // const typedResp = resp as OpenAIResponse;

    const typedResp = await openAIExtraction(base64)

    const outputText =
      typedResp.output_text ??
      typedResp.output?.[0]?.content?.[0]?.text ??
      null;

    return Response.json(
      outputText ? { output_text: outputText } : typedResp,
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    console.error("[/api/openai] error:", err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
