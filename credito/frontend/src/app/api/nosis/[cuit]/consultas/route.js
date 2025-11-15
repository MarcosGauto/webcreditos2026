import { NextResponse } from "next/server";
import { genConsultasMes } from "../../_lib/db";
import { withRateLimit } from "../../_lib/rateLimit";

export async function GET(req, { params }) {
    const limited = withRateLimit(req);
    if (limited) return limited;

    const cuit = decodeURIComponent(params.cuit);
    const { searchParams } = new URL(req.url);
    const months = Math.min(60, Number(searchParams.get('months') || 24));

    const data = genConsultasMes(cuit, months);

    const resumen = {
        ult3Meses: data.slice(-3).reduce((a, b) => a + b.consultas, 0),
        ult12Meses: data.slice(-12).reduce((a, b) => a + b.consultas, 0),
    };

    return NextResponse.json({ cuit, months, data, resumen });
}
