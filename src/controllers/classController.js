const classService = require('../services/classService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const cls = await classService.createClass(req.user.id, req.body);
  created(res, cls);
});

exports.getAll = asyncHandler(async (req, res) => {
  const classes = await classService.getClasses(req.query);
  success(res, classes, { total: classes.length });
});

exports.getAvailability = asyncHandler(async (req, res) => {
  const availability = await classService.getClassAvailability(req.params.class_id);
  success(res, availability);
});
