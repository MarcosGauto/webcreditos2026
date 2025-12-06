import express from "express";
import https from "https";
import fs from "fs";
import path from "path";

const router = express.Router();

router.get("/:cuit", async (req, res) => {
  try {
    const { cuit } = req.params;

    // Validación CUIT
    if (!cuit || !/^\d{11}$/.test(cuit)) {
      console.error("Invalid CUIT:", cuit);
      return res.status(400).json({ error: "Invalid CUIT" });
    }

    // Ruta absoluta al certificado
    const certPath = path.join(process.cwd(), "certificates", "bcra_cert.pem");

    if (!fs.existsSync(certPath)) {
      throw new Error(`Certificate not found at: ${certPath}`);
    }

    const cert = fs.readFileSync(certPath);

    // Configuración del agente HTTPS
    const agent = new https.Agent({
      ca: cert,
      rejectUnauthorized: true,
    });

    // URL BCRA
    const apiUrl = `https://api.bcra.gob.ar/centraldedeudores/v1.0/Deudas/${cuit}`;
    console.log("BCRA URL:", apiUrl);

    const response = await fetch(apiUrl, {
      agent,
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      console.error("API error:", response.status);
      return res.status(500).json({ error: "BCRA API error" });
    }

    const data = await response.json();
    console.log("BCRA Data:", data);

    return res.status(200).json(data);
  } catch (err) {
    console.error("❌ Error BCRA:", err.message);
    return res.status(500).json({ error: "Error querying BCRA" });
  }
});

export default router;
