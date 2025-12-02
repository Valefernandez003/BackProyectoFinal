import db from "../db/connection.js";

// Obtener todos los repuestos (solo disponibles)
export const getRepuestos = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM repuesto WHERE disponible = true ORDER BY id ASC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Crear un repuesto
export const createRepuesto = async (req, res) => {
  const { nombre, costo, cantidad } = req.body;

  if (!nombre || costo == null) {
    return res.status(400).json({ message: "Nombre y costo son obligatorios" });
  }
  if (isNaN(costo) || (cantidad !== undefined && isNaN(cantidad))) {
    return res.status(400).json({ message: "Costo y cantidad deben ser números" });
  }

  try {
    const result = await db.query(
      `INSERT INTO repuesto (nombre, costo, cantidad, disponible)
      VALUES ($1, $2, COALESCE($3, 1), true)
       RETURNING *`,
      [nombre, costo, cantidad]
    );

    res.status(201).json({
      message: "Repuesto creado correctamente",
      repuesto: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Actualizar un repuesto
export const updateRepuesto = async (req, res) => {
  const { id } = req.params;
  const { nombre, costo, cantidad } = req.body;

  try {
    const result = await db.query(
      `UPDATE repuesto 
      SET nombre = $1, costo = $2, cantidad = $3
      WHERE id = $4 AND disponible = true
       RETURNING *`,
      [nombre, costo, cantidad, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Repuesto no encontrado o no disponible" });
    }

    res.json({
      message: "Repuesto actualizado",
      repuesto: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Borrado lógico del repuesto
export const deleteRepuesto = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      `UPDATE repuesto SET disponible = false WHERE id = $1 RETURNING *`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Repuesto no encontrado" });
    }

    res.json({ message: "Repuesto eliminado correctamente (borrado lógico)" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Obtener todos los repuestos
export const getAllRepuestos = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM repuesto ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

