const adminService = require('../services/adminService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboard = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  success(res, stats);
});

exports.createInstructor = asyncHandler(async (req, res) => {
  const instructor = await adminService.createInstructor(req.user.id, req.body);
  created(res, instructor);
});

exports.getInstructors = asyncHandler(async (req, res) => {
  const instructors = await adminService.getInstructors();
  success(res, instructors, { total: instructors.length });
});

exports.getAuditLog = asyncHandler(async (req, res) => {
  const result = await adminService.getAuditLog({
    page: parseInt(req.query.page) || 1,
    perPage: parseInt(req.query.per_page) || 50,
    entityType: req.query.entity_type,
    actorType: req.query.actor_type,
  });
  success(res, result.logs, {
    total: result.total,
    page: result.page,
    per_page: result.per_page,
  });
});

exports.getPupils = asyncHandler(async (req, res) => {
  const pupils = await adminService.getAllPupils({
    level_id: req.query.level_id,
    status: req.query.status,
    search: req.query.search,
  });
  success(res, pupils, { total: pupils.length });
});
