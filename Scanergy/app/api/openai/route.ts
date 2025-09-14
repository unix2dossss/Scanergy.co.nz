import OpenAI from "openai";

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
- Preserve units exactly as written (e.g., "A", "V", "W", "Hz") in the value string.
- Trim whitespace. Do not add extra words or units that aren't there.
- Return ONLY the JSON object described by the schema. No extra text.

FIELDS TO EXTRACT (exactly these keys):
- brand: string | null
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
