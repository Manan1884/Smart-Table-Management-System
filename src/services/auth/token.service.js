const jwt = require('jsonwebtoken');
const { env } = require('../../config/env');

function issue(user) {
  const claims = { sub: String(user._id), role: user.role, restaurantId: String(user.restaurantId), version: user.tokenVersion };
  return {
    accessToken: jwt.sign({ ...claims, type: 'access' }, env.accessSecret, { expiresIn: env.accessExpires }),
    refreshToken: jwt.sign({ ...claims, type: 'refresh' }, env.refreshSecret, { expiresIn: env.refreshExpires })
  };
}

function verifyAccess(token) {
  const claims = jwt.verify(token, env.accessSecret);
  if (claims.type !== 'access') throw new Error('Token is not an access token');
  return claims;
}

function verifyRefresh(token) {
  const claims = jwt.verify(token, env.refreshSecret);
  if (claims.type !== 'refresh') throw new Error('Token is not a refresh token');
  return claims;
}

module.exports = { issue, verifyAccess, verifyRefresh };
