import express from "express";
import { getAnuncios, createAnuncio, updateAnuncio, deleteAnuncio } from "../controllers/anuncioController.js";

const router = express.Router();

router.get("/", getAnuncios);
router.post("/", createAnuncio);
router.put("/:id", updateAnuncio);
router.delete("/:id", deleteAnuncio);

export default router;