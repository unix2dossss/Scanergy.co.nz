import OpenAI from "openai";
// open ai api route
// import { NextResponse } from 'next/server';
// import { createClient } from '@/lib/supabase/client';

export const runtime = "nodejs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_KEY || process.env.OPENAI_API_KEY,
});

interface OpenAIResponse {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
    }>;
  }>;
}

const prompt = `
You are extracting appliance label fields from an image.

STRICT RULES:
- Read only what's visibly present in the image. Do NOT infer or guess.
- If a field is not clearly visible or legible, return null for that field.
- If multiple candidates exist, pick the clearest one. If uncertain, use null.
- If the image is clear and readable, extract the fields exactly as visible.
- If the image is blurry, low quality, overexposed, contains multiple overlapping labels, or text is too small/unreadable, DO NOT attempt to infer or guess the data.
- If you cannot confidently read the required information, or there are multiple labels making it unclear which is the correct one, RETURN EXACTLY this string: "RETAKE IMAGE"
- Preserve units exactly as written (e.g., "A", "V", "W", "Hz") in the value string.
- Trim whitespace. Do not add extra words or units that aren't there.
- Each recognized numeric-unit pair (e.g., "12V", "1.0W", "2.5A", "50Hz") must be placed in its corresponding field if that unit matches **(V → volts, W → watts, A → amps, Hz → frequency)**.
- **Treat “A” or “Amp” or “Amps” exactly the same. They all correspond to the amps field. Do NOT put them under other_markings.**
- If multiple wattage values are visible (e.g., for wash, spin, or motor power), extract the highest numeric value among them. Do not just take the last one in order.
- If multiple values for amps appear, use the highest numeric value.
- If multiple values or a range for voltage appear, take the highest numeric value.
- If there is a value for watts, amps or voltage but appears inside parentheses, still extract the numeric value and unit (e.g., "(2.50A)" → "2.50A", "(12V)"  → "12V" or "(30W)" → "30W").
- Return ONLY the JSON object described by the schema. No extra text.
- We also need the category of appliance (fridge, microwave, etc.). Select 4 if you do not know. May need to use the internet for this.
- the category field MUST be a string representation of a number, here are the mappings: refrigerator: 1, electronics: 2, lights: 3, other: 4, kitchen appliances: 5, water pump: 6.
- The subcategory mappings are as follows (if you do not know, return null):
  - For category 1 (refrigerator): "80 litre fridge", "40 litre fridge"
  - For category 2 (electronics): "TV", "Laptop", "Mobile"
  - For category 3 (lights): "LED", "Halogen"
  - For category 5 (kitchen appliances): "Microwave", "Blender", "Toaster", "Coffee Machine"
  - For category 6 (water pump): "Water Pump"
  - For category 4 (other): "Miscellaneous"

BRAND FIELD RULES:
- The brand is the manufacturer or company name visibly printed on the product, packaging, price tag, or display label (e.g., “Samsung”, “LG”, “Sphere”).
- Accept brand names even if they appear on a retail tag, price card, or store display label, as long as they clearly describe the appliance being shown.
- Do not confuse the store name or retailer (e.g., “Harvey Norman”, “Noel Leeming”) with the brand.
- Do not use model codes, serial numbers, or certification marks as brand names.
- Ignore generic text such as “Made in”, “CE”, “UL”, “ISO”, “EAC”, or safety marks.
- If multiple possible brands are visible, choose the most prominent or clearly associated with the appliance.
- If no clear brand name is visible anywhere in the image, return null.
- Preserve capitalization as it appears.

FIELDS TO EXTRACT (exactly these keys):
- brand: string | null
- category: string
- subcategory: string | null
- model_number: string | null
- amps: string | null
- volts: string | null
- watts: string | null
- frequency: string | null
- other_markings: string[]
`;

export async function POST(req: Request): Promise<Response> {
  try {
    const { base64 } = await req.json();

    if (!base64 || typeof base64 !== "string") {
      return new Response(
        JSON.stringify({ error: "Missing or invalid base64 image" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const resp = await openai.responses.create({
      model: "gpt-4o",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: prompt },
            {
              type: "input_image",
              image_url: base64,
              detail: "high",
            },
          ],
        },
      ],
    });

    const typedResp = resp as OpenAIResponse;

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
