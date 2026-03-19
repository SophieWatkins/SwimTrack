const waitingListService = require('../services/waitingListService');
const { success } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.respond = asyncHandler(async (req, res) => {
  const result = await waitingListService.respondToOffer(
    req.params.waiting_list_id,
    req.parent.id,
    req.body.response
  );
  success(res, result);
});

exports.getForClass = asyncHandler(async (req, res) => {
  const entries = await waitingListService.getWaitingList(
    req.params.class_id,
    req.query.term_id
  );
  success(res, entries, { total: entries.length });
});
