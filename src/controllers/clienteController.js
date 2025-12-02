import db from "../db/connection.js";

//obtener todos los clientes

export const getClientes = async(req,res) => {
try {
  const result = await db.query("SELECT * FROM cliente ORDER BY id ASC")
  res.json(result.rows);
}catch(err) {
  res.status(500).json({error: err.message});
}
};

//crear cliente

export const createCliente = async(req,res) => {
  const {nombre, dni, telefono, email, direccion } = req.body;
  try{
  const result = await db.query(
      "INSERT INTO cliente (nombre, dni, telefono, email, direccion) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [nombre, dni, telefono, email, direccion]
    );
    res.status(201).json(result.rows[0]);
  }catch(err){
    res.status(500).json({error: err.message})
  }
}

//actualizar cliente

export const updateCliente = async(req,res) => {
  const {id} = req.params;
  const {nombre, dni, telefono, email, direccion} = req.body;
  try{
    const result = await db.query(
      "UPDATE cliente SET nombre = $1, dni = $2, telefono = $3, email = $4, direccion = $5 WHERE id = $6 RETURNING *",
      [nombre, dni, telefono, email, direccion, id]
    );

    if (result.rowCount === 0)
      return res.status(404).json({message: "Cliente no encontrado"});
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({error: err.message});
  }
};

// Eliminar cliente

export const deleteCliente = async(req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query("DELETE FROM cliente WHERE id = $1", [id]);

    if (result.rowCount === 0)
      return res.status(404).json({ message: "Cliente no encontrado" });

    res.json({ message: "Cliente eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};