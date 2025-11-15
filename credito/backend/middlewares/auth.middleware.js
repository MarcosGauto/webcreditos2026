// backend/middlewares/auth.middleware.js
import admin from "firebase-admin";

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "Falta token" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("❌ Error verificando token:", err);
    res.status(403).json({ message: "Token inválido o expirado" });
  }
}

// Middleware de rol genérico
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role === role) {
      next();
    } else {
      res.status(403).json({ message: `Acceso denegado: solo ${role}` });
    }
  };
}
