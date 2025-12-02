import express from "express";
import { getVehiculos, createVehiculo, updateVehiculo, deleteVehiculo, getReparacionesVehiculo  } from "../controllers/vehiculoController.js";

const router = express.Router();

router.get("/", getVehiculos);
router.post("/", createVehiculo);
router.put("/:id",updateVehiculo);
router.delete("/:id",deleteVehiculo);
router.get("/:id/reparaciones", getReparacionesVehiculo);

export default router;