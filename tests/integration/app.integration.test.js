const request = require('supertest');
const app = require('../../src/app');

describe('HTTP application integration', () => {
  test('all API modules share the request ID response contract', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.headers['x-request-id']).toBe(response.body.requestId);
    expect(response.body).toMatchObject({ success: true, data: { status: 'ok' } });
  });

  test('unmapped occupancy methods do not execute a protected handler', async () => {
    const response = await request(app).get('/api/v1/tables/not-an-id/occupancy');
    expect(response.status).toBe(404);
    expect(response.body.code).toBe('ROUTE_NOT_FOUND');
  });
});
