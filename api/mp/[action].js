const { handleMultiplayerApi } = require('../../lib/mp-router');

module.exports = async function handler(req, res) {
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  if (!parsedUrl.pathname.startsWith('/api/mp/') && req.query && req.query.action) {
    const action = Array.isArray(req.query.action) ? req.query.action[0] : req.query.action;
    parsedUrl.pathname = `/api/mp/${action}`;
  }
  await handleMultiplayerApi(req, res, parsedUrl);
};
