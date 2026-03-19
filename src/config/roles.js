const ROLES = {
  PARENT: 'parent',
  INSTRUCTOR: 'instructor',
  SENIOR_INSTRUCTOR: 'senior_instructor',
  ADMIN: 'admin',
};

const PERMISSIONS = {
  // Parent permissions
  'parent:read_own_profile': [ROLES.PARENT, ROLES.ADMIN],
  'parent:update_own_profile': [ROLES.PARENT],
  'parent:read_own_children': [ROLES.PARENT, ROLES.ADMIN],
  'parent:manage_children': [ROLES.PARENT],
  'parent:manage_cards': [ROLES.PARENT],
  'parent:make_payment': [ROLES.PARENT],
  'parent:read_notifications': [ROLES.PARENT],
  'parent:respond_level_up': [ROLES.PARENT],
  'parent:submit_slot_preference': [ROLES.PARENT],
  'parent:respond_waiting_list': [ROLES.PARENT],

  // Instructor permissions
  'instructor:read_own_classes': [ROLES.INSTRUCTOR, ROLES.SENIOR_INSTRUCTOR, ROLES.ADMIN],
  'instructor:update_assessment': [ROLES.INSTRUCTOR, ROLES.SENIOR_INSTRUCTOR],
  'instructor:submit_report': [ROLES.INSTRUCTOR, ROLES.SENIOR_INSTRUCTOR],
  'instructor:create_level_up_request': [ROLES.INSTRUCTOR, ROLES.SENIOR_INSTRUCTOR],
  'instructor:award_badge': [ROLES.INSTRUCTOR, ROLES.SENIOR_INSTRUCTOR],

  // Admin permissions
  'admin:manage_terms': [ROLES.ADMIN],
  'admin:manage_classes': [ROLES.ADMIN],
  'admin:manage_instructors': [ROLES.ADMIN],
  'admin:manage_pupils': [ROLES.ADMIN],
  'admin:view_dashboard': [ROLES.ADMIN],
  'admin:view_audit_log': [ROLES.ADMIN],
  'admin:manage_waiting_list': [ROLES.ADMIN],
  'admin:amend_reports': [ROLES.ADMIN],
  'admin:manage_settings': [ROLES.ADMIN],
  'admin:manage_payments': [ROLES.ADMIN],
};

module.exports = { ROLES, PERMISSIONS };
