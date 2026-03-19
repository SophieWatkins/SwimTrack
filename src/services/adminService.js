const db = require('../config/database');
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');

const getDashboardStats = async () => {
  const [
    totalParents,
    totalChildren,
    totalInstructors,
    activeEnrolments,
    currentTerm,
    pendingPayments,
    waitingListCount,
  ] = await Promise.all([
    db('parent').count('* as count').first(),
    db('child').where('status', '!=', 'deactivated').count('* as count').first(),
    db('instructor').count('* as count').first(),
    db('enrolment').where('enrolment_status', 'confirmed').count('* as count').first(),
    db('term').where({ is_current: true }).first(),
    db('payment').where({ status: 'pending' }).count('* as count').first(),
    db('waiting_list').where({ status: 'waiting' }).count('* as count').first(),
  ]);

  return {
    total_parents: parseInt(totalParents.count),
    total_children: parseInt(totalChildren.count),
    total_instructors: parseInt(totalInstructors.count),
    active_enrolments: parseInt(activeEnrolments.count),
    current_term: currentTerm
      ? { term_id: currentTerm.id, term_name: currentTerm.term_name, status: currentTerm.status }
      : null,
    pending_payments: parseInt(pendingPayments.count),
    waiting_list_count: parseInt(waitingListCount.count),
  };
};

const createInstructor = async (adminId, data) => {
  const existing = await db('user').where({ email: data.email.toLowerCase() }).first();
  if (existing) {
    throw new AppError('An account with this email already exists.', 422, 'EMAIL_ALREADY_EXISTS', 'email');
  }

  const password_hash = await bcrypt.hash(data.password, 12);
  const role = data.access_level === 'senior_instructor' ? 'senior_instructor' : 'instructor';

  const [user] = await db('user')
    .insert({
      email: data.email.toLowerCase(),
      password_hash,
      role,
      account_status: 'active',
      email_verified: true,
    })
    .returning('*');

  const admin = await db('admin').where({ user_id: adminId }).first();

  const [instructor] = await db('instructor')
    .insert({
      user_id: user.id,
      first_name: data.first_name,
      last_name: data.last_name,
      display_name: data.display_name,
      access_level: data.access_level || 'instructor',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  return {
    instructor_id: instructor.id,
    first_name: instructor.first_name,
    last_name: instructor.last_name,
    display_name: instructor.display_name,
    email: user.email,
    access_level: instructor.access_level,
    created_at: instructor.created_at,
  };
};

const getInstructors = async () => {
  const instructors = await db('instructor')
    .join('user', 'instructor.user_id', 'user.id')
    .select(
      'instructor.*',
      'user.email',
      'user.account_status',
      'user.last_login_at'
    )
    .orderBy('instructor.first_name');

  return instructors.map((i) => ({
    instructor_id: i.id,
    first_name: i.first_name,
    last_name: i.last_name,
    display_name: i.display_name,
    email: i.email,
    access_level: i.access_level,
    account_status: i.account_status,
    last_login_at: i.last_login_at,
    created_at: i.created_at,
  }));
};

const getAuditLog = async ({ page = 1, perPage = 50, entityType, actorType }) => {
  let query = db('audit_log').orderBy('created_at', 'desc');

  if (entityType) query = query.where({ entity_type: entityType });
  if (actorType) query = query.where({ actor_type: actorType });

  const total = await query.clone().count('* as count').first();
  const logs = await query.limit(perPage).offset((page - 1) * perPage);

  return {
    logs: logs.map((l) => ({
      audit_log_id: l.id,
      actor_type: l.actor_type,
      actor_id: l.actor_id,
      action: l.action,
      entity_type: l.entity_type,
      entity_id: l.entity_id,
      before_state: l.before_state,
      after_state: l.after_state,
      ip_address: l.ip_address,
      created_at: l.created_at,
    })),
    total: parseInt(total.count),
    page,
    per_page: perPage,
  };
};

const getAllPupils = async ({ level_id, status, search } = {}) => {
  let query = db('child')
    .join('parent', 'child.parent_id', 'parent.id')
    .join('user', 'parent.user_id', 'user.id')
    .leftJoin('level', 'child.current_level_id', 'level.id')
    .select(
      'child.*',
      'parent.first_name as parent_first_name',
      'parent.last_name as parent_last_name',
      'user.email as parent_email',
      'level.level_number',
      'level.level_name'
    );

  if (level_id) query = query.where('child.current_level_id', level_id);
  if (status) query = query.where('child.status', status);
  if (search) {
    query = query.where(function () {
      this.whereILike('child.first_name', `%${search}%`)
        .orWhereILike('child.last_name', `%${search}%`);
    });
  }

  const children = await query.orderBy('child.last_name');

  return children.map((c) => ({
    child_id: c.id,
    first_name: c.first_name,
    last_name: c.last_name,
    date_of_birth: c.date_of_birth,
    status: c.status,
    level: c.level_number ? { level_number: c.level_number, level_name: c.level_name } : null,
    parent: {
      name: `${c.parent_first_name} ${c.parent_last_name}`,
      email: c.parent_email,
    },
  }));
};

module.exports = {
  getDashboardStats,
  createInstructor,
  getInstructors,
  getAuditLog,
  getAllPupils,
};
