import express from "express";
import { createRepuesto, getRepuestos, updateRepuesto, deleteRepuesto, getAllRepuestos } from "../controllers/repuestoController.js";

const router = express.Router();

router.get("/", getRepuestos);
router.get("/all", getAllRepuestos); 
router.post("/", createRepuesto);
router.put("/:id", updateRepuesto);
router.delete("/:id", deleteRepuesto);

export default router;
