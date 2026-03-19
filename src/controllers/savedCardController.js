const savedCardService = require('../services/savedCardService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const cards = await savedCardService.getSavedCards(req.parent.id);
  success(res, cards, { total: cards.length });
});

exports.add = asyncHandler(async (req, res) => {
  const card = await savedCardService.addSavedCard(req.parent.id, req.body);
  created(res, card);
});

exports.remove = asyncHandler(async (req, res) => {
  const result = await savedCardService.deleteSavedCard(req.params.card_id, req.parent.id);
  success(res, result);
});
