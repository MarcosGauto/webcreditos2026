// ======================
// src/app/api/nosis/_lib/util.js
// ======================
export const asNumber = (v) => typeof v === "number" ? v : Number(v ?? 0) || 0;

export function fmtDate(d) {
    return d.toLocaleDateString("es-AR");
}

// Hash determinístico simple para generar datos a partir del CUIT
export function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
}

export function monthsBack(n, base = new Date()) {
    const out = [];
    const d = new Date(base);
    d.setDate(1);
    for (let i = 0; i < n; i++) {
        const y = d.getFullYear();
        const m = `${d.getMonth() + 1}`.padStart(2, "0");
        out.unshift(`${y}-${m}`);
        d.setMonth(d.getMonth() - 1);
    }
    return out;
}
