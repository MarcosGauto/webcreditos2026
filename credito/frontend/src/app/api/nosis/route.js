import { NextResponse } from "next/server";
import { DB, upsertSynthetic } from "./_lib/db";
import { withRateLimit } from "./_lib/rateLimit";

export async function GET(req) {
    const limited = withRateLimit(req);
    if (limited) return limited;

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').toLowerCase();
    const page = Number(searchParams.get('page') || 1);
    const pageSize = Math.min(50, Number(searchParams.get('pageSize') || 10));

    // Agregamos algunos CUITs sintéticos para que la paginación tenga sentido
    const extra = ['30-00000000-0', '30-11111111-1', '30-22222222-2', '30-33333333-3', '30-44444444-4'];
    extra.forEach(upsertSynthetic);

    const items = Object.values(DB)
        .filter(e => !q || e.cuit.includes(q) || e.razonSocial.toLowerCase().includes(q))
        .map(e => ({ cuit: e.cuit, razonSocial: e.razonSocial, score: e.score, tipoSociedad: e.tipoSociedad }));

    const total = items.length;
    const start = (page - 1) * pageSize;
    const pageItems = items.slice(start, start + pageSize);

    const res = { items: pageItems, page, pageSize, total };
    return NextResponse.json(res);
}

export async function POST(req) {
    const limited = withRateLimit(req);
    if (limited) return limited;

    const body = await req.json().catch(() => ({}));
    const { cuit, razonSocial } = body || {};
    if (!cuit && !razonSocial) {
        return NextResponse.json(
            { error: 'bad_request', message: 'Enviá cuit o razonSocial para buscar.' },
            { status: 400 }
        );
    }

    // Busca exacto por CUIT o contiene por razón social
    const found = Object.values(DB).filter(e =>
        (cuit && e.cuit === cuit) || (razonSocial && e.razonSocial.toLowerCase().includes(String(razonSocial).toLowerCase()))
    );

    return NextResponse.json({
        items: found.map(e => ({ cuit: e.cuit, razonSocial: e.razonSocial, score: e.score, tipoSociedad: e.tipoSociedad }))
    });
}
