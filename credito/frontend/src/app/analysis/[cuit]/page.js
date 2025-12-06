"use client"
import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/service/firebase"
import { ExistingDataViewer } from "@/components/ExistingDataViewer"
import { Button } from "@/components/ui/button"
import { Declarations } from "@/components/Declarations"
import Link from "next/link"

export default function AnalysisPage({ params }) {
    // Next 15: params es una Promise → use()
    const { cuit } = use(params)
    const router = useRouter()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            if (!cuit) return

            const ivaRef = collection(db, "empresas", cuit, "iva")
            const iibbRef = collection(db, "empresas", cuit, "iibb")
            const balancesRef = collection(db, "empresas", cuit, "balances")

            const [ivaSnap, iibbSnap, balancesSnap] = await Promise.all([
                getDocs(ivaRef),
                getDocs(iibbRef),
                getDocs(balancesRef),
            ])

            setData({
                iva: ivaSnap.docs.map(d => ({ id: d.id, ...d.data() })),
                iibb: iibbSnap.docs.map(d => ({ id: d.id, ...d.data() })),
                balances: balancesSnap.docs.map(d => ({ id: d.id, ...d.data() })),
            })

            setLoading(false)
        }

        fetchData()
    }, [cuit])

    if (!cuit) return <div>Error: No se proporcionó un CUIT válido.</div>
    if (loading) return <div>Cargando...</div>

    const hasData =
        (data?.iva?.length > 0) ||
        (data?.iibb?.length > 0) ||
        (data?.balances?.length > 0)

    return (
        <main className="min-h-screen p-6 bg-white text-black">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* TITULO */}
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Análisis Crediticio</h1>
                    <p className="text-muted-foreground">CUIT: {cuit}</p>
                </div>

                {/* === CONTENEDOR DEL CUADRO === */}
                <div className="space-y-4">
                    <div className="pb-2">

                        {hasData ? (
                            <ExistingDataViewer
                                data={data}
                                cuit={cuit}
                                onExit={() => router.push("/")}
                                onNext={() => router.push(`/analysis/${cuit}/credit-Info`)}
                            />
                        ) : (
                            <div className="space-y-4 text-center">
                                <p className="text-lg text-red-600 font-semibold">
                                    Cliente no calificado
                                </p>

                                <div className="flex gap-4 justify-center">
                                    <Button variant="outline" onClick={() => router.push("/")}>
                                        Salir
                                    </Button>
                                    <Button onClick={() => router.push(`/analysis/${cuit}/credit-info`)}>
                                        Siguiente (Calificación)
                                    </Button>
                                </div>

                                <Declarations />
                            </div>
                        )}

                    </div>

                    {/* === BOTÓN EXACTAMENTE ABAJO DEL CUADRO === */}
                    <div className="flex justify-center print:hidden">
                        <Button
                            asChild
                            variant="outline"
                            className="rounded-full px-4 py-1 text-sm hover:bg-gray-200 text-gray-600"
                        >
                            <Link href="/documentation">← Atrás</Link>
                        </Button>
                    </div>
                </div>

            </div>
        </main>
    )
}
