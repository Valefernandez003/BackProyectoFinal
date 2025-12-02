import db from "../db/connection.js";

// Obtener todas las reparaciones
export const getReparaciones = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM reparacion ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Crear una reparación
export const createReparacion = async (req, res) => {
  const { repuesto_id, fecha_inicio, fecha_fin, activo, precio, vehiculo_id, descripcion } = req.body;

  if (!repuesto_id || !fecha_inicio || !precio || !vehiculo_id) {
    return res.status(400).json({
      message: "Faltan datos obligatorios. Verifique: repuesto_id, fecha_inicio, precio y vehiculo_id.",
    });
  }

  try {
    const result = await db.query(
      `INSERT INTO reparacion (
        vehiculo_id, fecha_inicio, fecha_fin, precio, repuesto_id, activo, descripcion
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [vehiculo_id, fecha_inicio, fecha_fin || null, precio, repuesto_id, activo, descripcion || null]
    );

    res.status(201).json({
      message: "Reparación registrada correctamente.",
      reparacion: result.rows[0],
    });
  } catch (err) {
    console.error("ERROR SQL:", err.message);
    res.status(500).json({ error: err.message });
  }
};

// Actualizar reparación
export const updateReparacion = async (req, res) => {
  const { id } = req.params;
  const {
    vehiculo_id,
    fecha_inicio,
    fecha_fin,
    precio,
    descripcion,
    activo
  } = req.body;

  try {
    const result = await db.query(
      `UPDATE reparacion
      SET vehiculo_id = $1,
          fecha_inicio = $2,
          fecha_fin = $3,
          precio = $4,
          descripcion = $5,
          activo = $6
      WHERE id = $7
       RETURNING *`,
      [
        vehiculo_id,
        fecha_inicio,
        fecha_fin || null,
        precio,
        descripcion || null,
        activo,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Reparación no encontrada" });
    }

    res.json({
      message: "Reparación actualizada correctamente.",
      reparacion: result.rows[0]
    });

  } catch (err) {
    console.error("Error SQL:", err.message);
    res.status(500).json({ error: err.message });
  }
};



// Eliminar reparación
export const deleteReparacion = async (req, res) => {
  const { id } = req.params;

  try {
    // Obtener la reparación
    const reparacionResult = await db.query(
      "SELECT repuesto_id FROM reparacion WHERE id = $1",
      [id]
    );

    if (reparacionResult.rowCount === 0) {
      return res.status(404).json({ message: "Reparación no encontrada" });
    }

    const repuestoId = reparacionResult.rows[0].repuesto_id;

    // Intentar eliminar el repuesto sin romper si falla
    if (repuestoId) {
      try {
        await db.query("DELETE FROM repuesto WHERE id = $1", [repuestoId]);
      } catch (err) {
        console.warn(
          `No se pudo eliminar el repuesto ${repuestoId}. Probablemente está en uso:`,
          err.message
        );
      }
    }

    // Eliminar la reparación
    await db.query("DELETE FROM reparacion WHERE id = $1", [id]);

    res.json({ message: "Reparación eliminada correctamente." });
  } catch (err) {
    console.error("ERROR SQL:", err.message);
    res.status(500).json({ error: err.message });
  }
};

export const getGananciasPorMes = async (req, res) => {
  const { mes } = req.query;
  if (!mes) return res.status(400).json({ message: "Debe indicar un mes" });

  try {
    // Obtener reparaciones cuyo fecha_fin coincide con el mes
    const reparaciones = await db.query(
      `SELECT r.id, r.precio AS precio_reparacion, r.fecha_fin, rp.precio AS precio_repuesto
      FROM reparacion r
      LEFT JOIN repuesto rp ON r.repuesto_id = rp.id
      WHERE TO_CHAR(r.fecha_fin, 'TMMonth') = $1`,
      [mes.toLowerCase()]
    );

    const data = reparaciones.rows;

    const ingresos = data.reduce((acc, r) => acc + Number(r.precio_reparacion), 0);
    const egresos = data.reduce((acc, r) => acc + (r.precio_repuesto ? Number(r.precio_repuesto) : 0), 0);
    const total = ingresos - egresos;

    res.json({ ingresos, egresos, total, detalles: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};