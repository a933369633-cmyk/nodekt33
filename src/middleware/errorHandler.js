const config = require('../../config');

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  const body = { error: err.message || 'Internal Server Error' };
  if (config.env !== 'production' && err.stack) {
    body.stack = err.stack;
  }
  res.status(status).json(body);
}

module.exports = { errorHandler };