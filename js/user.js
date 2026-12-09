// =========================================================================
// Google Auth, Unique Username & Cloud Progress Sync
// =========================================================================
let supabaseBrowserClientPromise = null;
let activeAuthSession = null;
let authHydratingForToken = null;
let lastHydratedUserId = null;
let cloudSyncTimer = null;
let cloudSyncPending = false;
let cloudSyncInFlight = false;
let lastCloudSyncedAt = 0;

function validateUsernameClient(raw) {
  if (typeof UsernameFilter !== 'undefined' && typeof UsernameFilter.validateUsername === 'function') {
    const res = UsernameFilter.validateUsername(raw);
    if (res.isEmpty) {
      return { valid: false, username: '', error: '3–20 chars · letters, numbers, _ or -', isEmpty: true };
    }
    return res;
  }
  const username = String(raw || '').trim();
  if (!username) {
    return { valid: false, username: '', error: '3–20 chars · letters, numbers, _ or -', isEmpty: true };
  }
  return { valid: username.length >= 3 && username.length <= 20, username, error: '' };
}

async function resolveUserApiBase() {
  if (typeof resolveMultiplayerBackend === 'function') {
    try {
      return await resolveMultiplayerBackend();
    } catch {
      return '';
    }
  }
  return '';
}

async function userApiRequest(path, body = null, opts = {}) {
  const base = await resolveUserApiBase();
  const headers = {};
  const token = opts.accessToken || activeAuthSession?.access_token || '';
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const fetchOpts = body !== null
    ? {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: Boolean(opts.keepalive)
      }
    : {
        method: 'GET',
        headers,
        cache: 'no-store'
      };
  const res = await fetch(`${base}${path}`, fetchOpts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Server error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

async function getSupabaseAuthClient() {
  if (supabaseBrowserClientPromise) return supabaseBrowserClientPromise;

  supabaseBrowserClientPromise = (async () => {
    try {
      if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        return null;
      }
      const cfg = await userApiRequest('/api/user/config');
      if (!cfg || !cfg.configured || !cfg.supabaseUrl || !cfg.supabasePublishableKey) {
        return null;
      }
      return window.supabase.createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    } catch {
      return null;
    }
  })();

  return supabaseBrowserClientPromise;
}

function isGoogleSignedIn() {
  return Boolean(activeAuthSession?.access_token && state.user?.authUserId);
}

function updateUserBadge() {
  const signInBtn = document.getElementById('signInBtn');
  const profileBtn = document.getElementById('userProfileBtn');
  const nameEl = document.getElementById('userProfileName');
  const avatarEl = document.getElementById('userProfileAvatar');
  const dotEl = document.getElementById('userProfileDot');

  const signedIn = Boolean(state.user?.authUserId);
  const username = state.user?.username || '';
  const avatarUrl = state.user?.avatarUrl || '';

  if (signInBtn) {
    signInBtn.classList.toggle('hidden', signedIn);
    signInBtn.classList.toggle('inline-flex', !signedIn);
  }

  if (!profileBtn || !nameEl) return;

  if (!signedIn) {
    nameEl.textContent = '';
    profileBtn.classList.add('hidden');
    profileBtn.classList.remove('inline-flex');
    if (avatarEl) {
      avatarEl.classList.add('hidden');
      avatarEl.removeAttribute('src');
    }
    return;
  }

  profileBtn.classList.remove('hidden');
  profileBtn.classList.add('inline-flex');

  if (username) {
    nameEl.textContent = `@${username}`;
    profileBtn.title = `Signed in as @${username} (${state.user.email || 'Google'})`;
    profileBtn.classList.remove('border-amber-400/50', 'text-amber-200');
    profileBtn.classList.add('border-sky-400/35', 'text-sky-100');
    if (dotEl) {
      dotEl.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0';
    }
  } else {
    nameEl.textContent = 'Set username';
    profileBtn.title = 'Finish setup: choose your unique username';
    profileBtn.classList.remove('border-sky-400/35', 'text-sky-100');
    profileBtn.classList.add('border-amber-400/50', 'text-amber-200');
    if (dotEl) {
      dotEl.className = 'w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0';
    }
  }

  if (avatarEl) {
    if (avatarUrl) {
      avatarEl.src = avatarUrl;
      avatarEl.classList.remove('hidden');
      if (dotEl && username) dotEl.classList.add('hidden');
    } else {
      avatarEl.classList.add('hidden');
      avatarEl.removeAttribute('src');
      if (dotEl) dotEl.classList.remove('hidden');
    }
  }
}

function scheduleCloudProgressSave(immediate = false) {
  if (!isGoogleSignedIn()) return;
  cloudSyncPending = true;
  if (cloudSyncTimer) {
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = null;
  }
  if (immediate) {
    syncProgressToCloud({ immediate: true });
    return;
  }
  cloudSyncTimer = setTimeout(() => {
    cloudSyncTimer = null;
    syncProgressToCloud();
  }, 1100);
}

async function syncProgressToCloud({ immediate = false, keepalive = false } = {}) {
  if (!isGoogleSignedIn()) return false;
  if (cloudSyncTimer) {
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = null;
  }
  if (cloudSyncInFlight && !keepalive) {
    cloudSyncPending = true;
    return false;
  }

  cloudSyncPending = false;
  cloudSyncInFlight = true;
  try {
    const snapshot = getProgressSnapshot();
    await userApiRequest(
      '/api/user/progress',
      { progress: snapshot },
      { accessToken: activeAuthSession.access_token, keepalive }
    );
    lastCloudSyncedAt = Date.now();
    return true;
  } catch {
    cloudSyncPending = true;
    return false;
  } finally {
    cloudSyncInFlight = false;
    if (cloudSyncPending && !keepalive && immediate) {
      scheduleCloudProgressSave(false);
    }
  }
}

async function startGoogleOAuthRedirect() {
  const client = await getSupabaseAuthClient();
  if (!client) {
    throw new Error('Google Sign-In is not configured yet. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.');
  }
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        prompt: 'select_account'
      }
    }
  });
  if (error) {
    if (/unsupported provider|provider is not enabled/i.test(error.message || '')) {
      throw new Error('Google Sign-In is not enabled in Supabase Auth yet. Enable Google under Authentication → Providers in your Supabase Dashboard.');
    }
    throw error;
  }
}

