const crypto = require('crypto');
const { isSupabaseConfigured, getSupabaseAdmin } = require('./supabase');

const USERNAME_MIN_LEN = 3;
const USERNAME_MAX_LEN = 20;
const USERNAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$/;
const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'mod',
  'moderator',
  'system',
  'support',
  'vinylion',
  'atlassion',
  'null',
  'undefined',
  'anonymous',
  'guest',
  'root',
  'staff',
  'official'
]);

// In-memory fallback for local development when Supabase env vars are not set
const memoryByTokenHash = new Map();
const memoryByLower = new Map();
let memorySeqId = 1;

function validateUsername(raw) {
  const username = String(raw || '').trim();
  if (!username) {
    return { valid: false, username: '', lower: '', error: 'Please enter a username.' };
  }
  if (username.length < USERNAME_MIN_LEN) {
    return {
      valid: false,
      username,
      lower: username.toLowerCase(),
      error: `Username must be at least ${USERNAME_MIN_LEN} characters.`
    };
  }
  if (username.length > USERNAME_MAX_LEN) {
    return {
      valid: false,
      username,
      lower: username.toLowerCase(),
      error: `Username must be ${USERNAME_MAX_LEN} characters or fewer.`
    };
  }
  if (!/^[A-Za-z0-9]/.test(username)) {
    return {
      valid: false,
      username,
      lower: username.toLowerCase(),
      error: 'Username must start with a letter or number.'
    };
  }
  if (!USERNAME_REGEX.test(username)) {
    return {
      valid: false,
      username,
      lower: username.toLowerCase(),
      error: 'Use only letters, numbers, underscores (_), or hyphens (-).'
    };
  }
  const lower = username.toLowerCase();
  if (RESERVED_USERNAMES.has(lower)) {
    return {
      valid: false,
      username,
      lower,
      error: 'That username is reserved. Please pick another.'
    };
  }
  return { valid: true, username, lower, error: '' };
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function generatePlayerToken() {
  return crypto.randomBytes(24).toString('hex');
}

function formatUserRow(row) {
  return {
    id: row.id,
    username: row.username,
    createdAt: row.created_at || null
  };
}

function wrapSupabaseError(error) {
  const msg = String(error?.message || 'Database error');
  if (
    error?.code === '42P01' ||
    error?.code === 'PGRST205' ||
    /players.*schema cache|relation .*players.* does not exist/i.test(msg)
  ) {
    const err = new Error('Players table not initialized yet. Run the Supabase players migration first.');
    err.code = 'TABLE_MISSING';
    err.httpStatus = 503;
    return err;
  }
  return new Error(msg);
}

async function checkUsernameAvailability(rawUsername) {
  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return {
      valid: false,
      available: false,
      username: check.username,
      error: check.error
    };
  }

  if (!isSupabaseConfigured()) {
    const taken = memoryByLower.has(check.lower);
    return {
      valid: true,
      available: !taken,
      username: check.username,
      error: taken ? 'That username is already taken.' : ''
    };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('players')
    .select('id')
    .eq('username_lower', check.lower)
    .maybeSingle();

  if (error) throw wrapSupabaseError(error);

  const taken = Boolean(data);
  return {
    valid: true,
    available: !taken,
    username: check.username,
    error: taken ? 'That username is already taken.' : ''
  };
}

async function registerUser(rawUsername) {
  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return { invalid: true, error: check.error };
  }

  const token = generatePlayerToken();
  const tokenHash = hashToken(token);

  if (!isSupabaseConfigured()) {
    if (memoryByLower.has(check.lower)) {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    const nowIso = new Date().toISOString();
    const record = {
      id: memorySeqId++,
      username: check.username,
      username_lower: check.lower,
      token_hash: tokenHash,
      created_at: nowIso,
      updated_at: nowIso,
      last_seen_at: nowIso
    };
    memoryByLower.set(check.lower, record);
    memoryByTokenHash.set(tokenHash, record);
    return { user: formatUserRow(record), token };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('players')
    .insert({
      username: check.username,
      token_hash: tokenHash
    })
    .select('id, username, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    throw wrapSupabaseError(error);
  }

  return { user: formatUserRow(data), token };
}

async function getUserByToken(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken || cleanToken.length < 16 || cleanToken.length > 128) {
    return null;
  }
  const tokenHash = hashToken(cleanToken);

  if (!isSupabaseConfigured()) {
    const record = memoryByTokenHash.get(tokenHash);
    if (!record) return null;
    record.last_seen_at = new Date().toISOString();
    return formatUserRow(record);
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('players')
    .select('id, username, created_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (error) throw wrapSupabaseError(error);
  if (!data) return null;

  await supabase
    .from('players')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', data.id);

  return formatUserRow(data);
}

async function renameUser(token, rawUsername) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken || cleanToken.length < 16 || cleanToken.length > 128) {
    return { notFound: true, error: 'Invalid player session.' };
  }
  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return { invalid: true, error: check.error };
  }
  const tokenHash = hashToken(cleanToken);

  if (!isSupabaseConfigured()) {
    const record = memoryByTokenHash.get(tokenHash);
    if (!record) return { notFound: true, error: 'Player profile not found.' };
    const existing = memoryByLower.get(check.lower);
    if (existing && existing.id !== record.id) {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    memoryByLower.delete(record.username_lower);
    record.username = check.username;
    record.username_lower = check.lower;
    record.updated_at = new Date().toISOString();
    record.last_seen_at = record.updated_at;
    memoryByLower.set(check.lower, record);
    return { user: formatUserRow(record) };
  }

  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('players')
    .update({
      username: check.username,
      updated_at: nowIso,
      last_seen_at: nowIso
    })
    .eq('token_hash', tokenHash)
    .select('id, username, created_at')
    .maybeSingle();

  if (error) {
    if (error.code === '23505') {
      return { conflict: true, error: 'That username is already taken. Try another!' };
    }
    throw wrapSupabaseError(error);
  }
  if (!data) {
    return { notFound: true, error: 'Player profile not found.' };
  }
  return { user: formatUserRow(data) };
}

module.exports = {
  USERNAME_MIN_LEN,
  USERNAME_MAX_LEN,
  validateUsername,
  checkUsernameAvailability,
  registerUser,
  getUserByToken,
  renameUser
};
