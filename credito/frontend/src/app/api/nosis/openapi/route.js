import { NextResponse } from "next/server";

export async function GET() {
    const spec = {
        openapi: "3.1.0",
        info: { title: "API Simulada Nosis", version: "1.0.0" },
        paths: {
            "/api/nosis": {
                get: {
                    summary: "Listar/Buscar", parameters: [
                        { name: "q", in: "query", schema: { type: "string" } },
                        { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
                        { name: "pageSize", in: "query", schema: { type: "integer", minimum: 1, maximum: 50 } },
                    ]
                },
                post: {
                    summary: "Buscar por CUIT o razón social", requestBody: {
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object", properties: { cuit: { type: "string" }, razonSocial: { type: "string" } }
                                }
                            }
                        }
                    }
                }
            },
            "/api/nosis/{cuit}": { get: { summary: "Detalle por CUIT", parameters: [{ name: "cuit", in: "path", required: true, schema: { type: "string" } }] } },
            "/api/nosis/{cuit}/score-history": { get: { summary: "Evolución de score (serie mensual)", parameters: [{ name: "cuit", in: "path", required: true, schema: { type: "string" } }, { name: "months", in: "query", schema: { type: "integer", default: 24, maximum: 60 } }] } },
            "/api/nosis/{cuit}/credit-bureau": { get: { summary: "Antecedentes crediticios mensuales", parameters: [{ name: "cuit", in: "path", required: true, schema: { type: "string" } }, { name: "months", in: "query", schema: { type: "integer", default: 24, maximum: 60 } }] } },
            "/api/nosis/{cuit}/consultas": { get: { summary: "Consultas Nosis por mes", parameters: [{ name: "cuit", in: "path", required: true, schema: { type: "string" } }, { name: "months", in: "query", schema: { type: "integer", default: 24, maximum: 60 } }] } },
            "/api/nosis/{cuit}/cheques": { get: { summary: "Cheques rechazados (resumen + serie)", parameters: [{ name: "cuit", in: "path", required: true, schema: { type: "string" } }, { name: "months", in: "query", schema: { type: "integer", default: 24, maximum: 60 } }] } },
            "/api/nosis/{cuit}/relaciones": { get: { summary: "Árbol de relaciones", parameters: [{ name: "cuit", in: "path", required: true, schema: { type: "string" } }] } },
        }
    };
    return NextResponse.json(spec);
}