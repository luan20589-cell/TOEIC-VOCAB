// Full English Dictionary Engine — Free Dictionary API + Wiktionary Fallback, Safe HTML Sanitization, LRU Cache & Offline Catalog
window.ToeicDictionary = (function () {
  const CACHE_KEY = 'toeic_full_dict_cache_v1';
  const MAX_CACHE_ENTRIES = 150;
  const TRIM_CACHE_TO = 120;
  const FETCH_TIMEOUT_MS = 3500;
  const MAX_MEANINGS = 5;
  const MAX_DEFINITIONS = 4;
  const MAX_RELATED = 6;
  const MAX_EXAMPLE_LEN = 240;

  let testProviders = null;
  let memoryCache = loadCache();

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const valid = {};
      Object.keys(parsed).forEach(k => {
        const entry = parsed[k];
        if (entry && typeof entry === 'object' && typeof entry.word === 'string' && Array.isArray(entry.meanings)) {
          valid[k] = entry;
        }
      });
      return valid;
    } catch (_) {
      return {};
    }
  }

  function trimCacheMap(map, targetSize) {
    const keys = Object.keys(map);
    if (keys.length <= targetSize) return;
    keys
      .sort((a, b) => (Number(map[a]?.cachedAt) || 0) - (Number(map[b]?.cachedAt) || 0))
      .slice(0, keys.length - targetSize)
      .forEach(k => { delete map[k]; });
  }

  function saveCache() {
    if (Object.keys(memoryCache).length > MAX_CACHE_ENTRIES) {
      trimCacheMap(memoryCache, TRIM_CACHE_TO);
    }

    // Attempt write; on QuotaExceededError evict oldest half of entries and retry safely
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache));
        return true;
      } catch (_) {
        const keys = Object.keys(memoryCache);
        if (!keys.length) return false;
        const nextCount = Math.floor(keys.length / 2);
        if (nextCount <= 0) {
          memoryCache = {};
          try { localStorage.removeItem(CACHE_KEY); } catch (_ignored) {}
          return false;
        }
        trimCacheMap(memoryCache, nextCount);
      }
    }
    return false;
  }

  function normalizeQuery(query) {
    return String(query || '').trim().replace(/\s+/g, ' ');
  }

  function stripParentheticals(text) {
    return String(text || '')
      .replace(/\(\s*([^)]+?)\s*\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeAudioUrl(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (u.startsWith('//')) return `https:${u}`;
    if (/^(?:https?:|blob:|data:)/i.test(u)) return u;
    return '';
  }

  function detectAccentFromUrl(url) {
    const s = String(url || '').toLowerCase();
    if (/(?:^|[\/_-])en[-_]?(?:us|ca)(?:[._-]|$)|[-_](?:us|ca)(?:[-_]\d+)?\.(?:mp3|ogg|oga|wav|flac)(?:\?|$)/i.test(s)) {
      return 'en-US';
    }
    if (/(?:^|[\/_-])en[-_]?(?:uk|gb|au)(?:[._-]|$)|[-_](?:uk|gb|au)(?:[-_]\d+)?\.(?:mp3|ogg|oga|wav|flac)(?:\?|$)/i.test(s)) {
      return 'en-GB';
    }
    return '';
  }

  // Strictly sanitize Wiktionary HTML fragments without ever assigning raw HTML to innerHTML
  function sanitizeWiktionaryHtml(rawHtml) {
    const str = String(rawHtml || '');
    if (!str) return '';
    try {
      if (typeof DOMParser !== 'undefined') {
        const doc = new DOMParser().parseFromString(str, 'text/html');
        if (doc && doc.body) {
          doc.querySelectorAll('script, style, noscript, iframe, object, embed').forEach(el => el.remove());
          return String(doc.body.textContent || '').replace(/\s+/g, ' ').trim();
        }
      }
    } catch (_) {}
    return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function isOnline() {
    if (testProviders && Object.prototype.hasOwnProperty.call(testProviders, 'isOnline') && testProviders.isOnline !== undefined) {
      return typeof testProviders.isOnline === 'function'
        ? Boolean(testProviders.isOnline())
        : Boolean(testProviders.isOnline);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      return navigator.onLine;
    }
    return true;
  }

  async function doFetch(url, init) {
    if (testProviders && typeof testProviders.fetch === 'function') {
      return testProviders.fetch(url, init);
    }
    return fetch(url, init);
  }

  async function fetchJsonWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
    const ms = Math.max(50, Number(timeoutMs) || FETCH_TIMEOUT_MS);
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), ms) : null;
    try {
      const res = await doFetch(url, controller ? { signal: controller.signal } : undefined);
      if (timeoutId) clearTimeout(timeoutId);
      if (!res || !res.ok) {
        return { ok: false, status: res ? res.status : 0, networkError: false, data: null };
      }
      const data = await res.json();
      return { ok: true, status: res.status, networkError: false, data };
    } catch (_) {
      if (timeoutId) clearTimeout(timeoutId);
      return { ok: false, status: 0, networkError: true, data: null };
    }
  }

  function getCatalogWords() {
    if (window.ToeicStore && typeof window.ToeicStore.getAllWords === 'function') {
      return window.ToeicStore.getAllWords();
    }
    return Array.isArray(window.TOEIC_VOCAB) ? window.TOEIC_VOCAB : [];
  }

  function toToeicMatchSummary(item) {
    if (!item) return null;
    const pair = window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function'
      ? window.ToeicIPA.resolvePair(item.word, item.pos, item.ipaUS || item.ipa, item.ipaUK)
      : { ipaUS: item.ipaUS || item.ipa || '', ipaUK: item.ipaUK || '' };
    return {
      id: item.id,
      setId: item.setId,
      word: item.word,
      topicVi: item.topicVi || item.topic || '',
      pos: item.pos || '',
      ipa: item.ipa || '',
      ipaUS: pair.ipaUS || item.ipa || '',
      ipaUK: pair.ipaUK || '',
      meaning: item.meaning || '',
      example: item.example || '',
      collocations: Array.isArray(item.collocations) ? item.collocations.slice(0, MAX_RELATED) : [],
      familyIds: Array.isArray(item.familyIds) ? item.familyIds.slice(0, 12) : []
    };
  }

  function findToeicMatch(normQuery) {
    const low = normQuery.toLowerCase();
    const pdfWords = Array.isArray(window.TOEIC_VOCAB) ? window.TOEIC_VOCAB : [];
    const allWords = getCatalogWords();
    const searchOrder = pdfWords.length ? [pdfWords, allWords] : [allWords];

    for (let s = 0; s < searchOrder.length; s++) {
      const list = searchOrder[s];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (!item || !item.word) continue;
        const wLow = String(item.word).trim().toLowerCase();
        const spokenLow = String(item.spokenText || stripParentheticals(item.word)).trim().toLowerCase();
        if (wLow === low || spokenLow === low) {
          return toToeicMatchSummary(item);
        }
      }
    }
    return null;
  }

  function stripVietnameseAccents(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  function hasStrictVietnameseChars(q) {
    return /[ăđơưạảãấầẩẫậắằẳẵặẹẻẽếềểễệỉĩọỏõốồổỗộớờởỡợụủũứừửữựỳỷỹỵ]/i.test(String(q || ''));
  }

  function isVietnameseQuery(q) {
    const s = String(q || '').trim();
    if (!s) return false;
    return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(s);
  }

  function searchLocal(query, limit = 25) {
    const norm = normalizeQuery(query);
    if (!norm) return [];
    const low = norm.toLowerCase();
    const lowAscii = stripVietnameseAccents(low);
    const stemPrefix = lowAscii.replace(/[^a-z]/g, '').length >= 5 ? lowAscii.replace(/[^a-z]/g, '').slice(0, 6) : '';
    const maxItems = Math.max(1, Number(limit) || 25);

    const exact = [];
    const prefix = [];
    const meaningExact = [];
    const meaningFuzzy = [];
    const contains = [];
    const contextMatch = [];
    const topicFallback = [];
    const seenWords = new Set();

    const catalog = getCatalogWords();
    for (let i = 0; i < catalog.length; i++) {
      const item = catalog[i];
      if (!item || !item.word) continue;
      const wRaw = String(item.word).trim();
      const wLow = wRaw.toLowerCase();
      if (seenWords.has(wLow)) continue;

      const spokenLow = String(item.spokenText || stripParentheticals(wRaw)).trim().toLowerCase();
      const mLow = String(item.meaning || '').toLowerCase();
      const mAscii = stripVietnameseAccents(mLow);
      const tLow = `${item.topicVi || ''} ${item.topicEn || ''} ${item.topic || ''}`.toLowerCase();
      const tAscii = stripVietnameseAccents(tLow);
      const colLow = Array.isArray(item.collocations) ? item.collocations.join(' ').toLowerCase() : '';
      const exLow = String(item.example || '').toLowerCase();

      let bucket = null;
      if (wLow === low || spokenLow === low) bucket = exact;
      else if (wLow.startsWith(low) || spokenLow.startsWith(low)) bucket = prefix;
      else if (mLow.includes(low)) bucket = meaningExact;
      else if (lowAscii.length >= 2 && mAscii.includes(lowAscii)) bucket = meaningFuzzy;
      else if (wLow.includes(low) || spokenLow.includes(low)) bucket = contains;
      else if (colLow.includes(low) || exLow.includes(low) || (stemPrefix && (wLow.startsWith(stemPrefix) || colLow.includes(stemPrefix)))) bucket = contextMatch;
      else if (tLow.includes(low) || (lowAscii.length >= 3 && tAscii.includes(lowAscii))) bucket = topicFallback;

      if (bucket) {
        seenWords.add(wLow);
        bucket.push({
          id: item.id,
          setId: item.setId,
          word: wRaw,
          pos: item.pos || '',
          ipa: item.ipa || '',
          ipaUS: item.ipaUS || item.ipa || '',
          ipaUK: item.ipaUK || '',
          meaning: item.meaning || '',
          example: item.example || '',
          topicVi: item.topicVi || item.topic || '',
          inCache: Boolean(memoryCache[wLow]),
          source: 'toeic-catalog'
        });
      }
    }

    // Also include cached full-dictionary entries that are outside the TOEIC catalog
    Object.keys(memoryCache).forEach(cacheKey => {
      const cached = memoryCache[cacheKey];
      if (!cached || !cached.word) return;
      const wLow = String(cached.word).trim().toLowerCase();
      if (seenWords.has(wLow)) return;

      const firstMeaning = cached.meanings && cached.meanings[0];
      const firstDef = firstMeaning && firstMeaning.definitions && firstMeaning.definitions[0];
      const viText = String(cached.viMeaning || '').trim();
      const defText = String(firstDef?.definition || '');
      const meaningText = viText || defText;
      const defLow = `${viText} ${defText}`.toLowerCase();
      const defAscii = stripVietnameseAccents(defLow);

      let bucket = null;
      if (wLow === low) bucket = exact;
      else if (wLow.startsWith(low)) bucket = prefix;
      else if (defLow.includes(low)) bucket = meaningExact;
      else if (lowAscii.length >= 2 && defAscii.includes(lowAscii)) bucket = meaningFuzzy;
      else if (wLow.includes(low)) bucket = contains;

      if (bucket) {
        seenWords.add(wLow);
        bucket.push({
          id: `dict_${wLow.replace(/[^a-z0-9]+/g, '_')}`,
          setId: 'saved-dict-words',
          word: cached.word,
          pos: firstMeaning?.partOfSpeech || '',
          ipa: cached.ipaUs || cached.ipaUk || '',
          ipaUS: cached.ipaUs || cached.ipaUS || '',
          ipaUK: cached.ipaUk || cached.ipaUK || '',
          viMeaning: viText,
          meaning: meaningText,
          example: String(firstDef?.example || ''),
          topicVi: viText ? 'Từ điển Anh-Việt (đã lưu cache)' : 'Từ điển đã lưu cache',
          inCache: true,
          source: 'cache'
        });
      }
    });

    return [...exact, ...prefix, ...meaningExact, ...meaningFuzzy, ...contains, ...contextMatch, ...topicFallback].slice(0, maxItems);
  }

  function cleanStringList(list, maxLen = MAX_RELATED) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const item = String(list[i] || '').replace(/\s+/g, ' ').trim();
      if (!item) continue;
      const key = item.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
      if (out.length >= maxLen) break;
    }
    return out;
  }

  function capMeanings(rawMeanings) {
    if (!Array.isArray(rawMeanings)) return [];
    const out = [];
    for (let i = 0; i < rawMeanings.length && out.length < MAX_MEANINGS; i++) {
      const m = rawMeanings[i];
      if (!m) continue;
      const pos = String(m.partOfSpeech || '').trim() || 'word';
      const rawDefs = Array.isArray(m.definitions) ? m.definitions : [];
      const defs = [];
      for (let j = 0; j < rawDefs.length && defs.length < MAX_DEFINITIONS; j++) {
        const d = rawDefs[j];
        const defText = String(d?.definition || '').replace(/\s+/g, ' ').trim();
        if (!defText || /^\(?\s*this entry is a translation hub\.?\s*\)?$/i.test(defText)) continue;
        let ex = String(d?.example || '').replace(/\s+/g, ' ').trim();
        if (ex.length > MAX_EXAMPLE_LEN) ex = `${ex.slice(0, MAX_EXAMPLE_LEN - 3)}...`;
        defs.push({
          definition: defText,
          example: ex,
          synonyms: cleanStringList(d?.synonyms, MAX_RELATED),
          antonyms: cleanStringList(d?.antonyms, MAX_RELATED)
        });
      }
      if (!defs.length) continue;
      out.push({
        partOfSpeech: pos,
        definitions: defs,
        synonyms: cleanStringList(m.synonyms, MAX_RELATED),
        antonyms: cleanStringList(m.antonyms, MAX_RELATED)
      });
    }
    return out;
  }

  function parseFreeDictionaryPayload(data, fallbackWord) {
    if (!Array.isArray(data) || !data.length) return null;

    let word = fallbackWord;
    let ipaUs = '';
    let ipaUk = '';
    let audioUs = '';
    let audioUk = '';
    const variants = [];
    const rawMeanings = [];

    data.forEach(entry => {
      if (!entry || typeof entry !== 'object') return;
      if (entry.word && typeof entry.word === 'string' && word === fallbackWord) {
        word = entry.word.trim() || fallbackWord;
      }

      const phonetics = Array.isArray(entry.phonetics) ? entry.phonetics : [];
      phonetics.forEach(p => {
        if (!p) return;
        const txt = String(p.text || '').trim();
        const url = normalizeAudioUrl(p.audio);
        const accent = detectAccentFromUrl(url);
        if (txt) {
          const looksUk = window.ToeicIPA && typeof window.ToeicIPA.isLikelyUkIpa === 'function'
            ? window.ToeicIPA.isLikelyUkIpa(txt)
            : false;
          if ((accent === 'en-GB' || (!accent && looksUk)) && !ipaUk) ipaUk = txt;
          else if ((accent === 'en-US' || (!accent && !looksUk)) && !ipaUs) ipaUs = txt;
          else if (!ipaUs && accent !== 'en-GB') ipaUs = txt;
        }
        if (url) {
          if (accent === 'en-GB' && !audioUk) audioUk = url;
          else if (accent === 'en-US' && !audioUs) audioUs = url;
        }
        if (url || txt) {
          variants.push({
            audio: url,
            text: txt,
            accent,
            provider: 'Free Dictionary API'
          });
        }
      });

      if (!ipaUs && entry.phonetic) {
        ipaUs = String(entry.phonetic).trim();
      }

      if (Array.isArray(entry.meanings)) {
        entry.meanings.forEach(m => rawMeanings.push(m));
      }
    });

    const meanings = capMeanings(rawMeanings);
    if (!meanings.length) return null;

    return {
      word,
      ipaUs,
      ipaUk,
      audioUs,
      audioUk,
      variants,
      meanings,
      source: 'free-dictionary-api'
    };
  }

  function parseWiktionaryPayload(data, fallbackWord) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.en) || !data.en.length) {
      return null;
    }

    const rawMeanings = data.en.map(section => {
      const pos = sanitizeWiktionaryHtml(section.partOfSpeech || 'word').toLowerCase() || 'word';
      const defs = (Array.isArray(section.definitions) ? section.definitions : []).map(defItem => {
        const defText = sanitizeWiktionaryHtml(defItem?.definition || '');
        if (!defText || /^\(?\s*this entry is a translation hub\.?\s*\)?$/i.test(defText)) return null;
        let ex = '';
        if (Array.isArray(defItem?.parsedExamples) && defItem.parsedExamples.length) {
          ex = sanitizeWiktionaryHtml(defItem.parsedExamples[0]?.example || '');
        } else if (Array.isArray(defItem?.examples) && defItem.examples.length) {
          ex = sanitizeWiktionaryHtml(defItem.examples[0] || '');
        }
        const syns = Array.isArray(defItem?.synonyms)
          ? defItem.synonyms.map(s => sanitizeWiktionaryHtml(typeof s === 'string' ? s : s?.word || ''))
          : [];
        return {
          definition: defText,
          example: ex,
          synonyms: syns,
          antonyms: []
        };
      }).filter(Boolean);
      return {
        partOfSpeech: pos,
        definitions: defs,
        synonyms: [],
        antonyms: []
      };
    });

    const meanings = capMeanings(rawMeanings);
    if (!meanings.length) return null;

    return {
      word: fallbackWord,
      ipaUs: '',
      ipaUk: '',
      audioUs: '',
      audioUk: '',
      variants: [],
      meanings,
      source: 'wiktionary'
    };
  }

  // Parse English section definitions from Vietnamese Wiktionary (vi.wiktionary.org) wikitext
  function cleanViWikitextLine(rawLine) {
    let s = String(rawLine || '').trim();
    if (!s) return '';
    // Strip <ref>...</ref> and any raw HTML tags safely
    s = s.replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, ' ');
    s = sanitizeWiktionaryHtml(s);
    // Replace [[target|label]] -> label and [[word]] -> word
    s = s.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1');
    s = s.replace(/\[\[([^\]]+)\]\]/g, '$1');
    // Unwrap common gloss/link templates while dropping metadata-only templates
    for (let pass = 0; pass < 3; pass++) {
      const next = s.replace(/\{\{([^{}]+)\}\}/g, (_m, inner) => {
        const parts = String(inner).split('|').map(p => p.trim()).filter(Boolean);
        const tpl = (parts[0] || '').toLowerCase();
        if (tpl === 'l' || tpl === 'link' || tpl === 'm' || tpl === 'mention') {
          return parts[3] || parts[2] || '';
        }
        if (tpl === 'gloss' || tpl === 'non-gloss definition' || tpl === 'n-g' || tpl === 'qualifier' || tpl === 'q') {
          return parts[1] ? `(${parts[1]})` : '';
        }
        if (tpl === 'term' || tpl === 'lb' || tpl === 'label' || tpl === 'context') {
          const labels = parts.slice(tpl === 'term' ? 1 : 2).filter(p => p && !p.includes('='));
          return labels.length ? `(${labels.join(', ')})` : '';
        }
        return '';
      });
      if (next === s) break;
      s = next;
    }
    s = s.replace(/'''|''/g, '');
    s = s.replace(/\(\s*,?\s*\)/g, '');
    s = s.replace(/\s+([,.;:!?])/g, '$1');
    s = s.replace(/\s+/g, ' ').trim();
    s = s.replace(/^[,;:\-–—\s]+|[,;:\s]+$/g, '').trim();
    return s;
  }

  function parseViWiktionaryWikitext(wikitext) {
    const text = String(wikitext || '');
    if (!text) return [];
    const lines = text.split(/\r?\n/);
    let inEnglish = false;
    const foundEnglishHeader = /^==\s*(?:\{\{-en-\}\}|\{\{lang\|en\}\}|tiếng\s+anh|english)\s*==$/im.test(text);
    const defs = [];
    const seen = new Set();

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (/^==[^=]/.test(line)) {
        if (/^==\s*(?:\{\{-en-\}\}|\{\{lang\|en\}\}|tiếng\s+anh|english)\s*==$/i.test(line)) {
          inEnglish = true;
        } else if (inEnglish) {
          break;
        }
        continue;
      }
      if (foundEnglishHeader && !inEnglish) continue;
      if (/^#(?![*:;#])\s*/.test(line)) {
        const cleaned = cleanViWikitextLine(line.replace(/^#\s*/, ''));
        if (!cleaned || cleaned.length < 2) continue;
        const key = cleaned.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        defs.push(cleaned);
        if (defs.length >= 5) break;
      }
    }
    return defs;
  }

  function extractIpaFromViWikitext(wikitext) {
    const text = String(wikitext || '');
    if (!text) return { ipaUs: '', ipaUk: '' };
    let ipaUs = '';
    let ipaUk = '';
    const matches = [...text.matchAll(/\{\{IPA(?:-lite)?\|en\|([^}]+)\}\}/gi)];
    matches.forEach(m => {
      const parts = String(m[1] || '').split('|').map(p => p.trim()).filter(p => p.startsWith('/'));
      parts.forEach(p => {
        const clean = p.replace(/\s+/g, ' ').trim();
        if (!clean) return;
        const looksUk = window.ToeicIPA && typeof window.ToeicIPA.isLikelyUkIpa === 'function'
          ? window.ToeicIPA.isLikelyUkIpa(clean)
          : false;
        if (looksUk && !ipaUk) ipaUk = clean;
        else if (!looksUk && !ipaUs) ipaUs = clean;
      });
    });
    return { ipaUs, ipaUk };
  }

  async function fetchVietnameseFromWiktionary(normWord) {
    const slug = normWord.replace(/\s+/g, '_');
    const urls = [
      `https://vi.wiktionary.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&titles=${encodeURIComponent(slug)}&prop=revisions&rvprop=content&rvslots=main`
    ];
    if (slug !== slug.toLowerCase()) {
      urls.push(
        `https://vi.wiktionary.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&titles=${encodeURIComponent(slug.toLowerCase())}&prop=revisions&rvprop=content&rvslots=main`
      );
    }

    for (let i = 0; i < urls.length; i++) {
      const res = await fetchJsonWithTimeout(urls[i]);
      if (!res.ok || !res.data || Array.isArray(res.data) || typeof res.data !== 'object') continue;
      const pages = res.data?.query?.pages;
      if (!Array.isArray(pages) || !pages.length) continue;
      for (let p = 0; p < pages.length; p++) {
        const page = pages[p];
        if (!page || page.missing) continue;
        const rev = Array.isArray(page.revisions) ? page.revisions[0] : null;
        const content = rev?.slots?.main?.content || rev?.content || '';
        const defs = parseViWiktionaryWikitext(content);
        const wiktIpa = extractIpaFromViWikitext(content);
        if (defs.length) {
          return {
            viMeaning: defs[0],
            viMeanings: defs,
            viSource: 'vi-wiktionary',
            ipaUs: wiktIpa.ipaUs,
            ipaUk: wiktIpa.ipaUk
          };
        }
      }
    }
    return null;
  }

  function cleanMyMemoryText(rawText, originalQuery) {
    const s = sanitizeWiktionaryHtml(rawText || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE|PLEASE SELECT/i.test(s)) return '';
    if (s.toLowerCase() === String(originalQuery || '').trim().toLowerCase()) return '';
    return s;
  }

  async function fetchVietnameseFromMyMemory(normWord, fallbackEnglishDef) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(normWord)}&langpair=en|vi`;
    const res = await fetchJsonWithTimeout(url);
    if (res.ok && res.data && !Array.isArray(res.data) && typeof res.data === 'object') {
      const translated = cleanMyMemoryText(res.data?.responseData?.translatedText, normWord);
      if (translated) {
        return {
          viMeaning: translated,
          viMeanings: [translated],
          viSource: 'mymemory'
        };
      }
    }
    // If single word echoed untranslated, fall back to translating its concise English definition
    const shortDef = String(fallbackEnglishDef || '').trim();
    if (shortDef && shortDef.length <= 160) {
      const defUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(shortDef)}&langpair=en|vi`;
      const defRes = await fetchJsonWithTimeout(defUrl);
      if (defRes.ok && defRes.data && !Array.isArray(defRes.data) && typeof defRes.data === 'object') {
        const translatedDef = cleanMyMemoryText(defRes.data?.responseData?.translatedText, shortDef);
        if (translatedDef) {
          return {
            viMeaning: translatedDef,
            viMeanings: [translatedDef],
            viSource: 'mymemory'
          };
        }
      }
    }
    return null;
  }

  async function resolveVietnameseMeaning(normWord, toeicMatch, parsedEntry, onlineAllowed) {
    if (toeicMatch && toeicMatch.meaning) {
      return {
        viMeaning: toeicMatch.meaning,
        viMeanings: [toeicMatch.meaning],
        viSource: 'toeic-catalog'
      };
    }
    if (!onlineAllowed) {
      return { viMeaning: '', viMeanings: [], viSource: '' };
    }
    const fromWikt = await fetchVietnameseFromWiktionary(normWord);
    if (fromWikt && fromWikt.viMeaning) return fromWikt;

    const firstDef = parsedEntry?.meanings?.[0]?.definitions?.[0]?.definition || '';
    const fromMyMemory = await fetchVietnameseFromMyMemory(normWord, firstDef);
    if (fromMyMemory && fromMyMemory.viMeaning) return fromMyMemory;

    return { viMeaning: '', viMeanings: [], viSource: '' };
  }

  function resolveDualIpa(word, pos, rawUs, rawUk, toeicMatch) {
    const usSeed = rawUs || (toeicMatch && (toeicMatch.ipaUS || toeicMatch.ipa)) || '';
    const ukSeed = rawUk || (toeicMatch && toeicMatch.ipaUK) || '';
    if (window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function') {
      return window.ToeicIPA.resolvePair(word, pos, usSeed, ukSeed);
    }
    return { ipaUS: usSeed, ipaUK: ukSeed };
  }

  async function fetchEnglishWiktionaryIpa(normWord) {
    const slug = String(normWord || '').trim().replace(/\s+/g, '_');
    if (!slug) return { ipaUs: '', ipaUk: '' };
    const url = `https://en.wiktionary.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&titles=${encodeURIComponent(slug.toLowerCase())}&prop=revisions&rvprop=content&rvslots=main`;
    const res = await fetchJsonWithTimeout(url);
    if (!res.ok || !res.data || Array.isArray(res.data) || typeof res.data !== 'object') {
      return { ipaUs: '', ipaUk: '' };
    }
    const pages = res.data?.query?.pages;
    if (!Array.isArray(pages) || !pages.length) return { ipaUs: '', ipaUk: '' };
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      if (!page || page.missing) continue;
      const rev = Array.isArray(page.revisions) ? page.revisions[0] : null;
      const content = rev?.slots?.main?.content || rev?.content || '';
      const extracted = extractIpaFromViWikitext(content);
      if (extracted.ipaUs || extracted.ipaUk) return extracted;
    }
    return { ipaUs: '', ipaUk: '' };
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (!m) return n;
    if (!n) return m;
    const dp = new Array(n + 1);
    for (let j = 0; j <= n; j++) dp[j] = j;
    for (let i = 1; i <= m; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= n; j++) {
        const tmp = dp[j];
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
        prev = tmp;
      }
    }
    return dp[n];
  }

  function findSpellSuggestions(query, limit = 5) {
    const low = normalizeQuery(query).toLowerCase();
    if (!low || low.length < 3) return [];
    const maxDist = low.length <= 4 ? 1 : 2;
    const catalog = getCatalogWords();
    const seen = new Set();
    const scored = [];
    for (let i = 0; i < catalog.length; i++) {
      const it = catalog[i];
      if (!it || !it.word) continue;
      const wLow = String(it.word).trim().toLowerCase();
      if (wLow === low || seen.has(wLow)) continue;
      if (Math.abs(wLow.length - low.length) > maxDist) continue;
      const d = levenshtein(low, wLow);
      if (d > 0 && d <= maxDist) {
        seen.add(wLow);
        scored.push({
          dist: d,
          samePrefix: wLow[0] === low[0] ? 0 : 1,
          word: it.word,
          meaning: it.meaning || '',
          ipaUS: it.ipaUS || it.ipa || '',
          ipaUK: it.ipaUK || ''
        });
      }
    }
    return scored
      .sort((a, b) => (a.dist - b.dist) || (a.samePrefix - b.samePrefix) || a.word.localeCompare(b.word))
      .slice(0, limit);
  }

  async function enrichAudioFromProvider2(word, entry, toeicMatch) {
    const opts = {
      forceProvider2: true,
      accent: '',
      existingVariants: Array.isArray(entry.variants) ? entry.variants : [],
      pos: (toeicMatch && toeicMatch.pos) || (entry.meanings && entry.meanings[0]?.partOfSpeech) || '',
      ipa: (toeicMatch && toeicMatch.ipa) || entry.ipaUs || entry.ipaUk || ''
    };

    try {
      if (testProviders && typeof testProviders.lookupAudio === 'function') {
        return await testProviders.lookupAudio(word, opts);
      }
      if (window.ToeicTTS && typeof window.ToeicTTS.lookupDictionary === 'function') {
        return await window.ToeicTTS.lookupDictionary(word, opts);
      }
    } catch (_) {}
    return null;
  }

  const CACHE_ENTRY_VERSION = 2;

  function buildCacheableEntry(rawEntry) {
    const firstPos = rawEntry.meanings?.[0]?.partOfSpeech || '';
    const pair = resolveDualIpa(rawEntry.word, firstPos, rawEntry.ipaUs || rawEntry.ipaUS, rawEntry.ipaUk || rawEntry.ipaUK, null);
    return {
      cacheVer: CACHE_ENTRY_VERSION,
      word: rawEntry.word,
      ipaUs: pair.ipaUS || rawEntry.ipaUs || '',
      ipaUk: pair.ipaUK || rawEntry.ipaUk || '',
      ipaUS: pair.ipaUS || rawEntry.ipaUs || '',
      ipaUK: pair.ipaUK || rawEntry.ipaUk || '',
      audioUs: rawEntry.audioUs || '',
      audioUk: rawEntry.audioUk || '',
      viMeaning: String(rawEntry.viMeaning || '').trim(),
      viMeanings: cleanStringList(rawEntry.viMeanings || (rawEntry.viMeaning ? [rawEntry.viMeaning] : []), 5),
      viSource: String(rawEntry.viSource || '').trim(),
      verifiedHuman: Boolean(rawEntry.audioUs || rawEntry.audioUk || rawEntry.verifiedHuman),
      source: rawEntry.source,
      meanings: capMeanings(rawEntry.meanings),
      cachedAt: rawEntry.cachedAt || Date.now()
    };
  }

  function decorateResult(baseEntry, sourceOverride, toeicMatch, toeicSuggestions) {
    const savedCheck = Boolean(
      window.ToeicStore &&
      typeof window.ToeicStore.isDictionaryWordSaved === 'function' &&
      window.ToeicStore.isDictionaryWordSaved(baseEntry.word)
    );
    const firstPos = (toeicMatch && toeicMatch.pos) || baseEntry.meanings?.[0]?.partOfSpeech || '';
    const pair = resolveDualIpa(
      baseEntry.word,
      firstPos,
      baseEntry.ipaUs || baseEntry.ipaUS || '',
      baseEntry.ipaUk || baseEntry.ipaUK || '',
      toeicMatch
    );
    const rawViMeanings = (toeicMatch && toeicMatch.meaning)
      ? [toeicMatch.meaning]
      : cleanStringList(baseEntry.viMeanings || (baseEntry.viMeaning ? [baseEntry.viMeaning] : []), 5);
    const viMeaning = (toeicMatch && toeicMatch.meaning)
      || rawViMeanings[0]
      || String(baseEntry.viMeaning || '').trim();
    const viMeanings = rawViMeanings.length ? rawViMeanings : (viMeaning ? [viMeaning] : []);
    const viSource = (toeicMatch && toeicMatch.meaning)
      ? 'toeic-catalog'
      : String(baseEntry.viSource || '').trim();

    return {
      word: baseEntry.word,
      ipaUs: pair.ipaUS || '',
      ipaUk: pair.ipaUK || '',
      ipaUS: pair.ipaUS || '',
      ipaUK: pair.ipaUK || '',
      audioUs: baseEntry.audioUs || '',
      audioUk: baseEntry.audioUk || '',
      hasUsHuman: Boolean(baseEntry.audioUs),
      hasUkHuman: Boolean(baseEntry.audioUk),
      viMeaning,
      viMeanings,
      viSource,
      verifiedHuman: Boolean(baseEntry.audioUs || baseEntry.audioUk || baseEntry.verifiedHuman),
      source: sourceOverride || baseEntry.source,
      meanings: capMeanings(baseEntry.meanings),
      toeicMatch: toeicMatch || null,
      toeicSuggestions: Array.isArray(toeicSuggestions) ? toeicSuggestions.slice(0, 12) : [],
      spellSuggestions: [],
      isSaved: savedCheck,
      cachedAt: baseEntry.cachedAt || Date.now()
    };
  }

  async function lookup(query, opts = {}) {
    const normQuery = normalizeQuery(query);
    if (!normQuery) {
      return { status: 'empty', query: '', toeicSuggestions: [] };
    }

    const toeicMatch = findToeicMatch(normQuery);
    const toeicSuggestions = searchLocal(normQuery, 12);
    const viQuery = isVietnameseQuery(normQuery);
    const normLow = normQuery.toLowerCase();
    const hasViMeaningMatch = toeicSuggestions.some(s =>
      s && s.source === 'toeic-catalog' && String(s.meaning || '').toLowerCase().includes(normLow)
    );
    const treatedAsVietnamese = viQuery && !toeicMatch && (hasStrictVietnameseChars(normQuery) || hasViMeaningMatch);
    if (treatedAsVietnamese) {
      return {
        status: 'not-found',
        query: normQuery,
        isVietnameseQuery: true,
        viMatches: toeicSuggestions,
        toeicSuggestions,
        spellSuggestions: []
      };
    }
    const cacheKey = normQuery.toLowerCase();
    const onlineAllowed = isOnline() && opts.allowOnline !== false;

    if (!opts.skipCache && memoryCache[cacheKey]) {
      const cachedEntry = memoryCache[cacheKey];
      const needsRefresh = cachedEntry.cacheVer !== CACHE_ENTRY_VERSION && onlineAllowed;
      if (!needsRefresh) {
        // Upgrade legacy cache entry missing Vietnamese meaning when online
        if (!cachedEntry.viMeaning && !toeicMatch && onlineAllowed) {
          const viInfo = await resolveVietnameseMeaning(cachedEntry.word || normQuery, toeicMatch, cachedEntry, true);
          if (viInfo.viMeaning) {
            cachedEntry.viMeaning = viInfo.viMeaning;
            cachedEntry.viMeanings = viInfo.viMeanings;
            cachedEntry.viSource = viInfo.viSource;
            cachedEntry.cachedAt = Date.now();
            saveCache();
          }
        }
        return decorateResult(cachedEntry, 'cache', toeicMatch, toeicSuggestions);
      }
    }

    let networkFailed = false;
    let parsedEntry = null;

    if (onlineAllowed) {
      // Primary: Free Dictionary API
      const p1Url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normQuery.toLowerCase())}`;
      const p1Res = await fetchJsonWithTimeout(p1Url);
      if (p1Res.networkError) networkFailed = true;
      if (p1Res.ok && p1Res.data) {
        parsedEntry = parseFreeDictionaryPayload(p1Res.data, normQuery);
      }

      // Secondary fallback: English Wiktionary REST definitions (normalize spaces -> '_' and lowercase fallback on 404)
      if (!parsedEntry) {
        const slug = normQuery.replace(/\s+/g, '_');
        let wiktRes = await fetchJsonWithTimeout(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(slug)}`);
        if (wiktRes.networkError) networkFailed = true;
        if (!wiktRes.ok && !wiktRes.networkError && slug !== slug.toLowerCase()) {
          wiktRes = await fetchJsonWithTimeout(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(slug.toLowerCase())}`);
          if (wiktRes.networkError) networkFailed = true;
        }
        if (wiktRes.ok && wiktRes.data) {
          parsedEntry = parseWiktionaryPayload(wiktRes.data, normQuery);
        }
      }

      // Audio enrichment via Provider 2 when EITHER US or UK human recording is missing + Vietnamese meaning + Wiktionary IPA in parallel
      if (parsedEntry) {
        const needAudio = !parsedEntry.audioUs || !parsedEntry.audioUk;
        const needEnIpa = !parsedEntry.ipaUs && !parsedEntry.ipaUk && !toeicMatch;
        const [audioInfo, viInfo, enIpaInfo] = await Promise.all([
          needAudio ? enrichAudioFromProvider2(parsedEntry.word || normQuery, parsedEntry, toeicMatch) : Promise.resolve(null),
          resolveVietnameseMeaning(parsedEntry.word || normQuery, toeicMatch, parsedEntry, onlineAllowed),
          needEnIpa ? fetchEnglishWiktionaryIpa(parsedEntry.word || normQuery) : Promise.resolve(null)
        ]);

        if (audioInfo) {
          if (!parsedEntry.audioUs && audioInfo.usAudio) parsedEntry.audioUs = normalizeAudioUrl(audioInfo.usAudio);
          if (!parsedEntry.audioUk && audioInfo.ukAudio) parsedEntry.audioUk = normalizeAudioUrl(audioInfo.ukAudio);
          if (!parsedEntry.ipaUs && audioInfo.usIpa) parsedEntry.ipaUs = audioInfo.usIpa;
          if (!parsedEntry.ipaUk && audioInfo.ukIpa) parsedEntry.ipaUk = audioInfo.ukIpa;
        }
        if (enIpaInfo) {
          if (!parsedEntry.ipaUs && enIpaInfo.ipaUs) parsedEntry.ipaUs = enIpaInfo.ipaUs;
          if (!parsedEntry.ipaUk && enIpaInfo.ipaUk) parsedEntry.ipaUk = enIpaInfo.ipaUk;
        }
        if (viInfo && viInfo.viMeaning) {
          parsedEntry.viMeaning = viInfo.viMeaning;
          parsedEntry.viMeanings = viInfo.viMeanings;
          parsedEntry.viSource = viInfo.viSource;
          if (!parsedEntry.ipaUs && viInfo.ipaUs) parsedEntry.ipaUs = viInfo.ipaUs;
          if (!parsedEntry.ipaUk && viInfo.ipaUk) parsedEntry.ipaUk = viInfo.ipaUk;
        }

        const firstPos = (toeicMatch && toeicMatch.pos) || parsedEntry.meanings?.[0]?.partOfSpeech || '';
        const pair = resolveDualIpa(parsedEntry.word || normQuery, firstPos, parsedEntry.ipaUs, parsedEntry.ipaUk, toeicMatch);
        parsedEntry.ipaUs = pair.ipaUS;
        parsedEntry.ipaUk = pair.ipaUK;

        const cacheable = buildCacheableEntry(parsedEntry);
        memoryCache[cacheKey] = cacheable;
        saveCache();
        return decorateResult(cacheable, parsedEntry.source, toeicMatch, toeicSuggestions);
      }
    }

    // Preserve previous cached dictionary entry if online refresh failed
    if (!parsedEntry && !opts.skipCache && memoryCache[cacheKey]) {
      return decorateResult(memoryCache[cacheKey], 'cache', toeicMatch, toeicSuggestions);
    }

    // Offline / API-miss fallback to local 2,106-word TOEIC catalog
    if (toeicMatch) {
      const pair = resolveDualIpa(toeicMatch.word, toeicMatch.pos, toeicMatch.ipaUS || toeicMatch.ipa, toeicMatch.ipaUK, toeicMatch);
      const offlineEntry = {
        word: toeicMatch.word,
        ipaUs: pair.ipaUS || toeicMatch.ipa || '',
        ipaUk: pair.ipaUK || '',
        audioUs: '',
        audioUk: '',
        viMeaning: toeicMatch.meaning || '',
        viMeanings: toeicMatch.meaning ? [toeicMatch.meaning] : [],
        viSource: 'toeic-catalog',
        verifiedHuman: false,
        source: 'offline-catalog',
        meanings: [
          {
            partOfSpeech: toeicMatch.pos || 'word',
            definitions: [
              {
                definition: toeicMatch.meaning,
                example: toeicMatch.example || '',
                synonyms: Array.isArray(toeicMatch.collocations) ? toeicMatch.collocations.slice(0, MAX_RELATED) : [],
                antonyms: []
              }
            ],
            synonyms: [],
            antonyms: []
          }
        ],
        cachedAt: Date.now()
      };
      return decorateResult(offlineEntry, 'offline-catalog', toeicMatch, toeicSuggestions);
    }

    const spellSuggestions = findSpellSuggestions(normQuery, 5);

    if (!onlineAllowed || networkFailed) {
      return {
        status: 'offline-miss',
        query: normQuery,
        isVietnameseQuery: treatedAsVietnamese,
        viMatches: treatedAsVietnamese ? toeicSuggestions : [],
        toeicSuggestions,
        spellSuggestions
      };
    }

    return {
      status: 'not-found',
      query: normQuery,
      isVietnameseQuery: treatedAsVietnamese,
      viMatches: treatedAsVietnamese ? toeicSuggestions : [],
      toeicSuggestions,
      spellSuggestions
    };
  }

  const EXAMPLES_CACHE_KEY = 'toeic_fc_examples_cache_v1';
  const EXAMPLES_CACHE_MAX = 250;
  let examplesCache = (function loadExamplesCache() {
    try {
      const raw = localStorage.getItem(EXAMPLES_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  })();

  function saveExamplesCache() {
    try {
      const keys = Object.keys(examplesCache);
      if (keys.length > EXAMPLES_CACHE_MAX) {
        keys.sort((a, b) => (examplesCache[a]?.ts || 0) - (examplesCache[b]?.ts || 0));
        keys.slice(0, keys.length - 200).forEach(k => delete examplesCache[k]);
      }
      localStorage.setItem(EXAMPLES_CACHE_KEY, JSON.stringify(examplesCache));
    } catch (_) { /* ignore quota */ }
  }

  function getCachedWordExamples(word) {
    const clean = normalizeQuery(String(word || '').replace(/\([^)]*\)/g, ' ')) || normalizeQuery(word);
    const key = clean.toLowerCase();
    if (!key) return null;
    const hit = examplesCache[key];
    return hit && Array.isArray(hit.items) && hit.items.length ? hit.items : null;
  }

  async function translateSentenceEnToVi(sentence) {
    if (!isOnline()) return '';
    const clean = String(sentence || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=en|vi`;
      const res = await fetchJsonWithTimeout(url, 6000);
      if (res.ok && res.data && typeof res.data === 'object') {
        return cleanMyMemoryText(res.data?.responseData?.translatedText, clean);
      }
    } catch (_) {}
    return '';
  }

  function extractFreeDictExamples(data, word) {
    if (!Array.isArray(data)) return [];
    const seen = new Set();
    const preferred = [];
    const others = [];
    const stem = String(word || '').trim().toLowerCase().replace(/[^a-z\s-]/g, '').split(/\s+/)[0] || '';
    data.forEach(entry => {
      (Array.isArray(entry?.meanings) ? entry.meanings : []).forEach(m => {
        (Array.isArray(m?.definitions) ? m.definitions : []).forEach(d => {
          const ex = String(d?.example || '').replace(/\s+/g, ' ').trim();
          if (!ex || ex.length < 12 || ex.length > 200) return;
          const low = ex.toLowerCase();
          if (seen.has(low)) return;
          seen.add(low);
          if (stem && stem.length >= 3 && low.includes(stem.slice(0, Math.min(stem.length, 5)))) {
            preferred.push(ex);
          } else {
            others.push(ex);
          }
        });
      });
    });
    return [...preferred, ...others].slice(0, 2);
  }

  async function getWordExamplesWithVi(word, fallbackExample) {
    const cleanWord = normalizeQuery(String(word || '').replace(/\([^)]*\)/g, ' ')) || normalizeQuery(word);
    const key = cleanWord.toLowerCase();
    const fb = String(fallbackExample || '').replace(/\s+/g, ' ').trim();
    if (!key) return fb ? [{ en: fb, vi: '', source: 'toeic' }] : [];

    const cached = getCachedWordExamples(cleanWord);
    if (cached && cached.some(it => it.vi)) return cached;

    let enList = [];
    let fromFreeDict = false;

    // Reuse cached full-dictionary examples if already fetched, avoiding a duplicate Free Dictionary API call
    const dictCached = memoryCache[key];
    if (dictCached && Array.isArray(dictCached.meanings)) {
      enList = extractFreeDictExamples([dictCached], cleanWord);
      fromFreeDict = enList.length > 0;
    }

    if (!enList.length && isOnline()) {
      const p1Url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`;
      const p1Res = await fetchJsonWithTimeout(p1Url, 5500);
      if (p1Res.ok && p1Res.data) {
        enList = extractFreeDictExamples(p1Res.data, cleanWord);
        fromFreeDict = enList.length > 0;
      }
    }

    const items = enList.map(en => ({ en, vi: '', source: 'free-dictionary-api' }));
    if (items.length < 2 && fb && !items.some(it => it.en.toLowerCase() === fb.toLowerCase())) {
      items.push({ en: fb, vi: '', source: 'toeic' });
    }
    const finalItems = items.slice(0, 2);

    if (isOnline() && finalItems.length) {
      const translated = await Promise.all(finalItems.map(it => translateSentenceEnToVi(it.en)));
      finalItems.forEach((it, idx) => {
        if (translated[idx]) it.vi = translated[idx];
      });
    }

    if (finalItems.length && (fromFreeDict || finalItems.some(it => it.vi))) {
      examplesCache[key] = { items: finalItems, ts: Date.now() };
      saveExamplesCache();
    }
    return finalItems;
  }

  function getCacheStats() {
    let bytes = 0;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      bytes = raw ? raw.length : 0;
    } catch (_) {
      bytes = 0;
    }
    return {
      count: Object.keys(memoryCache).length,
      bytes
    };
  }

  function clearCache() {
    memoryCache = {};
    examplesCache = {};
    try {
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(EXAMPLES_CACHE_KEY);
    } catch (_) {}
  }

  function _setProvidersForTest(mockObj) {
    testProviders = mockObj || null;
  }

  return {
    lookup,
    searchLocal,
    isVietnameseQuery,
    hasStrictVietnameseChars,
    findSpellSuggestions,
    getCachedWordExamples,
    getWordExamplesWithVi,
    translateSentenceEnToVi,
    fetchJsonWithTimeout,
    getCacheStats,
    clearCache,
    _setProvidersForTest
  };
})();
