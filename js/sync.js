// Optional Supabase Cloud Sync — isolates every user via Auth + Postgres RLS (public.user_state)
// Keeps settings.geminiApiKey strictly local on each device (never uploaded or overwritten from cloud).
window.ToeicSync = (function () {
  const SUPABASE_URL = 'https://slbkyexrdhdmqftcazvx.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_esvKE5wh21-L14LGb55rmQ_4-gc3SNM';
  const TABLE = 'user_state';
  const PUSH_DEBOUNCE_MS = 1800;

  let client = null;
  let user = null;
  let status = 'idle'; // idle | offline | syncing | synced | error
  let lastSyncedAt = 0;
  let lastError = '';
  let pushTimer = null;
  let activeSync = null;
  let initialized = false;
  const listeners = new Set();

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
      lastError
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
    const newer = remUpd > locUpd ? rem : loc;

    const dailyLog = {};
    const locLog = isPlainObject(loc.dailyLog) ? loc.dailyLog : {};
    const remLog = isPlainObject(rem.dailyLog) ? rem.dailyLog : {};
    new Set([...Object.keys(locLog), ...Object.keys(remLog)]).forEach(k => {
      dailyLog[k] = Math.max(Number(locLog[k]) || 0, Number(remLog[k]) || 0);
    });

    const masteredLog = {};
    const locMLog = isPlainObject(loc.masteredLog) ? loc.masteredLog : {};
    const remMLog = isPlainObject(rem.masteredLog) ? rem.masteredLog : {};
    new Set([...Object.keys(locMLog), ...Object.keys(remMLog)]).forEach(k => {
      const mergedIds = Array.from(new Set([
        ...(Array.isArray(locMLog[k]) ? locMLog[k] : []),
        ...(Array.isArray(remMLog[k]) ? remMLog[k] : [])
      ].filter(id => typeof id === 'string' && id)));
      if (mergedIds.length) masteredLog[k] = mergedIds;
    });

    const vocab = {};
    const locV = isPlainObject(loc.vocab) ? loc.vocab : {};
    const remV = isPlainObject(rem.vocab) ? rem.vocab : {};
    new Set([...Object.keys(locV), ...Object.keys(remV)]).forEach(id => {
      if (locV[id] && remV[id]) vocab[id] = mergeVocabRecord(locV[id], remV[id]);
      else vocab[id] = Object.assign({}, locV[id] || remV[id]);
    });

    const trouble = {};
    const locT = isPlainObject(loc.trouble) ? loc.trouble : {};
    const remT = isPlainObject(rem.trouble) ? rem.trouble : {};
    new Set([...Object.keys(locT), ...Object.keys(remT)]).forEach(id => {
      if (locT[id] && remT[id]) {
        trouble[id] = Object.assign({}, (Number(remT[id].lastAt) || 0) > (Number(locT[id].lastAt) || 0) ? remT[id] : locT[id]);
      } else {
        trouble[id] = Object.assign({}, locT[id] || remT[id]);
      }
    });

    const setsMap = new Map();
    const mergeSet = s => {
      if (!isPlainObject(s) || !s.id || !Array.isArray(s.words)) return;
      const prev = setsMap.get(s.id);
      if (!prev) {
        setsMap.set(s.id, JSON.parse(JSON.stringify(s)));
        return;
      }
      const wordMap = new Map();
      [...(prev.words || []), ...s.words].forEach(w => {
        if (isPlainObject(w) && w.id) wordMap.set(w.id, Object.assign({}, w));
      });
      const words = Array.from(wordMap.values());
      setsMap.set(s.id, Object.assign({}, prev, s, { words, count: words.length }));
    };
    (Array.isArray(rem.customSets) ? rem.customSets : []).forEach(mergeSet);
    (Array.isArray(loc.customSets) ? loc.customSets : []).forEach(mergeSet);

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
    const locSettings = isPlainObject(loc.settings) ? loc.settings : {};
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
      vocab,
      trouble,
      customSets: Array.from(setsMap.values()),
      dictHistory,
      speakingHistory,
      weakPhonemes,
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
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushNow();
    }, PUSH_DEBOUNCE_MS);
  }

  async function pushNow() {
    if (!client || !user) return { ok: false, reason: 'signed-out' };
    if (activeSync) return activeSync;
    const Store = window.ToeicStore;
    if (!Store) return { ok: false, reason: 'no-store' };
    status = 'syncing';
    lastError = '';
    emit();
    const run = (async () => {
      try {
        const clean = stripSecrets(Store.getState());
        const nowIso = new Date().toISOString();
        const { error } = await client
          .from(TABLE)
          .upsert({ user_id: user.id, state: clean, updated_at: nowIso }, { onConflict: 'user_id' });
        if (error) throw error;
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
        const remoteState = data && isPlainObject(data.state) ? data.state : null;
        const merged = remoteState ? mergeStates(localState, remoteState) : stripSecrets(localState);

        if (remoteState) {
          Store.replaceStateSilent(merged);
        }

        const clean = stripSecrets(Store.getState());
        const { error: upsertErr } = await client
          .from(TABLE)
          .upsert({ user_id: user.id, state: clean, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (upsertErr) throw upsertErr;

        status = 'synced';
        lastSyncedAt = Date.now();
        return { ok: true, pulled: Boolean(remoteState) };
      } catch (err) {
        status = 'error';
        lastError = friendlyAuthError(err);
        return { ok: false, error: lastError };
      } finally {
        activeSync = null;
        emit();
      }
    })();
    activeSync = run;
    return run;
  }

  async function signUp(email, password) {
    if (!client) return { ok: false, error: 'Không kết nối được dịch vụ đồng bộ (offline).' };
    try {
      const { data, error } = await client.auth.signUp({ email: String(email || '').trim(), password: String(password || '') });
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
          if (document.visibilityState === 'visible' && user && Date.now() - lastSyncedAt > 15000) {
            syncNow();
          }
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
