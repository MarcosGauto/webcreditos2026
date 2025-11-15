// ==========================
// src/app/api/nosis/_lib/rateLimit.js
// ==========================
const BUCKET = {};

export function withRateLimit(req) {
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0] || "local";
    const now = Date.now();
    const bucket = BUCKET[ip] || { tokens: 60, resetAt: now + 60_000 };
    if (now > bucket.resetAt) { bucket.tokens = 60; bucket.resetAt = now + 60_000; }
    bucket.tokens -= 1;
    BUCKET[ip] = bucket;

    const resHeaders = new Headers();
    resHeaders.set("X-RateLimit-Limit", "60");
    resHeaders.set("X-RateLimit-Remaining", String(Math.max(0, bucket.tokens)));
    resHeaders.set("X-RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));

    if (bucket.tokens < 0) {
        return new Response(JSON.stringify({ error: "rate_limited", message: "Excediste el límite de 60 req/min (simulado)." }), { status: 429, headers: resHeaders });
    }
    return null;
}
