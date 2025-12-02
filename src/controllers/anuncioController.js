import db from "../db/connection.js";

//get anuncios

export const getAnuncios = async (req, res) => {
  const { mostrar } = req.query;

  try {
    let query = `
      SELECT a.id, a.titulo, a.descripcion, a.fecha_vencimiento, a.prioridad, a.vehiculo_id,
      v.patente AS vehiculo_patente
      FROM anuncio a
      LEFT JOIN vehiculo v ON a.vehiculo_id = v.id
    `;

    if (mostrar !== "todo") {
      query += " WHERE a.fecha_vencimiento IS NULL OR a.fecha_vencimiento >= CURRENT_DATE";
    }

    query += " ORDER BY a.prioridad DESC, a.fecha_vencimiento ASC";

    const result = await db.query(query);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//post anuncio

export const createAnuncio = async (req, res) => {
  const { titulo, descripcion, fecha_vencimiento, prioridad, vehiculo_id } = req.body;

  if (!titulo || !descripcion || !fecha_vencimiento || prioridad == null) {
    return res.status(400).json({ message: "Todos los campos obligatorios deben completarse" });
  }

  try {
    // Verificar si existe el vehículo
    if (vehiculo_id) {
      const vehiculo = await db.query("SELECT id FROM vehiculo WHERE id = $1", [vehiculo_id]);
      if (vehiculo.rowCount === 0) {
        return res.status(400).json({ message: "El vehículo asociado no existe" });
      }
    }

    const result = await db.query(
      `INSERT INTO anuncio (titulo, descripcion, fecha_vencimiento, prioridad, vehiculo_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [titulo, descripcion, fecha_vencimiento, prioridad, vehiculo_id]
    );

    res.status(201).json({
      message: "Anuncio creado correctamente",
      anuncio: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


//put anuncio

export const updateAnuncio = async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, fecha_vencimiento, prioridad, vehiculo_id } = req.body;

  try {
    const result = await db.query(
      `UPDATE anuncio
      SET titulo = $1,
          descripcion = $2,
          fecha_vencimiento = $3,
          prioridad = $4,
          vehiculo_id = $5
      WHERE id = $6
       RETURNING *`,
      [titulo, descripcion, fecha_vencimiento, prioridad, vehiculo_id, id]
    );

    if (result.rowCount === 0)
      return res.status(404).json({ message: "Anuncio no encontrado" });

    res.json({
      message: "Anuncio actualizado correctamente",
      anuncio: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//delete anuncio

export const deleteAnuncio = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query("DELETE FROM anuncio WHERE id = $1 RETURNING *", [id]);

    if (result.rowCount === 0)
      return res.status(404).json({ message: "Anuncio no encontrado" });

    res.json({ message: "Anuncio eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};