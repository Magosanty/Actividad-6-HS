const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

const ordersRouter = require('./routes/orders');
app.use('/pedidos', ordersRouter);

// Health check — CodeBuild y ALB lo usan para verificar que el servicio vive
app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));

module.exports = app; // necesario para los tests