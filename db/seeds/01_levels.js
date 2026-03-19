/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  await knex('level').del();

  await knex('level').insert([
    {
      level_number: 1,
      level_name: 'Duckling',
      description: 'Introduction to water confidence. Children learn to enter and exit the pool safely, blow bubbles, and float with support.',
      age_guidance_min: 4,
      age_guidance_max: 5,
      is_final_level: false,
    },
    {
      level_number: 2,
      level_name: 'Turtle',
      description: 'Building water confidence. Children learn to float independently, kick on front and back, and submerge face.',
      age_guidance_min: 4,
      age_guidance_max: 6,
      is_final_level: false,
    },
    {
      level_number: 3,
      level_name: 'Seahorse',
      description: 'Introduction to strokes. Children learn front crawl arms, backstroke legs, and treading water basics.',
      age_guidance_min: 5,
      age_guidance_max: 7,
      is_final_level: false,
    },
    {
      level_number: 4,
      level_name: 'Starfish',
      description: 'Developing strokes. Children refine front crawl, develop backstroke, and swim 10m unaided.',
      age_guidance_min: 5,
      age_guidance_max: 8,
      is_final_level: false,
    },
    {
      level_number: 5,
      level_name: 'Dolphin',
      description: 'Stroke technique. Children swim 25m front crawl, develop breaststroke, and learn basic diving.',
      age_guidance_min: 6,
      age_guidance_max: 9,
      is_final_level: false,
    },
    {
      level_number: 6,
      level_name: 'Shark',
      description: 'Stroke refinement. Children swim 50m using two strokes, learn butterfly kick, and improve starts and turns.',
      age_guidance_min: 7,
      age_guidance_max: 10,
      is_final_level: false,
    },
    {
      level_number: 7,
      level_name: 'Swordfish',
      description: 'Advanced skills. Children swim 100m using multiple strokes, develop butterfly, and learn competitive turns.',
      age_guidance_min: 8,
      age_guidance_max: 11,
      is_final_level: false,
    },
    {
      level_number: 8,
      level_name: 'Orca',
      description: 'Excellence level. Children master all four strokes over distance, develop personal survival skills, and are prepared for squad swimming.',
      age_guidance_min: 9,
      age_guidance_max: 11,
      is_final_level: true,
    },
  ]);
};
