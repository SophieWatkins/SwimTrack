/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  await knex('assessment_criteria').del();

  const levels = await knex('level').orderBy('level_number', 'asc');

  const criteriaByLevel = {
    1: [
      { criteria_number: 1, criteria_name: 'Enter pool safely', criteria_description: 'Can enter the pool using steps or sitting entry with assistance.' },
      { criteria_number: 2, criteria_name: 'Exit pool safely', criteria_description: 'Can exit the pool using steps or side of pool with assistance.' },
      { criteria_number: 3, criteria_name: 'Blow bubbles', criteria_description: 'Can blow bubbles at the water surface with face partially submerged.' },
      { criteria_number: 4, criteria_name: 'Float with support', criteria_description: 'Can float on front and back with instructor or float support.' },
      { criteria_number: 5, criteria_name: 'Kick with support', criteria_description: 'Can kick legs on front and back while holding a float or rail.' },
      { criteria_number: 6, criteria_name: 'Submerge mouth', criteria_description: 'Can submerge mouth and blow bubbles underwater briefly.' },
      { criteria_number: 7, criteria_name: 'Move through water', criteria_description: 'Can move through the water with support for 5 metres.' },
      { criteria_number: 8, criteria_name: 'Water confidence', criteria_description: 'Demonstrates comfort and confidence in shallow water through play.' },
    ],
    2: [
      { criteria_number: 1, criteria_name: 'Float independently', criteria_description: 'Can float on front and back without support for 5 seconds.' },
      { criteria_number: 2, criteria_name: 'Kick on front', criteria_description: 'Can kick on front with a float for 5 metres with streamlined body.' },
      { criteria_number: 3, criteria_name: 'Kick on back', criteria_description: 'Can kick on back for 5 metres with ears in the water.' },
      { criteria_number: 4, criteria_name: 'Submerge face', criteria_description: 'Can fully submerge face and open eyes underwater.' },
      { criteria_number: 5, criteria_name: 'Push and glide', criteria_description: 'Can push off the wall and glide on front and back for 2 metres.' },
      { criteria_number: 6, criteria_name: 'Retrieve object', criteria_description: 'Can retrieve an object from shoulder-depth water.' },
      { criteria_number: 7, criteria_name: 'Tread water', criteria_description: 'Can tread water for 10 seconds with support if needed.' },
      { criteria_number: 8, criteria_name: 'Swim 5m unaided', criteria_description: 'Can swim 5 metres using any stroke without a float.' },
    ],
    3: [
      { criteria_number: 1, criteria_name: 'Front crawl arms', criteria_description: 'Can perform front crawl arm action with correct hand entry and pull.' },
      { criteria_number: 2, criteria_name: 'Backstroke legs', criteria_description: 'Can perform backstroke kick with straight legs from the hip.' },
      { criteria_number: 3, criteria_name: 'Tread water 30s', criteria_description: 'Can tread water for 30 seconds without support.' },
      { criteria_number: 4, criteria_name: 'Swim 10m front', criteria_description: 'Can swim 10 metres on front using arms and legs.' },
      { criteria_number: 5, criteria_name: 'Swim 10m back', criteria_description: 'Can swim 10 metres on back using arms and legs.' },
      { criteria_number: 6, criteria_name: 'Push and glide streamline', criteria_description: 'Can push and glide in a streamlined position for 5 metres.' },
      { criteria_number: 7, criteria_name: 'Breathe to side', criteria_description: 'Can turn head to breathe while swimming on front.' },
      { criteria_number: 8, criteria_name: 'Surface dive', criteria_description: 'Can perform a basic surface dive to retrieve an object.' },
    ],
    4: [
      { criteria_number: 1, criteria_name: 'Front crawl 15m', criteria_description: 'Can swim 15 metres front crawl with bilateral breathing.' },
      { criteria_number: 2, criteria_name: 'Backstroke 15m', criteria_description: 'Can swim 15 metres backstroke with correct arm technique.' },
      { criteria_number: 3, criteria_name: 'Breaststroke kick intro', criteria_description: 'Can demonstrate breaststroke kick action at the wall.' },
      { criteria_number: 4, criteria_name: 'Sculling', criteria_description: 'Can scull on back for 5 metres maintaining position.' },
      { criteria_number: 5, criteria_name: 'Mushroom float', criteria_description: 'Can perform a mushroom float for 10 seconds.' },
      { criteria_number: 6, criteria_name: 'Enter deep water', criteria_description: 'Can jump into deep water and swim to the side.' },
      { criteria_number: 7, criteria_name: 'Tread water 1min', criteria_description: 'Can tread water for 1 minute without support.' },
      { criteria_number: 8, criteria_name: 'Swim 25m any stroke', criteria_description: 'Can swim 25 metres continuously using any stroke.' },
    ],
    5: [
      { criteria_number: 1, criteria_name: 'Front crawl 25m', criteria_description: 'Can swim 25 metres front crawl with correct technique and breathing.' },
      { criteria_number: 2, criteria_name: 'Backstroke 25m', criteria_description: 'Can swim 25 metres backstroke with correct technique.' },
      { criteria_number: 3, criteria_name: 'Breaststroke 15m', criteria_description: 'Can swim 15 metres breaststroke with correct timing.' },
      { criteria_number: 4, criteria_name: 'Butterfly kick', criteria_description: 'Can perform dolphin kick on front and back for 10 metres.' },
      { criteria_number: 5, criteria_name: 'Dive from poolside', criteria_description: 'Can perform a controlled dive from the poolside.' },
      { criteria_number: 6, criteria_name: 'Tumble turn intro', criteria_description: 'Can perform a basic somersault at the wall.' },
      { criteria_number: 7, criteria_name: 'Swim 50m continuous', criteria_description: 'Can swim 50 metres continuously mixing strokes.' },
      { criteria_number: 8, criteria_name: 'Personal survival', criteria_description: 'Can swim in clothes for 10 metres and climb out unaided.' },
    ],
    6: [
      { criteria_number: 1, criteria_name: 'Front crawl 50m', criteria_description: 'Can swim 50 metres front crawl with consistent technique.' },
      { criteria_number: 2, criteria_name: 'Backstroke 50m', criteria_description: 'Can swim 50 metres backstroke with correct technique.' },
      { criteria_number: 3, criteria_name: 'Breaststroke 25m', criteria_description: 'Can swim 25 metres breaststroke with correct timing and glide.' },
      { criteria_number: 4, criteria_name: 'Butterfly kick 25m', criteria_description: 'Can perform dolphin kick for 25 metres maintaining rhythm.' },
      { criteria_number: 5, criteria_name: 'Racing dive', criteria_description: 'Can perform a racing dive from the block or poolside.' },
      { criteria_number: 6, criteria_name: 'Tumble turn', criteria_description: 'Can perform a front crawl tumble turn.' },
      { criteria_number: 7, criteria_name: 'IM awareness', criteria_description: 'Can swim all four strokes demonstrating basic technique.' },
      { criteria_number: 8, criteria_name: 'Swim 100m mixed', criteria_description: 'Can swim 100 metres mixing at least two strokes.' },
    ],
    7: [
      { criteria_number: 1, criteria_name: 'Front crawl 100m', criteria_description: 'Can swim 100 metres front crawl maintaining technique.' },
      { criteria_number: 2, criteria_name: 'Backstroke 100m', criteria_description: 'Can swim 100 metres backstroke maintaining technique.' },
      { criteria_number: 3, criteria_name: 'Breaststroke 50m', criteria_description: 'Can swim 50 metres breaststroke with correct technique.' },
      { criteria_number: 4, criteria_name: 'Butterfly 25m', criteria_description: 'Can swim 25 metres butterfly with correct arm and leg action.' },
      { criteria_number: 5, criteria_name: 'Competitive turns', criteria_description: 'Can perform correct turns for all four strokes.' },
      { criteria_number: 6, criteria_name: 'IM 100m', criteria_description: 'Can swim 100m Individual Medley (25m each stroke in order).' },
      { criteria_number: 7, criteria_name: 'Sprint technique', criteria_description: 'Can demonstrate sprint technique over 25 metres.' },
      { criteria_number: 8, criteria_name: 'Endurance 200m', criteria_description: 'Can swim 200 metres continuously maintaining form.' },
    ],
    8: [
      { criteria_number: 1, criteria_name: 'Front crawl mastery', criteria_description: 'Demonstrates efficient front crawl over 200m with bilateral breathing.' },
      { criteria_number: 2, criteria_name: 'Backstroke mastery', criteria_description: 'Demonstrates efficient backstroke over 200m maintaining stroke count.' },
      { criteria_number: 3, criteria_name: 'Breaststroke mastery', criteria_description: 'Demonstrates efficient breaststroke over 100m with correct timing.' },
      { criteria_number: 4, criteria_name: 'Butterfly mastery', criteria_description: 'Demonstrates efficient butterfly over 50m with correct undulation.' },
      { criteria_number: 5, criteria_name: 'IM 200m', criteria_description: 'Can swim 200m Individual Medley with legal transitions.' },
      { criteria_number: 6, criteria_name: 'Race starts and turns', criteria_description: 'Can perform competition-standard starts and turns for all strokes.' },
      { criteria_number: 7, criteria_name: 'Personal survival advanced', criteria_description: 'Can complete survival sequence: swim 100m clothed, tread water 3 min, HELP position.' },
      { criteria_number: 8, criteria_name: 'Squad ready', criteria_description: 'Demonstrates fitness, discipline, and technique suitable for competitive squad entry.' },
    ],
  };

  const rows = [];
  for (const level of levels) {
    const criteria = criteriaByLevel[level.level_number];
    if (!criteria) continue;
    for (const c of criteria) {
      rows.push({
        level_id: level.id,
        criteria_number: c.criteria_number,
        criteria_name: c.criteria_name,
        criteria_description: c.criteria_description,
        is_active: true,
      });
    }
  }

  await knex('assessment_criteria').insert(rows);
};
