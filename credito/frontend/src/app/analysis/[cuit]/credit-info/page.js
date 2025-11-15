"use client"

import { use } from "react"
import { CreditInfo } from "@/components/credit-info"

export default function CreditInfoPage({ params }) {
  const { cuit } = use(params)
  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <CreditInfo cuit={cuit} />
      </div>
    </main>
  )
}
