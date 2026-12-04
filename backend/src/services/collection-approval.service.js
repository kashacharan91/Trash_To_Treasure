const { v4: uuidv4 } = require('uuid');
const { getEarnedBadges } = require('../utils/badges');

async function awardCollectionPoints(client, submission) {
  const pointsPerKg = Number(process.env.POINTS_PER_KG_PLASTIC) || 10;
  const pointsAwarded = Math.round(Number(submission.weight_kg) * pointsPerKg);

  await client.query(
    `UPDATE users
     SET current_points = COALESCE(current_points, 0) + $1,
         total_points_earned = COALESCE(total_points_earned, 0) + $1,
         total_plastic_kg = COALESCE(total_plastic_kg, 0) + $2,
         submissions_count = COALESCE(submissions_count, 0) + 1,
         updated_at = NOW()
     WHERE id = $3`,
    [pointsAwarded, submission.weight_kg, submission.user_id]
  );
  await client.query(
    `INSERT INTO transactions
     (id, user_id, points_transacted, transaction_type, reference_type, description)
     VALUES ($1, $2, $3, 'credit', 'verified_collection', $4)`,
    [
      uuidv4(),
      submission.user_id,
      pointsAwarded,
      `Approved report: ${submission.weight_kg} kg of ${submission.plastic_type}`,
    ]
  );

  const totals = await client.query(
    `SELECT COUNT(*) AS collections, COALESCE(SUM(weight_kg), 0) AS kilograms
     FROM collection_submissions
     WHERE user_id = $1 AND status = 'verified'`,
    [submission.user_id]
  );
  const eligibleBadges = getEarnedBadges({
    collections: totals.rows[0].collections,
    kilograms: totals.rows[0].kilograms,
  });
  const unlockedBadges = [];

  for (const badge of eligibleBadges) {
    const inserted = await client.query(
      `INSERT INTO user_badges (id, user_id, badge_type, badge_name, description, icon_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, badge_type) DO NOTHING
       RETURNING badge_type, badge_name, description, icon_url, earned_at`,
      [uuidv4(), submission.user_id, badge.type, badge.name, badge.description, badge.icon]
    );
    unlockedBadges.push(...inserted.rows);
  }

  return { pointsAwarded, unlockedBadges };
}

module.exports = { awardCollectionPoints };
