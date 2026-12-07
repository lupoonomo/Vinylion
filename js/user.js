// =========================================================================
// Player Username Onboarding & Profile API
// =========================================================================
const USER_MIN_LEN = 3;
const USER_MAX_LEN = 20;
const USER_FORMAT_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$/;
const USER_RESERVED = new Set([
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

function validateUsernameClient(raw) {
  const username = String(raw || '').trim();
  if (!username) {
    return { valid: false, username: '', error: '3–20 chars · letters, numbers, _ or -', isEmpty: true };
  }
  if (username.length < USER_MIN_LEN) {
    return { valid: false, username, error: `At least ${USER_MIN_LEN} characters required.` };
  }
  if (username.length > USER_MAX_LEN) {
    return { valid: false, username, error: `Max ${USER_MAX_LEN} characters allowed.` };
  }
  if (!/^[A-Za-z0-9]/.test(username)) {
    return { valid: false, username, error: 'Must start with a letter or number.' };
  }
  if (!USER_FORMAT_RE.test(username)) {
    return { valid: false, username, error: 'Only letters, numbers, _ and - allowed.' };
  }
  if (USER_RESERVED.has(username.toLowerCase())) {
    return { valid: false, username, error: 'That username is reserved.' };
  }
  return { valid: true, username, error: '' };
}

async function userApiRequest(path, body = null) {
  const base = typeof resolveMultiplayerBackend === 'function'
    ? await resolveMultiplayerBackend()
    : '';
  const opts = body !== null
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    : { method: 'GET', cache: 'no-store' };
  const res = await fetch(`${base}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Server error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function updateUserBadge() {
  const btn = document.getElementById('userProfileBtn');
  const nameEl = document.getElementById('userProfileName');
  if (!btn || !nameEl) return;

  const username = state.user?.username || '';
  if (username) {
    nameEl.textContent = `@${username}`;
    btn.classList.remove('hidden');
    btn.classList.add('inline-flex');
    btn.title = `Signed in as @${username} (click to edit)`;
  } else {
    nameEl.textContent = '';
    btn.classList.add('hidden');
    btn.classList.remove('inline-flex');
  }
}

function openUsernameModal(opts = {}) {
  const required = opts.required !== false;
  const mode = opts.mode || (state.user?.token ? 'rename' : 'create');
  const isRename = mode === 'rename';
  const world = isWorldTheme();
  const currentName = isRename ? (state.user?.username || '') : '';
  const notice = opts.notice || '';

  const accentBadge = world
    ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
    : 'bg-sky-500/15 border-sky-400/35 text-sky-200';
  const focusRing = world ? 'focus:border-amber-300' : 'focus:border-sky-300';

  openModal(`
    <div class="pop-in">
      <div class="flex items-center gap-2 mb-2.5">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono-num font-bold uppercase tracking-wider ${accentBadge}">
          <span class="w-1.5 h-1.5 rounded-full ${world ? 'bg-amber-400' : 'bg-sky-400'}"></span>
          ${isRename ? 'Player Profile' : 'Welcome aboard'}
        </span>
      </div>

      <h2 class="font-display text-2xl sm:text-[1.65rem] font-extrabold text-white leading-tight">
        ${isRename ? 'Update Your Username' : 'Create Your Username'}
      </h2>
      <p class="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
        ${isRename
          ? 'Choose a new unique handle. Your saved scores &amp; future leaderboard profile will stay linked to your account.'
          : 'Pick a unique handle before diving in — it will represent you on upcoming global leaderboards and 1v1 battles.'}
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
              Cancel
            </button>
          ` : ''}
        </div>
      </form>
    </div>
  `, { locked: required });

  const inputEl = document.getElementById('usernameInput');
  const statusEl = document.getElementById('usernameStatus');
  const errorEl = document.getElementById('usernameSubmitError');
  const submitBtn = document.getElementById('usernameSubmitBtn');
  const formEl = document.getElementById('usernameForm');
  const cancelBtn = document.getElementById('usernameCancelBtn');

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
    } catch (err) {
      if (seq !== checkSeq) return;
      // Allow submit attempt if check endpoint failed transiently; server enforces uniqueness on submit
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
      let data;
      if (isRename && state.user?.token) {
        const oldName = state.user.username;
        data = await userApiRequest('/api/user/rename', {
          token: state.user.token,
          username: check.username
        });
        state.user = {
          id: data.user.id,
          username: data.user.username,
          token: state.user.token
        };
        if (!state.mp.playerName || state.mp.playerName === oldName) {
          state.mp.playerName = data.user.username;
        }
      } else {
        data = await userApiRequest('/api/user/register', {
          username: check.username
        });
        state.user = {
          id: data.user.id,
          username: data.user.username,
          token: data.token
        };
        if (!state.mp.playerName) {
          state.mp.playerName = data.user.username;
        }
      }

      savePersisted();
      updateUserBadge();
      closeModal(true);
      showToast(
        isRename
          ? `Username updated to @${state.user.username}!`
          : `Welcome, @${state.user.username}!`,
        'success'
      );
      if (state.view === 'multiplayer' && !state.mp.room) {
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

async function ensureUserOnboarded() {
  updateUserBadge();

  if (!state.user || !state.user.username || !state.user.token) {
    openUsernameModal({ required: true, mode: 'create' });
    return;
  }

  try {
    const data = await userApiRequest('/api/user/verify', { token: state.user.token });
    if (data && data.user) {
      const oldName = state.user.username;
      state.user.id = data.user.id;
      state.user.username = data.user.username;
      if (!state.mp.playerName || state.mp.playerName === oldName) {
        state.mp.playerName = data.user.username;
      }
      savePersisted();
      updateUserBadge();
    }
  } catch (err) {
    if (err.status === 401 || err.status === 404) {
      state.user = null;
      savePersisted();
      updateUserBadge();
      openUsernameModal({
        required: true,
        mode: 'create',
        notice: 'Please claim a unique username to continue.'
      });
    }
  }
}
