const { getEarnedBadges } = require('./badges');

describe('getEarnedBadges', () => {
  test('does not award badges without verified collections', () => {
    expect(getEarnedBadges({ collections: 0, kilograms: 0 })).toEqual([]);
  });

  test('awards thresholds using verified collection totals', () => {
    expect(getEarnedBadges({ collections: 2, kilograms: 10 }).map((badge) => badge.type))
      .toEqual(['first_verified_collection', 'verified_10_kg']);
    expect(getEarnedBadges({ collections: 8, kilograms: 50 }).map((badge) => badge.type))
      .toEqual(['first_verified_collection', 'verified_10_kg', 'verified_50_kg']);
  });
});
