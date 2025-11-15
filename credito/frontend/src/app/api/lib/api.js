// lib/api.js
import { auth } from "@/service/firebase"

export async function apiFetch(endpoint, options = {}) {
    const user = auth.currentUser
    if (!user) throw new Error("No hay usuario autenticado")

    const token = await user.getIdToken()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.headers || {}),
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // 👈 Token de Firebase
        },
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.message || "Error en la petición")
    }

    return res.json()
}
