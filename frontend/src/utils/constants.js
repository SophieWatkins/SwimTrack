export const MAX_CHILDREN_PER_PARENT = 6;
export const MIN_CHILD_AGE = 4;
export const MAX_CHILD_AGE = 11;
export const LESSONS_PER_TERM = 10;
export const CRITERIA_PER_LEVEL = 8;
export const TOTAL_LEVELS = 8;
export const BLOCK_PAYMENT_PENCE = 6000;
export const BLOCK_PAYMENT_DISPLAY = '60.00';
export const CURRENCY = 'GBP';
export const MAX_SAVED_CARDS = 3;
export const SLOT_PREFERENCES_COUNT = 3;
export const WAITING_LIST_ACCEPTANCE_DAYS = 7;

export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

export const PASSWORD_REQUIREMENTS = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'One number', test: (v) => /\d/.test(v) },
  { label: 'One special character', test: (v) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(v) },
];

export const DAYS_OF_WEEK = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
];

export const ASSESSMENT_STATUS = {
  NOT_YET_ASSESSED: 'not_yet_assessed',
  IN_PROGRESS: 'in_progress',
  ACHIEVED: 'achieved',
};

export const PROGRESS_RATING_LABELS = {
  excellent: 'Excellent',
  very_good: 'Very Good',
  good: 'Good',
  satisfactory: 'Satisfactory',
  needs_improvement: 'Needs Improvement',
};

export const LEVEL_NAMES = [
  'Duckling', 'Turtle', 'Penguin', 'Starfish',
  'Dolphin', 'Shark', 'Whale', 'Orca',
];
