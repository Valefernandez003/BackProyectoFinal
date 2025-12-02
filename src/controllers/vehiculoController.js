import db from "../db/connection.js";

// GET vehiculos
export const getVehiculos = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM vehiculo ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE vehiculo
export const createVehiculo = async (req, res) => {
  const { patente, modelo, anio, color, cliente_id } = req.body;

  // Validación
  if (!patente || !modelo || !anio || !cliente_id) {
    return res.status(400).json({
      message: "Patente, modelo, año y cliente_id son obligatorios",
    });
  }

  try {
    // Verificar si la patente ya existe
    const existe = await db.query("SELECT * FROM vehiculo WHERE patente = $1", [
      patente,
    ]);

    if (existe.rows.length > 0) {
      return res.status(409).json({
        message: "La patente ya está registrada",
      });
    }

    // Verificar si el cliente existe
    const existeCliente = await db.query(
      "SELECT id FROM cliente WHERE id = $1",
      [cliente_id]
    );

    if (existeCliente.rowCount === 0) {
      return res.status(400).json({
        message: "El cliente asociado no existe",
      });
    }

    const result = await db.query(
      `INSERT INTO vehiculo (patente, modelo, anio, color, cliente_id)
      VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [patente, modelo, anio, color, cliente_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE vehiculo
export const updateVehiculo = async (req, res) => {
  const { id } = req.params;
  const { patente, modelo, anio, color, cliente_id } = req.body;

  // Validación
  if (!patente || !modelo || !anio || !cliente_id) {
    return res.status(400).json({
      message: "Patente, modelo, año y cliente_id son obligatorios",
    });
  }

  try {
    // Verificar si el vehículo existe
    const vehiculoExiste = await db.query(
      "SELECT id FROM vehiculo WHERE id = $1",
      [id]
    );

    if (vehiculoExiste.rowCount === 0) {
      return res.status(404).json({
        message: "Vehiculo no encontrado",
      });
    }

    // Verificar si el cliente existe
    const clienteExiste = await db.query(
      "SELECT id FROM cliente WHERE id = $1",
      [cliente_id]
    );

    if (clienteExiste.rowCount === 0) {
      return res.status(400).json({
        message: "El cliente asociado no existe",
      });
    }

    const result = await db.query(
      `UPDATE vehiculo
      SET patente = $1,
          modelo = $2,
          anio = $3,
          color = $4,
          cliente_id = $5
      WHERE id = $6
       RETURNING *`,
      [patente, modelo, anio, color, cliente_id, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE vehiculo
export const deleteVehiculo = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query("DELETE FROM vehiculo WHERE id = $1", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Vehiculo no encontrado",
      });
    }

    res.json({ message: "Vehiculo eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getReparacionesVehiculo = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      "SELECT * FROM reparacion WHERE vehiculo_id = $1",
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};