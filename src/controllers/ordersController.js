const pool = require('../db/connection');

// Crear la tabla si no existe (se ejecuta al iniciar)
const createTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      cliente_nombre VARCHAR(100) NOT NULL,
      cliente_direccion TEXT NOT NULL,
      productos JSONB NOT NULL,
      estado VARCHAR(20) DEFAULT 'pendiente',
      fecha_creacion TIMESTAMP DEFAULT NOW()
    )
  `);
};
createTable();

// POST /pedidos
const createOrder = async (req, res) => {
  try {
    const { cliente, productos, direccion } = req.body;
    if (!cliente || !productos || !direccion) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }
    const result = await pool.query(
      `INSERT INTO orders (cliente_nombre, cliente_direccion, productos)
       VALUES ($1, $2, $3) RETURNING *`,
      [cliente, direccion, JSON.stringify(productos)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /pedidos
const getOrders = async (req, res) => {
  try {
    const { estado, sort } = req.query;
    let query = 'SELECT * FROM orders';
    const params = [];
    if (estado) {
      params.push(estado);
      query += ` WHERE estado = $${params.length}`;
    }
    const validSort = ['fecha_creacion', 'estado'];
    const sortField = validSort.includes(sort) ? sort : 'fecha_creacion';
    query += ` ORDER BY ${sortField} DESC`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /pedidos/:id/estado
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const validStates = ['pendiente', 'en_proceso', 'enviado', 'entregado'];
    if (!validStates.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido', validos: validStates });
    }
    const result = await pool.query(
      'UPDATE orders SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createOrder, getOrders, updateOrderStatus };