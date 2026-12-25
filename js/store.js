// LocalStorage Store — 5-Level SM-2 SRS, Trouble Queue, Saved Dictionary Words, Custom Sets & Streak
window.ToeicStore = (function () {
  const STORAGE_KEY = 'toeic_vocab_v1';
  const LEGACY_STORAGE_KEY = 'toeic_' + ['open', 'quiz'].join('') + '_v2'; // migrates legacy browser data
  const SAVED_DICT_SET_ID = 'saved-dict-words';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MAX_DICT_HISTORY = 20;

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      dailyGoal: 25,
      streak: 0,
      xp: 0,
      bestDashScore: 0,
      lastStudyDate: null,
      dailyLog: {},     // { 'YYYY-MM-DD': count }
      masteredLog: {},  // { 'YYYY-MM-DD': [wordId, ...] }
      dailyBatches: {}, // { setId: { date: 'YYYY-MM-DD', goal, wordIds: [...], createdAt } }
      vocab: {},        // { wordId: { reps, interval, ease, dueAt, status, wrongCount, favorite } }
      trouble: {},      // { wordId: { score, wrongCount, dictErrors, speakFails, srsLapses, quizErrors, streakCorrect, lastAt } }
      customSets: [],   // [{ id, title, titleEn, category, isCustom, isSavedDict?, words: [...] }]
      dictHistory: [],  // up to 20 recent unique lowercase dictionary queries
      speakingHistory: [], // [{ text, score, engine, date }]
      weakPhonemes: {},    // { 'θ': count, 'END:t': count }
      resetAt: 0,
      deletedCustomSetIds: {},   // { setId: deletedAtMs }
      deletedSavedDictWords: {}, // { wordId: deletedAtMs }
      troubleResolvedAt: {},     // { wordId: resolvedAtMs }
      updatedAt: 0,
      settings: {
        theme: 'dark',
        ttsRate: 1.0,
        ttsAccent: 'en-US',
        geminiApiKey: '',
        useBrowserPhonemeModel: true,
        dashTimeSec: 6.5,
        srsPromptMode: 'en-vi'
      }
    };
  }

  function isPlainObject(val) {
    return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
  }

  function sanitizeTroubleMap(rawTrouble) {
    const clean = {};
    if (!isPlainObject(rawTrouble)) return clean;
    Object.keys(rawTrouble).forEach(wordId => {
      const rec = rawTrouble[wordId];
      if (!isPlainObject(rec)) return;
      const score = Number(rec.score);
      if (Number.isFinite(score) && score <= 0) return;
      clean[wordId] = {
        score: Number.isFinite(score) && score > 0 ? score : 2,
        wrongCount: Math.max(0, Number(rec.wrongCount) || 0),
        dictErrors: Math.max(0, Number(rec.dictErrors) || 0),
        speakFails: Math.max(0, Number(rec.speakFails) || 0),
        srsLapses: Math.max(0, Number(rec.srsLapses) || 0),
        quizErrors: Math.max(0, Number(rec.quizErrors) || 0),
        streakCorrect: Math.max(0, Number(rec.streakCorrect) || 0),
        lastAt: Number(rec.lastAt) || Date.now()
      };
    });
    return clean;
  }

  function sanitizeDictHistory(rawList) {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rawList.length; i++) {
      const q = String(rawList[i] || '').trim().toLowerCase();
      if (!q || seen.has(q)) continue;
      seen.add(q);
      out.push(q);
      if (out.length >= MAX_DICT_HISTORY) break;
    }
    return out;
  }

  function sanitizeCustomSets(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(s => isPlainObject(s) && typeof s.id === 'string' && s.id && Array.isArray(s.words))
      .map(s => {
        const words = s.words.filter(w => isPlainObject(w) && typeof w.id === 'string' && w.id && typeof w.word === 'string' && w.word.trim());
        return Object.assign({}, s, {
          title: typeof s.title === 'string' && s.title ? s.title : 'Bộ từ',
          isCustom: true,
          words: words.map(w => Object.assign({}, w, { meaning: typeof w.meaning === 'string' ? w.meaning : '' })),
          count: words.length
        });
      });
  }

  // Strip legacy R&L fields (reading, listening, settings.showTactics) and fill new defaults
  function sanitizeMasteredLog(raw) {
    const clean = {};
    if (!isPlainObject(raw)) return clean;
    Object.keys(raw).forEach(day => {
      if (!Array.isArray(raw[day])) return;
      const uniq = Array.from(new Set(raw[day].filter(id => typeof id === 'string' && id)));
      if (uniq.length) clean[day] = uniq;
    });
    return clean;
  }

  function sanitizeTimestampMap(raw, maxEntries = 500) {
    const clean = {};
    if (!isPlainObject(raw)) return clean;
    const entries = Object.entries(raw)
      .filter(([k, v]) => typeof k === 'string' && k && Number.isFinite(Number(v)) && Number(v) > 0)
      .map(([k, v]) => [k, Number(v)]);
    if (entries.length > maxEntries) {
      entries.sort((a, b) => b[1] - a[1]);
      entries.length = maxEntries;
    }
    entries.forEach(([k, v]) => { clean[k] = v; });
    return clean;
  }

  function sanitizeDailyBatches(raw) {
    const clean = {};
    if (!isPlainObject(raw)) return clean;
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 7);
    const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
    Object.keys(raw).forEach(setId => {
      const b = raw[setId];
      if (!isPlainObject(b) || typeof b.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return;
      if (b.date < cutoffStr) return;
      const wordIds = Array.isArray(b.wordIds)
        ? Array.from(new Set(b.wordIds.filter(id => typeof id === 'string' && id)))
        : [];
      clean[setId] = {
        date: b.date,
        goal: Math.max(1, Math.min(200, Math.round(Number(b.goal) || 25))),
        wordIds,
        createdAt: Number(b.createdAt) || Date.now()
      };
    });
    return clean;
  }

  function normalizeState(parsed) {
    const base = defaultState();
    const src = isPlainObject(parsed) ? parsed : {};
    const mergedSettings = Object.assign({}, base.settings, isPlainObject(src.settings) ? src.settings : {});
    delete mergedSettings.showTactics;
    mergedSettings.dashTimeSec = Math.max(2, Math.min(10, Number(mergedSettings.dashTimeSec) || 6.5));
    if (!['en-vi', 'vi-en', 'audio'].includes(mergedSettings.srsPromptMode)) {
      mergedSettings.srsPromptMode = 'en-vi';
    }

    return {
      dailyGoal: Math.max(1, Math.min(200, Math.round(Number(src.dailyGoal) || base.dailyGoal))),
      streak: Math.max(0, Number(src.streak) || 0),
      xp: Math.max(0, Number(src.xp) || 0),
      bestDashScore: Math.max(0, Number(src.bestDashScore) || 0),
      lastStudyDate: typeof src.lastStudyDate === 'string' && src.lastStudyDate ? src.lastStudyDate : null,
      dailyLog: isPlainObject(src.dailyLog) ? Object.assign({}, src.dailyLog) : {},
      masteredLog: sanitizeMasteredLog(src.masteredLog),
      dailyBatches: sanitizeDailyBatches(src.dailyBatches),
      vocab: isPlainObject(src.vocab) ? Object.assign({}, src.vocab) : {},
      trouble: sanitizeTroubleMap(src.trouble),
      customSets: sanitizeCustomSets(src.customSets),
      dictHistory: sanitizeDictHistory(src.dictHistory),
      speakingHistory: Array.isArray(src.speakingHistory) ? src.speakingHistory : [],
      weakPhonemes: isPlainObject(src.weakPhonemes) ? Object.assign({}, src.weakPhonemes) : {},
      resetAt: Math.max(0, Number(src.resetAt) || 0),
      deletedCustomSetIds: sanitizeTimestampMap(src.deletedCustomSetIds),
      deletedSavedDictWords: sanitizeTimestampMap(src.deletedSavedDictWords),
      troubleResolvedAt: sanitizeTimestampMap(src.troubleResolvedAt),
      updatedAt: Number(src.updatedAt) || 0,
      settings: mergedSettings
    };
  }

  let state = load();
  const changeListeners = new Set();

  function onChange(fn) {
    if (typeof fn === 'function') changeListeners.add(fn);
    return () => changeListeners.delete(fn);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isPlainObject(parsed)) {
          return normalizeState(parsed);
        }
        return defaultState();
      }
    } catch (_) {
      return defaultState();
    }

    // Safe one-time migration from legacy storage key: only delete legacy key after parse + setItem succeed
    try {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw);
        if (isPlainObject(legacyParsed)) {
          const migrated = normalizeState(legacyParsed);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          localStorage.removeItem(LEGACY_STORAGE_KEY);
          return migrated;
        }
      }
    } catch (_) {
      // Preserve legacy key untouched on parse error or QuotaExceededError
    }

    return defaultState();
  }

  let lastMonotonicTs = 0;
  function monotonicNow() {
    const floor = Math.max(Number(state.resetAt) || 0, Number(state.updatedAt) || 0, lastMonotonicTs);
    lastMonotonicTs = Math.max(Date.now(), floor + 1);
    return lastMonotonicTs;
  }

  function save(opts) {
    const silent = Boolean(opts && opts.silent);
    if (!silent) state.updatedAt = Math.max(Date.now(), lastMonotonicTs, Number(state.updatedAt) || 0);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!silent) {
        changeListeners.forEach(fn => {
          try { fn(state); } catch (_) { /* ignore */ }
        });
      }
      return true;
    } catch (err) {
      try {
        if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
          window.dispatchEvent(new CustomEvent('toeic:storage-error', { detail: { name: err && err.name, message: err && err.message } }));
        }
      } catch (_) { /* ignore */ }
      return false;
    }
  }

  function replaceStateSilent(nextRaw) {
    const keepKey = state.settings && state.settings.geminiApiKey ? state.settings.geminiApiKey : '';
    state = normalizeState(nextRaw);
    lastMonotonicTs = Math.max(lastMonotonicTs, Number(state.updatedAt) || 0, Number(state.resetAt) || 0);
    state.settings.geminiApiKey = keepKey;
    save({ silent: true });
    return state;
  }

  function recordActivity(points = 1, xpGain = 10) {
    const today = todayStr();
    state.dailyLog[today] = (state.dailyLog[today] || 0) + points;
    state.xp = (state.xp || 0) + xpGain;

    if (state.lastStudyDate !== today) {
      if (state.lastStudyDate) {
        const prev = new Date(state.lastStudyDate + 'T00:00:00');
        const curr = new Date(today + 'T00:00:00');
        const diffDays = Math.round((curr - prev) / DAY_MS);
        state.streak = diffDays === 1 ? state.streak + 1 : 1;
      } else {
        state.streak = 1;
      }
      state.lastStudyDate = today;
    }
    save();
  }

  // Trouble Queue: tracks words missed across SRS, Quiz, Match, Context, Dictation, and Speaking
  function recordTrouble(wordId, reason = 'quiz') {
    const id = String(wordId || '').trim();
    if (!id) return null;
    if (!isPlainObject(state.trouble)) state.trouble = {};

    const prev = state.trouble[id];
    const normReason = String(reason || 'quiz').toLowerCase();
    const entry = {
      score: prev ? Math.min(20, (Number(prev.score) || 0) + 1) : 2,
      wrongCount: (prev?.wrongCount || 0) + 1,
      dictErrors: (prev?.dictErrors || 0) + (normReason === 'dictation' ? 1 : 0),
      speakFails: (prev?.speakFails || 0) + (normReason === 'speaking' ? 1 : 0),
      srsLapses: (prev?.srsLapses || 0) + (normReason === 'srs' ? 1 : 0),
      quizErrors: (prev?.quizErrors || 0) + (
        normReason === 'quiz' || normReason === 'match' || normReason === 'context' || normReason === 'grammar' ? 1 : 0
      ),
      streakCorrect: 0,
      lastAt: monotonicNow()
    };

    state.trouble[id] = entry;
    if (isPlainObject(state.troubleResolvedAt)) delete state.troubleResolvedAt[id];
    save();
    return entry;
  }

  function resolveTroubleStep(wordId, isCorrect, forceGraduate = false) {
    const id = String(wordId || '').trim();
    if (!id) return null;
    if (!isPlainObject(state.trouble)) state.trouble = {};

    if (!isCorrect) {
      return recordTrouble(id, 'quiz');
    }

    const entry = state.trouble[id];
    if (!entry) return null;

    entry.streakCorrect = (entry.streakCorrect || 0) + 1;
    entry.score = (Number(entry.score) || 1) - 1;
    entry.lastAt = monotonicNow();

    if (forceGraduate || entry.streakCorrect >= 2 || entry.score <= 0) {
      delete state.trouble[id];
      if (!isPlainObject(state.troubleResolvedAt)) state.troubleResolvedAt = {};
      state.troubleResolvedAt[id] = monotonicNow();
      save();
      return { graduated: true };
    }

    save();
    return entry;
  }

  function getTroubleQueue(limit = 30) {
    const maxItems = (limit === undefined || limit === null) ? 30 : Math.max(0, Number(limit) || 0);
    if (maxItems === 0) return [];

    const troubleMap = state.trouble || {};
    const keys = Object.keys(troubleMap);
    if (!keys.length) return [];

    const wordById = new Map();
    getAllWords().forEach(w => {
      if (w && w.id) wordById.set(w.id, w);
    });

    return keys
      .map(id => ({ word: wordById.get(id), rec: troubleMap[id] }))
      .filter(item => Boolean(item.word && item.rec))
      .sort((a, b) => (b.rec.score - a.rec.score) || (b.rec.lastAt - a.rec.lastAt))
      .slice(0, maxItems)
      .map(item => item.word);
  }

  function getTroubleStats() {
    const validIds = new Set();
    getAllWords().forEach(w => {
      if (w && w.id) validIds.add(w.id);
    });

    const troubleMap = state.trouble || {};
    let total = 0;
    let dictErrors = 0;
    let speakFails = 0;
    let srsLapses = 0;
    let quizErrors = 0;

    Object.keys(troubleMap).forEach(id => {
      if (!validIds.has(id)) return;
      const rec = troubleMap[id];
      if (!rec) return;
      total += 1;
      dictErrors += rec.dictErrors || 0;
      speakFails += rec.speakFails || 0;
      srsLapses += rec.srsLapses || 0;
      quizErrors += rec.quizErrors || 0;
    });

    return {
      total,
      dictErrors,
      speakFails,
      srsLapses,
      quizErrors
    };
  }

  function syncMasteredToday(wordId, wasMastered, isMasteredNow) {
    if (!wordId) return;
    const today = todayStr();
    if (!isPlainObject(state.masteredLog)) state.masteredLog = {};
    const list = Array.isArray(state.masteredLog[today]) ? [...state.masteredLog[today]] : [];
    const idx = list.indexOf(wordId);
    if (isMasteredNow && !wasMastered) {
      if (idx === -1) list.push(wordId);
    } else if (!isMasteredNow && wasMastered) {
      if (idx !== -1) list.splice(idx, 1);
    }
    if (list.length) state.masteredLog[today] = list;
    else delete state.masteredLog[today];
  }

  function startOfLocalDayMs(ts, addDays = 0) {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    if (addDays) d.setDate(d.getDate() + addDays);
    return d.getTime();
  }

  function formatSrsIntervalLabel(intervalDays) {
    const iv = Number(intervalDays) || 0;
    if (iv <= 0) return '5 phút';
    if (iv < 1) return '12 giờ';
    if (iv < 30) return `${Math.round(iv)} ngày`;
    if (iv < 365) {
      const mo = Number((iv / 30).toFixed(1));
      return `~${mo} tháng`;
    }
    const yr = Number((iv / 365).toFixed(1));
    return `~${yr} năm`;
  }

  // Pure SM-2 scheduler enforcing strict Again < Hard < Good < Easy and local 00:00 due dates for interval >= 1 day
  function computeNextSrs(prevRaw, quality, now = Date.now()) {
    const prev = Object.assign({
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: 0,
      status: 'new',
      wrongCount: 0,
      favorite: false
    }, isPlainObject(prevRaw) ? prevRaw : {});

    const prevReps = Math.max(0, Number(prev.reps) || 0);
    const prevInterval = Math.max(0, Number(prev.interval) || 0);
    const prevEase = Math.max(1.3, Math.min(3.0, Number(prev.ease) || 2.5));

    const hardInterval = prevInterval <= 0 ? 0.5 : Math.max(1, Math.round(prevInterval * 1.2));
    const goodReps = prevReps + 1;
    let goodInterval;
    if (goodReps === 1) goodInterval = 1;
    else if (goodReps === 2) goodInterval = Math.max(hardInterval + 1, 4);
    else goodInterval = Math.max(hardInterval + 1, Math.round(Math.max(1, prevInterval) * prevEase));

    const easyEase = Math.min(3.0, prevEase + 0.15);
    const easyBase = prevReps === 0 ? 4 : Math.round(Math.max(1, prevInterval) * easyEase * 1.3);
    const easyInterval = Math.max(goodInterval + 1, easyBase);

    const next = Object.assign({}, prev);
    if (quality === 'again') {
      next.reps = 0;
      next.interval = 0;
      next.ease = Math.max(1.3, prevEase - 0.25);
      next.dueAt = now + 5 * 60 * 1000; // 5 minutes
      next.status = 'learning';
      next.wrongCount = (prev.wrongCount || 0) + 1;
    } else if (quality === 'hard') {
      next.reps = Math.max(1, prevReps);
      next.interval = hardInterval;
      next.ease = Math.max(1.3, prevEase - 0.15);
      next.dueAt = hardInterval < 1 ? (now + 12 * 60 * 60 * 1000) : startOfLocalDayMs(now, hardInterval);
      next.status = 'learning';
    } else if (quality === 'good') {
      next.reps = goodReps;
      next.interval = goodInterval;
      next.ease = prevEase;
      next.dueAt = startOfLocalDayMs(now, goodInterval);
      next.status = 'learning';
    } else if (quality === 'easy') {
      next.reps = prevReps + 2;
      next.interval = easyInterval;
      next.ease = easyEase;
      next.dueAt = startOfLocalDayMs(now, easyInterval);
      next.status = 'learning';
    } else if (quality === 'mastered') {
      next.reps = Math.max(prevReps, 2);
      next.interval = 0;
      next.ease = prevEase;
      next.dueAt = 0;
      next.status = 'mastered';
    }
    return next;
  }

  function previewSrsIntervals(wordId, now = Date.now()) {
    const prev = state.vocab[wordId] || null;
    const out = {};
    ['again', 'hard', 'good', 'easy'].forEach(q => {
      const next = computeNextSrs(prev, q, now);
      out[q] = {
        interval: next.interval,
        dueAt: next.dueAt,
        label: formatSrsIntervalLabel(next.interval)
      };
    });
    out.mastered = { interval: 0, dueAt: 0, label: 'Rút khỏi SRS' };
    return out;
  }

  function captureVocabSnapshot(wordId) {
    const id = String(wordId || '').trim();
    const today = todayStr();
    return {
      wordId: id,
      today,
      hasVocab: Object.prototype.hasOwnProperty.call(state.vocab || {}, id),
      vocab: state.vocab?.[id] ? JSON.parse(JSON.stringify(state.vocab[id])) : null,
      hasTrouble: Object.prototype.hasOwnProperty.call(state.trouble || {}, id),
      trouble: state.trouble?.[id] ? JSON.parse(JSON.stringify(state.trouble[id])) : null,
      hasTroubleResolvedAt: Object.prototype.hasOwnProperty.call(state.troubleResolvedAt || {}, id),
      troubleResolvedAt: state.troubleResolvedAt?.[id] || null,
      xp: state.xp || 0,
      streak: state.streak || 0,
      lastStudyDate: state.lastStudyDate || null,
      hasDailyLog: Object.prototype.hasOwnProperty.call(state.dailyLog || {}, today),
      dailyLogCount: state.dailyLog?.[today],
      hasMasteredLog: Object.prototype.hasOwnProperty.call(state.masteredLog || {}, today),
      masteredLogIds: Array.isArray(state.masteredLog?.[today]) ? [...state.masteredLog[today]] : null
    };
  }

  function restoreVocabSnapshot(snapshot) {
    if (!isPlainObject(snapshot) || !snapshot.wordId) return false;
    const id = snapshot.wordId;
    const day = snapshot.today || todayStr();

    if (!isPlainObject(state.vocab)) state.vocab = {};
    if (snapshot.hasVocab && snapshot.vocab) {
      state.vocab[id] = JSON.parse(JSON.stringify(snapshot.vocab));
      state.vocab[id].updatedAt = monotonicNow();
    } else {
      delete state.vocab[id];
    }

    if (!isPlainObject(state.trouble)) state.trouble = {};
    if (!isPlainObject(state.troubleResolvedAt)) state.troubleResolvedAt = {};
    const hadTroubleNow = Boolean(state.trouble[id]);
    if (snapshot.hasTrouble && snapshot.trouble) {
      state.trouble[id] = JSON.parse(JSON.stringify(snapshot.trouble));
      state.trouble[id].lastAt = monotonicNow();
      delete state.troubleResolvedAt[id];
    } else {
      delete state.trouble[id];
      if (hadTroubleNow) {
        state.troubleResolvedAt[id] = monotonicNow();
      } else if (snapshot.hasTroubleResolvedAt && snapshot.troubleResolvedAt) {
        state.troubleResolvedAt[id] = snapshot.troubleResolvedAt;
      } else {
        delete state.troubleResolvedAt[id];
      }
    }

    state.xp = Math.max(0, Number(snapshot.xp) || 0);
    state.streak = Math.max(0, Number(snapshot.streak) || 0);
    state.lastStudyDate = typeof snapshot.lastStudyDate === 'string' && snapshot.lastStudyDate ? snapshot.lastStudyDate : null;

    if (!isPlainObject(state.dailyLog)) state.dailyLog = {};
    if (snapshot.hasDailyLog && Number.isFinite(Number(snapshot.dailyLogCount))) {
      state.dailyLog[day] = Number(snapshot.dailyLogCount);
    } else {
      delete state.dailyLog[day];
    }

    if (!isPlainObject(state.masteredLog)) state.masteredLog = {};
    if (snapshot.hasMasteredLog && Array.isArray(snapshot.masteredLogIds) && snapshot.masteredLogIds.length) {
      state.masteredLog[day] = [...snapshot.masteredLogIds];
    } else {
      delete state.masteredLog[day];
    }

    save();
    return true;
  }

  function getSrsDueQueue(words, limit = 20) {
    const now = Date.now();
    const pool = Array.isArray(words) ? words : getAllWords();
    const seen = new Set();
    const dueEntries = [];

    for (let i = 0; i < pool.length; i++) {
      const w = pool[i];
      if (!w || !w.id || seen.has(w.id)) continue;
      seen.add(w.id);
      const rec = state.vocab[w.id];
      if (!rec || rec.status !== 'learning' || !(rec.dueAt > 0 && rec.dueAt <= now)) continue;
      const tScore = Number(state.trouble?.[w.id]?.score) || 0;
      const wrongCount = Number(rec.wrongCount) || 0;
      const priorityWeight = (tScore > 0 ? 1000 + tScore * 10 : 0) + wrongCount * 5;
      dueEntries.push({ word: w, priorityWeight, dueAt: Number(rec.dueAt) || 0 });
    }

    dueEntries.sort((a, b) => (b.priorityWeight - a.priorityWeight) || (a.dueAt - b.dueAt));
    const totalDue = dueEntries.length;
    const maxItems = (limit === undefined || limit === null) ? 20 : Math.max(0, Number(limit) || 0);
    return {
      items: dueEntries.slice(0, maxItems).map(e => e.word),
      totalDue
    };
  }

  function getSrsForecast(days = 7, words = null) {
    const countDays = Math.max(1, Math.min(30, Number(days) || 7));
    const todayStart = startOfLocalDayMs(Date.now(), 0);
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const buckets = [];

    for (let i = 0; i < countDays; i++) {
      const start = startOfLocalDayMs(todayStart, i);
      const end = startOfLocalDayMs(todayStart, i + 1);
      const d = new Date(start);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : `${dayNames[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
      buckets.push({ date: dateStr, label, isToday: i === 0, start, end, count: 0 });
    }

    const seen = new Set();
    const pool = Array.isArray(words) ? words : getAllWords();
    for (let i = 0; i < pool.length; i++) {
      const w = pool[i];
      if (!w || !w.id || seen.has(w.id)) continue;
      seen.add(w.id);
      const rec = state.vocab[w.id];
      if (!rec || rec.status !== 'learning' || !(rec.dueAt > 0)) continue;
      if (rec.dueAt < buckets[0].end) {
        buckets[0].count += 1;
      } else {
        for (let b = 1; b < buckets.length; b++) {
          if (rec.dueAt >= buckets[b].start && rec.dueAt < buckets[b].end) {
            buckets[b].count += 1;
            break;
          }
        }
      }
    }

    return buckets.map(({ date, label, isToday, count }) => ({ date, label, isToday, count }));
  }

  function getDueTopicSummaries() {
    const now = Date.now();
    const sets = getAllSets().filter(s => s && !s.isVirtual);
    const summaries = [];
    sets.forEach(set => {
      const words = Array.isArray(set.words) ? set.words : [];
      let dueCount = 0;
      let totalLearning = 0;
      const seen = new Set();
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (!w || !w.id || seen.has(w.id)) continue;
        seen.add(w.id);
        const rec = state.vocab[w.id];
        if (!rec || rec.status !== 'learning') continue;
        totalLearning += 1;
        if (rec.dueAt > 0 && rec.dueAt <= now) dueCount += 1;
      }
      if (dueCount > 0) {
        summaries.push({ set, dueCount, totalLearning });
      }
    });
    summaries.sort((a, b) => (b.dueCount - a.dueCount) || ((Number(a.set.index) || 9999) - (Number(b.set.index) || 9999)));
    return summaries;
  }

  function isWordUnstudied(wordId) {
    const rec = state.vocab[wordId];
    return !rec || rec.status === 'new';
  }

  function getDailyBatch(setObj) {
    const today = todayStr();
    const goal = Math.max(1, Math.min(200, Math.round(Number(state.dailyGoal) || 25)));
    if (!setObj || !setObj.id || setObj.isVirtual || !Array.isArray(setObj.words) || !setObj.words.length) {
      return { words: [], date: today, goal, remainingUnstudied: 0 };
    }

    const validWords = setObj.words.filter(w => w && w.id);
    const wordById = new Map();
    validWords.forEach(w => { if (!wordById.has(w.id)) wordById.set(w.id, w); });

    if (!isPlainObject(state.dailyBatches)) state.dailyBatches = {};
    const existing = state.dailyBatches[setObj.id];
    let wordIds = [];
    let dirty = false;

    if (existing && existing.date === today && Array.isArray(existing.wordIds)) {
      const validExistingIds = existing.wordIds.filter(id => wordById.has(id));
      if (validExistingIds.length !== existing.wordIds.length) dirty = true;

      if (existing.goal !== goal) {
        const studiedInBatch = validExistingIds.filter(id => !isWordUnstudied(id));
        const unstudiedInBatch = validExistingIds.filter(id => isWordUnstudied(id));
        if (validExistingIds.length > goal) {
          const keepUnstudiedCount = Math.max(0, goal - studiedInBatch.length);
          const keepSet = new Set([...studiedInBatch, ...unstudiedInBatch.slice(0, keepUnstudiedCount)]);
          wordIds = validExistingIds.filter(id => keepSet.has(id));
        } else {
          wordIds = [...validExistingIds];
          const inBatch = new Set(wordIds);
          for (let i = 0; i < validWords.length && wordIds.length < goal; i++) {
            const wid = validWords[i].id;
            if (!inBatch.has(wid) && isWordUnstudied(wid)) {
              wordIds.push(wid);
              inBatch.add(wid);
            }
          }
        }
        dirty = true;
      } else {
        wordIds = validExistingIds;
      }
    } else {
      for (let i = 0; i < validWords.length && wordIds.length < goal; i++) {
        const wid = validWords[i].id;
        if (isWordUnstudied(wid)) wordIds.push(wid);
      }
      if (wordIds.length > 0 || existing) dirty = true;
    }

    if (dirty) {
      state.dailyBatches[setObj.id] = {
        date: today,
        goal,
        wordIds,
        createdAt: monotonicNow()
      };
      save();
    }

    const batchSet = new Set(wordIds);
    let remainingUnstudied = 0;
    validWords.forEach(w => {
      if (!batchSet.has(w.id) && isWordUnstudied(w.id)) remainingUnstudied += 1;
    });

    return {
      words: wordIds.map(id => wordById.get(id)).filter(Boolean),
      date: today,
      goal,
      remainingUnstudied
    };
  }

  function advanceDailyBatch(setObj) {
    const today = todayStr();
    const goal = Math.max(1, Math.min(200, Math.round(Number(state.dailyGoal) || 25)));
    if (!setObj || !setObj.id || setObj.isVirtual || !Array.isArray(setObj.words) || !setObj.words.length) {
      return { words: [], date: today, goal, remainingUnstudied: 0 };
    }

    const validWords = setObj.words.filter(w => w && w.id);
    const wordById = new Map();
    validWords.forEach(w => { if (!wordById.has(w.id)) wordById.set(w.id, w); });

    if (!isPlainObject(state.dailyBatches)) state.dailyBatches = {};
    const prevBatch = state.dailyBatches[setObj.id];
    const skipIds = new Set(
      (prevBatch && prevBatch.date === today && Array.isArray(prevBatch.wordIds)) ? prevBatch.wordIds : []
    );

    const nextIds = [];
    for (let i = 0; i < validWords.length && nextIds.length < goal; i++) {
      const wid = validWords[i].id;
      if (!skipIds.has(wid) && isWordUnstudied(wid)) {
        nextIds.push(wid);
      }
    }

    if (nextIds.length) {
      state.dailyBatches[setObj.id] = {
        date: today,
        goal,
        wordIds: nextIds,
        createdAt: monotonicNow()
      };
      save();
    }

    const activeIds = nextIds.length ? nextIds : Array.from(skipIds).filter(id => wordById.has(id));
    const activeSet = new Set(activeIds);
    let remainingUnstudied = 0;
    validWords.forEach(w => {
      if (!activeSet.has(w.id) && isWordUnstudied(w.id)) remainingUnstudied += 1;
    });

    return {
      words: activeIds.map(id => wordById.get(id)).filter(Boolean),
      date: today,
      goal,
      remainingUnstudied
    };
  }

  // 5-level SM-2 SRS: 'again' | 'hard' | 'good' | 'easy' (learning) + 'mastered' (graduated out of SRS)
  function reviewVocab(wordId, quality, opts = {}) {
    const now = monotonicNow();
    const prev = state.vocab[wordId] || {
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: 0,
      status: 'new',
      wrongCount: 0,
      favorite: false
    };
    const wasMastered = prev.status === 'mastered';
    const next = computeNextSrs(prev, quality, now);

    if (opts && opts.preserveMastered && wasMastered) {
      next.status = 'mastered';
      next.dueAt = 0;
      next.interval = 0;
    }

    next.updatedAt = now;
    state.vocab[wordId] = next;
    syncMasteredToday(wordId, wasMastered, next.status === 'mastered');

    if (quality === 'mastered') {
      if (!opts || !opts.skipTrouble) resolveTroubleStep(wordId, true, true);
      if (wasMastered) save();
      else recordActivity(1, 12);
      return next;
    }

    if (!opts || !opts.skipTrouble) {
      if (quality === 'again' || quality === 'hard') {
        recordTrouble(wordId, 'srs');
      } else if (quality === 'good' || quality === 'easy') {
        resolveTroubleStep(wordId, true);
      }
    }

    recordActivity(1, quality === 'again' ? 4 : 12);
    return next;
  }

  function toggleFavorite(wordId) {
    const prev = state.vocab[wordId] || {
      reps: 0, interval: 0, ease: 2.5, dueAt: 0, status: 'new', wrongCount: 0, favorite: false
    };
    prev.favorite = !prev.favorite;
    prev.updatedAt = monotonicNow();
    state.vocab[wordId] = prev;
    save();
    return prev.favorite;
  }

  function toggleMastered(wordId) {
    const now = monotonicNow();
    const prev = state.vocab[wordId] || {
      reps: 0, interval: 0, ease: 2.5, dueAt: 0, status: 'new', wrongCount: 0, favorite: false
    };
    const wasMastered = prev.status === 'mastered';
    const next = Object.assign({}, prev);
    if (wasMastered) {
      next.status = 'learning';
      next.reps = Math.max(1, Number(prev.reps) || 1);
      next.interval = 1;
      next.dueAt = startOfLocalDayMs(now, 1);
      next.updatedAt = now;
      state.vocab[wordId] = next;
      syncMasteredToday(wordId, wasMastered, false);
      save();
    } else {
      next.status = 'mastered';
      next.reps = Math.max(2, Number(prev.reps) || 2);
      next.interval = 0;
      next.dueAt = 0;
      next.updatedAt = now;
      state.vocab[wordId] = next;
      syncMasteredToday(wordId, wasMastered, true);
      resolveTroubleStep(wordId, true, true);
      recordActivity(1, 10);
    }
    return next.status === 'mastered';
  }

  function recordQuizVocab(wordId, isCorrect, reason = 'quiz') {
    const id = String(wordId || '').trim();
    if (!id) return null;
    if (!isCorrect) {
      const prev = state.vocab[id] || {
        reps: 0,
        interval: 0,
        ease: 2.5,
        dueAt: 0,
        status: 'new',
        wrongCount: 0,
        favorite: false
      };
      const next = Object.assign({}, prev, {
        wrongCount: (Number(prev.wrongCount) || 0) + 1,
        updatedAt: monotonicNow()
      });
      state.vocab[id] = next;
      recordTrouble(id, reason || 'quiz');
      recordActivity(1, 4);
      return next;
    }
    resolveTroubleStep(id, true);
    recordActivity(1, 12);
    return state.vocab[id] || null;
  }

  function recordDashScore(score) {
    if (score > (state.bestDashScore || 0)) {
      state.bestDashScore = score;
    }
    if (score > 0) recordActivity(1, Math.min(80, score * 2));
    else save();
  }

  function recordSpeakingResult(targetText, report) {
    if (!report || typeof report.overallScore !== 'number') return;
    state.speakingHistory = state.speakingHistory || [];
    state.speakingHistory.unshift({
      text: String(targetText || '').slice(0, 120),
      score: report.overallScore,
      engine: report.engine || 'local-ipa',
      date: todayStr()
    });
    if (state.speakingHistory.length > 25) state.speakingHistory.length = 25;

    state.weakPhonemes = state.weakPhonemes || {};
    (report.words || []).forEach(w => {
      (w.phonemes || []).forEach((ph, idx, arr) => {
        if (!ph.isStress && (ph.status === 'miss' || ph.status === 'warn')) {
          const isEnd = idx === arr.length - 1;
          const key = isEnd ? `END:${ph.symbol}` : ph.symbol;
          state.weakPhonemes[key] = (state.weakPhonemes[key] || 0) + (ph.status === 'miss' ? 2 : 1);
        }
      });
    });
    recordActivity(1, report.overallScore >= 80 ? 18 : 10);
  }

  function getWeakPhonemes(limit = 6) {
    const map = state.weakPhonemes || {};
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([key, count]) => ({
        key,
        symbol: key.startsWith('END:') ? key.slice(4) : key,
        isEnding: key.startsWith('END:'),
        count
      }));
  }

  // Encode custom set cleanly into shareable URL hash payload
  function encodeCustomSetShare(setObj) {
    const payload = {
      t: setObj.title,
      w: (setObj.words || []).slice(0, 80).map(x => [x.word, x.pos || 'n', x.ipa || '', x.meaning])
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function importSharedSetPayload(encoded) {
    let b64 = String(encoded || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !parsed.t || !Array.isArray(parsed.w) || !parsed.w.length) {
      throw new Error('Link chia sẻ bộ từ không hợp lệ.');
    }
    const rows = parsed.w
      .filter(row => Array.isArray(row) && row[0] && row[3])
      .map(row => ({ word: String(row[0]).trim(), pos: String(row[1] || 'n').trim(), ipa: String(row[2] || '').trim(), meaning: String(row[3]).trim() }));
    return commitCustomSet(`${String(parsed.t).trim()} (Chia sẻ)`, rows);
  }

  function inferCustomWordPos(word) {
    const clean = String(word || '').trim().toLowerCase();
    if (!clean) return 'n';
    const catalog = window.TOEIC_VOCAB || [];
    for (let i = 0; i < catalog.length; i++) {
      if (catalog[i] && String(catalog[i].word || '').trim().toLowerCase() === clean && catalog[i].pos) {
        return catalog[i].pos;
      }
    }
    if (/(?:ate|ize|ise|ify|ite)$/.test(clean) && !/(?:certificate|candidate|estate|climate|private|template|rate|date|state|site)$/.test(clean)) return 'v';
    if (/(?:tion|sion|ment|ness|ity|ance|ence|ancy|ency|ship|ism)$/.test(clean)) return 'n';
    if (/(?:ous|ful|less|ive|able|ible|al|ic)$/.test(clean) && !/(?:manual|proposal|approval|arrival|renewal|rental|schedule|material|journal)$/.test(clean)) return 'adj';
    if (/ly$/.test(clean) && clean.length > 4) return 'adv';
    return 'n';
  }

  function addCustomSet(title, rawLines) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) throw new Error('Vui lòng nhập tên bộ từ.');
    const lines = String(rawLines || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const rows = [];
    lines.forEach(line => {
      // Support: "Word | meaning", "Word | ipa | meaning", "Word - meaning", or "Word | pos | ipa | meaning"
      let parts = line.includes('|') ? line.split('|').map(s => s.trim()) : line.split(/\s+[-–:]\s+/).map(s => s.trim());
      if (parts.length < 2 || !parts[0] || !parts[parts.length - 1]) return;
      const word = parts[0];
      let pos = inferCustomWordPos(word);
      let ipa = '';
      let meaning = parts[parts.length - 1];
      if (parts.length === 3) {
        ipa = parts[1].startsWith('/') ? parts[1] : '';
        if (!ipa) pos = parts[1];
      } else if (parts.length >= 4) {
        pos = parts[1];
        ipa = parts[2];
        meaning = parts[3];
      }
      rows.push({ word, pos, ipa, meaning });
    });
    return commitCustomSet(cleanTitle, rows);
  }

  function commitCustomSet(cleanTitle, rows) {
    const nowTs = monotonicNow();
    let setId = `custom-${nowTs}`;
    let suffix = 1;
    while ((state.customSets || []).some(s => s && s.id === setId)) {
      setId = `custom-${nowTs}-${suffix++}`;
    }
    const words = [];
    rows.forEach((row, idx) => {
      const { word, pos, ipa, meaning } = row;
      const pair = window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function'
        ? window.ToeicIPA.resolvePair(word, pos, ipa, '')
        : { ipaUS: ipa, ipaUK: ipa };
      words.push({
        id: `${setId}_w${idx + 1}`,
        setId,
        topic: `${cleanTitle} (Bộ tự tạo)`,
        topicVi: cleanTitle,
        topicEn: 'Custom',
        category: 'Bộ từ của tôi',
        word,
        pos,
        ipa: ipa || pair.ipaUS || '',
        ipaUS: pair.ipaUS || ipa || '',
        ipaUK: pair.ipaUK || ipa || '',
        meaning,
        example: `Please use "${word}" in your daily TOEIC practice.`,
        spokenText: word
      });
    });

    if (!words.length) {
      throw new Error('Không tìm thấy dòng hợp lệ. Hãy nhập theo dạng: Từ tiếng Anh | Nghĩa tiếng Việt');
    }

    const newSet = {
      id: setId,
      title: cleanTitle,
      titleEn: 'Custom Set',
      category: 'Bộ từ của tôi',
      isCustom: true,
      createdAt: nowTs,
      updatedAt: nowTs,
      count: words.length,
      words
    };
    state.customSets.unshift(newSet);
    if (isPlainObject(state.deletedCustomSetIds)) delete state.deletedCustomSetIds[setId];
    save();
    return newSet;
  }

  function deleteCustomSet(setId) {
    // Protect the managed Saved Dictionary Words container from accidental deletion
    if (setId === SAVED_DICT_SET_ID) return false;
    const removedSet = (state.customSets || []).find(s => s.id === setId);
    state.customSets = (state.customSets || []).filter(s => s.id !== setId);
    if (removedSet) {
      if (!isPlainObject(state.deletedCustomSetIds)) state.deletedCustomSetIds = {};
      state.deletedCustomSetIds[setId] = monotonicNow();
      if (isPlainObject(state.dailyBatches)) delete state.dailyBatches[setId];
    }
    if (removedSet && Array.isArray(removedSet.words) && isPlainObject(state.trouble)) {
      removedSet.words.forEach(w => {
        if (w && w.id) delete state.trouble[w.id];
      });
    }
    if (removedSet && Array.isArray(removedSet.words) && isPlainObject(state.vocab)) {
      const kept = new Set();
      state.customSets.forEach(s => (s.words || []).forEach(w => { if (w && w.id) kept.add(w.id); }));
      removedSet.words.forEach(w => {
        if (w && w.id && !kept.has(w.id)) delete state.vocab[w.id];
      });
    }
    save();
    return Boolean(removedSet);
  }

  // Saved Dictionary Words & Lookup History
  function slugifyWord(wordText) {
    return String(wordText || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'word';
  }

  function normalizePosShort(rawPos) {
    const p = String(rawPos || '').trim().toLowerCase();
    if (!p) return 'word';
    if (p === 'noun' || p === 'n') return 'n';
    if (p === 'verb' || p === 'v') return 'v';
    if (p === 'adjective' || p === 'adj') return 'adj';
    if (p === 'adverb' || p === 'adv') return 'adv';
    if (p === 'preposition' || p === 'prep') return 'prep';
    if (p === 'conjunction' || p === 'conj') return 'conj';
    if (p === 'pronoun' || p === 'pron') return 'pron';
    if (p === 'interjection' || p === 'interj') return 'interj';
    return p;
  }

  function getSavedDictSet(createIfMissing = false) {
    if (!Array.isArray(state.customSets)) state.customSets = [];
    let setObj = state.customSets.find(s => s && s.id === SAVED_DICT_SET_ID);
    if (!setObj && createIfMissing) {
      setObj = {
        id: SAVED_DICT_SET_ID,
        title: 'Từ đã lưu từ Từ điển',
        titleEn: 'Saved Dictionary Words',
        category: 'Bộ từ của tôi',
        isCustom: true,
        isSavedDict: true,
        count: 0,
        words: []
      };
      state.customSets.unshift(setObj);
    }
    return setObj || null;
  }

  function buildSavedWordItem(entry) {
    const wordText = String((entry && entry.word) || entry || '').trim();
    const slug = slugifyWord(wordText);
    const id = `dict_${slug}`;

    let toeicMatch = entry && entry.toeicMatch ? entry.toeicMatch : null;
    if (!toeicMatch && Array.isArray(window.TOEIC_VOCAB)) {
      const low = wordText.toLowerCase();
      toeicMatch = window.TOEIC_VOCAB.find(w => String(w.word || '').trim().toLowerCase() === low) || null;
    }

    const firstMeaning = Array.isArray(entry?.meanings) ? entry.meanings[0] : null;
    const firstDefObj = Array.isArray(firstMeaning?.definitions) ? firstMeaning.definitions[0] : null;

    const pos = String(
      (toeicMatch && toeicMatch.pos) ||
      normalizePosShort(firstMeaning?.partOfSpeech || entry?.pos || 'word')
    ).trim() || 'word';

    const rawIpaUs = String(
      (toeicMatch && (toeicMatch.ipaUS || toeicMatch.ipa)) ||
      entry?.ipaUS ||
      entry?.ipaUs ||
      entry?.ipa ||
      ''
    ).trim();
    const rawIpaUk = String(
      (toeicMatch && toeicMatch.ipaUK) ||
      entry?.ipaUK ||
      entry?.ipaUk ||
      ''
    ).trim();
    const pairIpa = window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function'
      ? window.ToeicIPA.resolvePair(wordText, pos, rawIpaUs, rawIpaUk)
      : { ipaUS: rawIpaUs, ipaUK: rawIpaUk };
    const ipaUS = pairIpa.ipaUS || rawIpaUs || '/—/';
    const ipaUK = pairIpa.ipaUK || rawIpaUk || ipaUS;
    const ipa = ipaUS;

    let meaning = String((toeicMatch && toeicMatch.meaning) || entry?.viMeaning || '').trim();
    if (!meaning) {
      const engDef = String(firstDefObj?.definition || entry?.meaning || '').trim();
      if (engDef) {
        meaning = engDef.length > 160 ? `${engDef.slice(0, 157)}...` : engDef;
      } else {
        meaning = `Từ tiếng Anh (${pos})`;
      }
    }

    let example = String((toeicMatch && toeicMatch.example) || entry?.example || '').trim();
    if (!example && Array.isArray(entry?.meanings)) {
      for (let i = 0; i < entry.meanings.length && !example; i++) {
        const defs = entry.meanings[i]?.definitions || [];
        for (let j = 0; j < defs.length; j++) {
          if (defs[j] && defs[j].example) {
            example = String(defs[j].example).trim();
            break;
          }
        }
      }
    }
    if (!example) {
      example = `Practice using "${wordText}" in your daily TOEIC vocabulary study.`;
    }

    return {
      id,
      setId: SAVED_DICT_SET_ID,
      topic: 'Từ đã lưu từ Từ điển',
      topicVi: 'Từ đã lưu từ Từ điển',
      topicEn: 'Saved Dictionary Words',
      category: 'Bộ từ của tôi',
      word: wordText,
      pos,
      ipa,
      ipaUS,
      ipaUK,
      meaning,
      example,
      spokenText: wordText,
      savedAt: monotonicNow()
    };
  }

  function saveDictionaryWord(entry) {
    const wordText = String((entry && entry.word) || entry || '').trim();
    if (!wordText) {
      throw new Error('Không có từ hợp lệ để lưu.');
    }

    const setObj = getSavedDictSet(true);
    if (!Array.isArray(setObj.words)) setObj.words = [];
    const wordItem = buildSavedWordItem(entry);
    const low = wordText.toLowerCase();
    const existingIdx = setObj.words.findIndex(w => w.id === wordItem.id || String(w.word || '').trim().toLowerCase() === low);

    if (existingIdx >= 0) {
      setObj.words[existingIdx] = Object.assign({}, setObj.words[existingIdx], wordItem);
    } else {
      setObj.words.unshift(wordItem);
    }
    setObj.count = setObj.words.length;
    if (isPlainObject(state.deletedSavedDictWords)) delete state.deletedSavedDictWords[wordItem.id];
    const today = todayStr();
    if (isPlainObject(state.dailyBatches) && state.dailyBatches[SAVED_DICT_SET_ID] && state.dailyBatches[SAVED_DICT_SET_ID].date === today && Array.isArray(state.dailyBatches[SAVED_DICT_SET_ID].wordIds)) {
      if (!state.dailyBatches[SAVED_DICT_SET_ID].wordIds.includes(wordItem.id)) {
        state.dailyBatches[SAVED_DICT_SET_ID].wordIds.unshift(wordItem.id);
        state.dailyBatches[SAVED_DICT_SET_ID].createdAt = monotonicNow();
      }
    }
    save();
    return { saved: true, wordItem, setObj };
  }

  function removeSavedDictionaryWord(wordText) {
    const clean = String(wordText || '').trim();
    if (!clean) return false;
    const setObj = getSavedDictSet(false);
    if (!setObj || !Array.isArray(setObj.words)) return false;

    const targetId = `dict_${slugifyWord(clean)}`;
    const low = clean.toLowerCase();
    const before = setObj.words.length;
    setObj.words = setObj.words.filter(w => w.id !== targetId && String(w.word || '').trim().toLowerCase() !== low);
    if (setObj.words.length === before) return false;

    setObj.count = setObj.words.length;
    if (!isPlainObject(state.deletedSavedDictWords)) state.deletedSavedDictWords = {};
    state.deletedSavedDictWords[targetId] = monotonicNow();
    if (isPlainObject(state.trouble)) {
      delete state.trouble[targetId];
    }
    save();
    return true;
  }

  function isDictionaryWordSaved(wordText) {
    const clean = String(wordText || '').trim();
    if (!clean) return false;
    const setObj = getSavedDictSet(false);
    if (!setObj || !Array.isArray(setObj.words)) return false;

    const targetId = `dict_${slugifyWord(clean)}`;
    const low = clean.toLowerCase();
    return setObj.words.some(w => w.id === targetId || String(w.word || '').trim().toLowerCase() === low);
  }

  function recordDictHistory(word) {
    const clean = String(word || '').trim().toLowerCase();
    if (!clean) return getDictHistory();
    const next = [clean, ...(state.dictHistory || []).filter(w => w !== clean)].slice(0, MAX_DICT_HISTORY);
    state.dictHistory = next;
    save();
    return next.slice();
  }

  function getDictHistory() {
    return Array.isArray(state.dictHistory) ? state.dictHistory.slice(0, MAX_DICT_HISTORY) : [];
  }

  function getAllSets() {
    return [...(state.customSets || []), ...(window.TOEIC_SETS || [])];
  }

  function getAllWords() {
    const customWords = (state.customSets || []).flatMap(s => s.words || []);
    return [...customWords, ...(window.TOEIC_VOCAB || [])];
  }

  function getSetById(setId) {
    if (setId === 'virtual-starred') {
      const words = getAllWords().filter(w => state.vocab[w.id]?.favorite);
      return { id: 'virtual-starred', title: 'Từ đã gắn sao', titleEn: 'Starred Words', category: 'Bộ từ của tôi', isVirtual: true, count: words.length, words };
    }
    if (setId === 'virtual-weak') {
      const words = getTroubleQueue(Infinity);
      return { id: 'virtual-weak', title: 'Từ hay sai cần ôn kỹ', titleEn: 'Trouble Words', category: 'Bộ từ của tôi', isVirtual: true, count: words.length, words };
    }
    if (setId === SAVED_DICT_SET_ID) {
      const existing = getSavedDictSet(false);
      if (existing) return existing;
      return {
        id: SAVED_DICT_SET_ID,
        title: 'Từ đã lưu từ Từ điển',
        titleEn: 'Saved Dictionary Words',
        category: 'Bộ từ của tôi',
        isCustom: true,
        isSavedDict: true,
        count: 0,
        words: []
      };
    }
    return getAllSets().find(s => s.id === setId) || null;
  }

  function getSetProgress(set) {
    const words = set.words || [];
    let mastered = 0;
    let learning = 0;
    let starred = 0;
    words.forEach(w => {
      const rec = state.vocab[w.id];
      if (!rec) return;
      if (rec.status === 'mastered') mastered++;
      else if (rec.status === 'learning') learning++;
      if (rec.favorite) starred++;
    });
    const pct = words.length ? Math.round((mastered / words.length) * 100) : 0;
    return { total: words.length, mastered, learning, starred, pct };
  }

  function updateSettings(patch) {
    const nextSettings = Object.assign({}, state.settings, patch);
    delete nextSettings.showTactics;
    state.settings = nextSettings;
    save();
  }

  function setDailyGoal(goal) {
    state.dailyGoal = Math.max(1, Math.min(200, Math.round(Number(goal) || 25)));
    save();
  }

  function getStats() {
    const allWords = getAllWords();
    const now = Date.now();
    let mastered = 0;
    let learning = 0;
    let dueCount = 0;
    let starredCount = 0;

    allWords.forEach(w => {
      const rec = state.vocab[w.id];
      if (!rec) return;
      if (rec.status === 'mastered') mastered++;
      else if (rec.status === 'learning') {
        learning++;
        if (rec.dueAt > 0 && rec.dueAt <= now) dueCount++;
      }
      if (rec.favorite) starredCount++;
    });

    const validIds = new Set();
    allWords.forEach(w => {
      if (w && w.id) validIds.add(w.id);
    });
    const troubleCount = Object.keys(state.trouble || {}).filter(id => validIds.has(id)).length;
    const savedDictSet = getSavedDictSet(false);
    const savedDictCount = savedDictSet && Array.isArray(savedDictSet.words) ? savedDictSet.words.length : 0;
    const today = todayStr();

    const todayMasteredIds = Array.isArray(state.masteredLog?.[today])
      ? state.masteredLog[today].filter(id => validIds.has(id) && state.vocab[id]?.status === 'mastered')
      : [];

    let effectiveStreak = state.streak || 0;
    if (effectiveStreak > 0 && state.lastStudyDate && state.lastStudyDate !== today) {
      const prev = new Date(state.lastStudyDate + 'T00:00:00');
      const curr = new Date(today + 'T00:00:00');
      const diffDays = Math.round((curr - prev) / DAY_MS);
      if (!Number.isFinite(diffDays) || diffDays > 1) effectiveStreak = 0;
    }

    return {
      totalSets: (window.TOEIC_SETS || []).length,
      customSetCount: (state.customSets || []).length,
      totalVocab: allWords.length,
      mastered,
      learning,
      dueCount,
      starredCount,
      weakCount: troubleCount,
      troubleCount,
      savedDictCount,
      todayCount: todayMasteredIds.length,
      todayActivity: state.dailyLog[today] || 0,
      dailyGoal: state.dailyGoal,
      streak: effectiveStreak,
      xp: state.xp || 0,
      bestDashScore: state.bestDashScore || 0
    };
  }

  function getAudioCacheStats() {
    const empty = { count: 0, verifiedHumanCount: 0, unverifiedCount: 0, bytes: 0 };
    try {
      const raw = localStorage.getItem('toeic_dict_audio_cache_v2');
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;
      const entries = Object.values(parsed);
      let verifiedHumanCount = 0;
      let unverifiedCount = 0;
      entries.forEach(entry => {
        if (entry && entry.verifiedHuman) verifiedHumanCount += 1;
        else unverifiedCount += 1;
      });
      return {
        count: entries.length,
        verifiedHumanCount,
        unverifiedCount,
        bytes: raw.length
      };
    } catch (_) {
      return empty;
    }
  }

  // Export JSON suitable for saving as toeic-vocab-backup-YYYY-MM-DD.json
  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!isPlainObject(parsed) || !isPlainObject(parsed.vocab)) {
      throw new Error('File sao lưu không hợp lệ.');
    }
    const existingKey = state.settings && state.settings.geminiApiKey ? state.settings.geminiApiKey : '';
    const prevResetAt = Math.max(0, Number(state.resetAt) || 0);
    const prevUpdatedAt = Math.max(0, Number(state.updatedAt) || 0);
    state = normalizeState(parsed);
    const floorTs = Math.max(prevResetAt, Number(state.resetAt) || 0);
    const now = Math.max(Date.now(), floorTs + 1, prevUpdatedAt + 1, lastMonotonicTs + 1);
    lastMonotonicTs = now;
    state.resetAt = floorTs;

    if (isPlainObject(state.vocab)) {
      Object.keys(state.vocab).forEach(id => {
        const rec = state.vocab[id];
        if (rec && (Number(rec.updatedAt) || 0) < now) rec.updatedAt = now;
      });
    }
    if (isPlainObject(state.trouble)) {
      Object.keys(state.trouble).forEach(id => {
        const rec = state.trouble[id];
        if (rec && (Number(rec.lastAt) || 0) < now) rec.lastAt = now;
        if (isPlainObject(state.troubleResolvedAt)) delete state.troubleResolvedAt[id];
      });
    }
    if (Array.isArray(state.customSets)) {
      state.customSets.forEach(s => {
        if (!s || !s.id) return;
        if (s.id === SAVED_DICT_SET_ID) {
          (s.words || []).forEach(w => {
            if (!w || !w.id) return;
            if ((Number(w.savedAt) || 0) < now) w.savedAt = now;
            if (isPlainObject(state.deletedSavedDictWords)) delete state.deletedSavedDictWords[w.id];
          });
        } else {
          if ((Number(s.updatedAt || s.createdAt) || 0) < now) s.updatedAt = now;
          if (isPlainObject(state.deletedCustomSetIds)) delete state.deletedCustomSetIds[s.id];
        }
      });
    }
    if (isPlainObject(state.dailyBatches)) {
      Object.keys(state.dailyBatches).forEach(sid => {
        const b = state.dailyBatches[sid];
        if (b && (Number(b.createdAt) || 0) < now) b.createdAt = now;
      });
    }

    if (!state.settings.geminiApiKey && existingKey) {
      state.settings.geminiApiKey = existingKey;
    }
    state.updatedAt = now;
    save();
    return state;
  }

  function resetAll() {
    const keepKey = state.settings.geminiApiKey;
    const keepTheme = state.settings.theme;
    const now = monotonicNow();
    state = defaultState();
    state.settings.geminiApiKey = keepKey;
    state.settings.theme = keepTheme;
    state.resetAt = now;
    state.updatedAt = now;
    save();
    return state;
  }

  return {
    getState: () => state,
    computeNextSrs,
    previewSrsIntervals,
    captureVocabSnapshot,
    restoreVocabSnapshot,
    getSrsDueQueue,
    getSrsForecast,
    getDueTopicSummaries,
    getDailyBatch,
    advanceDailyBatch,
    reviewVocab,
    toggleFavorite,
    toggleMastered,
    recordQuizVocab,
    recordDashScore,
    recordTrouble,
    resolveTroubleStep,
    getTroubleQueue,
    getTroubleStats,
    saveDictionaryWord,
    removeSavedDictionaryWord,
    isDictionaryWordSaved,
    recordDictHistory,
    getDictHistory,
    recordSpeakingResult,
    getWeakPhonemes,
    encodeCustomSetShare,
    importSharedSetPayload,
    addCustomSet,
    deleteCustomSet,
    getAllSets,
    getAllWords,
    getSetById,
    getSetProgress,
    updateSettings,
    setDailyGoal,
    getStats,
    getAudioCacheStats,
    exportJson,
    importJson,
    resetAll,
    onChange,
    replaceStateSilent
  };
})();
