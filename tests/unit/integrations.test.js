const AppError = require('../../src/utils/AppError');
const { publish } = require('../../src/config/mqtt');
const razorpay = require('../../src/services/payment/razorpay.service');
const ai = require('../../src/services/ai/ai.service');

describe('external integrations fail explicitly when unconfigured', () => {
  test('MQTT publish does not report success without a connected broker', async () => {
    await expect(publish('restaurant/test/table/test/command', { command: 'restart' }))
      .rejects.toMatchObject({ code: 'MQTT_UNAVAILABLE', statusCode: 503 });
  });

  test('Razorpay order creation does not fabricate a provider order', async () => {
    expect.assertions(2);
    try {
      await razorpay.createOrder({ amount: 1000, receipt: 'test-order' });
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error).toMatchObject({ code: 'PAYMENT_PROVIDER_UNAVAILABLE', statusCode: 503 });
    }
  });

  test('AI analysis does not fabricate an answer without a provider key', async () => {
    await expect(ai.ask('507f1f77bcf86cd799439011', 'Which table has most requests?'))
      .rejects.toMatchObject({ code: 'AI_PROVIDER_UNAVAILABLE', statusCode: 503 });
  });
});
