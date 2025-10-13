import { NextResponse } from "next/server"
import { getAppliancesMapped } from "./service"
// import { getApplianceVoltage } from "./repo"
// import { getVoltage } from "./repo"

export async function POST(req: Request) {
    try {
        const parsed = await req.json()
        if (!parsed) throw new Error("No extraction data found")

        const text = (parsed.output_text ?? "").replace(/```json\s*([\s\S]*?)```/i, "$1").trim();
        const user_id = JSON.parse(text)

        const appliances = await getAppliancesMapped(user_id)

        console.log(appliances)

        return NextResponse.json(Array.isArray(appliances) ? appliances : [])

    } catch (err) {
        console.error("API error:", err);
        return NextResponse.json([], { status: 500 })
    }
}