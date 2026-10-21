const { randomToken, hashToken } = require('./ids');

function createQrCredential() {
  const token = randomToken();
  return { token, tokenHash: hashToken(token) };
}

function buildTableQrUrl(clientUrl, tableId, token) {
  const url = new URL(clientUrl);
  url.searchParams.set('tableId', String(tableId));
  url.searchParams.set('tableToken', token);
  return url.toString();
}

module.exports = { createQrCredential, buildTableQrUrl };
