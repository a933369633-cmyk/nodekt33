const jwt = require('jsonwebtoken');
const config = require('../../config');

function signAccessToken(payload) {
  return jwt.sign(payload, config.accessSecret, { expiresIn: config.accessTtl });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, config.refreshSecret, { expiresIn: config.refreshTtl });
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, config.refreshSecret);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};