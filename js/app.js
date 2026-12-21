(function () {
  const SECRET_CODE = '1438';
  const ADMIN_CODE = '1433';
  const STATE_KEY = 'lalli_world_state_v2';
  const FEEDBACK_KEY = 'lalli_feedback_list_v1';
  const ADMIN_EMAIL = 'klennyok@gmail.com';

  let enteredCode = '';
  let showDigits = false;
  let unlocked = false;
  let currentPage = 0;

  // Persistent state object
  const defaultState = {
    unlocked: false,
    currentPage: 0,
    storySceneIdx: 0,
    letterOpened: false,
    revealedCards: [],
    careSelected: [],
    openWhenSelected: [],
    wishlistSelected: [],
    claimedCoupons: [],
    giftOpened: false,
    giftHugCount: 0,
    memoriesFilter: 'all',
    memoriesPage: 0,
    smilePct: 10,
  };

  let state = { ...defaultState };
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      state = { ...defaultState, ...JSON.parse(raw) };
    }
  } catch {
    state = { ...defaultState };
  }

  function saveState(patch = {}) {
    state = { ...state, ...patch };
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {}
  }

  const gate = document.getElementById('password-gate');
  const worldMain = document.getElementById('world-main');
  const pinRow = document.getElementById('pin-row');
  const pinSlots = Array.from(document.querySelectorAll('.pin-slot'));
  const gateFeedback = document.getElementById('gate-feedback');
  const toggleVisBtn = document.getElementById('toggle-visibility-btn');
  const heartEnterBtn = document.getElementById('heart-enter-btn');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicLabel = document.getElementById('music-label');
  const topLockBtn = document.getElementById('top-lock-btn');
  const smilePill = document.getElementById('smile-meter-pill');
  const smilePctEl = document.getElementById('smile-pct');

  const pages = Array.from(document.querySelectorAll('.book-page'));
  const chapterPill = document.getElementById('chapter-pill');
  const pageDotsWrap = document.getElementById('page-dots');
  const navPrevBtn = document.getElementById('nav-prev-btn');
  const navNextBtn = document.getElementById('nav-next-btn');
  const mobBackBtn = document.getElementById('mob-back-btn');
  const mobNextBtn = document.getElementById('mob-next-btn');
  const iphoneJumpBtns = Array.from(document.querySelectorAll('.iphone-tab-btn[data-jump]'));

  const burst = LoveEffects.createCelebrationBurst(document.getElementById('celebration-canvas'));
  LoveEffects.initCursorTrail(document.getElementById('cursor-trail-canvas'));
  LoveEffects.initStarfieldCanvas(document.getElementById('gate-sky-canvas'), { stars: 145, hearts: 28, fireflies: 24 });

  // Render consistent kawaii doodle bears
  const gateBearsStage = document.getElementById('gate-bears-stage');
  TeddyArt.renderCoupleSvg(gateBearsStage, { width: 260, height: 122, hugging: false, moodLeft: 'happy', moodRight: 'normal' });
  TeddyArt.renderSingleContainer(document.getElementById('letter-bear-container'), 'brown', 'holdingHeart');
  TeddyArt.renderCoupleSvg(document.getElementById('garden-bears-overlay'), { width: 200, height: 106, hugging: true, moodLeft: 'happy', moodRight: 'happy' });
  TeddyArt.renderSingleContainer(document.getElementById('reasons-bear-left'), 'brown', 'waving');
  TeddyArt.renderSingleContainer(document.getElementById('reasons-bear-right'), 'white', 'holdingHeart');
  TeddyArt.renderCoupleSvg(document.getElementById('ending-bears-wrap'), { width: 230, height: 118, hugging: true, moodLeft: 'happy', moodRight: 'shy' });
  TeddyArt.renderCoupleSvg(document.getElementById('signature-bears-bg'), { width: 215, height: 110, hugging: true, moodLeft: 'happy', moodRight: 'shy' });

  // =========================================================
  // SMILE METER + INTERACTIVE BEAR TICKLE / POKE
  // =========================================================
  let smileCelebrated = false;
  function boostSmile(amount = 6) {
    const next = Math.min(100, Number(state.smilePct || 10) + amount);
    saveState({ smilePct: next });
    if (smilePctEl) smilePctEl.textContent = next >= 100 ? '100% 💖' : `${next}%`;
    if (next >= 100 && !smileCelebrated) {
      smileCelebrated = true;
      LoveAudio.playGiftBurst();
      burst({ x: window.innerWidth / 2, y: 120, count: 60, petalRain: true });
    }
  }

  if (smilePctEl) {
    const cur = Number(state.smilePct || 10);
    smilePctEl.textContent = cur >= 100 ? '100% 💖' : `${cur}%`;
  }

  const BEAR_LINES = [
    'Hehe that tickles, Lalli! 🤭💗',
    'Mwah!! Forehead kiss for Bangaram! 💋',
    'Chala miss avthunna ra bestieeee! 🥺🧸',
    'Nuvvu navvithe chalu ra naaku! 😊💖',
    'Sending 1000 extra hugs right now! 🫂❤️',
    'Tondaraga set avvu Lalli! 🌸✨',
  ];
  let bearLineIdx = 0;

  [
    'gate-bears-stage',
    'letter-bear-container',
    'reasons-bear-left',
    'reasons-bear-right',
    'ending-bears-wrap',
    'signature-bears-bg',
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('pokeable-bear');
    el.title = 'Tap the teddy! 🧸';
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      el.classList.remove('bouncing');
      void el.offsetWidth;
      el.classList.add('bouncing');
      LoveAudio.playKeyTap((bearLineIdx % 7) + 2);

      const rect = el.getBoundingClientRect();
      const toast = document.createElement('div');
      toast.className = 'bear-toast';
      toast.textContent = BEAR_LINES[bearLineIdx % BEAR_LINES.length];
      toast.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, rect.left + rect.width / 2))}px`;
      toast.style.top = `${Math.max(60, rect.top)}px`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 1550);

      bearLineIdx++;
      burst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count: 14 });
      if (unlocked) boostSmile(5);
    });
  });

  // =========================================================
  // LIVE TEXTING TYPING ENGINE (WITH CANCELLATION TOKENS)
  // =========================================================
  const activeTypeTokens = new WeakMap();

  function typeText(el, text, speed = 13) {
    if (!el) return Promise.resolve();
    const token = {};
    activeTypeTokens.set(el, token);
    el.classList.add('active', 'visible');
    el.textContent = '';

    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    el.appendChild(cursor);

    return new Promise((resolve) => {
      let idx = 0;
      const chars = Array.from(text); // Safe for multi-byte emojis!
      const timer = setInterval(() => {
        if (activeTypeTokens.get(el) !== token) {
          clearInterval(timer);
          cursor.remove();
          resolve(false);
          return;
        }
        if (idx < chars.length) {
          cursor.insertAdjacentText('beforebegin', chars[idx]);
          idx++;
        } else {
          clearInterval(timer);
          cursor.remove();
          resolve(true);
        }
      }, speed);
    });
  }

  let seqRunId = 0;
  async function typeSequence(elements, speed = 13, pauseMs = 140) {
    const myRun = ++seqRunId;
    elements.forEach((el) => {
      el.textContent = '';
      el.classList.remove('active', 'visible');
    });
    for (const el of elements) {
      if (seqRunId !== myRun) return false;
      const completed = await typeText(el, el.dataset.text || '', speed);
      if (!completed || seqRunId !== myRun) return false;
      if (pauseMs > 0) await new Promise((r) => setTimeout(r, pauseMs));
    }
    return true;
  }

  function updateMusicButton() {
    const playing = LoveAudio.isPlaying();
    musicToggleBtn.classList.toggle('is-playing', playing);
    musicToggleBtn.setAttribute('aria-pressed', String(playing));
    musicLabel.textContent = playing ? 'Music: On' : 'Music: Off';
  }

  musicToggleBtn.addEventListener('click', () => {
    LoveAudio.toggleMusic();
    updateMusicButton();
  });

  // =========================================================
  // PASSWORD GATE
  // =========================================================
  function renderPinSlots() {
    pinSlots.forEach((slot, idx) => {
      const char = enteredCode[idx] || '';
      slot.classList.toggle('filled', Boolean(char));
      slot.textContent = char ? (showDigits ? char : '💗') : '';
    });
  }

  function pushDigit(d) {
    if (unlocked || enteredCode.length >= 4) return;
    enteredCode += String(d);
    LoveAudio.playKeyTap(d);
    renderPinSlots();
    gateFeedback.classList.remove('error', 'success');
    gateFeedback.textContent =
      enteredCode.length === 4 ? 'Tap the heart to come in, Lalli 💗' : '';
  }

  function backspaceDigit() {
    if (unlocked || !enteredCode.length) return;
    enteredCode = enteredCode.slice(0, -1);
    LoveAudio.playKeyTap(1);
    renderPinSlots();
    gateFeedback.textContent = '';
    gateFeedback.classList.remove('error', 'success');
  }

  function clearDigits() {
    if (unlocked) return;
    enteredCode = '';
    renderPinSlots();
    gateFeedback.textContent = '';
    gateFeedback.classList.remove('error', 'success');
  }

  function animateGateBearsRunAndHug() {
    let step = 0;
    const total = 28;
    const timer = setInterval(() => {
      step++;
      const t = Math.min(1, step / total);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const gap = 82 - ease * 54;
      const bob = step < total ? -Math.abs(Math.sin(step * 0.7)) * 8 : 0;
      const cx = 130;
      const cy = 68 + bob;
      gateBearsStage.innerHTML = `
        <svg viewBox="0 0 260 122" width="260" height="122" aria-hidden="true" style="overflow:visible">
          ${TeddyArt.singleBearSvg('white', { x: cx - gap, y: cy, scale: 0.72, facing: 1, mood: 'happy', sit: false })}
          ${TeddyArt.singleBearSvg('brown', { x: cx + gap, y: cy, scale: 0.72, facing: -1, mood: t > 0.7 ? 'shy' : 'happy', sit: false })}
          <path d="M 0 8 C -10 -2 -10 -12 0 -5 C 10 -12 10 -2 0 8 Z"
                transform="translate(${cx}, ${cy - 42}) scale(${0.6 + ease * 0.7})"
                fill="#FF5E97" stroke="#3D2B2E" stroke-width="1.6"/>
        </svg>
      `;
      if (step >= total) clearInterval(timer);
    }, 32);
  }

  function enterWorld(restoring = false) {
    unlocked = true;
    if (!restoring) {
      resetSessionSelections();
      saveState({ unlocked: true, currentPage: 0 });
    } else {
      saveState({ unlocked: true });
    }
    worldMain.classList.remove('hidden');
    topLockBtn.classList.remove('hidden');
    smilePill?.classList.remove('hidden');

    if (restoring) {
      gate.classList.add('hidden');
      worldMain.classList.add('is-visible');
      initWorldAfterUnlock(true);
      return;
    }

    gate.classList.add('is-exiting');
    requestAnimationFrame(() => {
      worldMain.classList.add('is-visible');
    });
    initWorldAfterUnlock(false);
    setTimeout(() => {
      gate.classList.add('hidden');
    }, 850);
  }

  function getLocalFeedbacks() {
    try {
      return JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveLocalFeedback(entry) {
    try {
      const list = getLocalFeedbacks().filter((x) => x.id !== entry.id);
      list.unshift(entry);
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(0, 100)));
    } catch {}
  }

  const gateCard = document.querySelector('.gate-card');
  const adminPanel = document.getElementById('admin-panel');
  const adminList = document.getElementById('admin-list');
  const adminMailtoBtn = document.getElementById('admin-mailto-btn');

  async function openAdminPanel() {
    LoveAudio.playSparkleChime();
    gateCard.classList.add('hidden');
    adminPanel.classList.remove('hidden');
    adminList.innerHTML = '<p style="margin:0;color:#ffd2e6;">Loading Lalli\'s replies...</p>';

    let serverItems = [];
    if (location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/feedback?code=1433');
        if (res.ok) {
          const data = await res.json();
          serverItems = Array.isArray(data.items) ? data.items : [];
        }
      } catch {}
    }

    const mergedMap = new Map();
    [...serverItems, ...getLocalFeedbacks()].forEach((it) => {
      if (it && !mergedMap.has(it.id)) mergedMap.set(it.id, it);
    });
    const all = Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    if (!all.length) {
      adminList.innerHTML = '<p style="margin:0;color:#ffd2e6;">No replies from Lalli yet! Once she submits her stars &amp; opinion on the last page, it will appear right here. 🥺💗</p>';
      return;
    }

    const latest = all[0];
    const mailSub = encodeURIComponent(`Lalli rated your site ${latest.stars}/5 Stars! ❤️`);
    const mailBody = encodeURIComponent(
      `Rating: ${'★'.repeat(latest.stars)}${'☆'.repeat(5 - latest.stars)} (${latest.stars}/5)\n\nLalli's Opinion:\n${latest.opinion || '(No note)'}\n\nTime: ${latest.createdAt}`
    );
    adminMailtoBtn.href = `mailto:${ADMIN_EMAIL}?subject=${mailSub}&body=${mailBody}`;

    adminList.innerHTML = '';
    all.forEach((it) => {
      const card = document.createElement('div');
      card.className = 'admin-item';
      const starsStr = '★'.repeat(it.stars || 0) + '☆'.repeat(Math.max(0, 5 - (it.stars || 0)));
      const when = it.createdAt ? new Date(it.createdAt).toLocaleString() : '';
      card.innerHTML = `
        <div class="admin-item-head">
          <span>${starsStr} (${it.stars}/5)</span>
          <span>${when}</span>
        </div>
        <p class="admin-item-body"></p>
      `;
      card.querySelector('.admin-item-body').textContent = it.opinion || '(No written note — just stars)';
      adminList.appendChild(card);
    });
  }

  document.getElementById('admin-refresh-btn')?.addEventListener('click', openAdminPanel);
  document.getElementById('admin-clear-btn')?.addEventListener('click', () => {
    try { localStorage.removeItem(FEEDBACK_KEY); } catch {}
    openAdminPanel();
  });
  document.getElementById('admin-back-btn')?.addEventListener('click', () => {
    adminPanel.classList.add('hidden');
    gateCard.classList.remove('hidden');
    enteredCode = '';
    renderPinSlots();
    gateFeedback.textContent = '';
    gateFeedback.classList.remove('error', 'success');
  });

  function submitCode() {
    if (unlocked) return;
    if (enteredCode === ADMIN_CODE) {
      enteredCode = '';
      renderPinSlots();
      openAdminPanel();
      return;
    }
    if (enteredCode === SECRET_CODE) {
      gateFeedback.classList.remove('error');
      gateFeedback.classList.add('success');
      gateFeedback.textContent = 'YAYYYYY!! MY FAVOURITE GIRL LALLI IS HERE!! ❤️🎉🥺';

      LoveAudio.startMusic();
      updateMusicButton();
      LoveAudio.playGiftBurst();

      animateGateBearsRunAndHug();
      burst({ count: 70 });
      setTimeout(() => burst({ count: 55 }), 450);

      setTimeout(() => enterWorld(false), 1650);
    } else {
      LoveAudio.playError();
      gateFeedback.classList.remove('success');
      gateFeedback.classList.add('error');
      gateFeedback.textContent = "Ayyooo bangaram, that's not our little secret code! Try again, Lalli. 🥺💗";
      pinRow.classList.remove('shake');
      void pinRow.offsetWidth;
      pinRow.classList.add('shake');
      enteredCode = '';
      setTimeout(renderPinSlots, 350);
    }
  }

  document.querySelectorAll('.key-btn[data-digit]').forEach((btn) => {
    btn.addEventListener('click', () => pushDigit(btn.dataset.digit));
  });
  document.getElementById('key-back').addEventListener('click', backspaceDigit);
  document.getElementById('key-clear').addEventListener('click', clearDigits);
  heartEnterBtn.addEventListener('click', submitCode);

  toggleVisBtn.addEventListener('click', () => {
    showDigits = !showDigits;
    toggleVisBtn.textContent = showDigits ? '🙈' : '👁️';
    toggleVisBtn.setAttribute('aria-label', showDigits ? 'Hide secret code' : 'Show secret code');
    renderPinSlots();
  });

  window.addEventListener('keydown', (e) => {
    if (!unlocked) {
      if (/^[0-9]$/.test(e.key)) pushDigit(e.key);
      else if (e.key === 'Backspace') backspaceDigit();
      else if (e.key === 'Enter') submitCode();
      return;
    }
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  // =========================================================
  // PAGE-INSIDE-TO-PAGE-INSIDE NAVIGATION
  // =========================================================
  let pageDots = [];
  let onEnterHooks = {};

  function buildPageDots() {
    pageDotsWrap.innerHTML = '';
    pageDots = pages.map((p, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'page-dot' + (idx === currentPage ? ' active' : '');
      dot.title = p.dataset.title || `Page ${idx + 1}`;
      dot.setAttribute('aria-label', `Go to ${p.dataset.title || `Page ${idx + 1}`}`);
      dot.addEventListener('click', () => goToPage(idx));
      pageDotsWrap.appendChild(dot);
      return dot;
    });
  }

  function goToPage(targetIdx, options = {}) {
    const { silent = false, forceHook = false } = options;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    if (targetIdx === currentPage && !forceHook) return;

    pages[currentPage].querySelectorAll('video').forEach((v) => {
      if (!v.paused) v.pause();
    });

    currentPage = targetIdx;
    saveState({ currentPage });
    if (!silent) LoveAudio.playKeyTap((targetIdx % 7) + 1);

    pages.forEach((p, idx) => {
      p.classList.toggle('is-active', idx === currentPage);
      p.classList.toggle('is-prev', idx < currentPage);
      if (idx === currentPage) p.scrollTop = 0;
    });

    pageDots.forEach((d, idx) => d.classList.toggle('active', idx === currentPage));

    const title = pages[currentPage].dataset.title || '';
    chapterPill.textContent = `Page ${currentPage + 1} of ${pages.length} • ${title}`;
    navPrevBtn.disabled = currentPage === 0;
    navNextBtn.classList.toggle('hidden-next', currentPage === pages.length - 1);
    if (mobBackBtn) mobBackBtn.disabled = currentPage === 0;
    if (mobNextBtn) mobNextBtn.classList.toggle('hidden-next', currentPage === pages.length - 1);
    iphoneJumpBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.jump) === currentPage);
    });

    pages[currentPage].querySelectorAll('video[data-src]').forEach((v) => {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    });

    if (onEnterHooks[currentPage]) {
      onEnterHooks[currentPage]();
    }
  }

  navPrevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  navNextBtn.addEventListener('click', () => goToPage(currentPage + 1));
  mobBackBtn?.addEventListener('click', () => goToPage(currentPage - 1));
  mobNextBtn?.addEventListener('click', () => goToPage(currentPage + 1));
  iphoneJumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => goToPage(Number(btn.dataset.jump), { forceHook: true }));
  });

  // Mobile horizontal swipe between pages + lightbox swipe
  let swipeStartX = 0;
  let swipeStartY = 0;
  worldMain.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      swipeStartX = e.touches[0].clientX;
      swipeStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  worldMain.addEventListener(
    'touchend',
    (e) => {
      if (!unlocked || e.changedTouches.length !== 1) return;
      if (e.target.closest('#garden-stage, #wheel-canvas')) return;
      const dx = e.changedTouches[0].clientX - swipeStartX;
      const dy = e.changedTouches[0].clientY - swipeStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (e.target.closest('#photo-lightbox')) {
          if (dx < 0) document.getElementById('lightbox-next-btn')?.click();
          else document.getElementById('lightbox-prev-btn')?.click();
          return;
        }
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      }
    },
    { passive: true }
  );

  const sessionResetCallbacks = [];
  function resetSessionSelections() {
    state = { ...defaultState, unlocked: state.unlocked };
    saveState(state);
    smileCelebrated = false;
    if (smilePctEl) smilePctEl.textContent = '10%';
    sessionResetCallbacks.forEach((fn) => fn());
  }

  // =========================================================
  // WORLD INITIALIZATION (AFTER UNLOCK OR REFRESH RESTORE)
  // =========================================================
  let worldInitialized = false;

  function initWorldAfterUnlock(restoring = false) {
    if (!worldInitialized) {
      worldInitialized = true;

      buildPageDots();
      LoveEffects.initWorldAmbientCanvas(document.getElementById('world-ambient-canvas'));

      setupWelcomePage();
      setupLoveStoryTheater();
      setupLetterSection();
      setupFlowerGarden();
      setupHugStation();
      setupReasonsCards();
      setupLoveLanguagePages();
      setupMoodWheel();
      setupGiftSection();
      setupMemoriesPage();
      setupHoldHandPage();
      setupMoonlightAndEnding();
      setupFeedbackPage();
    }

    const startPage =
      restoring && Number.isInteger(state.currentPage) && state.currentPage >= 0 && state.currentPage < pages.length
        ? state.currentPage
        : 0;
    goToPage(startPage, { silent: true, forceHook: true });
  }

  // =========================================================
  // PAGE 1: WELCOME (LIVE TEXTING REVEAL)
  // =========================================================
  function setupWelcomePage() {
    const welcomeVideo = document.getElementById('welcome-video');
    const lines = Array.from(document.querySelectorAll('#welcome-typing-lines .typed-line'));
    const nextBtn = document.getElementById('welcome-next-btn');

    nextBtn.addEventListener('click', () => goToPage(1));

    onEnterHooks[0] = async () => {
      if (welcomeVideo && welcomeVideo.dataset.src && !welcomeVideo.src) {
        welcomeVideo.src = welcomeVideo.dataset.src;
      }
      welcomeVideo?.play().catch(() => {});
      nextBtn.classList.remove('ready');
      const ok = await typeSequence(lines, 13, 140);
      if (ok) nextBtn.classList.add('ready');
    };
  }

  // =========================================================
  // PAGE 2: LOVE STORY 8-SCENE THEATER (LIVE TYPED CAPTIONS)
  // =========================================================
  function setupLoveStoryTheater() {
    const SCENES = [
      {
        src: 'assets/videos/scene-1-big-hug.mp4',
        title: 'THE BIG HUG 🤗💞',
        desc: "Brown teddy runs right at Lalli's white teddy and hugs her tight... honestly, ninnu ila tight ga hug cheskovali ani undi ra Lalli. 💗✨",
      },
      {
        src: 'assets/videos/scene-2-forehead-kiss.mp4',
        title: 'FOREHEAD KISS 💋🥺',
        desc: 'Brown teddy leans in for a gentle forehead kiss, and white teddy smiles shyly... okka chinni forehead kiss neeku, Bangaram! 💕✨',
      },
      {
        src: 'assets/videos/scene-3-taking-care.mp4',
        title: 'TAKING CARE OF HER 🛌🧸',
        desc: "White teddy is resting because she's unwell, so brown teddy tucks her under a warm blanket... tondaraga set avvu ra Lalli, take good rest! 💗🍵",
      },
      {
        src: 'assets/videos/scene-4-flowers.mp4',
        title: 'FLOWERS FOR HER 🌹💐',
        desc: 'Brown teddy brings a whole bouquet of pink roses just for Lalli... neekosam anni roses techha ra Bangaram! 🥰🌸',
      },
      {
        src: 'assets/videos/scene-5-cuddle-time.mp4',
        title: 'CUDDLE TIME 🧸💞',
        desc: 'Both bears curled up under a cosy blanket... ila nee pakkana kurchoni cuddle cheskovali ani chala miss avthunna ra Lalli. 🥺💗',
      },
      {
        src: 'assets/videos/scene-6-holding-hands.mp4',
        title: 'HOLDING HANDS 🤝🌷',
        desc: 'Walking hand in hand through the garden... nee cheyi pattukoni ila nadavali ra Bangaram, never letting go! 💖🦋',
      },
      {
        src: 'assets/videos/scene-7-comforting-her.mp4',
        title: 'COMFORTING HER 🫂❤️',
        desc: 'White teddy feels low, and brown teddy holds her until she smiles... nuvvu sad ga undoddu Ammu, nenu epudu unna kada neeku! 🥺💞',
      },
      {
        src: 'assets/videos/scene-8-starlight-love.mp4',
        title: 'STARLIGHT LOVE ✨🌙',
        desc: 'Sitting together under a sky full of stars... enni stars unna, naa favourite star epudu nuvve ra Lalli. 🌟💗',
      },
    ];

    let sceneIdx = Number.isInteger(state.storySceneIdx) ? state.storySceneIdx : 0;
    const tabsWrap = document.getElementById('story-scene-tabs');
    const videoEl = document.getElementById('story-stage-video');
    const badgeEl = document.getElementById('story-scene-badge');
    const titleEl = document.getElementById('story-scene-title');
    const descEl = document.getElementById('story-scene-desc');
    const prevBtn = document.getElementById('prev-scene-btn');
    const nextBtn = document.getElementById('next-scene-btn');

    const tabBtns = SCENES.map((_, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene-tab-btn' + (idx === sceneIdx ? ' active' : '');
      b.textContent = `Scene ${idx + 1}`;
      b.addEventListener('click', () => loadScene(idx));
      tabsWrap.appendChild(b);
      return b;
    });

    function loadScene(idx) {
      sceneIdx = (idx + SCENES.length) % SCENES.length;
      saveState({ storySceneIdx: sceneIdx });
      const sc = SCENES[sceneIdx];
      badgeEl.textContent = `SCENE ${sceneIdx + 1} OF ${SCENES.length}`;
      titleEl.textContent = sc.title;
      tabBtns.forEach((b, i) => b.classList.toggle('active', i === sceneIdx));

      if (!videoEl.src.endsWith(sc.src)) {
        videoEl.src = sc.src;
      }
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {});

      typeText(descEl, sc.desc, 16);
    }

    prevBtn.addEventListener('click', () => {
      LoveAudio.playKeyTap(2);
      loadScene(sceneIdx - 1);
    });
    nextBtn.addEventListener('click', () => {
      LoveAudio.playKeyTap(4);
      loadScene(sceneIdx + 1);
    });
    document.getElementById('story-to-letter-btn').addEventListener('click', () => goToPage(2));

    onEnterHooks[1] = () => loadScene(sceneIdx);
  }

  // =========================================================
  // PAGE 3: LETTER & ENVELOPE
  // =========================================================
  function setupLetterSection() {
    const envelope = document.getElementById('envelope-wrapper');
    const prompt = document.getElementById('env-prompt');
    const paper = document.getElementById('letter-paper');
    const letterEl = document.getElementById('letter-text');
    let opened = Boolean(state.letterOpened);

    const LETTER_BODY = `My sweetest Lalli (my bestieeee & Bangaram) 🥺💗,

I know you're not feeling well right now, and honestly, all I wish is that I were right beside you today taking care of you — chala miss avthunna ninnu, Bangaram. 🫂💗

If I were there, I'd bring you crispy waffles, your favourite blue mocktail & hot coffee, hold your hands, brush your hair gently, give you the warmest hugs and take care of you all day. 🧇🍹☕🧸

If I could take away all your discomfort right now, I'd do it without even thinking twice.

Please take care of yourself, Bangaram. Get proper rest, eat well, drink water and don't stress about anything — tondaraga set avvu my bestieeee! 🍵💧🌷

You don't have to act okay every second. Just remember I'm always with you, you're precious, and you deserve all the love in this world.

Hope this little world brings a real smile to your face today. 😊✨

Get well soon, my bestieeee. Sending endless hugs and kisses!

❤️🧸`;

    function revealLetterInstant() {
      envelope.classList.add('opened');
      prompt.classList.add('hidden');
      paper.classList.add('visible');
      letterEl.textContent = LETTER_BODY;
    }

    if (opened) {
      revealLetterInstant();
    }

    function openEnvelope() {
      if (opened) return;
      opened = true;
      saveState({ letterOpened: true });
      LoveAudio.playSparkleChime();
      envelope.classList.add('opening');
      const rect = envelope.getBoundingClientRect();
      burst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count: 38 });

      setTimeout(() => {
        envelope.classList.add('opened');
        prompt.classList.add('hidden');
        paper.classList.add('visible');

        let idx = 0;
        const chars = Array.from(LETTER_BODY);
        const timer = setInterval(() => {
          if (idx < chars.length) {
            letterEl.textContent += chars[idx];
            idx++;
            paper.scrollTop = paper.scrollHeight;
          } else {
            clearInterval(timer);
          }
        }, 18);
      }, 820);
    }

    envelope.addEventListener('click', openEnvelope);
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openEnvelope();
      }
    });

    sessionResetCallbacks.push(() => {
      opened = false;
      envelope.classList.remove('opening', 'opened');
      prompt.classList.remove('hidden');
      paper.classList.remove('visible');
      letterEl.textContent = '';
    });
  }

  // =========================================================
  // PAGE 4: FLOWER GARDEN
  // =========================================================
  function setupFlowerGarden() {
    const countBadge = document.getElementById('flower-count-badge');
    const gardenCanvas = document.getElementById('garden-canvas');
    const gardenStage = document.getElementById('garden-stage');
    let garden = null;

    function ensureGarden() {
      if (garden) return garden;
      garden = LoveEffects.initFlowerGarden(gardenCanvas, (count) => {
        countBadge.textContent = `🌸 ${count} flowers blooming for Lalli`;
      });
      return garden;
    }

    onEnterHooks[3] = () => {
      ensureGarden();
      window.dispatchEvent(new Event('resize'));
    };

    document.getElementById('grow-flower-btn').addEventListener('click', (e) => {
      LoveAudio.playFlowerPop();
      ensureGarden().addFlower();
      const rect = e.currentTarget.getBoundingClientRect();
      burst({ x: rect.left + rect.width / 2, y: rect.top, count: 16, petalRain: true });
    });

    document.getElementById('hundred-flowers-btn').addEventListener('click', () => {
      LoveAudio.playGiftBurst();
      ensureGarden().sendHundredFlowers();
      burst({ x: window.innerWidth * 0.3, y: window.innerHeight * 0.4, count: 55, petalRain: true });
      burst({ x: window.innerWidth * 0.7, y: window.innerHeight * 0.4, count: 55, petalRain: true });
    });

    gardenStage.addEventListener('click', (e) => {
      const rect = gardenStage.getBoundingClientRect();
      LoveAudio.playFlowerPop();
      ensureGarden().addFlower(e.clientX - rect.left, e.clientY - rect.top);
    });
  }

  // =========================================================
  // PAGE 5: TEDDY BEAR HUG STATION (LIVE TYPED REPLIES)
  // =========================================================
  function setupHugStation() {
    const video = document.getElementById('hug-station-video');
    const msgBox = document.getElementById('hug-message-box');

    const ACTIONS = {
      hug: {
        src: 'assets/videos/hug-station-hug.mp4',
        messages: [
          'Sending you the biggest, squishiest bear hug right now, Lalli! Chala miss avthunna ra! 🤗❤️',
          'Wrapping both arms around my Bangaram until you feel warm and safe! 🧸💗',
        ],
      },
      kiss: {
        src: 'assets/videos/hug-station-kiss.mp4',
        messages: [
          'Mwah!! A soft forehead kiss for Lalli to take away all that tiredness! 💋✨',
          'Chinni, oka chinni forehead kiss neeku — tondaraga set avvu ra! 🥺💕',
        ],
      },
      hand: {
        src: 'assets/videos/hug-station-hand.mp4',
        messages: [
          "Holding your hand tight, Lalli... I'm always right here with you! ❤️🌷",
          'Nee cheyi eppatiki vadalanu Bangaram — never feel alone! 🤝💗',
        ],
      },
      extra: {
        src: 'assets/videos/hug-station-extra-hug.mp4',
        messages: [
          'Extra-long cuddle hug for Lalli — never letting go! 🥺💞',
          'One more hug? You get unlimited hugs forever, my bestieeee! 🧸❤️✨',
        ],
      },
    };

    const counters = { hug: 0, kiss: 0, hand: 0, extra: 0 };

    document.querySelectorAll('.hug-action-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.hug;
        const cfg = ACTIONS[key];
        if (!cfg) return;
        LoveAudio.playSparkleChime();

        if (!video.src.endsWith(cfg.src)) video.src = cfg.src;
        video.currentTime = 0;
        video.play().catch(() => {});

        const idx = counters[key] % cfg.messages.length;
        counters[key]++;
        typeText(msgBox, cfg.messages[idx], 18);

        const rect = btn.getBoundingClientRect();
        burst({ x: rect.left + rect.width / 2, y: rect.top, count: 24 });
      });
    });
  }

  // =========================================================
  // PAGE 6: CARE & REASONS CARDS (PERSISTENT + LIVE TYPED)
  // =========================================================
  function setupReasonsCards() {
    const cards = Array.from(document.querySelectorAll('.heart-card'));
    const revealedSet = new Set(Array.isArray(state.revealedCards) ? state.revealedCards : []);

    cards.forEach((card, idx) => {
      const msgEl = card.querySelector('.heart-card-message');
      const fullMsg = msgEl ? msgEl.textContent : '';
      if (revealedSet.has(idx)) {
        card.classList.add('revealed');
      }

      card.addEventListener('click', () => {
        const wasRevealed = card.classList.contains('revealed');
        card.classList.toggle('revealed');
        if (!wasRevealed) {
          revealedSet.add(idx);
          saveState({ revealedCards: Array.from(revealedSet) });
          LoveAudio.playSparkleChime();
          if (msgEl) typeText(msgEl, fullMsg, 16);
          const rect = card.getBoundingClientRect();
          burst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count: 18 });
        } else {
          revealedSet.delete(idx);
          saveState({ revealedCards: Array.from(revealedSet) });
          LoveAudio.playKeyTap(3);
        }
      });
    });

    sessionResetCallbacks.push(() => {
      revealedSet.clear();
      cards.forEach((c) => c.classList.remove('revealed'));
    });
  }

  // =========================================================
  // PAGES 7, 8, 9, 10: LOVE LANGUAGES (LIVE TYPING + PERSISTENCE)
  // =========================================================
  function setupLoveLanguagePages() {
    function wireTilePage(gridId, replyBoxId, stateKey, defaultReply, onClaim, onReset) {
      const tiles = Array.from(document.querySelectorAll(`#${gridId} > button`));
      const replyBox = document.getElementById(replyBoxId);
      const selected = new Set(Array.isArray(state[stateKey]) ? state[stateKey] : []);

      tiles.forEach((tile, idx) => {
        if (selected.has(idx)) {
          tile.classList.add(tile.classList.contains('coupon-ticket') ? 'claimed' : 'selected');
          if (onClaim) onClaim(tile, true);
        }
        tile.addEventListener('click', () => {
          selected.add(idx);
          saveState({ [stateKey]: Array.from(selected) });
          tile.classList.add(tile.classList.contains('coupon-ticket') ? 'claimed' : 'selected');
          if (onClaim) onClaim(tile, true);
          LoveAudio.playSparkleChime();
          typeText(replyBox, tile.dataset.reply || '', 13);
          boostSmile(6);
          const rect = tile.getBoundingClientRect();
          burst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count: 18 });
        });
      });

      sessionResetCallbacks.push(() => {
        selected.clear();
        tiles.forEach((tile) => {
          tile.classList.remove('selected', 'claimed');
          if (onReset) onReset(tile);
        });
        if (replyBox) replyBox.textContent = defaultReply;
      });
    }

    wireTilePage('care-menu-grid', 'care-reply-box', 'careSelected', 'Tap anything you need today, Lalli... 🥺💗');
    wireTilePage('open-when-grid', 'open-when-reply', 'openWhenSelected', 'Pick any note to read what I typed for you... 💌');
    wireTilePage('wishlist-grid', 'wishlist-reply', 'wishlistSelected', 'Tap our dates to lock them in for after you recover! ✨');
    wireTilePage(
      'coupons-grid',
      'coupon-reply',
      'claimedCoupons',
      'None of these ever expire, Lalli... claim as many as you want! 🎟️💗',
      (tile, isClaimed) => {
        const statusEl = tile.querySelector('.coupon-status');
        if (statusEl && isClaimed) statusEl.textContent = 'Claimed by Lalli ❤️';
      },
      (tile) => {
        const statusEl = tile.querySelector('.coupon-status');
        if (statusEl) statusEl.textContent = 'Tap to Claim 💗';
      }
    );
  }

  // =========================================================
  // PAGE 11: MOOD BOOSTER SPIN WHEEL (ZERO BOREDOM!)
  // =========================================================
  function setupMoodWheel() {
    const canvas = document.getElementById('wheel-canvas');
    const spinBtn = document.getElementById('spin-wheel-btn');
    const resultBox = document.getElementById('wheel-result-box');
    if (!canvas || !spinBtn) return;

    const SLICES = [
      { label: '100 Kisses 💋', color: '#ffb5d1', msg: 'JACKPOT!! 100 forehead kisses delivered right to Lalli right now! Mwahhh!! 💋✨' },
      { label: 'Waffles & Blue 🧇', color: '#d8c4ff', msg: 'Crispy golden waffles + icy blue mocktail + hot coffee pass unlocked for my bestieeee! 🧇🍹☕💗' },
      { label: 'Big Bear Hug 🤗', color: '#bde4ff', msg: 'Emergency giant bear hug incoming!! Chala miss avthunna ra Lalli! 🫂❤️' },
      { label: 'Smile +100% 😊', color: '#ffe49e', msg: "Lalli's Smile Boost: +1000%! Nuvvu navvithe world motham bright ga untundi ra! 🌟😊" },
      { label: 'Flower Rain 🌸', color: '#ffc9de', msg: 'Flower rain just for Bangaram!! Tondaraga set avvu Lalli! 🌸🌷💐' },
      { label: '3AM Call 📞', color: '#c4f0d8', msg: 'VIP Midnight Call Ticket! Anytime you feel low, just ring me up! 📞💞' },
      { label: 'Pamper Day 👑', color: '#ffd7be', msg: 'Full Queen Treatment Day for Lalli — zero stress, only smiles! 👑💗' },
      { label: 'Secret Hug 🧸', color: '#e6d0ff', msg: 'Our brown & white bears are sending you extra cosy cuddles right now! 🧸💕' },
    ];

    const ctx = canvas.getContext('2d');
    const r = canvas.width / 2;
    const step = (Math.PI * 2) / SLICES.length;

    SLICES.forEach((sl, i) => {
      const a0 = i * step - Math.PI / 2;
      const a1 = a0 + step;
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.arc(r, r, r - 4, a0, a1);
      ctx.closePath();
      ctx.fillStyle = sl.color;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#442823';
      ctx.stroke();

      ctx.save();
      ctx.translate(r, r);
      ctx.rotate(a0 + step / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#3d2b2e';
      ctx.font = '700 13px Quicksand, sans-serif';
      ctx.fillText(sl.label, r - 18, 5);
      ctx.restore();
    });

    let currentDeg = 0;
    let spinning = false;

    function spin() {
      if (spinning) return;
      spinning = true;
      LoveAudio.playSparkleChime();
      const extraSpins = 360 * (4 + Math.floor(Math.random() * 2));
      const randAngle = Math.floor(Math.random() * 360);
      currentDeg += extraSpins + randAngle;
      canvas.style.transform = `rotate(${currentDeg}deg)`;

      // Determine winning slice under top pointer (0 deg top)
      const norm = ((360 - (currentDeg % 360)) + 360) % 360;
      const sliceDeg = 360 / SLICES.length;
      const winIdx = Math.floor(norm / sliceDeg) % SLICES.length;

      setTimeout(() => {
        spinning = false;
        const win = SLICES[winIdx];
        LoveAudio.playGiftBurst();
        burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.48, count: 45, petalRain: true });
        boostSmile(12);
        typeText(resultBox, win.msg, 14);
      }, 3450);
    }

    spinBtn.addEventListener('click', spin);
    canvas.addEventListener('click', spin);

    sessionResetCallbacks.push(() => {
      resultBox.textContent = 'Tap SPIN! in the middle to see what surprise you win, bestieeee! 🎉🥺';
    });
  }

  // =========================================================
  // PAGE 11: SURPRISE GIFT (LIVE TYPED + PERSISTENT)
  // =========================================================
  function setupGiftSection() {
    const giftBtn = document.getElementById('gift-box-btn');
    const giftReveal = document.getElementById('gift-reveal');
    const giftVideo = document.getElementById('gift-video');
    const anotherHugBtn = document.getElementById('another-hug-btn');
    const giftMainText = document.getElementById('gift-reveal-text');
    const giftSubMsg = document.getElementById('gift-reveal-sub');

    const giftClips = [
      'assets/videos/gift-surprise-hug.mp4',
      'assets/videos/gift-hug-2.mp4',
      'assets/videos/gift-hug-3.mp4',
    ];
    let hugClickCount = Number(state.giftHugCount || 0);

    const MAIN_TEXT = 'Surpriseeeee Lalli!! 🎉 Sending you unlimited love, unlimited hugs and unlimited kisses! 😘💞🧸';
    const SUB_TEXT = 'Hope idi chusi nuvvu so so happy avthav ani, Bangaram! 🥺💗';

    if (state.giftOpened) {
      giftBtn.classList.add('hidden');
      giftReveal.classList.add('visible');
      giftVideo.src = giftClips[hugClickCount % giftClips.length];
      giftMainText.textContent = MAIN_TEXT;
      giftSubMsg.textContent = hugClickCount > 0
        ? `Hug #${hugClickCount + 1} for Lalli — chala miss avthunna ra Bangaram! 🧸💋💗`
        : SUB_TEXT;
    }

    giftBtn.addEventListener('click', async () => {
      saveState({ giftOpened: true });
      LoveAudio.playGiftBurst();
      giftBtn.classList.add('hidden');
      giftReveal.classList.add('visible');
      giftVideo.src = giftClips[0];
      giftVideo.play().catch(() => {});
      burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 75, petalRain: true });

      await typeText(giftMainText, MAIN_TEXT, 18);
      await typeText(giftSubMsg, SUB_TEXT, 18);
    });

    anotherHugBtn.addEventListener('click', () => {
      hugClickCount++;
      saveState({ giftHugCount: hugClickCount });
      LoveAudio.playGiftBurst();
      const nextSrc = giftClips[hugClickCount % giftClips.length];
      giftVideo.src = nextSrc;
      giftVideo.play().catch(() => {});
      typeText(giftSubMsg, `Hug #${hugClickCount + 1} for Lalli — chala miss avthunna ra Bangaram! 🧸💋💗`, 17);
      burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.5, count: 45 });
    });

    sessionResetCallbacks.push(() => {
      hugClickCount = 0;
      giftBtn.classList.remove('hidden');
      giftReveal.classList.remove('visible');
      giftMainText.textContent = '';
      giftSubMsg.textContent = '';
    });
  }

  // =========================================================
  // PAGE 12: LALLI'S RANDOM MEMORIES (MIXED LOW CARDS + LONG SCREENS, NO CUTS)
  // =========================================================
  function setupMemoriesPage() {
    const STORAGE_KEY = 'lalli_photos_v1';
    const grid = document.getElementById('memories-grid');
    const input = document.getElementById('photo-upload-input');
    const addBtn = document.getElementById('add-photos-btn');
    const clearBtn = document.getElementById('clear-photos-btn');
    const shuffleBtn = document.getElementById('shuffle-memories-btn');
    const filterBtns = Array.from(document.querySelectorAll('.filter-pill-btn[data-filter]'));
    const prevPhotosBtn = document.getElementById('prev-photos-btn');
    const nextPhotosBtn = document.getElementById('next-photos-btn');
    const photosPageLabel = document.getElementById('photos-page-label');

    const lightbox = document.getElementById('photo-lightbox');
    const lightboxBadge = document.getElementById('lightbox-id-badge');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxCap = document.getElementById('lightbox-cap');
    const lightboxClose = document.getElementById('lightbox-close-btn');
    const lightboxPrev = document.getElementById('lightbox-prev-btn');
    const lightboxNext = document.getElementById('lightbox-next-btn');

    const DEFAULT_CAPTIONS = [
      "Lalli's cutest smile 😊💗",
      'My favourite bestieeee 👑✨',
      'Always precious, Bangaram 🌸💕',
      'Miss you chala ra Lalli 🥺🧸',
      'Nuvvu navvithe chalu ra 😍💖',
      'Forever special, Chinni 🌟💞',
      'My sweet Ammulu 🥰🌷',
      'Get well soon bestieeee ❤️✨',
    ];

    const COLOR_THEMES = [
      { accent: '#ff75a8', pill: '#ffe3ee', shadow: 'rgba(255, 117, 168, 0.28)' },
      { accent: '#a984ff', pill: '#efe6ff', shadow: 'rgba(169, 132, 255, 0.28)' },
      { accent: '#62b6ff', pill: '#e3f3ff', shadow: 'rgba(98, 182, 255, 0.28)' },
      { accent: '#5cc896', pill: '#e2faee', shadow: 'rgba(92, 200, 150, 0.28)' },
      { accent: '#ff9b6a', pill: '#ffece2', shadow: 'rgba(255, 155, 106, 0.28)' },
      { accent: '#e5b83b', pill: '#fff6d8', shadow: 'rgba(229, 184, 59, 0.28)' },
    ];

    const PER_PAGE = window.innerWidth <= 600 ? 4 : 5;
    let photoPage = Number(state.memoriesPage || 0);
    let activeFilter = state.memoriesFilter || 'all';
    let allItems = [];
    let filteredItems = [];
    let localPhotos = [];
    let lightboxIdx = 0;

    filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.filter === activeFilter));

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) localPhotos = JSON.parse(saved);
    } catch {
      localPhotos = [];
    }

    function saveLocal() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(localPhotos));
      } catch {}
    }

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function buildPool(serverItems) {
      const combined = [
        ...serverItems.map((it, idx) => ({
          ...it,
          idCode: `#LAL-${String(idx + 1).padStart(2, '0')}`,
          color: COLOR_THEMES[idx % COLOR_THEMES.length],
          caption: DEFAULT_CAPTIONS[idx % DEFAULT_CAPTIONS.length],
          shapePref: idx % 2 === 0 ? 'tall' : 'low',
        })),
        ...localPhotos.map((src, i) => {
          const n = serverItems.length + i;
          return {
            type: 'photo',
            src,
            source: 'local',
            localIdx: i,
            idCode: `#LAL-${String(n + 1).padStart(2, '0')}`,
            color: COLOR_THEMES[n % COLOR_THEMES.length],
            caption: DEFAULT_CAPTIONS[n % DEFAULT_CAPTIONS.length],
            shapePref: n % 2 === 0 ? 'tall' : 'low',
          };
        }),
      ];
      allItems = shuffleArray(combined);
      applyFilter(true);
    }

    function applyFilter(preservePage = false) {
      filteredItems =
        activeFilter === 'all' ? allItems : allItems.filter((it) => it.type === activeFilter);
      if (!preservePage) {
        photoPage = 0;
        saveState({ memoriesPage: 0 });
      }
      renderGrid();
    }

    function showLightboxAt(idx) {
      if (!filteredItems.length) return;
      lightboxIdx = (idx + filteredItems.length) % filteredItems.length;
      const item = filteredItems[lightboxIdx];

      lightboxBadge.textContent = `${item.idCode} • ${item.type === 'video' ? '🎬 Video' : '📸 Photo'}`;
      lightboxBadge.style.setProperty('--card-pill', item.color.pill);
      lightboxBadge.style.setProperty('--card-accent', item.color.accent);
      lightboxCap.textContent = item.caption;

      if (item.type === 'video') {
        lightboxImg.classList.add('hidden');
        lightboxVideo.classList.remove('hidden');
        lightboxVideo.src = item.src;
        lightboxVideo.currentTime = 0;
        lightboxVideo.play().catch(() => {});
      } else {
        lightboxVideo.pause();
        lightboxVideo.classList.add('hidden');
        lightboxImg.classList.remove('hidden');
        lightboxImg.src = item.src;
      }
      lightbox.classList.remove('hidden');
    }

    function closeLightbox() {
      lightboxVideo.pause();
      lightbox.classList.add('hidden');
    }

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => {
      LoveAudio.playKeyTap(2);
      showLightboxAt(lightboxIdx - 1);
    });
    lightboxNext.addEventListener('click', () => {
      LoveAudio.playKeyTap(5);
      showLightboxAt(lightboxIdx + 1);
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    function renderGrid() {
      const totalPages = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));
      if (photoPage >= totalPages) photoPage = totalPages - 1;

      const hasPager = filteredItems.length > PER_PAGE;
      prevPhotosBtn.classList.toggle('hidden', !hasPager);
      nextPhotosBtn.classList.toggle('hidden', !hasPager);
      photosPageLabel.classList.toggle('hidden', !hasPager);
      if (hasPager) {
        photosPageLabel.textContent = `Mix ${photoPage + 1} / ${totalPages} (${filteredItems.length} memories)`;
      }

      grid.innerHTML = '';
      clearBtn.classList.toggle('hidden', localPhotos.length === 0);

      const start = photoPage * PER_PAGE;
      const slice = filteredItems.slice(start, start + PER_PAGE);

      if (!slice.length) {
        grid.innerHTML = '<p class="section-sub">Tap "📸 Add More Photos" below to add Lalli\'s cute moments! 💗</p>';
        return;
      }

      slice.forEach((item, localOrder) => {
        const globalIdx = start + localOrder;
        const card = document.createElement('div');
        const isTall = item.shapePref === 'tall';
        card.className = `memory-card ${isTall ? 'shape-tall' : 'shape-low'}`;
        card.style.setProperty('--card-accent', item.color.accent);
        card.style.setProperty('--card-pill', item.color.pill);
        card.style.setProperty('--card-shadow', item.color.shadow);

        const topBar = document.createElement('div');
        topBar.className = 'memory-card-top';
        topBar.innerHTML = `
          <span class="memory-id-badge">${item.idCode}</span>
          <span class="memory-type-tag">${item.type === 'video' ? '🎬 Video' : '📸 Photo'}</span>
        `;

        const mediaBox = document.createElement('div');
        mediaBox.className = 'memory-media-box';

        if (item.type === 'video') {
          const vid = document.createElement('video');
          vid.src = item.src;
          vid.muted = true;
          vid.loop = true;
          vid.autoplay = true;
          vid.playsInline = true;
          vid.preload = 'auto';
          vid.addEventListener('loadeddata', () => vid.play().catch(() => {}));
          vid.addEventListener('loadedmetadata', () => {
            if (vid.videoHeight > vid.videoWidth * 1.05) {
              card.classList.remove('shape-low');
              card.classList.add('shape-tall');
            } else if (vid.videoWidth > vid.videoHeight * 1.05) {
              card.classList.remove('shape-tall');
              card.classList.add('shape-low');
            }
          });
          mediaBox.appendChild(vid);
        } else {
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = `${item.idCode} ${item.caption}`;
          img.loading = 'lazy';
          img.addEventListener('load', () => {
            if (img.naturalHeight > img.naturalWidth * 1.1) {
              card.classList.remove('shape-low');
              card.classList.add('shape-tall');
            } else if (img.naturalWidth > img.naturalHeight * 1.1) {
              card.classList.remove('shape-tall');
              card.classList.add('shape-low');
            }
          });
          mediaBox.appendChild(img);
        }

        const cap = document.createElement('p');
        cap.className = 'memory-caption';
        cap.textContent = item.caption;

        card.appendChild(topBar);
        card.appendChild(mediaBox);
        card.appendChild(cap);
        card.addEventListener('click', () => showLightboxAt(globalIdx));
        grid.appendChild(card);
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        saveState({ memoriesFilter: activeFilter });
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        LoveAudio.playKeyTap(3);
        applyFilter(false);
      });
    });

    shuffleBtn.addEventListener('click', () => {
      LoveAudio.playSparkleChime();
      allItems = shuffleArray(allItems);
      applyFilter(false);
    });

    prevPhotosBtn.addEventListener('click', () => {
      const total = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));
      photoPage = (photoPage - 1 + total) % total;
      saveState({ memoriesPage: photoPage });
      LoveAudio.playKeyTap(2);
      renderGrid();
    });

    nextPhotosBtn.addEventListener('click', () => {
      const total = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));
      photoPage = (photoPage + 1) % total;
      saveState({ memoriesPage: photoPage });
      LoveAudio.playKeyTap(5);
      renderGrid();
    });

    addBtn.addEventListener('click', () => input.click());
    clearBtn.addEventListener('click', () => {
      localPhotos = [];
      saveLocal();
      fetchAndBuild();
    });

    input.addEventListener('change', () => {
      const files = Array.from(input.files || []);
      if (!files.length) return;
      Promise.all(
        files.slice(0, 8).map(
          (f) =>
            new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(f);
            })
        )
      ).then((results) => {
        localPhotos = [...localPhotos, ...results.filter(Boolean)].slice(0, 8);
        saveLocal();
        LoveAudio.playSparkleChime();
        burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 35 });
        fetchAndBuild();
        input.value = '';
      });
    });

    function fetchAndBuild() {
      if (location.protocol.startsWith('http')) {
        fetch('assets/memories-manifest.json')
          .then((r) => (r.ok ? r.json() : { items: [] }))
          .then((data) => buildPool(Array.isArray(data.items) ? data.items : []))
          .catch(() => buildPool([]));
      } else {
        buildPool([]);
      }
    }

    fetchAndBuild();
  }

  // =========================================================
  // PAGE 14: HOLD MY HAND FOREVER (REAL HAND PICS + VIDEO)
  // =========================================================
  function setupHoldHandPage() {
    const HAND_MEDIA = [
      { type: 'photo', src: 'assets/photos/Snapchat-1832191446.jpg' },
      { type: 'photo', src: 'assets/photos/Snapchat-1801204181.jpg' },
      { type: 'photo', src: 'assets/photos/Snapchat-437830670.jpg' },
      { type: 'video', src: 'assets/user-videos/Snapchat-1129535189.mp4' },
    ];
    let mediaIdx = 0;
    const frameCard = document.getElementById('hand-frame-card');
    const photoEl = document.getElementById('hand-photo-el');
    const videoEl = document.getElementById('hand-video-el');
    const holdBtn = document.getElementById('hold-hand-btn');
    const switchBtn = document.getElementById('switch-hand-media-btn');
    const statusBox = document.getElementById('hand-hold-status');
    const lines = Array.from(document.querySelectorAll('#hand-promise-lines .hand-promise-line'));

    function showHandMedia(idx) {
      mediaIdx = (idx + HAND_MEDIA.length) % HAND_MEDIA.length;
      const item = HAND_MEDIA[mediaIdx];
      if (item.type === 'video') {
        photoEl.classList.add('hidden');
        videoEl.classList.remove('hidden');
        videoEl.src = item.src;
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
        videoEl.classList.add('hidden');
        photoEl.classList.remove('hidden');
        photoEl.src = item.src;
      }
    }

    switchBtn.addEventListener('click', () => {
      LoveAudio.playKeyTap(4);
      showHandMedia(mediaIdx + 1);
    });

    let holdTimer = null;
    function startHold() {
      frameCard.classList.add('is-holding');
      LoveAudio.playSparkleChime();
      boostSmile(8);
      typeText(statusBox, 'Holding your hand tight right now, Lalli... you are always safe with me. 🤝❤️', 13);
      burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 24 });
      clearInterval(holdTimer);
      holdTimer = setInterval(() => {
        const rect = frameCard.getBoundingClientRect();
        burst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count: 14 });
      }, 650);
    }

    function stopHold() {
      frameCard.classList.remove('is-holding');
      clearInterval(holdTimer);
    }

    holdBtn.addEventListener('mousedown', startHold);
    holdBtn.addEventListener('touchstart', startHold, { passive: true });
    window.addEventListener('mouseup', stopHold);
    window.addEventListener('touchend', stopHold, { passive: true });

    onEnterHooks[13] = () => {
      showHandMedia(mediaIdx);
      typeSequence(lines, 13, 140);
    };
  }

  // =========================================================
  // PAGES 15, 16, 17: MOONLIGHT, PROMISES, SIGNATURE (LIVE TYPED!)
  // =========================================================
  function setupMoonlightAndEnding() {
    let skyInit14 = false;
    let skyInit15 = false;
    let petalsInit16 = false;

    const moonQuote = document.getElementById('moonlight-quote');
    const moonBody = document.getElementById('moonlight-body');

    onEnterHooks[14] = async () => {
      if (!skyInit14) {
        skyInit14 = true;
        LoveEffects.initStarfieldCanvas(document.getElementById('moonlight-sky-canvas'), { stars: 135, hearts: 24, fireflies: 20 });
      }
      await typeSequence([moonQuote, moonBody], 14, 140);
    };

    const endingLines = Array.from(document.querySelectorAll('#ending-lines .ending-line'));

    async function playEndingLines() {
      const ok = await typeSequence(endingLines, 14, 160);
      if (ok) {
        LoveAudio.playSparkleChime();
        burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.55, count: 44 });
        boostSmile(15);
      }
    }

    onEnterHooks[15] = () => {
      if (!skyInit15) {
        skyInit15 = true;
        LoveEffects.initStarfieldCanvas(document.getElementById('ending-stars-canvas'), { stars: 145, hearts: 28, fireflies: 24 });
      }
      playEndingLines();
    };

    document.getElementById('replay-ending-btn').addEventListener('click', () => {
      LoveAudio.playKeyTap(5);
      playEndingLines();
    });

    const sigSection = document.querySelector('.signature-section');
    const sigIntro = document.getElementById('sig-intro');
    const sigOutro = document.getElementById('sig-outro');

    onEnterHooks[16] = async () => {
      if (!petalsInit16) {
        petalsInit16 = true;
        LoveEffects.initSignaturePetals(document.getElementById('signature-petals-canvas'));
      }
      sigSection.classList.remove('animate-sig');
      void sigSection.offsetWidth;
      sigSection.classList.add('animate-sig');
      await typeText(sigIntro, sigIntro.dataset.text || '', 16);
      setTimeout(() => {
        if (currentPage === 16) typeText(sigOutro, sigOutro.dataset.text || '', 16);
      }, 2100);
    };

    function lockAndLogout() {
      LoveAudio.playKeyTap(1);
      LoveAudio.stopMusic();
      updateMusicButton();

      document.querySelectorAll('video').forEach((v) => {
        if (!v.paused) v.pause();
      });

      unlocked = false;
      resetSessionSelections();
      saveState({ unlocked: false, currentPage: 0 });
      enteredCode = '';
      renderPinSlots();
      gateFeedback.classList.remove('error', 'success');
      gateFeedback.textContent = 'Locked safely — enter 1438 anytime, Lalli! 💗';
      TeddyArt.renderCoupleSvg(gateBearsStage, { width: 260, height: 122, hugging: false, moodLeft: 'happy', moodRight: 'normal' });

      topLockBtn.classList.add('hidden');
      smilePill?.classList.add('hidden');
      worldMain.classList.remove('is-visible');
      gate.classList.remove('hidden', 'is-exiting');

      setTimeout(() => {
        worldMain.classList.add('hidden');
      }, 650);
    }

    document.getElementById('go-feedback-btn')?.addEventListener('click', () => {
      goToPage(17, { forceHook: true });
    });

    document.getElementById('replay-home-btn').addEventListener('click', () => {
      goToPage(0, { forceHook: true });
    });

    document.getElementById('logout-home-btn').addEventListener('click', lockAndLogout);
    topLockBtn.addEventListener('click', lockAndLogout);
  }

  // =========================================================
  // PAGE 18: HER FEEDBACK (STARS 1..5 ANIMATION + SAVE + MAIL TO klennyok@gmail.com)
  // =========================================================
  function setupFeedbackPage() {
    const bearStage = document.getElementById('feedback-bear-stage');
    const starBtns = Array.from(document.querySelectorAll('#stars-row .star-btn'));
    const reactionEl = document.getElementById('feedback-reaction-text');
    const opinionEl = document.getElementById('feedback-opinion');
    const submitBtn = document.getElementById('submit-feedback-btn');
    const sentBox = document.getElementById('feedback-sent-box');

    let selectedStars = 0;

    const REACTIONS = {
      1: {
        cls: 'is-sad',
        text: "Ayyooo 1 star?! Brown bear gets extra cute just to cheer you up 🥺💗 Tell me how I can make you smile, Bangaram — I'll fix everything for you!",
      },
      2: {
        cls: 'is-sad',
        text: 'Aww 2 stars 🥺💕 Tell me honestly what would make your day brighter, Lalli — I always want you smiling!',
      },
      3: {
        cls: '',
        text: '3 stars! Fair enough, Chinni 😊💗 Tell me what would make it 5 stars for you!',
      },
      4: {
        cls: 'is-happy',
        text: 'Yay 4 stars!! So happy it made you smile, Bangaram! 🥰💖',
      },
      5: {
        cls: 'is-happy',
        text: 'YAYYYYY!! 5 STARS!! MY BESTIEEEE IS SO HAPPY!! 🎉❤️🧸✨',
      },
    };

    TeddyArt.renderFeedbackBear(bearStage, 4);

    function chooseStars(n) {
      selectedStars = n;
      starBtns.forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.star) <= n);
      });
      const cfg = REACTIONS[n];
      bearStage.classList.remove('is-sad', 'is-happy');
      if (cfg.cls) bearStage.classList.add(cfg.cls);
      TeddyArt.renderFeedbackBear(bearStage, n);
      typeText(reactionEl, cfg.text, 14);

      if (n <= 2) {
        LoveAudio.playError();
      } else if (n === 5) {
        LoveAudio.playGiftBurst();
        boostSmile(20);
        burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.42, count: 65, petalRain: true });
      } else {
        LoveAudio.playSparkleChime();
        boostSmile(10);
        burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.45, count: 24 });
      }
    }

    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => chooseStars(Number(btn.dataset.star)));
    });

    submitBtn.addEventListener('click', async () => {
      if (!selectedStars) {
        LoveAudio.playError();
        typeText(reactionEl, 'First pick 1 to 5 stars above, Bangaram! ⭐🥺', 14);
        return;
      }

      const opinion = opinionEl.value.trim();
      const entry = {
        id: `fb_${Date.now()}`,
        stars: selectedStars,
        opinion,
        createdAt: new Date().toISOString(),
      };

      // 1) Save locally for Admin Access (1433) immediately
      saveLocalFeedback(entry);
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending to KLennyyyy... 💌';

      let serverSaved = false;
      let mailed = false;

      // 2) Save to backend (/api/feedback on local & Vercel)
      if (location.protocol.startsWith('http')) {
        try {
          const r = await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry),
          });
          if (r.ok) {
            const d = await r.json();
            serverSaved = true;
            if (d.emailed) mailed = true;
          }
        } catch {}

        // 3) Send email directly via FormSubmit AJAX (FormData avoids CORS preflight)
        if (!mailed) {
          try {
            const fd = new FormData();
            fd.append('_subject', `Lalli rated your website ${selectedStars}/5 Stars!`);
            fd.append('rating', `${selectedStars}/5 Stars`);
            fd.append('opinion', opinion || '(No text note)');
            fd.append('submittedAt', entry.createdAt);
            const fsRes = await fetch(`https://formsubmit.co/ajax/${ADMIN_EMAIL}`, {
              method: 'POST',
              headers: { Accept: 'application/json' },
              body: fd,
            });
            if (fsRes.ok) mailed = true;
          } catch {}
        }
      }

      submitBtn.disabled = false;
      submitBtn.textContent = '💌 Send My Reply to KLennyyyy';
      LoveAudio.playGiftBurst();
      burst({ x: window.innerWidth / 2, y: window.innerHeight * 0.5, count: 50, petalRain: true });

      const mailSub = encodeURIComponent(`Lalli's Feedback: ${selectedStars}/5 Stars ❤️`);
      const mailBody = encodeURIComponent(
        `Rating: ${selectedStars}/5 Stars\n\nMy opinion:\n${opinion || '(No text note)'}`
      );
      sentBox.classList.remove('hidden');
      sentBox.innerHTML = `
        Saved for KLennyyyy (${selectedStars}/5 ★)! ${mailed ? 'Sent to klennyok@gmail.com too! ✉️💗' : serverSaved ? 'Saved in Admin (1433) + ready to mail!' : 'Saved in Admin (1433)!'}
        <div style="margin-top:8px;">
          <a href="mailto:${ADMIN_EMAIL}?subject=${mailSub}&body=${mailBody}" style="color:#b23768;text-decoration:underline;">
            Tap here to also send directly from your Mail app ✉️
          </a>
        </div>
      `;
    });

    sessionResetCallbacks.push(() => {
      selectedStars = 0;
      starBtns.forEach((b) => b.classList.remove('active'));
      bearStage.classList.remove('is-sad', 'is-happy');
      TeddyArt.renderFeedbackBear(bearStage, 4);
      reactionEl.textContent = 'Tap a star from 1 to 5, Bangaram! ⭐';
      opinionEl.value = '';
      sentBox.classList.add('hidden');
      sentBox.innerHTML = '';
    });
  }

  // Auto-restore if previously unlocked & not locked out
  if (state.unlocked) {
    enterWorld(true);
  }
})();
