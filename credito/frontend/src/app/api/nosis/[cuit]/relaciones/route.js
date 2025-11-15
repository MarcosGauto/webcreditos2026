import { NextResponse } from "next/server";
import { DB, upsertSynthetic } from "../../_lib/db";
import { withRateLimit } from "../../_lib/rateLimit";

export async function GET(req, { params }) {
    const limited = withRateLimit(req);
    if (limited) return limited;

    const cuit = decodeURIComponent(params.cuit);
    const empresa = DB[cuit] || upsertSynthetic(cuit);

    return NextResponse.json({ cuit, relaciones: empresa.relaciones });
}
