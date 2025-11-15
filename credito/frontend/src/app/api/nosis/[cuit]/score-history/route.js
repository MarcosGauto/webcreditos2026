import { NextResponse } from "next/server";
import { genScoreHistory } from "../../_lib/db";
import { withRateLimit } from "../../_lib/rateLimit";

export async function GET(req, { params }) {
    const limited = withRateLimit(req);
    if (limited) return limited;

    const { searchParams } = new URL(req.url);
    const months = Math.min(60, Number(searchParams.get('months') || 24));
    const cuit = decodeURIComponent(params.cuit);

    const data = genScoreHistory(cuit, months);

    return NextResponse.json({ cuit, months, data });
}
