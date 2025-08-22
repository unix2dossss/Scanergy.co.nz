import fs from "fs";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({apiKey: process.env.OPENAI_KEY,});

const imagePath = "./images/20250101_150131.jpg";

const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

async function run() {
    const resp = await openai.responses.create({
        model: "gpt-4o",
        input: [
            {
                role: "user",
                content: [
                    { type: "input_text", text: "Extract the amps from this image" },
                    {
                        type: "input_image",
                        image_url: `data:image/jpeg;base64,${base64Img}`,
                        detail: "low",
                    },
                ],
            },
        ],
    });

console.log(resp.output[0].content[0].text);
}

run();