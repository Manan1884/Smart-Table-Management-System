const { assertTransition, transitions } = require('../../src/services/table/tableLifecycle.service');

describe('table lifecycle transitions', () => {
  test('allows payment while an order is being prepared', () => {
    expect(transitions.food_preparing).toContain('payment_completed');
    expect(() => assertTransition('food_preparing', 'payment_completed')).not.toThrow();
  });

  test('allows a bill request from an available table and rejects impossible transitions', () => {
    expect(() => assertTransition('available', 'bill_requested')).not.toThrow();
    expect(() => assertTransition('reserved', 'payment_completed'))
      .toThrow(expect.objectContaining({ code: 'INVALID_TABLE_TRANSITION', statusCode: 409 }));
  });

  test('rejects unknown statuses even when force is requested', () => {
    expect(() => assertTransition('available', 'unknown', { force: true }))
      .toThrow(expect.objectContaining({ code: 'INVALID_TABLE_STATUS', statusCode: 400 }));
  });
});
