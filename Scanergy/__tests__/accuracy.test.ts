import { openAIExtraction } from '../app/api/openai/openAILogic'
import fs from "fs"


describe('accuracy test 1', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/1.jpg";
        
        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)
        
        const outputText = resp.output_text ??
        resp.output?.[0]?.content?.[0]?.text ??
        null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["2"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 2', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/2.jpg";
        
        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)
        
        const outputText = resp.output_text ??
        resp.output?.[0]?.content?.[0]?.text ??
        null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("RSE".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("RSE22S VA".toLowerCase())
            expect(["12", "12V"]).toContain(parsed.volts[0]);
            expect(parsed.watts).toEqual(["30"])
            expect(["4", "4A"]).toContain(parsed.amps[0]);
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 6png', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/6.png";
        
        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)
        
        const outputText = resp.output_text ??
        resp.output?.[0]?.content?.[0]?.text ??
        null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("DOMETIC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("CFX375DZ".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24", "240"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["9.6", "4.2", "0.47"])
            expect(parsed.isac).toEqual([false, false, false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 5', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/5.jpg";
        
        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)
        
        const outputText = resp.output_text ??
        resp.output?.[0]?.content?.[0]?.text ??
        null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("MAJESTIC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("GTV2400DA".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toEqual(["48"])
            expect(parsed.amps).toEqual(["4"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 6', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/6.jpg";
        
        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)
        
        const outputText = resp.output_text ??
        resp.output?.[0]?.content?.[0]?.text ??
        null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("MS-OS420".toLowerCase())
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toEqual(["100"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 17', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/17.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("EcoSpot".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("F2536".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toEqual(["1.5"])
            //expect(parsed.amps).toEqual(["0.13"])
            //expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 19', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/19.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("COMPANION".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("COMP40134".toLowerCase())
            expect(parsed.volts).toEqual(["5"])
            expect(["4.5", "4.5A"]).toContain(parsed.watts[0]);
            expect(parsed.amps).toEqual(["1"])
            //expect(parsed.isac).toBeNull()
            //expect(parsed.power_factor).toEqual(["1.00"])
            //expect(parsed.surge_factor).toEqual(["3.08"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 20', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/20.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("J285LED".toLowerCase())
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toBeNull()
            //expect(parsed.isac).toBeNull()
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 21', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/21.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("EcoSpot".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("F2536".toLowerCase())
            expect(parsed.volts).toBeNull()
            expect(["1.5", "1.5W"]).toContain(parsed.watts[0]);
            expect(parsed.amps).toBeNull()
            //expect(parsed.isac).toBeNull()
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 22', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/22.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("GH-1662".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24"])
            expect(parsed.watts).toEqual(["60", "60"])
            expect(parsed.amps).toEqual(["1.9", "3.8"])
            //expect(parsed.isac).toEqual([false])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 24', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/24.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("SHURFLO".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("4009-101-C87".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            //expect(parsed.watts).toEqual(["100"])
            expect(parsed.amps).toEqual(["5.2"])
            //expect(parsed.isac).toEqual([false])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 26', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/26.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("THETFORD".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("SOH70935".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            //expect(parsed.watts).toBeNull()
            //expect(parsed.amps).toEqual(["9.6", "4.2", "0.47"])
            //expect(parsed.isac).toEqual([false])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 27', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/27.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("FLOW".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("10-13405-04".toLowerCase())
            expect(parsed.volts).toEqual(["24"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["3.2"])
            //expect(parsed.isac).toBeNull()
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 29', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/29.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("CAMEC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("041834".toLowerCase())
            expect(parsed.volts).toEqual(["240"])
            expect(parsed.watts).toEqual(["850"])
            //expect(parsed.amps).toEqual(["9.6", "4.2", "0.47"])
            //expect(parsed.isac).toEqual([false, false, true])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 30', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/30.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("JABSCO".toLowerCase())
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12"])
            //expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["6"])
            //expect(parsed.isac).toEqual([false])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 31', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/31.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("BURNSCO".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("CS-01".toLowerCase())
            //expect(parsed.volts).toEqual(["12", "24", "240"])
            //expect(parsed.watts).toBeNull()
            //expect(parsed.amps).toEqual(["9.6", "4.2", "0.47"])
            //expect(parsed.isac).toEqual([false, false, true])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 32', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/32.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("eufy".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("T2520".toLowerCase())
            expect(parsed.volts).toEqual(["5"])
            //expect(parsed.watts).toBeNull()
            expect(["2", "2A"]).toContain(parsed.amps[0]);
            //expect(parsed.isac).toEqual([false])
            //expect(parsed.power_factor).toEqual(["1.00", "1.00"])
            //expect(parsed.surge_factor).toEqual(["1.50", "1.50"])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 33', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/33.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("JCF300".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toEqual(["300"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 34', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/34.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("BURNSCO".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("CS-01".toLowerCase())
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toBe(["1500"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 35jpg', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/35.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("sphere".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("STL-33C".toLowerCase())
            expect(parsed.volts).toBe(["240"])
            expect(parsed.watts).toBe(["230"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([true])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 35png', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/35.png";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/png;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toBe(["888000"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 36', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/36.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("SEA".toLowerCase())
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 37', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/37.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("JSZ5.5HD-B32".toLowerCase())
            expect(parsed.volts).toEqual(["3"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 38', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/38.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["0.8"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 39', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/39.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("DOMETIC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("CRX1080".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24", "240"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["5.6", "2.9", "0.56"])
            expect(parsed.isac).toEqual([false, false, true])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 40', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/40.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("THETFORD".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("SCK41192".toLowerCase())
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 41', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/41.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("eufy".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("T2990".toLowerCase())
            expect(parsed.volts).toEqual(["19"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["0.68"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 42', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/42.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("ICECO".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("BC49".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24"])
            expect(parsed.watts).toEqual(["60"])
            expect(parsed.amps).toEqual(["6.0", "3.0"])
            expect(parsed.isac).toEqual([false, false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 43', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/43.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("SEAFLO".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("SFDP1-050-070-56B".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toBeNull()
            expect(["6.5", "6.5A"]).toContain(parsed.amps[0]);
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 44', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/44.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12", "24"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([false, false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 45', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/45.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["0.26"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 46', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/46.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12", "24"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["0.7"])
            expect(parsed.isac).toEqual([false, false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 47', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/47.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number).toBeNull()
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["0.9"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 48', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/48.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("MS-0S420".toLowerCase())
            expect(parsed.volts).toBeNull()
            expect(parsed.watts).toEqual(["100"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 49', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/49.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("MAJESTIC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("GTV2700DA".toLowerCase())
            expect(["12", "12V"]).toContain(parsed.volts[0]);
            expect(["4", "4A"]).toContain(parsed.amps[0]);
            expect(["48W", "48"]).toContain(parsed.watts[0]);
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 50', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/50.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("DOMETIC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("CFX375DZ".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24", "240"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toEqual(["9.6", "4.2", "0.47"])
            expect(parsed.isac).toEqual([false, false, true])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})


describe('accuracy test 9', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/9.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("TEAC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("LED2422DT".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(["32", "32W"]).toContain(parsed.watts[0]);
            expect(parsed.amps).toEqual(["4"])
            expect(parsed.isac).toEqual(false)
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 10', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/10.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("F2900".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toEqual(["1.0"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 11', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/11.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("sphere".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("STL-33C".toLowerCase())
            expect(parsed.volts).toEqual(["240"])
            expect(parsed.watts).toEqual(["235"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([true])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 12', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/12.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand).toBeNull()
            expect(parsed.model_number.toLowerCase()).toBe("DSZF15-LJ/10CB".toLowerCase())
            expect(parsed.volts).toEqual(["240"])
            expect(parsed.watts).toEqual(["1500"])
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toEqual([true])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 13', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/13.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("Avtex".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("W215TS".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24"])
            expect(parsed.watts).toEqual(["30"])
            expect(parsed.amps).toEqual(["2.5"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 14', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/14.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("aiwa".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("AWC320WZ".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toEqual(["54"])
            expect(parsed.amps).toEqual(["4.5"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 15', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/15.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("DOMETIC".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("NRX-80C".toLowerCase())
            expect(parsed.volts).toEqual(["12", "24", "240"])
            expect(parsed.watts).toBeNull()
            expect(parsed.amps).toBeNull()
            expect(parsed.isac).toBeNull()
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})

describe('accuracy test 16', () => {
    it('tests an image to check its extraction accuracy', async () => {
        const imagePath = "./testImages/16.jpg";

        const base64Img = fs.readFileSync(imagePath, { encoding: "base64" });

        const resp = await openAIExtraction(`data:image/jpg;base64,${base64Img}`)

        const outputText = resp.output_text ??
            resp.output?.[0]?.content?.[0]?.text ??
            null
        console.log(outputText)

        if (outputText) {
            const jsonString = outputText.replace(/^```json\s*|\s*```$/g, '').trim();
            const parsed = JSON.parse(jsonString);
            expect(parsed.brand?.toLowerCase()).toBe("MI LIGHTING".toLowerCase())
            expect(parsed.model_number.toLowerCase()).toBe("F2900".toLowerCase())
            expect(parsed.volts).toEqual(["12"])
            expect(parsed.watts).toEqual(["1.0"])
            expect(parsed.amps).toEqual(["2.1"])
            expect(parsed.isac).toEqual([false])
        } else {
            console.log("No output".toLowerCase());
        }

    }, 60000)
})