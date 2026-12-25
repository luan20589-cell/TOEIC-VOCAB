// Optional Supabase Cloud Sync — isolates every user via Auth + Postgres RLS (public.user_state)
// Keeps settings.geminiApiKey strictly local on each device (never uploaded or overwritten from cloud).
window.ToeicSync = (function () {
  const SUPABASE_URL = 'https://slbkyexrdhdmqftcazvx.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_esvKE5wh21-L14LGb55rmQ_4-gc3SNM';
  const TABLE = 'user_state';
  const PUSH_DEBOUNCE_MS = 1800;
  const LAST_SYNC_UID_KEY = 'toeic_last_sync_uid_v1';

  let client = null;
  let user = null;
  let status = 'idle'; // idle | offline | syncing | synced | error
  let lastSyncedAt = 0;
  let lastError = '';
  let remoteAppliedSeq = 0;
  let pushTimer = null;
  let activeSync = null;
  let pendingPush = false;
  let initialized = false;
  const listeners = new Set();

  function stateFingerprint(rawState) {
    const clean = stripSecrets(rawState);
    delete clean.updatedAt;
    return JSON.stringify(clean);
  }

  function getLastSyncUserId() {
    try { return localStorage.getItem(LAST_SYNC_UID_KEY) || ''; } catch (_) { return ''; }
  }
  function setLastSyncUserId(uid) {
    try {
      if (uid) localStorage.setItem(LAST_SYNC_UID_KEY, String(uid));
      else localStorage.removeItem(LAST_SYNC_UID_KEY);
    } catch (_) { /* ignore */ }
  }

  function mergeTimestampMaps(a, b) {
    const out = {};
    const objA = isPlainObject(a) ? a : {};
    const objB = isPlainObject(b) ? b : {};
    new Set([...Object.keys(objA), ...Object.keys(objB)]).forEach(k => {
      const ts = Math.max(Number(objA[k]) || 0, Number(objB[k]) || 0);
      if (ts > 0) out[k] = ts;
    });
    return out;
  }

  function emit() {
    const snap = getStatus();
    listeners.forEach(fn => {
      try { fn(snap); } catch (_) { /* ignore listener errors */ }
    });
  }

  function getStatus() {
    return {
      available: Boolean(client),
      user: user ? { id: user.id, email: user.email || '' } : null,
      status,
      lastSyncedAt,
      lastError,
      remoteAppliedSeq
    };
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function stripSecrets(rawState) {
    const copy = JSON.parse(JSON.stringify(rawState || {}));
    if (copy.settings && typeof copy.settings === 'object') {
      delete copy.settings.geminiApiKey;
    }
    return copy;
  }

  function mergeVocabRecord(a, b) {
    if (!isPlainObject(a)) return Object.assign({}, b);
    if (!isPlainObject(b)) return Object.assign({}, a);
    const aUpd = Number(a.updatedAt) || 0;
    const bUpd = Number(b.updatedAt) || 0;
    if (aUpd !== bUpd) {
      return Object.assign({}, aUpd > bUpd ? a : b);
    }
    const aReps = Number(a.reps) || 0;
    const bReps = Number(b.reps) || 0;
    let pick = a;
    if (bReps > aReps) pick = b;
    else if (bReps === aReps) {
      if (b.status === 'mastered' && a.status !== 'mastered') pick = b;
      else if (a.status === b.status && (Number(b.dueAt) || 0) > (Number(a.dueAt) || 0)) pick = b;
    }
    return Object.assign({}, pick, {
      favorite: Boolean(a.favorite || b.favorite),
      wrongCount: Math.max(Number(a.wrongCount) || 0, Number(b.wrongCount) || 0)
    });
  }

  function mergeStates(localRaw, remoteRaw) {
    const loc = isPlainObject(localRaw) ? localRaw : {};
    const rem = isPlainObject(remoteRaw) ? remoteRaw : {};
    const locUpd = Number(loc.updatedAt) || 0;
    const remUpd = Number(rem.updatedAt) || 0;
    const locReset = Number(loc.resetAt) || 0;
    const remReset = Number(rem.resetAt) || 0;
    const maxReset = Math.max(locReset, remReset);
    const locSettings = isPlainObject(loc.settings) ? loc.settings : {};

    // Respect resetAll() tombstone: never resurrect stale pre-reset progress from the other side
    if (locReset > 0 && remUpd <= locReset) {
      const kept = JSON.parse(JSON.stringify(loc));
      kept.resetAt = maxReset;
      kept.updatedAt = Math.max(locUpd, maxReset) || Date.now();
      kept.settings = Object.assign({}, locSettings, { geminiApiKey: locSettings.geminiApiKey || '' });
      return kept;
    }
    if (remReset > 0 && locUpd <= remReset) {
      const kept = JSON.parse(JSON.stringify(rem));
      kept.resetAt = maxReset;
      kept.updatedAt = Math.max(remUpd, maxReset) || Date.now();
      kept.settings = Object.assign({}, isPlainObject(rem.settings) ? rem.settings : {}, {
        geminiApiKey: locSettings.geminiApiKey || ''
      });
      return kept;
    }

    const newer = remUpd > locUpd ? rem : loc;
    const deletedCustomSetIds = mergeTimestampMaps(loc.deletedCustomSetIds, rem.deletedCustomSetIds);
    const deletedSavedDictWords = mergeTimestampMaps(loc.deletedSavedDictWords, rem.deletedSavedDictWords);
    const troubleResolvedAt = mergeTimestampMaps(loc.troubleResolvedAt, rem.troubleResolvedAt);

    const dailyLog = {};
    const locLog = isPlainObject(loc.dailyLog) ? loc.dailyLog : {};
    const remLog = isPlainObject(rem.dailyLog) ? rem.dailyLog : {};
    new Set([...Object.keys(locLog), ...Object.keys(remLog)]).forEach(k => {
      dailyLog[k] = Math.max(Number(locLog[k]) || 0, Number(remLog[k]) || 0);
    });

    const dailyBatches = {};
    const locBatches = isPlainObject(loc.dailyBatches) ? loc.dailyBatches : {};
    const remBatches = isPlainObject(rem.dailyBatches) ? rem.dailyBatches : {};
    new Set([...Object.keys(locBatches), ...Object.keys(remBatches)]).forEach(setId => {
      const pickValid = b => {
        if (!isPlainObject(b) || typeof b.date !== 'string' || !b.date) return null;
        const created = Number(b.createdAt) || 0;
        if (maxReset > 0 && created <= maxReset) return null;
        return b;
      };
      const lb = pickValid(locBatches[setId]);
      const rb = pickValid(remBatches[setId]);
      if (!lb && !rb) return;
      if (lb && !rb) { dailyBatches[setId] = JSON.parse(JSON.stringify(lb)); return; }
      if (rb && !lb) { dailyBatches[setId] = JSON.parse(JSON.stringify(rb)); return; }
      const dateCmp = String(rb.date).localeCompare(String(lb.date));
      const chosen = dateCmp > 0
        ? rb
        : dateCmp < 0
        ? lb
        : ((Number(rb.createdAt) || 0) > (Number(lb.createdAt) || 0) ? rb : lb);
      dailyBatches[setId] = JSON.parse(JSON.stringify(chosen));
    });

    const vocab = {};
    const locV = isPlainObject(loc.vocab) ? loc.vocab : {};
    const remV = isPlainObject(rem.vocab) ? rem.vocab : {};
    new Set([...Object.keys(locV), ...Object.keys(remV)]).forEach(id => {
      const mergedRec = (locV[id] && remV[id])
        ? mergeVocabRecord(locV[id], remV[id])
        : Object.assign({}, locV[id] || remV[id]);
      if (maxReset > 0 && (Number(mergedRec.updatedAt) || 0) <= maxReset) return;
      vocab[id] = mergedRec;
    });

    const masteredLog = {};
    const locMLog = isPlainObject(loc.masteredLog) ? loc.masteredLog : {};
    const remMLog = isPlainObject(rem.masteredLog) ? rem.masteredLog : {};
    new Set([...Object.keys(locMLog), ...Object.keys(remMLog)]).forEach(k => {
      const mergedIds = Array.from(new Set([
        ...(Array.isArray(locMLog[k]) ? locMLog[k] : []),
        ...(Array.isArray(remMLog[k]) ? remMLog[k] : [])
      ].filter(id => typeof id === 'string' && id && vocab[id] && vocab[id].status === 'mastered')));
      if (mergedIds.length) masteredLog[k] = mergedIds;
    });

    const trouble = {};
    const locT = isPlainObject(loc.trouble) ? loc.trouble : {};
    const remT = isPlainObject(rem.trouble) ? rem.trouble : {};
    new Set([...Object.keys(locT), ...Object.keys(remT)]).forEach(id => {
      const rec = (locT[id] && remT[id])
        ? Object.assign({}, (Number(remT[id].lastAt) || 0) > (Number(locT[id].lastAt) || 0) ? remT[id] : locT[id])
        : Object.assign({}, locT[id] || remT[id]);
      const recLastAt = Number(rec.lastAt) || 0;
      if (maxReset > 0 && recLastAt <= maxReset) return;
      const resolvedTs = Number(troubleResolvedAt[id]) || 0;
      if (resolvedTs > 0 && resolvedTs >= recLastAt) return;
      trouble[id] = rec;
    });

    const setsMap = new Map();
    const mergeSet = s => {
      if (!isPlainObject(s) || !s.id || !Array.isArray(s.words)) return;
      if (s.id !== 'saved-dict-words') {
        const setTs = Number(s.updatedAt || s.createdAt) || 0;
        if (maxReset > 0 && setTs <= maxReset) return;
        const delTs = Number(deletedCustomSetIds[s.id]) || 0;
        if (delTs > 0 && delTs >= setTs) return;
      }
      const prev = setsMap.get(s.id);
      if (!prev) {
        setsMap.set(s.id, JSON.parse(JSON.stringify(s)));
        return;
      }
      const prevTs = Number(prev.updatedAt || prev.createdAt) || 0;
      const nextTs = Number(s.updatedAt || s.createdAt) || 0;
      const wordMap = new Map();
      [...(prev.words || []), ...s.words].forEach(w => {
        if (!isPlainObject(w) || !w.id) return;
        const existingW = wordMap.get(w.id);
        if (!existingW || (Number(w.savedAt) || 0) > (Number(existingW.savedAt) || 0)) {
          wordMap.set(w.id, Object.assign({}, w));
        }
      });
      const words = Array.from(wordMap.values());
      const mergedMeta = nextTs > prevTs ? Object.assign({}, prev, s) : Object.assign({}, s, prev);
      setsMap.set(s.id, Object.assign(mergedMeta, { words, count: words.length }));
    };
    (Array.isArray(loc.customSets) ? loc.customSets : []).forEach(mergeSet);
    (Array.isArray(rem.customSets) ? rem.customSets : []).forEach(mergeSet);

    const savedDict = setsMap.get('saved-dict-words');
    if (savedDict && Array.isArray(savedDict.words)) {
      savedDict.words = savedDict.words.filter(w => {
        const savedTs = Number(w.savedAt) || 0;
        if (maxReset > 0 && savedTs <= maxReset) return false;
        const delTs = Number(deletedSavedDictWords[w.id]) || 0;
        return !(delTs > 0 && delTs >= savedTs);
      });
      savedDict.words.sort((a, b) => (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0));
      savedDict.count = savedDict.words.length;
    }

    const customSets = Array.from(setsMap.values()).sort((a, b) => {
      if (a.id === 'saved-dict-words' && b.id !== 'saved-dict-words') return -1;
      if (b.id === 'saved-dict-words' && a.id !== 'saved-dict-words') return 1;
      return (Number(b.updatedAt || b.createdAt) || 0) - (Number(a.updatedAt || a.createdAt) || 0);
    });

    const dictHistory = [];
    const seenDict = new Set();
    [...(Array.isArray(loc.dictHistory) ? loc.dictHistory : []), ...(Array.isArray(rem.dictHistory) ? rem.dictHistory : [])].forEach(q => {
      const low = String(q || '').trim().toLowerCase();
      if (!low || seenDict.has(low) || dictHistory.length >= 20) return;
      seenDict.add(low);
      dictHistory.push(low);
    });

    const speakingHistory = [];
    const seenSpk = new Set();
    [...(Array.isArray(loc.speakingHistory) ? loc.speakingHistory : []), ...(Array.isArray(rem.speakingHistory) ? rem.speakingHistory : [])].forEach(item => {
      if (!isPlainObject(item)) return;
      const key = `${item.date || ''}|${item.text || ''}|${item.score || ''}`;
      if (seenSpk.has(key)) return;
      seenSpk.add(key);
      speakingHistory.push(Object.assign({}, item));
    });
    speakingHistory.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    if (speakingHistory.length > 25) speakingHistory.length = 25;

    const weakPhonemes = {};
    const locPh = isPlainObject(loc.weakPhonemes) ? loc.weakPhonemes : {};
    const remPh = isPlainObject(rem.weakPhonemes) ? rem.weakPhonemes : {};
    new Set([...Object.keys(locPh), ...Object.keys(remPh)]).forEach(k => {
      weakPhonemes[k] = Math.max(Number(locPh[k]) || 0, Number(remPh[k]) || 0);
    });

    const lastDates = [loc.lastStudyDate, rem.lastStudyDate].filter(d => typeof d === 'string' && d).sort();
    const remSettings = isPlainObject(rem.settings) ? rem.settings : {};
    const mergedSettings = Object.assign({}, locSettings, remUpd > locUpd ? remSettings : locSettings);
    // Keep Gemini API key strictly on the current device
    mergedSettings.geminiApiKey = locSettings.geminiApiKey || '';

    return {
      dailyGoal: Number(newer.dailyGoal) || Number(loc.dailyGoal) || 25,
      streak: Math.max(Number(loc.streak) || 0, Number(rem.streak) || 0),
      xp: Math.max(Number(loc.xp) || 0, Number(rem.xp) || 0),
      bestDashScore: Math.max(Number(loc.bestDashScore) || 0, Number(rem.bestDashScore) || 0),
      lastStudyDate: lastDates.length ? lastDates[lastDates.length - 1] : null,
      dailyLog,
      masteredLog,
      dailyBatches,
      vocab,
      trouble,
      customSets,
      dictHistory,
      speakingHistory,
      weakPhonemes,
      resetAt: maxReset,
      deletedCustomSetIds,
      deletedSavedDictWords,
      troubleResolvedAt,
      settings: mergedSettings,
      updatedAt: Math.max(locUpd, remUpd) || Date.now()
    };
  }

  function friendlyAuthError(err) {
    const msg = String(err && err.message ? err.message : err || '');
    if (/invalid login credentials/i.test(msg)) return 'Sai email hoặc mật khẩu.';
    if (/email not confirmed/i.test(msg)) return 'Email chưa được xác nhận. Hãy mở hộp thư để bấm link xác nhận.';
    if (/user already registered/i.test(msg)) return 'Email này đã được đăng ký — hãy chuyển sang Đăng nhập.';
    if (/password should be at least/i.test(msg)) return 'Mật khẩu cần ít nhất 6 ký tự.';
    if (/rate limit|too many requests/i.test(msg)) return 'Gửi yêu cầu quá nhanh, vui lòng thử lại sau ít phút.';
    if (/failed to fetch|network/i.test(msg)) return 'Không kết nối được máy chủ đồng bộ (kiểm tra mạng).';
    return msg || 'Lỗi đồng bộ Supabase.';
  }

  function schedulePush() {
    if (!client || !user) return;
    if (activeSync) {
      pendingPush = true;
      return;
    }
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushNow();
    }, PUSH_DEBOUNCE_MS);
  }

  function flushPendingPush() {
    if (!client || !user) return;
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
      pushNow();
    } else if (pendingPush && !activeSync) {
      pendingPush = false;
      pushNow();
    }
  }

  async function pushNow() {
    if (!client || !user) return { ok: false, reason: 'signed-out' };
    if (activeSync) {
      pendingPush = true;
      return activeSync;
    }
    const Store = window.ToeicStore;
    if (!Store) return { ok: false, reason: 'no-store' };
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    status = 'syncing';
    lastError = '';
    emit();
    const run = (async () => {
      try {
        // Pull latest cloud state first so we never clobber updates from another device
        const { data, error: fetchErr } = await client
          .from(TABLE)
          .select('state, updated_at')
          .eq('user_id', user.id)
          .maybeSingle();
        if (fetchErr) throw fetchErr;

        const localState = Store.getState();
        const beforeFp = stateFingerprint(localState);
        const remoteState = data && isPlainObject(data.state) ? data.state : null;
        if (remoteState) {
          const merged = mergeStates(localState, remoteState);
          Store.replaceStateSilent(merged);
          if (stateFingerprint(Store.getState()) !== beforeFp) {
            remoteAppliedSeq += 1;
          }
        }

        const clean = stripSecrets(Store.getState());
        const nowIso = new Date().toISOString();
        const { error } = await client
          .from(TABLE)
          .upsert({ user_id: user.id, state: clean, updated_at: nowIso }, { onConflict: 'user_id' });
        if (error) throw error;
        setLastSyncUserId(user.id);
        status = 'synced';
        lastSyncedAt = Date.now();
        return { ok: true };
      } catch (err) {
        status = 'error';
        lastError = friendlyAuthError(err);
        return { ok: false, error: lastError };
      } finally {
        activeSync = null;
        emit();
        if (pendingPush && client && user) {
          pendingPush = false;
          pushNow();
        }
      }
    })();
    activeSync = run;
    return run;
  }

  async function syncNow() {
    if (!client || !user) return { ok: false, reason: 'signed-out' };
    if (activeSync) return activeSync;
    const Store = window.ToeicStore;
    if (!Store) return { ok: false, reason: 'no-store' };
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    status = 'syncing';
    lastError = '';
    emit();
    const run = (async () => {
      try {
        const { data, error } = await client
          .from(TABLE)
          .select('state, updated_at')
          .eq('user_id', user.id)
          .maybeSingle();
        if (error) throw error;

        const localState = Store.getState();
        const beforeFp = stateFingerprint(localState);
        const remoteState = data && isPlainObject(data.state) ? data.state : null;
        const prevUid = getLastSyncUserId();
        const switchedAccount = Boolean(prevUid && prevUid !== user.id);

        if (switchedAccount) {
          // Switching accounts on the same browser: never mix old account's local progress into the new account
          if (remoteState) {
            Store.replaceStateSilent(remoteState);
          } else {
            const keepTheme = localState?.settings?.theme || 'dark';
            Store.replaceStateSilent({ settings: { theme: keepTheme }, updatedAt: Date.now() });
          }
          remoteAppliedSeq += 1;
        } else if (remoteState) {
          const merged = mergeStates(localState, remoteState);
          Store.replaceStateSilent(merged);
          if (stateFingerprint(Store.getState()) !== beforeFp) {
            remoteAppliedSeq += 1;
          }
        }

        const clean = stripSecrets(Store.getState());
        const { error: upsertErr } = await client
          .from(TABLE)
          .upsert({ user_id: user.id, state: clean, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (upsertErr) throw upsertErr;

        setLastSyncUserId(user.id);
        status = 'synced';
        lastSyncedAt = Date.now();
        return { ok: true, pulled: Boolean(remoteState), switchedAccount };
      } catch (err) {
        status = 'error';
        lastError = friendlyAuthError(err);
        return { ok: false, error: lastError };
      } finally {
        activeSync = null;
        emit();
        if (pendingPush && client && user) {
          pendingPush = false;
          pushNow();
        }
      }
    })();
    activeSync = run;
    return run;
  }

  async function signUp(email, password) {
    if (!client) return { ok: false, error: 'Không kết nối được dịch vụ đồng bộ (offline).' };
    try {
      const redirectTo = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
        ? `${window.location.origin}${window.location.pathname}`
        : undefined;
      const payload = { email: String(email || '').trim(), password: String(password || '') };
      if (redirectTo) payload.options = { emailRedirectTo: redirectTo };
      const { data, error } = await client.auth.signUp(payload);
      if (error) throw error;
      if (data.session && data.user) {
        user = data.user;
        emit();
        await syncNow();
        return { ok: true, needsConfirm: false };
      }
      return { ok: true, needsConfirm: true };
    } catch (err) {
      return { ok: false, error: friendlyAuthError(err) };
    }
  }

  async function signIn(email, password) {
    if (!client) return { ok: false, error: 'Không kết nối được dịch vụ đồng bộ (offline).' };
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: String(email || '').trim(), password: String(password || '') });
      if (error) throw error;
      user = data.user;
      emit();
      await syncNow();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: friendlyAuthError(err) };
    }
  }

  async function signOut() {
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
    pendingPush = false;
    if (!client) { user = null; status = 'idle'; emit(); return { ok: true }; }
    try {
      await client.auth.signOut();
    } catch (_) { /* ignore */ }
    user = null;
    status = 'idle';
    lastSyncedAt = 0;
    lastError = '';
    emit();
    return { ok: true };
  }

  async function init() {
    if (initialized) return getStatus();
    initialized = true;
    const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
    if (isFile || !window.supabase || typeof window.supabase.createClient !== 'function') {
      status = 'offline';
      emit();
      return getStatus();
    }
    try {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
      if (window.ToeicStore && typeof window.ToeicStore.onChange === 'function') {
        window.ToeicStore.onChange(() => schedulePush());
      }
      client.auth.onAuthStateChange((_event, session) => {
        const nextUser = session && session.user ? session.user : null;
        const changed = (nextUser ? nextUser.id : null) !== (user ? user.id : null);
        user = nextUser;
        if (!user) {
          status = 'idle';
          lastError = '';
          emit();
        } else if (changed) {
          emit();
          syncNow();
        }
      });
      const { data } = await client.auth.getSession();
      user = data && data.session && data.session.user ? data.session.user : null;
      if (user) {
        await syncNow();
      } else {
        emit();
      }
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            flushPendingPush();
          } else if (document.visibilityState === 'visible' && user && Date.now() - lastSyncedAt > 15000) {
            syncNow();
          }
        });
      }
      if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', () => {
          flushPendingPush();
        });
      }
    } catch (err) {
      status = 'offline';
      lastError = friendlyAuthError(err);
      emit();
    }
    return getStatus();
  }

  return {
    init,
    getStatus,
    onChange,
    signUp,
    signIn,
    signOut,
    syncNow,
    pushNow,
    mergeStates,
    stripSecrets
  };
})();
