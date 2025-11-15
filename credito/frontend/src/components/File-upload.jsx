"use client"

import { useRef, useState } from "react"

export function FileUpload({ label = "Subir archivo PDF", onFileSelect }) {
    const inputRef = useRef(null)
    const [fileName, setFileName] = useState("")

    const handleFileChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            setFileName(file.name)
            onFileSelect(file) // 👉 se lo pasamos al padre (FisicaForm)
        }
    }

    return (
        <div className="flex flex-col gap-2">
            <label className="font-medium">{label}</label>
            <div className="flex items-center gap-4">
                <input
                    type="file"
                    ref={inputRef}
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                />
                <button
                    type="button"
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                    onClick={() => inputRef.current?.click()}
                >
                    Seleccionar PDF
                </button>
                {fileName && <span className="text-sm text-gray-600">{fileName}</span>}
            </div>
        </div>
    )
}
