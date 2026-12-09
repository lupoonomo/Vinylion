const {
  SECURITY_HEADERS,
  getClientIpKey,
  getCorsHeaders,
  sendJson
} = require('./mp-engine');
const { consumeRateLimit } = require('./mp-store');
const {
  getPublicAuthConfig,
  verifySupabaseAccessToken,
  checkUsernameAvailability,
  getPlayerProfileByAuthUserId,
  claimUsernameForAuthUser,
  renameAuthUser,
  getPlayerProgress,
  savePlayerProgress
} = require('./user-store');

function readJsonBodyWithLimit(req, maxBytes = 65536) {
  if (req.body !== undefined) {
    if (req.body === null || req.body === '') return Promise.resolve({});
    if (typeof req.body === 'object' && !Array.isArray(req.body)) {
      if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > maxBytes) {
        const err = new Error('Payload too large');
        err.httpStatus = 413;
        return Promise.reject(err);
      }
      return Promise.resolve(req.body);
    }
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        const err = new Error('Payload too large');
        err.httpStatus = 413;
        return Promise.reject(err);
      }
      try {
        const parsed = JSON.parse(req.body);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return Promise.reject(new Error('Invalid JSON object'));
        }
        return Promise.resolve(parsed);
      } catch {
        return Promise.reject(new Error('Invalid JSON'));
      }
    }
    return Promise.reject(new Error('Invalid JSON object'));
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', chunk => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        settled = true;
        const err = new Error('Payload too large');
        err.httpStatus = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new Error('Invalid JSON object'));
        }
        resolve(parsed);
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });

    req.on('error', err => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function extractBearerToken(req) {
  const rawAuth = String(req.headers?.authorization || req.headers?.Authorization || '').trim();
  if (!rawAuth) return '';
  const match = rawAuth.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

async function requireAuthenticatedGoogleUser(req, res) {
  const token = extractBearerToken(req);
  if (!token) {
    sendJson(res, req, 401, { error: 'Missing Google sign-in session.' });
    return null;
  }
  const authUser = await verifySupabaseAccessToken(token);
  if (!authUser) {
    sendJson(res, req, 401, { error: 'Session expired or invalid. Please sign in with Google again.' });
    return null;
  }
  return authUser;
}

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
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  const corsAuthHeader = corsHeaders ? { 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } : {};

  if (req.method === 'GET' && pathname === '/api/user/config') {
    return sendJson(res, req, 200, getPublicAuthConfig(), corsAuthHeader);
  }

  const ipKey = getClientIpKey(req);
  const generalRate = await consumeRateLimit(`user_gen:${ipKey}`, 90, 60000);
  if (!generalRate.allowed) {
    return sendJson(
      res,
      req,
      429,
      { error: `Too many requests. Wait ${generalRate.retryAfterSec}s.` },
      { ...corsAuthHeader, 'Retry-After': String(generalRate.retryAfterSec) }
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
          { ...corsAuthHeader, 'Retry-After': String(checkRate.retryAfterSec) }
        );
      }

      const username = parsedUrl.searchParams.get('username') || '';
      const result = await checkUsernameAvailability(username);
      return sendJson(res, req, 200, result, corsAuthHeader);
    }

    if (req.method === 'GET' && pathname === '/api/user/me') {
      const authUser = await requireAuthenticatedGoogleUser(req, res);
      if (!authUser) return;

      const [player, progress] = await Promise.all([
        getPlayerProfileByAuthUserId(authUser.id),
        getPlayerProgress(authUser.id)
      ]);
      return sendJson(res, req, 200, { authUser, user: player, progress }, corsAuthHeader);
    }

    if (req.method === 'POST' && pathname === '/api/user/claim-username') {
      const regRate = await consumeRateLimit(`user_reg:${ipKey}`, 12, 60000);
      if (!regRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many requests. Try again in ${regRate.retryAfterSec}s.` },
          { ...corsAuthHeader, 'Retry-After': String(regRate.retryAfterSec) }
        );
      }

      const authUser = await requireAuthenticatedGoogleUser(req, res);
      if (!authUser) return;

      const body = await readJsonBodyWithLimit(req, 16384);
      const outcome = await claimUsernameForAuthUser(authUser, body.username);
      if (outcome.unauthorized) {
        return sendJson(res, req, 401, { error: outcome.error }, corsAuthHeader);
      }
      if (outcome.invalid) {
        return sendJson(res, req, 400, { error: outcome.error }, corsAuthHeader);
      }
      if (outcome.conflict) {
        return sendJson(res, req, 409, { error: outcome.error }, corsAuthHeader);
      }
      return sendJson(res, req, 201, { user: outcome.user }, corsAuthHeader);
    }

    if (req.method === 'POST' && pathname === '/api/user/rename') {
      const renRate = await consumeRateLimit(`user_ren:${ipKey}`, 10, 60000);
      if (!renRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many username changes. Wait ${renRate.retryAfterSec}s.` },
          { ...corsAuthHeader, 'Retry-After': String(renRate.retryAfterSec) }
        );
      }

      const authUser = await requireAuthenticatedGoogleUser(req, res);
      if (!authUser) return;

      const body = await readJsonBodyWithLimit(req, 16384);
      const outcome = await renameAuthUser(authUser, body.username);
      if (outcome.unauthorized) {
        return sendJson(res, req, 401, { error: outcome.error }, corsAuthHeader);
      }
      if (outcome.invalid) {
        return sendJson(res, req, 400, { error: outcome.error }, corsAuthHeader);
      }
      if (outcome.notFound) {
        return sendJson(res, req, 404, { error: outcome.error }, corsAuthHeader);
      }
      if (outcome.conflict) {
        return sendJson(res, req, 409, { error: outcome.error }, corsAuthHeader);
      }
      return sendJson(res, req, 200, { user: outcome.user }, corsAuthHeader);
    }

    if (req.method === 'POST' && pathname === '/api/user/progress') {
      const progRate = await consumeRateLimit(`user_prog:${ipKey}`, 60, 60000);
      if (!progRate.allowed) {
        return sendJson(
          res,
          req,
          429,
          { error: `Too many sync requests. Wait ${progRate.retryAfterSec}s.` },
          { ...corsAuthHeader, 'Retry-After': String(progRate.retryAfterSec) }
        );
      }

      const authUser = await requireAuthenticatedGoogleUser(req, res);
      if (!authUser) return;

      const body = await readJsonBodyWithLimit(req, 524288);
      const progress = await savePlayerProgress(authUser.id, body.progress || body);
      return sendJson(res, req, 200, { ok: true, progress }, corsAuthHeader);
    }

    return sendJson(res, req, 404, { error: 'Unknown user endpoint.' }, corsAuthHeader);
  } catch (err) {
    const status = err.httpStatus || 400;
    return sendJson(res, req, status, { error: err.message || 'Bad request' }, corsAuthHeader);
  }
}

module.exports = {
  handleUserApi
};
