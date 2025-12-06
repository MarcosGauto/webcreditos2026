import { db } from "../firebase.js";

export const crearCalificacion = async (req, res) => {
    try {
        const { cuit, datosBcra, datosApi } = req.body;

        const nuevaCalificacion = {
            cuit,
            estado: "en_proceso",
            paso_actual: 1,
            datos_bcra: datosBcra,
            datos_api: datosApi,
            datos_manual: null,
            persona_tipo: null,
            datos_fisica: null,
            datos_juridica: null,
            fecha_creacion: new Date(),
            fecha_actualizacion: new Date()
        };

        const docRef = await db.collection("calificaciones").add(nuevaCalificacion);

        res.status(201).json({ id: docRef.id, ...nuevaCalificacion });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
