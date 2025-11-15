import { NextResponse } from "next/server";
import pdfParse from "pdf-parse";
import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req, { params }) {
    try {
        const { cuit } = params; // 👈 acá tenés el CUIT de la URL
        const formData = await req.formData();
        const file = formData.get("file");

        if (!file) {
            return NextResponse.json({ error: "No se subió archivo" }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const pdfData = await pdfParse(buffer);

        const prompt = `
    Extrae de este texto las declaraciones en formato JSON:
    [
        { "tipo": "IVA", "fecha": "MM/YYYY", "debitoFiscal": "número", "creditoFiscal": "número" },
        { "tipo": "IIBB", "fecha": "MM/YYYY", "impuestoDeterminado": "número", "baseImponible": "número" }
    ]

    Texto:
    ${pdfData.text}
    `;

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0,
        });

        const jsonText = response.choices?.[0]?.message?.content?.trim() || "[]";

        let structured = [];
        try {
            structured = JSON.parse(jsonText);
        } catch (e) {
            console.error("JSON inválido de la IA:", jsonText);
        }

        return NextResponse.json({ cuit, data: structured });
    } catch (error) {
        console.error("Error en API:", error);
        return NextResponse.json({ error: "Error procesando el PDF" }, { status: 500 });
    }
}
