(() => {
  const quoteEl = document.getElementById('quote');
  const inputEl = document.getElementById('input');
  const timeEl = document.getElementById('time');
  const wpmEl = document.getElementById('wpm');
  const accEl = document.getElementById('accuracy');
  const errEl = document.getElementById('errors');
  const difficultyEl = document.getElementById('difficulty');
  const languageEl = document.getElementById('language');
  const toggleSoundEl = document.getElementById('toggle-sound');
  const toggleAutoEl = document.getElementById('toggle-auto');
  const btnNew = document.getElementById('btn-new');
  const btnRestart = document.getElementById('btn-restart');
  const modal = document.getElementById('result-modal');
  const rTime = document.getElementById('r-time');
  const rWpm = document.getElementById('r-wpm');
  const rAcc = document.getElementById('r-acc');
  const rErr = document.getElementById('r-err');
  const rRetry = document.getElementById('r-retry');
  const errorTable = document.getElementById('error-table');

  /**
   * Quotes pool (Malayalam + English). Hard levels use longer/symbol-heavy strings.
   */
  const QUOTES = {
    easy: [
      { text: 'Typing practice begins here.', lang: 'en' },
      { text: 'ഇന്ന് നല്ലൊരു ദിവസം.', lang: 'ml' },
      { text: 'Keep going and have fun!', lang: 'en' },
      { text: 'പഠനം പ്രയാസമല്ല.', lang: 'ml' },
      { text: 'Small steps make big changes.', lang: 'en' },
      { text: 'The quick brown fox jumps over the lazy dog.', lang: 'en' },
      { text: 'പുതിയ അറിവുകൾ നേടുക.', lang: 'ml' },
      { text: 'Practice makes perfect.', lang: 'en' },
      { text: 'ennnum akku ninakku vunnathu thechhum aakkku', lang: 'ml' }
    ],
    medium: [
      { text: 'Consistency beats intensity; ten minutes daily is enough to improve.', lang: 'en' },
      { text: 'നമ്മുടെ ഭാഷയിൽ ടൈപ്പ് ചെയ്യുന്നത് അഭ്യാസം കൊണ്ട് ലളിതമാകുന്നു.', lang: 'ml' },
      { text: 'Errors teach us more than perfect runs — learn from them.', lang: 'en' },
      { text: 'Practice slowly; accuracy first, speed next.', lang: 'en' },
      { text: 'ശുദ്ധമായ പതുക്കെയുള്ള ടൈപ്പിംഗ് പിന്നെ വേഗത.', lang: 'ml' },
      { text: 'The early bird catches the worm, but the second mouse gets the cheese.', lang: 'en' },
      { text: 'കഠിനാധ്വാനം വിജയത്തിന്റെ താക്കോലാണ്.', lang: 'ml' },
      { text: 'Never underestimate the power of a good book.', lang: 'en' }
    ],
    hard: [
      { text: 'Discipline is choosing what you want most over what you want now.', lang: 'en' },
      { text: 'പാഠഭാഗങ്ങൾ ടൈപ്പ് ചെയ്യുമ്പോൾ മനസ്സാക്ഷി ഉറച്ച് ശ്രദ്ധ കേന്ദ്രീകരിക്കുക.', lang: 'ml' },
      { text: 'Symbols & punctuation test-focus: { [ ( ) ] } ! ? ; : — “quotes”.', lang: 'en' },
      { text: 'Fingers map to keys; reduce hand travel — use correct posture.', lang: 'en' },
      { text: 'വാക്കുകളുടെ ഇടവേളകൾ, ചിഹ്നങ്ങൾ, വലിയക്ഷരം/ചെറുക്ഷരം — എല്ലാം ശ്രദ്ധിക്കുക.', lang: 'ml' },
      { text: 'The greatest glory in living lies not in never falling, but in rising every time we fall.', lang: 'en' },
      { text: 'ജീവിതത്തിൽ ഏറ്റവും വലിയ മഹത്വം ഒരിക്കലും വീഴാതിരിക്കുന്നതിലല്ല, ഓരോ തവണ വീഴുമ്പോഴും എഴുന്നേൽക്കുന്നതിലാണ്.', lang: 'ml' },
      { text: 'Complex algorithms and data structures are essential for efficient software development.', lang: 'en' }
    ]
  };

  let state = {
    target: '',
    startedAt: null,
    timerId: null,
    done: false,
    errors: [], // { index, expected, got }
    lastErrorBeepAt: 0,
  };

  let taskMode = false;
  let currentTaskIndex = 0;
  const TASKS = [
    { text: 'Complete this sentence: "The quick brown fox..."', reward: 'Well done!' },
    { text: 'Type the Malayalam word for "hello": "നമസ്കാരം"', reward: 'Great job!' },
    { text: 'Type the phrase: "Never give up on your dreams."', reward: 'Fantastic!' },
    { text: 'Upliance.ai is an AI-powered home appliance brand.', reward: 'Well done!' },
    { text: 'Write down the numbers from 1 to 10: "1 2 3 4 5 6 7 8 9 10"', reward: 'Excellent!' },
    { text: 'Type the famous quote: "The only way to do great work is to love what you do."', reward: 'Inspiring!' },
    { text: 'Spell out the word "programming" backwards.', reward: 'Clever!' },
    { text: 'Type the first five prime numbers: "2 3 5 7 11"', reward: 'Math Whiz!' },
    { text: 'ninakku ithu aavula', reward: 'Malayalam Master!' },
    { text: 'NJAN MARK CHEYTHA STALATHU TEXTONNUM VARUNNILLA ATHU NOKKI VENAM ENIKKU ADIKKAN', reward: 'Malayalam Expert!' },
    { text: 'മലയാളത്തിൽ ടൈപ്പ് ചെയ്യാൻ പഠിക്കുന്നത് വളരെ നല്ലതാണ്', reward: 'Malayalam Pro!' },
    { text: 'കേരളത്തിന്റെ തനതായ ഭാഷയാണ് മലയാളം', reward: 'Kerala Pride!' },
    { text: 'ഇന്നത്തെ കാലത്ത് കമ്പ്യൂട്ടറിൽ മലയാളം ടൈപ്പ് ചെയ്യാൻ അറിയണം', reward: 'Tech Savvy!' },
    { text: 'മലയാളം ടൈപ്പിംഗ് പരിശീലിക്കുന്നതിന് നന്ദി', reward: 'Thank You!' },
    { text: 'നിങ്ങൾ വളരെ നന്നായി മലയാളം ടൈപ്പ് ചെയ്യുന്നു', reward: 'Excellent Typing!' }
  ];

  function setTask(index) {
    taskMode = true;
    currentTaskIndex = index % TASKS.length;
    resetGame(TASKS[currentTaskIndex].text);
  }

  function chooseQuote() {
    const level = difficultyEl.value || 'medium';
    const pool = QUOTES[level] || [];
    const lang = languageEl ? languageEl.value : 'en';
    const filtered = pool.filter(q => (lang === 'mixed') ? true : q.lang === lang);
    const base = filtered.length ? filtered : pool;
    const chosen = base[Math.floor(Math.random() * base.length)];
    return chosen ? chosen.text : '';
  }

  function renderQuote(target) {
    quoteEl.innerHTML = '';
    [...target].forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'char';
      if (ch === ' ') span.classList.add('space');
      span.dataset.index = String(idx);
      span.textContent = ch;
      quoteEl.appendChild(span);
    });
    setActive(0);
  }

  function resetGame(newText) {
    const text = newText ?? chooseQuote();
    state = { target: text, startedAt: null, timerId: null, done: false, errors: [] };
    renderQuote(text);
    inputEl.value = '';
    updateStats(0);
    stopTimer();
    timeEl.textContent = '0.0';
    inputEl.focus();
  }

  function setActive(index) {
    const prev = quoteEl.querySelector('.char.active');
    if (prev) prev.classList.remove('active', 'highlight'); // Remove previous highlights
    const el = quoteEl.querySelector(`.char[data-index="${index}"]`);
    if (el) {
      el.classList.add('active', 'highlight'); // Add new highlights
    }
  }

  function startTimer() {
    if (state.startedAt) return;
    state.startedAt = performance.now();
    state.timerId = setInterval(() => {
      const secs = (performance.now() - state.startedAt) / 1000;
      timeEl.textContent = secs.toFixed(1);
      updateStats(secs);
    }, 100);
  }

  function stopTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
  }

  function computeWpm(charsTyped, seconds) {
    if (!seconds) return 0;
    const words = charsTyped / 5; // standard WPM metric
    return Math.max(0, Math.round((words / (seconds / 60))));
  }

  function updateStats(seconds) {
    const typed = inputEl.value;
    const len = typed.length;
    const total = state.target.length;
    const wpm = computeWpm(len, seconds);
    const errors = state.errors.length;
    const correct = Math.max(0, len - errors);
    const acc = total === 0 ? 100 : Math.max(0, Math.min(100, Math.round((correct / Math.max(1, len)) * 100)));
    wpmEl.textContent = String(wpm);
    accEl.textContent = String(acc);
    errEl.textContent = String(errors);
  }

  function evaluate() {
    const typed = inputEl.value;
    const target = state.target;
    const minLen = Math.min(typed.length, target.length);
    state.errors = [];

    // Reset styles
    quoteEl.querySelectorAll('.char').forEach(el => {
      el.classList.remove('correct', 'incorrect');
    });

    // Compare per character
    for (let i = 0; i < minLen; i++) {
      const expected = target[i];
      const got = typed[i];
      const span = quoteEl.querySelector(`.char[data-index="${i}"]`);
      if (!span) continue;
      if (expected === got) {
        span.classList.add('correct');
      } else {
        span.classList.add('incorrect');
        state.errors.push({ index: i, expected, got });
      }
    }

    // Extra typed beyond target are errors
    for (let i = minLen; i < typed.length; i++) {
      const got = typed[i];
      state.errors.push({ index: i, expected: '∅', got });
    }

    setActive(typed.length);

    // Sound on new error (debounced)
    if (toggleSoundEl && toggleSoundEl.checked) {
      const now = performance.now();
      const debounceMs = 90;
      if (state.errors.length > 0 && now - state.lastErrorBeepAt > debounceMs) {
        beep();
        state.lastErrorBeepAt = now;
      }
    }

    // Finish when fully matched length and every char equals
    if (typed.length === target.length && state.errors.length === 0) {
      finish();
    }
  }

  function finish() {
    if (state.done) return;
    state.done = true;
    stopTimer(); // Ensure timer stops
    const seconds = state.startedAt ? (performance.now() - state.startedAt) / 1000 : 0;
    const wpm = computeWpm(state.target.length, seconds);
    const accuracy = 100; // since finished only when no errors remain

    rTime.textContent = `${seconds.toFixed(1)}s`;
    rWpm.textContent = String(wpm);
    rAcc.textContent = `${accuracy}%`;
    rErr.textContent = String(state.errors.length);

    // Error table: include near-context of mistakes from last evaluate run
    errorTable.innerHTML = '';
    if (state.errors.length === 0) {
      const ok = document.createElement('div');
      ok.className = 'error-row';
      ok.innerHTML = '<div class="col">—</div><div class="col">Perfect</div><div class="col">No errors</div>';
      errorTable.appendChild(ok);
    } else {
      state.errors.forEach((e, idx) => {
        const row = document.createElement('div');
        row.className = 'error-row';
        row.innerHTML = `
          <div class="col">#${idx + 1}</div>
          <div class="col expected">exp: ${escapeHtml(showChar(e.expected))}</div>
          <div class="col got">got: ${escapeHtml(showChar(e.got))}</div>
        `;
        errorTable.appendChild(row);
      });
    }

    // Auto-next on perfect finish
    if (state.errors.length === 0 && toggleAutoEl && toggleAutoEl.checked) {
      quoteEl.classList.add('finished');
      setTimeout(() => {
        quoteEl.classList.remove('finished');
        resetGame();
      }, 900);
      return;
    }

    if (taskMode && state.errors.length === 0) {
      alert(TASKS[currentTaskIndex].reward);
      taskMode = false;
      resetGame();
      return;
    }

    try { modal.showModal(); } catch { modal.setAttribute('open', ''); }
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = 520;
      g.gain.value = 0.06;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      setTimeout(() => { o.stop(); ctx.close(); }, 90);
    } catch {}
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }

  function showChar(ch) {
    if (ch === ' ') return '␣';
    if (ch === '\n') return '↵';
    if (ch === '\t') return '⇥';
    if (ch === '∅') return '∅';
    return ch;
  }

  // Events
  inputEl.addEventListener('input', () => {
    if (!state.startedAt && inputEl.value.length > 0) startTimer();
    evaluate();
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      // Allow Ctrl+Enter to finish even with errors to see report
      finish();
      e.preventDefault();
    }
  });

  btnRestart.addEventListener('click', () => resetGame(state.target));
  btnNew.addEventListener('click', () => resetGame());
  document.getElementById('btn-task').addEventListener('click', () => setTask(currentTaskIndex + 1));
  rRetry.addEventListener('click', (e) => {
    e.preventDefault();
    resetGame(state.target);
    try { modal.close(); } catch { modal.removeAttribute('open'); }
  });

  difficultyEl.addEventListener('change', () => resetGame());
  if (languageEl) languageEl.addEventListener('change', () => resetGame());

  // Init
  resetGame();
})();


