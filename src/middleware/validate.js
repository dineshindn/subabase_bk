const { validationResult } = require('express-validator');
const { createError } = require('./errorHandler');

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: item.path,
      message: item.msg,
    }));
    return next(createError('Validation failed', 400, errors));
  }
  next();
}

module.exports = { validate };
