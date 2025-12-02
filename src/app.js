// app.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db/connection.js";

// Importar routers
import clienteRoutes from "./routes/clienteRoutes.js";
import vehiculoRoutes from "./routes/vehiculoRoutes.js";
import reparacionRoutes from "./routes/reparacionRoutes.js"
import repuestoRoutes from "./routes/repuestoRoutes.js";
import anuncioRoutes from "./routes/anuncioRoutes.js";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta base de prueba
app.get("/", (req, res) => {
  res.send(" Taller mecánico funcionando correctamente");
});

// Rutas principales
app.use("/api/clientes", clienteRoutes);
app.use("/api/vehiculos", vehiculoRoutes);
app.use("/api/reparaciones", reparacionRoutes);
app.use("/api/repuestos", repuestoRoutes);
app.use("/api/anuncios", anuncioRoutes);


// Arranque del servidor
const PORT = process.env.PORT || 8080;
db.connect()
  .then(() => console.log("Conexión a PostgreSQL exitosa"))
  .catch(err => console.error(" Error al conectar con PostgreSQL:", err.message));
app.listen(PORT, () => console.log(` Servidor corriendo en puerto ${PORT}`));