async function signOutGoogle() {
  if (isGoogleSignedIn() && (cloudSyncPending || cloudSyncTimer)) {
    await syncProgressToCloud({ immediate: true });
  }
  if (cloudSyncTimer) {
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = null;
  }
  cloudSyncPending = false;

  const client = await getSupabaseAuthClient();
  if (client) {
    try {
      await client.auth.signOut();
    } catch {}
  }

  activeAuthSession = null;
  authHydratingForToken = null;
  lastHydratedUserId = null;
  state.user = null;
  resetProgressForSignOut();
  savePersisted({ syncCloud: false });
  updateUserBadge();
  closeModal(true);

  if (state.phase === 'recap') {
    state.phase = 'home';
    state.activeDive = null;
    state.worldSkyIntro = state.view === 'daily' && isWorldTheme();
  }
  if (typeof render === 'function') render();
  showToast('Signed out of Google account.', 'info');
}

function openSignInModal(opts = {}) {
  const world = isWorldTheme();
  const accentBadge = world
    ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
    : 'bg-sky-500/15 border-sky-400/35 text-sky-200';
  const notice = opts.notice || '';

  openModal(`
    <div class="pop-in">
      <div class="flex items-center gap-2 mb-2.5 pr-11">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono-num font-bold uppercase tracking-wider ${accentBadge}">
          <span class="w-1.5 h-1.5 rounded-full ${world ? 'bg-amber-400' : 'bg-sky-400'}"></span>
          Cloud Account Sync
        </span>
      </div>

      <h2 class="font-display text-2xl sm:text-[1.65rem] font-extrabold text-white leading-tight">
        Sign in to ${world ? 'ATLASION' : 'VINYLION'}
      </h2>
      <p class="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
        Connect your Google account to save your stats, daily streaks, completed ${world ? 'flights' : 'dives'}, catch log, and unique username across any device.
      </p>

      ${notice ? `
        <div class="mt-3 px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-semibold text-amber-200">
          ${escapeHtml(notice)}
        </div>
      ` : ''}

      <div id="googleSignInError" class="hidden mt-3 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm font-semibold text-rose-200"></div>

      <div class="mt-5 space-y-3">
        <button
          id="googleSignInSubmitBtn"
          type="button"
          class="w-full flex items-center justify-center gap-3 py-3.5 px-5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-display font-extrabold text-sm sm:text-base shadow-lg shadow-sky-500/15 transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
          </svg>
          <span id="googleSignInBtnText">Continue with Google</span>
        </button>

        <p class="text-[11px] text-center text-slate-400 leading-relaxed">
          After signing in with Google, you&apos;ll pick your unique player handle. Any guest progress on this device will automatically sync to your account.
        </p>
      </div>
    </div>
  `);

  const btn = document.getElementById('googleSignInSubmitBtn');
  const btnText = document.getElementById('googleSignInBtnText');
  const errEl = document.getElementById('googleSignInError');

  btn?.addEventListener('click', async () => {
    if (errEl) errEl.classList.add('hidden');
    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Connecting to Google...';
    try {
      await startGoogleOAuthRedirect();
    } catch (err) {
      if (btn) btn.disabled = false;
      if (btnText) btnText.textContent = 'Continue with Google';
      if (errEl) {
        errEl.textContent = err.message || 'Could not start Google Sign-In.';
        errEl.classList.remove('hidden');
      }
    }
  });
}

