const {
  SECURITY_HEADERS,
  getClientIpKey,
  getCorsHeaders,
  sendJson,
  readJsonBody
} = require('./mp-engine');
const { consumeRateLimit } = require('./mp-store');
const {
  checkUsernameAvailability,
  registerUser,
  getUserByToken,
  renameUser
} = require('./user-store');

async function handleUserApi(req, res, parsedUrl) {
  const pathname = parsedUrl.pathname;
  const corsHeaders = getCorsHeaders(req);

  if (req.headers.origin && corsHeaders === null) {
    res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Cross-origin request blocked.' }));
    return;
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      ...SECURITY_HEADERS,
      ...(corsHeaders || {}),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const ipKey = getClientIpKey(req);
  const generalRate = await consumeRateLimit(`user_gen:${ipKey}`, 60, 60000);
  if (!generalRate.allowed) {
    return sendJson(
      res,
      req,
      429,
      { error: `Too many requests. Wait ${generalRate.retryAfterSec}s.` },
      { 'Retry-After': String(generalRate.retryAfterSec) }
    );
  }

  try {
    if (req.method === 'GET' && pathname === '/api/user/check') {
      const checkRate = await consumeRateLimit(`user_chk:${ipKey}`, 40, 60000);
      if (!checkRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many availability checks. Wait ${checkRate.retryAfterSec}s.` },
          { 'Retry-After': String(checkRate.retryAfterSec) }
        );
      }

      const username = parsedUrl.searchParams.get('username') || '';
      const result = await checkUsernameAvailability(username);
      return sendJson(res, req, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/user/register') {
      const regRate = await consumeRateLimit(`user_reg:${ipKey}`, 10, 60000);
      if (!regRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many sign-ups. Try again in ${regRate.retryAfterSec}s.` },
          { 'Retry-After': String(regRate.retryAfterSec) }
        );
      }

      const body = await readJsonBody(req);
      const outcome = await registerUser(body.username);
      if (outcome.invalid) {
        return sendJson(res, req, 400, { error: outcome.error });
      }
      if (outcome.conflict) {
        return sendJson(res, req, 409, { error: outcome.error });
      }
      return sendJson(res, req, 201, { user: outcome.user, token: outcome.token });
    }

    if (req.method === 'POST' && pathname === '/api/user/verify') {
      const body = await readJsonBody(req);
      const token = String(body.token || '').trim();
      if (!token) {
        return sendJson(res, req, 401, { error: 'Missing player token.' });
      }
      const user = await getUserByToken(token);
      if (!user) {
        return sendJson(res, req, 404, { error: 'Username profile not found.' });
      }
      return sendJson(res, req, 200, { user });
    }

    if (req.method === 'POST' && pathname === '/api/user/rename') {
      const renRate = await consumeRateLimit(`user_ren:${ipKey}`, 8, 60000);
      if (!renRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many username changes. Wait ${renRate.retryAfterSec}s.` },
          { 'Retry-After': String(renRate.retryAfterSec) }
        );
      }

      const body = await readJsonBody(req);
      const outcome = await renameUser(body.token, body.username);
      if (outcome.invalid) {
        return sendJson(res, req, 400, { error: outcome.error });
      }
      if (outcome.notFound) {
        return sendJson(res, req, 404, { error: outcome.error });
      }
      if (outcome.conflict) {
        return sendJson(res, req, 409, { error: outcome.error });
      }
      return sendJson(res, req, 200, { user: outcome.user });
    }

    return sendJson(res, req, 404, { error: 'Unknown user endpoint.' });
  } catch (err) {
    const status = err.httpStatus || 400;
    return sendJson(res, req, status, { error: err.message || 'Bad request' });
  }
}

module.exports = {
  handleUserApi
};
