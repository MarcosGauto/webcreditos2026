import express from "express";
import admin from "../firebase.js";

const router = express.Router();

router.get("/:uid", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Token requerido" });

    // ✅ Verificamos el token con Firebase Admin
    const decoded = await admin.auth().verifyIdToken(token);

    // ⚙️ Ejemplo de búsqueda en Firestore
    const userDoc = await admin.firestore().collection("users").doc(req.params.uid).get();

    if (!userDoc.exists) return res.status(404).json({ error: "Usuario no encontrado" });

    res.json(userDoc.data());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

export default router;
