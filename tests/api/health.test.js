const request = require('supertest');
const app = require('../../src/app');

describe('health API', () => {
  test('reports process health with a request ID', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Service health',
      data: { status: 'ok', database: 'disconnected' }
    });
    expect(response.body.requestId).toBeTruthy();
    expect(response.headers['x-request-id']).toBe(response.body.requestId);
  });

  test('readiness accurately fails while MongoDB is disconnected', async () => {
    const response = await request(app).get('/api/v1/health/ready');
    expect(response.status).toBe(503);
    expect(response.body).toMatchObject({ success: false, data: { database: 'disconnected' } });
  });

  test('validates request bodies before executing a protected workflow', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({});
    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ success: false, code: 'REQUEST_VALIDATION_ERROR' });
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  test('returns a standard error response for unknown routes', async () => {
    const response = await request(app).get('/api/v1/not-a-real-route');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ success: false, code: 'ROUTE_NOT_FOUND' });
  });
});
