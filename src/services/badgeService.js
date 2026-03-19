const db = require('../config/database');
const AppError = require('../utils/AppError');
const { TOTAL_LEVELS } = require('../utils/constants');
const notificationService = require('./notificationService');

const getChildBadges = async (childId) => {
  const child = await db('child')
    .join('level', 'child.current_level_id', 'level.id')
    .where('child.id', childId)
    .select('child.*', 'level.level_number')
    .first();

  if (!child) throw new AppError('Child not found.', 404, 'NOT_FOUND');

  // Get awarded badges
  const awarded = await db('child_badge')
    .join('badge', 'child_badge.badge_id', 'badge.id')
    .leftJoin('term', 'child_badge.term_id', 'term.id')
    .where('child_badge.child_id', childId)
    .select('child_badge.*', 'badge.*', 'term.term_name', 'child_badge.id as child_badge_id')
    .orderBy('child_badge.awarded_at', 'asc');

  const levelBadges = awarded
    .filter((b) => b.badge_type === 'level')
    .map((b) => ({
      child_badge_id: b.child_badge_id,
      badge: {
        badge_id: b.badge_id,
        badge_type: b.badge_type,
        badge_name: b.badge_name,
        badge_description: b.badge_description,
        badge_image_url: b.badge_image_url,
        level_number: null, // would need level join
      },
      awarded_at: b.awarded_at,
      term_name: b.term_name,
      awarded_by_system: b.awarded_by_system,
    }));

  const distanceBadges = awarded
    .filter((b) => b.badge_type === 'distance')
    .map((b) => ({
      child_badge_id: b.child_badge_id,
      badge: {
        badge_id: b.badge_id,
        badge_type: b.badge_type,
        badge_name: b.badge_name,
        badge_description: b.badge_description,
        badge_image_url: b.badge_image_url,
        distance_metres: b.distance_metres,
      },
      awarded_at: b.awarded_at,
      term_name: b.term_name,
    }));

  // Get locked badges
  const awardedBadgeIds = awarded.map((b) => b.badge_id);
  const allBadges = await db('badge').where({ is_active: true });

  const lockedLevelBadges = allBadges
    .filter((b) => b.badge_type === 'level' && !awardedBadgeIds.includes(b.id))
    .map((b) => ({
      badge_name: b.badge_name,
      badge_image_url: b.badge_image_url,
    }));

  const lockedDistanceBadges = allBadges
    .filter((b) => b.badge_type === 'distance' && !awardedBadgeIds.includes(b.id))
    .map((b) => ({
      distance_metres: b.distance_metres,
      badge_name: b.badge_name,
      badge_image_url: b.badge_image_url,
      available_at_level: TOTAL_LEVELS,
    }));

  return {
    child_id: childId,
    child_name: `${child.first_name} ${child.last_name}`,
    level_badges: levelBadges,
    distance_badges: distanceBadges,
    locked_level_badges: lockedLevelBadges,
    locked_distance_badges: lockedDistanceBadges,
  };
};

const awardDistanceBadge = async (childId, instructorId, data) => {
  const { badge_id, term_id } = data;

  const child = await db('child')
    .join('level', 'child.current_level_id', 'level.id')
    .where('child.id', childId)
    .select('child.*', 'level.level_number')
    .first();

  if (!child) throw new AppError('Child not found.', 404, 'NOT_FOUND');

  // Distance badges require Level 8
  const badge = await db('badge').where({ id: badge_id }).first();
  if (!badge) throw new AppError('Badge not found.', 404, 'NOT_FOUND');

  if (badge.badge_type === 'distance' && child.level_number < TOTAL_LEVELS) {
    const err = new AppError(
      'Distance badges can only be awarded to children at Level 8.',
      422,
      'DISTANCE_BADGE_NOT_ELIGIBLE'
    );
    err.meta = { child_current_level: child.level_number, required_level: TOTAL_LEVELS };
    throw err;
  }

  // Check not already awarded
  const existing = await db('child_badge')
    .where({ child_id: childId, badge_id })
    .first();
  if (existing) {
    throw new AppError(
      `The ${badge.badge_name} has already been awarded to this child.`,
      409,
      'BADGE_ALREADY_AWARDED'
    );
  }

  const [childBadge] = await db('child_badge')
    .insert({
      child_id: childId,
      badge_id,
      awarded_by_instructor_id: instructorId,
      awarded_by_system: false,
      term_id,
    })
    .returning('*');

  // Notify parent
  const parent = await db('parent').where({ id: child.parent_id }).first();
  await notificationService.createNotification({
    recipientType: 'parent',
    recipientId: parent.id,
    notificationCode: 'N-036',
    title: `${child.first_name} earned the ${badge.badge_name}!`,
    body: `${child.first_name} has been awarded the ${badge.badge_name}.`,
    relatedEntityType: 'CHILD_BADGE',
    relatedEntityId: childBadge.id,
  });

  return {
    child_badge_id: childBadge.id,
    child_name: `${child.first_name} ${child.last_name}`,
    badge: {
      badge_id: badge.id,
      badge_type: badge.badge_type,
      badge_name: badge.badge_name,
      distance_metres: badge.distance_metres,
    },
    awarded_at: childBadge.awarded_at,
    awarded_by_instructor_id: instructorId,
  };
};

module.exports = { getChildBadges, awardDistanceBadge };
