const { handleUserApi } = require('../../lib/user-router');

module.exports = async function handler(req, res) {
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  if (!parsedUrl.pathname.startsWith('/api/user/') && req.query && req.query.action) {
    const action = Array.isArray(req.query.action) ? req.query.action[0] : req.query.action;
    parsedUrl.pathname = `/api/user/${action}`;
  }
  await handleUserApi(req, res, parsedUrl);
};
