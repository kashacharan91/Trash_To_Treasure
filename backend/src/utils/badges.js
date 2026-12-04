const BADGES = [
  {
    type: 'first_verified_collection',
    name: 'First Approved Collection',
    description: 'Logged your first collection report; eligibility is based on the details you reported.',
    icon: '♻️',
    qualifies: ({ collections }) => collections >= 1,
  },
  {
    type: 'verified_10_kg',
    name: '10 kg Reported',
    description: 'Reported at least 10 kg of plastic in approved collections.',
    icon: '🌱',
    qualifies: ({ kilograms }) => kilograms >= 10,
  },
  {
    type: 'verified_50_kg',
    name: '50 kg Reported',
    description: 'Reported at least 50 kg of plastic in approved collections.',
    icon: '🌍',
    qualifies: ({ kilograms }) => kilograms >= 50,
  },
];

function getEarnedBadges({ collections = 0, kilograms = 0 }) {
  const progress = {
    collections: Number(collections) || 0,
    kilograms: Number(kilograms) || 0,
  };

  return BADGES.filter((badge) => badge.qualifies(progress)).map(
    ({ qualifies, ...badge }) => badge
  );
}

module.exports = { getEarnedBadges };
