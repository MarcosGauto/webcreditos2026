import { NextResponse } from "next/server";
import { genChequesMes } from "../../_lib/db";
import { withRateLimit } from "../../_lib/rateLimit";

export async function GET(req, { params }) {
    const limited = withRateLimit(req);
    if (limited) return limited;

    const cuit = decodeURIComponent(params.cuit);
    const { searchParams } = new URL(req.url);
    const months = Math.min(60, Number(searchParams.get('months') || 24));

    const serie = genChequesMes(cuit, months);
    const ult6 = serie.slice(-6);

    const resumen = {
        ult6mCantidad: ult6.reduce((a, b) => a + b.cantidad, 0),
        ult6mMonto: ult6.reduce((a, b) => a + b.monto, 0),
        actualizadoAl: new Date().toLocaleDateString('es-AR')
    };

    return NextResponse.json({ cuit, months, resumen, serie });
}
