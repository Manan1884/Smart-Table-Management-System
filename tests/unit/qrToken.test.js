const Table = require('../../src/models/Table');
const AuditLog = require('../../src/models/AuditLog');
const { hashToken } = require('../../src/utils/ids');
const tableService = require('../../src/services/table/table.service');

describe('table QR credentials', () => {
  test('hashes QR tokens deterministically without exposing their original value', () => {
    const token = 'a'.repeat(48);
    expect(hashToken(token)).toMatch(/^[a-f\d]{64}$/);
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toBe(token);
    expect(Table.schema.path('qrTokenHash').options.select).toBe(false);
  });

  test('new table response returns a QR token but never its stored hash', async () => {
    const token = 'b'.repeat(48);
    const create = jest.spyOn(Table, 'create').mockResolvedValue({
      toObject: () => ({ _id: '507f1f77bcf86cd799439011', number: 'A1', qrTokenHash: hashToken(token) })
    });
    const audit = jest.spyOn(AuditLog, 'create').mockResolvedValue({});

    try {
      const result = await tableService.create('507f1f77bcf86cd799439012', { number: 'A1', capacity: 2 });
      expect(result.qrToken).toHaveLength(48);
      expect(result.qrTokenHash).toBeUndefined();
      expect(result._id).toBe('507f1f77bcf86cd799439011');
      expect(create).toHaveBeenCalledWith(expect.objectContaining({
        qrTokenHash: expect.stringMatching(/^[a-f\d]{64}$/)
      }));
      expect(audit).toHaveBeenCalledWith(expect.objectContaining({ action: 'table.created' }));
    } finally {
      create.mockRestore();
      audit.mockRestore();
    }
  });
});
