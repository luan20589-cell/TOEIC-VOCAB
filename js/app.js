// TOEIC VOCAB — Vocabulary-First Studio (44 PDF Topics, Full English Dictionary, Free SRS & IPA Speaking)
(function () {
  const Store = window.ToeicStore;
  const TTS = window.ToeicTTS;
  const AI = window.ToeicAI;
  const Dictionary = window.ToeicDictionary;
  const Enrichment = window.ToeicEnrichment;

  const VALID_VIEWS = ['home', 'dictionary', 'speaking-studio', 'mysets', 'srs', 'pairs', 'trouble', 'settings'];

  function getWordById(id) {
    if (!id) return null;
    const all = Store.getAllWords();
    for (let i = 0; i < all.length; i++) {
      if (all[i] && all[i].id === id) return all[i];
    }
    return null;
  }

  function findWordByText(wordText) {
    const low = String(wordText || '').trim().toLowerCase();
    if (!low) return null;
    const all = Store.getAllWords();
    for (let i = 0; i < all.length; i++) {
      const w = all[i];
      if (!w || !w.word) continue;
      if (String(w.word).trim().toLowerCase() === low) return w;
      if (w.spokenText && String(w.spokenText).trim().toLowerCase() === low) return w;
    }
    return null;
  }

  const ui = {
    view: 'home',          // home | set | dictionary | speaking-studio | mysets | srs | pairs | trouble | settings
    activeSetId: null,
    setMode: 'overview',   // overview | srs | context | learn | match | dictation | speaking | grammar | dash | all-in-one
    fromGlobalSrs: false,
    troubleBackView: 'home',
    pairsBackView: 'home',
    homeSearch: '',
    homeCategory: 'all',

    // Flashcard carousel (overview / srs)
    fcScope: 'today',      // today | all
    fcBatchDone: false,
    fcSessionRatedCount: 0,
    fcSessionLearningCount: 0,
    fcSessionMasteredCount: 0,
    fcUndoStack: [],
    batchPoolScope: 'today',
    fcWords: [],
    fcIndex: 0,
    fcFlipped: false,
    fcAutoPlay: false,
    fcMicResult: null,
    fcRecording: false,
    fcGrading: false,
    srsTotalDue: 0,
    srsSessionDoneCount: 0,
    srsRequeueCount: 0,
    srsUndoStack: [],
    listFilter: 'all',     // all | new | learning | mastered | starred
    listSort: 'original',  // original | starred | weak
    listMicWordId: null,
    listMicRecording: false,
    listMicGrading: false,
    listMicResult: null,

    // Context & Phrase Practice (Cloze / Collocation / Word Family)
    ctxTab: 'cloze',       // cloze | collocation | family
    ctxGlobalFallback: false,
    ctxClozeTyping: false,
    ctxItems: [],
    ctxIndex: 0,
    ctxSelected: null,
    ctxInput: '',
    ctxTypedDone: false,
    ctxScore: 0,

    // Match Mode (6-pair EN <-> VI board)
    matchEnTiles: [],
    matchViTiles: [],
    matchSelectedEn: null,
    matchSelectedVi: null,
    matchMatchedIds: [],
    matchWrongKeys: [],
    matchMistakes: 0,
    matchSec: 0,
    matchComplete: false,

    // Learn MCQ
    learnMode: 'en-vi',    // en-vi | vi-en | audio
    learnItems: [],
    learnIndex: 0,
    learnSelected: null,
    learnScore: 0,

    // Dictation
    dictItems: [],
    dictIndex: 0,
    dictInput: '',
    dictResult: null,
    dictScore: 0,
    dictHintCount: 0,

    // Speaking (Set mode + Dedicated Custom Speaking Studio)
    spkItems: [],
    spkIndex: 0,
    spkStage: 'word',      // word | sentence
    spkRecording: false,
    spkGrading: false,
    spkResolved: null,
    spkResult: null,
    spkTipPhoneme: null,
    spkTipCardId: '',

    // Custom Speaking Studio
    customSpkText: 'The compliance officer reviewed the receipt thoroughly.',
    customSpkResolved: null,
    customSpkLoadingIpa: false,
    customSpkRecording: false,
    customSpkGrading: false,
    customSpkResult: null,

    // Grammar / Sentence Builder
    grmItems: [],
    grmIndex: 0,
    grmInput: '',
    grmBusy: false,
    grmResult: null,
    grmMicRecording: false,
    grmMicGrading: false,
    grmPronResult: null,
    grmPronTarget: '',
    grmCorrectedRecording: false,
    grmCorrectedGrading: false,
    grmCorrectedPronResult: null,
    grmGraded: false,
    grmLastGradedText: '',

    // Dynamic Set Reading
    setReading: null,
    setReadingAnswers: {},

    // All-in-One infinite loop (independent random mastered word per step)
    aioWords: [],
    aioDecks: [[], [], [], []],
    aioCycleIds: [],
    aioCurrentWord: null,
    aioLastWordId: '',
    aioRoundCount: 0,
    aioIndex: 0,
    aioStep: 0,
    aioFlipped: false,
    aioOptions: [],
    aioSelected: null,
    aioInput: '',
    aioFeedback: null,
    aioRecording: false,
    aioGrading: false,
    aioPronReport: null,

    // Flashcard examples cache map (wordId -> { loading, items })
    fcExamplesMap: {},

    // Quick Dictionary Drawer inline lookup
    dictDrawerOnlineQuery: '',
    dictDrawerOnlineLoading: false,
    dictDrawerOnlineResult: null,

    // Word Dash
    dashStarted: false,
    dashActive: false,
    dashOver: false,
    dashPaused: false,
    dashScore: 0,
    dashHearts: 3,
    dashStreak: 0,
    dashLane: 0,
    dashTarget: null,
    dashChoices: [],
    dashFeedback: '',
    dashDurationMs: 6500,
    dashTimeLeftMs: 6500,

    // Word List & Pairs search / toggles
    listSearch: '',
    listFamilyPreview: null,
    learnAutoPlay: true,
    pairsSearch: '',

    // Full English Dictionary View (#dictionary)
    fullDictQuery: '',
    fullDictLoading: false,
    fullDictResult: null,
    fullDictSuggestions: [],
    dictMicWord: '',
    dictMicRecording: false,
    dictMicGrading: false,
    dictMicResult: null,

    // Smart Trouble Queue Drill (#trouble)
    troubleCards: [],
    troubleIndex: 0,
    troubleSelected: null,
    troubleInput: '',
    troubleResult: null,
    troubleRecording: false,
    troubleGrading: false,
    troubleScore: 0,

    // Confusable & Paraphrase Pairs Lab (#pairs)
    pairsTab: 'compare',   // compare | quiz
    pairsFilter: 'all',    // all | confusable | paraphrase
    pairsQuizItems: [],
    pairsQuizIndex: 0,
    pairsQuizSelected: null,
    pairsQuizScore: 0,

    // Reactive status + Flashcard enrichment preview
    audioStatus: null,
    phonemeModelStatus: AI.getPhonemeModelStatus ? AI.getPhonemeModelStatus() : { state: 'idle', device: 'none', progress: 0, message: '' },
    fcFamilyPreview: null
  };

  let matchTimerHandle = null;
  let dashTimerHandle = null;
  let lastDictTrigger = null;
  let activeDictAudio = null;
  let dictAudioReqId = 0;
  let micSessionId = 0;

  const viewRoot = document.getElementById('view-root');
  const toastEl = document.getElementById('toast');
  const dictPill = document.getElementById('dict-pill');
  const dictDrawer = document.getElementById('dict-drawer');
  const dictInput = document.getElementById('dict-input');
  const dictResults = document.getElementById('dict-results');
  const dictClose = document.getElementById('dict-close');
  const themeBtn = document.getElementById('theme-toggle-btn');
  const mobileDictBtn = document.getElementById('mobile-dict-btn');
  const mobileThemeBtn = document.getElementById('mobile-theme-btn');
  const mobileSettingsBtn = document.getElementById('mobile-settings-btn');
  const mobileStreakPill = document.getElementById('mobile-streak-pill');
  const sidebarSyncBtn = document.getElementById('sidebar-sync-btn');

  let toastTimer = null;
  let autoPlayTimer = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
  }

  function clearAutoPlay() {
    if (autoPlayTimer) {
      clearTimeout(autoPlayTimer);
      autoPlayTimer = null;
    }
    ui.fcAutoPlay = false;
  }

  function clearMatchTimer() {
    if (matchTimerHandle) {
      clearInterval(matchTimerHandle);
      matchTimerHandle = null;
    }
  }

  function applyTheme() {
    const theme = Store.getState().settings.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.textContent = theme === 'dark' ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối';
    }
    if (mobileThemeBtn && mobileThemeBtn.dataset.iconTheme !== theme) {
      mobileThemeBtn.dataset.iconTheme = theme;
      const svgOpen = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
      mobileThemeBtn.innerHTML = theme === 'dark'
        ? `${svgOpen}<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
        : `${svgOpen}<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      mobileThemeBtn.setAttribute('aria-label', theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối');
    }
  }

  // Crisp inline SVG icons
  const SVG = {
    speaker: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    mic: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
    star: filled => `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    bookmark: filled => `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    stop: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>`,
    shuffle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
    back: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    clock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    checkCircle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    alertTriangle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    cpu: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    book: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    target: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    scale: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></svg>`
  };

  function resolveWordIpaPair(wordLike) {
    if (!wordLike) return { word: '', pos: '', ipaUS: '', ipaUK: '' };
    if (typeof wordLike === 'string') {
      const clean = wordLike.trim();
      if (!clean) return { word: '', pos: '', ipaUS: '', ipaUK: '' };
      const found = findWordByText(clean);
      if (found) return resolveWordIpaPair(found);
      const pair = window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function'
        ? window.ToeicIPA.resolvePair(clean, '', '', '')
        : { ipaUS: '', ipaUK: '' };
      return { word: clean, pos: '', ipaUS: pair.ipaUS || '/—/', ipaUK: pair.ipaUK || pair.ipaUS || '/—/' };
    }
    const word = String(wordLike.word || wordLike.text || '').trim();
    const pos = String(wordLike.pos || '').trim();
    const rawUs = String(wordLike.ipaUS || wordLike.ipaUs || wordLike.ipa || '').trim();
    const rawUk = String(wordLike.ipaUK || wordLike.ipaUk || '').trim();
    const pair = window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function'
      ? window.ToeicIPA.resolvePair(word, pos, rawUs, rawUk)
      : { ipaUS: rawUs, ipaUK: rawUk || rawUs };
    return {
      word,
      pos,
      ipaUS: pair.ipaUS || rawUs || '/—/',
      ipaUK: pair.ipaUK || rawUk || pair.ipaUS || '/—/'
    };
  }

  function renderDualIpaRows(wordLike, opts = {}) {
    const { word, pos, ipaUS, ipaUK } = resolveWordIpaPair(wordLike);
    if (!word) return '';
    const compact = Boolean(opts.compact);
    const centered = Boolean(opts.centered);
    const inline = Boolean(opts.inline);
    const audioUs = opts.audioUs || wordLike?.audioUs || '';
    const audioUk = opts.audioUk || wordLike?.audioUk || '';
    const showBadges = Boolean(opts.showSourceBadges);
    const useDictAction = Boolean(opts.useDictAction);
    const actionAttr = useDictAction ? 'dict-play-accent' : 'speak-accent';
    const wordAttr = useDictAction ? `data-word="${esc(word)}"` : `data-text="${esc(word)}"`;

    const usBadge = showBadges
      ? (audioUs
          ? '<span class="audio-source-pill is-human">Giọng người thật</span>'
          : '<span class="audio-source-pill is-tts">Giọng máy AI/TTS</span>')
      : '';
    const ukBadge = showBadges
      ? (audioUk
          ? '<span class="audio-source-pill is-human">Giọng người thật</span>'
          : '<span class="audio-source-pill is-tts">Giọng máy AI/TTS</span>')
      : '';

    return `
      <div class="dual-ipa-group ${compact ? 'is-compact' : ''} ${centered ? 'is-centered' : ''} ${inline ? 'is-inline' : ''}" data-dual-ipa="true">
        <div class="dual-ipa-row">
          <span class="dual-ipa-tag is-us">US</span>
          <span class="dual-ipa-text">${esc(ipaUS)}</span>
          <button class="dual-ipa-play" type="button" data-action="${actionAttr}" data-accent="en-US" data-ipa-accent="en-US" ${wordAttr} data-url="${esc(audioUs)}" data-pos="${esc(pos)}" data-ipa="${esc(ipaUS)}" aria-label="Nghe giọng Mỹ (US) của ${esc(word)}" title="Nghe giọng Mỹ (US)">${SVG.speaker}</button>
          ${usBadge}
        </div>
        <div class="dual-ipa-row">
          <span class="dual-ipa-tag is-uk">UK</span>
          <span class="dual-ipa-text">${esc(ipaUK)}</span>
          <button class="dual-ipa-play" type="button" data-action="${actionAttr}" data-accent="en-GB" data-ipa-accent="en-GB" ${wordAttr} data-url="${esc(audioUk)}" data-pos="${esc(pos)}" data-ipa="${esc(ipaUK)}" aria-label="Nghe giọng Anh (UK) của ${esc(word)}" title="Nghe giọng Anh (UK)">${SVG.speaker}</button>
          ${ukBadge}
        </div>
      </div>
    `;
  }

  function renderAudioStatusBannerInner(status) {
    if (!status || status.cancelled || (!status.text && status.source === 'none')) return '';
    const accentTag = status.accent === 'en-GB' ? 'UK' : status.accent === 'en-US' ? 'US' : '';
    if (status.verifiedHuman) {
      return `
        <div class="audio-status-banner is-verified" role="status" aria-live="polite">
          ${SVG.checkCircle}
          <span class="audio-source-pill is-human">${esc(status.statusLabel || `Giọng người thật${accentTag ? ` (${accentTag})` : ''}`)}</span>
          <span><strong>${esc(status.provider)}</strong>${status.ipa ? ` • <code>${esc(status.ipa)}</code>` : ''}</span>
        </div>
      `;
    }
    return `
      <div class="audio-status-banner is-warning" role="status" aria-live="polite">
        ${SVG.alertTriangle}
        <span class="audio-source-pill is-tts">Giọng máy AI/TTS</span>
        <span>${esc(status.warningReason || `Chưa có bản thu người thật xác minh${accentTag ? ` (${accentTag})` : ''} — phát thay thế bằng giọng máy AI/TTS`)}${status.ipa ? ` • <code>${esc(status.ipa)}</code>` : ''}</span>
      </div>
    `;
  }

  function renderAudioStatusSlot() {
    return `<div data-audio-status-slot>${renderAudioStatusBannerInner(ui.audioStatus)}</div>`;
  }

  function clearAudioStatus() {
    ui.audioStatus = null;
    syncAudioStatusBanners();
  }

  function clearDashTimer() {
    if (dashTimerHandle) {
      clearInterval(dashTimerHandle);
      dashTimerHandle = null;
    }
  }

  function syncAudioStatusBanners() {
    const html = renderAudioStatusBannerInner(ui.audioStatus);
    document.querySelectorAll('[data-audio-status-slot]').forEach(el => {
      el.innerHTML = html;
    });
  }

  function stopAllAudio() {
    dictAudioReqId++;
    if (activeDictAudio) {
      try {
        activeDictAudio.pause();
        activeDictAudio.currentTime = 0;
      } catch (_) {}
      activeDictAudio = null;
    }
    TTS.stop();
  }

  async function speakEntry(text, opts = {}) {
    stopAllAudio();
    const status = await TTS.speak(text, opts);
    if (status && !status.cancelled) {
      ui.audioStatus = status;
      syncAudioStatusBanners();
      if (!status.played && status.warningReason) {
        showToast(status.warningReason);
      }
    }
    return status;
  }

  async function playDictionaryAudio(word, accent, audioUrl, pos, ipa) {
    let reqId = dictAudioReqId;
    if (audioUrl && typeof Audio !== 'undefined') {
      let audio = null;
      let playTimeout = null;
      const clearPlayTimer = () => {
        if (playTimeout) {
          clearTimeout(playTimeout);
          playTimeout = null;
        }
      };
      try {
        stopAllAudio();
        reqId = ++dictAudioReqId;
        audio = new Audio(audioUrl);
        activeDictAudio = audio;
        audio.addEventListener('ended', () => { clearPlayTimer(); if (activeDictAudio === audio) activeDictAudio = null; }, { once: true });
        audio.addEventListener('error', () => { clearPlayTimer(); if (activeDictAudio === audio) activeDictAudio = null; }, { once: true });
        await Promise.race([
          Promise.resolve(audio.play()),
          new Promise((_, reject) => {
            playTimeout = setTimeout(() => {
              try { audio.pause(); audio.src = ''; } catch (_) {}
              reject(new Error('Dictionary audio timeout'));
            }, 5000);
          })
        ]);
        clearPlayTimer();
        if (reqId !== dictAudioReqId) {
          try { audio.pause(); audio.src = ''; } catch (_) {}
          return;
        }
        ui.audioStatus = {
          played: true,
          verifiedHuman: true,
          statusLabel: accent === 'en-GB' ? 'Giọng người thật (UK)' : 'Giọng người thật (US)',
          source: 'dictionary-api',
          provider: 'Từ điển Anh-Việt (Audio người thật)',
          accent,
          audioUrl,
          ipa: ipa || '',
          warningReason: '',
          text: word
        };
        syncAudioStatusBanners();
        return;
      } catch (_) {
        clearPlayTimer();
        if (audio) {
          try { audio.pause(); audio.src = ''; } catch (_e) {}
          if (activeDictAudio === audio) activeDictAudio = null;
        }
        // A newer click (or stopAllAudio) superseded this request: never fall back over it
        if (reqId !== dictAudioReqId) return;
        // Fallback smoothly to ToeicTTS.speak
      }
    }
    await speakEntry(word, { accent, ipaAccent: accent, pos: pos || '', ipa: ipa || '' });
  }

  function getEffectiveModelState() {
    const st = ui.phonemeModelStatus || (AI.getPhonemeModelStatus ? AI.getPhonemeModelStatus() : { state: 'idle', device: 'none', progress: 0, message: '' });
    const settings = Store.getState().settings;
    if (window.location.protocol === 'file:' && st.state === 'idle') {
      return Object.assign({}, st, {
        state: 'file-blocked',
        message: 'Đang chạy từ file:// — trình duyệt chặn cache/tải ONNX. Hệ thống dùng bộ chấm IPA cục bộ.'
      });
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false && st.state === 'idle') {
      return Object.assign({}, st, {
        state: 'offline-fallback',
        message: 'Đang ngoại tuyến — hệ thống tự hạ cấp về bộ chấm IPA cục bộ.'
      });
    }
    if (settings.useBrowserPhonemeModel === false && st.state !== 'ready') {
      return Object.assign({}, st, {
        state: 'disabled',
        message: 'Mô hình âm vị trình duyệt đang tắt trong Cài đặt.'
      });
    }
    return st;
  }

  function renderAiEngineBarInner() {
    const settings = Store.getState().settings;
    const hasGemini = Boolean(settings.geminiApiKey?.trim()) && (typeof navigator === 'undefined' || navigator.onLine !== false);
    const st = getEffectiveModelState();
    const useOnnx = settings.useBrowserPhonemeModel !== false;

    const activeEngine = hasGemini
      ? 'Gemini Audio'
      : (st.state === 'ready' && useOnnx)
      ? `ONNX Phoneme AI (${(st.device || 'wasm').toUpperCase()})`
      : 'Local IPA';

    let modelBadgeCls = 'badge-neutral';
    let modelBadgeText = 'Chưa tải';
    let actionHtml = '';

    if (st.state === 'ready') {
      modelBadgeCls = 'badge-success';
      modelBadgeText = `Sẵn sàng (${st.device === 'webgpu' ? 'WebGPU' : 'WASM'})`;
    } else if (st.state === 'loading') {
      modelBadgeCls = 'badge-primary';
      modelBadgeText = `Đang tải ${st.progress || 0}%`;
    } else if (st.state === 'file-blocked') {
      modelBadgeCls = 'badge-warm';
      modelBadgeText = 'Chế độ file://';
    } else if (st.state === 'offline-fallback') {
      modelBadgeCls = 'badge-warm';
      modelBadgeText = 'Ngoại tuyến';
      actionHtml = `<button class="btn btn-secondary btn-sm" type="button" data-action="load-phoneme-model">Thử lại</button>`;
    } else if (st.state === 'error') {
      modelBadgeCls = 'badge-danger';
      modelBadgeText = 'Lỗi tải CDN';
      actionHtml = `<button class="btn btn-secondary btn-sm" type="button" data-action="load-phoneme-model">Thử lại</button>`;
    } else if (st.state === 'disabled') {
      modelBadgeCls = 'badge-neutral';
      modelBadgeText = 'Đang tắt';
      actionHtml = `<button class="btn btn-secondary btn-sm" type="button" data-action="load-phoneme-model">Bật &amp; Tải AI (miễn phí)</button>`;
    } else {
      modelBadgeCls = 'badge-neutral';
      modelBadgeText = 'Chưa tải';
      actionHtml = `<button class="btn btn-secondary btn-sm" type="button" data-action="load-phoneme-model">Tải mô hình AI (miễn phí)</button>`;
    }

    return `
      <div class="ai-engine-bar" aria-live="polite">
        <div class="ai-engine-meta">
          ${SVG.cpu}
          <span>Động cơ chấm:</span>
          <span class="badge badge-primary">${esc(activeEngine)}</span>
          <span style="color:var(--text-muted);">• ONNX:</span>
          <span class="badge ${modelBadgeCls}">${esc(modelBadgeText)}</span>
          ${st.message && st.state !== 'idle' && st.state !== 'loading' ? `<span style="color:var(--text-muted); font-size:0.78rem;">${esc(st.message)}</span>` : ''}
        </div>
        ${actionHtml ? `<div class="ai-engine-actions">${actionHtml}</div>` : ''}
      </div>
    `;
  }

  function renderAiEngineSlot() {
    return `<div data-ai-engine-slot>${renderAiEngineBarInner()}</div>`;
  }

  function syncAiEngineBars() {
    const html = renderAiEngineBarInner();
    document.querySelectorAll('[data-ai-engine-slot]').forEach(el => {
      el.innerHTML = html;
    });
    const gradingText = getLiveGradingStatusText();
    document.querySelectorAll('[data-live-grading-status]').forEach(el => {
      el.textContent = gradingText;
    });
  }

  function isMicAvailable() {
    return Boolean((AI && typeof AI.isMicSupported === 'function' && AI.isMicSupported()) || typeof MediaRecorder !== 'undefined');
  }

  function maybeWarmupOnnxModel() {
    try {
      const settings = Store.getState().settings;
      if (settings.useBrowserPhonemeModel === false) return;
      const proto = window.location?.protocol || '';
      if (proto !== 'http:' && proto !== 'https:') return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      const st = AI.getPhonemeModelStatus ? AI.getPhonemeModelStatus() : ui.phonemeModelStatus;
      if (st && st.state === 'idle' && typeof AI.initPhonemeModel === 'function') {
        AI.initPhonemeModel().catch(() => {});
      }
    } catch (_) {}
  }

  function getLiveGradingStatusText() {
    const settings = Store.getState().settings;
    const useOnnx = settings.useBrowserPhonemeModel !== false;
    const st = getEffectiveModelState();
    if (useOnnx && st.state === 'loading') {
      const pct = st.progress ? ` (${st.progress}%)` : '';
      return `Đang tải mô hình ONNX${pct}...`;
    }
    if (useOnnx && st.state === 'ready') {
      return 'Đang chấm từng âm IPA bằng ONNX...';
    }
    const proto = window.location?.protocol || '';
    const isHttp = proto === 'http:' || proto === 'https:';
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (useOnnx && isHttp && isOnline && st.state === 'idle') {
      return 'Đang tải mô hình ONNX...';
    }
    return 'Đang chấm từng âm IPA...';
  }

  function renderLiveMicMeter(hintText) {
    return `
      <div class="mic-meter-box" role="status" aria-live="polite">
        <div class="progress-track"><div id="live-mic-bar" class="progress-fill" style="width:8%"></div></div>
        <div id="live-mic-interim" class="mini-sub">${esc(hintText || 'Đang thu âm... hãy đọc rõ vào micro rồi bấm "Dừng & Chấm ngay"')}</div>
      </div>
    `;
  }

  function renderLiveGradingBox() {
    return `
      <div class="mic-grading-box" role="status" aria-live="polite">
        ${SVG.cpu}
        <span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>
      </div>
    `;
  }

  function createLiveMicCallbacks(surface = 'default') {
    return {
      surface,
      onLevel: lvl => {
        const bar = document.getElementById('live-mic-bar');
        if (bar) bar.style.width = `${Math.max(8, lvl)}%`;
      },
      onInterim: txt => {
        const el = document.getElementById('live-mic-interim');
        if (el) el.textContent = `Đang nghe: “${txt}”`;
      }
    };
  }

  function recordPronunciationOutcome(targetText, report, wordId, opts = {}) {
    if (!report || report.ungraded === true) return;
    if (typeof Store.recordSpeakingResult === 'function') {
      Store.recordSpeakingResult(targetText, report);
    }
    if (wordId) {
      const score = Number(report.overallScore) || 0;
      const passThreshold = typeof opts.resolveThreshold === 'number' ? opts.resolveThreshold : 85;
      if (score < 70 && typeof Store.recordTrouble === 'function') {
        Store.recordTrouble(wordId, 'speaking');
      } else if (score >= passThreshold && typeof Store.resolveTroubleStep === 'function') {
        Store.resolveTroubleStep(wordId, true);
      }
    }
  }

  function renderCompactPronunciationCard(report, targetText, opts = {}) {
    if (!report) return '';
    const score = Number(report.overallScore) || 0;
    const scoreCls = score >= 85 ? 'badge-success' : score >= 65 ? 'badge-warm' : 'badge-danger';
    const engineType = report.engine || 'local-ipa';
    const engineLabel = engineType === 'onnx-phoneme'
      ? 'ONNX AI'
      : engineType === 'gemini-audio'
      ? 'Gemini Audio'
      : 'Local IPA';
    const engineCls = engineType === 'onnx-phoneme'
      ? 'badge-primary'
      : engineType === 'gemini-audio'
      ? 'badge-success'
      : 'badge-neutral';

    const cardId = String(opts.cardId || targetText || 'compact-pron');
    const wordsList = Array.isArray(report.words) ? report.words : [];
    const gradableWords = wordsList.filter(w => w && !w.nonGraded);
    const isMultiWord = gradableWords.length > 1;

    const phonemesHtml = gradableWords.length ? `
      <div class="compact-pron-words" aria-label="Phân tích từng âm vị IPA">
        ${gradableWords.map(w => {
          const phList = Array.isArray(w.phonemes) ? w.phonemes : [];
          const insertions = Array.isArray(w.insertions) ? w.insertions : [];
          return `
            <div class="compact-pron-word-group">
              ${isMultiWord ? `<span class="compact-pron-word-label">${esc(w.word)}</span>` : ''}
              <div class="ipa-phoneme-row compact-pron-phonemes">
                <span class="compact-pron-slash">/</span>
                ${phList.map(ph => {
                  if (ph.isStress) return `<span class="ph-pill stress" title="Trọng âm">${esc(ph.symbol)}</span>`;
                  const stCls = ph.status === 'ok' ? 'ok' : ph.status === 'warn' ? 'warn' : ph.status === 'miss' ? 'miss' : '';
                  const titleText = ph.actual
                    ? `Nghe được: ${ph.actual} — Bấm để xem khẩu hình âm /${ph.symbol}/`
                    : `Bấm để xem hướng dẫn khẩu hình âm /${ph.symbol}/`;
                  return `<button type="button" class="ph-pill ${stCls}" data-action="inspect-phoneme" data-sym="${esc(ph.symbol)}" data-card-id="${esc(cardId)}" title="${esc(titleText)}">${esc(ph.symbol)}</button>`;
                }).join('')}
                <span class="compact-pron-slash">/</span>
                ${insertions.map(ins => `<span class="badge badge-danger compact-pron-ins">+/${esc(ins.symbol)}/</span>`).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    const showTip = Boolean(ui.spkTipPhoneme && (!ui.spkTipCardId || ui.spkTipCardId === cardId));
    const tipHtml = showTip ? `
      <div class="compact-pron-tip" role="region" aria-label="Hướng dẫn khẩu hình âm vị">
        <div class="compact-pron-tip-head">
          <strong>Khẩu hình âm /${esc(ui.spkTipPhoneme)}/</strong>
          <button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="close-phoneme-tip">Đóng</button>
        </div>
        <p>${esc(AI.IPA_COACH[ui.spkTipPhoneme] || 'Hãy nghe bản mẫu tốc độ 0.75x và lặp lại từng âm tiết chậm rãi.')}</p>
      </div>
    ` : '';

    const firstCoach = Array.isArray(report.coaching) && report.coaching.length ? report.coaching[0] : null;
    const coachTag = firstCoach?.tag || '';
    const coachText = firstCoach?.tip || report.summary || '';

    const audioHtml = report.audioUrl ? `
      <div class="compact-pron-replay">
        <span class="mini-label">Nghe lại:</span>
        <audio controls class="compact-pron-audio" src="${esc(report.audioUrl)}" aria-label="Nghe lại giọng nói của bạn"></audio>
      </div>
    ` : '';

    const metaParts = [];
    if (report.spokenText) {
      metaParts.push(`Nghe được: <strong>“${esc(report.spokenText)}”</strong>`);
    }
    if (engineType === 'onnx-phoneme' && report.detectedPhonemes) {
      metaParts.push(`<span class="compact-pron-detected">/${esc(report.detectedPhonemes)}/</span>`);
    }

    const actionsHtml = (opts.retryAction || opts.closeSurface) ? `
      <div class="compact-pron-actions">
        ${opts.retryAction ? `<button class="btn btn-secondary btn-sm" type="button" data-action="${esc(opts.retryAction)}" ${opts.retryAttrs || ''}>${SVG.mic} Đọc lại</button>` : ''}
        ${opts.closeSurface ? `<button class="btn btn-ghost btn-sm" type="button" data-action="close-pron-card" data-surface="${esc(opts.closeSurface)}" aria-label="Đóng thẻ kết quả phát âm">Đóng</button>` : ''}
      </div>
    ` : '';

    const isUngraded = report.ungraded === true;
    return `
      <div class="compact-pron-card" data-compact-pron-card="${esc(cardId)}" role="region" aria-label="Kết quả chấm phát âm ${esc(targetText)}">
        <div class="compact-pron-head">
          <div class="compact-pron-badges">
            ${isUngraded
              ? '<span class="badge badge-warm compact-pron-score">Chưa chấm</span>'
              : `<span class="badge ${scoreCls} compact-pron-score">${score}/100</span>`}
            <span class="badge ${engineCls}">${esc(engineLabel)}</span>
            ${opts.label ? `<span class="mini-label">${esc(opts.label)}</span>` : ''}
          </div>
          ${actionsHtml}
        </div>
        ${metaParts.length ? `<div class="compact-pron-heard">${metaParts.join(' • ')}</div>` : ''}
        ${phonemesHtml}
        ${tipHtml}
        ${audioHtml}
        ${coachText ? `
          <div class="compact-pron-coach">
            ${coachTag ? `<span class="badge badge-warm">${esc(coachTag)}</span>` : ''}
            <span class="compact-pron-coach-text">${esc(coachText)}</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  function formatMicError(err) {
    const msg = String(err?.message || err || 'Không thể sử dụng Micro lúc này.');
    const isSecure = Boolean(window.isSecureContext || (window.location && window.location.protocol !== 'file:'));
    if (isSecure && /Start-TOEIC-Web\.bat|file:\/\//i.test(msg)) {
      return 'Không thể truy cập Micro. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ trình duyệt → Cho phép Micro (Microphone), rồi thử lại.';
    }
    return msg;
  }

  function stopAnyActiveMic() {
    micSessionId++;
    const busy = ui.fcRecording || ui.listMicRecording || ui.dictMicRecording ||
      ui.aioRecording || ui.troubleRecording || ui.grmMicRecording ||
      ui.grmCorrectedRecording || ui.spkRecording || ui.customSpkRecording;
    if (busy && typeof AI.stopRecording === 'function') {
      try { AI.stopRecording(); } catch (_) {}
    }
    ui.fcRecording = false; ui.fcGrading = false;
    ui.listMicRecording = false; ui.listMicGrading = false;
    ui.dictMicRecording = false; ui.dictMicGrading = false;
    ui.aioRecording = false; ui.aioGrading = false;
    ui.troubleRecording = false; ui.troubleGrading = false;
    ui.grmMicRecording = false; ui.grmMicGrading = false;
    ui.grmCorrectedRecording = false; ui.grmCorrectedGrading = false;
    ui.spkRecording = false; ui.spkGrading = false;
    ui.customSpkRecording = false; ui.customSpkGrading = false;
  }

  if (typeof TTS?.onStatusChange === 'function') {
    TTS.onStatusChange(status => {
      if (status && status.cancelled) return;
      ui.audioStatus = status;
      syncAudioStatusBanners();
    });
  }
  if (typeof AI?.onPhonemeModelStatus === 'function') {
    AI.onPhonemeModelStatus(status => {
      ui.phonemeModelStatus = status;
      syncAiEngineBars();
    });
  }

  function updateChrome() {
    applyTheme();
    const stats = Store.getStats();

    let highlightedNav = ui.view;
    if (ui.view === 'trouble') {
      highlightedNav = 'mysets';
    } else if (ui.view === 'set') {
      const activeSet = Store.getSetById(ui.activeSetId);
      highlightedNav = activeSet && (activeSet.isCustom || activeSet.isVirtual || activeSet.isSavedDict) ? 'mysets' : 'home';
    }

    if (dictPill) {
      dictPill.hidden = ui.view === 'dictionary';
    }

    document.querySelectorAll('.nav-item').forEach(btn => {
      const current = btn.dataset.view === highlightedNav;
      if (current) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (mobileSettingsBtn) {
      if (ui.view === 'settings') mobileSettingsBtn.setAttribute('aria-current', 'page');
      else mobileSettingsBtn.removeAttribute('aria-current');
    }

    const pill = document.getElementById('nav-due-pill');
    if (pill) {
      pill.textContent = stats.dueCount;
      pill.hidden = stats.dueCount === 0;
    }

    const streakEl = document.getElementById('sidebar-streak');
    const goalBar = document.getElementById('sidebar-goal-bar');
    const goalText = document.getElementById('sidebar-goal-text');
    if (streakEl) streakEl.textContent = `${stats.streak} ngày • ${stats.xp} XP`;
    const pct = Math.min(100, Math.round((stats.todayCount / Math.max(1, stats.dailyGoal)) * 100));
    if (goalBar) goalBar.style.width = `${pct}%`;
    if (goalText) goalText.textContent = `${stats.todayCount} / ${stats.dailyGoal} từ thuộc hôm nay`;

    if (mobileStreakPill) {
      mobileStreakPill.textContent = `${stats.streak}d • ${stats.todayCount}/${stats.dailyGoal}`;
    }

    updateSyncBadge();
  }

  function updateSyncBadge() {
    const dot = document.getElementById('sidebar-sync-dot');
    const lbl = document.getElementById('sidebar-sync-label');
    if (!dot || !lbl || !window.ToeicSync) return;
    const st = window.ToeicSync.getStatus();
    dot.className = 'sync-dot';
    if (st.status === 'synced' && st.user) {
      dot.classList.add('is-synced');
      lbl.textContent = `Đã đồng bộ`;
    } else if (st.status === 'syncing') {
      dot.classList.add('is-syncing');
      lbl.textContent = `Đang đồng bộ...`;
    } else if (st.status === 'error') {
      dot.classList.add('is-error');
      lbl.textContent = `Lỗi đồng bộ`;
    } else if (st.status === 'offline') {
      lbl.textContent = `Lưu cục bộ`;
    } else {
      lbl.textContent = `Đăng nhập đồng bộ`;
    }
  }

  function renderCloudSyncCard() {
    const syncApi = window.ToeicSync;
    const st = syncApi ? syncApi.getStatus() : { available: false, user: null, status: 'offline', lastSyncedAt: 0, lastError: '' };
    const fmtTime = ts => ts ? new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

    if (st.user) {
      const badgeCls = st.status === 'error' ? 'badge-danger' : st.status === 'syncing' ? 'badge-primary' : 'badge-success';
      const badgeTxt = st.status === 'syncing' ? 'Đang đồng bộ...' : st.status === 'error' ? 'Lỗi đồng bộ' : (st.lastSyncedAt ? `Đã đồng bộ · ${fmtTime(st.lastSyncedAt)}` : 'Đã kết nối');
      return `
        <section class="card sync-card sync-card-bar">
          <div class="sync-bar-main">
            <div class="sync-identity">
              <span class="sync-dot ${st.status === 'error' ? 'is-error' : st.status === 'syncing' ? 'is-syncing' : 'is-synced'}" aria-hidden="true"></span>
              <strong class="sync-email">${esc(st.user.email)}</strong>
              <span class="badge ${badgeCls}">${badgeTxt}</span>
            </div>
            <div class="sync-bar-actions">
              <button class="btn btn-primary btn-sm" type="button" data-action="sync-now" ${st.status === 'syncing' ? 'disabled' : ''}>Đồng bộ</button>
              <button class="btn btn-ghost btn-sm" type="button" data-action="sync-signout">Đăng xuất</button>
            </div>
          </div>
          ${st.lastError ? `<div class="audio-status-banner is-warning" style="margin-top:var(--space-2);">${esc(st.lastError)}</div>` : ''}
        </section>
      `;
    }

    return `
      <section class="card sync-card">
        <div class="sync-card-head">
          <div>
            <h2 style="margin:0;">Đồng bộ tài khoản</h2>
            <p class="page-subtitle" style="margin:2px 0 0;">Đăng nhập để đồng bộ các thiết bị của bạn.</p>
          </div>
          <span class="badge badge-neutral">${st.status === 'offline' ? 'Ngoại tuyến' : 'Lưu cục bộ'}</span>
        </div>
        <form id="sync-auth-form" class="sync-auth-row">
          <input id="sync-email-input" class="input" type="email" autocomplete="email" placeholder="Email" aria-label="Email đồng bộ" />
          <input id="sync-password-input" class="input" type="password" autocomplete="current-password" placeholder="Mật khẩu (≥ 6 ký tự)" aria-label="Mật khẩu đồng bộ" />
          <div class="sync-auth-btns">
            <button class="btn btn-primary btn-sm" type="submit" ${!st.available ? 'disabled' : ''}>Đăng nhập</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="sync-signup" ${!st.available ? 'disabled' : ''}>Đăng ký</button>
          </div>
        </form>
        ${st.lastError ? `<div class="audio-status-banner is-warning" style="margin-top:var(--space-2);">${esc(st.lastError)}</div>` : ''}
      </section>
    `;
  }

  function shuffleArr(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function flushDashScoreIfActive() {
    if (ui.view === 'set' && ui.setMode === 'dash' && ui.dashStarted && !ui.dashOver && ui.dashScore > 0) {
      Store.recordDashScore(ui.dashScore);
    }
  }

  function navigate(view) {
    if (dictDrawer && !dictDrawer.hidden) setDictOpen(false);
    clearTimeout(ui._customSpkDebounce);
    customSpkReqId++;
    ui.customSpkLoadingIpa = false;
    flushDashScoreIfActive();
    stopAllAudio();
    clearAudioStatus();
    stopAnyActiveMic();
    clearAutoPlay();
    clearMatchTimer();
    clearDashTimer();
    ui.spkTipPhoneme = null;
    ui.spkTipCardId = '';
    ui.fromGlobalSrs = false;
    ui._lastScrolledModeKey = '';
    resetSrsSessionMeta();
    if (view === 'trouble') {
      ui.troubleBackView = ui.view === 'mysets' ? 'mysets' : 'home';
    }
    if (view === 'pairs') {
      ui.pairsBackView = ui.view === 'mysets' ? 'mysets' : 'home';
    }
    ui.view = view;
    if (view === 'srs') initGlobalSRS();
    if (view === 'trouble') initTroubleSession();
    if (view === 'pairs' && !ui.pairsQuizItems.length) initPairsQuiz();
    if (view === 'speaking-studio' && !ui.customSpkResolved) loadCustomSpeakingIPA(ui.customSpkText);
    if (window.location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openSet(setId, mode = 'overview', opts = {}) {
    const setObj = Store.getSetById(setId);
    if (!setObj) return;
    flushDashScoreIfActive();
    stopAllAudio();
    clearAudioStatus();
    stopAnyActiveMic();
    clearAutoPlay();
    clearMatchTimer();
    clearDashTimer();
    ui.view = 'set';
    ui.activeSetId = setId;
    ui.fromGlobalSrs = Boolean(opts && opts.fromGlobalSrs);
    if (/^set-\d+$/.test(setId)) { try { localStorage.setItem('toeic:lastSetId', setId); } catch (_) {} }
    ui.setMode = mode;
    const batch = typeof Store.getDailyBatch === 'function' ? Store.getDailyBatch(setObj) : { words: setObj.words || [] };
    ui.fcScope = batch.words.length > 0 ? 'today' : 'all';
    ui.listFilter = 'all';
    ui.listSort = 'original';
    ui.listSearch = '';
    ui.listFamilyPreview = null;
    ui.listMicWordId = null;
    ui.listMicRecording = false;
    ui.listMicGrading = false;
    ui.listMicResult = null;
    ui.spkTipPhoneme = null;
    ui.spkTipCardId = '';
    ui._lastScrolledModeKey = '';
    resetSrsSessionMeta();
    resetOverviewSessionMeta();
    initSetMode(setObj, mode);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function getSrsPromptMode() {
    const m = Store.getState().settings?.srsPromptMode;
    return ['en-vi', 'vi-en', 'audio'].includes(m) ? m : 'en-vi';
  }

  function isActiveSrsMode() {
    return ui.view === 'set' && ui.setMode === 'srs';
  }

  function resetSrsSessionMeta() {
    ui.srsUndoStack = [];
    ui.srsSessionDoneCount = 0;
    ui.srsRequeueCount = 0;
  }

  function resetOverviewSessionMeta() {
    ui.fcUndoStack = [];
    ui.fcBatchDone = false;
    ui.fcSessionRatedCount = 0;
    ui.fcSessionLearningCount = 0;
    ui.fcSessionMasteredCount = 0;
  }

  function autoSpeakSrsCardFront(card) {
    if (!card) return;
    if (getSrsPromptMode() === 'vi-en') return; // Never spoil English word on Việt -> Anh front face
    speakUS(card.word, { pos: card.pos || '', ipa: card.ipaUS || card.ipa || '' });
  }

  function speakUS(word, opts = {}) {
    if (!word) return;
    return speakEntry(word, Object.assign({}, opts, { accent: 'en-US' }));
  }

  function getLearningWordsForSet(setObj) {
    const words = setObj && Array.isArray(setObj.words) ? setObj.words : [];
    const vocabMap = Store.getState().vocab || {};
    return words.filter(w => w && vocabMap[w.id]?.status === 'learning');
  }

  function getDailyBatchPoolForSet(setObj) {
    const allTopicWords = setObj && Array.isArray(setObj.words) ? setObj.words : [];
    const batch = typeof Store.getDailyBatch === 'function' ? Store.getDailyBatch(setObj) : { words: allTopicWords, remainingUnstudied: 0 };
    if (batch.words.length > 0) {
      return { words: batch.words.map(w => Object.assign({}, w)), scope: 'today', batch };
    }
    return { words: allTopicWords.map(w => Object.assign({}, w)), scope: 'all', batch };
  }

  function getOverviewWordsForSet(setObj) {
    const allTopicWords = setObj && Array.isArray(setObj.words) ? setObj.words : [];
    const batch = typeof Store.getDailyBatch === 'function' ? Store.getDailyBatch(setObj) : { words: allTopicWords, remainingUnstudied: 0 };
    if (ui.fcScope === 'today' && batch.words.length > 0) {
      return { words: batch.words.map(w => Object.assign({}, w)), scope: 'today', batch };
    }
    if (batch.words.length === 0) ui.fcScope = 'all';
    return { words: allTopicWords.map(w => Object.assign({}, w)), scope: 'all', batch };
  }

  function renderNeedLearningEmpty() {
    return `
      <div class="empty-state">
        <h2>Chưa có từ nào ở 4 mức chưa thuộc</h2>
        <p>Chế độ này chỉ luyện các từ bạn đang học ở 4 mức chưa thuộc (<strong>Again / Hard / Good / Easy</strong>) trong chủ đề.</p>
        <button class="btn btn-primary" type="button" data-action="set-mode" data-mode="overview">Về Flashcard &amp; Từ</button>
      </div>
    `;
  }

  function initSetMode(setObj, mode) {
    flushDashScoreIfActive();
    stopAllAudio();
    clearAudioStatus();
    stopAnyActiveMic();
    clearAutoPlay();
    clearMatchTimer();
    clearDashTimer();
    ui.spkTipPhoneme = null;
    ui.spkTipCardId = '';
    if (mode === 'reading') mode = 'overview';
    ui.setMode = mode;
    const allTopicWords = setObj.words || [];
    if (!allTopicWords.length) return;

    if (mode === 'overview') {
      resetSrsSessionMeta();
      resetOverviewSessionMeta();
      const overviewPool = getOverviewWordsForSet(setObj);
      ui.fcWords = overviewPool.words;
      ui.fcIndex = 0;
      ui.fcFlipped = false;
      ui.fcMicResult = null;
      ui.fcRecording = false;
      ui.fcGrading = false;
      ui.fcFamilyPreview = null;
      ui.listMicWordId = null;
      ui.listMicResult = null;
      ui.listMicRecording = false;
      ui.listMicGrading = false;
      const firstFc = ui.fcWords[0];
      if (firstFc) speakUS(firstFc.word, { pos: firstFc.pos || '', ipa: firstFc.ipaUS || firstFc.ipa || '' });
      return;
    }

    if (mode === 'srs') {
      resetSrsSessionMeta();
      const dueRes = Store.getSrsDueQueue ? Store.getSrsDueQueue(allTopicWords, 20) : { items: [], totalDue: 0 };
      ui.srsTotalDue = dueRes.totalDue;
      ui.fcWords = dueRes.items.map(w => Object.assign({}, w));
      ui.fcIndex = 0;
      ui.fcFlipped = false;
      ui.fcMicResult = null;
      ui.fcRecording = false;
      ui.fcGrading = false;
      ui.fcFamilyPreview = null;
      if (ui.fcWords[0]) autoSpeakSrsCardFront(ui.fcWords[0]);
      return;
    }

    // 3 modes (Dictation, Speaking IPA, Grammar) use today's locked batch (fallback full topic if empty)
    if (mode === 'dictation' || mode === 'speaking' || mode === 'grammar') {
      const pool = getDailyBatchPoolForSet(setObj);
      ui.batchPoolScope = pool.scope;
      const batchWords = pool.words;
      if (mode === 'dictation') {
        ui.dictItems = shuffleArr(batchWords);
        ui.dictIndex = 0;
        ui.dictInput = '';
        ui.dictResult = null;
        ui.dictScore = 0;
        ui.dictHintCount = 0;
        const firstDict = ui.dictItems[0];
        if (firstDict) speakUS(firstDict.word, { pos: firstDict.pos || '', ipa: firstDict.ipaUS || firstDict.ipa || '' });
      } else if (mode === 'speaking') {
        ui.spkItems = shuffleArr(batchWords);
        ui.spkIndex = 0;
        ui.spkStage = 'word';
        ui.spkResult = null;
        ui.spkResolved = null;
        const firstSpk = ui.spkItems[0];
        if (firstSpk) {
          AI.resolvePhraseIPA(firstSpk.word, firstSpk.ipa, { allowApiLookup: false }).then(r => {
            if (ui.setMode === 'speaking' && ui.spkItems[ui.spkIndex]?.id === firstSpk.id && ui.spkStage === 'word') {
              ui.spkResolved = r;
              if (!ui.spkRecording && !ui.spkGrading) render();
            }
          });
        }
      } else if (mode === 'grammar') {
        ui.grmItems = shuffleArr(batchWords);
        ui.grmIndex = 0;
        ui.grmInput = '';
        ui.grmResult = null;
        ui.grmBusy = false;
        ui.grmMicRecording = false;
        ui.grmMicGrading = false;
        ui.grmPronResult = null;
        ui.grmPronTarget = '';
        ui.grmCorrectedRecording = false;
        ui.grmCorrectedGrading = false;
        ui.grmCorrectedPronResult = null;
        ui.grmGraded = false;
        ui.grmLastGradedText = '';
      }
      return;
    }

    // 5 modes (Learn, Context, Match, Word Dash, All-in-One) apply ONLY to learning words (4 unmastered SRS levels)
    const learningWords = getLearningWordsForSet(setObj);
    if (!learningWords.length) {
      ui.ctxItems = [];
      ui.learnItems = [];
      ui.matchEnTiles = [];
      ui.matchViTiles = [];
      ui.aioWords = [];
      ui.aioCurrentWord = null;
      startDashGame([]);
      return;
    }

    if (mode === 'context') {
      initContextSession(learningWords, ui.ctxTab, false, allTopicWords);
    } else if (mode === 'learn') {
      startLearnSession(learningWords, allTopicWords);
      const firstLearn = ui.learnItems[0]?.target;
      if (firstLearn && ui.learnAutoPlay) speakUS(firstLearn.word, { pos: firstLearn.pos || '', ipa: firstLearn.ipaUS || firstLearn.ipa || '' });
    } else if (mode === 'match') {
      initMatchGame(learningWords);
    } else if (mode === 'all-in-one') {
      initAllInOne(learningWords);
    } else if (mode === 'dash') {
      startDashGame(learningWords);
    }
  }

  /* ========================================================================
     1. HOME — COMPACT HERO + FOCUS STRIP + 44 TOPIC SETS
     ======================================================================== */
  function renderHomeSetsGridHtml() {
    const sets = window.TOEIC_SETS || [];
    const q = ui.homeSearch.trim().toLowerCase();

    const filtered = sets.filter(s => {
      if (ui.homeCategory !== 'all' && s.category !== ui.homeCategory) return false;
      if (!q) return true;
      return s.title.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.words.some(w => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q));
    });

    if (!filtered.length) {
      return `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>Không tìm thấy chủ đề phù hợp</h3>
          <p>Thử từ khóa ngắn hơn hoặc mở <strong>Từ điển Anh-Việt</strong> để tra bất kỳ từ tiếng Anh nào.</p>
          <button class="btn btn-primary btn-sm" type="button" data-action="lookup-in-dict" data-query="${esc(ui.homeSearch.trim())}">Tra “${esc(ui.homeSearch.trim() || 'từ mới')}” trong Từ điển</button>
        </div>
      `;
    }

    let wordHitsHtml = '';
    if (q.length >= 2) {
      const hits = [];
      for (let i = 0; i < filtered.length && hits.length < 8; i++) {
        const s = filtered[i];
        for (let j = 0; j < s.words.length && hits.length < 8; j++) {
          const w = s.words[j];
          if (w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q)) hits.push({ s, w });
        }
      }
      if (hits.length) {
        wordHitsHtml = `<div class="home-word-hits" style="grid-column: 1 / -1; display:flex; flex-wrap:wrap; gap:6px; align-items:center;"><span class="mini-label">Từ khớp:</span>${hits.map(h => `<button class="filter-pill" type="button" data-action="open-set" data-set="${esc(h.s.id)}" title="${esc(h.w.meaning)} — Chủ đề ${String(h.s.index).padStart(2, '0')}">${esc(h.w.word)} <span style="color:var(--text-muted);">· ${String(h.s.index).padStart(2, '0')}</span></button>`).join('')}</div>`;
      }
    }

    return wordHitsHtml + filtered.map(s => {
      const p = Store.getSetProgress(s);
      return `
        <button class="set-card" type="button" data-action="open-set" data-set="${s.id}">
          <div class="set-card-top">
            <span class="set-num">CHỦ ĐỀ ${String(s.index).padStart(2, '0')}</span>
            <span class="badge badge-neutral">${s.count} từ</span>
          </div>
          <div>
            <h3 class="set-title">${esc(s.title)}</h3>
            <div class="set-title-en">${esc(s.titleEn)}</div>
          </div>
          <div style="margin-top:auto;">
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--text-muted); margin-bottom:6px;">
              <span>${p.mastered}/${p.total} đã thuộc</span>
              <span>${p.pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill ${p.pct >= 80 ? 'success' : ''}" style="width:${p.pct}%"></div></div>
          </div>
        </button>
      `;
    }).join('');
  }

  function getResumeSet() {
    const sets = window.TOEIC_SETS || [];
    if (!sets.length) return null;
    let lastId = '';
    try { lastId = localStorage.getItem('toeic:lastSetId') || ''; } catch (_) {}
    const last = lastId ? sets.find(s => s.id === lastId) : null;
    if (last && Store.getSetProgress(last).pct < 100) return last;
    const progs = sets.map(s => ({ s, p: Store.getSetProgress(s) }));
    const inProgress = progs.find(x => x.p.pct > 0 && x.p.pct < 100);
    if (inProgress) return inProgress.s;
    const fresh = progs.find(x => x.p.pct < 100);
    return (fresh ? fresh.s : sets[0]);
  }

  function renderHome() {
    const sets = window.TOEIC_SETS || [];
    const stats = Store.getStats();
    const resumeSet = getResumeSet();
    const categories = ['all', ...Array.from(new Set(sets.map(s => s.category)))];
    const confCount = (Enrichment?.getConfusablePairs?.() || []).length;
    const paraCount = (Enrichment?.getParaphrasePairs?.() || []).length;

    viewRoot.innerHTML = `
      <section class="hero-banner">
        <div style="flex: 1 1 420px; min-width: 0;">
          <span class="hero-kicker">TOEIC VOCAB</span>
          <h1 class="hero-title">Học từ vựng TOEIC nhanh &amp; nhớ lâu.</h1>
          <p class="page-subtitle">${sets.length} chủ đề • ${stats.totalVocab.toLocaleString('vi-VN')} từ vựng • IPA US/UK &amp; Từ điển Anh-Việt</p>
          <div class="hero-stats-inline">
            <span>Đã thuộc: <strong>${stats.mastered}/${stats.totalVocab}</strong></span>
            <span>Chuỗi: <strong>${stats.streak} ngày</strong></span>
            <span>Word Dash: <strong>${stats.bestDashScore}</strong></span>
          </div>
        </div>
        <div class="hero-actions">
          <div style="display:flex; gap: var(--space-2); flex-wrap:wrap;">
            ${resumeSet ? `<button class="btn btn-primary" type="button" data-action="open-set" data-set="${esc(resumeSet.id)}">${Store.getSetProgress(resumeSet).pct > 0 ? 'Học tiếp' : 'Bắt đầu'} Chủ đề ${String(resumeSet.index).padStart(2, '0')}</button>` : ''}
            <button class="btn btn-secondary" type="button" data-action="go-view" data-target="srs">Ôn SRS (${stats.dueCount})</button>
          </div>
        </div>
      </section>

      <section class="focus-strip-section" aria-label="Phiên học tập trung">
        <div class="focus-strip-head">
          <h2>Phiên học tập trung</h2>
        </div>
        <div class="focus-strip focus-strip-3">
          <button class="focus-card" type="button" data-action="go-view" data-target="trouble">
            <div class="focus-card-top">
              <span class="badge ${stats.troubleCount > 0 ? 'badge-danger' : 'badge-success'}" id="home-trouble-count">${stats.troubleCount} từ cần ôn</span>
              ${SVG.target}
            </div>
            <h3 class="focus-card-title">Từ hay sai</h3>
            <p class="focus-card-desc">Ôn nhanh từ hay nhầm.</p>
            <span class="focus-card-cta">Ôn nhanh →</span>
          </button>

          <button class="focus-card" type="button" data-action="go-view" data-target="pairs">
            <div class="focus-card-top">
              <span class="badge badge-warm">${confCount} + ${paraCount} cặp</span>
              ${SVG.scale}
            </div>
            <h3 class="focus-card-title">Cặp dễ nhầm &amp; Paraphrase</h3>
            <p class="focus-card-desc">Bẫy từ vựng &amp; đồng nghĩa TOEIC.</p>
            <span class="focus-card-cta">Luyện ngay →</span>
          </button>

          <button class="focus-card" type="button" data-action="go-view" data-target="speaking-studio">
            <div class="focus-card-top">
              <span class="badge badge-primary">Chấm IPA</span>
              ${SVG.mic}
            </div>
            <h3 class="focus-card-title">Luyện nói &amp; Soi IPA</h3>
            <p class="focus-card-desc">Chấm phát âm bằng micro.</p>
            <span class="focus-card-cta">Luyện nói →</span>
          </button>
        </div>
      </section>

      <section aria-label="Danh sách 44 chủ đề từ vựng">
        <div class="toolbar">
          <input id="home-search-input" class="input" type="search" placeholder="Lọc chủ đề hoặc từ (Contracts, hợp đồng, agreement...)" value="${esc(ui.homeSearch)}" aria-label="Tìm chủ đề hoặc từ vựng TOEIC" />
        </div>

        <div class="pill-row is-scroll-rail" role="group" aria-label="Lọc theo nhóm chủ đề">
          ${categories.map(cat => `
            <button class="filter-pill ${ui.homeCategory === cat ? 'is-active' : ''}" type="button" aria-pressed="${ui.homeCategory === cat}" data-action="home-cat" data-cat="${esc(cat)}">
              ${cat === 'all' ? `Tất cả (${sets.length})` : esc(cat)}
            </button>
          `).join('')}
        </div>

        <div id="home-sets-grid" class="sets-grid">
          ${renderHomeSetsGridHtml()}
        </div>
      </section>
    `;
  }

  /* ========================================================================
     2. STUDY SET WORKSPACE (GROUPED MODE BAR + ALL MODES)
     ======================================================================== */
  function renderSetWorkspace() {
    const setObj = Store.getSetById(ui.activeSetId);
    if (!setObj) { navigate('home'); return; }
    const prog = Store.getSetProgress(setObj);
    const backTarget = (setObj.isCustom || setObj.isVirtual || setObj.isSavedDict) ? 'mysets' : 'home';
    const backLabel = backTarget === 'mysets' ? 'Quay lại Bộ từ của tôi' : 'Quay lại 44 Chủ đề';

    const coreModes = [
      { id: 'overview', label: 'Flashcard & Từ' },
      { id: 'learn', label: 'Learn' },
      { id: 'srs', label: 'SRS (5 mức)' },
      { id: 'context', label: 'Ngữ cảnh & Cụm từ' },
      { id: 'match', label: 'Match' }
    ];
    const skillModes = [
      { id: 'dictation', label: 'Dictation' },
      { id: 'speaking', label: 'Speaking IPA' },
      { id: 'grammar', label: 'Grammar' },
      { id: 'dash', label: 'Word Dash' },
      { id: 'all-in-one', label: 'All-in-One', badge: '∞' }
    ];

    const LEARNING_ONLY_MODES = ['learn', 'context', 'match', 'dash', 'all-in-one'];
    const needsLearning = LEARNING_ONLY_MODES.includes(ui.setMode);
    const learningCount = getLearningWordsForSet(setObj).length;

    let stageHtml = '';
    if (!setObj.words.length) {
      stageHtml = `<div class="empty-state"><h2>Chưa có từ nào trong bộ này</h2><p>Hãy gắn sao, lưu từ trong Từ điển hoặc luyện tập các chủ đề để thêm từ vào đây.</p></div>`;
    } else if (needsLearning && learningCount === 0) {
      stageHtml = renderNeedLearningEmpty();
    } else if (ui.setMode === 'overview') {
      stageHtml = renderInlineFlashcard(setObj, false) + renderSetWordList(setObj);
    } else if (ui.setMode === 'srs') {
      stageHtml = renderInlineFlashcard(setObj, true);
    } else if (ui.setMode === 'context') {
      stageHtml = renderContextStage();
    } else if (ui.setMode === 'learn') {
      stageHtml = renderLearnStage();
    } else if (ui.setMode === 'match') {
      stageHtml = renderMatchStage();
    } else if (ui.setMode === 'dictation') {
      stageHtml = renderDictationStage();
    } else if (ui.setMode === 'speaking') {
      stageHtml = renderSpeakingStage();
    } else if (ui.setMode === 'grammar') {
      stageHtml = renderGrammarStage();
    } else if (ui.setMode === 'all-in-one') {
      stageHtml = renderAllInOneStage();
    } else if (ui.setMode === 'dash') {
      stageHtml = renderWordDashStage();
    }

    const topBackAction = ui.fromGlobalSrs
      ? 'go-view'
      : (ui.setMode === 'overview' ? 'go-view' : 'set-mode');
    const topBackTarget = ui.fromGlobalSrs ? 'srs' : backTarget;
    const topBackLabel = ui.fromGlobalSrs
      ? 'Quay lại Ôn SRS'
      : (ui.setMode === 'overview' ? backLabel : 'Về Flashcard');

    viewRoot.innerHTML = `
      <div class="set-topbar">
        <button class="btn btn-secondary btn-sm" type="button" data-action="${topBackAction}" data-target="${topBackTarget}" data-mode="overview">
          ${SVG.back} ${topBackLabel}
        </button>
        <div class="set-topbar-title">
          <strong>${esc(setObj.title)}</strong>
          <span>• ${esc(setObj.titleEn)}</span>
        </div>
        <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
          <span class="badge badge-primary">${prog.mastered}/${prog.total} đã thuộc (${prog.pct}%)</span>
          ${setObj.isCustom && !setObj.isSavedDict ? `<button class="btn btn-secondary btn-sm" type="button" data-action="share-custom-set" data-id="${setObj.id}">Chia sẻ</button>` : ''}
          ${setObj.isCustom && !setObj.isSavedDict ? `<button class="btn btn-danger btn-sm" type="button" data-action="delete-custom-set" data-id="${setObj.id}">Xóa</button>` : ''}
        </div>
      </div>

      <div class="progress-track" style="margin-bottom: var(--space-3);">
        <div class="progress-fill ${prog.pct >= 80 ? 'success' : ''}" style="width:${prog.pct}%"></div>
      </div>

      ${setObj.words.length ? `
      <section class="mode-bar-grouped" aria-label="Chọn chế độ luyện tập">
        <div class="mode-group">
          <span class="mode-group-label">Cốt lõi</span>
          <div class="mode-chip-row">
            ${coreModes.map(m => `
              <button type="button" class="mode-chip ${ui.setMode === m.id ? 'is-active' : ''}" aria-pressed="${ui.setMode === m.id}" data-action="set-mode" data-mode="${m.id}">
                <span>${m.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="mode-group">
          <span class="mode-group-label">Kỹ năng</span>
          <div class="mode-chip-row">
            ${skillModes.map(m => `
              <button type="button" class="mode-chip ${ui.setMode === m.id ? 'is-active' : ''}" aria-pressed="${ui.setMode === m.id}" data-action="set-mode" data-mode="${m.id}">
                <span>${m.label}</span>
                ${m.badge ? `<span class="mode-chip-badge">${m.badge}</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
      </section>
      ` : ''}

      ${stageHtml}
    `;

    if (window.innerWidth <= 768) {
      const modeBar = viewRoot.querySelector('.mode-bar-grouped');
      const activeChip = modeBar?.querySelector('.mode-chip.is-active');
      const modeScrollKey = `${ui.activeSetId}:${ui.setMode}`;
      if (modeBar && activeChip && ui._lastScrolledModeKey !== modeScrollKey) {
        ui._lastScrolledModeKey = modeScrollKey;
        const barRect = modeBar.getBoundingClientRect();
        const chipRect = activeChip.getBoundingClientRect();
        modeBar.scrollLeft = Math.max(0, modeBar.scrollLeft + (chipRect.left - barRect.left) - (modeBar.clientWidth - chipRect.width) / 2);
      }
    }
  }

  function renderBackExamplesInner(card) {
    const entry = ui.fcExamplesMap[card.id];
    const cached = (!entry && Dictionary?.getCachedWordExamples) ? Dictionary.getCachedWordExamples(card.word) : null;
    const items = entry?.items || cached || (card.example ? [{ en: card.example, vi: '', source: 'toeic' }] : []);
    const isLoading = Boolean(entry?.loading);
    if (!items.length && !isLoading) return '';
    return `
      <div class="fc-examples-list">
        ${items.map((ex, idx) => `
          <div class="fc-example-item">
            <div class="fc-example-en">
              <span>${idx + 1}. “${esc(ex.en)}”</span>
              <button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="speak-accent" data-accent="en-US" data-text="${esc(ex.en)}" aria-label="Nghe ví dụ ${idx + 1}">${SVG.speaker}</button>
            </div>
            ${ex.vi
              ? `<div class="fc-example-vi">${esc(ex.vi)}</div>`
              : (isLoading ? `<div class="fc-example-vi is-loading">Đang dịch ví dụ...</div>` : '')}
          </div>
        `).join('')}
      </div>
    `;
  }

  function ensureCardExamples(card) {
    if (!card || !card.id || !Dictionary || typeof Dictionary.getWordExamplesWithVi !== 'function') return;
    const existing = ui.fcExamplesMap[card.id];
    if (existing && (existing.loading || existing.attempted)) return;
    const cached = Dictionary.getCachedWordExamples ? Dictionary.getCachedWordExamples(card.word) : null;
    if (cached && cached.some(it => it.vi)) {
      ui.fcExamplesMap[card.id] = { loading: false, attempted: true, items: cached };
      const slot = document.getElementById('fc-back-examples');
      if (slot && slot.dataset.wordId === card.id) slot.innerHTML = renderBackExamplesInner(card);
      return;
    }
    ui.fcExamplesMap[card.id] = {
      loading: true,
      attempted: false,
      items: card.example ? [{ en: card.example, vi: '', source: 'toeic' }] : []
    };
    const slotNow = document.getElementById('fc-back-examples');
    if (slotNow && slotNow.dataset.wordId === card.id) slotNow.innerHTML = renderBackExamplesInner(card);

    Dictionary.getWordExamplesWithVi(card.word, card.example).then(items => {
      const isOff = typeof navigator !== 'undefined' && navigator.onLine === false;
      const hasVi = Array.isArray(items) && items.some(it => it && it.vi);
      ui.fcExamplesMap[card.id] = { loading: false, attempted: !(isOff && !hasVi), items };
      const slot = document.getElementById('fc-back-examples');
      if (slot && slot.dataset.wordId === card.id) {
        slot.innerHTML = renderBackExamplesInner(card);
      }
    }).catch(() => {
      if (ui.fcExamplesMap[card.id]) {
        const isOff = typeof navigator !== 'undefined' && navigator.onLine === false;
        ui.fcExamplesMap[card.id].loading = false;
        ui.fcExamplesMap[card.id].attempted = !isOff;
      }
    });
  }

  function renderRatingBarHtml(card, isSrsMode) {
    if (!card) return '';
    const stack = isSrsMode ? ui.srsUndoStack : ui.fcUndoStack;
    const undoAction = isSrsMode ? 'srs-undo' : 'fc-undo';
    const canUndo = Array.isArray(stack) && stack.length > 0;
    const undoBtnHtml = canUndo ? `
      <div class="srs-undo-row">
        <button class="btn btn-ghost btn-sm srs-undo-btn" type="button" data-action="${undoAction}" title="Hoàn tác lượt chấm gần nhất (Ctrl+Z)">
          ↶ Hoàn tác <kbd>Ctrl+Z</kbd>
        </button>
      </div>
    ` : '';

    const preview = typeof Store.previewSrsIntervals === 'function'
      ? Store.previewSrsIntervals(card.id)
      : {
          again: { label: '5 phút' },
          hard: { label: '12 giờ' },
          good: { label: '1 ngày' },
          easy: { label: '4 ngày' },
          mastered: { label: 'Rút khỏi SRS' }
        };

    return `
      <div class="srs-grid-5">
        <button class="srs-btn again" type="button" data-action="fc-rate" data-quality="again"><strong>1. Again</strong><span>${esc(preview.again.label)}</span></button>
        <button class="srs-btn hard" type="button" data-action="fc-rate" data-quality="hard"><strong>2. Hard</strong><span>${esc(preview.hard.label)}</span></button>
        <button class="srs-btn good" type="button" data-action="fc-rate" data-quality="good"><strong>3. Good</strong><span>${esc(preview.good.label)}</span></button>
        <button class="srs-btn easy" type="button" data-action="fc-rate" data-quality="easy"><strong>4. Easy</strong><span>${esc(preview.easy.label)}</span></button>
        <button class="srs-btn mastered" type="button" data-action="fc-rate" data-quality="mastered"><strong>5. Đã thuộc</strong><span>${esc(preview.mastered?.label || 'Rút khỏi SRS')}</span></button>
      </div>
      ${undoBtnHtml}
    `;
  }

  function renderSrsForecastChartHtml(scopeWords = null) {
    if (typeof Store.getSrsForecast !== 'function') return '';
    const days = Store.getSrsForecast(7, scopeWords);
    if (!days.length) return '';
    const maxCount = Math.max(1, ...days.map(d => d.count));
    const total7d = days.reduce((sum, d) => sum + d.count, 0);

    return `
      <div class="srs-forecast" aria-label="Dự báo lịch ôn 7 ngày tới">
        <div class="srs-forecast-head">
          <strong>Dự báo lịch ôn 7 ngày tới</strong>
          <span class="mini-label">Tổng ${total7d} thẻ</span>
        </div>
        <div class="srs-forecast-bars">
          ${days.map(d => {
            const pct = d.count > 0 ? Math.max(12, Math.round((d.count / maxCount) * 100)) : 4;
            return `
              <div class="srs-forecast-col ${d.isToday ? 'is-today' : ''}">
                <span class="srs-forecast-count">${d.count}</span>
                <div class="srs-forecast-bar-track" aria-hidden="true">
                  <div class="srs-forecast-bar-fill ${d.count === 0 ? 'is-zero' : ''}" style="height:${pct}%"></div>
                </div>
                <span class="srs-forecast-label">${esc(d.label)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function rateCurrentCard(quality) {
    const valid = ['again', 'hard', 'good', 'easy', 'mastered'];
    if (!valid.includes(quality)) return;
    const inSrs = isActiveSrsMode();
    const inOverview = ui.view === 'set' && ui.setMode === 'overview';
    if (!inSrs && !inOverview) return;
    if (inOverview && ui.fcBatchDone) return;
    const card = ui.fcWords[ui.fcIndex];
    if (!card) return;
    stopAnyActiveMic();
    clearAutoPlay();
    clearAudioStatus();

    const snapshot = typeof Store.captureVocabSnapshot === 'function' ? Store.captureVocabSnapshot(card.id) : null;
    const prevIndex = ui.fcIndex;

    if (inSrs) {
      const prevSessionDoneCount = ui.srsSessionDoneCount;
      const prevRequeueCount = ui.srsRequeueCount;
      Store.reviewVocab(card.id, quality);

      let requeuedAtIndex = null;
      if (quality === 'again') {
        const insertIdx = Math.min(ui.fcIndex + 4, ui.fcWords.length);
        const requeuedCard = Object.assign({}, card, { _srsRequeue: true });
        ui.fcWords.splice(insertIdx, 0, requeuedCard);
        requeuedAtIndex = insertIdx;
        ui.srsRequeueCount += 1;
      }

      if (snapshot) {
        ui.srsUndoStack.push({
          wordId: card.id,
          quality,
          snapshot,
          prevIndex,
          requeuedAtIndex,
          prevSessionDoneCount,
          prevRequeueCount
        });
        if (ui.srsUndoStack.length > 10) ui.srsUndoStack.shift();
      }

      ui.srsSessionDoneCount += 1;
      ui.fcIndex += 1;
      ui.fcFlipped = false;
      ui.fcMicResult = null;
      ui.fcFamilyPreview = null;
      render();
      autoSpeakSrsCardFront(ui.fcWords[ui.fcIndex]);
      return;
    }

    // Flashcard & Từ (overview): rate directly & auto-advance immediately
    const prevRated = ui.fcSessionRatedCount;
    const prevLearning = ui.fcSessionLearningCount;
    const prevMastered = ui.fcSessionMasteredCount;
    Store.reviewVocab(card.id, quality);

    if (snapshot) {
      ui.fcUndoStack.push({
        wordId: card.id,
        quality,
        snapshot,
        prevIndex,
        prevRated,
        prevLearning,
        prevMastered
      });
      if (ui.fcUndoStack.length > 10) ui.fcUndoStack.shift();
    }

    ui.fcSessionRatedCount += 1;
    if (quality === 'mastered') ui.fcSessionMasteredCount += 1;
    else ui.fcSessionLearningCount += 1;

    ui.fcFlipped = false;
    ui.fcMicResult = null;
    ui.fcFamilyPreview = null;

    if (ui.fcIndex + 1 < ui.fcWords.length) {
      ui.fcIndex += 1;
      render();
      const nextCard = ui.fcWords[ui.fcIndex];
      if (nextCard) speakUS(nextCard.word, { pos: nextCard.pos || '', ipa: nextCard.ipaUS || nextCard.ipa || '' });
    } else {
      ui.fcBatchDone = true;
      render();
    }
  }

  function undoLastSrsRating() {
    if (!isActiveSrsMode() || !ui.srsUndoStack.length) return false;
    stopAnyActiveMic();
    clearAudioStatus();

    const entry = ui.srsUndoStack.pop();
    if (entry.requeuedAtIndex !== null && entry.requeuedAtIndex >= 0) {
      const maybe = ui.fcWords[entry.requeuedAtIndex];
      if (maybe && maybe.id === entry.wordId && maybe._srsRequeue) {
        ui.fcWords.splice(entry.requeuedAtIndex, 1);
      } else {
        for (let i = ui.fcWords.length - 1; i > entry.prevIndex; i--) {
          if (ui.fcWords[i]?.id === entry.wordId && ui.fcWords[i]?._srsRequeue) {
            ui.fcWords.splice(i, 1);
            break;
          }
        }
      }
    }

    if (entry.snapshot && typeof Store.restoreVocabSnapshot === 'function') {
      Store.restoreVocabSnapshot(entry.snapshot);
    }

    ui.fcIndex = Math.max(0, Math.min(entry.prevIndex, Math.max(0, ui.fcWords.length - 1)));
    ui.fcFlipped = false;
    ui.fcMicResult = null;
    ui.fcFamilyPreview = null;
    ui.srsSessionDoneCount = entry.prevSessionDoneCount;
    ui.srsRequeueCount = entry.prevRequeueCount;
    render();
    showToast('Đã hoàn tác lượt chấm vừa rồi.');
    return true;
  }

  function undoLastFlashcardRating() {
    if (!(ui.view === 'set' && ui.setMode === 'overview') || !ui.fcUndoStack.length) return false;
    stopAnyActiveMic();
    clearAutoPlay();
    clearAudioStatus();

    const entry = ui.fcUndoStack.pop();
    if (entry.snapshot && typeof Store.restoreVocabSnapshot === 'function') {
      Store.restoreVocabSnapshot(entry.snapshot);
    }

    ui.fcBatchDone = false;
    ui.fcIndex = Math.max(0, Math.min(entry.prevIndex, Math.max(0, ui.fcWords.length - 1)));
    ui.fcFlipped = false;
    ui.fcMicResult = null;
    ui.fcFamilyPreview = null;
    ui.fcSessionRatedCount = entry.prevRated;
    ui.fcSessionLearningCount = entry.prevLearning;
    ui.fcSessionMasteredCount = entry.prevMastered;
    render();
    showToast('Đã hoàn tác lượt chấm vừa rồi.');
    return true;
  }

  function flipActiveFlashcard(nextState) {
    ui.fcFlipped = typeof nextState === 'boolean' ? nextState : !ui.fcFlipped;
    ui.fcFamilyPreview = null;
    const prevBox = document.getElementById('fc-family-preview-box');
    if (prevBox) prevBox.remove();
    const flipEl = document.getElementById('fc-flip-card');
    if (flipEl) {
      flipEl.classList.toggle('is-flipped', ui.fcFlipped);
      const card = ui.fcWords[ui.fcIndex];
      if (ui.fcFlipped && card) ensureCardExamples(card);
      if (isActiveSrsMode() && card) {
        const promptMode = getSrsPromptMode();
        const audioWrap = document.getElementById('srs-audio-slot-wrap');
        if (audioWrap && promptMode === 'audio') {
          audioWrap.hidden = !ui.fcFlipped;
          if (ui.fcFlipped) syncAudioStatusBanners();
        }
        if (ui.fcFlipped && promptMode === 'vi-en') {
          speakUS(card.word, { pos: card.pos || '', ipa: card.ipaUS || card.ipa || '' });
        }
      }
    } else {
      render();
    }
  }

  // Mic-First 3D Flip Flashcard Carousel
  function renderInlineFlashcard(setObj, isSrsMode) {
    const batchInfo = (!isSrsMode && setObj && typeof Store.getDailyBatch === 'function')
      ? Store.getDailyBatch(setObj)
      : { words: setObj?.words || [], remainingUnstudied: 0 };

    const scopeBarHtml = (!isSrsMode && setObj && !setObj.isVirtual) ? `
      <div class="fc-scope-bar" role="group" aria-label="Chọn phạm vi thẻ học">
        <span class="srs-mode-label">Phạm vi:</span>
        <div class="srs-mode-pills">
          <button class="fc-scope-btn ${ui.fcScope === 'today' ? 'is-active' : ''}" type="button" data-action="fc-scope" data-scope="today" aria-pressed="${ui.fcScope === 'today'}" ${batchInfo.words.length === 0 ? 'disabled' : ''}>Hôm nay (${batchInfo.words.length} từ)</button>
          <button class="fc-scope-btn ${ui.fcScope === 'all' ? 'is-active' : ''}" type="button" data-action="fc-scope" data-scope="all" aria-pressed="${ui.fcScope === 'all'}">Cả chủ đề (${setObj.words.length} từ)</button>
        </div>
      </div>
    ` : '';

    // SRS empty state (no due words at all in this topic)
    if (isSrsMode && !ui.fcWords.length && ui.srsSessionDoneCount === 0) {
      const todayPending = typeof Store.getSrsForecast === 'function'
        ? (Store.getSrsForecast(1, setObj ? setObj.words : null)[0]?.count || 0)
        : 0;
      return `
        <div class="empty-state srs-complete-card" style="margin-bottom: var(--space-5);">
          <h2>Chưa có từ nào đến hạn ngay lúc này</h2>
          <p>${todayPending > 0
            ? `Hiện có <strong>${todayPending} thẻ</strong> sẽ đến hạn ôn lại sau vài phút/giờ nữa trong hôm nay (xem biểu đồ bên dưới).`
            : 'Các từ bạn chấm ở 4 mức chưa thuộc (<strong>Again / Hard / Good / Easy</strong>) sẽ tự xuất hiện tại đây khi đến lịch ôn.'}</p>
          ${renderSrsForecastChartHtml(setObj ? setObj.words : null)}
          <div class="srs-complete-actions">
            <button class="btn btn-primary" type="button" data-action="set-mode" data-mode="overview">Về Flashcard &amp; Từ</button>
          </div>
        </div>
      `;
    }

    // SRS completion state
    if (isSrsMode && (!ui.fcWords.length || ui.fcIndex >= ui.fcWords.length)) {
      const scopeWords = setObj ? setObj.words : Store.getAllWords();
      const remDue = typeof Store.getSrsDueQueue === 'function'
        ? Store.getSrsDueQueue(scopeWords, 20)
        : { items: [], totalDue: 0 };
      const canUndo = ui.srsUndoStack.length > 0;
      return `
        <div class="empty-state srs-complete-card" style="margin-bottom: var(--space-5);">
          <h2>Hoàn thành lượt ôn SRS (5 mức)!</h2>
          <div class="srs-summary-stats">
            <span class="badge badge-success">Đã chấm ${ui.srsSessionDoneCount} lượt</span>
            ${ui.srsRequeueCount > 0 ? `<span class="badge badge-warm">${ui.srsRequeueCount} lần ôn lại (Again)</span>` : ''}
            ${remDue.totalDue > 0 ? `<span class="badge badge-primary">Còn ${remDue.totalDue} thẻ đến hạn</span>` : `<span class="badge badge-success">Hết thẻ đến hạn trong chủ đề</span>`}
          </div>
          ${renderSrsForecastChartHtml(setObj ? setObj.words : null)}
          <div class="srs-complete-actions">
            ${remDue.totalDue > 0
              ? `<button class="btn btn-primary" type="button" data-action="fc-restart">Ôn tiếp lượt mới (còn ${remDue.totalDue} thẻ)</button>`
              : `<button class="btn btn-primary" type="button" data-action="set-mode" data-mode="overview">Về Flashcard &amp; Từ</button>`}
            ${canUndo ? `<button class="btn btn-secondary btn-sm" type="button" data-action="srs-undo">↶ Hoàn tác lượt cuối</button>` : ''}
          </div>
        </div>
      `;
    }

    // Flashcard & Từ batch completion state
    if (!isSrsMode && (ui.fcBatchDone || !ui.fcWords.length || ui.fcIndex >= ui.fcWords.length)) {
      const vocabMap = Store.getState().vocab || {};
      const learningInBatch = ui.fcWords.filter(w => vocabMap[w.id]?.status === 'learning').length;
      const masteredInBatch = ui.fcWords.filter(w => vocabMap[w.id]?.status === 'mastered').length;
      const canUndo = ui.fcUndoStack.length > 0;
      return `
        <section class="flashcard-stage" aria-label="Hoàn thành lô Flashcard">
          ${scopeBarHtml}
          <div class="empty-state srs-complete-card" style="margin-bottom: var(--space-5);">
            <h2>Hoàn thành ${ui.fcScope === 'today' ? 'lô hôm nay' : 'lượt Flashcard'}!</h2>
            <div class="srs-summary-stats">
              <span class="badge badge-warm">${learningInBatch} từ chưa thuộc (SRS)</span>
              <span class="badge badge-success">${masteredInBatch} từ đã thuộc</span>
            </div>
            <div class="srs-complete-actions">
              ${batchInfo.remainingUnstudied > 0 ? `<button class="btn btn-primary" type="button" data-action="fc-advance-batch">Học tiếp lô sau (còn ${batchInfo.remainingUnstudied} từ)</button>` : ''}
              <button class="btn ${batchInfo.remainingUnstudied > 0 ? 'btn-secondary' : 'btn-primary'}" type="button" data-action="fc-restart">${ui.fcScope === 'today' ? 'Xem lại lô hôm nay' : 'Xem lại từ đầu'}</button>
              <button class="btn btn-secondary" type="button" data-action="set-mode" data-mode="learn">Sang Learn</button>
              <button class="btn btn-secondary" type="button" data-action="set-mode" data-mode="srs">Sang SRS (5 mức)</button>
              ${canUndo ? `<button class="btn btn-ghost btn-sm" type="button" data-action="fc-undo">↶ Hoàn tác lượt cuối</button>` : ''}
            </div>
          </div>
        </section>
      `;
    }

    const card = ui.fcWords[ui.fcIndex];
    const rec = Store.getState().vocab[card.id];
    const isFav = Boolean(rec?.favorite);
    const isMastered = rec?.status === 'mastered';
    const statusBadge = (!rec || rec.status === 'new') ? '<span class="badge badge-neutral">Chưa học</span>'
      : isMastered ? '<span class="badge badge-success">Đã thuộc</span>'
      : '<span class="badge badge-warm">Đang học</span>';
    const requeueBadge = (isSrsMode && card._srsRequeue)
      ? '<span class="badge badge-danger srs-requeue-badge">Ôn lại trong phiên</span>'
      : '';
    const promptMode = isSrsMode ? getSrsPromptMode() : 'en-vi';

    const familyPeers = (card.familyIds || []).map(fid => getWordById(fid)).filter(Boolean);
    const collocs = Array.isArray(card.collocations) ? card.collocations : [];
    const activePreview = ui.fcFamilyPreview && familyPeers.some(p => p.id === ui.fcFamilyPreview.id) ? ui.fcFamilyPreview : null;
    const previewInSet = activePreview ? ui.fcWords.some(w => w.id === activePreview.id) : false;
    const micSupported = isMicAvailable();
    if (ui.fcFlipped) {
      setTimeout(() => ensureCardExamples(card), 0);
    }

    const micBtnHtml = `
      <div class="fc-mic-row">
        ${ui.fcRecording ? `
          <button class="mic-btn recording" type="button" data-action="stop-mic-now">
            ${SVG.stop} Dừng &amp; Chấm
          </button>
        ` : `
          <button class="mic-btn" type="button" data-action="fc-mic" data-word="${esc(card.word)}" data-id="${esc(card.id)}" ${!micSupported || ui.fcGrading ? 'disabled' : ''}>
            ${SVG.mic} ${ui.fcGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Đọc & chấm'}
          </button>
        `}
      </div>
    `;

    const micHtml = ui.fcRecording
      ? renderLiveMicMeter(`Đang nghe “${card.word}”... bấm "Dừng & Chấm"`)
      : ui.fcGrading
      ? renderLiveGradingBox()
      : ui.fcMicResult
      ? renderCompactPronunciationCard(ui.fcMicResult, card.word, {
          cardId: `fc-${card.id}`,
          retryAction: 'fc-mic',
          retryAttrs: `data-word="${esc(card.word)}" data-id="${esc(card.id)}"`,
          closeSurface: 'fc'
        })
      : '';

    const cardActionsHtml = `
      <div style="display:flex; gap:var(--space-1); align-items:center;">
        <button class="btn btn-ghost btn-icon" type="button" data-action="toggle-fav" data-id="${card.id}" aria-pressed="${isFav}" aria-label="${isFav ? 'Bỏ sao' : 'Gắn sao'}" style="color:${isFav ? 'var(--accent-warm)' : 'var(--text-muted)'};">${SVG.star(isFav)}</button>
      </div>
    `;

    const familyPreviewHtml = activePreview ? `
      <div id="fc-family-preview-box" class="fc-family-preview">
        <div style="min-width:0; flex:1 1 200px;">
          <strong>${esc(activePreview.word)}</strong> <span class="badge badge-neutral">(${esc(activePreview.pos)})</span>
          ${renderDualIpaRows(activePreview, { compact: true, inline: true })}
          <div style="color:var(--text-secondary); margin-top:4px;">${esc(activePreview.meaning)}</div>
        </div>
        <div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">
          ${previewInSet ? `<button type="button" class="btn btn-primary btn-sm" data-action="jump-fc-word" data-id="${activePreview.id}">Tới thẻ</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-family-preview" aria-label="Đóng xem trước">Đóng</button>
        </div>
      </div>
    ` : '';

    const srsModeBarHtml = isSrsMode ? `
      <div class="srs-mode-bar" role="group" aria-label="Chọn chiều ôn SRS">
        <span class="srs-mode-label">Chiều ôn:</span>
        <div class="srs-mode-pills">
          <button class="srs-mode-btn ${promptMode === 'en-vi' ? 'is-active' : ''}" type="button" data-action="srs-prompt-mode" data-mode="en-vi" aria-pressed="${promptMode === 'en-vi'}">Anh → Việt</button>
          <button class="srs-mode-btn ${promptMode === 'vi-en' ? 'is-active' : ''}" type="button" data-action="srs-prompt-mode" data-mode="vi-en" aria-pressed="${promptMode === 'vi-en'}">Việt → Anh</button>
          <button class="srs-mode-btn ${promptMode === 'audio' ? 'is-active' : ''}" type="button" data-action="srs-prompt-mode" data-mode="audio" aria-pressed="${promptMode === 'audio'}">Chỉ nghe</button>
        </div>
      </div>
    ` : '';

    let frontBodyHtml = '';
    let backBodyHtml = '';
    let frontHint = isSrsMode ? 'Nhấp / Space để lật • 1–5 chấm nhanh' : 'Nhấp / Space để lật • 1–5 chấm nhanh • ← / → chuyển thẻ';

    if (isSrsMode && promptMode === 'vi-en') {
      frontBodyHtml = `
        <div class="fc-word-wrap srs-vi-prompt">
          <span class="badge badge-neutral">(${esc(card.pos)})</span>
          <p class="fc-meaning srs-prompt-meaning">${esc(card.meaning)}</p>
        </div>
      `;
      frontHint = 'Tự nhớ từ tiếng Anh • Nhấp / Space để lật • 1–5 chấm nhanh';
      backBodyHtml = `
        <div class="fc-back-body srs-reveal-back">
          <h2 class="fc-word srs-back-word">${esc(card.word)} <span class="fc-pos">(${esc(card.pos)})</span></h2>
          ${renderDualIpaRows(card, { centered: true, inline: true, compact: true })}
          ${micBtnHtml}
          <div id="fc-back-examples" data-word-id="${esc(card.id)}">
            ${renderBackExamplesInner(card)}
          </div>
        </div>
      `;
    } else if (isSrsMode && promptMode === 'audio') {
      frontBodyHtml = `
        <div class="fc-word-wrap srs-audio-prompt">
          <p class="srs-audio-caption">Nghe phát âm và nhớ lại từ tiếng Anh + nghĩa tiếng Việt</p>
          <div class="srs-audio-btns">
            <button class="btn btn-primary btn-sm" type="button" data-action="speak-accent" data-accent="en-US" data-ipa-accent="en-US" data-text="${esc(card.word)}" data-pos="${esc(card.pos)}" data-ipa="${esc(card.ipaUS || card.ipa)}">${SVG.speaker} Nghe US</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="speak-accent" data-accent="en-GB" data-ipa-accent="en-GB" data-text="${esc(card.word)}" data-pos="${esc(card.pos)}" data-ipa="${esc(card.ipaUK || card.ipa)}">${SVG.speaker} Nghe UK</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="speak-slow" data-text="${esc(card.word)}" data-pos="${esc(card.pos)}" data-ipa="${esc(card.ipa)}">Chậm (0.75x)</button>
          </div>
        </div>
      `;
      frontHint = 'Nghe xong nhấp / Space để lật • 1–5 chấm nhanh';
      backBodyHtml = `
        <div class="fc-back-body srs-reveal-back">
          <h2 class="fc-word srs-back-word">${esc(card.word)} <span class="fc-pos">(${esc(card.pos)})</span></h2>
          ${renderDualIpaRows(card, { centered: true, inline: true, compact: true })}
          <p class="fc-meaning">${esc(card.meaning)}</p>
          ${micBtnHtml}
          <div id="fc-back-examples" data-word-id="${esc(card.id)}">
            ${renderBackExamplesInner(card)}
          </div>
        </div>
      `;
    } else {
      frontBodyHtml = `
        <div class="fc-word-wrap">
          <h2 class="fc-word">${esc(card.word)} <span class="fc-pos">(${esc(card.pos)})</span></h2>
          ${renderDualIpaRows(card, { centered: true, inline: true })}
          ${micBtnHtml}
        </div>
        ${(collocs.length || familyPeers.length) ? `
          <div class="fc-enrichment">
            ${collocs.length ? `
              <div class="fc-enrich-row">
                <span class="fc-enrich-label">Collocation / Paraphrase:</span>
                ${collocs.map(c => `<span class="badge badge-primary">${esc(c)}</span>`).join('')}
              </div>
            ` : ''}
            ${familyPeers.length ? `
              <div class="fc-enrich-row">
                <span class="fc-enrich-label">Word Family:</span>
                ${familyPeers.map(peer => `
                  <button type="button" class="fc-family-chip" data-action="preview-family" data-id="${peer.id}">
                    ${esc(peer.word)} (${esc(peer.pos)})
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}
      `;
      backBodyHtml = `
        <div class="fc-back-body">
          <p class="fc-meaning">${esc(card.meaning)}</p>
          <div id="fc-back-examples" data-word-id="${esc(card.id)}">
            ${renderBackExamplesInner(card)}
          </div>
        </div>
      `;
    }

    const hideAudioBeforeFlip = isSrsMode && promptMode === 'audio' && !ui.fcFlipped;
    const hideBackTopWord = isSrsMode && (promptMode === 'vi-en' || promptMode === 'audio');

    return `
      <section class="flashcard-stage" aria-label="Thẻ ghi nhớ Flashcard">
        ${(ui.fcRecording || ui.fcGrading || ui.phonemeModelStatus?.state === 'loading' || ui.phonemeModelStatus?.state === 'error') ? renderAiEngineSlot() : ''}
        ${scopeBarHtml}
        ${srsModeBarHtml}
        <div class="fc-flip-scene">
          <div id="fc-flip-card" class="flashcard fc-flip-card ${ui.fcFlipped ? 'is-flipped' : ''}" data-action="fc-flip" tabindex="0" role="region" aria-label="Thẻ Flashcard — nhấp vào nền thẻ hoặc nhấn Space để lật">
            <!-- FRONT FACE -->
            <div class="fc-face fc-face-front">
              <div class="fc-top">
                <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
                  ${isSrsMode ? `<span class="badge badge-primary">SRS · ${ui.fcIndex + 1}/${ui.fcWords.length}</span>` : `<span class="badge badge-primary">${esc(card.topicVi || setObj?.title || '')}</span>`}
                  ${statusBadge}
                  ${requeueBadge}
                </div>
                ${cardActionsHtml}
              </div>

              ${frontBodyHtml}

              <p class="fc-hint">${frontHint}</p>
            </div>

            <!-- BACK FACE -->
            <div class="fc-face fc-face-back">
              <div class="fc-top">
                <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
                  ${hideBackTopWord
                    ? `<span class="badge badge-primary">Đáp án · ${ui.fcIndex + 1}/${ui.fcWords.length}</span>`
                    : `<strong>${esc(card.word)}</strong><span class="badge badge-neutral">(${esc(card.pos)})</span>`}
                  ${requeueBadge}
                </div>
                ${cardActionsHtml}
              </div>

              ${backBodyHtml}

              <p class="fc-hint">${isSrsMode ? 'Chọn 1–5 bên dưới để chấm • Space lật lại' : 'Nhấp / Space quay lại mặt trước • 1–5 chấm nhanh'}</p>
            </div>
          </div>
        </div>

        <div class="fc-below-card">${micHtml}${familyPreviewHtml}</div>

        <div id="srs-audio-slot-wrap" ${hideAudioBeforeFlip ? 'hidden' : ''}>${renderAudioStatusSlot()}</div>

        <div id="srs-action-slot">${renderRatingBarHtml(card, isSrsMode)}</div>

        ${!isSrsMode ? `
          <div class="fc-pager">
            <button class="btn btn-secondary btn-sm" type="button" data-action="fc-autoplay">
              ${ui.fcAutoPlay ? SVG.stop + ' Dừng' : SVG.play + ' Tự phát'}
            </button>
            <div class="fc-pager-center">
              <button class="btn btn-secondary btn-icon" type="button" data-action="fc-prev" aria-label="Thẻ trước">←</button>
              <span>${ui.fcIndex + 1} / ${ui.fcWords.length}</span>
              <button class="btn btn-secondary btn-icon" type="button" data-action="fc-next" aria-label="Thẻ tiếp theo">→</button>
            </div>
            <button class="btn btn-secondary btn-sm" type="button" data-action="fc-shuffle">${SVG.shuffle} Trộn</button>
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderSetWordListInner(setObj) {
    const st = Store.getState().vocab;
    const overviewPool = getOverviewWordsForSet(setObj);
    let list = [...overviewPool.words];

    if (ui.listFilter === 'new') list = list.filter(w => !st[w.id] || st[w.id].status === 'new');
    else if (ui.listFilter === 'learning') list = list.filter(w => st[w.id]?.status === 'learning');
    else if (ui.listFilter === 'mastered') list = list.filter(w => st[w.id]?.status === 'mastered');
    else if (ui.listFilter === 'starred') list = list.filter(w => st[w.id]?.favorite);

    const searchQ = String(ui.listSearch || '').trim().toLowerCase();
    if (searchQ) {
      list = list.filter(w =>
        String(w.word || '').toLowerCase().includes(searchQ) ||
        String(w.meaning || '').toLowerCase().includes(searchQ)
      );
    }

    if (ui.listSort === 'starred') {
      list.sort((a, b) => Number(Boolean(st[b.id]?.favorite)) - Number(Boolean(st[a.id]?.favorite)));
    } else if (ui.listSort === 'weak') {
      list.sort((a, b) => (st[b.id]?.wrongCount || 0) - (st[a.id]?.wrongCount || 0));
    }

    return `
      <div class="vocab-list">
        ${list.length ? list.map(w => {
          const rec = st[w.id];
          const fav = Boolean(rec?.favorite);
          const isMastered = rec?.status === 'mastered';
          const badge = (!rec || rec.status === 'new') ? '<span class="badge badge-neutral">Chưa học</span>'
            : isMastered ? '<span class="badge badge-success">Đã thuộc</span>'
            : '<span class="badge badge-warm">Đang học</span>';
          const familyNames = (w.familyIds || []).map(fid => getWordById(fid)).filter(Boolean).slice(0, 3);
          const collocs = Array.isArray(w.collocations) ? w.collocations : [];
          const micSupported = isMicAvailable();
          const isActiveMic = ui.listMicWordId === w.id;
          const listFamPreview = ui.listFamilyPreview && ui.listFamilyPreview.parentId === w.id
            ? getWordById(ui.listFamilyPreview.peerId)
            : null;
          const activePronHtml = isActiveMic
            ? (ui.listMicRecording
                ? renderLiveMicMeter(`Đang nghe từ “${w.word}”... bấm "Dừng & Chấm ngay" khi đọc xong`)
                : ui.listMicGrading
                ? renderLiveGradingBox()
                : ui.listMicResult
                ? renderCompactPronunciationCard(ui.listMicResult, w.word, {
                    cardId: `list-${w.id}`,
                    retryAction: 'list-mic',
                    retryAttrs: `data-id="${esc(w.id)}" data-word="${esc(w.word)}"`,
                    closeSurface: 'list'
                  })
                : '')
            : '';
          return `
            <div class="vocab-row-wrap ${isActiveMic ? 'is-pron-active' : ''}">
              <article class="vocab-row">
                <div class="vocab-row-main">
                  <div class="vocab-head">
                    <span class="vocab-term">${esc(w.word)}</span>
                    <span class="badge badge-neutral">(${esc(w.pos)})</span>
                    ${badge}
                    ${rec?.wrongCount ? `<span class="badge badge-danger">Sai ${rec.wrongCount}</span>` : ''}
                  </div>
                  ${renderDualIpaRows(w, { compact: true, inline: true })}
                  <p class="vocab-meaning">${esc(w.meaning)}</p>
                  ${(collocs.length || familyNames.length) ? `
                    <div class="vocab-meta-line">
                      ${collocs.length ? `<span>Cụm 750+: <strong style="color:var(--text-secondary);">${esc(collocs[0])}</strong></span>` : ''}
                      ${familyNames.length ? `<span>Family: ${familyNames.map(p => `<button type="button" class="fc-family-chip" data-action="list-preview-family" data-parent="${esc(w.id)}" data-id="${esc(p.id)}" title="Xem nhanh ${esc(p.word)}">${esc(p.word)} (${esc(p.pos)})</button>`).join('')}</span>` : ''}
                    </div>
                  ` : ''}
                  ${listFamPreview ? `
                    <div class="fc-family-preview" style="margin-top:6px;">
                      <div style="min-width:0; flex:1 1 180px;">
                        <strong>${esc(listFamPreview.word)}</strong> <span class="badge badge-neutral">(${esc(listFamPreview.pos)})</span>
                        ${renderDualIpaRows(listFamPreview, { compact: true, inline: true })}
                        <div style="color:var(--text-secondary); margin-top:2px;">${esc(listFamPreview.meaning)}</div>
                      </div>
                      <button type="button" class="btn btn-ghost btn-sm" data-action="close-list-family">Đóng</button>
                    </div>
                  ` : ''}
                </div>
                <div class="vocab-row-actions">
                  ${isActiveMic && ui.listMicRecording ? `
                    <button class="btn btn-danger btn-sm" type="button" data-action="stop-mic-now" aria-label="Dừng và chấm phát âm từ ${esc(w.word)}">${SVG.stop} Dừng</button>
                  ` : `
                    <button class="btn btn-secondary btn-sm list-mic-btn" type="button" data-action="list-mic" data-id="${esc(w.id)}" data-word="${esc(w.word)}" ${!micSupported || ui.listMicRecording || ui.listMicGrading ? 'disabled' : ''} aria-label="Luyện đọc và chấm ONNX từ ${esc(w.word)}" title="Luyện đọc & Chấm ONNX">${SVG.mic} <span>Đọc</span></button>
                  `}
                  <button class="btn ${isMastered ? 'btn-accent' : 'btn-ghost'} btn-sm btn-compact vocab-check-btn" type="button" data-action="toggle-mastered" data-id="${w.id}" aria-pressed="${isMastered}" aria-label="${isMastered ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'} ${esc(w.word)}" title="${isMastered ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'}">${isMastered ? '✓ Thuộc' : '✓'}</button>
                  <button class="btn btn-ghost btn-icon" type="button" data-action="toggle-fav" data-id="${w.id}" aria-pressed="${fav}" aria-label="${fav ? 'Bỏ sao' : 'Gắn sao'}" style="color:${fav ? 'var(--accent-warm)' : 'var(--text-muted)'};">${SVG.star(fav)}</button>
                  ${setObj.isSavedDict ? `<button class="btn btn-ghost btn-sm" type="button" data-action="remove-saved-dict-word" data-word="${esc(w.word)}" aria-label="Xóa ${esc(w.word)} khỏi bộ đã lưu">Xóa</button>` : ''}
                </div>
              </article>
              ${activePronHtml ? `<div class="vocab-row-pron">${activePronHtml}</div>` : ''}
            </div>
          `;
        }).join('') : `<div class="empty-state"><p>Không có từ nào khớp bộ lọc hoặc từ khóa tìm kiếm.</p></div>`}
      </div>
    `;
  }

  function renderSetWordList(setObj) {
    return `
      <section style="margin-top: var(--space-5);">
        <div class="toolbar" style="justify-content:space-between; gap: var(--space-2);">
          <input id="list-search-input" class="input" type="search" placeholder="Tìm từ trong chủ đề..." value="${esc(ui.listSearch)}" aria-label="Tìm nhanh từ trong chủ đề" style="flex: 1 1 220px;" />
          <select id="list-sort-select" class="select" aria-label="Sắp xếp danh sách từ">
            <option value="original" ${ui.listSort === 'original' ? 'selected' : ''}>Thứ tự gốc</option>
            <option value="starred" ${ui.listSort === 'starred' ? 'selected' : ''}>Ưu tiên gắn sao</option>
            <option value="weak" ${ui.listSort === 'weak' ? 'selected' : ''}>Ưu tiên từ hay sai</option>
          </select>
        </div>

        <div class="pill-row is-scroll-rail" style="margin-bottom: var(--space-3);">
          ${[
            ['all', 'Tất cả'],
            ['new', 'Chưa học'],
            ['learning', 'Đang học'],
            ['mastered', 'Đã thuộc'],
            ['starred', 'Đã gắn sao']
          ].map(([k, lbl]) => `
            <button class="filter-pill ${ui.listFilter === k ? 'is-active' : ''}" type="button" aria-pressed="${ui.listFilter === k}" data-action="list-filter" data-val="${k}">${lbl}</button>
          `).join('')}
        </div>

        <div id="list-vocab-slot">${renderSetWordListInner(setObj)}</div>
      </section>
    `;
  }

  /* ========================================================================
     STUDY MODE A: CONTEXT & PHRASE PRACTICE (CLOZE / COLLOCATION / WORD FAMILY)
     ======================================================================== */
  function gradeClozeTyping(userInput, q) {
    const candidates = [];
    if (Array.isArray(q?.acceptedAnswers)) {
      q.acceptedAnswers.forEach(a => { if (a) candidates.push(String(a)); });
    }
    if (q?.answer) {
      const rawAns = String(q.answer);
      candidates.push(rawAns);
      const stripped = rawAns.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
      if (stripped && !candidates.includes(stripped)) candidates.push(stripped);
    }
    let best = { exact: false, pct: 0 };
    for (let i = 0; i < candidates.length; i++) {
      const r = AI.gradeDictation(userInput, candidates[i]);
      if (r.exact) return r;
      if (r.pct > best.pct) best = r;
    }
    return best;
  }

  function initContextSession(words, tab = 'cloze', useGlobalFallback = false, distractorPool = null) {
    ui.ctxTab = tab;
    ui.ctxGlobalFallback = Boolean(useGlobalFallback);
    ui.ctxIndex = 0;
    ui.ctxSelected = null;
    ui.ctxInput = '';
    ui.ctxTypedDone = false;
    ui.ctxScore = 0;
    const allWords = Store.getAllWords();
    const dPool = Array.isArray(distractorPool) && distractorPool.length ? distractorPool : allWords;
    const sourceWords = useGlobalFallback ? shuffleArr(allWords).slice(0, 60) : shuffleArr(words);
    const items = [];

    if (Enrichment) {
      for (let i = 0; i < sourceWords.length && items.length < 10; i++) {
        const w = sourceWords[i];
        let q = null;
        if (tab === 'cloze') {
          q = Enrichment.buildClozeQuestion(w, dPool);
        } else if (tab === 'collocation') {
          q = Enrichment.buildCollocationQuestion(w, allWords);
        } else if (tab === 'family') {
          q = Enrichment.buildFamilyQuestion(w, getWordById);
        }
        if (q) items.push(q);
      }
    }
    ui.ctxItems = items;
  }

  function renderContextStage() {
    const tabButtons = `
      <div class="tabs" role="tablist" aria-label="Loại bài tập ngữ cảnh">
        <button class="tab-btn" type="button" role="tab" aria-selected="${ui.ctxTab === 'cloze'}" data-action="ctx-tab" data-tab="cloze">Cloze (Điền câu)</button>
        <button class="tab-btn" type="button" role="tab" aria-selected="${ui.ctxTab === 'collocation'}" data-action="ctx-tab" data-tab="collocation">Collocation (Cụm từ)</button>
        <button class="tab-btn" type="button" role="tab" aria-selected="${ui.ctxTab === 'family'}" data-action="ctx-tab" data-tab="family">Word Family</button>
      </div>
    `;

    if (!ui.ctxItems.length) {
      const emptyMsg = ui.ctxTab === 'collocation'
        ? 'Bộ từ này chưa có cụm Collocation đi kèm.'
        : ui.ctxTab === 'family'
        ? 'Bộ từ này chưa có liên kết Word Family (n/v/adj/adv).'
        : 'Chưa có câu Cloze khả dụng cho bộ từ này.';
      return `
        <div class="question-card" style="max-width:740px; margin:0 auto;">
          ${tabButtons}
          <div class="empty-state" style="border:none; padding:var(--space-5) var(--space-3);">
            <h3>${emptyMsg}</h3>
            <p>Bạn có thể chuyển sang bài tập Cloze hoặc luyện bộ Collocation/Word Family tổng hợp toàn kho TOEIC.</p>
            <div style="display:flex; gap:var(--space-2); justify-content:center; flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" type="button" data-action="ctx-global-fallback">Luyện từ kho TOEIC chung</button>
              <button class="btn btn-secondary btn-sm" type="button" data-action="ctx-tab" data-tab="cloze">Chuyển sang Cloze</button>
            </div>
          </div>
        </div>
      `;
    }

    if (ui.ctxIndex >= ui.ctxItems.length) {
      const pct = Math.round((ui.ctxScore / ui.ctxItems.length) * 100);
      return `
        <div class="question-card" style="max-width:740px; margin:0 auto;">
          ${tabButtons}
          <div class="empty-state" style="border:none; padding:var(--space-5) var(--space-3);">
            <h2>Hoàn thành Ngữ cảnh &amp; Cụm từ: ${ui.ctxScore}/${ui.ctxItems.length} (${pct}%)</h2>
            <p>Các câu sai đã được tự động ghi vào hàng đợi “Từ hay sai” để ôn lại sớm.</p>
            <button class="btn btn-primary" type="button" data-action="ctx-restart">Làm vòng mới</button>
          </div>
        </div>
      `;
    }

    const q = ui.ctxItems[ui.ctxIndex];
    const isClozeTyping = ui.ctxTab === 'cloze' && ui.ctxClozeTyping;
    const answered = isClozeTyping ? ui.ctxTypedDone : ui.ctxSelected !== null;
    const isCorrect = isClozeTyping
      ? gradeClozeTyping(ui.ctxInput, q).exact
      : answered && q.options[ui.ctxSelected] === q.answer;
    const completedSentence = q.stem.replace(/______/g, q.answer);

    return `
      <div class="question-card" style="max-width:740px; margin:0 auto;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:var(--space-2);">
          ${tabButtons}
          ${ui.ctxTab === 'cloze' ? `
            <button class="filter-pill ${ui.ctxClozeTyping ? 'is-active' : ''}" type="button" aria-pressed="${ui.ctxClozeTyping}" data-action="ctx-toggle-typing" ${answered ? 'disabled' : ''}>
              ${ui.ctxClozeTyping ? 'Đang bật: Tự gõ từ' : 'Chế độ: Tự gõ từ'}
            </button>
          ` : ''}
        </div>

        <div class="question-meta">
          <span class="badge badge-primary">Ngữ cảnh • Câu ${ui.ctxIndex + 1}/${ui.ctxItems.length}</span>
          <span class="badge badge-neutral">Đúng: ${ui.ctxScore}</span>
        </div>

        <div class="question-stem" style="margin-bottom:var(--space-3);">${esc(q.stem)}</div>

        ${isClozeTyping ? `
          <form id="ctx-typing-form" class="toolbar" style="margin-bottom:0;">
            <input id="ctx-typing-input" class="input" type="text" autocomplete="off" spellcheck="false" placeholder="Gõ chính xác từ cần điền..." value="${esc(ui.ctxInput)}" ${answered ? 'disabled' : ''} />
            ${!answered ? `<button class="btn btn-primary" type="submit">Kiểm tra</button>` : ''}
          </form>
        ` : `
          <div class="option-list">
            ${q.options.map((opt, idx) => {
              let cls = 'option-btn';
              if (answered) {
                if (opt === q.answer) cls += ' correct';
                else if (idx === ui.ctxSelected) cls += ' wrong';
              }
              return `
                <button class="${cls}" type="button" data-action="ctx-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                  <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>
        `}

        ${renderAudioStatusSlot()}

        ${answered ? `
          <div class="explanation-box ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-2); flex-wrap:wrap;">
              <strong>${isCorrect ? '✓ Chính xác! +12 XP' : `✗ Đáp án: ${esc(q.answer)}`}</strong>
              <button class="btn btn-primary btn-sm" type="button" data-action="ctx-next">Câu tiếp theo →</button>
            </div>
            <div style="margin-top:4px;">${esc(q.explain || completedSentence)}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* ========================================================================
     STUDY MODE B: MATCH (6-PAIR EN <-> VI BOARD WITH TIMER & MISTAKE TRACKING)
     ======================================================================== */
  function initMatchGame(words) {
    clearMatchTimer();
    if (!words || words.length < 1) {
      ui.matchEnTiles = [];
      ui.matchViTiles = [];
      ui.matchSelectedEn = null;
      ui.matchSelectedVi = null;
      ui.matchMatchedIds = [];
      ui.matchWrongKeys = [];
      ui.matchMistakes = 0;
      ui.matchSec = 0;
      ui.matchComplete = false;
      return;
    }

    const pairCount = Math.min(6, words.length);
    const chosen = shuffleArr(words).slice(0, pairCount);
    ui.matchEnTiles = shuffleArr(chosen.map(w => ({
      key: `en_${w.id}`,
      wordId: w.id,
      text: w.word,
      word: w.word,
      pos: w.pos || '',
      ipa: w.ipa || '',
      ipaUS: w.ipaUS || w.ipa || '',
      ipaUK: w.ipaUK || ''
    })));
    ui.matchViTiles = shuffleArr(chosen.map(w => ({
      key: `vi_${w.id}`,
      wordId: w.id,
      text: w.meaning
    })));
    ui.matchSelectedEn = null;
    ui.matchSelectedVi = null;
    ui.matchMatchedIds = [];
    ui.matchWrongKeys = [];
    ui.matchMistakes = 0;
    ui.matchSec = 0;
    ui.matchComplete = false;
  }

  function ensureMatchTimerRunning() {
    if (matchTimerHandle || ui.matchComplete) return;
    matchTimerHandle = setInterval(() => {
      if (ui.view !== 'set' || ui.setMode !== 'match' || ui.matchComplete) {
        clearMatchTimer();
        return;
      }
      ui.matchSec++;
      const el = document.getElementById('match-timer-text');
      if (el) el.textContent = `${ui.matchSec}s`;
    }, 1000);
  }

  function handleMatchPick(side, tileKey) {
    if (ui.matchComplete) return;
    ensureMatchTimerRunning();
    ui.matchWrongKeys = [];

    if (side === 'en') {
      const tile = ui.matchEnTiles.find(t => t.key === tileKey);
      if (!tile || ui.matchMatchedIds.includes(tile.wordId)) return;
      ui.matchSelectedEn = ui.matchSelectedEn === tileKey ? null : tileKey;
    } else {
      const tile = ui.matchViTiles.find(t => t.key === tileKey);
      if (!tile || ui.matchMatchedIds.includes(tile.wordId)) return;
      ui.matchSelectedVi = ui.matchSelectedVi === tileKey ? null : tileKey;
    }

    if (ui.matchSelectedEn && ui.matchSelectedVi) {
      const enTile = ui.matchEnTiles.find(t => t.key === ui.matchSelectedEn);
      const viTile = ui.matchViTiles.find(t => t.key === ui.matchSelectedVi);
      if (enTile && viTile) {
        if (enTile.wordId === viTile.wordId) {
          ui.matchMatchedIds.push(enTile.wordId);
          Store.recordQuizVocab(enTile.wordId, true, 'match');
          speakUS(enTile.word, { pos: enTile.pos || '', ipa: enTile.ipaUS || enTile.ipa || '' });
          if (ui.matchMatchedIds.length >= ui.matchEnTiles.length) {
            ui.matchComplete = true;
            clearMatchTimer();
          }
        } else {
          ui.matchMistakes++;
          ui.matchWrongKeys = [enTile.key, viTile.key];
          Store.recordQuizVocab(enTile.wordId, false, 'match');
        }
      }
      ui.matchSelectedEn = null;
      ui.matchSelectedVi = null;
    }
    render();
  }

  function renderMatchStage() {
    if (ui.matchEnTiles.length < 1) {
      return renderNeedLearningEmpty();
    }

    if (ui.matchComplete) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành Match!</h2>
          <p>Ghép đúng ${ui.matchEnTiles.length} cặp trong <strong>${ui.matchSec}s</strong> (${ui.matchMistakes} nhầm).</p>
          <button class="btn btn-primary" type="button" data-action="match-restart">Chơi vòng mới</button>
        </div>
      `;
    }

    return `
      <section class="card" aria-label="Bảng ghép thẻ tiếng Anh và tiếng Việt">
        <div class="match-hud">
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <span class="badge badge-primary">Match • ${ui.matchMatchedIds.length}/${ui.matchEnTiles.length} cặp</span>
            <span class="badge badge-neutral" style="font-family:var(--font-mono);">${SVG.clock} <span id="match-timer-text">${ui.matchSec}s</span></span>
            ${ui.matchMistakes ? `<span class="badge badge-danger">Nhầm: ${ui.matchMistakes}</span>` : ''}
          </div>
          <button class="btn btn-secondary btn-sm" type="button" data-action="match-restart">${SVG.shuffle} Đổi bảng</button>
        </div>
        ${renderAudioStatusSlot()}

        <div class="match-board" style="margin-top: var(--space-3);">
          <div class="match-col" aria-label="Cột từ tiếng Anh">
            ${ui.matchEnTiles.map(tile => {
              const matched = ui.matchMatchedIds.includes(tile.wordId);
              const selected = ui.matchSelectedEn === tile.key;
              const wrong = ui.matchWrongKeys.includes(tile.key);
              return `
                <button
                  type="button"
                  class="match-tile ${matched ? 'is-matched' : ''} ${selected ? 'is-selected' : ''} ${wrong ? 'is-wrong' : ''}"
                  data-action="match-pick"
                  data-side="en"
                  data-key="${esc(tile.key)}"
                  aria-pressed="${selected}"
                  ${matched ? 'disabled' : ''}>
                  <strong>${esc(tile.text)}</strong>
                  ${matched ? '<span class="badge badge-success">✓</span>' : selected ? '<span class="badge badge-primary">Chọn</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>

          <div class="match-col" aria-label="Cột nghĩa tiếng Việt">
            ${ui.matchViTiles.map(tile => {
              const matched = ui.matchMatchedIds.includes(tile.wordId);
              const selected = ui.matchSelectedVi === tile.key;
              const wrong = ui.matchWrongKeys.includes(tile.key);
              return `
                <button
                  type="button"
                  class="match-tile ${matched ? 'is-matched' : ''} ${selected ? 'is-selected' : ''} ${wrong ? 'is-wrong' : ''}"
                  data-action="match-pick"
                  data-side="vi"
                  data-key="${esc(tile.key)}"
                  aria-pressed="${selected}"
                  ${matched ? 'disabled' : ''}>
                  <span>${esc(tile.text)}</span>
                  ${matched ? '<span class="badge badge-success">✓</span>' : selected ? '<span class="badge badge-primary">Chọn</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     STUDY MODES: LEARN, DICTATION, SPEAKING, GRAMMAR, READING, ALL-IN-ONE, DASH
     ======================================================================== */
  function pickDistinctDistractors(target, primaryPool, count = 3) {
    const picked = [];
    const seenIds = new Set([target.id]);
    const seenMeanings = new Set([String(target.meaning || '').trim().toLowerCase()]);
    const addFrom = pool => {
      for (const w of shuffleArr(pool || [])) {
        if (picked.length >= count) break;
        if (!w || !w.id || seenIds.has(w.id)) continue;
        const mKey = String(w.meaning || '').trim().toLowerCase();
        if (!mKey || seenMeanings.has(mKey)) continue;
        seenIds.add(w.id);
        seenMeanings.add(mKey);
        picked.push(w);
      }
    };
    addFrom(primaryPool);
    if (picked.length < count) {
      addFrom(window.TOEIC_VOCAB || Store.getAllWords());
    }
    return picked;
  }

  function startLearnSession(words, distractorPool = null) {
    const dPool = Array.isArray(distractorPool) && distractorPool.length ? distractorPool : words;
    const chosen = shuffleArr(words).slice(0, Math.min(10, words.length));
    ui.learnItems = chosen.map(target => {
      const distractors = pickDistinctDistractors(target, dPool, 3);
      return { target, options: shuffleArr([target, ...distractors]) };
    });
    ui.learnIndex = 0;
    ui.learnSelected = null;
    ui.learnScore = 0;
  }

  function renderLearnStage() {
    if (!ui.learnItems.length) return '';
    if (ui.learnIndex >= ui.learnItems.length) {
      const pct = Math.round((ui.learnScore / ui.learnItems.length) * 100);
      return `
        <div class="empty-state">
          <h2>Hoàn thành Learn: ${ui.learnScore}/${ui.learnItems.length} (${pct}%)</h2>
          <p>Các câu sai đã tự động được thêm vào hàng đợi Từ hay sai để ôn kỹ hơn.</p>
          <button class="btn btn-primary" type="button" data-action="learn-restart">Làm vòng mới</button>
        </div>
      `;
    }

    const item = ui.learnItems[ui.learnIndex];
    const t = item.target;
    const answered = ui.learnSelected !== null;
    const isCorrect = answered && item.options[ui.learnSelected]?.id === t.id;

    return `
      <div class="question-card" style="max-width:720px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">Learn • Câu ${ui.learnIndex + 1}/${ui.learnItems.length}</span>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <button class="filter-pill ${ui.learnAutoPlay ? 'is-active' : ''}" type="button" aria-pressed="${ui.learnAutoPlay}" data-action="learn-toggle-autoplay" title="Tự phát âm khi sang câu mới">${SVG.speaker} ${ui.learnAutoPlay ? 'Tự đọc: Bật' : 'Tự đọc'}</button>
            <select id="learn-mode-select" class="select" style="font-size:0.84rem;" aria-label="Chế độ trắc nghiệm">
              <option value="en-vi" ${ui.learnMode === 'en-vi' ? 'selected' : ''}>Anh → Nghĩa Việt</option>
              <option value="vi-en" ${ui.learnMode === 'vi-en' ? 'selected' : ''}>Việt → Từ tiếng Anh</option>
              <option value="audio" ${ui.learnMode === 'audio' ? 'selected' : ''}>Nghe âm thanh → Chọn nghĩa</option>
            </select>
          </div>
        </div>

        ${ui.learnMode === 'audio' ? `
          <div class="audio-bar">
            <button class="btn btn-primary btn-sm" type="button" data-action="speak-accent" data-accent="en-US" data-ipa-accent="en-US" data-text="${esc(t.word)}" data-pos="${esc(t.pos)}" data-ipa="${esc(t.ipaUS || t.ipa)}">${SVG.speaker} Nghe US</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="speak-accent" data-accent="en-GB" data-ipa-accent="en-GB" data-text="${esc(t.word)}" data-pos="${esc(t.pos)}" data-ipa="${esc(t.ipaUK || t.ipa)}">${SVG.speaker} Nghe UK</button>
            <span class="audio-status">Nghe từ tiếng Anh (US hoặc UK) và chọn nghĩa đúng bên dưới</span>
          </div>
        ` : `
          <div style="margin-bottom: var(--space-3);">
            <p class="question-stem" style="margin-bottom: var(--space-2);">${ui.learnMode === 'vi-en' ? `Từ tiếng Anh nào có nghĩa là: “${esc(t.meaning)}”?` : `${esc(t.word)} <span style="font-size:0.95rem; color:var(--text-muted); font-weight:500;">(${esc(t.pos)})</span>`}</p>
            ${ui.learnMode === 'en-vi' ? renderDualIpaRows(t, { compact: false }) : ''}
          </div>
        `}
        ${renderAudioStatusSlot()}

        <div class="option-list">
          ${item.options.map((opt, idx) => {
            if (ui.learnMode === 'vi-en') {
              let cls = 'option-card';
              if (answered) {
                if (opt.id === t.id) cls += ' correct';
                else if (idx === ui.learnSelected) cls += ' wrong';
              }
              return `
                <div class="${cls}">
                  <button class="option-card-main" type="button" data-action="learn-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                    <span class="option-label">${esc(opt.word)} <span style="color:var(--text-muted); font-weight:500;">(${esc(opt.pos)})</span></span>
                  </button>
                  <div class="option-card-ipa">
                    ${renderDualIpaRows(opt, { compact: true, inline: true })}
                  </div>
                </div>
              `;
            }
            let cls = 'option-btn';
            if (answered) {
              if (opt.id === t.id) cls += ' correct';
              else if (idx === ui.learnSelected) cls += ' wrong';
            }
            return `
              <button class="${cls}" type="button" data-action="learn-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(opt.meaning)}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${answered ? `
          <div class="explanation-box ${isCorrect ? 'is-correct' : 'is-wrong'}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-2); flex-wrap:wrap;">
              <div><strong>${isCorrect ? '✓ Chính xác! +12 XP' : '✗ Chưa đúng.'}</strong> — <strong>${esc(t.word)}</strong> (${esc(t.meaning)})</div>
              <button class="btn btn-primary btn-sm" type="button" data-action="learn-next">Tiếp theo →</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderDictationStage() {
    if (!ui.dictItems.length) return '';
    if (ui.dictIndex >= ui.dictItems.length) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành Dictation: ${ui.dictScore}/${ui.dictItems.length} đúng tuyệt đối</h2>
          <p>Nghe chép chính tả giúp bạn bắt âm nhanh và nhớ mặt chữ chính xác.</p>
          <button class="btn btn-primary" type="button" data-action="set-mode" data-mode="dictation">Luyện vòng mới</button>
        </div>
      `;
    }

    const t = ui.dictItems[ui.dictIndex];
    const r = ui.dictResult;
    const scopeLabel = ui.batchPoolScope === 'today' ? `Lô hôm nay (${ui.dictItems.length} từ)` : `Cả chủ đề (${ui.dictItems.length} từ)`;
    return `
      <div class="question-card" style="max-width:720px; margin:0 auto;">
        <div class="question-meta">
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <span class="badge badge-primary">Dictation • Từ ${ui.dictIndex + 1}/${ui.dictItems.length}</span>
            <span class="badge badge-neutral">${esc(scopeLabel)}</span>
          </div>
          <span class="badge badge-neutral">Đúng: ${ui.dictScore}</span>
        </div>

        <div class="audio-bar">
          <button class="btn btn-primary btn-sm" type="button" data-action="speak-accent" data-accent="en-US" data-ipa-accent="en-US" data-text="${esc(t.word)}" data-pos="${esc(t.pos)}" data-ipa="${esc(t.ipaUS || t.ipa)}">${SVG.speaker} Nghe US</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="speak-accent" data-accent="en-GB" data-ipa-accent="en-GB" data-text="${esc(t.word)}" data-pos="${esc(t.pos)}" data-ipa="${esc(t.ipaUK || t.ipa)}">${SVG.speaker} Nghe UK</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="speak-slow" data-text="${esc(t.word)}" data-pos="${esc(t.pos)}" data-ipa="${esc(t.ipa)}">Chậm (0.75x)</button>
        </div>
        ${r ? renderAudioStatusSlot() : ''}

        <form id="dictation-form" class="toolbar" style="margin-bottom:0;">
          <input id="dictation-input" class="input" type="text" autocomplete="off" spellcheck="false" placeholder="Gõ chính xác từ tiếng Anh bạn nghe được..." value="${esc(ui.dictInput)}" ${r ? 'disabled' : ''} />
          ${!r ? `
            <button class="btn btn-secondary btn-sm" type="button" data-action="dict-hint" title="Hiện thêm 1 chữ cái gợi ý">Gợi ý chữ cái</button>
            <button class="btn btn-primary" type="submit">Kiểm tra</button>
          ` : `<button class="btn btn-primary" type="button" data-action="dict-next">Từ tiếp theo →</button>`}
        </form>

        ${r ? `
          <div class="explanation-box ${r.exact ? 'is-correct' : 'is-wrong'}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong>${r.exact ? '✓ Chính xác 100%!' : `✗ Khớp ${r.pct}% — Chưa chính xác hoàn toàn`}</strong>
              <span class="badge ${r.exact ? 'badge-success' : 'badge-danger'}">${r.pct}%</span>
            </div>
            <div>Đáp án chuẩn: <strong>${esc(t.word)}</strong></div>
            ${renderDualIpaRows(t, { compact: true })}
            ${!r.exact ? `<div style="margin-top:4px;">Bạn đã nhập: <span class="wavy-miss">${esc(ui.dictInput || '(trống)')}</span></div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderIpaBreakdownCards(resolvedWords, reportWords) {
    if (!resolvedWords || !resolvedWords.length) return '';
    let gradableIdx = 0;
    return `
      <div class="ipa-word-grid" aria-label="Phân tích từng âm vị IPA">
        ${resolvedWords.map(tw => {
          if (tw.nonGraded) {
            return `
              <div class="ipa-word-chip is-context">
                <div class="ipa-word-chip-head">
                  <span>${esc(tw.word)}</span>
                  <span class="badge badge-neutral">Ngữ cảnh</span>
                </div>
                <div style="font-size:0.74rem; color:var(--text-muted);">${esc(tw.source || 'Ngữ cảnh (không chấm)')}</div>
              </div>
            `;
          }

          const rWord = reportWords ? reportWords[gradableIdx++] : null;
          const phList = rWord?.phonemes || tw.phonemes || [];
          const insertions = Array.isArray(rWord?.insertions) ? rWord.insertions : [];
          const cleanHeading = String(tw.word || '').replace(/^[^A-Za-z0-9']+|[.,!?;:()"']+$/g, '') || tw.word;
          const scoreBadge = rWord
            ? `<span class="badge ${rWord.score >= 85 ? 'badge-success' : rWord.score >= 60 ? 'badge-warm' : 'badge-danger'}">${rWord.score}%</span>`
            : `<button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="speak-word" data-text="${esc(cleanHeading)}" data-pos="${esc(tw.pos || '')}" data-ipa="${esc(tw.ipa || '')}" aria-label="Nghe từ ${esc(cleanHeading)}">${SVG.speaker}</button>`;

          return `
            <div class="ipa-word-chip">
              <div class="ipa-word-chip-head">
                <span>${esc(cleanHeading)}</span>
                ${scoreBadge}
              </div>
              <div class="ipa-phoneme-row">
                <span style="color:var(--text-muted);">/</span>
                ${phList.map((ph, idx) => {
                  const isLast = idx === phList.length - 1;
                  let pillHtml = '';
                  if (ph.isStress) {
                    pillHtml = `<span class="ph-pill stress" title="Trọng âm">${esc(ph.symbol)}</span>`;
                  } else {
                    const stCls = ph.status === 'ok' ? 'ok' : ph.status === 'warn' ? 'warn' : ph.status === 'miss' ? 'miss' : '';
                    const titleText = ph.actual ? `Nghe được: ${ph.actual} — Nhấn để xem cách đọc âm /${ph.symbol}/` : `Nhấn để xem hướng dẫn khẩu hình âm /${ph.symbol}/`;
                    pillHtml = `<button type="button" class="ph-pill ${stCls}" data-action="inspect-phoneme" data-sym="${esc(ph.symbol)}" title="${esc(titleText)}">${esc(ph.symbol)}</button>`;
                  }
                  return isLast ? `<span class="ph-slash-end">${pillHtml}<span style="color:var(--text-muted);">/</span></span>` : pillHtml;
                }).join('')}
                ${phList.length === 0 ? '<span style="color:var(--text-muted);">/</span>' : ''}
              </div>
              ${insertions.length ? `
                <div class="ipa-insertions-row">
                  ${insertions.map(ins => `<span class="badge badge-danger">Thừa âm /${esc(ins.symbol)}/</span>`).join('')}
                </div>
              ` : ''}
              <div style="font-size:0.72rem; color:var(--text-muted);">
                ${rWord && rWord.spokenWord && rWord.spokenWord !== tw.word.toLowerCase()
                  ? `Nghe thành: <strong>${esc(rWord.spokenWord)}</strong>`
                  : esc(tw.source || '')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${ui.spkTipPhoneme ? `
        <div id="spk-tip-panel" class="coach-item spk-tip-panel" style="margin-bottom:var(--space-3);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>Hướng dẫn khẩu hình âm /${esc(ui.spkTipPhoneme)}/</strong>
            <button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="close-phoneme-tip">Đóng</button>
          </div>
          <p style="margin:6px 0 0; color:var(--text-secondary);">${esc(AI.IPA_COACH[ui.spkTipPhoneme] || 'Hãy nghe bản mẫu tốc độ 0.75x và lặp lại từng âm tiết chậm rãi.')}</p>
        </div>
      ` : ''}
    `;
  }

  function renderDetailedSpeakingReport(res, targetText, targetMeta = {}) {
    if (!res) return '';
    const b = res.breakdown || { phonemeScore: 0, endingScore: 0, stressScore: 0, fluencyScore: 0 };
    const es = res.errorSummary || {};
    const engineLabel = res.engineBadge || (
      res.engine === 'gemini-audio' ? 'Gemini Audio AI (Nghe trực tiếp file ghi âm)'
      : res.engine === 'onnx-phoneme' ? 'ONNX Phoneme AI'
      : 'Bộ phân tích âm vị IPA cục bộ'
    );
    const hasErrorSummary = Boolean(
      es.substitutions || es.deletions || es.insertions ||
      (es.missingWords && es.missingWords.length) ||
      (es.droppedEndings && es.droppedEndings.length)
    );
    const cardsSource = Array.isArray(targetMeta.resolvedWords) && targetMeta.resolvedWords.length
      ? targetMeta.resolvedWords
      : res.words;

    const isUngraded = res.ungraded === true;
    return `
      <div class="diff-box" style="margin-top:var(--space-4);">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:var(--space-2);">
          <div>
            <strong style="font-size:1.05rem;">${isUngraded ? 'Chưa chấm điểm phát âm IPA' : `Điểm phát âm IPA: ${res.overallScore}/100`}</strong>
            <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:2px;">${esc(res.summary)}</div>
          </div>
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            ${isUngraded
              ? '<span class="badge badge-warm">Chưa chấm</span>'
              : `<span class="badge ${res.overallScore >= 85 ? 'badge-success' : res.overallScore >= 65 ? 'badge-warm' : 'badge-danger'}">${res.overallScore}/100</span>`}
            <span class="badge badge-primary">${esc(engineLabel)}</span>
          </div>
        </div>

        <div class="rubric-grid">
          <div class="rubric-item">
            <div class="rubric-head"><span>Âm vị IPA</span><strong>${b.phonemeScore}/40</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.phonemeScore >= 32 ? 'success' : ''}" style="width:${Math.round((b.phonemeScore / 40) * 100)}%"></div></div>
          </div>
          <div class="rubric-item">
            <div class="rubric-head"><span>Âm cuối &amp; Phụ âm</span><strong>${b.endingScore}/25</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.endingScore >= 20 ? 'success' : ''}" style="width:${Math.round((b.endingScore / 25) * 100)}%"></div></div>
          </div>
          <div class="rubric-item">
            <div class="rubric-head"><span>Trọng âm &amp; Nhịp</span><strong>${b.stressScore}/20</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.stressScore >= 16 ? 'success' : ''}" style="width:${Math.round((b.stressScore / 20) * 100)}%"></div></div>
          </div>
          <div class="rubric-item">
            <div class="rubric-head"><span>Độ rõ &amp; Khớp từ</span><strong>${b.fluencyScore}/15</strong></div>
            <div class="progress-track"><div class="progress-fill ${b.fluencyScore >= 12 ? 'success' : ''}" style="width:${Math.round((b.fluencyScore / 15) * 100)}%"></div></div>
          </div>
        </div>

        <div class="audio-compare-row">
          <div style="flex:1 1 200px; font-size:0.86rem;">
            <div>Hệ thống nhận diện: <strong>“${esc(res.spokenText || '')}”</strong> ${res.confidencePct ? `<span class="mini-label">(độ rõ ${res.confidencePct}%)</span>` : ''}</div>
            ${res.detectedPhonemes ? `<div style="margin-top:4px; font-size:0.8rem; font-family:var(--font-mono); color:var(--accent-primary);">Chuỗi âm vị nhận diện: /${esc(res.detectedPhonemes)}/</div>` : ''}
            <div style="margin-top:4px; font-size:0.78rem; color:var(--text-muted);">Màu IPA: <span class="word-ok">Xanh = chuẩn</span> • <span class="wavy-warn">Vàng = gần đúng/chưa rõ</span> • <span class="wavy-miss">Đỏ = sai hoặc nuốt âm</span> (bấm từng âm để xem cách sửa)</div>
          </div>
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" type="button" data-action="speak-word" data-text="${esc(targetText)}" data-pos="${esc(targetMeta.pos || '')}" data-ipa="${esc(targetMeta.ipa || '')}">${SVG.speaker} Nghe mẫu</button>
            ${res.audioUrl ? `<audio controls src="${res.audioUrl}" aria-label="Nghe lại giọng nói của bạn"></audio>` : ''}
          </div>
        </div>

        ${hasErrorSummary ? `
          <div class="error-summary-strip" aria-label="Tóm tắt lỗi âm vị">
            ${es.substitutions ? `<span class="badge badge-warm">Thay thế âm: ${es.substitutions}</span>` : ''}
            ${es.deletions ? `<span class="badge badge-danger">Nuốt/thiếu âm: ${es.deletions}</span>` : ''}
            ${es.insertions ? `<span class="badge badge-danger">Thừa âm: ${es.insertions}</span>` : ''}
            ${es.missingWords?.length ? `<span class="badge badge-danger">Thiếu từ: ${esc(es.missingWords.join(', '))}</span>` : ''}
            ${es.droppedEndings?.length ? `<span class="badge badge-danger">Nuốt âm cuối: ${esc(es.droppedEndings.join(', '))}</span>` : ''}
          </div>
        ` : ''}

        ${renderIpaBreakdownCards(cardsSource, res.words)}

        <div style="margin-top:var(--space-4);">
          <h3>Nhận xét sửa lỗi chi tiết từng âm IPA</h3>
          <div class="coach-list">
            ${(res.coaching || []).map(c => `
              <div class="coach-item">
                <div style="display:flex; gap:var(--space-2); align-items:center; margin-bottom:4px; flex-wrap:wrap;">
                  <span class="badge badge-warm">${esc(c.tag)}</span>
                  <strong style="font-size:0.85rem;">${esc(c.words)}</strong>
                </div>
                <div style="color:var(--text-secondary);">${esc(c.tip)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderSpeakingStage() {
    if (!ui.spkItems.length) return '';
    if (ui.spkIndex >= ui.spkItems.length) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành phiên Speaking IPA!</h2>
          <p>Bạn đã luyện phát âm chuẩn IPA cho ${ui.spkItems.length} từ TOEIC trong chủ đề này.</p>
          <button class="btn btn-primary" type="button" data-action="set-mode" data-mode="speaking">Luyện nói vòng mới</button>
        </div>
      `;
    }

    const t = ui.spkItems[ui.spkIndex];
    const isWordStage = ui.spkStage === 'word';
    const targetText = isWordStage ? t.word : t.example;
    const res = ui.spkResult;
    const micSupported = AI.isMicSupported() || typeof MediaRecorder !== 'undefined';
    const previewWords = ui.spkResolved || [{
      word: t.word, pos: t.pos, ipa: t.ipa, source: 'TOEIC VOCAB', phonemes: AI.tokenizeIPA(t.ipa)
    }];
    const sentenceJoinedIpaUs = !isWordStage && Array.isArray(ui.spkResolved) && ui.spkResolved.length
      ? `/${ui.spkResolved.map(w => String(w.ipa || '').replace(/^\/+|\/+$/g, '').trim()).filter(Boolean).join(' ')}/`
      : '';
    const spkDualTarget = isWordStage
      ? t
      : { word: targetText, ipaUS: sentenceJoinedIpaUs || '' };

    const spkScopeLabel = ui.batchPoolScope === 'today' ? `Lô hôm nay (${ui.spkItems.length} từ)` : `Cả chủ đề (${ui.spkItems.length} từ)`;
    let sentenceViHtml = '';
    if (!isWordStage && t.example) {
      const normEx = String(t.example).trim().toLowerCase();
      const exEntry = ui.fcExamplesMap[t.id];
      const cachedEx = (!exEntry && Dictionary?.getCachedWordExamples) ? Dictionary.getCachedWordExamples(t.word) : null;
      const exList = exEntry?.items || cachedEx || [];
      const exactMatch = exList.find(x => x && x.en && String(x.en).trim().toLowerCase() === normEx && x.vi);
      const exKey = `${t.id}::ex`;
      const dedicatedEx = ui.fcExamplesMap[exKey];
      const resolvedVi = exactMatch?.vi || dedicatedEx?.vi || '';

      sentenceViHtml = `<div id="spk-sentence-vi" data-word-id="${esc(t.id)}" class="fc-example-vi" style="margin-top:4px;">${resolvedVi ? esc(resolvedVi) : ''}</div>`;
      const isOffNow = typeof navigator !== 'undefined' && navigator.onLine === false;
      if (!resolvedVi && !isOffNow && !dedicatedEx && Dictionary && typeof Dictionary.translateSentenceEnToVi === 'function') {
        ui.fcExamplesMap[exKey] = { loading: true, attempted: false, vi: '' };
        Dictionary.translateSentenceEnToVi(t.example).then(viText => {
          const isOffDone = typeof navigator !== 'undefined' && navigator.onLine === false;
          if (!viText && isOffDone) {
            delete ui.fcExamplesMap[exKey];
            return;
          }
          ui.fcExamplesMap[exKey] = { loading: false, attempted: true, vi: viText || '' };
          if (viText && ui.view === 'set' && ui.setMode === 'speaking' && ui.spkStage === 'sentence' && ui.spkItems[ui.spkIndex]?.id === t.id) {
            const slot = document.getElementById('spk-sentence-vi');
            if (slot && slot.dataset.wordId === t.id) {
              slot.textContent = viText;
            }
          }
        }).catch(() => {
          const isOffErr = typeof navigator !== 'undefined' && navigator.onLine === false;
          if (isOffErr) delete ui.fcExamplesMap[exKey];
          else ui.fcExamplesMap[exKey] = { loading: false, attempted: true, vi: '' };
        });
      }
    }
    return `
      <div class="question-card" style="max-width:820px; margin:0 auto;">
        <div class="question-meta">
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <span class="badge badge-primary">Speaking IPA • ${ui.spkIndex + 1}/${ui.spkItems.length}</span>
            <span class="badge badge-neutral">${esc(spkScopeLabel)}</span>
          </div>
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <div class="tabs" role="tablist" aria-label="Giai đoạn luyện nói" style="margin-bottom:0;">
              <button class="tab-btn" type="button" role="tab" aria-selected="${isWordStage}" data-action="spk-stage" data-stage="word">Đọc từ</button>
              <button class="tab-btn" type="button" role="tab" aria-selected="${!isWordStage}" data-action="spk-stage" data-stage="sentence">Đọc câu TOEIC</button>
            </div>
            <button class="btn btn-secondary btn-sm" type="button" data-action="go-view" data-target="speaking-studio">Tự nhập câu bất kỳ →</button>
          </div>
        </div>

        ${renderAiEngineSlot()}

        ${!micSupported ? `
          <div class="diff-box" style="margin-top:0; margin-bottom:var(--space-4); border-color:var(--accent-warm);">
            Trình duyệt hiện tại không hỗ trợ thu âm giọng nói (hãy mở bằng <strong>Chrome</strong> hoặc <strong>Edge</strong>). Bạn vẫn có thể nghe giọng bản ngữ từ điển và bấm vào từng âm vị IPA để học khẩu hình.
          </div>
        ` : ''}

        <div style="text-align:center; padding: var(--space-4) 0;">
          <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:var(--space-2);">Nghe giọng chuẩn từ điển (US / UK) rồi bật Mic đọc theo:</div>
          <h2 style="font-size:${isWordStage ? '2rem' : '1.3rem'}; margin:0; overflow-wrap:anywhere;">${esc(targetText)}</h2>
          ${renderDualIpaRows(spkDualTarget, { centered: true, compact: !isWordStage })}
          <div class="vocab-meaning" style="margin-top:6px;">${isWordStage ? esc(t.meaning) : `<strong>${esc(t.word)}:</strong> ${esc(t.meaning)}`}</div>
          ${sentenceViHtml}

          <div class="fc-mic-row" style="margin-top:var(--space-4); flex-wrap:wrap;">
            <button class="mic-btn" type="button" data-action="speak-slow" data-text="${esc(targetText)}" ${isWordStage ? `data-pos="${esc(t.pos)}" data-ipa="${esc(t.ipa)}"` : ''}>Nghe chậm (0.75x)</button>
            ${ui.spkRecording ? `
              <button class="mic-btn recording" type="button" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm ngay</button>
            ` : `
              <button class="mic-btn" type="button" data-action="spk-record" ${!micSupported || ui.spkGrading ? 'disabled' : ''}>
                ${SVG.mic} ${ui.spkGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Bật Mic & Chấm IPA'}
              </button>
            `}
          </div>
          ${renderAudioStatusSlot()}
          ${ui.spkRecording ? renderLiveMicMeter('Đang thu âm... hãy đọc rõ vào micro rồi bấm "Dừng & Chấm ngay"') : ''}
          ${ui.spkGrading ? renderLiveGradingBox() : ''}
        </div>

        ${!res ? renderIpaBreakdownCards(previewWords, null) : renderDetailedSpeakingReport(res, targetText, {
          pos: isWordStage ? t.pos : '',
          ipa: isWordStage ? t.ipa : '',
          resolvedWords: ui.spkResolved
        })}

        <div style="display:flex; justify-content:flex-end; margin-top:var(--space-4);">
          <button class="btn btn-primary" type="button" data-action="spk-next">${isWordStage ? 'Từ tiếp theo →' : 'Câu tiếp theo →'}</button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     DEDICATED SPEAKING IPA STUDIO
     ======================================================================== */
  let customSpkReqId = 0;
  async function loadCustomSpeakingIPA(text) {
    clearTimeout(ui._customSpkDebounce);
    const clean = String(text || '').trim();
    if (!clean) {
      showToast('Hãy nhập từ hoặc câu tiếng Anh trước.');
      return;
    }
    const reqId = ++customSpkReqId;
    ui.customSpkText = clean;
    ui.customSpkLoadingIpa = true;
    ui.customSpkResult = null;
    render();
    try {
      const resolved = await AI.resolvePhraseIPA(clean);
      if (reqId === customSpkReqId) {
        ui.customSpkResolved = resolved;
      }
    } catch (err) {
      if (reqId === customSpkReqId) {
        showToast(err?.message || 'Không thể phân tích IPA.');
      }
    } finally {
      if (reqId === customSpkReqId) {
        ui.customSpkLoadingIpa = false;
        if (ui.view === 'speaking-studio') render();
      }
    }
  }

  function renderSpeakingStudio() {
    const settings = Store.getState().settings;
    const hasGemini = Boolean(settings.geminiApiKey?.trim());
    const micSupported = AI.isMicSupported() || typeof MediaRecorder !== 'undefined';
    const presets = [
      { label: 'Résumé (CV)', text: 'résumé' },
      { label: 'Receipt (âm p câm)', text: 'receipt' },
      { label: 'Mortgage (âm t câm)', text: 'mortgage' },
      { label: 'Thoroughly (âm /θ/)', text: 'thoroughly' },
      { label: 'Câu TOEIC mẫu', text: 'The compliance officer reviewed the receipt thoroughly.' },
      { label: 'Câu giao tiếp văn phòng', text: 'Could we reschedule the conference for Thursday afternoon?' }
    ];

    const studioJoinedIpaUs = Array.isArray(ui.customSpkResolved) && ui.customSpkResolved.length
      ? `/${ui.customSpkResolved.map(w => String(w.ipa || '').replace(/^\/+|\/+$/g, '').trim()).filter(Boolean).join(' ')}/`
      : '';
    const studioDualHtml = ui.customSpkText
      ? renderDualIpaRows({ word: ui.customSpkText, ipaUS: studioJoinedIpaUs }, { compact: true })
      : '';

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Luyện nói &amp; Soi IPA</h1>
          <p class="page-subtitle">Tra IPA US/UK &amp; chấm phát âm cho mọi từ hoặc câu.</p>
        </div>
        <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
          <select id="accent-select" class="select" aria-label="Chọn giọng Anh-Mỹ hoặc Anh-Anh">
            <option value="en-US" ${settings.ttsAccent === 'en-US' ? 'selected' : ''}>Giọng Anh - Mỹ (US)</option>
            <option value="en-GB" ${settings.ttsAccent === 'en-GB' ? 'selected' : ''}>Giọng Anh - Anh (UK)</option>
          </select>
          <span class="badge ${hasGemini ? 'badge-success' : 'badge-primary'}">${hasGemini ? 'Gemini Audio AI đang bật' : 'Chấm IPA miễn phí'}</span>
        </div>
      </header>

      <section class="card">
        ${renderAiEngineSlot()}
        <h2>Tập đọc tự do</h2>
        <div class="pill-row">
          ${presets.map(p => `<button class="filter-pill" type="button" data-action="custom-spk-preset" data-text="${esc(p.text)}">${esc(p.label)}</button>`).join('')}
        </div>

        <form id="custom-spk-form" style="display:grid; gap:var(--space-3);">
          <textarea id="custom-spk-input" class="textarea" style="min-height:84px;" aria-label="Nhập câu hoặc từ tiếng Anh để luyện nói" placeholder="Nhập bất kỳ từ, cụm từ hoặc câu tiếng Anh nào (VD: The itinerary was revised beforehand.)">${esc(ui.customSpkText)}</textarea>
          <div class="toolbar" style="margin-bottom:0; justify-content:space-between;">
            <div style="display:flex; gap:var(--space-2); flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" type="submit" ${ui.customSpkLoadingIpa ? 'disabled' : ''}>${ui.customSpkLoadingIpa ? 'Đang tra IPA chuẩn...' : 'Tra & Phân tích IPA'}</button>
              <button class="btn btn-secondary btn-sm" type="button" data-action="speak-custom" data-rate="0.72">Chậm (0.75x)</button>
            </div>
            ${ui.customSpkRecording ? `
              <button class="btn btn-danger" type="button" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm ngay</button>
            ` : `
              <button class="btn btn-primary" type="button" data-action="custom-spk-record" ${!micSupported || ui.customSpkGrading ? 'disabled' : ''}>
                ${SVG.mic} ${ui.customSpkGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Bật Mic & Chấm từng âm IPA'}
              </button>
            `}
          </div>
        </form>

        <div id="studio-dual-ipa" style="margin-top: var(--space-3);">${studioDualHtml}</div>

        ${renderAudioStatusSlot()}

        ${ui.customSpkRecording ? renderLiveMicMeter('Đang thu âm... bạn có thể nói cả câu rồi bấm “Dừng & Chấm ngay”') : ''}
        ${ui.customSpkGrading ? renderLiveGradingBox() : ''}

        ${!AI.isSecureForPersistentMic() ? `
          <div class="coach-item" style="margin-top:var(--space-3); border-left-color:var(--accent-warm);">
            <strong>Mẹo nhớ quyền Micro vĩnh viễn:</strong> Bạn đang mở web qua <code>file://</code> nên Chrome/Edge sẽ hỏi lại quyền Mic mỗi lần bấm. Hãy bấm đúp file <strong>Start-TOEIC-Web.bat</strong> (chạy <code>http://localhost:8765</code>) hoặc đưa web lên GitHub Pages (HTTPS) — chỉ cần bấm <em>Cho phép</em> 1 lần duy nhất!
          </div>
        ` : ''}

        ${!micSupported ? `
          <div class="diff-box" style="border-color:var(--accent-warm);">
            Trình duyệt hiện tại không hỗ trợ thu âm giọng nói. Hãy mở trang web trên <strong>Chrome</strong> hoặc <strong>Edge</strong> để chấm phát âm tự động.
          </div>
        ` : ''}

        ${ui.customSpkResolved && !ui.customSpkResult ? `
          <div id="studio-ipa-breakdown" style="margin-top:var(--space-4);">
            <div style="font-size:0.84rem; color:var(--text-muted);">Bấm vào bất kỳ âm vị IPA nào bên dưới để xem hướng dẫn đặt lưỡi &amp; khẩu hình chuẩn:</div>
            ${renderIpaBreakdownCards(ui.customSpkResolved, null)}
          </div>
        ` : '<div id="studio-ipa-breakdown"></div>'}

        <div id="studio-spk-report">${ui.customSpkResult ? renderDetailedSpeakingReport(ui.customSpkResult, ui.customSpkText, { resolvedWords: ui.customSpkResolved }) : ''}</div>
      </section>

      ${renderSpeakingHistorySection()}

      <section class="card" style="margin-top:var(--space-5);">
        <h2>Hoặc chọn nhanh chủ đề để luyện Speaking IPA</h2>
        <div class="sets-grid">
          ${(window.TOEIC_SETS || []).slice(0, 12).map(s => `
            <button class="set-card" type="button" data-action="open-set-speaking" data-set="${s.id}">
              <div class="set-card-top"><span class="set-num">BÀI ${String(s.index).padStart(2, '0')}</span><span class="badge badge-neutral">${s.count} từ</span></div>
              <div><h3 class="set-title">${esc(s.title)}</h3><div class="set-title-en">${esc(s.titleEn)}</div></div>
            </button>
          `).join('')}
        </div>
        <div style="margin-top:var(--space-4); text-align:center;">
          <button class="btn btn-secondary btn-sm" type="button" data-action="go-view" data-target="home">Xem đầy đủ cả 44 chủ đề →</button>
        </div>
      </section>
    `;
  }

  function renderSpeakingHistorySection() {
    const weak = Store.getWeakPhonemes(6);
    const history = (Store.getState().speakingHistory || []).slice(0, 6);
    if (!weak.length && !history.length) return '';
    return `
      <div class="grid-2" style="margin-top:var(--space-4);">
        <section class="card">
          <h2>Âm vị IPA bạn hay đọc lệch nhất</h2>
          ${weak.length ? `
            <p class="page-subtitle" style="margin-bottom:var(--space-3);">Bấm vào từng âm để xem lại hướng dẫn đặt lưỡi chuẩn:</p>
            <div class="pill-row" style="margin-bottom:0;">
              ${weak.map(w => `
                <button class="filter-pill" type="button" data-action="inspect-phoneme" data-sym="${esc(w.symbol)}">
                  ${w.isEnding ? `Âm cuối /${esc(w.symbol)}/` : `/${esc(w.symbol)}/`} <span class="badge badge-danger" style="margin-left:4px;">${w.count}</span>
                </button>
              `).join('')}
            </div>
          ` : '<p class="mini-label">Chưa ghi nhận lỗi âm vị lặp lại nào.</p>'}
        </section>

        <section class="card" style="min-width:0;">
          <h2>Lịch sử chấm phát âm gần đây</h2>
          ${history.length ? `
            <div class="spk-history-list">
              ${history.map(h => `
                <div class="spk-hist-row">
                  <span class="spk-hist-text">${esc(h.text)}</span>
                  <span class="badge ${h.score >= 85 ? 'badge-success' : h.score >= 65 ? 'badge-warm' : 'badge-danger'}" style="flex-shrink:0;">${h.score}/100</span>
                </div>
              `).join('')}
            </div>
          ` : '<p class="mini-label">Bắt đầu đọc 1 câu để xem lịch sử tiến bộ của bạn.</p>'}
        </section>
      </div>
    `;
  }

  function renderGrammarStage() {
    if (!ui.grmItems.length) return '';
    if (ui.grmIndex >= ui.grmItems.length) {
      return `
        <div class="empty-state">
          <h2>Hoàn thành phiên Grammar &amp; Đặt câu!</h2>
          <p>Tự đặt câu với từ vựng TOEIC giúp chuyển từ vựng thụ động sang dùng được ngay khi viết &amp; nói.</p>
          <button class="btn btn-primary" type="button" data-action="set-mode" data-mode="grammar">Luyện vòng mới</button>
        </div>
      `;
    }

    const t = ui.grmItems[ui.grmIndex];
    const res = ui.grmResult;
    const hasKey = Boolean(Store.getState().settings.geminiApiKey?.trim());
    const micSupported = isMicAvailable();
    const grmAnyBusy = ui.grmMicRecording || ui.grmMicGrading || ui.grmCorrectedRecording || ui.grmCorrectedGrading;

    const grmScopeLabel = ui.batchPoolScope === 'today' ? `Lô hôm nay (${ui.grmItems.length} từ)` : `Cả chủ đề (${ui.grmItems.length} từ)`;
    return `
      <div class="question-card" style="max-width:740px; margin:0 auto;">
        <div class="question-meta">
          <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
            <span class="badge badge-primary">Grammar • Câu ${ui.grmIndex + 1}/${ui.grmItems.length}</span>
            <span class="badge badge-neutral">${esc(grmScopeLabel)}</span>
          </div>
          <span class="badge ${hasKey ? 'badge-success' : 'badge-primary'}">${hasKey ? 'Gemini AI' : 'LanguageTool'}</span>
        </div>

        ${(ui.grmMicRecording || ui.grmMicGrading || ui.grmCorrectedRecording || ui.grmCorrectedGrading) ? renderAiEngineSlot() : ''}

        <p class="question-stem">Hãy viết (hoặc đọc qua mic) 1 câu tiếng Anh có dùng từ <strong style="color:var(--accent-primary);">${esc(t.word)}</strong> (${esc(t.pos)}):</p>
        <p class="page-subtitle" style="margin-bottom:var(--space-2);">Nghĩa: <strong>${esc(t.meaning)}</strong></p>
        <div style="margin-bottom:var(--space-4);">${renderDualIpaRows(t, { compact: true })}</div>

        <textarea id="grammar-textarea" class="textarea" aria-label="Viết câu tiếng Anh sử dụng từ mục tiêu" placeholder="Ví dụ: ${esc(t.example)}">${esc(ui.grmInput)}</textarea>

        <div class="toolbar" style="margin-top:var(--space-3); margin-bottom:0; justify-content:space-between;">
          ${ui.grmMicRecording ? `
            <button class="btn btn-danger btn-sm" type="button" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm ngay</button>
          ` : `
            <button class="btn btn-secondary btn-sm" type="button" data-action="grm-mic" ${!micSupported || grmAnyBusy ? 'disabled' : ''}>
              ${SVG.mic} ${ui.grmMicGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Đọc câu qua Mic'}
            </button>
          `}
          <div style="display:flex; gap:var(--space-2); flex-wrap:wrap;">
            <button class="btn btn-primary" type="button" data-action="grm-check" ${ui.grmBusy ? 'disabled' : ''}>${ui.grmBusy ? 'Đang chấm...' : 'Chấm câu của tôi'}</button>
            ${res ? `<button class="btn btn-secondary" type="button" data-action="grm-next">Từ tiếp theo →</button>` : ''}
          </div>
        </div>

        ${ui.grmMicRecording ? renderLiveMicMeter('Đang nghe câu tiếng Anh của bạn... bấm "Dừng & Chấm ngay" khi đọc xong') : ''}
        ${ui.grmMicGrading ? renderLiveGradingBox() : ''}
        ${!ui.grmMicRecording && !ui.grmMicGrading && ui.grmPronResult ? renderCompactPronunciationCard(ui.grmPronResult, ui.grmPronTarget || ui.grmInput, {
          cardId: 'grm-spoken',
          label: 'Phát âm câu bạn vừa đọc',
          retryAction: 'grm-mic',
          closeSurface: 'grm-spoken'
        }) : ''}

        ${res ? `
          <div class="diff-box">
            <div style="display:flex; flex-wrap:wrap; gap:var(--space-2); align-items:center; margin-bottom:var(--space-2);">
              <span class="badge ${res.isCorrect ? 'badge-success' : 'badge-danger'}">${res.isCorrect ? '✓ Đúng ngữ pháp' : `✗ ${res.errors?.length ? `${res.errors.length} lỗi ngữ pháp` : 'Chưa đạt'}`}</span>
              <span class="badge ${res.score >= 80 && res.isCorrect ? 'badge-success' : 'badge-warm'}">Điểm: ${res.score}%</span>
              <span class="badge ${res.termUsed ? 'badge-success' : 'badge-danger'}">${res.termUsed ? '✓ Có từ mục tiêu' : '✗ Thiếu từ mục tiêu'}</span>
              <span class="badge badge-primary">CEFR ${esc(res.cefr)}</span>
              <span class="badge badge-neutral">${res.source === 'gemini' ? 'Gemini AI' : res.source === 'languagetool' ? 'LanguageTool' : 'Kiểm tra cục bộ'}</span>
            </div>
            ${Array.isArray(res.errors) && res.errors.length ? `
              <ul class="grm-error-list">
                ${res.errors.map(err => `
                  <li>
                    <span class="wavy-miss">${esc(err.wrong)}</span> → <strong class="word-ok">${esc(err.fix)}</strong>
                    <span class="grm-err-reason">(${esc(err.reason)})</span>
                  </li>
                `).join('')}
              </ul>
            ` : ''}
            ${res.corrected ? `
              <div class="grm-corrected-row" style="margin-bottom:var(--space-2);">
                <div class="grm-corrected-text">
                  <strong>${res.isCorrect ? 'Câu của bạn (chuẩn):' : 'Câu đã sửa đúng ngữ pháp:'}</strong> ${esc(res.corrected)}
                  <button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="speak-accent" data-accent="en-US" data-text="${esc(res.corrected)}" aria-label="Nghe câu chuẩn">${SVG.speaker}</button>
                </div>
                <div class="grm-corrected-actions">
                  ${ui.grmCorrectedRecording ? `
                    <button class="btn btn-danger btn-sm" type="button" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm</button>
                  ` : `
                    <button class="btn btn-secondary btn-sm" type="button" data-action="grm-corrected-mic" ${!micSupported || grmAnyBusy ? 'disabled' : ''}>
                      ${SVG.mic} ${ui.grmCorrectedGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Đọc câu chuẩn'}
                    </button>
                  `}
                </div>
              </div>
            ` : ''}
            ${res.exampleRef && res.exampleRef !== res.corrected && (!res.termUsed || res.score <= 45) ? `
              <div style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:var(--space-2);">
                <strong>Ví dụ tham khảo:</strong> “${esc(res.exampleRef)}”
              </div>
            ` : ''}
            ${ui.grmCorrectedRecording ? renderLiveMicMeter('Đang thu âm câu chuẩn... bấm "Dừng & Chấm"') : ''}
            ${ui.grmCorrectedGrading ? renderLiveGradingBox() : ''}
            ${!ui.grmCorrectedRecording && !ui.grmCorrectedGrading && ui.grmCorrectedPronResult ? renderCompactPronunciationCard(ui.grmCorrectedPronResult, res.corrected, {
              cardId: 'grm-corrected',
              label: 'Chấm đọc câu chuẩn',
              retryAction: 'grm-corrected-mic',
              closeSurface: 'grm-corrected'
            }) : ''}
            ${renderAudioStatusSlot()}
            <div style="font-size:0.88rem; color:var(--text-secondary); margin-top:var(--space-1);"><strong>Nhận xét:</strong> ${esc(res.tip)}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function highlightReadingSentence(sentence, glossary) {
    let html = esc(sentence);
    const terms = (glossary || [])
      .map(g => String(g?.word || '').trim())
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    if (!terms.length) return html;
    const escapedTerms = terms.map(t => esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`\\b(${escapedTerms.join('|')})\\b`, 'gi');
    return html.replace(re, '<mark class="reading-vocab-hl">$1</mark>');
  }

  // All-in-One (∞) Loop: Independent random mastered word per step (each mode picks each word once per cycle)
  function initAllInOne(masteredWords) {
    ui.aioWords = [...(masteredWords || [])];
    ui.aioDecks = [[], [], [], []];
    ui.aioCycleIds = [];
    ui.aioCurrentWord = null;
    ui.aioLastWordId = '';
    ui.aioRoundCount = 0;
    ui.aioIndex = 0;
    setupAioStep(0);
  }

  function pickAioWordForStep(step) {
    const pool = ui.aioWords || [];
    if (!pool.length) return null;
    if (step === 0) ui.aioCycleIds = [];
    if (!Array.isArray(ui.aioDecks) || ui.aioDecks.length !== 4) {
      ui.aioDecks = [[], [], [], []];
    }
    let deck = ui.aioDecks[step];
    if (!deck || !deck.length) {
      deck = shuffleArr(pool);
      ui.aioDecks[step] = deck;
    }
    const usedInCycle = new Set(ui.aioCycleIds || []);
    // Prefer a word in this step's deck not yet used in the current 4-step cycle and not equal to previous step
    let pickIdx = deck.findIndex(w => !usedInCycle.has(w.id) && w.id !== ui.aioLastWordId);
    if (pickIdx === -1) pickIdx = deck.findIndex(w => !usedInCycle.has(w.id));
    if (pickIdx === -1) pickIdx = deck.findIndex(w => w.id !== ui.aioLastWordId);
    if (pickIdx === -1) pickIdx = 0;
    const [picked] = deck.splice(pickIdx, 1);
    if (picked) {
      ui.aioLastWordId = picked.id;
      if (!usedInCycle.has(picked.id)) ui.aioCycleIds.push(picked.id);
    }
    return picked || null;
  }

  function setupAioStep(step) {
    ui.aioStep = step;
    ui.aioFlipped = false;
    ui.aioSelected = null;
    ui.aioInput = '';
    ui.aioFeedback = null;
    ui.aioRecording = false;
    ui.aioGrading = false;
    ui.aioPronReport = null;
    const word = pickAioWordForStep(step);
    ui.aioCurrentWord = word;
    if (!word) return;
    ui.aioRoundCount++;
    const setObj = Store.getSetById(ui.activeSetId);
    const distractorPool = (setObj && Array.isArray(setObj.words) && setObj.words.length) ? setObj.words : ui.aioWords;
    if (step === 1) {
      const dist = pickDistinctDistractors(word, distractorPool, 3);
      ui.aioOptions = shuffleArr([word, ...dist]);
    }
    if (step === 0 || step === 2) {
      speakUS(word.word, { pos: word.pos || '', ipa: word.ipaUS || word.ipa || '' });
    }
  }

  function renderAllInOneStage() {
    if (!ui.aioWords.length) return renderNeedLearningEmpty();
    const w = ui.aioCurrentWord || pickAioWordForStep(ui.aioStep);
    if (!w) return renderNeedLearningEmpty();
    ui.aioCurrentWord = w;
    const stepLabels = ['1. Flashcard', '2. Trắc nghiệm', '3. Dictation', '4. Speaking'];

    let inner = '';
    if (ui.aioStep === 0) {
      if (ui.aioFlipped) setTimeout(() => ensureCardExamples(w), 0);
      inner = `
        <div class="fc-flip-scene">
          <div id="aio-flip-card" class="flashcard fc-flip-card ${ui.aioFlipped ? 'is-flipped' : ''}" data-action="aio-flip" tabindex="0" role="region" aria-label="Thẻ Flashcard All-in-One — nhấp vào nền thẻ hoặc nhấn Space để lật">
            <div class="fc-face fc-face-front">
              <div class="fc-word-wrap">
                <h2 class="fc-word">${esc(w.word)} <span class="fc-pos">(${esc(w.pos)})</span></h2>
                ${renderDualIpaRows(w, { centered: true, inline: true })}
              </div>
              <p class="fc-hint">Nhấp / Space để lật thẻ</p>
            </div>
            <div class="fc-face fc-face-back">
              <div class="fc-top">
                <div style="display:flex; gap:var(--space-2); align-items:center; flex-wrap:wrap;">
                  <strong>${esc(w.word)}</strong>
                  <span class="badge badge-neutral">(${esc(w.pos)})</span>
                </div>
              </div>
              <div class="fc-back-body">
                <p class="fc-meaning">${esc(w.meaning)}</p>
                <div id="fc-back-examples" data-word-id="${esc(w.id)}">${renderBackExamplesInner(w)}</div>
              </div>
              <p class="fc-hint">Nhấp / Space để quay lại mặt trước</p>
            </div>
          </div>
        </div>
        ${renderAudioStatusSlot()}
        <div style="text-align:right; margin-top:var(--space-3);">
          <button class="btn btn-primary" type="button" data-action="aio-advance">Sang bước 2: Trắc nghiệm →</button>
        </div>
      `;
    } else if (ui.aioStep === 1) {
      const answered = ui.aioSelected !== null;
      inner = `
        <p class="question-stem">Chọn nghĩa đúng của từ <strong>${esc(w.word)}</strong>:</p>
        <div class="option-list">
          ${ui.aioOptions.map((opt, idx) => {
            let cls = 'option-btn';
            if (answered) {
              if (opt.id === w.id) cls += ' correct';
              else if (idx === ui.aioSelected) cls += ' wrong';
            }
            return `<button class="${cls}" type="button" data-action="aio-mcq" data-idx="${idx}" ${answered ? 'disabled' : ''}><span class="option-key">${String.fromCharCode(65 + idx)}</span><span>${esc(opt.meaning)}</span></button>`;
          }).join('')}
        </div>
        ${answered ? `<div style="text-align:right; margin-top:var(--space-3);"><button class="btn btn-primary" type="button" data-action="aio-advance">Sang bước 3: Dictation →</button></div>` : ''}
      `;
    } else if (ui.aioStep === 2) {
      inner = `
        <div class="audio-bar">
          <button class="btn btn-primary btn-sm" type="button" data-action="speak-accent" data-accent="en-US" data-ipa-accent="en-US" data-text="${esc(w.word)}" data-pos="${esc(w.pos)}" data-ipa="${esc(w.ipaUS || w.ipa)}">${SVG.speaker} Nghe US</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="speak-slow" data-text="${esc(w.word)}" data-pos="${esc(w.pos)}" data-ipa="${esc(w.ipa)}">Chậm (0.75x)</button>
        </div>
        ${ui.aioFeedback ? renderAudioStatusSlot() : ''}
        <form id="aio-dict-form" class="toolbar" style="margin-bottom:0;">
          <input id="aio-dict-input" class="input" type="text" autocomplete="off" placeholder="Gõ chính xác từ bạn nghe được..." value="${esc(ui.aioInput)}" ${ui.aioFeedback ? 'disabled' : ''} />
          ${!ui.aioFeedback
            ? `<button class="btn btn-primary" type="submit">Kiểm tra</button>`
            : `<button class="btn btn-primary" type="button" data-action="aio-advance">Sang bước 4: Speaking →</button>`}
        </form>
        ${ui.aioFeedback ? `
          <div class="explanation-box ${ui.aioFeedback.ok ? 'is-correct' : 'is-wrong'}">
            ${esc(ui.aioFeedback.msg)}
          </div>
        ` : ''}
      `;
    } else {
      const micSupported = isMicAvailable();
      inner = `
        ${(ui.aioRecording || ui.aioGrading) ? renderAiEngineSlot() : ''}
        <div style="text-align:center; padding:var(--space-3) 0;">
          <h2 class="fc-word">${esc(w.word)}</h2>
          ${renderDualIpaRows(w, { centered: true, inline: true })}
          <div class="vocab-meaning" style="margin-top:4px;">${esc(w.meaning)}</div>
          <div class="fc-mic-row">
            ${ui.aioRecording ? `
              <button class="mic-btn recording" type="button" data-action="stop-mic-now">${SVG.stop} Dừng &amp; Chấm</button>
            ` : `
              <button class="mic-btn" type="button" data-action="aio-mic" ${!micSupported || ui.aioGrading ? 'disabled' : ''}>
                ${SVG.mic} ${ui.aioGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Đọc & chấm'}
              </button>
            `}
          </div>
          ${renderAudioStatusSlot()}
          ${ui.aioRecording ? renderLiveMicMeter(`Đang nghe “${w.word}”... bấm "Dừng & Chấm"`) : ''}
          ${ui.aioGrading ? renderLiveGradingBox() : ''}
          ${!ui.aioRecording && !ui.aioGrading && ui.aioPronReport ? renderCompactPronunciationCard(ui.aioPronReport, w.word, {
            cardId: `aio-${w.id}`,
            retryAction: 'aio-mic',
            closeSurface: 'aio'
          }) : ''}
        </div>
        <div style="text-align:right; margin-top:var(--space-3);">
          <button class="btn btn-primary" type="button" data-action="aio-advance">Vòng tiếp theo ∞</button>
        </div>
      `;
    }

    return `
      <div class="question-card" style="max-width:720px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">All-in-One ∞ • Lượt ${ui.aioRoundCount} (${ui.aioWords.length} từ chưa thuộc)</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${stepLabels.map((lbl, i) => `<span class="badge ${i === ui.aioStep ? 'badge-primary' : i < ui.aioStep ? 'badge-success' : 'badge-neutral'}">${lbl}</span>`).join('')}
          </div>
        </div>
        ${inner}
      </div>
    `;
  }

  // Word Dash Split-Screen Arcade Game
  function getDashBaseSec() {
    const val = Number(Store.getState().settings?.dashTimeSec);
    return Number.isFinite(val) ? Math.max(2, Math.min(10, val)) : 6.5;
  }

  function startDashRoundTimer() {
    clearDashTimer();
    if (!ui.dashActive || ui.dashOver || ui.dashPaused) return;
    dashTimerHandle = setInterval(() => {
      if (ui.view !== 'set' || ui.setMode !== 'dash' || !ui.dashActive || ui.dashOver || ui.dashPaused) {
        clearDashTimer();
        return;
      }
      ui.dashTimeLeftMs = Math.max(0, ui.dashTimeLeftMs - 100);
      const bar = document.getElementById('dash-timer-fill');
      const txt = document.getElementById('dash-timer-text');
      const pct = Math.round((ui.dashTimeLeftMs / Math.max(1000, ui.dashDurationMs)) * 100);
      if (bar) bar.style.width = `${pct}%`;
      if (txt) txt.textContent = `${(ui.dashTimeLeftMs / 1000).toFixed(1)}s`;
      if (ui.dashTimeLeftMs <= 0) {
        clearDashTimer();
        ui.dashStreak = 0;
        ui.dashHearts--;
        ui.dashFeedback = `Hết giờ! Đáp án đúng là "${ui.dashTarget?.word || ''}".`;
        if (ui.dashTarget?.id) Store.recordQuizVocab(ui.dashTarget.id, false, 'quiz');
        if (ui.dashHearts <= 0) {
          ui.dashOver = true;
          Store.recordDashScore(ui.dashScore);
        } else {
          const setObj = Store.getSetById(ui.activeSetId);
          nextDashRound(getLearningWordsForSet(setObj), setObj?.words);
        }
        render();
      }
    }, 100);
  }

  function startDashGame(words) {
    clearDashTimer();
    const baseMs = Math.round(getDashBaseSec() * 1000);
    ui.dashStarted = false;
    ui.dashActive = false;
    ui.dashOver = false;
    ui.dashPaused = false;
    ui.dashScore = 0;
    ui.dashHearts = 3;
    ui.dashStreak = 0;
    ui.dashLane = 0;
    ui.dashTarget = null;
    ui.dashChoices = [];
    ui.dashFeedback = '';
    ui.dashDurationMs = baseMs;
    ui.dashTimeLeftMs = baseMs;
  }

  function nextDashRound(masteredWords, allTopicWords) {
    const primary = Array.isArray(masteredWords) && masteredWords.length >= 1 ? masteredWords : [];
    if (!primary.length) return;
    const target = primary[Math.floor(Math.random() * primary.length)];
    const topicPool = Array.isArray(allTopicWords) && allTopicWords.length ? allTopicWords : primary;
    const sameTopicOthers = topicPool.filter(w => w.id !== target.id && w.word !== target.word && w.meaning !== target.meaning);
    const distractorPool = sameTopicOthers.length
      ? sameTopicOthers
      : Store.getAllWords().filter(w => w.id !== target.id && w.word !== target.word && w.meaning !== target.meaning);
    const other = distractorPool.length
      ? distractorPool[Math.floor(Math.random() * distractorPool.length)]
      : target;
    ui.dashTarget = target;
    ui.dashChoices = Math.random() < 0.5 ? [target, other] : [other, target];
    const baseMs = Math.round(getDashBaseSec() * 1000);
    ui.dashDurationMs = Math.max(1500, baseMs);
    ui.dashTimeLeftMs = ui.dashDurationMs;
    startDashRoundTimer();
  }

  function renderDashTimeSliderHtml() {
    const sec = getDashBaseSec();
    return `
      <label class="dash-slider-wrap">
        <span>Phản xạ: <strong id="dash-slider-val">${sec.toFixed(1)}s</strong></span>
        <input id="dash-time-range" type="range" min="2" max="10" step="0.5" value="${sec}" aria-label="Thời gian phản xạ Word Dash (2 đến 10 giây)" />
      </label>
    `;
  }

  function renderWordDashStage() {
    if (!ui.dashStarted) {
      clearDashTimer();
      const best = Store.getState().bestDashScore || 0;
      return `
        <div class="empty-state dash-ready-card">
          <h2>Word Dash — Phản xạ nhanh 2 làn</h2>
          <p>Chạm làn đúng hoặc dùng phím <strong>↑ / ↓</strong> (<strong>1 / 2</strong>). Kỷ lục: <strong>${best} điểm</strong>.</p>
          <div style="margin: var(--space-3) auto; max-width: 280px;">
            ${renderDashTimeSliderHtml()}
          </div>
          <button class="btn btn-primary" type="button" data-action="dash-start">${SVG.play} Bắt đầu Word Dash</button>
        </div>
      `;
    }
    if (ui.dashOver) {
      clearDashTimer();
      return `
        <div class="empty-state">
          <h2>Word Dash Kết thúc! Điểm: ${ui.dashScore}</h2>
          <p>Kỷ lục cao nhất: <strong>${Store.getState().bestDashScore} điểm</strong>.</p>
          <div style="margin: var(--space-3) auto; max-width: 280px;">
            ${renderDashTimeSliderHtml()}
          </div>
          <button class="btn btn-primary" type="button" data-action="dash-start">Chơi lại ngay</button>
        </div>
      `;
    }
    const hearts = '♥'.repeat(ui.dashHearts) + '♡'.repeat(Math.max(0, 3 - ui.dashHearts));
    const timerPct = Math.round((ui.dashTimeLeftMs / Math.max(1000, ui.dashDurationMs)) * 100);
    return `
      <div class="dash-shell">
        <div class="dash-arena">
          <div class="dash-hud">
            <span>SCORE: <strong style="color:var(--accent-primary);">${ui.dashScore}</strong> ${ui.dashStreak >= 3 ? `<span class="badge badge-warm">x${ui.dashStreak}</span>` : ''}</span>
            <div style="display:flex; align-items:center; gap:var(--space-2); flex-wrap:wrap;">
              ${renderDashTimeSliderHtml()}
              <span class="badge badge-neutral" style="font-family:var(--font-mono);" id="dash-timer-text">${(ui.dashTimeLeftMs / 1000).toFixed(1)}s</span>
              <button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="dash-toggle-pause">${ui.dashPaused ? 'Tiếp tục' : 'Tạm dừng'}</button>
              <span class="dash-hearts" aria-label="Còn ${ui.dashHearts} mạng">${hearts}</span>
            </div>
          </div>

          <div class="progress-track" style="margin: var(--space-2) 0;" aria-label="Thời gian còn lại của lượt">
            <div class="progress-fill ${timerPct <= 30 ? 'danger' : ''}" id="dash-timer-fill" style="width:${timerPct}%; transition: width 0.1s linear;"></div>
          </div>

          <div class="dash-prompt-box">
            <div class="dash-prompt-kicker">CHỌN TỪ TIẾNG ANH CHO NGHĨA:</div>
            <div class="dash-prompt-meaning">“${esc(ui.dashTarget?.meaning || '')}”</div>
            ${ui.dashFeedback ? `<div class="dash-feedback-line">${esc(ui.dashFeedback)}</div>` : ''}
          </div>

          <div class="dash-lanes-interactive" role="group" aria-label="Chọn làn từ tiếng Anh">
            <button class="dash-pad-card dash-pad-simple ${ui.dashLane === 0 ? 'is-runner' : ''}" type="button" data-action="dash-pick" data-lane="0" ${ui.dashPaused ? 'disabled' : ''}>
              <span class="dash-pad-label">↑ Làn trên <span class="dash-key-hint">(↑ / 1)</span></span>
              <span class="dash-pad-word">${esc(ui.dashChoices[0]?.word || '')}</span>
            </button>
            <button class="dash-pad-card dash-pad-simple ${ui.dashLane === 1 ? 'is-runner' : ''}" type="button" data-action="dash-pick" data-lane="1" ${ui.dashPaused ? 'disabled' : ''}>
              <span class="dash-pad-label">↓ Làn dưới <span class="dash-key-hint">(↓ / 2)</span></span>
              <span class="dash-pad-word">${esc(ui.dashChoices[1]?.word || '')}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     3. FULL ENGLISH DICTIONARY VIEW (#dictionary)
     ======================================================================== */
  function isVietnameseText(str) {
    return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(String(str || ''));
  }

  function findVietnameseLocalMatches(query, limit = 16) {
    const qLow = String(query || '').trim().toLowerCase();
    if (!qLow) return [];
    const all = Store.getAllWords();
    const exact = [];
    const partial = [];
    const seen = new Set();
    for (let i = 0; i < all.length; i++) {
      const w = all[i];
      if (!w || !w.word) continue;
      const mLow = String(w.meaning || '').toLowerCase();
      if (!mLow.includes(qLow)) continue;
      const key = w.word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const item = {
        id: w.id,
        word: w.word,
        pos: w.pos || '',
        ipa: w.ipaUS || w.ipa || '',
        ipaUS: w.ipaUS || w.ipa || '',
        ipaUK: w.ipaUK || '',
        meaning: w.meaning || '',
        topicVi: w.topicVi || w.topic || '',
        setId: w.setId || ''
      };
      if (mLow.split(/[,;/()]+/).some(part => part.trim() === qLow)) exact.push(item);
      else partial.push(item);
    }
    return [...exact, ...partial].slice(0, limit);
  }

  function buildImmediateToeicDictEntry(match) {
    if (!match) return null;
    return {
      word: match.word,
      source: 'offline-catalog',
      verifiedHuman: false,
      ipaUS: match.ipaUS || match.ipa || '',
      ipaUK: match.ipaUK || '',
      audioUs: '',
      audioUk: '',
      viMeaning: match.meaning || '',
      viMeanings: match.meaning ? [match.meaning] : [],
      viSource: 'toeic-catalog',
      toeicMatch: match,
      isSaved: Store.isDictionaryWordSaved ? Store.isDictionaryWordSaved(match.word) : false,
      meanings: [{
        partOfSpeech: match.pos || 'TOEIC',
        definitions: [{
          definition: match.meaning || '',
          example: match.example || ''
        }]
      }]
    };
  }

  let fullDictReqId = 0;
  async function lookupFullDictionary(rawQuery) {
    const query = String(rawQuery || '').trim();
    clearAudioStatus();
    ui.fullDictQuery = query;
    ui.fullDictSuggestions = [];
    ui.dictMicResult = null;
    ui.dictMicWord = '';
    ui.dictMicRecording = false;
    ui.dictMicGrading = false;
    const reqId = ++fullDictReqId;

    if (!query) {
      ui.fullDictResult = null;
      ui.fullDictLoading = false;
      showToast('Hãy nhập từ cần tra.');
      const inp = document.getElementById('full-dict-input');
      if (inp) inp.focus();
      if (ui.view === 'dictionary') render();
      return;
    }

    // Exact local TOEIC word first (handles accented English loanwords like "Résumé")
    const localExact = findWordByText(query);
    if (localExact) {
      ui.fullDictResult = buildImmediateToeicDictEntry(localExact);
      ui.fullDictLoading = false;
      if (typeof Store.recordDictHistory === 'function') {
        Store.recordDictHistory(localExact.word);
      }
      if (ui.view === 'dictionary') render({ scrollTop: true });

      if (Dictionary && typeof Dictionary.lookup === 'function') {
        Dictionary.lookup(query).then(enriched => {
          if (reqId === fullDictReqId && enriched && enriched.word) {
            ui.fullDictResult = enriched;
            if (ui.view === 'dictionary' && !ui.dictMicRecording && !ui.dictMicGrading) {
              const resultsEl = document.getElementById('full-dict-results');
              if (resultsEl) {
                resultsEl.innerHTML = renderFullDictionaryResultHtml();
              } else if (document.activeElement?.id !== 'full-dict-input') {
                render();
              }
            }
          }
        }).catch(() => {});
      }
      return;
    }

    // Vietnamese query: return local TOEIC English matches only when strictly Vietnamese or local matches exist
    if (isVietnameseText(query)) {
      const viMatches = findVietnameseLocalMatches(query, 18);
      const isStrictVi = Boolean(Dictionary && typeof Dictionary.hasStrictVietnameseChars === 'function' && Dictionary.hasStrictVietnameseChars(query));
      if (viMatches.length > 0 || isStrictVi) {
        ui.fullDictLoading = false;
        ui.fullDictResult = {
          status: 'vi-results',
          query,
          isVietnameseQuery: true,
          toeicSuggestions: viMatches
        };
        if (ui.view === 'dictionary') render({ scrollTop: true });
        return;
      }
    }

    ui.fullDictLoading = true;
    if (ui.view === 'dictionary') {
      const resultsEl = document.getElementById('full-dict-results');
      const suggestEl = document.getElementById('full-dict-suggest-slot');
      if (resultsEl) {
        if (suggestEl) suggestEl.innerHTML = '';
        resultsEl.innerHTML = renderFullDictionaryResultHtml();
      } else {
        render();
      }
    }

    try {
      if (!Dictionary || typeof Dictionary.lookup !== 'function') {
        throw new Error('Bộ tra từ điển chưa sẵn sàng.');
      }
      const res = await Dictionary.lookup(query);
      if (reqId === fullDictReqId) {
        ui.fullDictResult = res;
        if (res && res.word && res.status !== 'not-found' && res.status !== 'offline-miss' && !res.isVietnameseQuery && typeof Store.recordDictHistory === 'function') {
          Store.recordDictHistory(res.word);
        }
      }
    } catch (err) {
      if (reqId === fullDictReqId) {
        ui.fullDictResult = {
          status: 'not-found',
          query,
          toeicSuggestions: Dictionary ? Dictionary.searchLocal(query, 12) : []
        };
      }
    } finally {
      if (reqId === fullDictReqId) {
        ui.fullDictLoading = false;
        if (ui.view === 'dictionary' && !ui.dictMicRecording && !ui.dictMicGrading) {
          const resultsEl = document.getElementById('full-dict-results');
          if (resultsEl && document.activeElement?.id === 'full-dict-input') {
            resultsEl.innerHTML = renderFullDictionaryResultHtml();
            const histSlot = document.getElementById('full-dict-history-slot');
            if (histSlot) histSlot.innerHTML = renderFullDictHistoryHtml();
          } else {
            render({ scrollTop: true });
          }
        }
      }
    }
  }

  function openFullDictionary(query) {
    if (ui.view !== 'dictionary') navigate('dictionary');
    if (query) {
      lookupFullDictionary(query);
    } else {
      setTimeout(() => {
        const inp = document.getElementById('full-dict-input');
        if (inp) inp.focus();
      }, 0);
    }
  }

  function renderFullDictionaryResultHtml() {
    const res = ui.fullDictResult;
    const sourceLabelMap = {
      'free-dictionary-api': 'Free Dictionary API',
      'wiktionary': 'English Wiktionary',
      'cache': 'Bộ nhớ đệm cục bộ',
      'offline-catalog': 'Kho TOEIC Offline (2.106 từ)'
    };

    let resultHtml = '';
    if (ui.fullDictLoading) {
      resultHtml = `
        <div class="dict-entry-card" role="status" aria-live="polite">
          <p class="page-subtitle">Đang tra cứu từ điển chính thống cho <strong>“${esc(ui.fullDictQuery)}”</strong>...</p>
        </div>
      `;
    } else if (res && res.word) {
      const isSaved = Store.isDictionaryWordSaved ? Store.isDictionaryWordSaved(res.word) : Boolean(res.isSaved);
      const firstPos = res.toeicMatch?.pos || res.meanings?.[0]?.partOfSpeech || '';
      const sourceText = sourceLabelMap[res.source] || res.source || 'Từ điển Anh-Việt';
      const viSourceLabels = {
        'toeic-catalog': 'Kho 2.106 từ TOEIC đã hiệu đính',
        'vi-wiktionary': 'Vietnamese Wiktionary',
        'mymemory': 'Dịch Anh-Việt tự động (MyMemory)'
      };
      const viMeaningText = res.viMeaning || res.toeicMatch?.meaning || '';
      const viMeaningList = Array.isArray(res.viMeanings) && res.viMeanings.length
        ? res.viMeanings
        : (viMeaningText ? [viMeaningText] : []);
      const viSourceBadge = viSourceLabels[res.viSource] || (res.toeicMatch ? viSourceLabels['toeic-catalog'] : '');

      resultHtml = `
        <article class="dict-entry-card" aria-label="Kết quả tra từ ${esc(res.word)}">
          <div class="dict-entry-head">
            <div style="min-width:0; flex:1 1 280px;">
              <div style="display:flex; align-items:center; gap:var(--space-2); flex-wrap:wrap;">
                <h2 class="dict-word-title">${esc(res.word)}</h2>
                <span class="badge ${res.verifiedHuman ? 'badge-success' : 'badge-neutral'}">
                  ${res.verifiedHuman ? '✓ Có giọng người thật' : 'Từ điển'} • ${esc(sourceText)}
                </span>
              </div>
              <div class="dict-ipa-bar">
                ${renderDualIpaRows(
                  { word: res.word, pos: firstPos, ipaUS: res.ipaUS || res.ipaUs, ipaUK: res.ipaUK || res.ipaUk },
                  { useDictAction: true, audioUs: res.audioUs || '', audioUk: res.audioUk || '', showSourceBadges: true }
                )}
              </div>
            </div>
            <div class="dict-entry-actions">
              ${ui.dictMicRecording ? `
                <button class="btn btn-danger" type="button" data-action="stop-mic-now">
                  ${SVG.stop} Dừng &amp; Chấm ngay
                </button>
              ` : `
                <button id="full-dict-mic-btn" class="btn btn-secondary" type="button" data-action="dict-mic" data-word="${esc(res.word)}" ${!isMicAvailable() || ui.dictMicGrading ? 'disabled' : ''}>
                  ${SVG.mic} ${ui.dictMicGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Luyện đọc & Chấm ONNX'}
                </button>
              `}
              <button id="full-dict-save-btn" class="btn ${isSaved ? 'btn-accent' : 'btn-primary'}" type="button" data-action="dict-toggle-save">
                ${SVG.bookmark(isSaved)} ${isSaved ? '✓ Đã lưu trong Bộ từ của tôi' : 'Lưu vào Bộ từ của tôi'}
              </button>
            </div>
          </div>

          ${ui.dictMicRecording ? renderLiveMicMeter(`Đang thu âm “${res.word}”... bấm "Dừng & Chấm ngay" khi đọc xong`) : ''}
          ${ui.dictMicGrading ? renderLiveGradingBox() : ''}
          ${!ui.dictMicRecording && !ui.dictMicGrading && ui.dictMicResult && ui.dictMicWord.toLowerCase() === res.word.toLowerCase() ? renderCompactPronunciationCard(ui.dictMicResult, res.word, {
            cardId: `dict-${res.word}`,
            retryAction: 'dict-mic',
            retryAttrs: `data-word="${esc(res.word)}"`,
            closeSurface: 'dict'
          }) : ''}

          ${renderAudioStatusSlot()}

          ${Array.isArray(res.spellSuggestions) && res.spellSuggestions.length ? `
            <div class="spell-suggest-bar" role="note">
              <span>Có phải bạn muốn tìm:</span>
              ${res.spellSuggestions.map(sp => `<button class="fc-family-chip" type="button" data-action="lookup-in-dict" data-query="${esc(sp.word)}">${esc(sp.word)} — ${esc(sp.meaning)}</button>`).join('')}
            </div>
          ` : ''}

          ${viMeaningText ? `
            <div class="dict-vi-callout" aria-label="Nghĩa tiếng Việt">
              <div style="min-width:0; flex:1 1 220px;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
                  <span class="badge badge-primary">Nghĩa tiếng Việt</span>
                  ${viSourceBadge ? `<span class="mini-label">${esc(viSourceBadge)}</span>` : ''}
                  ${res.toeicMatch?.topicVi ? `<span class="badge badge-neutral">Chủ đề: ${esc(res.toeicMatch.topicVi)}</span>` : ''}
                </div>
                <div class="dict-vi-primary">${esc(viMeaningText)}</div>
                ${viMeaningList.length > 1 ? `
                  <ul class="dict-vi-list">
                    ${viMeaningList.slice(1).map(m => `<li>${esc(m)}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
              ${res.toeicMatch?.setId ? `<button class="btn btn-secondary btn-sm" type="button" data-action="open-set" data-set="${esc(res.toeicMatch.setId)}">Mở chủ đề →</button>` : ''}
            </div>
          ` : ''}

          ${(res.meanings || []).map(m => `
            <section class="dict-pos-section">
              <h3 class="dict-pos-heading">${esc(m.partOfSpeech)}</h3>
              <ol class="dict-def-list">
                ${(m.definitions || []).map(d => `
                  <li class="dict-def-item">
                    <div>${esc(d.definition)}</div>
                    ${d.example ? `
                      <p class="dict-def-example">
                        “${esc(d.example)}”
                        <button class="btn btn-ghost btn-sm btn-compact" type="button" data-action="speak-word" data-text="${esc(d.example)}" aria-label="Nghe câu ví dụ">${SVG.speaker}</button>
                      </p>
                    ` : ''}
                    ${(d.synonyms && d.synonyms.length) ? `
                      <div class="dict-rel-row dict-chip-row">
                        <span class="mini-label">Đồng nghĩa:</span>
                        ${d.synonyms.map(syn => `<button class="fc-family-chip" type="button" data-action="lookup-in-dict" data-query="${esc(syn)}">${esc(syn)}</button>`).join(' ')}
                      </div>
                    ` : ''}
                  </li>
                `).join('')}
              </ol>
              ${((m.synonyms && m.synonyms.length) || (m.antonyms && m.antonyms.length)) ? `
                <div class="dict-rel-row dict-chip-row">
                  ${m.synonyms?.length ? `<span class="mini-label">Đồng nghĩa:</span> ${m.synonyms.map(syn => `<button class="fc-family-chip" type="button" data-action="lookup-in-dict" data-query="${esc(syn)}">${esc(syn)}</button>`).join(' ')}` : ''}
                  ${m.antonyms?.length ? `<span class="mini-label">Trái nghĩa:</span> ${m.antonyms.map(ant => `<button class="fc-family-chip" type="button" data-action="lookup-in-dict" data-query="${esc(ant)}">${esc(ant)}</button>`).join(' ')}` : ''}
                </div>
              ` : ''}
            </section>
          `).join('')}
        </article>
      `;
    } else if (res && (res.status === 'vi-results' || res.isVietnameseQuery)) {
      const viList = res.toeicSuggestions || findVietnameseLocalMatches(res.query, 18);
      resultHtml = `
        <div class="dict-entry-card" aria-label="Kết quả tra nghĩa tiếng Việt">
          <h2 style="margin-bottom:var(--space-2);">${viList.length ? `Từ vựng TOEIC khớp nghĩa “${esc(res.query)}” (${viList.length})` : `Không tìm thấy từ TOEIC khớp nghĩa “${esc(res.query)}”`}</h2>
          <p class="page-subtitle" style="margin-bottom:var(--space-3);">${viList.length ? 'Bấm vào một từ tiếng Anh bên dưới để xem đầy đủ phiên âm IPA US/UK, ví dụ và phát âm bản ngữ.' : 'Hãy thử từ khóa tiếng Việt ngắn hơn (VD: hợp đồng, thanh toán, lịch trình) hoặc nhập trực tiếp từ tiếng Anh.'}</p>
          ${viList.length ? `
            <div class="vocab-list">
              ${viList.map(s => `
                <article class="vocab-row">
                  <div class="vocab-row-main">
                    <div class="vocab-head">
                      <span class="vocab-term">${esc(s.word)}</span>
                      ${s.pos ? `<span class="badge badge-neutral">(${esc(s.pos)})</span>` : ''}
                      ${s.topicVi ? `<span class="badge badge-primary">${esc(s.topicVi)}</span>` : ''}
                    </div>
                    ${renderDualIpaRows(s, { compact: true, inline: true })}
                    <p class="vocab-meaning">${esc(s.meaning)}</p>
                  </div>
                  <div class="vocab-row-actions">
                    <button class="btn btn-primary btn-sm" type="button" data-action="lookup-in-dict" data-query="${esc(s.word)}">Xem chi tiết →</button>
                  </div>
                </article>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    } else if (res && (res.status === 'offline-miss' || res.status === 'not-found')) {
      const isOffline = res.status === 'offline-miss';
      const sugList = res.toeicSuggestions || [];
      const spellList = res.spellSuggestions || [];
      const hasAnySuggest = spellList.length > 0 || sugList.length > 0;
      const hideTtsForVi = Boolean(res.isVietnameseQuery) || Boolean(Dictionary?.hasStrictVietnameseChars?.(res.query));
      resultHtml = `
        <div class="empty-state">
          <h2>${isOffline ? `Chưa có từ “${esc(res.query)}” trong bộ nhớ đệm ngoại tuyến` : `Không tìm thấy từ “${esc(res.query)}”`}</h2>
          <p>${isOffline
            ? 'Bạn đang ngoại tuyến hoặc chưa kết nối được API từ điển. Khi có mạng, hệ thống sẽ tra từ điển đầy đủ và tự lưu cache để dùng ngoại tuyến lần sau.'
            : (hasAnySuggest
              ? 'Kiểm tra lại chính tả tiếng Anh hoặc chọn một từ gợi ý gần đúng bên dưới.'
              : 'Không tìm thấy từ khớp chính xác. Hãy kiểm tra lại chính tả tiếng Anh hoặc thử tra một từ gốc ngắn hơn.')}</p>
          ${spellList.length ? `
            <div class="spell-suggest-bar" style="justify-content:center; margin-bottom:var(--space-3);">
              <strong>Có phải bạn muốn tìm:</strong>
              ${spellList.map(sp => `<button class="btn btn-primary btn-sm" type="button" data-action="lookup-in-dict" data-query="${esc(sp.word)}">${esc(sp.word)} (${esc(sp.meaning)})</button>`).join('')}
            </div>
          ` : ''}
          ${!hideTtsForVi ? `
            <div style="display:flex; gap:var(--space-2); justify-content:center; flex-wrap:wrap; margin-bottom:var(--space-3);">
              <button class="btn btn-secondary btn-sm" type="button" data-action="speak-word" data-text="${esc(res.query)}">${SVG.speaker} Nghe phát âm “${esc(res.query)}” (TTS)</button>
            </div>
          ` : ''}
          ${sugList.length ? `
            <div class="pill-row" style="justify-content:center; margin-bottom:0;">
              ${sugList.map(s => `<button class="filter-pill" type="button" data-action="lookup-in-dict" data-query="${esc(s.word)}">${esc(s.word)} — ${esc(s.meaning)}</button>`).join('')}
            </div>
          ` : ''}
        </div>
      `;
    } else {
      const sampleWords = ['resilient', 'expedite', 'discrepancy', 'ubiquitous', 'mitigate', 'allocate'];
      resultHtml = `
        <div class="empty-state">
          <h2>Tra cứu bất kỳ từ tiếng Anh nào</h2>
          <p>Hỗ trợ đầy đủ phiên âm IPA US/UK, phát âm người thật, nghĩa chi tiết theo loại từ, ví dụ, đồng nghĩa và lưu trực tiếp vào <strong>Bộ từ của tôi</strong>.</p>
          <div class="pill-row" style="justify-content:center; margin-bottom:0;">
            ${sampleWords.map(w => `<button class="filter-pill" type="button" data-action="lookup-in-dict" data-query="${esc(w)}">${esc(w)}</button>`).join('')}
          </div>
        </div>
      `;
    }

    return resultHtml;
  }

  function renderFullDictHistoryHtml() {
    const history = Store.getDictHistory ? Store.getDictHistory() : [];
    if (!history.length) return '';
    return `
      <div class="dict-history-row" aria-label="Từ vừa tra gần đây">
        <span class="mini-label">Gần đây:</span>
        ${history.slice(0, 10).map(h => `
          <button class="filter-pill" type="button" data-action="lookup-in-dict" data-query="${esc(h)}">${esc(h)}</button>
        `).join('')}
      </div>
    `;
  }

  function renderFullDictionary() {
    const suggestions = ui.fullDictSuggestions || [];
    const resultHtml = renderFullDictionaryResultHtml();

    viewRoot.innerHTML = `
      <div class="dict-page">
        <header class="page-header">
          <div>
            <h1>Từ điển Anh-Việt &amp; TOEIC Đầy Đủ</h1>
            <p class="page-subtitle">Tra Anh–Việt, tự lưu để dùng ngoại tuyến.</p>
          </div>
        </header>

        <form id="full-dict-form" class="dict-search-form" role="search">
          <input id="full-dict-input" class="input" type="search" value="${esc(ui.fullDictQuery)}" placeholder="Nhập bất kỳ từ tiếng Anh nào (VD: resilient, mitigate, expedite)..." aria-label="Nhập từ tiếng Anh cần tra từ điển" />
          <button class="btn btn-primary" type="submit">${SVG.search} Tra từ</button>
        </form>

        <div id="full-dict-suggest-slot">
          ${suggestions.length ? `
            <div class="dict-suggest-panel" role="listbox" aria-label="Gợi ý nhanh từ kho TOEIC và cache">
              ${suggestions.map(s => `
                <button class="dict-suggest-item" type="button" role="option" data-action="lookup-in-dict" data-query="${esc(s.word)}">
                  <span><strong>${esc(s.word)}</strong> <span class="vocab-ipa">${esc(s.ipa)}</span></span>
                  <span class="mini-label">${esc(s.meaning)}</span>
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div id="full-dict-history-slot">${renderFullDictHistoryHtml()}</div>

        ${renderAiEngineSlot()}

        <div id="full-dict-results">
          ${resultHtml}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     4. SMART TROUBLE / WEAK WORDS DRILL (#trouble)
     ======================================================================== */
  function initTroubleSession() {
    const queue = Store.getTroubleQueue ? Store.getTroubleQueue(10) : [];
    const allWords = Store.getAllWords();
    const troubleMap = Store.getState().trouble || {};
    const modes = ['recall', 'cloze', 'dictation', 'speaking'];

    ui.troubleCards = queue.map((word, idx) => {
      const rec = troubleMap[word.id];
      const preferSpeaking = Boolean(rec && (rec.speakFails || 0) > 0 && !(rec.quizErrors || rec.dictErrors || rec.srsLapses));
      const m = preferSpeaking ? 'speaking' : modes[idx % modes.length];
      if (m === 'cloze' && Enrichment) {
        const cq = Enrichment.buildClozeQuestion(word, queue.length >= 4 ? queue : allWords);
        if (cq) return { mode: 'cloze', word, question: cq };
      }
      if (m === 'recall') {
        const pool = allWords.length >= 4 ? allWords : queue;
        const dist = shuffleArr(pool.filter(w => w.id !== word.id && w.meaning !== word.meaning)).slice(0, 3);
        return { mode: 'recall', word, options: shuffleArr([word, ...dist]) };
      }
      return { mode: m === 'cloze' ? 'dictation' : m, word };
    });

    ui.troubleIndex = 0;
    ui.troubleSelected = null;
    ui.troubleInput = '';
    ui.troubleResult = null;
    ui.troubleRecording = false;
    ui.troubleGrading = false;
    ui.troubleScore = 0;
  }

  function renderTroubleDrill() {
    const troubleStats = Store.getTroubleStats ? Store.getTroubleStats() : { total: 0, dictErrors: 0, speakFails: 0, srsLapses: 0, quizErrors: 0 };
    const troubleBackTarget = ui.troubleBackView === 'mysets' ? 'mysets' : 'home';
    const troubleBackLabel = troubleBackTarget === 'mysets' ? 'Quay lại Bộ từ của tôi' : 'Quay lại Lộ trình';

    if (!ui.troubleCards.length) {
      return viewRoot.innerHTML = `
        <div style="margin-bottom:var(--space-4);">
          <button class="btn btn-secondary btn-sm" type="button" data-action="go-view" data-target="${troubleBackTarget}">${SVG.back} ${troubleBackLabel}</button>
        </div>
        <div class="empty-state">
          <h1>Hàng đợi Từ hay sai trống</h1>
          <p>Không có từ hay sai nào — bạn đang làm rất tốt! Khi bạn chọn nhầm trắc nghiệm, gõ sai Dictation, chọn Again/Hard ở SRS hoặc phát âm dưới 70 điểm, từ sẽ tự động vào đây.</p>
          <div style="display:flex; gap:var(--space-2); justify-content:center; flex-wrap:wrap;">
            <button class="btn btn-primary" type="button" data-action="go-view" data-target="home">Học chủ đề mới</button>
            <button class="btn btn-secondary" type="button" data-action="go-view" data-target="srs">Ôn tập SRS</button>
          </div>
        </div>
      `;
    }

    if (ui.troubleIndex >= ui.troubleCards.length) {
      const remaining = Store.getTroubleQueue ? Store.getTroubleQueue(10).length : 0;
      return viewRoot.innerHTML = `
        <div style="margin-bottom:var(--space-4);">
          <button class="btn btn-secondary btn-sm" type="button" data-action="go-view" data-target="${troubleBackTarget}">${SVG.back} ${troubleBackLabel}</button>
        </div>
        <div class="empty-state">
          <h1>Hoàn thành phiên ôn cấp tốc!</h1>
          <p>Bạn trả lời đúng <strong>${ui.troubleScore}/${ui.troubleCards.length}</strong> thẻ. Trả lời đúng 2 lần liên tiếp sẽ tự động tốt nghiệp từ khỏi hàng đợi hay sai (còn ${remaining} từ đang theo dõi).</p>
          <div style="display:flex; gap:var(--space-2); justify-content:center; flex-wrap:wrap;">
            ${remaining > 0 ? `<button class="btn btn-primary" type="button" data-action="trouble-restart">Ôn tiếp phiên mới</button>` : ''}
            <button class="btn btn-secondary" type="button" data-action="go-view" data-target="mysets">Về Bộ từ của tôi</button>
          </div>
        </div>
      `;
    }

    const card = ui.troubleCards[ui.troubleIndex];
    const w = card.word;
    const modeLabel = card.mode === 'recall' ? 'Nhớ nghĩa nhanh'
      : card.mode === 'cloze' ? 'Điền câu ngữ cảnh'
      : card.mode === 'dictation' ? 'Nghe chép chính tả'
      : 'Phát âm IPA';

    let bodyHtml = '';
    if (card.mode === 'recall') {
      const answered = ui.troubleSelected !== null;
      const ok = answered && card.options[ui.troubleSelected]?.id === w.id;
      bodyHtml = `
        <div style="margin-bottom: var(--space-3);">
          <p class="question-stem" style="margin-bottom: var(--space-2);">${esc(w.word)} <span style="font-size:0.92rem; color:var(--text-muted); font-weight:500;">(${esc(w.pos)})</span></p>
          ${renderDualIpaRows(w, { compact: false })}
        </div>
        ${renderAudioStatusSlot()}
        <div class="option-list">
          ${card.options.map((opt, idx) => {
            let cls = 'option-btn';
            if (answered) {
              if (opt.id === w.id) cls += ' correct';
              else if (idx === ui.troubleSelected) cls += ' wrong';
            }
            return `
              <button class="${cls}" type="button" data-action="trouble-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                <span>${esc(opt.meaning)}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${answered ? `
          <div class="explanation-box ${ok ? 'is-correct' : 'is-wrong'}">
            <strong>${ok ? '✓ Chính xác! Giảm điểm lỗi trong hàng đợi.' : '✗ Chưa đúng.'}</strong>
            ${esc(w.word)} — ${esc(w.meaning)}
          </div>
          <div style="margin-top:var(--space-4); text-align:right;"><button class="btn btn-primary" type="button" data-action="trouble-next">Thẻ tiếp theo →</button></div>
        ` : ''}
      `;
    } else if (card.mode === 'cloze') {
      const q = card.question;
      const answered = ui.troubleSelected !== null;
      const ok = answered && q.options[ui.troubleSelected] === q.answer;
      bodyHtml = `
        <p class="question-stem">${esc(q.stem)}</p>
        <p class="page-subtitle" style="margin-bottom:var(--space-3);">Gợi ý: ${esc(w.meaning)} (${esc(w.pos)})</p>
        <div class="option-list">
          ${q.options.map((opt, idx) => {
            let cls = 'option-card';
            if (answered) {
              if (opt === q.answer) cls += ' correct';
              else if (idx === ui.troubleSelected) cls += ' wrong';
            }
            const optObj = findWordByText(opt) || { word: opt, pos: w.pos || '' };
            return `
              <div class="${cls}">
                <button class="option-card-main" type="button" data-action="trouble-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                  <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                  <span class="option-label">${esc(opt)}</span>
                </button>
                <div class="option-card-ipa">
                  ${renderDualIpaRows(optObj, { compact: true })}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${renderAudioStatusSlot()}
        ${answered ? `
          <div class="explanation-box ${ok ? 'is-correct' : 'is-wrong'}">
            <strong>${ok ? '✓ Chính xác!' : `✗ Đáp án đúng: ${esc(q.answer)}`}</strong>
            ${renderDualIpaRows(w, { compact: true })}
            <div style="margin-top:4px;">${esc(q.explain)}</div>
          </div>
          <div style="margin-top:var(--space-4); text-align:right;"><button class="btn btn-primary" type="button" data-action="trouble-next">Thẻ tiếp theo →</button></div>
        ` : ''}
      `;
    } else if (card.mode === 'dictation') {
      const r = ui.troubleResult;
      bodyHtml = `
        <div class="audio-bar">
          <button class="btn btn-primary btn-sm" type="button" data-action="speak-accent" data-accent="en-US" data-ipa-accent="en-US" data-text="${esc(w.word)}" data-pos="${esc(w.pos)}" data-ipa="${esc(w.ipaUS || w.ipa)}">${SVG.speaker} Nghe US</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="speak-accent" data-accent="en-GB" data-ipa-accent="en-GB" data-text="${esc(w.word)}" data-pos="${esc(w.pos)}" data-ipa="${esc(w.ipaUK || w.ipa)}">${SVG.speaker} Nghe UK</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="speak-slow" data-text="${esc(w.word)}" data-pos="${esc(w.pos)}" data-ipa="${esc(w.ipa)}">Chậm (0.75x)</button>
          <span class="audio-status">Nghĩa: <strong>${esc(w.meaning)}</strong> (${esc(w.pos)})</span>
        </div>
        ${renderAudioStatusSlot()}
        <form id="trouble-dict-form" class="toolbar" style="margin-bottom:0;">
          <input id="trouble-dict-input" class="input" type="text" autocomplete="off" spellcheck="false" placeholder="Gõ lại chính xác từ tiếng Anh..." value="${esc(ui.troubleInput)}" ${r ? 'disabled' : ''} />
          ${!r ? `<button class="btn btn-primary" type="submit">Kiểm tra</button>` : `<button class="btn btn-primary" type="button" data-action="trouble-next">Thẻ tiếp theo →</button>`}
        </form>
        ${r ? `
          <div class="explanation-box ${r.exact ? 'is-correct' : 'is-wrong'}">
            <strong>${r.exact ? '✓ Chính xác 100%!' : `✗ Khớp ${r.pct}% — Đáp án: ${esc(w.word)}`}</strong>
            ${renderDualIpaRows(w, { compact: true })}
          </div>
        ` : ''}
      `;
    } else {
      const micSupported = isMicAvailable();
      const r = ui.troubleResult;
      bodyHtml = `
        ${renderAiEngineSlot()}
        <div style="text-align:center; padding:var(--space-3) 0;">
          <h2 class="fc-word">${esc(w.word)}</h2>
          ${renderDualIpaRows(w, { centered: true })}
          <div class="vocab-meaning" style="margin-top:6px;">${esc(w.meaning)}</div>
          <div class="fc-mic-row">
            ${ui.troubleRecording ? `
              <button class="mic-btn recording" type="button" data-action="stop-mic-now">
                ${SVG.stop} Dừng &amp; Chấm ngay
              </button>
            ` : `
              <button class="mic-btn" type="button" data-action="trouble-mic" ${!micSupported || ui.troubleGrading ? 'disabled' : ''}>
                ${SVG.mic} ${ui.troubleGrading ? `<span data-live-grading-status>${esc(getLiveGradingStatusText())}</span>` : 'Nói & Chấm ONNX'}
              </button>
            `}
          </div>
          ${renderAudioStatusSlot()}
          ${ui.troubleRecording ? renderLiveMicMeter(`Đang nghe từ “${w.word}”... bấm "Dừng & Chấm ngay" khi đọc xong`) : ''}
          ${ui.troubleGrading ? renderLiveGradingBox() : ''}
          ${!ui.troubleRecording && !ui.troubleGrading && r ? renderCompactPronunciationCard(r, w.word, {
            cardId: `trouble-${w.id}`,
            retryAction: 'trouble-mic',
            closeSurface: 'trouble'
          }) : ''}
          <div style="margin-top:var(--space-4); display:flex; justify-content:flex-end; gap:var(--space-2); flex-wrap:wrap;">
            ${!card.scored ? `<button class="btn btn-secondary btn-sm" type="button" data-action="trouble-mark" data-ok="true">Đã nhớ từ này</button>` : ''}
            <button class="btn btn-primary" type="button" data-action="trouble-next">Thẻ tiếp theo →</button>
          </div>
        </div>
      `;
    }

    viewRoot.innerHTML = `
      <div style="margin-bottom:var(--space-4);">
        <button class="btn btn-secondary btn-sm" type="button" data-action="go-view" data-target="${troubleBackTarget}">${SVG.back} ${troubleBackLabel}</button>
      </div>

      <header class="page-header">
        <div>
          <h1>Ôn cấp tốc: Từ hay sai &amp; hay quên</h1>
          <p class="page-subtitle">SRS: ${troubleStats.srsLapses} • Quiz/Match: ${troubleStats.quizErrors} • Chính tả: ${troubleStats.dictErrors} • Nói: ${troubleStats.speakFails}</p>
        </div>
        <span class="badge badge-danger">${troubleStats.total} từ đang theo dõi</span>
      </header>

      <div class="question-card" style="max-width:740px; margin:0 auto;">
        <div class="question-meta">
          <span class="badge badge-primary">Thẻ ${ui.troubleIndex + 1}/${ui.troubleCards.length} • ${modeLabel}</span>
          <span class="badge badge-neutral">Đúng phiên này: ${ui.troubleScore}</span>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  /* ========================================================================
     5. CONFUSABLE & PARAPHRASE PAIRS LAB (#pairs)
     ======================================================================== */
  function initPairsQuiz(filterOverride) {
    if (filterOverride) ui.pairsFilter = filterOverride;
    const confusable = Enrichment?.getConfusablePairs?.() || [];
    const paraphrase = Enrichment?.getParaphrasePairs?.() || [];
    const items = [];

    if (ui.pairsFilter === 'all' || ui.pairsFilter === 'confusable') {
      confusable.forEach(pair => {
        if (!Array.isArray(pair.items) || pair.items.length < 2) return;
        (pair.quiz || []).forEach(q => {
          if (!q || !q.stem) return;
          const targetItem = pair.items[q.answer] || pair.items[0];
          items.push({
            kind: 'confusable',
            stem: q.stem,
            options: pair.items.map(it => it.word),
            answer: targetItem.word,
            explain: q.explain || pair.tip,
            targetWord: targetItem.word
          });
        });
      });
    }

    if (ui.pairsFilter === 'all' || ui.pairsFilter === 'paraphrase') {
      paraphrase.forEach(pair => {
        const unrelated = shuffleArr(
          paraphrase.filter(p =>
            p.id !== pair.id &&
            p.termA.word.toLowerCase() !== pair.termA.word.toLowerCase() &&
            p.termB.word.toLowerCase() !== pair.termB.word.toLowerCase() &&
            p.termB.word.toLowerCase() !== pair.termA.word.toLowerCase()
          )
        ).slice(0, 3).map(p => p.termB.word);
        if (unrelated.length < 3) return;
        items.push({
          kind: 'paraphrase',
          stem: `Từ/cụm nào là paraphrase (đồng nghĩa TOEIC ${pair.partHint || 'Part 7'}) của “${pair.termA.word}” (${pair.termA.meaning})?`,
          options: shuffleArr([pair.termB.word, ...unrelated]),
          answer: pair.termB.word,
          explain: `${pair.termA.word} ↔ ${pair.termB.word}: ${pair.tip}`,
          targetWord: pair.termA.word
        });
      });
    }

    ui.pairsQuizItems = shuffleArr(items).slice(0, 15);
    ui.pairsQuizIndex = 0;
    ui.pairsQuizSelected = null;
    ui.pairsQuizScore = 0;
  }

  function renderPairsGridInner() {
    const confusable = Enrichment?.getConfusablePairs?.() || [];
    const paraphrase = Enrichment?.getParaphrasePairs?.() || [];
    const qLow = String(ui.pairsSearch || '').trim().toLowerCase();
    const blocks = [];
    if (ui.pairsFilter === 'all' || ui.pairsFilter === 'confusable') {
      confusable.forEach(p => {
        if (qLow) {
          const hay = `${p.tip || ''} ${p.category || ''} ${(p.items || []).map(i => `${i.word} ${i.meaning}`).join(' ')}`.toLowerCase();
          if (!hay.includes(qLow)) return;
        }
        blocks.push(`
          <article class="pair-compare-card">
            <div class="set-card-top">
              <span class="badge badge-warm">Từ dễ nhầm • ${esc(p.category || 'TOEIC')}</span>
              <span class="mini-label">${p.items.map(i => esc(i.word)).join(' / ')}</span>
            </div>
            <div class="pair-sides">
              ${p.items.map(it => `
                <div class="pair-side">
                  <div>
                    <strong>${esc(it.word)} <span class="vocab-ipa">(${esc(it.pos)})</span></strong>
                  </div>
                  ${renderDualIpaRows(it, { compact: true })}
                  <div style="margin-top:4px; font-weight:600; color:var(--accent-primary);">${esc(it.meaning)}</div>
                  <div style="margin-top:4px; font-size:0.84rem; color:var(--text-secondary);">“${esc(it.example)}”</div>
                </div>
              `).join('')}
            </div>
            <div class="pair-tip"><strong>Mẹo phân biệt:</strong> ${esc(p.tip)}</div>
          </article>
        `);
      });
    }
    if (ui.pairsFilter === 'all' || ui.pairsFilter === 'paraphrase') {
      paraphrase.forEach(p => {
        if (qLow) {
          const hay = `${p.termA.word} ${p.termA.meaning} ${p.termB.word} ${p.termB.meaning} ${p.tip || ''}`.toLowerCase();
          if (!hay.includes(qLow)) return;
        }
        blocks.push(`
          <article class="pair-compare-card">
            <div class="set-card-top">
              <span class="badge badge-primary">Paraphrase • ${esc(p.partHint || 'TOEIC')}</span>
              <span class="mini-label">${esc(p.termA.word)} ↔ ${esc(p.termB.word)}</span>
            </div>
            <div class="pair-sides">
              ${[p.termA, p.termB].map(it => `
                <div class="pair-side">
                  <div>
                    <strong>${esc(it.word)} <span class="vocab-ipa">(${esc(it.pos)})</span></strong>
                  </div>
                  ${renderDualIpaRows(it, { compact: true })}
                  <div style="margin-top:4px; font-weight:600; color:var(--accent-primary);">${esc(it.meaning)}</div>
                </div>
              `).join('')}
            </div>
            <div style="margin-top:var(--space-2); font-size:0.86rem; color:var(--text-secondary);">Ví dụ ngữ cảnh: “${esc(p.context)}”</div>
            <div class="pair-tip"><strong>Ghi chú TOEIC:</strong> ${esc(p.tip)}</div>
          </article>
        `);
      });
    }
    return blocks.length ? blocks.join('') : '<div class="empty-state"><p>Không tìm thấy cặp từ nào khớp từ khóa.</p></div>';
  }

  function renderPairsLab() {
    const confusable = Enrichment?.getConfusablePairs?.() || [];
    const paraphrase = Enrichment?.getParaphrasePairs?.() || [];

    const filterBar = `
      <div class="toolbar" style="justify-content:space-between; gap:var(--space-2);">
        <div class="pill-row" role="group" aria-label="Lọc loại cặp từ" style="margin-bottom:0;">
          <button class="filter-pill ${ui.pairsFilter === 'all' ? 'is-active' : ''}" type="button" aria-pressed="${ui.pairsFilter === 'all'}" data-action="pairs-filter" data-val="all">Tất cả (${confusable.length + paraphrase.length})</button>
          <button class="filter-pill ${ui.pairsFilter === 'confusable' ? 'is-active' : ''}" type="button" aria-pressed="${ui.pairsFilter === 'confusable'}" data-action="pairs-filter" data-val="confusable">Từ dễ nhầm (${confusable.length})</button>
          <button class="filter-pill ${ui.pairsFilter === 'paraphrase' ? 'is-active' : ''}" type="button" aria-pressed="${ui.pairsFilter === 'paraphrase'}" data-action="pairs-filter" data-val="paraphrase">Đồng nghĩa / Paraphrase (${paraphrase.length})</button>
        </div>
        ${ui.pairsTab === 'compare' ? `<input id="pairs-search-input" class="input" type="search" value="${esc(ui.pairsSearch)}" placeholder="Tìm nhanh cặp từ (VD: affect, ensure, bảo hiểm)..." aria-label="Tìm cặp từ dễ nhầm hoặc paraphrase" style="flex: 1 1 240px;" />` : ''}
      </div>
    `;

    let bodyHtml = '';
    if (ui.pairsTab === 'compare') {
      bodyHtml = `
        ${renderAudioStatusSlot()}
        <div id="pairs-grid-slot" class="pair-grid">${renderPairsGridInner()}</div>
      `;
    } else {
      if (ui.pairsQuizIndex >= ui.pairsQuizItems.length) {
        const pct = ui.pairsQuizItems.length ? Math.round((ui.pairsQuizScore / ui.pairsQuizItems.length) * 100) : 0;
        bodyHtml = `
          <div class="empty-state">
            <h2>Hoàn thành Luyện phản xạ Cặp từ: ${ui.pairsQuizScore}/${ui.pairsQuizItems.length} (${pct}%)</h2>
            <p>Các từ thuộc danh mục TOEIC bạn chọn nhầm đã được ghi nhận vào hàng đợi Từ hay sai.</p>
            <button class="btn btn-primary" type="button" data-action="pairs-quiz-restart">Làm vòng mới</button>
          </div>
        `;
      } else {
        const q = ui.pairsQuizItems[ui.pairsQuizIndex];
        const answered = ui.pairsQuizSelected !== null;
        const ok = answered && q.options[ui.pairsQuizSelected] === q.answer;
        bodyHtml = `
          <div class="question-card" style="max-width:740px; margin:0 auto;">
            <div class="question-meta">
              <span class="badge ${q.kind === 'confusable' ? 'badge-warm' : 'badge-primary'}">${q.kind === 'confusable' ? 'Từ dễ nhầm' : 'Paraphrase'} • Câu ${ui.pairsQuizIndex + 1}/${ui.pairsQuizItems.length}</span>
              <span class="badge badge-neutral">Đúng: ${ui.pairsQuizScore}</span>
            </div>
            <p class="question-stem">${esc(q.stem)}</p>
            <div class="option-list">
              ${q.options.map((opt, idx) => {
                let cls = 'option-card';
                if (answered) {
                  if (opt === q.answer) cls += ' correct';
                  else if (idx === ui.pairsQuizSelected) cls += ' wrong';
                }
                const optObj = findWordByText(opt) || { word: opt };
                return `
                  <div class="${cls}">
                    <button class="option-card-main" type="button" data-action="pairs-quiz-pick" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                      <span class="option-key">${String.fromCharCode(65 + idx)}</span>
                      <span class="option-label">${esc(opt)}</span>
                    </button>
                    <div class="option-card-ipa">
                      ${renderDualIpaRows(optObj, { compact: true, inline: true })}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            ${renderAudioStatusSlot()}
            ${answered ? `
              <div class="explanation-box ${ok ? 'is-correct' : 'is-wrong'}">
                <strong>${ok ? '✓ Chính xác!' : `✗ Chưa đúng — Đáp án: ${esc(q.answer)}`}</strong>
                <div style="margin-top:4px;">${esc(q.explain)}</div>
              </div>
              <div style="margin-top:var(--space-4); text-align:right;"><button class="btn btn-primary" type="button" data-action="pairs-quiz-next">Câu tiếp theo →</button></div>
            ` : ''}
          </div>
        `;
      }
    }

    const pairsBackTarget = ui.pairsBackView === 'mysets' ? 'mysets' : 'home';
    const pairsBackLabel = pairsBackTarget === 'mysets' ? 'Quay lại Bộ từ của tôi' : 'Quay lại Lộ trình';
    viewRoot.innerHTML = `
      <div style="margin-bottom:var(--space-4);">
        <button class="btn btn-secondary btn-sm" type="button" data-action="go-view" data-target="${pairsBackTarget}">${SVG.back} ${pairsBackLabel}</button>
      </div>

      <header class="page-header">
        <div>
          <h1>Cặp từ dễ nhầm &amp; Paraphrase TOEIC</h1>
          <p class="page-subtitle">Cặp từ dễ nhầm &amp; đồng nghĩa hay gặp trong TOEIC.</p>
        </div>
        <div class="tabs" style="margin-bottom:0;" role="tablist">
          <button class="tab-btn" type="button" role="tab" aria-selected="${ui.pairsTab === 'compare'}" data-action="pairs-tab" data-tab="compare">Thẻ so sánh</button>
          <button class="tab-btn" type="button" role="tab" aria-selected="${ui.pairsTab === 'quiz'}" data-action="pairs-tab" data-tab="quiz">Luyện phản xạ</button>
        </div>
      </header>

      ${filterBar}
      ${bodyHtml}
    `;
  }

  /* ========================================================================
     6. MY SETS (STARRED, TROUBLE/WEAK, SAVED DICTIONARY WORDS & CUSTOM SETS)
     ======================================================================== */
  function renderMySets() {
    const stats = Store.getStats();
    const customSets = (Store.getState().customSets || []).filter(s => !s.isSavedDict);
    const savedDictSet = Store.getSetById('saved-dict-words');
    const savedProg = Store.getSetProgress(savedDictSet);

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Bộ từ của tôi</h1>
          <p class="page-subtitle">Từ gắn sao, từ đã lưu và bộ từ cá nhân.</p>
        </div>
        <button class="btn btn-primary btn-sm" type="button" data-action="go-view" data-target="trouble">${SVG.target} Ôn cấp tốc Từ hay sai (${stats.troubleCount})</button>
      </header>

      <div class="sets-grid" style="margin-bottom: var(--space-6);">
        <button class="set-card" type="button" data-action="open-set" data-set="virtual-starred">
          <div class="set-card-top"><span class="badge badge-warm">Bộ thông minh</span><span class="badge badge-neutral">${stats.starredCount} từ</span></div>
          <div><h2 class="set-title">Từ đã gắn sao</h2><div class="set-title-en">Starred Words</div></div>
        </button>

        <button class="set-card" type="button" data-action="open-set" data-set="virtual-weak">
          <div class="set-card-top"><span class="badge badge-danger">Cần ưu tiên</span><span class="badge badge-neutral">${stats.troubleCount} từ</span></div>
          <div><h2 class="set-title">Từ hay sai</h2><div class="set-title-en">Trouble / Weak Words</div></div>
        </button>

        <button class="set-card" type="button" data-action="go-view" data-target="pairs">
          <div class="set-card-top"><span class="badge badge-primary">Luyện bẫy TOEIC</span><span class="badge badge-neutral">Pairs Lab</span></div>
          <div><h2 class="set-title">Cặp từ dễ nhầm &amp; Paraphrase</h2><div class="set-title-en">Confusable &amp; Synonym Pairs</div></div>
        </button>

        <button class="set-card" type="button" data-action="open-set" data-set="saved-dict-words">
          <div class="set-card-top"><span class="badge badge-primary">Từ điển Anh-Việt</span><span class="badge badge-neutral">${savedDictSet.count} từ</span></div>
          <div>
            <h2 class="set-title">Từ đã lưu từ Từ điển</h2>
            <div class="set-title-en">${savedProg.mastered}/${savedProg.total} đã thuộc</div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${savedProg.pct}%"></div></div>
        </button>

        ${customSets.map(s => {
          const p = Store.getSetProgress(s);
          return `
            <button class="set-card" type="button" data-action="open-set" data-set="${s.id}">
              <div class="set-card-top"><span class="badge badge-primary">Bộ tự tạo</span><span class="badge badge-neutral">${s.count} từ</span></div>
              <div><h2 class="set-title">${esc(s.title)}</h2><div class="set-title-en">${p.mastered}/${p.total} đã thuộc</div></div>
              <div class="progress-track"><div class="progress-fill" style="width:${p.pct}%"></div></div>
            </button>
          `;
        }).join('')}
      </div>

      <section class="card">
        <h2>Tạo bộ từ mới nhanh (Paste từ ghi chú)</h2>
        <p class="page-subtitle" style="margin-bottom:var(--space-3);">Mỗi dòng: <code>từ | nghĩa</code> hoặc <code>từ | /IPA/ | nghĩa</code></p>
        <form id="create-set-form" style="display:grid; gap:var(--space-3);">
          <input id="new-set-title" class="input" type="text" placeholder="Tên bộ từ (VD: Từ vựng Part 7 đề ETS)" aria-label="Tên bộ từ mới" required />
          <textarea id="new-set-lines" class="textarea" aria-label="Danh sách từ vựng" placeholder="Stipulate | /ˈstɪp.jə.leɪt/ | Quy định rõ trong hợp đồng&#10;Expedite | /ˈek.spə.daɪt/ | Đẩy nhanh tiến độ&#10;Discrepancy | /dɪˈskrep.ən.si/ | Sự chênh lệch số liệu" required></textarea>
          <div><button class="btn btn-primary" type="submit">Tạo bộ từ &amp; Học ngay</button></div>
        </form>
      </section>
    `;
  }

  /* ========================================================================
     7. GLOBAL SPACED REPETITION (DUE TOPIC OVERVIEW)
     ======================================================================== */
  function initGlobalSRS() {
    resetSrsSessionMeta();
  }

  function renderGlobalSRS() {
    const stats = Store.getStats();
    const summaries = typeof Store.getDueTopicSummaries === 'function' ? Store.getDueTopicSummaries() : [];
    const headerBadge = summaries.length > 0
      ? `${stats.dueCount} từ đến hạn • ${summaries.length} chủ đề`
      : '0 từ đến hạn';

    let bodyHtml = '';
    if (!summaries.length) {
      const todayPending = typeof Store.getSrsForecast === 'function'
        ? (Store.getSrsForecast(1)[0]?.count || 0)
        : 0;
      bodyHtml = `
        <div class="empty-state srs-complete-card" style="margin-bottom: var(--space-5);">
          <h2>Chưa có từ nào đến hạn ngay lúc này</h2>
          <p>${todayPending > 0
            ? `Hiện có <strong>${todayPending} thẻ</strong> sẽ đến hạn ôn lại sau vài phút/giờ nữa trong hôm nay (xem biểu đồ bên dưới).`
            : 'Học thẻ mới ở từng chủ đề và chấm 1 trong 4 mức chưa thuộc (<strong>Again / Hard / Good / Easy</strong>) để hệ thống tự xếp lịch ôn.'}</p>
          ${renderSrsForecastChartHtml()}
          <div class="srs-complete-actions">
            <button class="btn btn-primary" type="button" data-action="go-view" data-target="home">Về Lộ trình 44 Chủ đề</button>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="sets-grid" style="margin-bottom: var(--space-5);">
          ${summaries.map(item => {
            const s = item.set;
            const catLabel = s.isSavedDict
              ? 'Từ điển đã lưu'
              : s.isCustom
              ? 'Bộ tự tạo'
              : `CHỦ ĐỀ ${String(s.index).padStart(2, '0')}`;
            return `
              <button class="set-card srs-due-card" type="button" data-action="srs-open-topic" data-set="${esc(s.id)}">
                <div class="set-card-top">
                  <span class="set-num">${esc(catLabel)}</span>
                  <span class="badge badge-danger">${item.dueCount} từ đến hạn</span>
                </div>
                <div>
                  <h3 class="set-title">${esc(s.title)}</h3>
                  ${s.titleEn ? `<div class="set-title-en">${esc(s.titleEn)}</div>` : ''}
                </div>
                <div class="srs-due-meta">
                  <span>${item.totalLearning} từ đang học (4 mức SRS)</span>
                  <span class="srs-due-cta">Ôn ngay →</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
        ${renderSrsForecastChartHtml()}
      `;
    }

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Ôn tập ngắt quãng — SRS (5 mức)</h1>
          <p class="page-subtitle">Tổng hợp các chủ đề đang có từ đến hạn (4 mức chưa thuộc).</p>
        </div>
        <span class="badge badge-primary">${esc(headerBadge)}</span>
      </header>

      ${bodyHtml}
    `;
  }

  /* ========================================================================
     8. SETTINGS & CACHE MANAGEMENT
     ======================================================================== */
  function renderSettings() {
    const state = Store.getState();
    const s = state.settings;
    const audioCacheStats = Store.getAudioCacheStats ? Store.getAudioCacheStats() : { count: 0, verifiedHumanCount: 0 };
    const dictCacheStats = Dictionary?.getCacheStats ? Dictionary.getCacheStats() : { count: 0, bytes: 0 };

    viewRoot.innerHTML = `
      <header class="page-header">
        <div>
          <h1>Cài đặt</h1>
          <p class="page-subtitle">Đồng bộ, giọng đọc và dữ liệu học tập.</p>
        </div>
      </header>

      ${renderCloudSyncCard()}

      <div class="grid-2">
        <section class="card">
          <h2>Học tập &amp; Giọng đọc</h2>
          <div style="display:grid; gap:var(--space-3);">
            <label>Mục tiêu từ thuộc / ngày
              <input id="daily-goal-input" class="input" type="number" min="1" max="200" step="1" value="${state.dailyGoal}" style="width:100%; margin-top:6px;" />
            </label>
            <label>Giọng đọc
              <select id="accent-select" class="select" style="width:100%; margin-top:6px;">
                <option value="en-US" ${s.ttsAccent === 'en-US' ? 'selected' : ''}>Anh - Mỹ (US)</option>
                <option value="en-GB" ${s.ttsAccent === 'en-GB' ? 'selected' : ''}>Anh - Anh (UK)</option>
              </select>
            </label>
            <label>Tốc độ
              <select id="rate-select" class="select" style="width:100%; margin-top:6px;">
                <option value="0.85" ${s.ttsRate === 0.85 ? 'selected' : ''}>0.85x (Chậm)</option>
                <option value="1" ${s.ttsRate === 1 ? 'selected' : ''}>1.0x (Chuẩn)</option>
                <option value="1.15" ${s.ttsRate === 1.15 ? 'selected' : ''}>1.15x (Nhanh)</option>
              </select>
            </label>
            <div style="display:flex; gap:var(--space-2); margin-top:var(--space-1); flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" type="button" data-action="save-goal">Lưu</button>
              <button class="btn btn-secondary btn-sm" type="button" data-action="toggle-theme">Sáng / Tối</button>
            </div>
          </div>
        </section>

        <section class="card">
          <h2>Chấm phát âm AI</h2>
          <label class="settings-toggle-row settings-checkbox-label" style="margin-bottom:var(--space-3);">
            <input id="use-browser-phoneme-toggle" type="checkbox" ${s.useBrowserPhonemeModel !== false ? 'checked' : ''} />
            <div>
              <strong>ONNX trên trình duyệt</strong>
              <div class="mini-label">Miễn phí, tự dùng IPA cục bộ khi ngoại tuyến.</div>
            </div>
          </label>
          ${renderAiEngineSlot()}
          <label style="display:block; margin-top:var(--space-3);">Gemini API Key <span class="mini-label">(tùy chọn · chỉ lưu trên máy này)</span>
            <input id="gemini-key-input" class="input" type="password" aria-label="Gemini API Key" placeholder="Dán key..." value="${esc(s.geminiApiKey || '')}" style="width:100%; margin:6px 0 var(--space-2);" />
          </label>
          <div style="display:flex; gap:var(--space-2); flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" type="button" data-action="save-ai-key">Lưu</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="clear-ai-key">Xóa</button>
          </div>
        </section>
      </div>

      <section class="card" style="margin-top:var(--space-4);">
        <div class="settings-data-head">
          <h2 style="margin:0;">Dữ liệu &amp; Bộ nhớ</h2>
          <div class="settings-meta-row">
            <span class="badge badge-neutral">Audio: ${audioCacheStats.count} từ (${audioCacheStats.verifiedHumanCount} giọng thật)</span>
            <span class="badge badge-neutral">Từ điển: ${dictCacheStats.count} từ (${Math.round((dictCacheStats.bytes || 0) / 1024)} KB)</span>
          </div>
        </div>
        <div class="toolbar" style="margin:var(--space-3) 0 0;">
          <button class="btn btn-secondary btn-sm" type="button" data-action="export-data">Xuất JSON</button>
          <label class="btn btn-secondary btn-sm" for="import-file-input" tabindex="0" role="button" data-action="trigger-import-file" style="cursor:pointer;">Nhập JSON</label>
          <input id="import-file-input" type="file" accept="application/json" hidden />
          <button class="btn btn-secondary btn-sm" type="button" data-action="clear-dict-cache">Xóa cache</button>
          <button class="btn btn-danger btn-sm" type="button" data-action="reset-data">Đặt lại tiến độ</button>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     FLOATING QUICK DICTIONARY DRAWER (#dict-drawer)
     ======================================================================== */
  let dictDrawerReqId = 0;
  async function lookupInDictDrawer(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q || !Dictionary || typeof Dictionary.lookup !== 'function') return;
    const reqId = ++dictDrawerReqId;
    ui.dictDrawerOnlineQuery = q;
    ui.dictDrawerOnlineLoading = true;
    ui.dictDrawerOnlineResult = null;
    renderDictionary(dictInput ? dictInput.value : q);
    try {
      const res = await Dictionary.lookup(q);
      if (reqId === dictDrawerReqId) {
        ui.dictDrawerOnlineResult = res;
      }
    } catch (_) {
      if (reqId === dictDrawerReqId) {
        ui.dictDrawerOnlineResult = { status: 'offline-miss', query: q };
      }
    } finally {
      if (reqId === dictDrawerReqId) {
        ui.dictDrawerOnlineLoading = false;
        renderDictionary(dictInput ? dictInput.value : q);
      }
    }
  }

  function renderDictionary(query) {
    const rawQ = String(query || '').trim();
    if (rawQ.toLowerCase() !== String(ui.dictDrawerOnlineQuery || '').trim().toLowerCase()) {
      ui.dictDrawerOnlineResult = null;
      ui.dictDrawerOnlineLoading = false;
    }

    const matches = rawQ && Dictionary?.searchLocal
      ? Dictionary.searchLocal(rawQ, 20)
      : Store.getAllWords().slice(0, 12).map(w => ({
          id: w.id, word: w.word, pos: w.pos, ipa: w.ipa, ipaUS: w.ipaUS || w.ipa, ipaUK: w.ipaUK || '', meaning: w.meaning, topicVi: w.topicVi || w.topic
        }));

    const hasExactMatch = rawQ && matches.some(m => String(m.word || '').trim().toLowerCase() === rawQ.toLowerCase());

    const fullCta = rawQ ? `
      <div style="display:grid; gap:6px;">
        <button class="btn btn-primary btn-sm dict-cta-btn" type="button" style="width:100%;" data-dict-full-lookup="${esc(rawQ)}">
          ${SVG.search} <span class="dict-cta-label">Tra đầy đủ “${esc(rawQ)}”</span> <span aria-hidden="true">→</span>
        </button>
        ${!hasExactMatch ? `
          <button class="btn btn-secondary btn-sm dict-cta-btn" type="button" style="width:100%;" data-dict-drawer-lookup="${esc(rawQ)}" ${ui.dictDrawerOnlineLoading ? 'disabled' : ''}>
            <span class="dict-cta-label">${ui.dictDrawerOnlineLoading ? 'Đang tra nghĩa Việt & IPA...' : `Tra nhanh “${esc(rawQ)}” tại đây`}</span>
          </button>
        ` : ''}
      </div>
    ` : '';

    let onlinePreviewHtml = '';
    const onRes = ui.dictDrawerOnlineResult;
    if (rawQ && onRes && onRes.word) {
      const savedOnline = Store.isDictionaryWordSaved ? Store.isDictionaryWordSaved(onRes.word) : false;
      const firstPos = onRes.toeicMatch?.pos || onRes.meanings?.[0]?.partOfSpeech || '';
      const viMeaning = onRes.viMeaning || onRes.toeicMatch?.meaning || '';
      const engDef = onRes.meanings?.[0]?.definitions?.[0]?.definition || '';
      onlinePreviewHtml = `
        <div class="dict-item is-online-preview">
          <div style="min-width:0; flex:1 1 auto;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong>${esc(onRes.word)}</strong>
              ${firstPos ? `<span class="badge badge-neutral">${esc(firstPos)}</span>` : ''}
              <span class="badge badge-primary">Tra trực tuyến</span>
            </div>
            ${renderDualIpaRows(
              { word: onRes.word, pos: firstPos, ipaUS: onRes.ipaUS || onRes.ipaUs, ipaUK: onRes.ipaUK || onRes.ipaUk },
              { compact: true, useDictAction: true, audioUs: onRes.audioUs || '', audioUk: onRes.audioUk || '', showSourceBadges: true }
            )}
            ${viMeaning ? `<div class="dict-drawer-vi">${esc(viMeaning)}</div>` : ''}
            ${engDef && engDef !== viMeaning ? `<div style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">${esc(engDef)}</div>` : ''}
          </div>
          <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
            <button class="btn btn-ghost btn-sm btn-compact" type="button" style="color:${savedOnline ? 'var(--accent-primary)' : 'var(--text-muted)'};" data-dict-save-online="true" aria-label="${savedOnline ? 'Bỏ lưu khỏi Bộ từ' : 'Lưu vào Bộ từ của tôi'}">${SVG.bookmark(savedOnline)}</button>
          </div>
        </div>
      `;
    } else if (rawQ && onRes && (onRes.status === 'offline-miss' || onRes.status === 'not-found')) {
      onlinePreviewHtml = `
        <div class="dict-item">
          <span class="mini-label">${onRes.status === 'offline-miss' ? 'Đang ngoại tuyến hoặc không kết nối được API từ điển.' : `Không tìm thấy từ “${esc(rawQ)}”.`}</span>
        </div>
      `;
    }

    const listHtml = matches.length ? matches.map(w => {
      const saved = Store.isDictionaryWordSaved ? Store.isDictionaryWordSaved(w.word) : false;
      return `
        <div class="dict-item">
          <div style="min-width:0; flex:1 1 auto;">
            <div style="font-weight:700;">${esc(w.word)} ${w.pos ? `<span class="badge badge-neutral">(${esc(w.pos)})</span>` : ''}</div>
            ${renderDualIpaRows(w, { compact: true })}
            <div class="dict-drawer-vi">${esc(w.viMeaning || w.meaning)}</div>
            <div style="font-size:0.75rem; color:var(--text-muted);">${esc(w.topicVi || '')}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
            <button class="btn btn-ghost btn-sm btn-compact" type="button" style="color:${saved ? 'var(--accent-primary)' : 'var(--text-muted)'};" data-dict-save-word="${esc(w.word)}" data-pos="${esc(w.pos || '')}" data-ipa="${esc(w.ipaUS || w.ipa || '')}" data-ipauk="${esc(w.ipaUK || '')}" data-meaning="${esc(w.viMeaning || w.meaning || '')}" aria-label="${saved ? 'Bỏ lưu khỏi Bộ từ' : 'Lưu vào Bộ từ của tôi'}">${SVG.bookmark(saved)}</button>
          </div>
        </div>
      `;
    }).join('') : (!onlinePreviewHtml ? `<p class="mini-label" style="text-align:center;">Không có sẵn — nhấn Enter để tra mở rộng.</p>` : '');

    dictResults.innerHTML = fullCta + onlinePreviewHtml + listHtml;
  }

  function isElementVisible(el) {
    return Boolean(el && el.getClientRects && el.getClientRects().length > 0 && window.getComputedStyle(el).visibility !== 'hidden');
  }

  function setDictOpen(open, triggerEl = null) {
    if (open && triggerEl) lastDictTrigger = triggerEl;
    dictDrawer.hidden = !open;
    if (dictPill) dictPill.setAttribute('aria-expanded', String(open));
    if (mobileDictBtn) mobileDictBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      clearAudioStatus();
      renderDictionary(dictInput.value);
      dictInput.focus();
    } else {
      const target = lastDictTrigger;
      lastDictTrigger = null;
      if (isElementVisible(target)) target.focus();
      else if (isElementVisible(mobileDictBtn)) mobileDictBtn.focus();
      else if (isElementVisible(dictPill)) dictPill.focus();
    }
  }

  if (dictPill) dictPill.addEventListener('click', () => setDictOpen(dictDrawer.hidden, dictPill));
  if (mobileDictBtn) mobileDictBtn.addEventListener('click', () => setDictOpen(dictDrawer.hidden, mobileDictBtn));
  if (dictClose) dictClose.addEventListener('click', () => setDictOpen(false));
  if (dictInput) {
    dictInput.addEventListener('input', () => {
      clearAudioStatus();
      renderDictionary(dictInput.value);
    });
    dictInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const q = dictInput.value.trim();
        if (q) {
          e.preventDefault();
          setDictOpen(false);
          openFullDictionary(q);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setDictOpen(false);
      }
    });
  }
  if (dictDrawer) {
    dictDrawer.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDictOpen(false);
      }
    });
  }
  function syncActiveSetCardsAfterMutation(setId) {
    if (ui.view !== 'set' || ui.activeSetId !== setId) return;
    const setObj = Store.getSetById(setId);
    if (!setObj) return;
    if (ui.setMode === 'overview') {
      const prevLen = (ui.fcWords || []).length;
      ui.fcWords = setId === 'saved-dict-words'
        ? getOverviewWordsForSet(setObj).words
        : [...setObj.words];
      if (ui.fcWords.length > prevLen && ui.fcBatchDone) {
        ui.fcBatchDone = false;
        ui.fcIndex = 0;
      } else {
        ui.fcIndex = ui.fcWords.length ? Math.min(ui.fcIndex, ui.fcWords.length - 1) : 0;
      }
    } else if (ui.setMode === 'srs') {
      const wasComplete = ui.fcIndex >= (ui.fcWords || []).length;
      const validSetIds = new Set((setObj.words || []).map(w => w && w.id).filter(Boolean));
      ui.fcWords = (ui.fcWords || []).filter(w => w && validSetIds.has(w.id));
      ui.fcIndex = wasComplete
        ? ui.fcWords.length
        : (ui.fcWords.length ? Math.min(ui.fcIndex, ui.fcWords.length - 1) : 0);
    } else {
      return;
    }
    ui.fcFlipped = false;
    ui.fcMicResult = null;
  }

  if (dictResults) {
    dictResults.addEventListener('click', async e => {
      const fullBtn = e.target.closest('[data-dict-full-lookup]');
      if (fullBtn) {
        const q = fullBtn.dataset.dictFullLookup;
        setDictOpen(false);
        openFullDictionary(q);
        return;
      }
      const inlineBtn = e.target.closest('[data-dict-drawer-lookup]');
      if (inlineBtn) {
        await lookupInDictDrawer(inlineBtn.dataset.dictDrawerLookup);
        return;
      }
      const accentBtn = e.target.closest('[data-action="speak-accent"]');
      if (accentBtn) {
        e.stopPropagation();
        await speakEntry(accentBtn.dataset.text, {
          accent: accentBtn.dataset.accent || 'en-US',
          ipaAccent: accentBtn.dataset.ipaAccent || '',
          pos: accentBtn.dataset.pos || '',
          ipa: accentBtn.dataset.ipa || ''
        });
        return;
      }
      const dictAccentBtn = e.target.closest('[data-action="dict-play-accent"]');
      if (dictAccentBtn) {
        e.stopPropagation();
        await playDictionaryAudio(
          dictAccentBtn.dataset.word,
          dictAccentBtn.dataset.accent,
          dictAccentBtn.dataset.url,
          dictAccentBtn.dataset.pos,
          dictAccentBtn.dataset.ipa
        );
        return;
      }
      const spk = e.target.closest('[data-dict-speak]');
      if (spk) {
        await speakEntry(spk.dataset.dictSpeak, { pos: spk.dataset.pos || '', ipa: spk.dataset.ipa || '' });
        return;
      }
      const saveOnlineBtn = e.target.closest('[data-dict-save-online]');
      if (saveOnlineBtn && ui.dictDrawerOnlineResult && ui.dictDrawerOnlineResult.word) {
        const entry = ui.dictDrawerOnlineResult;
        if (Store.isDictionaryWordSaved(entry.word)) {
          Store.removeSavedDictionaryWord(entry.word);
          showToast(`Đã xóa "${entry.word}" khỏi Bộ từ đã lưu.`);
        } else {
          Store.saveDictionaryWord(entry);
          showToast(`Đã lưu "${entry.word}" vào Bộ từ của tôi!`);
        }
        syncActiveSetCardsAfterMutation('saved-dict-words');
        renderDictionary(dictInput.value);
        render();
        return;
      }
      const saveBtn = e.target.closest('[data-dict-save-word]');
      if (saveBtn) {
        const wText = saveBtn.dataset.dictSaveWord;
        if (Store.isDictionaryWordSaved(wText)) {
          Store.removeSavedDictionaryWord(wText);
          showToast(`Đã xóa "${wText}" khỏi Bộ từ đã lưu.`);
        } else {
          Store.saveDictionaryWord({
            word: wText,
            pos: saveBtn.dataset.pos || '',
            ipaUs: saveBtn.dataset.ipa || '',
            ipaUk: saveBtn.dataset.ipauk || '',
            viMeaning: saveBtn.dataset.meaning || '',
            meaning: saveBtn.dataset.meaning || ''
          });
          showToast(`Đã lưu "${wText}" vào Bộ từ của tôi!`);
        }
        syncActiveSetCardsAfterMutation('saved-dict-words');
        renderDictionary(dictInput.value);
        render();
      }
    });
  }

  /* ========================================================================
     MAIN RENDER & EVENT HANDLERS
     ======================================================================== */
  function render(opts = {}) {
    const forceScrollTop = Boolean(opts && opts.scrollTop === true);
    const nextViewKey = `${ui.view}:${ui.view === 'set' ? `${ui.activeSetId}:${ui.setMode}` : ''}`;
    const sameView = !forceScrollTop && ui._lastRenderedViewKey === nextViewKey;
    const prevScrollY = sameView ? (window.scrollY || window.pageYOffset || 0) : 0;
    const prevModeBarScrollLeft = sameView ? (viewRoot.querySelector('.mode-bar-grouped')?.scrollLeft ?? null) : null;
    ui._lastRenderedViewKey = nextViewKey;

    updateChrome();
    if (ui.view === 'home') renderHome();
    else if (ui.view === 'set') renderSetWorkspace();
    else if (ui.view === 'dictionary') renderFullDictionary();
    else if (ui.view === 'speaking-studio') renderSpeakingStudio();
    else if (ui.view === 'mysets') renderMySets();
    else if (ui.view === 'srs') renderGlobalSRS();
    else if (ui.view === 'pairs') renderPairsLab();
    else if (ui.view === 'trouble') renderTroubleDrill();
    else if (ui.view === 'settings') renderSettings();

    if (forceScrollTop) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (sameView) {
      if (prevModeBarScrollLeft !== null) {
        const nextModeBar = viewRoot.querySelector('.mode-bar-grouped');
        if (nextModeBar) nextModeBar.scrollLeft = prevModeBarScrollLeft;
      }
      if (prevScrollY > 0 && Math.abs((window.scrollY || window.pageYOffset || 0) - prevScrollY) > 2) {
        window.scrollTo({ top: prevScrollY, behavior: 'auto' });
      }
    }
  }

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  if (mobileSettingsBtn) {
    mobileSettingsBtn.addEventListener('click', () => navigate('settings'));
  }
  if (sidebarSyncBtn) {
    sidebarSyncBtn.addEventListener('click', () => navigate('settings'));
  }

  function toggleThemePreference() {
    const next = Store.getState().settings.theme === 'dark' ? 'light' : 'dark';
    Store.updateSettings({ theme: next });
    applyTheme();
  }

  if (themeBtn) themeBtn.addEventListener('click', toggleThemePreference);
  if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', toggleThemePreference);

  viewRoot.addEventListener('click', async e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;

    if (act === 'open-set') { openSet(btn.dataset.set, 'overview'); return; }
    if (act === 'open-set-speaking') { openSet(btn.dataset.set, 'speaking'); return; }
    if (act === 'srs-open-topic') { openSet(btn.dataset.set, 'srs', { fromGlobalSrs: true }); return; }
    if (act === 'back-home') { navigate('home'); return; }
    if (act === 'go-view') {
      navigate(btn.dataset.target);
      return;
    }
    if (act === 'lookup-in-dict') {
      openFullDictionary(btn.dataset.query || '');
      return;
    }
    if (act === 'home-cat') { ui.homeCategory = btn.dataset.cat; render(); return; }
    if (act === 'set-mode') {
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) {
        initSetMode(setObj, btn.dataset.mode);
        render();
      }
      return;
    }

    if (act === 'speak-accent') {
      e.stopPropagation();
      let speakText = btn.dataset.text;
      let speakPos = btn.dataset.pos || '';
      let speakIpa = btn.dataset.ipa || '';
      if (ui.view === 'speaking-studio' && btn.closest('#studio-dual-ipa')) {
        const ta = document.getElementById('custom-spk-input');
        const liveTxt = (ta ? ta.value : ui.customSpkText).trim();
        if (liveTxt) {
          if (liveTxt !== speakText) {
            speakPos = '';
            speakIpa = '';
          }
          ui.customSpkText = liveTxt;
          speakText = liveTxt;
        }
      }
      await speakEntry(speakText, {
        accent: btn.dataset.accent || 'en-US',
        ipaAccent: btn.dataset.ipaAccent || '',
        pos: speakPos,
        ipa: speakIpa
      });
      return;
    }
    if (act === 'speak-word') {
      e.stopPropagation();
      await speakEntry(btn.dataset.text, {
        pos: btn.dataset.pos || '',
        ipa: btn.dataset.ipa || ''
      });
      return;
    }
    if (act === 'speak-slow') {
      e.stopPropagation();
      await speakEntry(btn.dataset.text, {
        pos: btn.dataset.pos || '',
        ipa: btn.dataset.ipa || '',
        rate: 0.72
      });
      return;
    }
    if (act === 'stop-audio') { stopAllAudio(); render(); return; }

    // Full Dictionary Actions
    if (act === 'dict-play-accent') {
      e.stopPropagation();
      await playDictionaryAudio(btn.dataset.word, btn.dataset.accent, btn.dataset.url, btn.dataset.pos, btn.dataset.ipa);
      return;
    }
    if (act === 'dict-toggle-save') {
      const entry = ui.fullDictResult;
      if (!entry || !entry.word) return;
      if (Store.isDictionaryWordSaved(entry.word)) {
        Store.removeSavedDictionaryWord(entry.word);
        entry.isSaved = false;
        showToast(`Đã bỏ lưu "${entry.word}" khỏi Bộ từ của tôi.`);
      } else {
        Store.saveDictionaryWord(entry);
        entry.isSaved = true;
        showToast(`Đã lưu "${entry.word}" vào Bộ từ của tôi!`);
      }
      render();
      return;
    }
    if (act === 'dict-mic') {
      e.stopPropagation();
      const entry = ui.fullDictResult;
      const targetWord = btn.dataset.word || entry?.word || '';
      if (!targetWord) return;
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.dictMicWord = targetWord;
      ui.dictMicRecording = true;
      ui.dictMicGrading = false;
      ui.dictMicResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('dict'));
        if (sess !== micSessionId) return;
        ui.dictMicRecording = false;
        ui.dictMicGrading = true;
        render();
        const knownIpa = entry?.ipaUS || entry?.ipaUs || entry?.toeicMatch?.ipa || '';
        const resolved = await AI.resolvePhraseIPA(targetWord, knownIpa);
        if (sess !== micSessionId) return;
        const report = await AI.gradePronunciation(targetWord, rec, resolved);
        if (sess !== micSessionId) return;
        ui.dictMicResult = report;
        const matchedWord = entry?.toeicMatch || findWordByText(targetWord);
        recordPronunciationOutcome(targetWord, report, matchedWord?.id, { resolveThreshold: 80 });
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.dictMicRecording = false;
        ui.dictMicGrading = false;
        render();
      }
      return;
    }
    if (act === 'remove-saved-dict-word') {
      e.stopPropagation();
      const wText = btn.dataset.word;
      if (Store.removeSavedDictionaryWord(wText)) {
        showToast(`Đã xóa "${wText}" khỏi Bộ từ đã lưu.`);
        syncActiveSetCardsAfterMutation('saved-dict-words');
        render();
      }
      return;
    }

    // Family preview in Flashcard
    if (act === 'preview-family') {
      e.stopPropagation();
      const peer = getWordById(btn.dataset.id);
      if (peer) {
        ui.fcFamilyPreview = ui.fcFamilyPreview?.id === peer.id ? null : peer;
        render();
      }
      return;
    }
    if (act === 'close-family-preview') {
      e.stopPropagation();
      ui.fcFamilyPreview = null;
      render();
      return;
    }
    if (act === 'jump-fc-word') {
      e.stopPropagation();
      const targetIdx = ui.fcWords.findIndex(w => w.id === btn.dataset.id);
      if (targetIdx >= 0) {
        ui.fcIndex = targetIdx;
        ui.fcFlipped = false;
        ui.fcMicResult = null;
        ui.fcFamilyPreview = null;
        render();
        const jumped = ui.fcWords[ui.fcIndex];
        if (jumped) speakUS(jumped.word, { pos: jumped.pos || '', ipa: jumped.ipaUS || jumped.ipa || '' });
      }
      return;
    }

    if (act === 'load-phoneme-model') {
      if (Store.getState().settings.useBrowserPhonemeModel === false) {
        Store.updateSettings({ useBrowserPhonemeModel: true });
      }
      if (typeof AI.initPhonemeModel === 'function') {
        const res = await AI.initPhonemeModel();
        ui.phonemeModelStatus = res;
        syncAiEngineBars();
        if (res?.message) showToast(res.message);
      }
      return;
    }

    if (act === 'list-preview-family') {
      e.stopPropagation();
      const parentId = btn.dataset.parent;
      const peerId = btn.dataset.id;
      if (ui.listFamilyPreview && ui.listFamilyPreview.parentId === parentId && ui.listFamilyPreview.peerId === peerId) {
        ui.listFamilyPreview = null;
      } else {
        ui.listFamilyPreview = { parentId, peerId };
      }
      render();
      return;
    }
    if (act === 'close-list-family') {
      e.stopPropagation();
      ui.listFamilyPreview = null;
      render();
      return;
    }
    if (act === 'toggle-mastered') {
      e.stopPropagation();
      const mastered = Store.toggleMastered(btn.dataset.id);
      showToast(mastered ? 'Đã đánh dấu từ này là Đã thuộc!' : 'Đã chuyển về Đang học.');
      syncActiveSetCardsAfterMutation('virtual-weak');
      render();
      return;
    }
    if (act === 'toggle-fav') {
      e.stopPropagation();
      const fav = Store.toggleFavorite(btn.dataset.id);
      showToast(fav ? 'Đã gắn sao từ này.' : 'Đã bỏ sao.');
      syncActiveSetCardsAfterMutation('virtual-starred');
      render();
      return;
    }

    // Flashcard controls
    if (act === 'fc-flip') {
      if (
        e.target.closest('.fc-enrichment') ||
        e.target.closest('.fc-family-chip') ||
        e.target.closest('.fc-family-preview') ||
        e.target.closest('.dual-ipa-play') ||
        e.target.closest('.compact-pron-card') ||
        e.target.closest('.fc-mic-row') ||
        e.target.closest('.mic-meter-box') ||
        e.target.closest('.mic-grading-box') ||
        e.target.closest('button') ||
        e.target.closest('audio')
      ) return;
      flipActiveFlashcard();
      return;
    }
    if (act === 'fc-prev') {
      if (!ui.fcWords.length) return;
      stopAnyActiveMic();
      clearAutoPlay();
      clearAudioStatus();
      ui.fcIndex = (ui.fcIndex - 1 + ui.fcWords.length) % ui.fcWords.length;
      ui.fcFlipped = false; ui.fcMicResult = null; ui.fcFamilyPreview = null; render();
      const c = ui.fcWords[ui.fcIndex];
      if (c) speakUS(c.word, { pos: c.pos || '', ipa: c.ipaUS || c.ipa || '' });
      return;
    }
    if (act === 'fc-next') {
      if (!ui.fcWords.length) return;
      stopAnyActiveMic();
      clearAutoPlay();
      clearAudioStatus();
      ui.fcIndex = (ui.fcIndex + 1) % ui.fcWords.length;
      ui.fcFlipped = false; ui.fcMicResult = null; ui.fcFamilyPreview = null; render();
      const c = ui.fcWords[ui.fcIndex];
      if (c) speakUS(c.word, { pos: c.pos || '', ipa: c.ipaUS || c.ipa || '' });
      return;
    }
    if (act === 'fc-shuffle') {
      stopAnyActiveMic();
      clearAutoPlay();
      clearAudioStatus();
      ui.fcWords = shuffleArr(ui.fcWords);
      ui.fcIndex = 0; ui.fcFlipped = false; ui.fcMicResult = null; ui.fcFamilyPreview = null;
      showToast('Đã trộn thứ tự thẻ.');
      render();
      const c = ui.fcWords[0];
      if (c) speakUS(c.word, { pos: c.pos || '', ipa: c.ipaUS || c.ipa || '' });
      return;
    }
    if (act === 'fc-autoplay') {
      if (ui.fcAutoPlay) { clearAutoPlay(); render(); return; }
      ui.fcAutoPlay = true;
      render();
      const step = () => {
        if (!ui.fcAutoPlay || !ui.fcWords.length) return;
        const card = ui.fcWords[ui.fcIndex];
        speakUS(card.word, { pos: card.pos || '', ipa: card.ipaUS || card.ipa || '' });
        autoPlayTimer = setTimeout(() => {
          if (!ui.fcAutoPlay) return;
          flipActiveFlashcard(true);
          autoPlayTimer = setTimeout(() => {
            if (!ui.fcAutoPlay) return;
            clearAudioStatus();
            ui.fcIndex = (ui.fcIndex + 1) % ui.fcWords.length;
            ui.fcFlipped = false;
            ui.fcMicResult = null;
            ui.fcFamilyPreview = null;
            render();
            step();
          }, 2200);
        }, 1600);
      };
      step();
      return;
    }
    if (act === 'fc-mic') {
      e.stopPropagation();
      const card = ui.fcWords[ui.fcIndex] || getWordById(btn.dataset.id);
      const targetWord = btn.dataset.word || card?.word || '';
      if (!targetWord) return;
      clearAutoPlay();
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.fcRecording = true;
      ui.fcGrading = false;
      ui.fcMicResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('fc'));
        if (sess !== micSessionId) return;
        ui.fcRecording = false;
        ui.fcGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(targetWord, card?.ipa || card?.ipaUS || '');
        if (sess !== micSessionId) return;
        const report = await AI.gradePronunciation(targetWord, rec, resolved);
        if (sess !== micSessionId) return;
        ui.fcMicResult = report;
        recordPronunciationOutcome(targetWord, report, card?.id, { resolveThreshold: 80 });
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.fcRecording = false;
        ui.fcGrading = false;
        render();
      }
      return;
    }
    if (act === 'list-mic') {
      e.stopPropagation();
      const wordId = btn.dataset.id;
      const activeSet = Store.getSetById(ui.activeSetId);
      const wordObj = (activeSet?.words || []).find(x => x.id === wordId) || getWordById(wordId);
      const targetWord = btn.dataset.word || wordObj?.word || '';
      if (!targetWord) return;
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.listMicWordId = wordId || targetWord;
      ui.listMicRecording = true;
      ui.listMicGrading = false;
      ui.listMicResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('list'));
        if (sess !== micSessionId) return;
        ui.listMicRecording = false;
        ui.listMicGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(targetWord, wordObj?.ipa || wordObj?.ipaUS || '');
        if (sess !== micSessionId) return;
        const report = await AI.gradePronunciation(targetWord, rec, resolved);
        if (sess !== micSessionId) return;
        ui.listMicResult = report;
        recordPronunciationOutcome(targetWord, report, wordObj?.id, { resolveThreshold: 80 });
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.listMicRecording = false;
        ui.listMicGrading = false;
        render();
      }
      return;
    }
    if (act === 'srs-reveal') {
      flipActiveFlashcard(true);
      return;
    }
    if (act === 'srs-undo') {
      undoLastSrsRating();
      return;
    }
    if (act === 'fc-undo') {
      undoLastFlashcardRating();
      return;
    }
    if (act === 'fc-scope') {
      const setObj = Store.getSetById(ui.activeSetId);
      const nextScope = btn.dataset.scope;
      if (setObj && (nextScope === 'today' || nextScope === 'all')) {
        ui.fcScope = nextScope;
        initSetMode(setObj, 'overview');
        render();
      }
      return;
    }
    if (act === 'fc-advance-batch') {
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj && typeof Store.advanceDailyBatch === 'function') {
        const res = Store.advanceDailyBatch(setObj);
        ui.fcScope = res.words.length ? 'today' : 'all';
        initSetMode(setObj, 'overview');
        showToast(res.words.length ? `Đã mở lô mới (${res.words.length} từ chưa học)!` : 'Bạn đã học hết toàn bộ từ chưa học trong chủ đề này.');
        render();
      }
      return;
    }
    if (act === 'srs-prompt-mode') {
      const nextMode = btn.dataset.mode;
      if (['en-vi', 'vi-en', 'audio'].includes(nextMode)) {
        stopAnyActiveMic();
        clearAudioStatus();
        Store.updateSettings({ srsPromptMode: nextMode });
        ui.fcFlipped = false;
        ui.fcMicResult = null;
        ui.fcFamilyPreview = null;
        render();
        autoSpeakSrsCardFront(ui.fcWords[ui.fcIndex]);
      }
      return;
    }
    if (act === 'fc-rate') {
      rateCurrentCard(btn.dataset.quality);
      return;
    }
    if (act === 'fc-restart') {
      clearAudioStatus();
      if (ui.view === 'srs') initGlobalSRS();
      else {
        const setObj = Store.getSetById(ui.activeSetId);
        if (setObj) initSetMode(setObj, ui.setMode === 'srs' ? 'srs' : 'overview');
      }
      render();
      return;
    }

    if (act === 'list-filter') { ui.listFilter = btn.dataset.val; render(); return; }

    // Context & Phrase Practice
    if (act === 'ctx-tab') {
      clearAudioStatus();
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) initContextSession(getLearningWordsForSet(setObj), btn.dataset.tab, false, setObj.words);
      render();
      return;
    }
    if (act === 'ctx-global-fallback') {
      const setObj = Store.getSetById(ui.activeSetId);
      initContextSession(setObj ? getLearningWordsForSet(setObj) : [], ui.ctxTab, true, setObj?.words);
      render();
      return;
    }
    if (act === 'ctx-toggle-typing') {
      if (ui.ctxSelected !== null || ui.ctxTypedDone) return;
      ui.ctxClozeTyping = !ui.ctxClozeTyping;
      ui.ctxSelected = null;
      ui.ctxInput = '';
      ui.ctxTypedDone = false;
      render();
      return;
    }
    if (act === 'ctx-pick') {
      if (ui.ctxSelected !== null) return;
      const idx = Number(btn.dataset.idx);
      const q = ui.ctxItems[ui.ctxIndex];
      const pickedOpt = q.options[idx];
      const ok = pickedOpt === q.answer;
      ui.ctxSelected = idx;
      if (ok) ui.ctxScore++;
      if (q.wordId) Store.recordQuizVocab(q.wordId, ok, 'context');
      render();
      const optWord = findWordByText(pickedOpt);
      speakUS(pickedOpt, { pos: optWord?.pos || q.pos || '', ipa: optWord?.ipaUS || optWord?.ipa || '' });
      return;
    }
    if (act === 'ctx-next') {
      clearAudioStatus();
      ui.ctxIndex++;
      ui.ctxSelected = null;
      ui.ctxInput = '';
      ui.ctxTypedDone = false;
      render();
      if (ui.ctxClozeTyping) {
        const inp = document.getElementById('ctx-typing-input');
        if (inp) inp.focus();
      }
      return;
    }
    if (act === 'ctx-restart') {
      clearAudioStatus();
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) initContextSession(getLearningWordsForSet(setObj), ui.ctxTab, ui.ctxGlobalFallback, setObj.words);
      render();
      return;
    }

    // Match Mode
    if (act === 'match-pick') {
      handleMatchPick(btn.dataset.side, btn.dataset.key);
      return;
    }
    if (act === 'match-restart') {
      clearAudioStatus();
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) initMatchGame(getLearningWordsForSet(setObj));
      render();
      return;
    }

    // Learn MCQ
    if (act === 'learn-pick') {
      if (ui.learnSelected !== null) return;
      const idx = Number(btn.dataset.idx);
      const item = ui.learnItems[ui.learnIndex];
      const ok = item.options[idx]?.id === item.target.id;
      ui.learnSelected = idx;
      if (ok) ui.learnScore++;
      Store.recordQuizVocab(item.target.id, ok, 'quiz');
      render(); return;
    }
    if (act === 'learn-toggle-autoplay') {
      ui.learnAutoPlay = !ui.learnAutoPlay;
      render();
      if (ui.learnAutoPlay) {
        const cur = ui.learnItems[ui.learnIndex]?.target;
        if (cur) speakUS(cur.word, { pos: cur.pos || '', ipa: cur.ipaUS || cur.ipa || '' });
      }
      return;
    }
    if (act === 'learn-next') {
      clearAudioStatus();
      ui.learnIndex++;
      ui.learnSelected = null;
      render();
      if (ui.learnAutoPlay) {
        const nextT = ui.learnItems[ui.learnIndex]?.target;
        if (nextT) speakUS(nextT.word, { pos: nextT.pos || '', ipa: nextT.ipaUS || nextT.ipa || '' });
      }
      return;
    }
    if (act === 'learn-restart') {
      clearAudioStatus();
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) {
        startLearnSession(getLearningWordsForSet(setObj), setObj.words);
        const firstT = ui.learnItems[0]?.target;
        if (firstT && ui.learnAutoPlay) speakUS(firstT.word, { pos: firstT.pos || '', ipa: firstT.ipaUS || firstT.ipa || '' });
      }
      render(); return;
    }

    // Dictation hint & next
    if (act === 'dict-hint') {
      const t = ui.dictItems[ui.dictIndex];
      if (!t || ui.dictResult) return;
      const inp = document.getElementById('dictation-input');
      const cur = inp ? inp.value : ui.dictInput;
      const target = String(t.word || '');
      let matchLen = 0;
      while (matchLen < cur.length && matchLen < target.length && cur[matchLen].toLowerCase() === target[matchLen].toLowerCase()) {
        matchLen++;
      }
      const nextLen = Math.min(target.length, Math.max(ui.dictHintCount + 1, matchLen + 1));
      ui.dictHintCount = nextLen;
      ui.dictInput = target.slice(0, nextLen);
      if (inp) {
        inp.value = ui.dictInput;
        inp.focus();
        try { inp.setSelectionRange(ui.dictInput.length, ui.dictInput.length); } catch (_) {}
      }
      return;
    }
    if (act === 'dict-next') {
      ui.dictIndex++; ui.dictInput = ''; ui.dictResult = null; ui.dictHintCount = 0; render();
      const inp = document.getElementById('dictation-input');
      if (inp) inp.focus();
      const nextWord = ui.dictItems[ui.dictIndex];
      if (nextWord) speakUS(nextWord.word, { pos: nextWord.pos || '', ipa: nextWord.ipaUS || nextWord.ipa || '' });
      return;
    }

    // Trouble Queue Drill actions
    if (act === 'trouble-pick') {
      if (ui.troubleSelected !== null) return;
      const card = ui.troubleCards[ui.troubleIndex];
      const idx = Number(btn.dataset.idx);
      let ok = false;
      if (card.mode === 'recall') {
        ok = card.options[idx]?.id === card.word.id;
      } else if (card.mode === 'cloze') {
        ok = card.question.options[idx] === card.question.answer;
      }
      ui.troubleSelected = idx;
      if (ok) ui.troubleScore++;
      Store.resolveTroubleStep(card.word.id, ok);
      render();
      return;
    }
    if (act === 'trouble-mic') {
      const card = ui.troubleCards[ui.troubleIndex];
      const w = card.word;
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.troubleRecording = true;
      ui.troubleGrading = false;
      ui.troubleResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('trouble'));
        if (sess !== micSessionId) return;
        ui.troubleRecording = false;
        ui.troubleGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(w.word, w.ipa || w.ipaUS || '');
        if (sess !== micSessionId) return;
        const report = await AI.gradePronunciation(w.word, rec, resolved);
        if (sess !== micSessionId) return;
        ui.troubleResult = report;
        if (!card.scored && report && report.ungraded !== true && report.overallScore >= 70) {
          card.scored = true;
          ui.troubleScore++;
        }
        recordPronunciationOutcome(w.word, report, w.id, { resolveThreshold: 70 });
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.troubleRecording = false;
        ui.troubleGrading = false;
        render();
      }
      return;
    }
    if (act === 'trouble-mark') {
      const card = ui.troubleCards[ui.troubleIndex];
      if (card) {
        stopAnyActiveMic();
        if (!card.scored) {
          card.scored = true;
          ui.troubleScore++;
          Store.resolveTroubleStep(card.word.id, true);
        }
        ui.troubleIndex++;
        ui.troubleSelected = null;
        ui.troubleInput = '';
        ui.troubleResult = null;
        render();
      }
      return;
    }
    if (act === 'trouble-next') {
      stopAnyActiveMic();
      clearAudioStatus();
      ui.troubleIndex++;
      ui.troubleSelected = null;
      ui.troubleInput = '';
      ui.troubleResult = null;
      render();
      const inp = document.getElementById('trouble-dict-input');
      if (inp) inp.focus();
      return;
    }
    if (act === 'trouble-restart') {
      initTroubleSession();
      render();
      return;
    }

    // Confusable & Paraphrase Pairs Lab
    if (act === 'pairs-tab') {
      clearAudioStatus();
      ui.pairsTab = btn.dataset.tab;
      if (ui.pairsTab === 'quiz' && !ui.pairsQuizItems.length) initPairsQuiz();
      render({ scrollTop: true });
      return;
    }
    if (act === 'pairs-filter') {
      clearAudioStatus();
      initPairsQuiz(btn.dataset.val);
      render();
      return;
    }
    if (act === 'pairs-quiz-pick') {
      if (ui.pairsQuizSelected !== null) return;
      const idx = Number(btn.dataset.idx);
      const q = ui.pairsQuizItems[ui.pairsQuizIndex];
      const ok = q.options[idx] === q.answer;
      ui.pairsQuizSelected = idx;
      if (ok) ui.pairsQuizScore++;
      else {
        const matched = findWordByText(q.targetWord) || findWordByText(q.answer);
        if (matched) Store.recordTrouble(matched.id, 'context');
      }
      render();
      return;
    }
    if (act === 'pairs-quiz-next') {
      clearAudioStatus();
      ui.pairsQuizIndex++;
      ui.pairsQuizSelected = null;
      render();
      return;
    }
    if (act === 'pairs-quiz-restart') {
      clearAudioStatus();
      initPairsQuiz();
      render();
      return;
    }

    // Speaking (Set Mode — Deep IPA Phoneme Analysis)
    if (act === 'inspect-phoneme') {
      e.stopPropagation();
      const sym = btn.dataset.sym;
      const cardId = btn.dataset.cardId || '';
      const opening = !(ui.spkTipPhoneme === sym && ui.spkTipCardId === cardId);
      if (!opening) {
        ui.spkTipPhoneme = null;
        ui.spkTipCardId = '';
      } else {
        ui.spkTipPhoneme = sym;
        ui.spkTipCardId = cardId;
      }
      render();
      if (opening) {
        requestAnimationFrame(() => {
          const panel = document.getElementById('spk-tip-panel');
          if (panel && typeof panel.scrollIntoView === 'function') {
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
      }
      return;
    }
    if (act === 'close-phoneme-tip') {
      e.stopPropagation();
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      return;
    }
    if (act === 'close-pron-card') {
      e.stopPropagation();
      const surface = btn.dataset.surface;
      if (typeof AI.revokeAudioUrl === 'function' && surface) AI.revokeAudioUrl(surface);
      if (surface === 'fc') ui.fcMicResult = null;
      else if (surface === 'list') { ui.listMicResult = null; ui.listMicWordId = null; }
      else if (surface === 'dict') ui.dictMicResult = null;
      else if (surface === 'aio') ui.aioPronReport = null;
      else if (surface === 'trouble') ui.troubleResult = null;
      else if (surface === 'grm-spoken') ui.grmPronResult = null;
      else if (surface === 'grm-corrected') ui.grmCorrectedPronResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      return;
    }
    if (act === 'spk-stage') {
      stopAnyActiveMic();
      clearAudioStatus();
      ui.spkStage = btn.dataset.stage;
      ui.spkResult = null;
      ui.spkResolved = null;
      const t = ui.spkItems[ui.spkIndex];
      const reqStage = ui.spkStage;
      if (t) {
        const req = reqStage === 'sentence'
          ? AI.resolvePhraseIPA(t.example)
          : AI.resolvePhraseIPA(t.word, t.ipa, { allowApiLookup: false });
        req.then(r => {
          if (ui.setMode === 'speaking' && ui.spkItems[ui.spkIndex]?.id === t.id && ui.spkStage === reqStage) {
            ui.spkResolved = r;
            if (!ui.spkRecording && !ui.spkGrading) render();
          }
        }).catch(() => {});
      }
      render();
      return;
    }
    if (act === 'stop-mic-now') {
      e.stopPropagation();
      AI.stopRecording();
      return;
    }
    if (act === 'spk-record') {
      const t = ui.spkItems[ui.spkIndex];
      const targetText = ui.spkStage === 'sentence' ? t.example : t.word;
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.spkRecording = true; ui.spkResult = null; ui.spkTipPhoneme = null; ui.spkTipCardId = ''; render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('spk'));
        if (sess !== micSessionId) return;
        ui.spkRecording = false;
        ui.spkGrading = true;
        render();
        const resolved = ui.spkStage === 'sentence'
          ? (ui.spkResolved || await AI.resolvePhraseIPA(t.example))
          : await AI.resolvePhraseIPA(t.word, t.ipa);
        if (sess !== micSessionId) return;
        ui.spkResolved = resolved;
        const report = await AI.gradePronunciation(targetText, rec, resolved);
        if (sess !== micSessionId) return;
        ui.spkResult = report;
        recordPronunciationOutcome(targetText, report, t.id, { resolveThreshold: 80 });
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.spkRecording = false;
        ui.spkGrading = false;
        render();
      }
      return;
    }
    if (act === 'spk-next') {
      stopAnyActiveMic();
      clearAudioStatus();
      ui.spkIndex++; ui.spkResult = null; ui.spkResolved = null; ui.spkTipPhoneme = null;
      const nextItem = ui.spkItems[ui.spkIndex];
      const reqStage = ui.spkStage;
      if (nextItem) {
        const req = reqStage === 'sentence'
          ? AI.resolvePhraseIPA(nextItem.example)
          : AI.resolvePhraseIPA(nextItem.word, nextItem.ipa, { allowApiLookup: false });
        req.then(r => {
          if (ui.setMode === 'speaking' && ui.spkItems[ui.spkIndex]?.id === nextItem.id && ui.spkStage === reqStage) {
            ui.spkResolved = r;
            if (!ui.spkRecording && !ui.spkGrading) render();
          }
        }).catch(() => {});
      }
      render();
      return;
    }

    // Custom Speaking Studio actions
    if (act === 'custom-spk-preset') {
      loadCustomSpeakingIPA(btn.dataset.text);
      return;
    }
    if (act === 'speak-custom') {
      const ta = document.getElementById('custom-spk-input');
      const txt = (ta ? ta.value : ui.customSpkText).trim();
      if (!txt) { showToast('Hãy nhập từ hoặc câu tiếng Anh trước.'); return; }
      ui.customSpkText = txt;
      const gradable = (ui.customSpkResolved || []).filter(w => !w.nonGraded);
      const singleWord = gradable.length === 1 && !/\s/.test(txt) ? gradable[0] : null;
      await speakEntry(txt, {
        accent: btn.dataset.accent || undefined,
        rate: Number(btn.dataset.rate) || 1.0,
        pos: singleWord?.pos || '',
        ipa: singleWord?.ipa || ''
      });
      return;
    }
    if (act === 'custom-spk-record') {
      clearTimeout(ui._customSpkDebounce);
      customSpkReqId++;
      ui.customSpkLoadingIpa = false;
      const ta = document.getElementById('custom-spk-input');
      const txt = (ta ? ta.value : ui.customSpkText).trim();
      if (!txt) { showToast('Hãy nhập từ, cụm từ hoặc câu để đọc.'); return; }
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.customSpkText = txt;
      ui.customSpkRecording = true;
      ui.customSpkResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('custom-spk'));
        if (sess !== micSessionId) return;
        ui.customSpkRecording = false;
        ui.customSpkGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(txt);
        if (sess !== micSessionId) return;
        ui.customSpkResolved = resolved;
        const report = await AI.gradePronunciation(txt, rec, resolved);
        if (sess !== micSessionId) return;
        ui.customSpkResult = report;
        recordPronunciationOutcome(txt, report, null);
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.customSpkRecording = false;
        ui.customSpkGrading = false;
        render();
      }
      return;
    }

    // Grammar
    if (act === 'grm-mic') {
      const t = ui.grmItems[ui.grmIndex];
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.grmMicRecording = true;
      ui.grmMicGrading = false;
      ui.grmPronResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('grm-spoken'));
        if (sess !== micSessionId) return;
        const spokenTranscript = String(rec?.transcript || '').trim();
        if (spokenTranscript) {
          ui.grmInput = spokenTranscript;
          ui.grmGraded = false;
        }
        const targetText = spokenTranscript || String(ui.grmInput || '').trim() || t?.word || '';
        ui.grmMicRecording = false;
        ui.grmMicGrading = true;
        ui.grmPronTarget = targetText;
        render();
        if (targetText) {
          const resolved = await AI.resolvePhraseIPA(targetText);
          if (sess !== micSessionId) return;
          const report = await AI.gradePronunciation(targetText, rec, resolved);
          if (sess !== micSessionId) return;
          ui.grmPronResult = report;
          recordPronunciationOutcome(targetText, report, null);
        }
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.grmMicRecording = false;
        ui.grmMicGrading = false;
        render();
      }
      return;
    }
    if (act === 'grm-corrected-mic') {
      const correctedText = String(ui.grmResult?.corrected || '').trim();
      if (!correctedText) return;
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.grmCorrectedRecording = true;
      ui.grmCorrectedGrading = false;
      ui.grmCorrectedPronResult = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('grm-corrected'));
        if (sess !== micSessionId) return;
        ui.grmCorrectedRecording = false;
        ui.grmCorrectedGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(correctedText);
        if (sess !== micSessionId) return;
        const report = await AI.gradePronunciation(correctedText, rec, resolved);
        if (sess !== micSessionId) return;
        ui.grmCorrectedPronResult = report;
        recordPronunciationOutcome(correctedText, report, null);
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.grmCorrectedRecording = false;
        ui.grmCorrectedGrading = false;
        render();
      }
      return;
    }
    if (act === 'grm-check') {
      const ta = document.getElementById('grammar-textarea');
      ui.grmInput = ta ? ta.value : ui.grmInput;
      if (!ui.grmInput.trim()) { showToast('Hãy viết 1 câu trước khi chấm.'); return; }
      const startIdx = ui.grmIndex;
      const startSetId = ui.activeSetId;
      const t = ui.grmItems[startIdx];
      ui.grmBusy = true;
      ui.grmCorrectedPronResult = null;
      render();
      try {
        const res = await AI.evaluateSentenceWithAI(ui.grmInput, t);
        if (ui.view !== 'set' || ui.setMode !== 'grammar' || ui.activeSetId !== startSetId || ui.grmIndex !== startIdx) return;
        ui.grmResult = res;
        const normSentence = ui.grmInput.trim().toLowerCase();
        if (!ui.grmGraded || ui.grmLastGradedText !== normSentence) {
          if (!ui.grmGraded) {
            const passed = Boolean(res.isCorrect && res.termUsed && res.score >= 75);
            if (passed && typeof Store.resolveTroubleStep === 'function') {
              Store.resolveTroubleStep(t.id, true);
            } else if (!passed && typeof Store.recordTrouble === 'function') {
              Store.recordTrouble(t.id, 'grammar');
            }
          }
          ui.grmGraded = true;
          ui.grmLastGradedText = normSentence;
        }
      } catch (err) {
        if (ui.view !== 'set' || ui.setMode !== 'grammar' || ui.activeSetId !== startSetId || ui.grmIndex !== startIdx) return;
        showToast(err?.message || 'Không thể chấm câu lúc này.');
      } finally {
        ui.grmBusy = false;
        if (ui.view === 'set' && ui.setMode === 'grammar' && ui.activeSetId === startSetId && ui.grmIndex === startIdx) {
          render();
        }
      }
      return;
    }
    if (act === 'grm-next') {
      stopAnyActiveMic();
      clearAudioStatus();
      if (typeof AI.revokeAudioUrl === 'function') {
        AI.revokeAudioUrl('grm-spoken');
        AI.revokeAudioUrl('grm-corrected');
      }
      ui.grmIndex++;
      ui.grmInput = '';
      ui.grmResult = null;
      ui.grmPronResult = null;
      ui.grmPronTarget = '';
      ui.grmCorrectedPronResult = null;
      ui.grmGraded = false;
      ui.grmLastGradedText = '';
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      return;
    }

    // All-in-One
    if (act === 'aio-flip') {
      if (e.target.closest('button') || e.target.closest('.dual-ipa-play')) return;
      ui.aioFlipped = !ui.aioFlipped;
      const aioEl = document.getElementById('aio-flip-card');
      if (aioEl) {
        aioEl.classList.toggle('is-flipped', ui.aioFlipped);
        if (ui.aioFlipped && ui.aioCurrentWord) ensureCardExamples(ui.aioCurrentWord);
      } else {
        render();
      }
      return;
    }
    if (act === 'aio-mcq') {
      if (ui.aioSelected !== null) return;
      const idx = Number(btn.dataset.idx);
      const w = ui.aioCurrentWord;
      if (!w) return;
      ui.aioSelected = idx;
      Store.recordQuizVocab(w.id, ui.aioOptions[idx]?.id === w.id, 'quiz');
      render(); return;
    }
    if (act === 'aio-mic') {
      const w = ui.aioCurrentWord;
      if (!w) return;
      stopAnyActiveMic();
      const sess = micSessionId;
      maybeWarmupOnnxModel();
      ui.aioRecording = true;
      ui.aioGrading = false;
      ui.aioPronReport = null;
      ui.aioFeedback = null;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      render();
      try {
        const rec = await AI.recordAndRecognize(createLiveMicCallbacks('aio'));
        if (sess !== micSessionId) return;
        ui.aioRecording = false;
        ui.aioGrading = true;
        render();
        const resolved = await AI.resolvePhraseIPA(w.word, w.ipa || w.ipaUS || '');
        if (sess !== micSessionId) return;
        const report = await AI.gradePronunciation(w.word, rec, resolved);
        if (sess !== micSessionId) return;
        ui.aioPronReport = report;
        recordPronunciationOutcome(w.word, report, w.id, { resolveThreshold: 75 });
      } catch (err) {
        if (sess !== micSessionId) return;
        showToast(formatMicError(err));
      } finally {
        if (sess !== micSessionId) return;
        ui.aioRecording = false;
        ui.aioGrading = false;
        render();
      }
      return;
    }
    if (act === 'aio-advance') {
      stopAnyActiveMic();
      clearAudioStatus();
      setupAioStep((ui.aioStep + 1) % 4);
      render(); return;
    }

    // Word Dash
    if (act === 'dash-start') {
      const setObj = Store.getSetById(ui.activeSetId);
      const learning = getLearningWordsForSet(setObj);
      if (!learning.length) { render(); return; }
      clearDashTimer();
      ui.dashStarted = true;
      ui.dashActive = true;
      ui.dashOver = false;
      ui.dashPaused = false;
      ui.dashScore = 0;
      ui.dashHearts = 3;
      ui.dashStreak = 0;
      ui.dashLane = 0;
      ui.dashFeedback = '';
      nextDashRound(learning, setObj?.words);
      render();
      return;
    }
    if (act === 'dash-toggle-pause') {
      ui.dashPaused = !ui.dashPaused;
      if (ui.dashPaused) clearDashTimer();
      else startDashRoundTimer();
      render();
      return;
    }
    if (act === 'dash-pick') {
      handleDashChoice(Number(btn.dataset.lane));
      return;
    }

    // Custom Set share & delete
    if (act === 'share-custom-set') {
      const setObj = Store.getSetById(btn.dataset.id);
      if (setObj) {
        try {
          const encoded = Store.encodeCustomSetShare(setObj);
          const shareUrl = `${window.location.href.split('#')[0]}#share=${encoded}`;
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            showToast('Đã sao chép link chia sẻ bộ từ!');
          } else {
            window.prompt('Sao chép link chia sẻ bộ từ:', shareUrl);
          }
        } catch (_) {
          showToast('Không thể tạo link chia sẻ.');
        }
      }
      return;
    }
    if (act === 'delete-custom-set') {
      if (btn.dataset.id === 'saved-dict-words') return;
      if (window.confirm('Xóa bộ từ tự tạo này?')) {
        Store.deleteCustomSet(btn.dataset.id);
        showToast('Đã xóa bộ từ.');
        navigate('mysets');
      }
      return;
    }

    // Settings
    if (act === 'save-goal') {
      const inp = document.getElementById('daily-goal-input');
      if (inp) { Store.setDailyGoal(inp.value); showToast('Đã lưu mục tiêu ngày.'); render(); }
      return;
    }
    if (act === 'toggle-theme') {
      Store.updateSettings({ theme: Store.getState().settings.theme === 'dark' ? 'light' : 'dark' });
      applyTheme();
      return;
    }
    if (act === 'save-ai-key') {
      const inp = document.getElementById('gemini-key-input');
      Store.updateSettings({ geminiApiKey: inp ? inp.value.trim() : '' });
      showToast('Đã lưu Gemini API Key trên trình duyệt.');
      render(); return;
    }
    if (act === 'clear-ai-key') {
      Store.updateSettings({ geminiApiKey: '' });
      showToast('Đã xóa Gemini API Key.');
      render(); return;
    }
    if (act === 'clear-dict-cache') {
      if (Dictionary?.clearCache) Dictionary.clearCache();
      if (TTS?.clearCache) TTS.clearCache();
      showToast('Đã xóa bộ nhớ đệm Từ điển và Audio.');
      render();
      return;
    }
    if (act === 'sync-signin' || act === 'sync-signup') {
      const email = (document.getElementById('sync-email-input')?.value || '').trim();
      const password = document.getElementById('sync-password-input')?.value || '';
      if (!email || password.length < 6) {
        showToast('Nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.');
        return;
      }
      if (!window.ToeicSync) {
        showToast('Dịch vụ đồng bộ chưa sẵn sàng.');
        return;
      }
      const form = document.getElementById('sync-auth-form');
      const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
      const signupBtn = form ? form.querySelector('[data-action="sync-signup"]') : null;
      if (submitBtn) submitBtn.disabled = true;
      if (signupBtn) signupBtn.disabled = true;
      btn.disabled = true;
      try {
        const res = act === 'sync-signin'
          ? await window.ToeicSync.signIn(email, password)
          : await window.ToeicSync.signUp(email, password);
        if (res.ok) {
          if (res.needsConfirm) {
            showToast('Đã tạo tài khoản! Hãy mở email xác nhận rồi đăng nhập.');
          } else {
            showToast(act === 'sync-signin' ? 'Đã đăng nhập và đồng bộ dữ liệu!' : 'Đã tạo tài khoản và đồng bộ!');
          }
        } else {
          showToast(res.error || 'Không thể xác thực tài khoản.');
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (signupBtn) signupBtn.disabled = false;
        btn.disabled = false;
      }
      render();
      return;
    }
    if (act === 'sync-now') {
      if (!window.ToeicSync) return;
      const res = await window.ToeicSync.syncNow();
      showToast(res.ok ? 'Đã đồng bộ dữ liệu với đám mây!' : (res.error || 'Lỗi đồng bộ.'));
      render();
      return;
    }
    if (act === 'sync-signout') {
      if (!window.ToeicSync) return;
      await window.ToeicSync.signOut();
      showToast('Đã đăng xuất đồng bộ (dữ liệu cục bộ vẫn được giữ nguyên).');
      render();
      return;
    }
    if (act === 'export-data') {
      const blob = new Blob([Store.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toeic-vocab-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất file sao lưu.');
      return;
    }
    if (act === 'reset-data') {
      if (window.confirm('Đặt lại toàn bộ tiến độ học tập?')) {
        Store.resetAll();
        showToast('Đã đặt lại tiến độ.');
        render();
      }
    }
  });

  function handleDashChoice(lane) {
    if (!ui.dashActive || ui.dashOver || ui.dashPaused) return;
    clearDashTimer();
    ui.dashLane = lane;
    const picked = ui.dashChoices[lane];
    const ok = picked && picked.id === ui.dashTarget.id;
    const setObj = Store.getSetById(ui.activeSetId);

    if (ok) {
      ui.dashStreak++;
      ui.dashScore += 10 + Math.min(20, ui.dashStreak * 2);
      ui.dashFeedback = `Chuẩn! "${picked.word}" (+${10 + Math.min(20, ui.dashStreak * 2)} điểm)`;
      Store.recordQuizVocab(picked.id, true, 'quiz');
    } else {
      ui.dashStreak = 0;
      ui.dashHearts--;
      ui.dashFeedback = `Sai rồi! Đáp án đúng là "${ui.dashTarget.word}".`;
      Store.recordQuizVocab(ui.dashTarget.id, false, 'quiz');
    }

    if (ui.dashHearts <= 0) {
      ui.dashOver = true;
      clearDashTimer();
      Store.recordDashScore(ui.dashScore);
    } else {
      nextDashRound(getLearningWordsForSet(setObj), setObj?.words);
    }
    render();
  }

  // Form submissions
  viewRoot.addEventListener('submit', async e => {
    e.preventDefault();
    if (e.target.id === 'sync-auth-form') {
      const email = (document.getElementById('sync-email-input')?.value || '').trim();
      const password = document.getElementById('sync-password-input')?.value || '';
      if (!email || password.length < 6) {
        showToast('Nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.');
        return;
      }
      if (!window.ToeicSync) {
        showToast('Dịch vụ đồng bộ chưa sẵn sàng.');
        return;
      }
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const signupBtn = e.target.querySelector('[data-action="sync-signup"]');
      if (submitBtn) submitBtn.disabled = true;
      if (signupBtn) signupBtn.disabled = true;
      try {
        const res = await window.ToeicSync.signIn(email, password);
        showToast(res.ok ? 'Đã đăng nhập và đồng bộ dữ liệu!' : (res.error || 'Không thể đăng nhập.'));
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (signupBtn) signupBtn.disabled = false;
      }
      render();
      return;
    }
    if (e.target.id === 'full-dict-form') {
      const inp = document.getElementById('full-dict-input');
      lookupFullDictionary(inp ? inp.value : ui.fullDictQuery);
    } else if (e.target.id === 'ctx-typing-form') {
      const inp = document.getElementById('ctx-typing-input');
      ui.ctxInput = inp ? inp.value : '';
      if (!ui.ctxInput.trim()) {
        showToast('Hãy nhập từ cần điền trước khi kiểm tra.');
        if (inp) inp.focus();
        return;
      }
      const q = ui.ctxItems[ui.ctxIndex];
      if (!q || ui.ctxTypedDone) return;
      const res = gradeClozeTyping(ui.ctxInput, q);
      ui.ctxTypedDone = true;
      if (res.exact) ui.ctxScore++;
      if (q.wordId) Store.recordQuizVocab(q.wordId, res.exact, 'context');
      render();
      const nextBtn = viewRoot.querySelector('[data-action="ctx-next"]');
      if (nextBtn) nextBtn.focus();
      speakEntry(q.stem.replace(/______/g, q.answer));
    } else if (e.target.id === 'trouble-dict-form') {
      const inp = document.getElementById('trouble-dict-input');
      ui.troubleInput = inp ? inp.value : '';
      if (!ui.troubleInput.trim()) {
        showToast('Hãy gõ từ tiếng Anh trước khi kiểm tra.');
        if (inp) inp.focus();
        return;
      }
      const card = ui.troubleCards[ui.troubleIndex];
      if (!card || ui.troubleResult) return;
      const res = AI.gradeDictation(ui.troubleInput, card.word.word);
      ui.troubleResult = res;
      if (res.exact) {
        ui.troubleScore++;
        Store.resolveTroubleStep(card.word.id, true);
      } else {
        Store.recordTrouble(card.word.id, 'dictation');
      }
      render();
      const nextBtn = viewRoot.querySelector('[data-action="trouble-next"]');
      if (nextBtn) nextBtn.focus();
    } else if (e.target.id === 'dictation-form') {
      const inp = document.getElementById('dictation-input');
      ui.dictInput = inp ? inp.value : '';
      if (!ui.dictInput.trim()) {
        showToast('Hãy nhập từ tiếng Anh bạn nghe được (hoặc bấm Gợi ý chữ cái).');
        if (inp) inp.focus();
        return;
      }
      if (ui.dictResult) return;
      const t = ui.dictItems[ui.dictIndex];
      const res = AI.gradeDictation(ui.dictInput, t.word);
      ui.dictResult = res;
      if (res.exact) ui.dictScore++;
      Store.recordQuizVocab(t.id, res.exact, 'dictation');
      render();
      const nextBtn = viewRoot.querySelector('[data-action="dict-next"]');
      if (nextBtn) nextBtn.focus();
    } else if (e.target.id === 'aio-dict-form') {
      if (ui.aioFeedback) return;
      const inp = document.getElementById('aio-dict-input');
      ui.aioInput = inp ? inp.value : '';
      if (!ui.aioInput.trim()) {
        showToast('Hãy gõ từ tiếng Anh trước khi kiểm tra.');
        if (inp) inp.focus();
        return;
      }
      const w = ui.aioCurrentWord;
      if (!w) return;
      const res = AI.gradeDictation(ui.aioInput, w.word);
      ui.aioFeedback = {
        ok: res.exact,
        msg: res.exact ? `Chính xác! "${w.word}"` : `Khớp ${res.pct}%. Đáp án đúng là: "${w.word}".`
      };
      Store.recordQuizVocab(w.id, res.exact, 'dictation');
      render();
      const nextBtn = viewRoot.querySelector('[data-action="aio-advance"]');
      if (nextBtn) nextBtn.focus();
    } else if (e.target.id === 'custom-spk-form') {
      const ta = document.getElementById('custom-spk-input');
      if (ta) loadCustomSpeakingIPA(ta.value);
    } else if (e.target.id === 'create-set-form') {
      const titleEl = document.getElementById('new-set-title');
      const linesEl = document.getElementById('new-set-lines');
      const title = (titleEl?.value || '').trim();
      const lines = (linesEl?.value || '').trim();
      if (!title) {
        showToast('Hãy nhập tên bộ từ.');
        if (titleEl) titleEl.focus();
        return;
      }
      if (!lines) {
        showToast('Hãy nhập ít nhất 1 dòng từ vựng.');
        if (linesEl) linesEl.focus();
        return;
      }
      try {
        const created = Store.addCustomSet(title, lines);
        showToast(`Đã tạo bộ từ "${created.title}" (${created.count} từ).`);
        openSet(created.id, 'overview');
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  // Inputs & Selects
  viewRoot.addEventListener('input', e => {
    if (e.target.id === 'home-search-input') {
      ui.homeSearch = e.target.value;
      const grid = document.getElementById('home-sets-grid');
      if (grid) {
        grid.innerHTML = renderHomeSetsGridHtml();
      }
    } else if (e.target.id === 'full-dict-input') {
      ui.fullDictQuery = e.target.value;
      const q = ui.fullDictQuery.trim();
      ui.fullDictSuggestions = q && Dictionary?.searchLocal ? Dictionary.searchLocal(q, 8) : [];
      const slot = document.getElementById('full-dict-suggest-slot');
      if (slot) {
        slot.innerHTML = ui.fullDictSuggestions.length ? `
          <div class="dict-suggest-panel" role="listbox" aria-label="Gợi ý nhanh từ kho TOEIC và cache">
            ${ui.fullDictSuggestions.map(s => `
              <button class="dict-suggest-item" type="button" role="option" data-action="lookup-in-dict" data-query="${esc(s.word)}">
                <span><strong>${esc(s.word)}</strong> <span class="vocab-ipa">${esc(s.ipa)}</span></span>
                <span class="mini-label">${esc(s.meaning)}</span>
              </button>
            `).join('')}
          </div>
        ` : '';
      }
    } else if (e.target.id === 'list-search-input') {
      ui.listSearch = e.target.value;
      const slot = document.getElementById('list-vocab-slot');
      const setObj = Store.getSetById(ui.activeSetId);
      if (slot && setObj) {
        slot.innerHTML = renderSetWordListInner(setObj);
      }
    } else if (e.target.id === 'pairs-search-input') {
      ui.pairsSearch = e.target.value;
      const slot = document.getElementById('pairs-grid-slot');
      if (slot) {
        slot.innerHTML = renderPairsGridInner();
      }
    } else if (e.target.id === 'grammar-textarea') {
      ui.grmInput = e.target.value;
      if (ui.grmInput.trim().toLowerCase() !== ui.grmLastGradedText) {
        ui.grmGraded = false;
      }
    } else if (e.target.id === 'dash-time-range') {
      const sec = Math.max(2, Math.min(10, Number(e.target.value) || 6.5));
      Store.updateSettings({ dashTimeSec: sec });
      const lbl = document.getElementById('dash-slider-val');
      if (lbl) lbl.textContent = `${sec.toFixed(1)}s`;
      if (ui.dashActive && !ui.dashOver) {
        ui.dashDurationMs = Math.round(sec * 1000);
        ui.dashTimeLeftMs = Math.min(ui.dashTimeLeftMs, ui.dashDurationMs);
        const timerTxt = document.getElementById('dash-timer-text');
        const timerFill = document.getElementById('dash-timer-fill');
        if (timerTxt) timerTxt.textContent = `${(ui.dashTimeLeftMs / 1000).toFixed(1)}s`;
        if (timerFill) timerFill.style.width = `${Math.round((ui.dashTimeLeftMs / Math.max(1000, ui.dashDurationMs)) * 100)}%`;
      }
    } else if (e.target.id === 'custom-spk-input') {
      customSpkReqId++;
      ui.customSpkLoadingIpa = false;
      ui.spkTipPhoneme = null;
      ui.spkTipCardId = '';
      const spkSubmitBtn = document.querySelector('#custom-spk-form button[type="submit"]');
      if (spkSubmitBtn) {
        spkSubmitBtn.disabled = false;
        spkSubmitBtn.textContent = 'Tra & Phân tích IPA';
      }
      ui.customSpkText = e.target.value;
      clearTimeout(ui._customSpkDebounce);
      const snapshotText = ui.customSpkText.trim();
      if (!snapshotText) {
        ui.customSpkResolved = null;
        ui.customSpkResult = null;
        const dualSlot = document.getElementById('studio-dual-ipa');
        if (dualSlot) dualSlot.innerHTML = '';
        const bdSlot = document.getElementById('studio-ipa-breakdown');
        if (bdSlot) bdSlot.innerHTML = '';
        const repSlot = document.getElementById('studio-spk-report');
        if (repSlot) repSlot.innerHTML = '';
      } else {
        ui._customSpkDebounce = setTimeout(async () => {
          if (ui.view !== 'speaking-studio' || ui.customSpkText.trim() !== snapshotText) return;
          try {
            const resolved = await AI.resolvePhraseIPA(snapshotText, '', { allowApiLookup: false });
            if (ui.view !== 'speaking-studio' || ui.customSpkText.trim() !== snapshotText) return;
            ui.customSpkResolved = resolved;
            ui.customSpkResult = null;
            const repSlot = document.getElementById('studio-spk-report');
            if (repSlot) repSlot.innerHTML = '';
            const dualSlot = document.getElementById('studio-dual-ipa');
            if (dualSlot) {
              const joined = Array.isArray(resolved) && resolved.length
                ? `/${resolved.map(w => String(w.ipa || '').replace(/^\/+|\/+$/g, '').trim()).filter(Boolean).join(' ')}/`
                : '';
              dualSlot.innerHTML = renderDualIpaRows({ word: snapshotText, ipaUS: joined }, { compact: true });
            }
            const bdSlot = document.getElementById('studio-ipa-breakdown');
            if (bdSlot && Array.isArray(resolved) && resolved.length) {
              bdSlot.innerHTML = `<div style="font-size:0.84rem; color:var(--text-muted);">Bấm vào bất kỳ âm vị IPA nào bên dưới để xem hướng dẫn đặt lưỡi &amp; khẩu hình chuẩn:</div>${renderIpaBreakdownCards(resolved, null)}`;
            }
          } catch (_) {}
        }, 600);
      }
    }
  });

  viewRoot.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'list-sort-select') { ui.listSort = e.target.value; render(); }
    else if (id === 'learn-mode-select') {
      ui.learnMode = e.target.value;
      const setObj = Store.getSetById(ui.activeSetId);
      if (setObj) {
        startLearnSession(getLearningWordsForSet(setObj), setObj.words);
        const firstT = ui.learnItems[0]?.target;
        if (firstT && ui.learnAutoPlay) speakUS(firstT.word, { pos: firstT.pos || '', ipa: firstT.ipaUS || firstT.ipa || '' });
      }
      render();
    } else if (id === 'accent-select') {
      Store.updateSettings({ ttsAccent: e.target.value });
      showToast(`Giọng đọc: ${e.target.value}`);
    } else if (id === 'rate-select') {
      Store.updateSettings({ ttsRate: Number(e.target.value) });
      showToast(`Tốc độ đọc: ${e.target.value}x`);
    } else if (id === 'use-browser-phoneme-toggle') {
      Store.updateSettings({ useBrowserPhonemeModel: Boolean(e.target.checked) });
      syncAiEngineBars();
      showToast(e.target.checked ? 'Đã bật mô hình âm vị AI trên trình duyệt.' : 'Đã tắt mô hình ONNX — dùng bộ chấm IPA cục bộ.');
    } else if (id === 'import-file-input') {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJson(String(reader.result));
          showToast('Khôi phục dữ liệu thành công.');
          render();
        } catch (err) { showToast(err.message); }
      };
      reader.readAsText(file);
      e.target.value = '';
    }
  });

  // Keyboard shortcuts (Escape for drawer, Flashcard Space/Arrows/1-4, Word Dash Up/Down, Learn Enter)
  document.addEventListener('keydown', e => {
    if (dictDrawer && !dictDrawer.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDictOpen(false);
      }
      return;
    }

    const activeEl = document.activeElement;
    if (activeEl && activeEl.dataset?.action === 'trigger-import-file' && (e.key === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      const fileInp = document.getElementById('import-file-input');
      if (fileInp) fileInp.click();
      return;
    }

    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl?.tagName)) return;

    // All-in-One step 0 flashcard flip via Enter / Space
    if (ui.view === 'set' && ui.setMode === 'all-in-one' && ui.aioStep === 0 && (e.code === 'Space' || e.key === 'Enter')) {
      const isAioCard = Boolean(activeEl && activeEl.matches('.flashcard[data-action="aio-flip"]'));
      const isOtherBtn = Boolean(activeEl && ['BUTTON', 'A', 'AUDIO'].includes(activeEl.tagName));
      if (isAioCard || (e.code === 'Space' && !isOtherBtn)) {
        e.preventDefault();
        ui.aioFlipped = !ui.aioFlipped;
        const aioEl = document.getElementById('aio-flip-card');
        if (aioEl) {
          aioEl.classList.toggle('is-flipped', ui.aioFlipped);
          if (ui.aioFlipped && ui.aioCurrentWord) ensureCardExamples(ui.aioCurrentWord);
        } else {
          render();
        }
        return;
      }
    }

    // Learn: Enter advances to next question once answered
    if (ui.view === 'set' && ui.setMode === 'learn' && ui.learnSelected !== null && e.key === 'Enter') {
      e.preventDefault();
      clearAudioStatus();
      ui.learnIndex++;
      ui.learnSelected = null;
      render();
      if (ui.learnAutoPlay) {
        const nextT = ui.learnItems[ui.learnIndex]?.target;
        if (nextT) speakUS(nextT.word, { pos: nextT.pos || '', ipa: nextT.ipaUS || nextT.ipa || '' });
      }
      return;
    }

    if (ui.view === 'set' && ui.setMode === 'dash' && ui.dashStarted && !ui.dashOver && !ui.dashPaused) {
      if (e.key === 'ArrowUp' || e.key === '1') { e.preventDefault(); handleDashChoice(0); }
      else if (e.key === 'ArrowDown' || e.key === '2') { e.preventDefault(); handleDashChoice(1); }
      return;
    }

    const inFlashcard = ui.view === 'set' && (ui.setMode === 'overview' || ui.setMode === 'srs');
    if (!inFlashcard) return;

    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      if (isActiveSrsMode() && ui.srsUndoStack.length > 0) {
        e.preventDefault();
        undoLastSrsRating();
      } else if (ui.setMode === 'overview' && ui.fcUndoStack.length > 0) {
        e.preventDefault();
        undoLastFlashcardRating();
      }
      return;
    }

    if (['1', '2', '3', '4', '5'].includes(e.key)) {
      if (ui.setMode === 'overview' && ui.fcBatchDone) return;
      if (!ui.fcWords.length || ui.fcIndex >= ui.fcWords.length) return;
      const map = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy', '5': 'mastered' };
      e.preventDefault();
      rateCurrentCard(map[e.key]);
      return;
    }

    const isInteractiveEl = Boolean(activeEl && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A', 'AUDIO'].includes(activeEl.tagName));
    const isFlashcardSurface = Boolean(activeEl && activeEl.classList.contains('flashcard'));

    if (e.code === 'Space' || (e.key === 'Enter' && isFlashcardSurface)) {
      if (isInteractiveEl && !isFlashcardSurface) return;
      if (ui.setMode === 'overview' && ui.fcBatchDone) return;
      if (!ui.fcWords.length || ui.fcIndex >= ui.fcWords.length) return;
      e.preventDefault();
      flipActiveFlashcard();
    } else if (ui.setMode === 'overview' && ui.view === 'set') {
      if (ui.fcBatchDone || !ui.fcWords.length) return;
      if (e.key === 'ArrowRight') {
        stopAnyActiveMic(); clearAutoPlay(); clearAudioStatus();
        ui.fcIndex = (ui.fcIndex + 1) % ui.fcWords.length; ui.fcFlipped = false; ui.fcMicResult = null; ui.fcFamilyPreview = null; render();
        const c = ui.fcWords[ui.fcIndex];
        if (c) speakUS(c.word, { pos: c.pos || '', ipa: c.ipaUS || c.ipa || '' });
      } else if (e.key === 'ArrowLeft') {
        stopAnyActiveMic(); clearAutoPlay(); clearAudioStatus();
        ui.fcIndex = (ui.fcIndex - 1 + ui.fcWords.length) % ui.fcWords.length; ui.fcFlipped = false; ui.fcMicResult = null; ui.fcFamilyPreview = null; render();
        const c = ui.fcWords[ui.fcIndex];
        if (c) speakUS(c.word, { pos: c.pos || '', ipa: c.ipaUS || c.ipa || '' });
      }
    }
  });

  // Notify learner if localStorage quota is exceeded
  window.addEventListener('toeic:storage-error', () => {
    showToast('Bộ nhớ trình duyệt (localStorage) đã đầy — hãy xóa cache từ điển hoặc xuất sao lưu.');
  });

  function handleShareHash(rawHash) {
    if (!rawHash || !rawHash.startsWith('share=')) return false;
    try {
      const imported = Store.importSharedSetPayload(rawHash.slice(6));
      history.replaceState(null, '', '#mysets');
      showToast(`Đã nhập bộ từ được chia sẻ: "${imported.title}" (${imported.count} từ)!`);
      openSet(imported.id, 'overview');
    } catch (err) {
      showToast(err.message);
      render();
    }
    return true;
  }

  // Keep URL hash changes in sync (#home, #pairs, #dictionary, #srs, #mysets, #trouble, #speaking-studio, #settings, #share=...)
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (handleShareHash(h)) return;
    if (VALID_VIEWS.includes(h) && h !== ui.view) {
      navigate(h);
    }
  });

  // Auto-pause active timed games (Word Dash / Match) and Flashcard AutoPlay when leaving the browser tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (ui.fcAutoPlay) {
        clearAutoPlay();
        stopAllAudio();
        render();
      }
      if (ui.view === 'set' && ui.setMode === 'dash' && ui.dashActive && !ui.dashOver && !ui.dashPaused) {
        ui.dashPaused = true;
        clearDashTimer();
        render();
      } else if (ui.view === 'set' && ui.setMode === 'match' && !ui.matchComplete) {
        clearMatchTimer();
      }
    }
  });

  if (window.ToeicSync) {
    let lastAppliedSeq = Number(window.ToeicSync.getStatus?.().remoteAppliedSeq) || 0;
    window.ToeicSync.onChange(snap => {
      updateSyncBadge();
      const nextSeq = Number(snap?.remoteAppliedSeq) || 0;
      const hasRemoteUpdate = nextSeq > lastAppliedSeq;
      if (hasRemoteUpdate) lastAppliedSeq = nextSeq;
      const ae = document.activeElement;
      const isTyping = Boolean(ae && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName));
      const isMicBusy = Boolean(
        ui.fcRecording || ui.fcGrading || ui.listMicRecording || ui.listMicGrading ||
        ui.dictMicRecording || ui.dictMicGrading || ui.aioRecording || ui.aioGrading ||
        ui.troubleRecording || ui.troubleGrading || ui.grmMicRecording || ui.grmMicGrading ||
        ui.grmCorrectedRecording || ui.grmCorrectedGrading || ui.spkRecording || ui.spkGrading ||
        ui.customSpkRecording || ui.customSpkGrading
      );
      const isDashLive = ui.view === 'set' && ui.setMode === 'dash' && ui.dashActive && !ui.dashOver;
      const isOverviewInProgress = ui.view === 'set' && ui.setMode === 'overview' && (ui.fcIndex > 0 || ui.fcFlipped || ui.fcUndoStack.length > 0 || ui.fcBatchDone);
      const isSrsInProgress = isActiveSrsMode() && (ui.fcIndex > 0 || ui.fcFlipped || ui.srsUndoStack.length > 0 || ui.srsSessionDoneCount > 0);
      if (hasRemoteUpdate && ['home', 'settings', 'mysets', 'srs', 'trouble', 'set'].includes(ui.view)) {
        if (!isTyping && !isMicBusy && !isDashLive && !isSrsInProgress && !isOverviewInProgress) {
          if (ui.view === 'trouble' && ui.troubleIndex === 0 && ui.troubleSelected === null && !ui.troubleResult) {
            initTroubleSession();
          } else if (ui.view === 'set') {
            const setObj = Store.getSetById(ui.activeSetId);
            if (setObj) {
              if (ui.setMode === 'srs') {
                const dueRes = Store.getSrsDueQueue ? Store.getSrsDueQueue(setObj.words, 20) : { items: [], totalDue: 0 };
                ui.srsTotalDue = dueRes.totalDue;
                ui.fcWords = dueRes.items.map(w => Object.assign({}, w));
                ui.fcIndex = 0;
              } else if (ui.setMode === 'overview') {
                ui.fcWords = getOverviewWordsForSet(setObj).words;
                ui.fcIndex = ui.fcWords.length ? Math.min(ui.fcIndex, ui.fcWords.length - 1) : 0;
              }
            }
          }
          render();
        }
      } else if (ui.view === 'settings' && !isTyping) {
        render();
      }
    });
    window.ToeicSync.init();
  }

  // Initial route + automatic #share=<payload> custom set import
  const rawHash = window.location.hash.replace('#', '');
  if (!handleShareHash(rawHash)) {
    if (VALID_VIEWS.includes(rawHash)) ui.view = rawHash;
    if (ui.view === 'srs') initGlobalSRS();
    if (ui.view === 'trouble') initTroubleSession();
    if (ui.view === 'pairs') initPairsQuiz();
    if (ui.view === 'speaking-studio') loadCustomSpeakingIPA(ui.customSpkText);
    render();
  }
})();