function openAccountModal() {
  if (!isGoogleSignedIn()) {
    openSignInModal();
    return;
  }

  const world = isWorldTheme();
  const u = state.user;
  const syncLabel = cloudSyncInFlight
    ? 'Syncing...'
    : lastCloudSyncedAt
      ? 'Progress synced to Google account'
      : 'Connected to Google cloud sync';

  openModal(`
    <div class="pop-in">
      <div class="flex items-center gap-3 pr-11">
        ${u.avatarUrl
          ? `<img src="${escapeHtml(u.avatarUrl)}" alt="" referrerpolicy="no-referrer" class="w-12 h-12 rounded-full object-cover ring-2 ${world ? 'ring-amber-400/50' : 'ring-sky-400/50'} shrink-0" />`
          : `<div class="w-12 h-12 rounded-full bg-slate-800 border border-sky-400/40 flex items-center justify-center font-display font-extrabold text-lg text-sky-200 shrink-0">${escapeHtml((u.username || u.email || 'P')[0].toUpperCase())}</div>`
        }
        <div class="min-w-0">
          <div class="font-display text-lg font-extrabold text-white truncate">
            ${u.username ? `@${escapeHtml(u.username)}` : 'Username not set yet'}
          </div>
          <div class="text-xs text-slate-400 truncate">${escapeHtml(u.email || u.fullName || 'Google Account')}</div>
        </div>
      </div>

      <div class="mt-4 p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
          <span class="text-xs font-semibold text-slate-300 truncate">${escapeHtml(syncLabel)}</span>
        </div>
        <button id="accountSyncNowBtn" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-sky-200 border border-sky-400/25 transition-colors shrink-0">
          Sync Now
        </button>
      </div>

      <div class="mt-4 flex flex-col sm:flex-row gap-2">
        <button id="accountEditUsernameBtn" type="button" class="btn-neon flex-1 py-2.5 px-4 rounded-xl font-display font-extrabold text-sm text-white">
          ${u.username ? 'Change Username' : 'Create Unique Username'}
        </button>
        <button id="accountSignOutBtn" type="button" class="px-4 py-2.5 rounded-xl font-bold text-sm bg-slate-900/85 hover:bg-rose-950/60 text-rose-300 border border-rose-500/30 transition-colors">
          Sign Out
        </button>
      </div>
    </div>
  `);

  document.getElementById('accountSyncNowBtn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Syncing...';
    const ok = await syncProgressToCloud({ immediate: true });
    btn.disabled = false;
    btn.textContent = 'Sync Now';
    showToast(ok ? 'Progress synced to your Google account!' : 'Could not reach server to sync.', ok ? 'success' : 'warn');
  });

  document.getElementById('accountEditUsernameBtn')?.addEventListener('click', () => {
    openUsernameModal({
      mode: state.user?.username ? 'rename' : 'create',
      required: false
    });
  });

  document.getElementById('accountSignOutBtn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Signing out...';
    await signOutGoogle();
  });
}

