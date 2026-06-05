const request = require('supertest');
const app = require('../src/app');

// Mock de la base de datos para no necesitar RDS en los tests
jest.mock('../src/db/connection', () => ({
  query: jest.fn(),
}));

const pool = require('../src/db/connection');

describe('API de Pedidos', () => {

  test('GET /pedidos retorna 200', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/pedidos');
    expect(res.statusCode).toBe(200);
  });

  test('POST /pedidos crea un pedido', async () => {
    const pedido = {
      id: 1, cliente_nombre: 'Ana', estado: 'pendiente'
    };
    pool.query
      .mockResolvedValueOnce({ rows: [] })  // createTable
      .mockResolvedValueOnce({ rows: [pedido] });
    const res = await request(app)
      .post('/pedidos')
      .send({ cliente: 'Ana', productos: [{ nombre: 'Laptop', cantidad: 1 }], direccion: 'Calle 1' });
    expect(res.statusCode).toBe(201);
  });

  test('POST /pedidos retorna 400 si faltan campos', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).post('/pedidos').send({});
    expect(res.statusCode).toBe(400);
  });

  test('PUT /pedidos/:id/estado actualiza estado', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: 1, estado: 'enviado' }] });
    const res = await request(app)
      .put('/pedidos/1/estado')
      .send({ estado: 'enviado' });
    expect(res.statusCode).toBe(200);
  });

});