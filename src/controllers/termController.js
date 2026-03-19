const termService = require('../services/termService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const term = await termService.createTerm(req.user.id, req.body);
  created(res, term);
});

exports.getAll = asyncHandler(async (req, res) => {
  const terms = await termService.getTerms(req.query.status);
  success(res, terms, { total: terms.length });
});

exports.getOne = asyncHandler(async (req, res) => {
  const term = await termService.getTerm(req.params.term_id);
  success(res, term);
});

exports.update = asyncHandler(async (req, res) => {
  const term = await termService.updateTerm(req.params.term_id, req.body);
  success(res, term);
});

exports.setCurrent = asyncHandler(async (req, res) => {
  const term = await termService.setCurrentTerm(req.params.term_id);
  success(res, term, { message: `${term.term_name} is now the current term.` });
});
