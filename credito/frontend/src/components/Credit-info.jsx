"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency } from "@/lib/utils"
import { LocationInfo } from "./location-info"
import db from "@/components/data/db"
import { UserIcon, BuildingIcon } from "lucide-react"
import { useRouter } from "next/navigation"

export function CreditInfo({ cuit }) {
    const [tipo, setTipo] = useState(null)
    const [loading, setLoading] = useState(false)
    const [creditData, setCreditData] = useState(null)
    const [bankData, setBankData] = useState(null)
    const [qualificationData, setQualificationData] = useState(null)

    const [cliente] = db
    const {
        CreditoAsignado,
        SaldoEnCuenta,
        ValoresEnCartera,
        SaldoVencido,
        SaldoNoVencido,
    } = cliente

    const router = useRouter()

    useEffect(() => {
        if (!cuit) return

        const fetchData = async () => {
            try {
                setLoading(true)
                const [creditResponse, bankResponse, qualificationResponse] =
                    await Promise.all([
                        fetch(`/api/bcra/${cuit}?tipo=${tipo || ""}`),
                        fetch(`/api/bank/${cuit}?tipo=${tipo || ""}`),
                        fetch(`/api/qualification/${cuit}?tipo=${tipo || ""}`),
                    ])

                const creditData = await creditResponse.json()
                const bankData = await bankResponse.json()
                const qualificationData = await qualificationResponse.json()

                setCreditData(creditData)
                setBankData(bankData)
                setQualificationData(qualificationData)
            } catch (error) {
                console.error("Error fetching data:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [cuit, tipo])

    if (loading) return <LoadingSkeleton />

    if (!creditData || !bankData || !qualificationData) {
        return (
            <div className="text-center py-10 text-muted-foreground">
                No se encontró información para el CUIT proporcionado
            </div>
        )
    }

    // 👉 cálculo de métricas
    const periodos = creditData?.results?.periodos || []
    const entidades = periodos?.[0]?.entidades || []
    const situacionMaxima =
        entidades.length > 0 ? Math.max(...entidades.map((e) => e.situacion)) : null
    const totalMonto = entidades.reduce((sum, e) => sum + e.monto, 0)
    const diasAtraso = entidades.reduce((sum, e) => sum + e.diasAtrasoPago, 0)
    const chequeRechazados = creditData.causales?.some((causal) =>
        causal.entidades?.some((entidad) => entidad.detalle?.length > 0)
    )
    const totalDisponible =
        cliente.CreditoAsignado - (cliente.SaldoEnCuenta + cliente.ValoresEnCartera)

const handleRedirect = (selectedTipo) => {
  const payload = {
    cuit,
    tipo: selectedTipo,

    // Datos principales
    razonSocial: creditData?.results?.denominacion || "",
    actividad: creditData?.results?.actividadPrincipal || "",
    
    // Todos los datos obtenidos
    creditData,
    bankData,
    qualificationData,

    // Datos de ubicación
    ubicacion: {
      direccion: bankData?.direccion || "",
      web: bankData?.web || "",
      sucursales: bankData?.sucursales || 0,
      nombreSucursal: bankData?.nombreSucursal || ""
    },

    // Tiempo (opcional)
    timestamp: Date.now()
  };

  localStorage.setItem(`draft-${cuit}`, JSON.stringify(payload));

  if (selectedTipo === "fisica") {
    router.push(`/analysis/${cuit}/fisica`);
  } else {
    router.push(`/analysis/${cuit}/juridica`);
  }
};



    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold">Calificación Crediticia</h1>
                <p className="text-muted-foreground">CUIT: {cuit}</p>
            </div>

            {/* Info cards */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <InfoCard title="Información General">
                    <dl className="space-y-3">
                        <div>
                            <dt className="text-sm text-muted-foreground">Denominación</dt>
                            <dd className="font-medium">{creditData.results?.denominacion}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-muted-foreground">Situación máxima</dt>
                            <dd className="font-medium">
                                {situacionMaxima !== null
                                    ? `Situación ${situacionMaxima}`
                                    : "No disponible"}
                            </dd>
                        </div>
                    </dl>
                </InfoCard>

                <InfoCard title="Situación Crediticia">
                    <dl className="space-y-3">
                        <div>
                            <dt className="text-sm text-muted-foreground">Monto</dt>
                            <dd className="font-medium">{formatCurrency(totalMonto)}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-muted-foreground">Días de Atraso</dt>
                            <dd className="font-medium">{diasAtraso}</dd>
                        </div>
                    </dl>
                </InfoCard>

                <InfoCard title="Estado Legal">
                    <dl className="space-y-3">
                        <div>
                            <dt className="text-sm text-muted-foreground">Situación Jurídica</dt>
                            <dd className="font-medium">{creditData.situacionJuridica}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-muted-foreground">Cheques rechazados</dt>
                            <dd className="font-medium">{chequeRechazados ? "Sí" : "No"}</dd>
                        </div>
                    </dl>
                </InfoCard>
            </div>

            {/* Banco */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-xl font-semibold">Información GBP</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                        <BankInfoItem label="Crédito Asignado" value={CreditoAsignado} />
                        <BankInfoItem label="Saldo en Cuenta" value={SaldoEnCuenta} />
                        <BankInfoItem label="Valores en Cartera" value={ValoresEnCartera} />
                        <BankInfoItem label="Total Disponible" value={totalDisponible} highlighted />
                        <BankInfoItem label="Saldo Vencido" value={SaldoVencido} highlighted />
                        <BankInfoItem label="Saldo No Vencido" value={SaldoNoVencido} highlighted />
                    </div>
                </CardContent>
            </Card>

            <LocationInfo cuit={cuit}/>

            {/* 👉 Selección de tipo */}
   {/* 👉 Selección de tipo */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Seleccionar tipo de Persona
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 max-w-xl mx-auto">
            <Card
              className="cursor-pointer hover:shadow-lg transition"
              onClick={() => handleRedirect("fisica")}
            >
              <CardContent className="flex flex-col items-center py-8">
                <UserIcon className="w-12 h-12 text-primary mb-3" />
                <span className="font-semibold">Persona Física</span>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition"
              onClick={() => handleRedirect("juridica")}
            >
              <CardContent className="flex flex-col items-center py-8">
                <BuildingIcon className="w-12 h-12 text-primary mb-3" />
                <span className="font-semibold">Persona Jurídica</span>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
        </div>
    )
}

function BankInfoItem({ label, value, highlighted = false }) {
    return (
        <div
            className={`p-4 rounded-xl transition shadow-sm ${highlighted ? "bg-primary/10 ring-2 ring-primary/30" : "bg-muted/50"
                }`}
        >
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className={`text-xl md:text-2xl font-bold mt-1 ${highlighted ? "text-primary" : ""}`}>
                {formatCurrency(value)}
            </dd>
        </div>
    )
}

function InfoCard({ title, children }) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    )
}

function LoadingSkeleton() {
    return (
        <div className="space-y-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-5 w-[150px]" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Skeleton className="h-4 w-[200px]" />
                            <Skeleton className="h-4 w-[150px]" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
