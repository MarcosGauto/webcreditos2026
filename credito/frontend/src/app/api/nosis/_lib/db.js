// --- Función hash determinística a partir de string ---
function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = (h << 5) - h + str.charCodeAt(i);
        h |= 0; // convierte a 32 bits
    }
    return Math.abs(h);
}

// --- Genera lista de meses hacia atrás ---
function monthsBack(n = 24) {
    const res = [];
    const now = new Date();
    for (let i = 0; i < n; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const period = d.toISOString().slice(0, 7); // YYYY-MM
        res.push(period);
    }
    return res.reverse(); // más antiguo → más reciente
}

// --- Ejemplo de empresa base (puedes modificarla) ---
const baseTekno = {
    cuit: "20-33480478-0",
    razonSocial: "Gauto Marcos Adrian",
    tipoSociedad: "SA",
    contratoSocial: { fecha: "01/01/2018", edad: "7 años" },
    domicilios: { fiscal: "Av. Demo 123, CABA" },
    contacto: { email: "info@basetekno.com", telefonos: ["1111-2222"] },
    facturacionEstimada: "Entre $ 50M y $ 120M anual",
    score: 350,
    rating: "B",
    actividades: {
        sector: "Tecnología",
        categoria: "Servicios informáticos",
        principal: { codigo: "620100", descripcion: "Desarrollo de software", inicio: "01/01/2018" },
        secundarias: [],
    },
    afip: [{ descripcion: "IVA", fecha: "01/01/2018" }],
    relaciones: [],
    antecedentes: {
        bancos: 2,
        situacion: 1,
        tarjetas: 1,
        consultasNosis: { ult3Meses: 2, ult12Meses: 5 },
        chequesRechazados: { ult6mCantidad: 0, ult6mMonto: 0, actualizadoAl: "01/08/2025" },
    },
    sociedades: [],
};

// --- "Base de datos" en memoria ---
export const DB = {
    [baseTekno.cuit]: baseTekno,
};

// --- Funciones principales ---
export function genBureauSerie(cuit, months = 24) {
    const seed = hash(cuit);
    const periods = monthsBack(months);
    return periods.map((p, idx) => {
        const r = (seed >> (idx % 16)) & 0xff;
        const endeud = Math.round(((r % 18) + (idx % 3)) * 100) / 10;
        const comp = Math.round(((r % 6) + (idx % 2)) * 10) / 10;
        const situ = (r % 5 === 0) ? 2 : 1;
        return {
            period: p,
            situacion: situ,
            endeudamientoMiles: endeud,
            compromisoMensualMiles: comp,
            entidad: "BBVA SA"
        };
    });
}

export function genScoreHistory(cuit, months = 24) {
    const seed = hash(cuit) % 200;
    const periods = monthsBack(months);
    return periods.map((p, i) => ({
        period: p,
        score: 300 + ((i * 3 + seed) % 70),
    }));
}

export function genConsultasMes(cuit, months = 24) {
    const periods = monthsBack(months);
    return periods.map((p, i) => ({
        period: p,
        consultas: (hash(cuit + p) % 5),
    }));
}

export function genChequesMes(cuit, months = 24) {
    const periods = monthsBack(months);
    return periods.map((p, i) => {
        const r = hash(cuit + ":chq:" + i) % 100;
        const cantidad = r < 6 ? 1 : 0;
        const monto = cantidad ? ((hash(cuit + ":m:" + i) % 200000) + 10000) : 0;
        return { period: p, cantidad, monto };
    });
}

export function upsertSynthetic(cuit) {
    const exists = DB[cuit];
    if (exists) return exists;
    const h = hash(cuit);
    const emp = {
        cuit,
        razonSocial: `EMPRESA DEMO ${cuit}`,
        tipoSociedad: (h % 2 ? "SA" : "SRL"),
        contratoSocial: { fecha: "15/08/2019", edad: "6 años" },
        domicilios: { fiscal: "Av. Siempre Viva 742, CABA" },
        contacto: {
            email: `contacto+${cuit.replace(/\D/g, '')}@empresa.demo`,
            telefonos: []
        },
        facturacionEstimada: h % 2 ? "Entre $ 50M y $ 120M anual" : "Menor a $ 30M anual",
        score: 320 + (h % 180),
        rating: "nc",
        actividades: {
            sector: "Servicios",
            categoria: "Información y comunicaciones",
            principal: {
                codigo: "620900",
                descripcion: "Servicios de informática n.c.p.",
                inicio: "01/01/2020"
            },
            secundarias: [],
        },
        afip: [
            { descripcion: "IVA", fecha: "01/01/2020" },
            { descripcion: "Ganancias Sociedades", fecha: "01/01/2020" },
        ],
        relaciones: [],
        antecedentes: {
            bancos: (h % 3) + 1,
            situacion: 1,
            tarjetas: (h % 2),
            consultasNosis: { ult3Meses: (h % 7), ult12Meses: (h % 20) },
            chequesRechazados: { ult6mCantidad: 0, ult6mMonto: 0, actualizadoAl: "01/08/2025" },
        },
        sociedades: [],
    };
    DB[cuit] = emp;
    return emp;
}

// --- Ejemplo de uso ---
console.log(genBureauSerie("30-11223344-5", 6));
console.log(genScoreHistory("30-11223344-5", 6));
console.log(genConsultasMes("30-11223344-5", 6));
console.log(genChequesMes("30-11223344-5", 6));
console.log(upsertSynthetic("30-11223344-5"));
