import express from "express";
import cors from "cors";
import "./firebase/admin.js";

// ✅ Importar rutas
import storageRoutes from "./routes/storage.routes.js";
import balanceRoutes from "./routes/balance.routes.js";
import documentRoutes from "./routes/document.routes.js";
import usdRoutes from "./routes/usd.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

// ✅ Registrar rutas
app.use("/storage", storageRoutes);
app.use("/balance", balanceRoutes);
app.use("/document", documentRoutes);
app.use("/usd", usdRoutes);
app.use("/api/users", userRoutes); // 👈 importante: API para AuthContext

app.get("/", (req, res) => {
  res.send("Servidor backend funcionando 🚀");
});

const PORT = 5000;
app.listen(PORT, () =>
  console.log(`✅ Servidor backend escuchando en http://localhost:${PORT}`)
);
