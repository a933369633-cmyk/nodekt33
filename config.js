require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  env: process.env.NODE_ENV || 'development',
  accessSecret: process.env.ACCESS_TOKEN_SECRET || 'access_secret',
  refreshSecret: process.env.REFRESH_TOKEN_SECRET || 'refresh_secret',
  accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTtl: process.env.REFRESH_TOKEN_TTL || '7d',
};
