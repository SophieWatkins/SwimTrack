const db = require('../config/database');
const logger = require('../config/logger');

const createAuditLog = async ({
  actorType,
  actorId,
  action,
  entityType,
  entityId,
  beforeState = null,
  afterState = null,
  ipAddress = null,
}) => {
  try {
    await db('audit_log').insert({
      actor_type: actorType,
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      before_state: beforeState ? JSON.stringify(beforeState) : null,
      after_state: afterState ? JSON.stringify(afterState) : null,
      ip_address: ipAddress,
    });
  } catch (err) {
    logger.error('Failed to create audit log entry:', err);
  }
};

module.exports = { createAuditLog };
