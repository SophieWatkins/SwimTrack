const paymentService = require('../services/paymentService');
const { success, created } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

exports.createIntent = asyncHandler(async (req, res) => {
  const intent = await paymentService.createPaymentIntent(req.parent.id, req.body);
  created(res, intent);
});

exports.confirm = asyncHandler(async (req, res) => {
  const result = await paymentService.confirmPayment(req.parent.id, req.body);
  success(res, result);
});

exports.getHistory = asyncHandler(async (req, res) => {
  const payments = await paymentService.getPaymentHistory(req.parent.id);
  success(res, payments, { total: payments.length });
});
