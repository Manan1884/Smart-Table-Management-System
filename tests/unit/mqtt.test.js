const topics = require('../../src/mqtt/mqtt.topics');
const { decide } = require('../../src/services/occupancy/occupancyDecision.service');

describe('MQTT topic and occupancy contracts', () => {
  test('parses only supported ObjectId-based device topics', () => {
    expect(topics.parse('restaurant/507f1f77bcf86cd799439011/table/507f1f77bcf86cd799439012/occupancy'))
      .toEqual({
        restaurantId: '507f1f77bcf86cd799439011',
        tableId: '507f1f77bcf86cd799439012',
        eventType: 'occupancy'
      });
    expect(topics.parse('restaurant/demo/table/table-1/occupancy')).toBeNull();
    expect(() => topics.tableTopic('demo', 'table-1', 'command')).toThrow();
  });

  test('validates occupancy sensor payloads and flags low confidence without discarding the event', () => {
    const result = decide({ occupied: true, confidence: 0.2, sensorType: 'PIR', timestamp: '2026-10-09T12:00:00Z' });
    expect(result).toMatchObject({ occupied: true, confidence: 0.2, sensorType: 'PIR', requiresReview: true });
    expect(result.occurredAt.toISOString()).toBe('2026-10-09T12:00:00.000Z');
    expect(() => decide({ occupied: 'yes' })).toThrow('boolean');
    expect(() => decide({ occupied: false, confidence: 1.2 })).toThrow('between 0 and 1');
  });
});
