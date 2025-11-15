import { NextResponse } from "next/server"
import pdfParse from "pdf-parse"

export const runtime = "nodejs" // 🔹 necesario para pdf-parse

function cleanNumber(raw) {
  if (!raw) return ""
  let s = String(raw).replace(/[^\d\.,-]/g, "").trim()
  if (!s) return ""

  if (s.includes(".") && s.includes(",")) {
    s = s.replace(/\./g, "").replace(/,/g, ".")
    return s
  }
  if (s.includes(",") && !s.includes(".")) {
    s = s.replace(/,/g, ".")
    return s
  }

  const parts = s.split(".")
  if (parts.length > 1) {
    const last = parts[parts.length - 1]
    if (last.length === 3) {
      s = s.replace(/\./g, "")
      return s
    }
  }
  return s
}

function findNumberAfter(text, keywords = [], windowChars = 80) {
  if (!text) return null
  for (const key of keywords) {
    const re = new RegExp(key + "[\\s\\S]{0," + windowChars + "}?([\\d][\\d\\.,\\s]{0,30}\\d)", "i")
    const m = text.match(re)
    if (m && m[1]) return m[1].replace(/\s+/g, "")
  }
  return null
}

export async function POST(req, { params }) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")

    if (!file) {
      return NextResponse.json({ ok: false, error: "No file uploaded" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // 👉 Usar pdf-parse
    const data = await pdfParse(buffer)
    const text = data.text || ""

    console.log("🔎 Texto extraído (sample):", text.slice(0, 500))

    // Buscar datos
    const razonMatch =
      text.match(/Raz[oó]n\s+Social[:\s–-]*([^\n\r]+)/i) ||
      text.match(/Denominaci[oó]n[:\s–-]*([^\n\r]+)/i)

    const razonSocial = razonMatch?.[1]?.trim() || "Desconocida"

    const debKeywords = ["Débito Fiscal", "Debito Fiscal", "Débito", "Debito"]
    const credKeywords = ["Crédito Fiscal", "Credito Fiscal", "Crédito", "Credito"]

    const foundDeb = findNumberAfter(text, debKeywords, 120)
    const foundCred = findNumberAfter(text, credKeywords, 120)

    const debitoFiscal = cleanNumber(foundDeb)
    const creditoFiscal = cleanNumber(foundCred)

    return NextResponse.json({
      ok: true,
      cuit: params.cuit,
      datos: {
        razonSocial,
        iva: [
          {
            fecha: new Date().toISOString().split("T")[0],
            debitoFiscal,
            creditoFiscal,
          },
        ],
      },
      debug: {
        foundDebRaw: foundDeb,
        foundCredRaw: foundCred,
        foundDebClean: debitoFiscal,
        foundCredClean: creditoFiscal,
        textSample: text.slice(0, 300),
      },
    })
  } catch (err) {
    console.error("❌ Error procesando PDF con pdf-parse:", err)
    return NextResponse.json(
      { ok: false, error: "Error interno", detail: err.message },
      { status: 500 }
    )
  }
}
