import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// =====================================================
//              1. CONEXIÓN A BASE DE DATOS
// =====================================================
const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// =====================================================
//                  2. RUTAS API
// =====================================================

// ----- guardar cita -----
app.post("/api/cita", async (req, res) => {
  const { nombre, correo, fecha, servicio } = req.body;

  if (!nombre || !correo || !fecha || !servicio) {
    return res.status(400).json({ error: "Faltan datos" });
  }

  try {
    // Guardar solo el día, sin hora (YYYY-MM-DD)
    const fechaLimpia = fecha.split("T")[0];

    await db.execute(
      "INSERT INTO citas (nombre, correo, fecha, servicio) VALUES (?, ?, ?, ?)",
      [nombre, correo, fechaLimpia, servicio]
    );

    res.json({ message: "Cita guardada correctamente" });
  } catch (err) {
    console.error("❌ Error MySQL:", err);
    res.status(500).json({ error: "Error al guardar en MySQL" });
  }
});

// ----- obtener días ocupados -----
app.get("/api/dias-ocupados", async (req, res) => {
  console.log("📌 /api/dias-ocupados llamada");

  try {
    const [rows] = await db.execute("SELECT fecha FROM citas");

    const dias = rows.map(r => {
      const d = new Date(r.fecha);
      const año = d.getFullYear();
      const mes = String(d.getMonth() + 1).padStart(2, "0");
      const dia = String(d.getDate()).padStart(2, "0");
      return `${año}-${mes}-${dia}`;
    });

    res.json({ dias });

  } catch (err) {
    console.error("❌ Error MySQL:", err);
    res.status(500).json({ error: "Error al obtener días ocupados" });
  }
});


// =====================================================
//         3. MANEJO DE ERRORES PARA RUTAS API
// =====================================================
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: "Ruta API no encontrada" });
});

// =====================================================
//                 4. ARCHIVOS ESTÁTICOS
// =====================================================
app.use(express.static("public"));

// =====================================================
//                5. INICIAR SERVIDOR
// =====================================================
app.listen(3000, () => {
  console.log("🚀 Servidor en http://localhost:3000");
});
