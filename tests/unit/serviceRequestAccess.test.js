const ServiceRequest = require('../../src/models/ServiceRequest');
const serviceRequestService = require('../../src/services/serviceRequests/serviceRequest.service');

describe('service request list scoping', () => {
  afterEach(() => jest.restoreAllMocks());

  test('waiters only query requests assigned to their own account', async () => {
    const chain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([])
    };
    jest.spyOn(ServiceRequest, 'find').mockReturnValue(chain);
    jest.spyOn(ServiceRequest, 'countDocuments').mockResolvedValue(0);

    await serviceRequestService.list(
      '507f1f77bcf86cd799439011',
      { page: 1, limit: 25 },
      { role: 'waiter', _id: '507f1f77bcf86cd799439012' }
    );

    expect(ServiceRequest.find).toHaveBeenCalledWith({
      restaurantId: '507f1f77bcf86cd799439011',
      waiterId: '507f1f77bcf86cd799439012'
    });
  });

  test('manager queries remain scoped to their restaurant without waiter filtering', async () => {
    const chain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([])
    };
    jest.spyOn(ServiceRequest, 'find').mockReturnValue(chain);
    jest.spyOn(ServiceRequest, 'countDocuments').mockResolvedValue(0);

    await serviceRequestService.list(
      '507f1f77bcf86cd799439011',
      { status: 'open', page: 1, limit: 25 },
      { role: 'manager', _id: '507f1f77bcf86cd799439012' }
    );

    expect(ServiceRequest.find).toHaveBeenCalledWith({
      restaurantId: '507f1f77bcf86cd799439011',
      status: 'open'
    });
  });
});