function openUsernameModal(opts = {}) {
  if (!isGoogleSignedIn()) {
    openSignInModal({ notice: 'Sign in with Google first to claim a unique username.' });
    return;
  }

  const required = Boolean(opts.required);
  const mode = opts.mode || (state.user?.username ? 'rename' : 'create');
  const isRename = mode === 'rename';
  const world = isWorldTheme();
  const currentName = isRename ? (state.user?.username || '') : '';
  const notice = opts.notice || '';
  const email = state.user?.email || '';
  const avatarUrl = state.user?.avatarUrl || '';

  const accentBadge = world
    ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
    : 'bg-sky-500/15 border-sky-400/35 text-sky-200';
  const focusRing = world ? 'focus:border-amber-300' : 'focus:border-sky-300';

  openModal(`
    <div class="pop-in">
      <div class="flex items-center justify-between gap-2 mb-2.5 pr-11 flex-wrap">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono-num font-bold uppercase tracking-wider ${accentBadge}">
          <span class="w-1.5 h-1.5 rounded-full ${world ? 'bg-amber-400' : 'bg-sky-400'}"></span>
          ${isRename ? 'Player Profile' : 'Google Connected'}
        </span>
        ${email ? `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/85 border border-slate-700/80 text-[11px] font-semibold text-slate-300 max-w-[210px] truncate">
            ${avatarUrl ? `<img src="${escapeHtml(avatarUrl)}" alt="" referrerpolicy="no-referrer" class="w-3.5 h-3.5 rounded-full shrink-0" />` : ''}
            <span class="truncate">${escapeHtml(email)}</span>
          </span>
        ` : ''}
      </div>

      <h2 class="font-display text-2xl sm:text-[1.65rem] font-extrabold text-white leading-tight">
        ${isRename ? 'Update Your Username' : 'Create Your Unique Username'}
      </h2>
      <p class="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
        ${isRename
          ? 'Choose a new unique handle. Your saved progress &amp; profile stay linked to your Google account.'
          : 'You&apos;re signed in with Google! Pick a unique handle to represent your profile in 1v1 battles and upcoming leaderboards.'}
      </p>

      ${notice ? `
        <div class="mt-3 px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-semibold text-amber-200">
          ${escapeHtml(notice)}
        </div>
      ` : ''}

      <form id="usernameForm" class="mt-4 space-y-3" autocomplete="off">
        <div>
          <label for="usernameInput" class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Unique Username
          </label>
          <div class="relative flex items-center">
            <span class="absolute left-3.5 font-mono-num text-base font-bold ${world ? 'text-amber-300' : 'text-sky-300'} select-none pointer-events-none">@</span>
            <input
              id="usernameInput"
              type="text"
              maxlength="20"
              value="${escapeHtml(currentName)}"
              placeholder="${world ? 'CaptainAtlas' : 'CrateDigger99'}"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              autocomplete="username"
              class="sonar-input w-full pl-8 pr-4 py-3 rounded-xl bg-slate-950/90 border border-sky-400/30 ${focusRing} focus:outline-none text-white placeholder-slate-500 text-base font-semibold"
            />
          </div>
          <div id="usernameStatus" class="mt-1.5 min-h-[1.25rem] text-xs font-medium text-slate-400">
            3–20 chars · letters, numbers, _ or -
          </div>
        </div>

        <div id="usernameSubmitError" class="hidden px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm font-semibold text-rose-200"></div>

        <div class="pt-1 flex flex-col sm:flex-row gap-2">
          <button
            id="usernameSubmitBtn"
            type="submit"
            disabled
            class="btn-neon flex-1 py-3 px-5 rounded-xl font-display font-extrabold text-sm sm:text-base text-white disabled:opacity-45 disabled:cursor-not-allowed transition-all"
          >
            ${isRename ? 'Save Username' : (world ? 'Claim Handle &amp; Fly →' : 'Claim Handle &amp; Dive →')}
          </button>
          ${!required ? `
            <button id="usernameCancelBtn" type="button" class="px-4 py-3 rounded-xl font-bold text-sm bg-slate-900/85 hover:bg-slate-800 text-slate-300 border border-slate-700/70 transition-colors">
              ${isRename ? 'Cancel' : 'Later'}
            </button>
          ` : ''}
        </div>

        ${!isRename ? `
          <div class="pt-1 flex justify-end">
            <button id="usernameSignOutBtn" type="button" class="text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors">
              Not your Google account? Sign out
            </button>
          </div>
        ` : ''}
      </form>
    </div>
  `, { locked: required, hideClose: required });

  const inputEl = document.getElementById('usernameInput');
  const statusEl = document.getElementById('usernameStatus');
  const errorEl = document.getElementById('usernameSubmitError');
  const submitBtn = document.getElementById('usernameSubmitBtn');
  const formEl = document.getElementById('usernameForm');
  const cancelBtn = document.getElementById('usernameCancelBtn');
  const signOutBtn = document.getElementById('usernameSignOutBtn');

  let debounceTimer = null;
  let checkSeq = 0;
  let submitting = false;
  let lastVerifiedAvailable = false;

  const setStatus = (text, tone = 'muted') => {
    if (!statusEl) return;
    const toneCls = tone === 'ok'
      ? 'text-emerald-300'
      : tone === 'bad'
        ? 'text-rose-300'
        : tone === 'checking'
          ? 'text-sky-300'
          : 'text-slate-400';
    statusEl.className = `mt-1.5 min-h-[1.25rem] text-xs font-semibold ${toneCls}`;
    statusEl.textContent = text;
  };

  const syncSubmitState = (canSubmit) => {
    if (submitBtn) submitBtn.disabled = submitting || !canSubmit;
  };

  const runAvailabilityCheck = async (rawVal) => {
    const seq = ++checkSeq;
    const check = validateUsernameClient(rawVal);

    if (errorEl) errorEl.classList.add('hidden');
    lastVerifiedAvailable = false;

    if (!check.valid) {
      setStatus(check.error, check.isEmpty ? 'muted' : 'bad');
      syncSubmitState(false);
      return;
    }

    if (isRename && check.username.toLowerCase() === currentName.toLowerCase()) {
      if (check.username === currentName) {
        setStatus('This is already your current username.', 'muted');
        syncSubmitState(false);
      } else {
        lastVerifiedAvailable = true;
        setStatus(`✓ Update capitalization to @${check.username}`, 'ok');
        syncSubmitState(true);
      }
      return;
    }

    setStatus('Checking availability...', 'checking');
    syncSubmitState(false);

    try {
      const data = await userApiRequest(`/api/user/check?username=${encodeURIComponent(check.username)}`);
      if (seq !== checkSeq) return;
      if (data.valid && data.available) {
        lastVerifiedAvailable = true;
        setStatus(`✓ @${data.username} is available!`, 'ok');
        syncSubmitState(true);
      } else {
        lastVerifiedAvailable = false;
        setStatus(`✕ ${data.error || 'That username is already taken.'}`, 'bad');
        syncSubmitState(false);
      }
    } catch {
      if (seq !== checkSeq) return;
      lastVerifiedAvailable = true;
      setStatus('Format looks good. Click below to claim.', 'muted');
      syncSubmitState(true);
    }
  };

  inputEl?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const val = inputEl.value;
    const check = validateUsernameClient(val);
    if (!check.valid) {
      checkSeq++;
      lastVerifiedAvailable = false;
      setStatus(check.error, check.isEmpty ? 'muted' : 'bad');
      syncSubmitState(false);
      return;
    }
    setStatus('Checking availability...', 'checking');
    syncSubmitState(false);
    debounceTimer = setTimeout(() => runAvailabilityCheck(val), 280);
  });

  cancelBtn?.addEventListener('click', () => closeModal(true));
  signOutBtn?.addEventListener('click', async () => {
    await signOutGoogle();
  });

  formEl?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitting) return;
    const rawVal = inputEl ? inputEl.value : '';
    const check = validateUsernameClient(rawVal);
    if (!check.valid) {
      setStatus(check.error, 'bad');
      syncSubmitState(false);
      inputEl?.focus();
      return;
    }

    submitting = true;
    if (errorEl) errorEl.classList.add('hidden');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = isRename ? 'Saving...' : 'Claiming...';
    }

    try {
      const endpoint = isRename ? '/api/user/rename' : '/api/user/claim-username';
      const oldName = state.user?.username || '';
      const data = await userApiRequest(endpoint, { username: check.username });

      state.user = {
        ...state.user,
        id: data.user.id,
        username: data.user.username,
        avatarUrl: data.user.avatarUrl || state.user?.avatarUrl || ''
      };
      if (!state.mp.playerName || state.mp.playerName === oldName) {
        state.mp.playerName = data.user.username;
      }

      savePersisted({ immediate: true });
      updateUserBadge();
      closeModal(true);
      showToast(
        isRename
          ? `Username updated to @${state.user.username}!`
          : `Welcome, @${state.user.username}!`,
        'success'
      );
      if (state.view === 'multiplayer' && !state.mp.room && typeof render === 'function') {
        render();
      }
    } catch (err) {
      submitting = false;
      if (submitBtn) {
        submitBtn.textContent = isRename
          ? 'Save Username'
          : (world ? 'Claim Handle & Fly →' : 'Claim Handle & Dive →');
      }
      if (err.status === 409) {
        setStatus(`✕ ${err.message}`, 'bad');
        syncSubmitState(false);
        inputEl?.focus();
      } else {
        if (errorEl) {
          errorEl.textContent = err.message || 'Could not save username. Please try again.';
          errorEl.classList.remove('hidden');
        }
        syncSubmitState(lastVerifiedAvailable || check.valid);
      }
    }
  });

  setTimeout(() => {
    if (inputEl) {
      inputEl.focus();
      if (isRename && currentName) {
        inputEl.setSelectionRange(currentName.length, currentName.length);
      }
    }
  }, 40);
}

