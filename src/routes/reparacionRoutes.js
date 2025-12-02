import express from "express";
import {getReparaciones,createReparacion,updateReparacion,deleteReparacion, getGananciasPorMes } from "../controllers/reparacionController.js";


const router = express.Router();

router.get("/",getReparaciones);
router.post("/",createReparacion);
router.put("/:id", updateReparacion);
router.delete("/:id",deleteReparacion);

router.get("/vehiculo/:vehiculoId/precios", getGananciasPorMes);

export default router;