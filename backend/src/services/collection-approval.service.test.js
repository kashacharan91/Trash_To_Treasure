const { awardCollectionPoints } = require('./collection-approval.service');

describe('awardCollectionPoints', () => {
  const client = { query: jest.fn() };
  const originalPointsPerKg = process.env.POINTS_PER_KG_PLASTIC;

  beforeEach(() => {
    client.query.mockReset();
    process.env.POINTS_PER_KG_PLASTIC = '10';
  });

  afterAll(() => {
    if (originalPointsPerKg === undefined) {
      delete process.env.POINTS_PER_KG_PLASTIC;
    } else {
      process.env.POINTS_PER_KG_PLASTIC = originalPointsPerKg;
    }
  });

  test('credits points, records a transaction, and awards newly eligible badges', async () => {
    const badge = {
      badge_type: 'first_verified_collection',
      badge_name: 'First Approved Collection',
      description: 'Logged your first collection.',
      icon_url: '♻️',
      earned_at: new Date(),
    };
    client.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ collections: '1', kilograms: '5' }] })
      .mockResolvedValueOnce({ rows: [badge] });

    const result = await awardCollectionPoints(client, {
      user_id: 'user-1',
      plastic_type: 'PET',
      weight_kg: '5',
    });

    expect(result).toEqual({ pointsAwarded: 50, unlockedBadges: [badge] });
    expect(client.query.mock.calls[0][1]).toEqual([50, '5', 'user-1']);
    expect(client.query.mock.calls[1][0]).toContain('INSERT INTO transactions');
    expect(client.query.mock.calls[2][0]).toContain("status = 'verified'");
    expect(client.query.mock.calls[3][0]).toContain('ON CONFLICT (user_id, badge_type) DO NOTHING');
  });
});
