// Authoritative Multi-Provider Dictionary Audio (Free Dictionary API + Wiktionary/Wikimedia Commons) + Case-Aware TTS & Explicit Verification Status
window.ToeicTTS = (function () {
  const synth = window.speechSynthesis || null;
  const DICT_CACHE_KEY = 'toeic_dict_audio_cache_v2';
  const MAX_CACHE_ENTRIES = 420;
  const TRIM_CACHE_TO = 400;

  let activeQueueId = 0;
  let activeAudioEl = null;
  let cancelActiveAudio = null;
  let lastAudioSource = null; // 'dictionary' | 'tts'
  let lastStatus = {
    played: false,
    verifiedHuman: false,
    source: 'none',
    provider: 'none',
    accent: 'en-US',
    audioUrl: '',
    ipa: '',
    warningReason: '',
    text: ''
  };

  const statusListeners = new Set();
  const failedAudioUrls = new Set();
  let testProviders = null;

  // Case-aware TOEIC acronyms & heteronym display overrides for TTS
  // Uppercase acronym keys are matched case-sensitively ("IT" -> "I. T.", while lowercase "it" stays "it").
  const TTS_OVERRIDES = {
    'IT': 'I. T.',
    'CEO': 'C. E. O.',
    'CFO': 'C. F. O.',
    'KPI': 'K. P. I.',
    'ROI': 'R. O. I.',
    'VAT': 'V. A. T.',
    'ETA': 'E. T. A.',
    'ASAP': 'A. S. A. P.',
    'VIP': 'V. I. P.',
    'PDF': 'P. D. F.',
    'ID': 'I. D.',
    'QR': 'Q. R.',
    'B2B': 'B two B',
    'B2C': 'B two C',
    'ATM': 'A. T. M.',
    'HR': 'H. R.',
    'PR': 'P. R.',
    'QA': 'Q. A.',
    'R&D': 'R and D',
    'FAQ': 'F. A. Q.',
    'CV': 'C. V.',
    'resume': 'résumé',
    'résumé': 'résumé'
  };

  const ACRONYM_IPA = {
    'IT': '/ˌaɪ ˈtiː/',
    'CEO': '/ˌsiː iː ˈoʊ/',
    'CFO': '/ˌsiː ef ˈoʊ/',
    'KPI': '/ˌkeɪ piː ˈaɪ/',
    'ROI': '/ˌɑːr oʊ ˈaɪ/',
    'VAT': '/ˌviː eɪ ˈtiː/',
    'ETA': '/ˌiː tiː ˈeɪ/',
    'ASAP': '/ˌeɪ es eɪ ˈpiː/',
    'VIP': '/ˌviː aɪ ˈpiː/',
    'PDF': '/ˌpiː diː ˈef/',
    'ID': '/ˌaɪ ˈdiː/',
    'QR': '/ˌkjuː ˈɑːr/',
    'B2B': '/ˌbiː tuː ˈbiː/',
    'B2C': '/ˌbiː tuː ˈsiː/',
    'ATM': '/ˌeɪ tiː ˈem/',
    'HR': '/ˌeɪtʃ ˈɑːr/',
    'PR': '/ˌpiː ˈɑːr/',
    'QA': '/ˌkjuː ˈeɪ/',
    'R&D': '/ˌɑːr ən ˈdiː/',
    'FAQ': '/ˌef eɪ ˈkjuː/',
    'CV': '/ˌsiː ˈviː/'
  };

  // Verified Cambridge/Oxford/American IPA overrides for 50+ TOEIC heteronyms disambiguated by POS
  const HETERONYM_IPA = {
    'record|n': '/ˈrek.ərd/',
    'record|v': '/rɪˈkɔːrd/',
    'present|n': '/ˈprez.ənt/',
    'present|adj': '/ˈprez.ənt/',
    'present|v': '/prɪˈzent/',
    'contract|n': '/ˈkɑːn.trækt/',
    'contract|v': '/kənˈtrækt/',
    'produce|v': '/prəˈduːs/',
    'produce|n': '/ˈproʊ.duːs/',
    'resume|n': '/ˈrez.ə.meɪ/',
    'résumé|n': '/ˈrez.ə.meɪ/',
    'resume|v': '/rɪˈzuːm/',
    'live|adj': '/laɪv/',
    'live|adv': '/laɪv/',
    'live|v': '/lɪv/',
    'project|n': '/ˈprɑː.dʒekt/',
    'project|v': '/prəˈdʒekt/',
    'content|n': '/ˈkɑːn.tent/',
    'content|adj': '/kənˈtent/',
    'estimate|n': '/ˈes.tə.mət/',
    'estimate|v': '/ˈes.tə.meɪt/',
    'separate|v': '/ˈsep.ə.reɪt/',
    'separate|adj': '/ˈsep.ər.ət/',
    'separate|n': '/ˈsep.ər.ət/',
    'lead|v': '/liːd/',
    'lead|n': '/liːd/',
    'close|v': '/kloʊz/',
    'close|adj': '/kloʊs/',
    'close|adv': '/kloʊs/',
    'refund|n': '/ˈriː.fʌnd/',
    'refund|v': '/rɪˈfʌnd/',
    'discount|n': '/ˈdɪs.kaʊnt/',
    'discount|v': '/dɪsˈkaʊnt/',
    'transfer|n': '/ˈtræns.fɜːr/',
    'transfer|v': '/trænsˈfɜːr/',
    'address|n': '/ˈæd.res/',
    'address|v': '/əˈdres/',
    'permit|n': '/ˈpɜːr.mɪt/',
    'permit|v': '/pərˈmɪt/',
    'minute|n': '/ˈmɪn.ɪt/',
    'minute|adj': '/maɪˈnuːt/',
    'reject|n': '/ˈriː.dʒekt/',
    'reject|v': '/rɪˈdʒekt/',
    'defect|n': '/ˈdiː.fekt/',
    'defect|v': '/dɪˈfekt/',
    'impact|n': '/ˈɪm.pækt/',
    'impact|v': '/ɪmˈpækt/',
    'transport|n': '/ˈtræn.spɔːrt/',
    'transport|v': '/trænˈspɔːrt/',
    'implement|n': '/ˈɪm.plə.mənt/',
    'implement|v': '/ˈɪm.plə.ment/',
    'document|n': '/ˈdɑː.kjə.mənt/',
    'document|v': '/ˈdɑː.kjə.ment/',
    'conduct|n': '/ˈkɑːn.dʌkt/',
    'conduct|v': '/kənˈdʌkt/',
    'research|n': '/ˈriː.sɜːrtʃ/',
    'research|v': '/rɪˈsɜːrtʃ/',
    'object|n': '/ˈɑːb.dʒekt/',
    'object|v': '/əbˈdʒekt/',
    'subject|n': '/ˈsʌb.dʒekt/',
    'subject|adj': '/ˈsʌb.dʒekt/',
    'subject|v': '/səbˈdʒekt/',
    'conflict|n': '/ˈkɑːn.flɪkt/',
    'conflict|v': '/kənˈflɪkt/',
    'contest|n': '/ˈkɑːn.test/',
    'contest|v': '/kənˈtest/',
    'contrast|n': '/ˈkɑːn.træst/',
    'contrast|v': '/kənˈtræst/',
    'convert|n': '/ˈkɑːn.vɜːrt/',
    'convert|v': '/kənˈvɜːrt/',
    'decrease|n': '/ˈdiː.kriːs/',
    'decrease|v': '/dɪˈkriːs/',
    'export|n': '/ˈek.spɔːrt/',
    'export|v': '/ɪkˈspɔːrt/',
    'import|n': '/ˈɪm.pɔːrt/',
    'import|v': '/ɪmˈpɔːrt/',
    'increase|n': '/ˈɪn.kriːs/',
    'increase|v': '/ɪnˈkriːs/',
    'insert|n': '/ˈɪn.sɜːrt/',
    'insert|v': '/ɪnˈsɜːrt/',
    'insult|n': '/ˈɪn.sʌlt/',
    'insult|v': '/ɪnˈsʌlt/',
    'progress|n': '/ˈprɑː.ɡres/',
    'progress|v': '/prəˈɡres/',
    'protest|n': '/ˈproʊ.test/',
    'protest|v': '/prəˈtest/',
    'recall|n': '/ˈriː.kɔːl/',
    'recall|v': '/rɪˈkɔːl/',
    'survey|n': '/ˈsɜːr.veɪ/',
    'survey|v': '/sərˈveɪ/',
    'suspect|n': '/ˈsʌs.pekt/',
    'suspect|adj': '/ˈsʌs.pekt/',
    'suspect|v': '/səˈspekt/',
    'upset|n': '/ˈʌp.set/',
    'upset|adj': '/ʌpˈset/',
    'upset|v': '/ʌpˈset/',
    'graduate|n': '/ˈɡrædʒ.u.ət/',
    'graduate|v': '/ˈɡrædʒ.u.eɪt/',
    'moderate|adj': '/ˈmɑː.dər.ət/',
    'moderate|v': '/ˈmɑː.də.reɪt/',
    'duplicate|n': '/ˈduː.plɪ.kət/',
    'duplicate|adj': '/ˈduː.plɪ.kət/',
    'duplicate|v': '/ˈduː.plɪ.keɪt/',
    'delegate|n': '/ˈdel.ɪ.ɡət/',
    'delegate|v': '/ˈdel.ɪ.ɡeɪt/',
    'certificate|n': '/sərˈtɪf.ɪ.kət/',
    'certificate|v': '/sərˈtɪf.ɪ.keɪt/',
    'associate|n': '/əˈsoʊ.si.ət/',
    'associate|v': '/əˈsoʊ.si.eɪt/',
    'alternate|adj': '/ˈɔːl.tər.nət/',
    'alternate|n': '/ˈɔːl.tər.nət/',
    'alternate|v': '/ˈɔːl.tər.neɪt/',
    'appropriate|adj': '/əˈproʊ.pri.ət/',
    'appropriate|v': '/əˈproʊ.pri.eɪt/',
    'elaborate|adj': '/ɪˈlæb.ər.ət/',
    'elaborate|v': '/ɪˈlæb.ə.reɪt/',
    'invalid|adj': '/ɪnˈvæl.ɪd/',
    'invalid|n': '/ˈɪn.və.lɪd/',
    'attribute|n': '/ˈæt.rɪ.bjuːt/',
    'attribute|v': '/əˈtrɪb.juːt/',
    'compound|n': '/ˈkɑːm.paʊnd/',
    'compound|adj': '/ˈkɑːm.paʊnd/',
    'compound|v': '/kəmˈpaʊnd/',
    'use|n': '/juːs/',
    'use|v': '/juːz/',
    'excuse|n': '/ɪkˈskjuːs/',
    'excuse|v': '/ɪkˈskjuːz/',
    'abuse|n': '/əˈbjuːs/',
    'abuse|v': '/əˈbjuːz/',
    'tear|n': '/tɪr/',
    'tear|v': '/ter/',
    'wind|n': '/wɪnd/',
    'wind|v': '/waɪnd/',
    'update|n': '/ˈʌp.deɪt/',
    'update|v': '/ʌpˈdeɪt/',
    'upgrade|n': '/ˈʌp.ɡreɪd/',
    'upgrade|v': '/ʌpˈɡreɪd/',
    'escort|n': '/ˈes.kɔːrt/',
    'escort|v': '/ɪˈskɔːrt/',
    'refill|n': '/ˈriː.fɪl/',
    'refill|v': '/ˌriːˈfɪl/',
    'overcharge|n': '/ˈoʊ.vɚ.tʃɑːrdʒ/',
    'overcharge|v': '/ˌoʊ.vɚˈtʃɑːrdʒ/',
    'rework|n': '/ˈriː.wɜːrk/',
    'rework|v': '/ˌriːˈwɜːrk/',
    'intern|n': '/ˈɪn.tɜːrn/',
    'intern|v': '/ɪnˈtɜːrn/'
  };

  let dictCache = loadCache();

  function loadCache() {
    try {
      const raw = localStorage.getItem(DICT_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const valid = {};
      Object.keys(parsed).forEach(k => {
        const entry = parsed[k];
        if (entry && typeof entry === 'object' && Array.isArray(entry.variants)) {
          valid[k] = entry;
        }
      });
      return valid;
    } catch (_) {
      return {};
    }
  }

  function saveCache() {
    try {
      const keys = Object.keys(dictCache);
      if (keys.length > MAX_CACHE_ENTRIES) {
        keys.slice(0, keys.length - TRIM_CACHE_TO).forEach(k => delete dictCache[k]);
      }
      localStorage.setItem(DICT_CACHE_KEY, JSON.stringify(dictCache));
    } catch (_) {}
  }

  function isOnline() {
    if (testProviders && typeof testProviders.isOnline === 'function') {
      return Boolean(testProviders.isOnline());
    }
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      return navigator.onLine;
    }
    return true;
  }

  function isSupported() {
    return Boolean(synth && typeof SpeechSynthesisUtterance !== 'undefined');
  }

  function getVoices() {
    if (!isSupported()) return [];
    return synth.getVoices() || [];
  }

  function pickVoice(accent, genderHint) {
    const voices = getVoices();
    const langPrefix = accent === 'en-GB' ? 'en-GB' : 'en-US';
    let pool = voices.filter(v => v.lang && v.lang.replace('_', '-').startsWith(langPrefix));
    if (!pool.length) pool = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    if (!pool.length) return null;

    const naturalPool = pool.filter(v => /natural|online|google|aria|jenny|guy|sonia|ryan|samantha|libby/i.test(v.name));
    const searchPool = naturalPool.length ? naturalPool : pool;

    if (genderHint === 'male') {
      const male = searchPool.find(v => /guy|ryan|andrew|christopher|david|mark|daniel|george|james|male/i.test(v.name));
      if (male) return male;
    } else if (genderHint === 'female') {
      const female = searchPool.find(v => /aria|jenny|sonia|libby|samantha|zira|hazel|susan|female/i.test(v.name));
      if (female) return female;
    }
    return searchPool[0];
  }

  function normalizePosTag(tag) {
    const t = String(tag || '').trim().toLowerCase().replace(/\.+$/, '');
    if (!t) return '';
    if (t === 'noun' || t === 'n') return 'n';
    if (t === 'verb' || t === 'v' || t === 'vi' || t === 'vt') return 'v';
    if (t === 'adjective' || t === 'adj') return 'adj';
    if (t === 'adverb' || t === 'adv') return 'adv';
    if (t === 'preposition' || t === 'prep') return 'prep';
    if (t === 'conjunction' || t === 'conj') return 'conj';
    if (t === 'pronoun' || t === 'pron') return 'pron';
    return t;
  }

  function parsePosList(pos) {
    return String(pos || '')
      .split(/[,;/|]+/)
      .map(normalizePosTag)
      .filter(Boolean);
  }

  function stripParentheticals(text) {
    return String(text || '')
      .replace(/\(\s*([^)]+?)\s*\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeLookupPhrase(text) {
    return stripParentheticals(text)
      .replace(/^[^a-zA-ZÀ-ÿ0-9]+|[^a-zA-ZÀ-ÿ0-9]+$/g, '')
      .trim();
  }

  function stripAccents(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function parseRawIpa(rawIpa, posList) {
    const byPos = {};
    const list = [];
    const parts = String(rawIpa || '').split(';').map(s => s.trim()).filter(Boolean);
    parts.forEach((seg, idx) => {
      const tagMatch = seg.match(/\(([a-z.]+)\)/i);
      const inlinePos = tagMatch ? normalizePosTag(tagMatch[1]) : '';
      const cleanSeg = seg.replace(/\([^)]*\)/g, '').trim();
      if (!cleanSeg) return;
      list.push(cleanSeg);
      if (inlinePos && !byPos[inlinePos]) {
        byPos[inlinePos] = cleanSeg;
      } else if (!inlinePos && posList && posList.length > 1 && idx < posList.length && !byPos[posList[idx]]) {
        byPos[posList[idx]] = cleanSeg;
      }
    });
    return { byPos, list };
  }

  function resolveTargetIPA(word, pos, rawIpa) {
    const cleanPhrase = normalizeLookupPhrase(word);
    if (cleanPhrase && Object.prototype.hasOwnProperty.call(ACRONYM_IPA, cleanPhrase)) {
      return ACRONYM_IPA[cleanPhrase];
    }

    const posList = parsePosList(pos);
    const primaryPos = posList[0] || '';
    const parsedRaw = parseRawIpa(rawIpa, posList);

    if (primaryPos && parsedRaw.byPos[primaryPos]) {
      return parsedRaw.byPos[primaryPos];
    }

    const low = cleanPhrase.toLowerCase();
    const ascii = stripAccents(low);

    if (primaryPos) {
      const hetMatch = HETERONYM_IPA[`${low}|${primaryPos}`] || HETERONYM_IPA[`${ascii}|${primaryPos}`];
      if (hetMatch) {
        if (parsedRaw.list.length === 1 && ipaSignaturesMatch(parsedRaw.list[0], hetMatch)) {
          return parsedRaw.list[0];
        }
        return hetMatch;
      }
    }

    if (parsedRaw.list.length > 0) return parsedRaw.list[0];

    if (low === 'résumé' && HETERONYM_IPA['résumé|n']) {
      return HETERONYM_IPA['résumé|n'];
    }
    return '';
  }

  function getHeteronymVariants(word, rawIpa, pos) {
    const cleanPhrase = normalizeLookupPhrase(word);
    const low = cleanPhrase.toLowerCase();
    const ascii = stripAccents(low);
    const out = [];

    Object.keys(HETERONYM_IPA).forEach(k => {
      const sep = k.indexOf('|');
      if (sep === -1) return;
      const head = k.slice(0, sep);
      const p = k.slice(sep + 1);
      if (head === low || head === ascii) {
        out.push({ pos: p, ipa: HETERONYM_IPA[k] });
      }
    });

    const parsedRaw = parseRawIpa(rawIpa, parsePosList(pos));
    Object.keys(parsedRaw.byPos).forEach(p => {
      if (!out.some(x => x.pos === p)) {
        out.push({ pos: p, ipa: parsedRaw.byPos[p] });
      }
    });
    if (parsedRaw.list.length > 1 && out.length === 0) {
      parsedRaw.list.forEach((ipa, idx) => out.push({ pos: `var${idx}`, ipa }));
    }
    return out;
  }

  // Extract stress syllable index, stressed vowel, final syllable vowel, and final consonant
  function extractIpaSignature(ipaStr) {
    let s = String(ipaStr || '')
      .replace(/[\/\[\]]/g, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/ˌ/g, '')
      .replace(/ɡ/g, 'g')
      .replace(/ɹ/g, 'r')
      .replace(/ɛ/g, 'e')
      .replace(/əʊ/g, 'oʊ')
      .replace(/ɚ/g, 'ər')
      .replace(/ɝ/g, 'ɜr')
      .replace(/ɒ/g, 'ɑ')
      .replace(/\s+/g, '')
      .trim();

    if (!s) return null;

    // Normalize vowel length markers for broad US/UK comparison while preserving tense/lax contrasts (iː vs ɪ, uː vs ʊ)
    s = s
      .replace(/iː/g, 'I_LONG')
      .replace(/uː/g, 'U_LONG')
      .replace(/ɑː/g, 'ɑ')
      .replace(/ɔː/g, 'ɔ')
      .replace(/ɜː/g, 'ɜ')
      .replace(/ː/g, '');

    const vowelTokens = ['I_LONG', 'U_LONG', 'aɪ', 'aʊ', 'ɔɪ', 'eɪ', 'oʊ', 'ɪə', 'eə', 'ʊə', 'ɪ', 'ʊ', 'e', 'æ', 'ʌ', 'ə', 'ɑ', 'ɔ', 'ɜ', 'i', 'u', 'a', 'o'];
    const vowelRegex = new RegExp(`ˈ|${vowelTokens.join('|')}`, 'g');
    const matches = s.match(vowelRegex) || [];

    let stressSyllable = 0;
    let stressedVowel = '';
    let seenVowels = 0;
    let sawPrimaryStress = false;
    const vowels = [];

    for (let i = 0; i < matches.length; i++) {
      const tok = matches[i];
      if (tok === 'ˈ') {
        sawPrimaryStress = true;
        stressSyllable = seenVowels;
        continue;
      }
      vowels.push(tok);
      if (sawPrimaryStress && !stressedVowel) {
        stressedVowel = tok;
      }
      seenVowels++;
    }

    if (!sawPrimaryStress && vowels.length > 0) {
      stressSyllable = 0;
      stressedVowel = vowels[0];
    }

    const lastVowel = vowels.length ? vowels[vowels.length - 1] : '';
    const strippedC = s.replace(/ˈ|\./g, '');
    const lastChar = strippedC.slice(-1);
    const tailC = ['s', 'z', 't', 'd', 'k', 'g', 'p', 'b', 'f', 'v', 'n', 'm', 'l', 'r', 'ʃ', 'ʒ', 'θ', 'ð'].includes(lastChar)
      ? lastChar
      : '';

    return {
      stressSyllable,
      stressedVowel: canonicalVowelClass(stressedVowel),
      lastVowel: canonicalVowelClass(lastVowel),
      tailC,
      syllableCount: vowels.length
    };
  }

  function canonicalVowelClass(v) {
    if (!v) return '';
    if (v === 'I_LONG' || v === 'i') return 'iː';
    if (v === 'U_LONG' || v === 'u') return 'uː';
    if (v === 'ɪ' || v === 'ə') return v;
    if (v === 'ɑ' || v === 'ɔ') return 'ɑɔ';
    if (v === 'ɜ' || v === 'ʌ') return 'ɜʌ';
    return v;
  }

  function ipaSignaturesMatch(ipaA, ipaB) {
    const a = extractIpaSignature(ipaA);
    const b = extractIpaSignature(ipaB);
    if (!a || !b) return false;

    if (a.syllableCount > 1 && b.syllableCount > 1 && a.stressSyllable !== b.stressSyllable) {
      return false;
    }
    if (a.stressedVowel && b.stressedVowel && a.stressedVowel !== b.stressedVowel) {
      // Allow æ vs ɑɔ in US/UK bath words only if not conflicting with another variant, otherwise require close match
      const closePair =
        (a.stressedVowel === 'e' && b.stressedVowel === 'æ') ||
        (a.stressedVowel === 'æ' && b.stressedVowel === 'e') ||
        (a.stressedVowel === 'ə' && b.stressedVowel === 'ɪ') ||
        (a.stressedVowel === 'ɪ' && b.stressedVowel === 'ə');
      if (!closePair) return false;
    }
    // Distinguish -ate/-ment suffixes (/meɪt/ vs /mət/ or /mɪt/, /ment/ vs /mənt/)
    if (a.syllableCount > 1 && b.syllableCount > 1 && a.lastVowel && b.lastVowel) {
      const aAteVerb = a.lastVowel === 'eɪ';
      const bAteVerb = b.lastVowel === 'eɪ';
      const aReduced = a.lastVowel === 'ə' || a.lastVowel === 'ɪ';
      const bReduced = b.lastVowel === 'ə' || b.lastVowel === 'ɪ';
      if ((aAteVerb && bReduced) || (bAteVerb && aReduced)) return false;
      if ((a.lastVowel === 'e' && b.lastVowel === 'ə') || (a.lastVowel === 'ə' && b.lastVowel === 'e')) {
        return false;
      }
    }
    // Distinguish final consonant voicing (close /z/ vs /s/, use /z/ vs /s/)
    if (a.tailC && b.tailC && ((a.tailC === 's' && b.tailC === 'z') || (a.tailC === 'z' && b.tailC === 's'))) {
      return false;
    }
    return true;
  }

  function isConflictingHeteronym(word, rawIpa, pos) {
    const variants = getHeteronymVariants(word, rawIpa, pos);
    if (variants.length < 2) return false;
    const first = variants[0].ipa;
    return variants.some(v => !ipaSignaturesMatch(first, v.ipa));
  }

  function normalizeTextForTTS(text, pos) {
    let out = stripParentheticals(text);
    if (!out) return '';

    const primaryPos = parsePosList(pos)[0] || '';

    // Exact case-sensitive whole-string match first (handles IT vs it, ID vs id, CEO, R&D, etc.)
    if (Object.prototype.hasOwnProperty.call(TTS_OVERRIDES, out)) {
      if (out.toLowerCase() === 'resume' && primaryPos === 'v') {
        return out;
      }
      return TTS_OVERRIDES[out];
    }

    // Lowercase match only for non-acronym overrides (e.g., "Resume" -> "résumé" when not verb)
    const low = out.toLowerCase();
    if ((low === 'resume' || low === 'résumé') && primaryPos !== 'v') {
      return 'résumé';
    }

    // Expand uppercase TOEIC acronyms inside phrases/sentences while keeping lowercase words intact
    out = out.replace(/\bR&D\b/g, 'R and D');
    out = out.replace(/\b(IT|CEO|CFO|KPI|ROI|VAT|ETA|ASAP|VIP|PDF|ID|QR|B2B|B2C|ATM|HR|PR|QA|FAQ|CV)\b/g, m => {
      return TTS_OVERRIDES[m] || m;
    });

    return out;
  }

  function normalizeAudioUrl(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (u.startsWith('//')) return `https:${u}`;
    if (/^(?:https?:|blob:|data:)/i.test(u)) return u;
    return '';
  }

  function detectAccentFromUrl(urlOrTitle) {
    const s = String(urlOrTitle || '').toLowerCase();
    if (/(?:^|[\/_\s-])en[-_\s]?(?:us|ca)(?:[._\s-]|$)/i.test(s)) return 'en-US';
    if (/(?:^|[\/_\s-])en[-_\s]?(?:uk|gb|au)(?:[._\s-]|$)/i.test(s)) return 'en-GB';
    if (/[-_\s](?:us|ca)(?:[-_\s]\d+)?\.(?:mp3|ogg|oga|wav|flac)(?:\?|$)/i.test(s)) return 'en-US';
    if (/[-_\s](?:uk|gb|au|rp)(?:[-_\s]\d+)?\.(?:mp3|ogg|oga|wav|flac)(?:\?|$)/i.test(s)) return 'en-GB';
    if (/\(\s*(?:us|ga)\s*\)/i.test(s)) return 'en-US';
    if (/\(\s*(?:uk|gb|rp)\s*\)/i.test(s)) return 'en-GB';
    return '';
  }

  function accentSpecificityRank(urlOrTitle, preferredAccent) {
    const s = String(urlOrTitle || '').toLowerCase();
    if (preferredAccent === 'en-US') {
      if (/(?:^|[\/_\s-])en[-_\s]?us(?:[._\s-]|$)|[-_\s]us(?:[-_\s]\d+)?\./i.test(s)) return 0;
      return 1;
    }
    if (preferredAccent === 'en-GB') {
      if (/(?:^|[\/_\s-])en[-_\s]?(?:uk|gb)(?:[._\s-]|$)|[-_\s](?:uk|gb)(?:[-_\s]\d+)?\./i.test(s)) return 0;
      return 1;
    }
    return 0;
  }

  function extractPosHintFromTitle(fileTitle) {
    const s = String(fileTitle || '').toLowerCase();
    const m = s.match(/(?:^|[-_\s])(?:\(\s*(noun|n|verb|v|adj|adjective|adv|adverb)\s*\)|(noun|verb|adj|adjective|adv|adverb))\d*\.(?:ogg|oga|mp3|wav|flac)$/i);
    if (!m) return '';
    return normalizePosTag(m[1] || m[2]);
  }

  let audioProbeEl = null;
  function getAudioMimeForUrl(url, explicitMime) {
    if (explicitMime) return String(explicitMime).toLowerCase();
    const clean = String(url || '').split('?')[0].toLowerCase();
    if (clean.endsWith('.mp3')) return 'audio/mpeg';
    if (clean.endsWith('.wav')) return 'audio/wav';
    if (clean.endsWith('.ogg') || clean.endsWith('.oga')) return 'audio/ogg; codecs="vorbis"';
    if (clean.endsWith('.flac')) return 'audio/flac';
    return '';
  }

  function canPlayAudioUrl(url, explicitMime) {
    const clean = String(url || '').split('?')[0].toLowerCase();
    if (!/\.(?:mp3|wav|ogg|oga|flac)$/i.test(clean) && !explicitMime) return false;
    const mime = getAudioMimeForUrl(clean, explicitMime);
    if (!mime) return false;

    if (typeof Audio === 'undefined') return /\.(?:mp3|wav|ogg|oga)$/i.test(clean);
    try {
      if (!audioProbeEl) audioProbeEl = new Audio();
      if (typeof audioProbeEl.canPlayType === 'function') {
        const res = audioProbeEl.canPlayType(mime);
        if (res === 'probably' || res === 'maybe') return true;
        // Fallback check without codec string for ogg/oga
        if (mime.startsWith('audio/ogg')) {
          return Boolean(audioProbeEl.canPlayType('audio/ogg'));
        }
        return false;
      }
    } catch (_) {}
    return /\.(?:mp3|wav|ogg|oga)$/i.test(clean);
  }

  function escapeRegExp(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Strict filename stem validator for Wiktionary media-list & Wikimedia Commons
  // Prevents substring/compound false positives (e.g. "plan" -> "airplane.wav", "discount" -> "discount_rate.wav").
  function matchesEnglishAudioTitle(fileTitle, targetPhrase) {
    const cleanTitle = String(fileTitle || '')
      .replace(/^File:/i, '')
      .replace(/_/g, ' ')
      .trim();
    const cleanTarget = normalizeLookupPhrase(targetPhrase).replace(/_/g, ' ').trim();
    if (!cleanTitle || !cleanTarget) return false;

    const escapedWord = escapeRegExp(stripAccents(cleanTarget)).replace(/\s+/g, '[-\\s]+');
    const normalizedTitle = stripAccents(cleanTitle);
    const posOrRegionTag = '(?:noun|n|verb|v|adj|adjective|adv|adverb|prep|preposition|us|uk|gb|ca|au|aus|en|eng|rp|ga)';
    const singleTag = `(?:[-\\s]+\\(${posOrRegionTag}\\)|[-\\s]+${posOrRegionTag}\\d*|[-\\s]*\\d+)`;
    const trailingTag = `(?:${singleTag}){0,2}`;
    const prefix = '(?:En[-\\s](?:us|uk|gb|ca|au)[-\\s]|LL-Q1860\\s*\\(eng\\)[-\\s][^-]+[-\\s])';
    const strictRegex = new RegExp(
      `^${prefix}${escapedWord}${trailingTag}\\.(?:ogg|oga|mp3|wav|flac)$`,
      'i'
    );
    return strictRegex.test(normalizedTitle);
  }

  function isSingleDictionaryWord(text) {
    const clean = normalizeLookupPhrase(text);
    return /^[a-zA-ZÀ-ÿ'-]{2,36}$/.test(clean) && !/\s/.test(clean);
  }

  function isLookupEligiblePhrase(text) {
    const clean = normalizeLookupPhrase(text);
    if (!clean || /[.!?]$/.test(String(text || '').trim())) return false;
    const words = clean.split(/\s+/).filter(Boolean);
    return words.length >= 1 && words.length <= 5 && clean.length <= 64;
  }

  // Provider 1: Free Dictionary API
  async function fetchProvider1(cleanWord) {
    if (testProviders && typeof testProviders.lookupProvider1 === 'function') {
      const mocked = await testProviders.lookupProvider1(cleanWord);
      return Array.isArray(mocked) ? mocked : [];
    }
    if (!isSingleDictionaryWord(cleanWord)) return [];

    const apiWord = stripAccents(cleanWord.toLowerCase());
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3200);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(apiWord)}`, {
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return [];

      const variants = [];
      data.forEach(entry => {
        const phonetics = Array.isArray(entry.phonetics) ? entry.phonetics : [];
        const distinctTexts = new Set(phonetics.map(p => String(p.text || '').trim()).filter(Boolean));
        const safeFallbackText = distinctTexts.size <= 1 ? String(entry.phonetic || '').trim() : '';

        phonetics.forEach(p => {
          const url = normalizeAudioUrl(p.audio);
          const txt = String(p.text || '').trim() || safeFallbackText;
          const accent = detectAccentFromUrl(url);
          if (url || txt) {
            variants.push({
              audio: url,
              text: txt,
              accent,
              provider: 'Free Dictionary API'
            });
          }
        });

        if (!phonetics.length && entry.phonetic) {
          variants.push({
            audio: '',
            text: String(entry.phonetic).trim(),
            accent: '',
            provider: 'Free Dictionary API'
          });
        }
      });

      return variants;
    } catch (_) {
      clearTimeout(timeout);
      return [];
    }
  }

  async function resolveCommonsFileTitles(titleEntries) {
    if (!titleEntries.length) return [];
    const variants = [];
    const metaByTitle = new Map();
    const uniqueTitles = [];

    titleEntries.forEach(entry => {
      const normKey = stripAccents(entry.fileTitle.replace(/_/g, ' ').toLowerCase());
      if (!metaByTitle.has(normKey)) {
        metaByTitle.set(normKey, entry);
        uniqueTitles.push(entry.apiTitle);
      }
    });

    for (let offset = 0; offset < uniqueTitles.length; offset += 50) {
      const batch = uniqueTitles.slice(offset, offset + 50);
      const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&titles=${encodeURIComponent(batch.join('|'))}&prop=imageinfo&iiprop=url|mime`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(apiUrl, { signal: controller.signal });
        clearTimeout(timeout);
        if (!res.ok) continue;
        const data = await res.json();
        const pages = Object.values(data?.query?.pages || {});
        pages.forEach(page => {
          const cleanName = String(page?.title || '').replace(/^File:/i, '').trim();
          const normKey = stripAccents(cleanName.replace(/_/g, ' ').toLowerCase());
          const meta = metaByTitle.get(normKey);
          if (!meta) return;
          const info = Array.isArray(page.imageinfo) ? page.imageinfo[0] : null;
          const url = normalizeAudioUrl(info?.url);
          const mime = info?.mime || '';
          if (url && canPlayAudioUrl(url, mime)) {
            variants.push({
              audio: url,
              text: '',
              accent: meta.accent,
              posHint: meta.posHint,
              title: cleanName,
              provider: 'Wiktionary / Wikimedia Commons'
            });
          }
        });
      } catch (_) {
        clearTimeout(timeout);
      }
    }
    return variants;
  }

  // Provider 2a: English Wiktionary REST media-list (NO custom User-Agent header!)
  async function fetchWiktionaryMediaList(cleanPhrase) {
    if (testProviders && typeof testProviders.wiktionary === 'function') {
      const mocked = await testProviders.wiktionary(cleanPhrase);
      return Array.isArray(mocked) ? mocked : [];
    }

    const isUpperAcronym = Object.prototype.hasOwnProperty.call(ACRONYM_IPA, cleanPhrase);
    const slug = (isUpperAcronym ? cleanPhrase : stripAccents(cleanPhrase.toLowerCase())).replace(/\s+/g, '_');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    try {
      const res = await fetch(`https://en.wiktionary.org/api/rest_v1/page/media-list/${encodeURIComponent(slug)}`, {
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!res.ok) return [];
      const data = await res.json();
      const items = Array.isArray(data?.items) ? data.items : [];
      const variants = [];
      const titlesToResolve = [];

      items.forEach(item => {
        if (!item || item.type !== 'audio') return;
        if (typeof item.section_id === 'string' && !/^english$/i.test(item.section_id.trim())) return;
        const fileTitle = String(item.title || '').replace(/^File:/i, '').trim();
        if (!matchesEnglishAudioTitle(fileTitle, cleanPhrase)) return;

        const candidates = [];
        if (Array.isArray(item.sources)) {
          item.sources.forEach(s => {
            if (s && s.url) candidates.push({ url: s.url, mime: s.mime || '' });
          });
        }
        if (item.src) candidates.push({ url: item.src, mime: '' });
        if (Array.isArray(item.srcset)) {
          item.srcset.forEach(s => {
            if (s && s.src) candidates.push({ url: s.src, mime: '' });
          });
        }

        const accent = detectAccentFromUrl(fileTitle);
        const posHint = extractPosHintFromTitle(fileTitle);
        let addedDirect = false;

        for (let i = 0; i < candidates.length; i++) {
          const url = normalizeAudioUrl(candidates[i].url);
          if (url && canPlayAudioUrl(url, candidates[i].mime)) {
            variants.push({
              audio: url,
              text: '',
              accent,
              posHint,
              title: fileTitle,
              provider: 'Wiktionary / Wikimedia Commons'
            });
            addedDirect = true;
          }
        }

        // Live Wiktionary media-list items only carry File:... titles without sources/src; resolve via Commons imageinfo
        if (!addedDirect && !candidates.length) {
          titlesToResolve.push({
            apiTitle: `File:${fileTitle}`,
            fileTitle,
            accent,
            posHint
          });
        }
      });

      if (titlesToResolve.length) {
        const resolved = await resolveCommonsFileTitles(titlesToResolve);
        variants.push(...resolved);
      }

      return variants;
    } catch (_) {
      clearTimeout(timeout);
      return [];
    }
  }

  // Provider 2b: Wikimedia Commons Search fallback (strict stem regex)
  async function fetchWikimediaCommons(cleanPhrase) {
    if (testProviders && typeof testProviders.commons === 'function') {
      const mocked = await testProviders.commons(cleanPhrase);
      return Array.isArray(mocked) ? mocked : [];
    }

    const searchPhrase = stripAccents(cleanPhrase.toLowerCase());
    const gsr = `"En-us-${searchPhrase}" OR "En-uk-${searchPhrase}" OR "En-gb-${searchPhrase}" OR "LL-Q1860" "${searchPhrase}"`;
    const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(gsr)}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    try {
      const res = await fetch(apiUrl, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) return [];
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {});
      const variants = [];

      pages.forEach(page => {
        const fileTitle = String(page?.title || '').replace(/^File:/i, '').trim();
        if (!matchesEnglishAudioTitle(fileTitle, cleanPhrase)) return;
        const info = Array.isArray(page.imageinfo) ? page.imageinfo[0] : null;
        const url = normalizeAudioUrl(info?.url);
        const mime = info?.mime || '';
        if (url && canPlayAudioUrl(url, mime)) {
          variants.push({
            audio: url,
            text: '',
            accent: detectAccentFromUrl(fileTitle),
            posHint: extractPosHintFromTitle(fileTitle),
            title: fileTitle,
            provider: 'Wiktionary / Wikimedia Commons'
          });
        }
      });

      return variants;
    } catch (_) {
      clearTimeout(timeout);
      return [];
    }
  }

  async function fetchProvider2(cleanPhrase, preferredAccent = '') {
    if (testProviders && typeof testProviders.lookupProvider2 === 'function') {
      const mocked = await testProviders.lookupProvider2(cleanPhrase, preferredAccent);
      return Array.isArray(mocked) ? mocked : [];
    }
    const wiki = await fetchWiktionaryMediaList(cleanPhrase);
    const hasPreferred = preferredAccent
      ? wiki.some(v => v && v.audio && v.accent === preferredAccent)
      : (wiki.some(v => v && v.audio && v.accent === 'en-US') && wiki.some(v => v && v.audio && v.accent === 'en-GB'));
    if (wiki.length && hasPreferred) return wiki;
    const commons = await fetchWikimediaCommons(cleanPhrase);
    return [...wiki, ...commons];
  }

  function filterVerifiedVariants(variants, rawWord, opts = {}) {
    const posList = parsePosList(opts.pos);
    const primaryPos = posList[0] || '';
    const targetIpa = resolveTargetIPA(rawWord, opts.pos, opts.ipa);
    const conflict = isConflictingHeteronym(rawWord, opts.ipa, opts.pos);
    const allHetVariants = conflict ? getHeteronymVariants(rawWord, opts.ipa, opts.pos) : [];
    const opposingVariants = allHetVariants.filter(h => (!primaryPos || h.pos !== primaryPos) && (!targetIpa || !ipaSignaturesMatch(h.ipa, targetIpa)));

    const playable = variants.filter(v => v && v.audio);
    if (!conflict) return playable;

    // For conflicting heteronyms, strictly require POS or IPA verification
    if (!targetIpa && !primaryPos) {
      // Unambiguous only if every distinct IPA in entry agrees
      const withText = playable.filter(v => v.text);
      if (!withText.length) return [];
      const firstSig = withText[0].text;
      return withText.every(v => ipaSignaturesMatch(firstSig, v.text)) ? withText : [];
    }

    return playable.filter(v => {
      if (v.posHint && primaryPos) {
        return v.posHint === primaryPos;
      }
      if (!v.text) return false;
      if (targetIpa && !ipaSignaturesMatch(v.text, targetIpa)) return false;
      if (opposingVariants.some(opp => ipaSignaturesMatch(v.text, opp.ipa) && (!targetIpa || !ipaSignaturesMatch(targetIpa, opp.ipa)))) {
        return false;
      }
      return true;
    });
  }

  function dedupeVariants(list) {
    const seen = new Set();
    const out = [];
    list.forEach(v => {
      if (!v) return;
      const url = normalizeAudioUrl(v.audio);
      const txt = String(v.text || '').trim();
      const key = `${url}|${txt}`;
      if ((!url && !txt) || seen.has(key)) return;
      seen.add(key);
      out.push({
        ipa: txt,
        text: txt,
        audio: url,
        accent: v.accent || detectAccentFromUrl(v.title || url),
        posHint: v.posHint || '',
        title: v.title || '',
        provider: v.provider || 'Free Dictionary API'
      });
    });
    return out;
  }

  function hasVerifiedAccentAudio(variants, requestedAccent) {
    if (!Array.isArray(variants) || !variants.length) return false;
    if (requestedAccent === 'en-US' || requestedAccent === 'en-GB') {
      return variants.some(v => v && v.audio && v.accent === requestedAccent);
    }
    return variants.some(v => v && v.audio);
  }

  async function lookupDictionary(rawWord, opts = {}) {
    const cleanPhrase = normalizeLookupPhrase(rawWord);
    if (!cleanPhrase || !isLookupEligiblePhrase(rawWord)) return null;

    const requestedAccent = opts.accent === 'en-US' || opts.accent === 'en-GB' ? opts.accent : '';
    const cacheKey = stripAccents(cleanPhrase.toLowerCase());
    const useCache = !testProviders;
    const cached = useCache && dictCache[cacheKey] && Array.isArray(dictCache[cacheKey].variants)
      ? dictCache[cacheKey]
      : null;

    let allVariants = null;
    let hasProvider2Flag = Boolean(cached && cached.hasProvider2);

    if (cached && !opts.forceProvider2) {
      const cachedVerified = filterVerifiedVariants(cached.variants, rawWord, opts);
      const cachedHasWantedAccent = hasVerifiedAccentAudio(cachedVerified, requestedAccent);
      if ((cachedVerified.length > 0 && cachedHasWantedAccent) || cached.hasProvider2) {
        allVariants = cached.variants;
      } else if (isOnline()) {
        // Cached entry lacks requested accent or requested POS; supplement from Provider 2 (Wiktionary/Wikimedia)
        const p2 = await fetchProvider2(cleanPhrase, requestedAccent);
        hasProvider2Flag = true;
        allVariants = dedupeVariants([...cached.variants, ...p2]);
        dictCache[cacheKey] = {
          word: cleanPhrase,
          variants: allVariants,
          hasProvider2: true,
          verifiedHuman: allVariants.some(v => Boolean(v && v.audio)),
          cachedAt: Date.now()
        };
        saveCache();
      } else {
        allVariants = cached.variants;
      }
    } else if (opts.forceProvider2) {
      const baseVariants = Array.isArray(opts.existingVariants) && opts.existingVariants.length
        ? opts.existingVariants
        : (cached ? cached.variants : []);
      if (cached && cached.hasProvider2) {
        allVariants = dedupeVariants([...baseVariants, ...cached.variants]);
        hasProvider2Flag = true;
      } else if (isOnline() || testProviders) {
        const p2 = await fetchProvider2(cleanPhrase, requestedAccent);
        hasProvider2Flag = true;
        allVariants = dedupeVariants([...baseVariants, ...p2]);
        if (useCache && allVariants.length) {
          dictCache[cacheKey] = {
            word: cleanPhrase,
            variants: allVariants,
            hasProvider2: true,
            verifiedHuman: allVariants.some(v => Boolean(v && v.audio)),
            cachedAt: Date.now()
          };
          saveCache();
        }
      } else {
        allVariants = baseVariants;
      }
    } else {
      if (!isOnline() && !testProviders) {
        return null;
      }

      const p1 = isSingleDictionaryWord(cleanPhrase) ? await fetchProvider1(cleanPhrase) : [];
      const p1Verified = filterVerifiedVariants(dedupeVariants(p1), rawWord, opts);
      const p1HasWantedAccent = requestedAccent
        ? hasVerifiedAccentAudio(p1Verified, requestedAccent)
        : (hasVerifiedAccentAudio(p1Verified, 'en-US') && hasVerifiedAccentAudio(p1Verified, 'en-GB'));

      let p2 = [];
      if (!p1Verified.length || !p1HasWantedAccent) {
        p2 = await fetchProvider2(cleanPhrase, requestedAccent);
        hasProvider2Flag = true;
      }

      allVariants = dedupeVariants([...p1, ...p2]);

      if (useCache && allVariants.length) {
        dictCache[cacheKey] = {
          word: cleanPhrase,
          variants: allVariants,
          hasProvider2: hasProvider2Flag,
          verifiedHuman: allVariants.some(v => Boolean(v && v.audio)),
          cachedAt: Date.now()
        };
        saveCache();
      }
    }

    if (!allVariants || !allVariants.length) return null;

    const verifiedVariants = filterVerifiedVariants(allVariants, rawWord, opts);
    const usCandidates = verifiedVariants
      .filter(v => v.accent === 'en-US')
      .sort((a, b) => accentSpecificityRank(a.title || a.audio, 'en-US') - accentSpecificityRank(b.title || b.audio, 'en-US'));
    const ukCandidates = verifiedVariants
      .filter(v => v.accent === 'en-GB')
      .sort((a, b) => accentSpecificityRank(a.title || a.audio, 'en-GB') - accentSpecificityRank(b.title || b.audio, 'en-GB'));

    // Strictly separate US and UK recordings — never silently fill UK with US or US with UK
    const usVerified = usCandidates[0] || null;
    const ukVerified = ukCandidates[0] || null;
    const neutralVerified = verifiedVariants.find(v => !v.accent) || null;

    const ipaPool = verifiedVariants.length ? verifiedVariants : allVariants;
    const usIpaVariant = ipaPool.find(v => v.accent === 'en-US' && (v.ipa || v.text)) || ipaPool.find(v => !v.accent && (v.ipa || v.text));
    const ukIpaVariant = ipaPool.find(v => v.accent === 'en-GB' && (v.ipa || v.text));
    const rawUsIpa = usIpaVariant ? (usIpaVariant.ipa || usIpaVariant.text) : '';
    const rawUkIpa = ukIpaVariant ? (ukIpaVariant.ipa || ukIpaVariant.text) : '';
    const pairIpa = window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function'
      ? window.ToeicIPA.resolvePair(cleanPhrase, opts.pos || '', rawUsIpa, rawUkIpa)
      : { ipaUS: rawUsIpa, ipaUK: rawUkIpa };

    const hasUsHuman = Boolean(usVerified && usVerified.audio);
    const hasUkHuman = Boolean(ukVerified && ukVerified.audio);
    const verifiedHuman = requestedAccent === 'en-US'
      ? (hasUsHuman || Boolean(neutralVerified))
      : requestedAccent === 'en-GB'
        ? (hasUkHuman || Boolean(neutralVerified))
        : verifiedVariants.length > 0;

    const conflict = isConflictingHeteronym(rawWord, opts.ipa, opts.pos);
    const accentTag = requestedAccent === 'en-GB' ? 'UK' : requestedAccent === 'en-US' ? 'US' : 'US/UK';
    let warningReason = '';
    if (!verifiedHuman) {
      warningReason = conflict
        ? `Giọng máy AI/TTS — Chưa có bản thu người thật khớp từ loại (heteronym) cho giọng ${accentTag}`
        : `Giọng máy AI/TTS — Chưa có bản thu người thật xác minh cho giọng ${accentTag}`;
    }

    return {
      word: cleanPhrase,
      usAudio: usVerified ? usVerified.audio : '',
      ukAudio: ukVerified ? ukVerified.audio : '',
      hasUsHuman,
      hasUkHuman,
      usIpa: pairIpa.ipaUS || rawUsIpa,
      ukIpa: pairIpa.ipaUK || rawUkIpa,
      variants: allVariants.map(v => ({
        ipa: v.ipa || v.text || '',
        audio: v.audio || '',
        accent: v.accent || '',
        posHint: v.posHint || '',
        provider: v.provider || ''
      })),
      verifiedVariants,
      verifiedHuman,
      hasProvider2: hasProvider2Flag,
      provider: (requestedAccent === 'en-GB' ? ukVerified : usVerified)?.provider || (verifiedVariants[0] || allVariants[0])?.provider || '',
      warningReason
    };
  }

  function getCachedAccentStatus(rawWord, opts = {}) {
    const cleanPhrase = normalizeLookupPhrase(rawWord);
    if (!cleanPhrase) return { cached: false, hasUsHuman: false, hasUkHuman: false };
    const cacheKey = stripAccents(cleanPhrase.toLowerCase());
    const cached = dictCache[cacheKey];
    if (!cached || !Array.isArray(cached.variants)) {
      return { cached: false, hasUsHuman: false, hasUkHuman: false };
    }
    const verified = filterVerifiedVariants(cached.variants, rawWord, opts);
    return {
      cached: true,
      hasProvider2: Boolean(cached.hasProvider2),
      hasUsHuman: verified.some(v => v.accent === 'en-US' && v.audio && !failedAudioUrls.has(v.audio)),
      hasUkHuman: verified.some(v => v.accent === 'en-GB' && v.audio && !failedAudioUrls.has(v.audio))
    };
  }

  function emitStatus(status, opts = {}) {
    lastStatus = status;
    if (typeof opts.onStatus === 'function') {
      try { opts.onStatus(status); } catch (_) {}
    }
    statusListeners.forEach(fn => {
      try { fn(status); } catch (_) {}
    });
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('toeic:audio-status', { detail: status }));
      } catch (_) {}
    }
  }

  function onStatusChange(fn) {
    if (typeof fn !== 'function') return () => {};
    statusListeners.add(fn);
    return () => statusListeners.delete(fn);
  }

  function stop() {
    activeQueueId++;
    if (cancelActiveAudio) {
      try { cancelActiveAudio(); } catch (_) {}
      cancelActiveAudio = null;
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    if (isSupported()) synth.cancel();
  }

  function playAudioUrl(url, rate, callbacks = {}) {
    if (testProviders && typeof testProviders.playUrl === 'function') {
      return Promise.resolve(testProviders.playUrl(url, rate, callbacks)).then(ok => {
        if (!ok) throw new Error('Mocked playback failure');
        lastAudioSource = 'dictionary';
        if (callbacks.onStart) callbacks.onStart('dictionary');
        if (callbacks.onEnd) callbacks.onEnd('dictionary');
        return true;
      });
    }

    return new Promise((resolve, reject) => {
      let settled = false;
      let startTimeout = null;
      const PLAY_START_TIMEOUT_MS = 5000;
      try {
        const audio = new Audio(url);
        audio.playbackRate = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
        activeAudioEl = audio;

        const clearStartTimer = () => {
          if (startTimeout) {
            clearTimeout(startTimeout);
            startTimeout = null;
          }
        };

        const cleanup = () => {
          clearStartTimer();
          if (activeAudioEl === audio) activeAudioEl = null;
          cancelActiveAudio = null;
          audio.onplay = null;
          audio.onended = null;
          audio.onerror = null;
        };

        cancelActiveAudio = () => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(false);
        };

        startTimeout = setTimeout(() => {
          if (settled) return;
          settled = true;
          try { audio.pause(); audio.src = ''; } catch (_) {}
          cleanup();
          reject(new Error('Audio load timeout'));
        }, PLAY_START_TIMEOUT_MS);

        audio.onplay = () => {
          clearStartTimer();
          lastAudioSource = 'dictionary';
          if (callbacks.onStart) callbacks.onStart('dictionary');
          if (callbacks.onPlayStatus) callbacks.onPlayStatus();
        };
        audio.onended = () => {
          if (settled) return;
          settled = true;
          cleanup();
          if (callbacks.onEnd) callbacks.onEnd('dictionary');
          resolve(true);
        };
        audio.onerror = err => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err || new Error('Audio element error'));
        };

        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(err => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(err);
          });
        }
      } catch (err) {
        if (!settled) {
          settled = true;
          reject(err);
        }
      }
    });
  }

  function speakTTS(text, opts = {}) {
    const spokenText = normalizeTextForTTS(text, opts.pos);
    if (!spokenText) return false;

    if (testProviders && typeof testProviders.speakTTS === 'function') {
      const ok = Boolean(testProviders.speakTTS(spokenText, opts));
      if (ok) {
        lastAudioSource = 'tts';
        if (opts.onStart) opts.onStart('tts');
        if (opts.onEnd) opts.onEnd('tts');
      }
      return ok;
    }

    if (!isSupported()) return false;
    const settings = window.ToeicStore ? window.ToeicStore.getState().settings : { ttsRate: 1.0, ttsAccent: 'en-US' };
    const accent = opts.accent || settings.ttsAccent || 'en-US';
    const rate = opts.rate || settings.ttsRate || 1.0;

    const utter = new SpeechSynthesisUtterance(spokenText);
    utter.lang = accent;
    utter.rate = rate;
    utter.pitch = opts.pitch || 1.0;
    const voice = pickVoice(accent, opts.gender);
    if (voice) utter.voice = voice;

    lastAudioSource = 'tts';
    utter.onstart = () => {
      lastAudioSource = 'tts';
      if (opts.onStart) opts.onStart('tts');
    };
    utter.onend = () => { if (opts.onEnd) opts.onEnd('tts'); };
    utter.onerror = () => { if (opts.onError) opts.onError('tts'); };

    try {
      synth.speak(utter);
      return true;
    } catch (_) {
      return false;
    }
  }

  function buildCandidatePlaybackQueue(entry, preferredAccent) {
    if (!entry || !Array.isArray(entry.verifiedVariants) || !entry.verifiedVariants.length) return [];
    const exactAccent = [];
    const neutralAccent = [];
    const otherAccent = [];

    entry.verifiedVariants.forEach(v => {
      if (!v || !v.audio || failedAudioUrls.has(v.audio)) return;
      if (v.accent === preferredAccent) exactAccent.push(v);
      else if (!v.accent) neutralAccent.push(v);
      else otherAccent.push(v);
    });

    exactAccent.sort((a, b) => accentSpecificityRank(a.title || a.audio, preferredAccent) - accentSpecificityRank(b.title || b.audio, preferredAccent));

    // Strictly enforce US vs UK separation: never play UK audio for US or US audio for UK
    const ordered = (preferredAccent === 'en-US' || preferredAccent === 'en-GB')
      ? [...exactAccent, ...neutralAccent]
      : [...exactAccent, ...neutralAccent, ...otherAccent];

    const seen = new Set();
    return ordered.filter(v => {
      if (seen.has(v.audio)) return false;
      seen.add(v.audio);
      return true;
    });
  }

  function mapSourceCode(providerName) {
    return providerName && providerName.toLowerCase().includes('free dictionary')
      ? 'dictionary-api'
      : 'wiktionary-commons';
  }

  async function speak(text, opts = {}) {
    stop();
    const myQueueId = activeQueueId;
    const settings = window.ToeicStore ? window.ToeicStore.getState().settings : { ttsRate: 1.0, ttsAccent: 'en-US' };
    const accent = opts.accent || settings.ttsAccent || 'en-US';
    const rate = opts.rate || settings.ttsRate || 1.0;
    const rawText = String(text || '').trim();
    const targetIpaRaw = resolveTargetIPA(rawText, opts.pos, opts.ipa);
    const isAlreadyUkIpa = opts.ipaAccent === 'en-GB' || Boolean(
      targetIpaRaw && Array.isArray(window.TOEIC_VOCAB) && window.TOEIC_VOCAB.some(w =>
        w && String(w.word || '').trim().toLowerCase() === rawText.toLowerCase() && w.ipaUK === targetIpaRaw
      )
    );
    const targetIpa = (accent === 'en-GB' && targetIpaRaw && !isAlreadyUkIpa && window.ToeicIPA && typeof window.ToeicIPA.usIpaToUk === 'function' && !window.ToeicIPA.isLikelyUkIpa(targetIpaRaw))
      ? window.ToeicIPA.usIpaToUk(targetIpaRaw, rawText, opts.pos)
      : targetIpaRaw;

    if (!rawText) {
      const emptyStatus = {
        played: false,
        verifiedHuman: false,
        source: 'none',
        provider: 'none',
        accent,
        audioUrl: '',
        ipa: targetIpa,
        warningReason: 'Không có nội dung để phát âm',
        text: rawText
      };
      emitStatus(emptyStatus, opts);
      return emptyStatus;
    }

    let lookupEntry = null;
    let playbackFailed = false;
    const eligible = isLookupEligiblePhrase(rawText);

    if (eligible && !opts.forceTTS) {
      lookupEntry = await lookupDictionary(rawText, { pos: opts.pos, ipa: opts.ipa, accent });
      if (myQueueId !== activeQueueId) {
        return {
          played: false,
          cancelled: true,
          verifiedHuman: false,
          source: 'none',
          provider: 'none',
          accent,
          audioUrl: '',
          ipa: targetIpa,
          warningReason: '',
          text: rawText
        };
      }

      const triedUrls = new Set();
      const tryCandidates = async candidates => {
        for (let i = 0; i < candidates.length; i++) {
          if (myQueueId !== activeQueueId) return 'cancelled';

          const cand = candidates[i];
          if (triedUrls.has(cand.audio)) continue;
          triedUrls.add(cand.audio);

          const resolvedAccent = cand.accent || accent;
          const status = {
            played: true,
            verifiedHuman: true,
            statusLabel: resolvedAccent === 'en-GB' ? 'Giọng người thật (UK)' : 'Giọng người thật (US)',
            source: mapSourceCode(cand.provider),
            provider: cand.provider || 'Free Dictionary API',
            accent: resolvedAccent,
            audioUrl: cand.audio,
            ipa: targetIpa || cand.ipa || '',
            warningReason: '',
            text: rawText
          };

          try {
            let emittedOnPlay = false;
            const finished = await playAudioUrl(cand.audio, rate, {
              onStart: opts.onStart,
              onEnd: opts.onEnd,
              onPlayStatus: () => {
                emittedOnPlay = true;
                emitStatus(status, opts);
              }
            });
            if (myQueueId !== activeQueueId) return 'cancelled';
            if (finished) {
              if (!emittedOnPlay) emitStatus(status, opts);
              return status;
            }
          } catch (_) {
            playbackFailed = true;
            failedAudioUrls.add(cand.audio);
          }
        }
        return null;
      };

      const initialCandidates = buildCandidatePlaybackQueue(lookupEntry, accent);
      const firstPass = await tryCandidates(initialCandidates);
      if (firstPass === 'cancelled') {
        return {
          played: false,
          cancelled: true,
          verifiedHuman: false,
          source: 'none',
          provider: 'none',
          accent,
          audioUrl: '',
          ipa: targetIpa,
          warningReason: '',
          text: rawText
        };
      }
      if (firstPass) return firstPass;

      // If Provider 1 / cached URLs all failed playback (e.g. HTTP 404 MP3 on dictionaryapi.dev), escalate to Provider 2
      if (playbackFailed && !(lookupEntry && lookupEntry.hasProvider2)) {
        const p2Entry = await lookupDictionary(rawText, {
          pos: opts.pos,
          ipa: opts.ipa,
          accent,
          forceProvider2: true,
          existingVariants: lookupEntry?.variants || []
        });
        if (myQueueId !== activeQueueId) {
          return {
            played: false,
            cancelled: true,
            verifiedHuman: false,
            source: 'none',
            provider: 'none',
            accent,
            audioUrl: '',
            ipa: targetIpa,
            warningReason: '',
            text: rawText
          };
        }
        if (p2Entry) lookupEntry = p2Entry;
        const p2Candidates = buildCandidatePlaybackQueue(p2Entry, accent).filter(c => !triedUrls.has(c.audio));
        if (p2Candidates.length) {
          const secondPass = await tryCandidates(p2Candidates);
          if (secondPass === 'cancelled') {
            return {
              played: false,
              cancelled: true,
              verifiedHuman: false,
              source: 'none',
              provider: 'none',
              accent,
              audioUrl: '',
              ipa: targetIpa,
              warningReason: '',
              text: rawText
            };
          }
          if (secondPass) return secondPass;
        }
      }
    }

    if (myQueueId !== activeQueueId) {
      return {
        played: false,
        cancelled: true,
        verifiedHuman: false,
        source: 'none',
        provider: 'none',
        accent,
        audioUrl: '',
        ipa: targetIpa,
        warningReason: '',
        text: rawText
      };
    }

    // Determine descriptive Vietnamese warning whenever verifiedHuman === false
    const accentLabel = accent === 'en-GB' ? 'UK' : 'US';
    let warningReason = '';
    if (opts.forceTTS) {
      warningReason = `Giọng máy AI/TTS — Đang dùng chế độ đọc tổng hợp (${accentLabel})`;
    } else if (playbackFailed) {
      warningReason = `Giọng máy AI/TTS — Không phát được bản thu người thật ${accentLabel}, đang phát thay thế`;
    } else if (lookupEntry && lookupEntry.warningReason) {
      warningReason = lookupEntry.warningReason;
    } else if (!eligible) {
      warningReason = `Giọng máy AI/TTS — Câu ví dụ / cụm dài chưa có bản thu người thật (${accentLabel})`;
    } else if (!isOnline()) {
      warningReason = `Giọng máy AI/TTS — Đang ngoại tuyến, phát tạm giọng ${accentLabel}`;
    } else if (normalizeLookupPhrase(rawText).includes(' ')) {
      warningReason = `Giọng máy AI/TTS — Cụm từ chưa có bản thu người thật xác minh cho giọng ${accentLabel}`;
    } else {
      warningReason = `Giọng máy AI/TTS — Chưa có bản thu người thật xác minh cho giọng ${accentLabel}`;
    }

    const ttsOk = speakTTS(rawText, opts);
    const fallbackStatus = {
      played: Boolean(ttsOk),
      verifiedHuman: false,
      statusLabel: 'Giọng máy AI/TTS',
      source: ttsOk ? 'tts-synthesized' : 'none',
      provider: ttsOk ? 'Giọng máy AI/TTS (Web Speech)' : 'none',
      accent,
      audioUrl: '',
      ipa: targetIpa,
      warningReason: ttsOk ? warningReason : `${warningReason} (trình duyệt không hỗ trợ Web Speech TTS)`,
      text: rawText
    };
    emitStatus(fallbackStatus, opts);
    return fallbackStatus;
  }

  function speakSequence(segments, callbacks = {}) {
    if (!isSupported()) return false;
    stop();
    const myQueueId = activeQueueId;
    const settings = window.ToeicStore ? window.ToeicStore.getState().settings : { ttsRate: 1.0, ttsAccent: 'en-US' };
    const accent = callbacks.accent || settings.ttsAccent || 'en-US';
    const rate = callbacks.rate || settings.ttsRate || 1.0;

    let idx = 0;
    function next() {
      if (myQueueId !== activeQueueId) return;
      if (idx >= segments.length) {
        if (callbacks.onEnd) callbacks.onEnd();
        return;
      }
      const seg = segments[idx];
      if (callbacks.onSegment) callbacks.onSegment(idx, seg);

      const utter = new SpeechSynthesisUtterance(normalizeTextForTTS(seg.text));
      utter.lang = accent;
      utter.rate = rate;
      utter.pitch = seg.voice === 'male' ? 0.92 : seg.voice === 'female' ? 1.06 : 1.0;
      const voice = pickVoice(accent, seg.voice);
      if (voice) utter.voice = voice;

      utter.onend = () => {
        if (myQueueId !== activeQueueId) return;
        idx++;
        setTimeout(next, seg.pauseMs || 350);
      };
      utter.onerror = () => {
        if (myQueueId !== activeQueueId) return;
        if (callbacks.onEnd) callbacks.onEnd();
      };
      synth.speak(utter);
    }

    if (callbacks.onStart) callbacks.onStart();
    next();
    return true;
  }

  function clearCache() {
    dictCache = {};
    failedAudioUrls.clear();
    try {
      localStorage.removeItem(DICT_CACHE_KEY);
    } catch (_) {}
  }

  function _setProvidersForTest(mockFns) {
    testProviders = mockFns || null;
    failedAudioUrls.clear();
  }

  if (isSupported() && typeof synth.onvoiceschanged !== 'undefined') {
    synth.onvoiceschanged = () => getVoices();
  }

  return {
    isSupported,
    speak,
    speakTTS,
    speakSequence,
    lookupDictionary,
    getCachedAccentStatus,
    resolveTargetIPA,
    clearCache,
    stop,
    getLastSource: () => lastAudioSource,
    getLastStatus: () => lastStatus,
    onStatusChange,
    _setProvidersForTest,
    HETERONYM_IPA,
    TTS_OVERRIDES
  };
})();
