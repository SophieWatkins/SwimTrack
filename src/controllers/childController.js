const childService = require('../services/childService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getChildren = asyncHandler(async (req, res) => {
  const children = await childService.getChildrenForParent(req.parent.id);
  success(res, children, { total: children.length, maximum_children: 6 });
});

exports.getChild = asyncHandler(async (req, res) => {
  const child = await childService.getChild(req.params.child_id);
  success(res, child);
});

exports.createChild = asyncHandler(async (req, res) => {
  const child = await childService.createChild(req.parent.id, req.body);
  created(res, child, {
    message: `${child.first_name} has been added to your account. The swim school will assign ${child.first_name} to a class shortly.`,
  });
});

exports.updateChild = asyncHandler(async (req, res) => {
  const child = await childService.updateChild(req.params.child_id, req.body);
  success(res, child);
});

exports.deactivateChild = asyncHandler(async (req, res) => {
  await childService.deactivateChild(req.params.child_id);
  success(res, null, { message: 'Child has been deactivated.' });
});