async function hydrateAuthenticatedUser(session, { promptUsernameIfMissing = true } = {}) {
  if (!session || !session.access_token || !session.user) return;
  if (authHydratingForToken === session.access_token) return;
  authHydratingForToken = session.access_token;
  activeAuthSession = session;

  try {
    const prevTheme = state.settings.theme;
    const prevVisibleStatsSig = JSON.stringify(getThemeStats(prevTheme));
    const prevVisibleCompletedSig = JSON.stringify(getThemeCompleted(prevTheme));
    const prevTodayDone = typeof hasCompletedTodayDaily === 'function' ? hasCompletedTodayDaily() : false;

    const data = await userApiRequest('/api/user/me', null, { accessToken: session.access_token });
    const authUser = data.authUser || {};
    const player = data.user || null;
    const cloudProgress = data.progress || null;
    const prevUsername = state.user?.username || '';
    const localSnapshot = getProgressSnapshot();
    const localOwnerId = state.ownerAuthUserId;

    state.user = {
      authUserId: authUser.id || session.user.id,
      email: authUser.email || session.user.email || '',
      fullName: authUser.fullName || session.user.user_metadata?.full_name || '',
      avatarUrl: authUser.avatarUrl || session.user.user_metadata?.avatar_url || '',
      id: player?.id ?? null,
      username: player?.username || ''
    };
    lastHydratedUserId = state.user.authUserId;

    const { merged, shouldUpload } = mergeProgressSnapshots(
      cloudProgress,
      localSnapshot,
      localOwnerId,
      state.user.authUserId
    );
    applyProgressSnapshot(merged);
    state.ownerAuthUserId = state.user.authUserId;

    if (state.user.username && (!state.mp.playerName || state.mp.playerName === prevUsername)) {
      state.mp.playerName = state.user.username;
    }

    savePersisted({ syncCloud: false });
    if (shouldUpload) {
      await syncProgressToCloud({ immediate: true });
    } else if (cloudProgress) {
      lastCloudSyncedAt = Date.now();
    }

    updateUserBadge();

    if (typeof SoundFX !== 'undefined' && typeof SoundFX.syncIdleMusic === 'function') {
      SoundFX.syncIdleMusic();
    }
    if (typeof updateNavStyles === 'function') {
      updateNavStyles();
    }

    const nextTheme = state.settings.theme;
    const nextVisibleStatsSig = JSON.stringify(getThemeStats(nextTheme));
    const nextVisibleCompletedSig = JSON.stringify(getThemeCompleted(nextTheme));
    const nextTodayDone = typeof hasCompletedTodayDaily === 'function' ? hasCompletedTodayDaily() : false;
    const uiDataChanged = nextTheme !== prevTheme
      || nextVisibleStatsSig !== prevVisibleStatsSig
      || nextVisibleCompletedSig !== prevVisibleCompletedSig;

    if (state.phase === 'home' || state.phase === 'recap') {
      if (state.view === 'daily' && nextTodayDone && state.phase === 'home' && (!prevTodayDone || uiDataChanged)) {
        startDailyDive(0);
      } else if (uiDataChanged && typeof render === 'function') {
        render();
      }
    }

    if (!state.user.username && promptUsernameIfMissing) {
      openUsernameModal({ required: false, mode: 'create' });
    }
  } catch (err) {
    if (err.status === 401) {
      activeAuthSession = null;
      state.user = null;
      savePersisted({ syncCloud: false });
      updateUserBadge();
    } else if (err.status === 503) {
      showToast(err.message, 'warn');
    }
  } finally {
    if (authHydratingForToken === session.access_token) {
      authHydratingForToken = null;
    }
  }
}

