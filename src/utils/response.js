const success = (res, data, meta = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    meta,
    errors: [],
  });
};

const created = (res, data, meta = {}) => {
  return success(res, data, meta, 201);
};

const noContent = (res) => {
  return res.status(204).send();
};

const error = (res, statusCode, errors) => {
  return res.status(statusCode).json({
    success: false,
    data: null,
    errors: Array.isArray(errors) ? errors : [errors],
  });
};

module.exports = { success, created, noContent, error };
