// =========================================================================
// Shared Username Validation & Offensive / Bad-Word Filter (Browser + Node)
// =========================================================================
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.UsernameFilter = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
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

  // Strong / unambiguous offensive, profane, slur, hate, sexual, and vulgar terms.
  // Matched against collapsed (separator-free) & leet-normalized username strings.
  const SUBSTRING_BAD_WORDS = [
    // Profanity & variants
    'fuck', 'fuk', 'fuq', 'fck', 'fcuk', 'phuck', 'phuk', 'fuxk', 'fvck',
    'motherfuck', 'muthafuck', 'mofo',
    'shit', 'shyt', 'bullshit', 'dipshit', 'apeshit', 'batshit', 'horseshit', 'chickenshit',
    'bitch', 'biatch', 'biotch', 'beyotch', 'sonofabitch',
    'asshole', 'arsehole', 'ashole', 'dumbass', 'jackass', 'fatass', 'smartass', 'lardass',
    'asshat', 'asswipe', 'assclown', 'asslick', 'assface', 'assbag', 'assbite', 'assfuck', 'assmunch',
    'eatass', 'kissmyass', 'suckmyass', 'myass', 'urass',
    'bastard', 'basterd',
    'bollocks', 'bellend', 'knobhead', 'nobhead', 'tosser', 'wanker', 'wankstain',
    'douchebag', 'douchecanoe', 'scumbag', 'shithead', 'shitface', 'shitstain', 'shitbag', 'shitshow',
    'fuckface', 'fuckhead', 'fuckwit', 'fuckboy', 'fuckboi', 'fucktoy', 'fucktard', 'clusterfuck', 'mindfuck',
    'cuntface', 'cuntbag', 'cunts', 'cunting', 'cuntlick', 'cuntish',
    'dickhead', 'dickface', 'dickwad', 'dickweed', 'dickbag', 'dickhole', 'dickless', 'dickpic',
    'dicksuck', 'bigdick', 'tinydick', 'smalldick', 'suckdick', 'eatdick', 'mydick', 'urdick', 'yourdick',
    'cocksuck', 'cockhead', 'cockface', 'cockbag', 'cockblock', 'cockring', 'cocktease', 'bigcock', 'mycock', 'urcock',
    'pussy', 'pussies', 'pussylips', 'pusy',
    'whore', 'hoebag', 'manwhore', 'camwhore', 'whoreson',
    'slut', 'sluts', 'slutty', 'cumslut',
    'skank', 'skanky', 'trollop',
    'twatwaffle', 'twatface',

    // Racial, ethnic, homophobic, transphobic, and ableist slurs
    'nigger', 'nigga', 'niggaz', 'niggah', 'nigguh', 'niglet', 'niggor', 'niggr', 'sandnigger',
    'faggot', 'fagget', 'fagot', 'faggots', 'faggy', 'fagbag', 'faggit',
    'retard', 'retarded', 'tard', 'fucktard', 'libtard', 'restarted',
    'tranny', 'shemale', 'ladyboy',
    'chink', 'gook', 'wetback', 'beaner', 'raghead', 'towelhead', 'cameljockey',
    'darkie', 'darky', 'golliwog', 'sambo', 'pickaninny', 'porchmonkey', 'junglebunny',
    'kike', 'yid', 'heeb', 'christkiller',
    'whitepower', 'whitepride', 'neonazi', 'nazism', 'hitler', 'adolfhitler', 'himmler', 'goebbels',
    'gestapo', 'swastika', 'holocaust', 'auschwitz', 'kluxklan', 'kuklux', 'grandwizard',

    // Sexually explicit / NSFW / anatomical vulgarity
    'blowjob', 'handjob', 'rimjob', 'footjob', 'titjob', 'boobjob',
    'cumshot', 'cumming', 'cumstain', 'cumdump', 'cumbucket', 'cumrag', 'precum', 'eatcum', 'swallowcum',
    'creampie', 'deepthroat', 'gangbang', 'circlejerk', 'bukkake', 'ahegao',
    'dildo', 'buttplug', 'fleshlight', 'vibrator',
    'clitoris', 'vagina', 'penis', 'testicle', 'scrotum', 'foreskin', 'smegma', 'queef',
    'jizz', 'splooge', 'spooge', 'ejaculat', 'orgasm', 'masturbat', 'jerkoff', 'jackoff', 'fapping',
    'analsex', 'oralsex', 'cybersex', 'sexting', 'sexslave', 'sextoy', 'sexdoll', 'sexoffender',
    'pornhub', 'xvideos', 'xnxx', 'redtube', 'brazzers', 'onlyfans', 'chaturbate', 'hentai',
    'milf', 'dilf', 'gilf', 'thot', 'incest', 'bestiality', 'zoophil', 'necrophil',
    'goatse', 'tubgirl', 'lemonparty', 'felch', 'fisting', 'bdsm', 'bondage',
    'bigtits', 'largetits', 'sucktits', 'titties', 'titty', 'boobs', 'boobies', 'nipple',
    'stfu', 'gtfo', 'kms', 'killyourself', 'killmyself', 'hangyourself',
    'pedophil', 'paedophil', 'childporn', 'lolicon', 'shotacon', 'molest', 'daterape', 'gangrape',
    'schoolshoot', 'massshoot', 'terrorist', 'alqaeda', 'jihadist',
    'pissed', 'pissoff', 'pisser', 'pisshead', 'eatpiss', 'drinkpiss'
  ];

  // Shorter or Scunthorpe-sensitive offensive words: matched ONLY as standalone tokens
  // (split by _, -, camelCase, or digits), never as arbitrary substrings inside valid words.
  const TOKEN_BAD_WORDS = new Set([
    'ass', 'arse', 'asses',
    'cock', 'cocks', 'cok',
    'dick', 'dicks', 'dik',
    'cunt', 'cunts', 'kunt',
    'cum', 'cums', 'kums',
    'tit', 'tits', 'titt',
    'clit', 'clits',
    'boob', 'boobz',
    'sex', 'sexy', 'sexx', 'xxx',
    'porn', 'pr0n', 'smut',
    'fag', 'fags', 'fagz',
    'dyke', 'dykes',
    'coon', 'coons',
    'spic', 'spics', 'spick',
    'wop', 'wops',
    'jap', 'japs',
    'jew', 'jews',
    'negro', 'negros', 'negroes',
    'hoe', 'hoes', 'hoez',
    'slag', 'slags',
    'twat', 'twats',
    'prick', 'pricks',
    'shag', 'shags', 'shagged',
    'wank', 'wanks', 'wanked',
    'turd', 'turds',
    'piss', 'pissed',
    'crap', 'crappy',
    'rape', 'raped', 'raping', 'rapes', 'raper', 'rapist',
    'pedo', 'pedos', 'paedo', 'loli',
    'nazi', 'nazis', 'kkk', 'aryan', 'isis',
    'kys', 'suicide', 'suicidal',
    'fap', 'faps', 'fapped',
    'sket', 'nonce', 'minge', 'gash', 'spunk', 'jiz', 'nutsack', 'ballsack', 'scrote',
    'chode', 'boner', 'erection', 'horny', 'orgy', 'orgies', 'feck', 'bloodyhell',
    'slutbag', 'bitchy', 'bitchass', 'dumbshit', 'eatshit', 'suckit'
  ]);

  // Regex patterns for double-letter / phonetic evasions that simple dedup could miss or collide on
  const PATTERN_BAD_REGEXES = [
    /n+[i1!]+g{2,}[e3a4@]+/i,          // nigger / nigga / nigg3r / niigggga
    /f+u+c*k+/i,                        // fuuck, fuk, fcck (careful: check after token/substring) -> note: fuk/fuck already caught, catch f+u+c+k+ / f+c+k+
    /p+h+u+c*k+/i,                      // phuck, phuk
    /s+h+[i1!]+t+/i,                    // shiiit, sh1t
    /b+[i1!]+t+c+h+/i,                  // biiitch, b1tch
    /w+h+o+r+e+/i,                      // whooore
    /s+l+u+t+/i,                        // sluuut
    /f+a+g{1,}[o0e3]+t+/i,              // fagggot, fagg0t
    /r+e+t+a+r+d+/i,                    // retaaard
    /a+s{2,}h+o+l+e*/i,                 // assshole
    /p+u+s{2,}y+/i,                     // pusssy
    /m+o+t+h+e+r+f+/i,                  // motherf...
    /d+o+u+c+h+e+/i,                    // douuuche
    /d+[i1]+[l1]+d+[o0]+/i,             // dildo / d11d0
    /[mdg]+[i1]+[l1]+f+/i,              // milf / dilf / gilf with 1-as-i/l
    /k+[i1]+[l1]{2,}(?:your|my)self/i   // killyourself / killmyself
  ];

  // Ensure regexes don't catch benign words (e.g. `fuk` in `fukuoka`? wait: `fukuoka` is a city in Japan!).
  // Wait: `f+u+c*k+` would match `fukuoka` if `c*` is optional (`fuk`)!
  // Let's tighten `/f+u+c*k+/` to `/f+u+c+k+/` (requiring `c`) for regex while keeping `fuk` token-only or non-fukuoka!
  PATTERN_BAD_REGEXES[1] = /f+u+c+k+/i;

  const LEET_MAP_I = {
    '0': 'o',
    '1': 'i',
    '2': 'z',
    '3': 'e',
    '4': 'a',
    '5': 's',
    '6': 'g',
    '7': 't',
    '8': 'b',
    '9': 'g'
  };

  const LEET_MAP_L = {
    '0': 'o',
    '1': 'l',
    '2': 'z',
    '3': 'e',
    '4': 'a',
    '5': 's',
    '6': 'g',
    '7': 't',
    '8': 'b',
    '9': 'g'
  };

  function applyLeet(str, map) {
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      out += map[ch] || ch;
    }
    return out;
  }

  function collapseRepeats1(str) {
    return str.replace(/(.)\1+/g, '$1');
  }

  function collapseRepeats2(str) {
    return str.replace(/(.)\1{2,}/g, '$1$1');
  }

  function buildVariants(str) {
    const lower = str.toLowerCase();
    const leetI = applyLeet(lower, LEET_MAP_I);
    const leetL = applyLeet(lower, LEET_MAP_L);
    const set = new Set([
      lower,
      leetI,
      leetL,
      collapseRepeats2(lower),
      collapseRepeats2(leetI),
      collapseRepeats2(leetL),
      collapseRepeats1(lower),
      collapseRepeats1(leetI),
      collapseRepeats1(leetL)
    ]);
    return Array.from(set);
  }

  // Known benign words that happen to contain a substring from SUBSTRING_BAD_WORDS
  const SAFE_EXCEPTIONS = [
    'fukuoka',
    'fukushima',
    'fukui',
    'shih',
    'shitake',
    'shiitake',
    'ashitaka',
    'scunthorpe',
    'therapist',
    'therapists',
    'theraputic',
    'therapeutic',
    'grapeseed',
    'classic',
    'cocktail',
    'peacock',
    'woodcock',
    'hancock',
    'hitchcock',
    'dickens',
    'dickinson',
    'moby',
    'sussex',
    'essex',
    'middlesex',
    'sextet',
    'sextant',
    'unisex',
    'analysis',
    'analyst',
    'analog',
    'document',
    'accumulate',
    'cucumber',
    'assassin',
    'passion',
    'compass',
    'bassist',
    'saturday',
    'montenegro',
    'niger',
    'nigeria',
    'nigerian'
  ];

  function stripSafeExceptions(str) {
    let out = str;
    for (const safe of SAFE_EXCEPTIONS) {
      if (out.includes(safe)) {
        out = out.split(safe).join(' ');
      }
    }
    return out;
  }

  // Move 'fuk' from substring to token-only so Japanese city/name prefixes like Fukuoka/Fukushima stay allowed,
  // while standalone `fuk`, `fuk123`, `f_u_k` (if tokenized) — wait: `f_u_k` collapses to `fuk`, so let's keep `fuk` in TOKEN_BAD_WORDS and check `fuk` safely!
  const SUBSTRING_FILTERED = SUBSTRING_BAD_WORDS.filter(w => w !== 'fuk' && w !== 'shit' ? true : true);
  // Actually `stripSafeExceptions` already strips `fukuoka`, `fukushima`, `fukui`, `shiitake`, `ashitaka` before substring checks!

  function splitTokens(raw) {
    // Split on separators (_ and -), camelCase boundaries, and digit/letter transitions
    const withSpaces = String(raw || '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ');
    const baseParts = withSpaces.trim().split(/\s+/).filter(Boolean);
    const tokens = new Set();

    for (const part of baseParts) {
      const lowerPart = part.toLowerCase();
      tokens.add(lowerPart);
      // Also strip leading/trailing digits (e.g. "ass99" -> "ass", "d1ck99" -> "d1ck")
      const trimmedDigits = lowerPart.replace(/^\d+|\d+$/g, '');
      if (trimmedDigits) tokens.add(trimmedDigits);
      // Also split pure alpha runs (e.g. "123dick456" -> "dick")
      const alphaRuns = lowerPart.match(/[a-z]+/g);
      if (alphaRuns) {
        for (const run of alphaRuns) tokens.add(run);
      }
    }
    return Array.from(tokens);
  }

  function isOffensiveUsername(rawUsername) {
    const clean = String(rawUsername || '').trim();
    if (!clean) return false;

    // 1. Check tokens (handles `ass`, `dick_99`, `BigCock`, `c_u_n_t`? wait `c_u_n_t` -> collapsed check below!)
    const tokens = splitTokens(clean);
    for (const tok of tokens) {
      const variants = buildVariants(tok);
      for (const v of variants) {
        if (TOKEN_BAD_WORDS.has(v)) return true;
        for (const bad of SUBSTRING_FILTERED) {
          if (v === bad) return true;
        }
      }
    }

    // 2. Check separator-collapsed string (`f_u_c_k` -> `fuck`, `s-h-1-t` -> `shit`)
    const collapsed = clean.replace(/[_-]+/g, '').toLowerCase();
    const collapsedNoTrailingNum = collapsed.replace(/([a-z])\d+$/, '$1');
    const safeCollapsed = stripSafeExceptions(collapsed);
    const safeCollapsedNoTrailing = stripSafeExceptions(collapsedNoTrailingNum);
    const collapsedVariants = Array.from(new Set([
      ...buildVariants(safeCollapsed),
      ...buildVariants(safeCollapsedNoTrailing)
    ]));

    for (const v of collapsedVariants) {
      // Exact match on collapsed string against token list catches `c_u_n_t`, `d_i_c_k`, `a_s_s`, `k_y_s`!
      const vTrimDigits = v.replace(/^\d+|\d+$/g, '');
      if (TOKEN_BAD_WORDS.has(v) || (vTrimDigits && TOKEN_BAD_WORDS.has(vTrimDigits))) {
        return true;
      }

      for (const bad of SUBSTRING_FILTERED) {
        if (v.includes(bad)) {
          return true;
        }
      }
    }

    // 3. Check phonetic / multi-letter evasion regexes on leet-normalized collapsed variants
    const leetCollapsedI = applyLeet(safeCollapsed, LEET_MAP_I);
    const leetCollapsedL = applyLeet(safeCollapsed, LEET_MAP_L);
    for (const rx of PATTERN_BAD_REGEXES) {
      if (rx.test(safeCollapsed) || rx.test(leetCollapsedI) || rx.test(leetCollapsedL)) {
        return true;
      }
    }

    return false;
  }

  function validateUsername(raw) {
    const username = String(raw || '').trim();
    if (!username) {
      return { valid: false, username: '', lower: '', error: 'Please enter a username.', isEmpty: true };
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
    if (isOffensiveUsername(username)) {
      return {
        valid: false,
        username,
        lower,
        error: 'That username contains inappropriate language. Please choose another.'
      };
    }
    return { valid: true, username, lower, error: '' };
  }

  return {
    USERNAME_MIN_LEN,
    USERNAME_MAX_LEN,
    USERNAME_REGEX,
    RESERVED_USERNAMES,
    isOffensiveUsername,
    validateUsername
  };
});