function stripOAuthUrlParams() {
  try {
    const url = new URL(window.location.href);
    let changed = false;
    for (const key of ['code', 'state', 'error', 'error_code', 'error_description']) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (url.hash && /access_token=|refresh_token=|error=|error_description=/.test(url.hash)) {
      url.hash = '';
      changed = true;
    }
    if (changed) {
      const clean = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState({}, document.title, clean);
    }
  } catch {}
}

function readOAuthErrorFromUrl() {
  try {
    const search = new URLSearchParams(window.location.search);
    const hashRaw = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
    const hash = new URLSearchParams(hashRaw);
    const err = search.get('error_description') || hash.get('error_description') || search.get('error') || hash.get('error');
    return err ? String(err).replace(/\+/g, ' ') : '';
  } catch {
    return '';
  }
}

async function initUserAuth() {
  updateUserBadge();

  const oauthErr = readOAuthErrorFromUrl();
  if (oauthErr) {
    stripOAuthUrlParams();
    showToast(`Google sign-in failed: ${oauthErr}`, 'warn');
  }

  const client = await getSupabaseAuthClient();
  if (!client) {
    if (state.user && !activeAuthSession) {
      state.user = null;
      savePersisted({ syncCloud: false });
      updateUserBadge();
    }
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const authCode = urlParams.get('code');

  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      activeAuthSession = null;
      lastHydratedUserId = null;
      if (state.user) {
        state.user = null;
        savePersisted({ syncCloud: false });
        updateUserBadge();
      }
      return;
    }
    if (session && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION')) {
      activeAuthSession = session;
      if (event === 'SIGNED_IN' && session.user?.id && session.user.id !== lastHydratedUserId) {
        stripOAuthUrlParams();
        hydrateAuthenticatedUser(session, { promptUsernameIfMissing: true });
      }
    }
  });

  try {
    let { data: { session } } = await client.auth.getSession();
    if (!session && authCode) {
      const exchanged = await client.auth.exchangeCodeForSession(authCode);
      session = exchanged?.data?.session || null;
    }
    stripOAuthUrlParams();

    if (session) {
      await hydrateAuthenticatedUser(session, { promptUsernameIfMissing: true });
    } else if (state.user) {
      state.user = null;
      savePersisted({ syncCloud: false });
      updateUserBadge();
    }
  } catch {
    stripOAuthUrlParams();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && cloudSyncPending && isGoogleSignedIn()) {
    syncProgressToCloud({ immediate: true, keepalive: true });
  }
});

window.addEventListener('pagehide', () => {
  if (cloudSyncPending && isGoogleSignedIn()) {
    syncProgressToCloud({ immediate: true, keepalive: true });
  }
});
