/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  await knex('badge').del();

  const levels = await knex('level').orderBy('level_number', 'asc');

  // Level badges - one per level
  const levelBadges = levels.map((level) => ({
    badge_type: 'level',
    badge_name: `Level ${level.level_number} - ${level.level_name}`,
    badge_description: `Awarded for completing all criteria in Level ${level.level_number} (${level.level_name}).`,
    badge_image_url: `/badges/level-${level.level_number}.png`,
    level_id: level.id,
    distance_metres: null,
    is_active: true,
  }));

  // Distance badges - only available at Level 8
  const distanceBadges = [
    {
      badge_type: 'distance',
      badge_name: '25m Distance Badge',
      badge_description: 'Awarded for swimming 25 metres continuously.',
      badge_image_url: '/badges/distance-25m.png',
      level_id: null,
      distance_metres: 25,
      is_active: true,
    },
    {
      badge_type: 'distance',
      badge_name: '50m Distance Badge',
      badge_description: 'Awarded for swimming 50 metres continuously.',
      badge_image_url: '/badges/distance-50m.png',
      level_id: null,
      distance_metres: 50,
      is_active: true,
    },
    {
      badge_type: 'distance',
      badge_name: '100m Distance Badge',
      badge_description: 'Awarded for swimming 100 metres continuously.',
      badge_image_url: '/badges/distance-100m.png',
      level_id: null,
      distance_metres: 100,
      is_active: true,
    },
    {
      badge_type: 'distance',
      badge_name: '200m Distance Badge',
      badge_description: 'Awarded for swimming 200 metres continuously.',
      badge_image_url: '/badges/distance-200m.png',
      level_id: null,
      distance_metres: 200,
      is_active: true,
    },
  ];

  await knex('badge').insert([...levelBadges, ...distanceBadges]);
};
