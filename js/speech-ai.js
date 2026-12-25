// Deep IPA Phoneme Analyzer, Browser ONNX Phoneme Model (CDN), Audio Recorder, SpeechRecognition & Optional Gemini Audio Tutor
window.ToeicAI = (function () {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  // Expanded Common English function & TOEIC business/minimal-pair words IPA dictionary (330+ entries)
  const COMMON_IPA = {
    // Articles, determiners & quantifiers
    'the': '/ðə/', 'a': '/ə/', 'an': '/æn/', 'this': '/ðɪs/', 'that': '/ðæt/',
    'these': '/ðiːz/', 'those': '/ðoʊz/', 'all': '/ɔːl/', 'any': '/ˈen.iː/',
    'some': '/sʌm/', 'many': '/ˈmen.iː/', 'much': '/mʌtʃ/', 'more': '/mɔːr/',
    'most': '/moʊst/', 'few': '/fjuː/', 'little': '/ˈlɪt.əl/', 'several': '/ˈsev.ər.əl/',
    'every': '/ˈev.riː/', 'each': '/iːtʃ/', 'both': '/boʊθ/', 'either': '/ˈiː.ðər/',
    'neither': '/ˈniː.ðər/', 'other': '/ˈʌð.ər/', 'another': '/əˈnʌð.ər/', 'such': '/sʌtʃ/',
    'no': '/noʊ/', 'none': '/nʌn/', 'enough': '/ɪˈnʌf/', 'own': '/oʊn/',

    // Pronouns
    'i': '/aɪ/', 'you': '/juː/', 'he': '/hiː/', 'she': '/ʃiː/', 'it': '/ɪt/',
    'we': '/wiː/', 'they': '/ðeɪ/', 'me': '/miː/', 'him': '/hɪm/', 'her': '/hɜːr/',
    'us': '/ʌs/', 'them': '/ðem/', 'my': '/maɪ/', 'your': '/jʊr/', 'his': '/hɪz/',
    'its': '/ɪts/', 'our': '/aʊər/', 'their': '/ðer/', 'mine': '/maɪn/', 'yours': '/jʊrz/',
    'ours': '/aʊərz/', 'theirs': '/ðerz/', 'myself': '/maɪˈself/', 'yourself': '/jʊrˈself/',
    'himself': '/hɪmˈself/', 'herself': '/hɜːrˈself/', 'itself': '/ɪtˈself/',
    'themselves': '/ðemˈselvz/', 'someone': '/ˈsʌm.wʌn/', 'somebody': '/ˈsʌm.bə.diː/',
    'anyone': '/ˈen.iː.wʌn/', 'everyone': '/ˈev.riː.wʌn/', 'everything': '/ˈev.riː.θɪŋ/',
    'nothing': '/ˈnʌθ.ɪŋ/', 'something': '/ˈsʌm.θɪŋ/',

    // Prepositions & conjunctions
    'to': '/tuː/', 'of': '/əv/', 'and': '/ænd/', 'in': '/ɪn/', 'on': '/ɑːn/',
    'at': '/æt/', 'for': '/fɔːr/', 'with': '/wɪð/', 'without': '/wɪˈðaʊt/', 'by': '/baɪ/',
    'from': '/frʌm/', 'as': '/æz/', 'into': '/ˈɪn.tuː/', 'onto': '/ˈɑːn.tuː/',
    'out': '/aʊt/', 'up': '/ʌp/', 'down': '/daʊn/', 'off': '/ɔːf/', 'about': '/əˈbaʊt/',
    'above': '/əˈbʌv/', 'below': '/bɪˈloʊ/', 'under': '/ˈʌn.dər/', 'over': '/ˈoʊ.vər/',
    'after': '/ˈæf.tər/', 'before': '/bɪˈfɔːr/', 'during': '/ˈdʊr.ɪŋ/', 'since': '/sɪns/',
    'until': '/ənˈtɪl/', 'between': '/bɪˈtwiːn/', 'among': '/əˈmʌŋ/', 'through': '/θruː/',
    'across': '/əˈkrɔːs/', 'against': '/əˈɡenst/', 'along': '/əˈlɔːŋ/', 'around': '/əˈraʊnd/',
    'behind': '/bɪˈhaɪnd/', 'beside': '/bɪˈsaɪd/', 'beyond': '/bɪˈjɑːnd/', 'near': '/nɪr/',
    'toward': '/tɔːrd/', 'towards': '/tɔːrdz/', 'within': '/wɪˈðɪn/', 'per': '/pɜːr/',
    'but': '/bʌt/', 'or': '/ɔːr/', 'if': '/ɪf/', 'so': '/soʊ/', 'than': '/ðæn/',
    'then': '/ðen/', 'yet': '/jet/', 'nor': '/nɔːr/', 'because': '/bɪˈkɔːz/',
    'although': '/ɔːlˈðoʊ/', 'though': '/ðoʊ/', 'however': '/haʊˈev.ər/', 'while': '/waɪl/',
    'unless': '/ənˈles/', 'whether': '/ˈweð.ər/', 'therefore': '/ˈðer.fɔːr/',

    // Question words & adverbs
    'here': '/hɪr/', 'there': '/ðer/', 'where': '/wer/', 'when': '/wen/', 'what': '/wʌt/',
    'which': '/wɪtʃ/', 'who': '/huː/', 'whom': '/huːm/', 'whose': '/huːz/', 'why': '/waɪ/',
    'how': '/haʊ/', 'not': '/nɑːt/', 'yes': '/jes/', 'very': '/ˈver.iː/', 'just': '/dʒʌst/',
    'also': '/ˈɔːl.soʊ/', 'only': '/ˈoʊn.liː/', 'now': '/naʊ/', 'always': '/ˈɔːl.weɪz/',
    'never': '/ˈnev.ər/', 'often': '/ˈɔː.fən/', 'sometimes': '/ˈsʌm.taɪmz/', 'usually': '/ˈjuː.ʒu.ə.liː/',
    'already': '/ɔːlˈred.iː/', 'still': '/stɪl/', 'soon': '/suːn/', 'early': '/ˈɜːr.liː/',
    'late': '/leɪt/', 'later': '/ˈleɪ.tər/', 'well': '/wel/', 'really': '/ˈrɪə.liː/',
    'quite': '/kwaɪt/', 'almost': '/ˈɔːl.moʊst/', 'together': '/təˈɡeð.ər/', 'away': '/əˈweɪ/',
    'back': '/bæk/', 'even': '/ˈiː.vən/', 'again': '/əˈɡen/', 'once': '/wʌns/', 'twice': '/twaɪs/',
    'carefully': '/ˈker.fəl.iː/', 'thoroughly': '/ˈθɜːr.oʊ.liː/', 'quickly': '/ˈkwɪk.liː/',

    // Auxiliaries & modals
    'is': '/ɪz/', 'are': '/ɑːr/', 'am': '/æm/', 'be': '/biː/', 'was': '/wʌz/',
    'were': '/wɜːr/', 'been': '/bɪn/', 'being': '/ˈbiː.ɪŋ/', 'have': '/hæv/', 'has': '/hæz/',
    'had': '/hæd/', 'having': '/ˈhæv.ɪŋ/', 'do': '/duː/', 'does': '/dʌz/', 'did': '/dɪd/',
    'done': '/dʌn/', 'doing': '/ˈduː.ɪŋ/', 'will': '/wɪl/', 'would': '/wʊd/', 'shall': '/ʃæl/',
    'should': '/ʃʊd/', 'can': '/kæn/', 'could': '/kʊd/', 'may': '/meɪ/', 'might': '/maɪt/',
    'must': '/mʌst/',

    // High-frequency & irregular verbs
    'make': '/meɪk/', 'made': '/meɪd/', 'take': '/teɪk/', 'took': '/tʊk/', 'taken': '/ˈteɪ.kən/',
    'get': '/ɡet/', 'got': '/ɡɑːt/', 'give': '/ɡɪv/', 'gave': '/ɡeɪv/', 'given': '/ˈɡɪv.ən/',
    'go': '/ɡoʊ/', 'went': '/went/', 'gone': '/ɡɔːn/', 'come': '/kʌm/', 'came': '/keɪm/',
    'see': '/siː/', 'saw': '/sɔː/', 'seen': '/siːn/', 'know': '/noʊ/', 'knew': '/nuː/',
    'known': '/noʊn/', 'think': '/θɪŋk/', 'thought': '/θɔːt/', 'say': '/seɪ/', 'said': '/sed/',
    'tell': '/tel/', 'told': '/toʊld/', 'ask': '/æsk/', 'asked': '/æskt/', 'answer': '/ˈæn.sər/',
    'want': '/wɑːnt/', 'need': '/niːd/', 'needs': '/niːdz/', 'needed': '/ˈniː.dɪd/',
    'use': '/juːz/', 'used': '/juːzd/', 'using': '/ˈjuː.zɪŋ/', 'find': '/faɪnd/', 'found': '/faʊnd/',
    'keep': '/kiːp/', 'kept': '/kept/', 'hold': '/hoʊld/', 'held': '/held/', 'put': '/pʊt/',
    'set': '/set/', 'run': '/rʌn/', 'ran': '/ræn/', 'begin': '/bɪˈɡɪn/', 'began': '/bɪˈɡæn/',
    'begun': '/bɪˈɡʌn/', 'bring': '/brɪŋ/', 'brought': '/brɔːt/', 'build': '/bɪld/', 'built': '/bɪlt/',
    'buy': '/baɪ/', 'bought': '/bɔːt/', 'sell': '/sel/', 'sold': '/soʊld/', 'pay': '/peɪ/',
    'paid': '/peɪd/', 'send': '/send/', 'sent': '/sent/', 'meet': '/miːt/', 'met': '/met/',
    'leave': '/liːv/', 'left': '/left/', 'speak': '/spiːk/', 'spoke': '/spoʊk/', 'spoken': '/ˈspoʊ.kən/',
    'read': '/riːd/', 'write': '/raɪt/', 'wrote': '/roʊt/', 'written': '/ˈrɪt.ən/',
    'hear': '/hɪr/', 'heard': '/hɜːrd/', 'listen': '/ˈlɪs.ən/', 'look': '/lʊk/',
    'watch': '/wɑːtʃ/', 'feel': '/fiːl/', 'felt': '/felt/', 'mean': '/miːn/', 'meant': '/ment/',
    'show': '/ʃoʊ/', 'shown': '/ʃoʊn/', 'try': '/traɪ/', 'tried': '/traɪd/',
    'help': '/help/', 'move': '/muːv/', 'live': '/lɪv/', 'believe': '/bɪˈliːv/',
    'follow': '/ˈfɑː.loʊ/', 'start': '/stɑːrt/', 'stop': '/stɑːp/', 'open': '/ˈoʊ.pən/',
    'close': '/kloʊz/', 'wait': '/weɪt/', 'stay': '/steɪ/', 'lose': '/luːz/', 'lost': '/lɔːst/',
    'win': '/wɪn/', 'won': '/wʌn/', 'grow': '/ɡroʊ/', 'grew': '/ɡruː/', 'grown': '/ɡroʊn/',
    'choose': '/tʃuːz/', 'chose': '/tʃoʊz/', 'chosen': '/ˈtʃoʊ.zən/', 'stand': '/stænd/', 'stood': '/stʊd/',
    'understand': '/ˌʌn.dərˈstænd/', 'understood': '/ˌʌn.dərˈstʊd/', 'sign': '/saɪn/', 'signed': '/saɪnd/',
    'abide': '/əˈbaɪd/', 'work': '/wɜːrk/', 'working': '/ˈwɜːr.kɪŋ/', 'worked': '/wɜːrkt/',
    'check': '/tʃek/', 'call': '/kɔːl/', 'called': '/kɔːld/', 'please': '/pliːz/',
    'thank': '/θæŋk/', 'thanks': '/θæŋks/', 'welcome': '/ˈwel.kəm/', 'hello': '/həˈloʊ/',
    // High-frequency TOEIC & dictionary words for accurate offline/fallback IPA
    'resilient': '/rɪˈzɪl.jənt/', 'respective': '/rɪˈspek.tɪv/', 'respectively': '/rɪˈspek.tɪv.li/',
    'offer': '/ˈɔː.fər/', 'prefer': '/prɪˈfɜːr/', 'refer': '/rɪˈfɜːr/', 'differ': '/ˈdɪf.ər/',
    'prices': '/ˈpraɪ.sɪz/', 'review': '/rɪˈvjuː/', 'reviewed': '/rɪˈvjuːd/',
    'compliance': '/kəmˈplaɪ.əns/', 'officer': '/ˈɔː.fɪ.sər/',
    'ubiquitous': '/juːˈbɪk.wɪ.təs/', 'mitigate': '/ˈmɪt.ɪ.ɡeɪt/', 'stipulate': '/ˈstɪp.jə.leɪt/',
    'expedite': '/ˈek.spə.daɪt/', 'discrepancy': '/dɪˈskrep.ən.si/', 'itinerary': '/aɪˈtɪn.ə.rer.i/',
    'beforehand': '/bɪˈfɔːr.hænd/', 'revised': '/rɪˈvaɪzd/', 'revise': '/rɪˈvaɪz/',
    'afternoon': '/ˌæf.tərˈnuːn/',
    'reschedule': '/ˌriːˈskedʒ.uːl/', 'agreeable': '/əˈɡriː.ə.bəl/',
    'apply': '/əˈplaɪ/', 'reply': '/rɪˈplaɪ/', 'supply': '/səˈplaɪ/', 'comply': '/kəmˈplaɪ/',
    'complain': '/kəmˈpleɪn/', 'vacate': '/ˈveɪ.keɪt/', 'hesitate': '/ˈhez.ɪ.teɪt/',
    'decorate': '/ˈdek.ə.reɪt/', 'deduct': '/dɪˈdʌkt/', 'instruct': '/ɪnˈstrʌkt/',
    'compile': '/kəmˈpaɪl/', 'resign': '/rɪˈzaɪn/', 'decline': '/dɪˈklaɪn/',
    'notify': '/ˈnoʊ.t̬ə.faɪ/', 'clarify': '/ˈkler.ə.faɪ/', 'modify': '/ˈmɑː.də.faɪ/',
    'disperse': '/dɪˈspɜːrs/', 'endorse': '/ɪnˈdɔːrs/', 'immerse': '/ɪˈmɜːrs/',
    'abolish': '/əˈbɑː.lɪʃ/', 'publish': '/ˈpʌb.lɪʃ/', 'furnish': '/ˈfɜːr.nɪʃ/',
    'inform': '/ɪnˈfɔːrm/', 'perform': '/pərˈfɔːrm/', 'conform': '/kənˈfɔːrm/',
    'invent': '/ɪnˈvent/', 'assist': '/əˈsɪst/', 'attend': '/əˈtend/',
    'extend': '/ɪkˈstend/', 'intend': '/ɪnˈtend/', 'depend': '/dɪˈpend/',
    'obtain': '/əbˈteɪn/', 'attain': '/əˈteɪn/', 'retain': '/rɪˈteɪn/',
    'discover': '/dɪˈskʌv.ər/', 'discovery': '/dɪˈskʌv.ər.i/', 'recovery': '/rɪˈkʌv.ər.i/',
    'directory': '/dəˈrek.tər.i/', 'indicate': '/ˈɪn.dɪ.keɪt/', 'nominate': '/ˈnɑː.mə.neɪt/',
    'quantified': '/ˈkwɑːn.tə.faɪd/', 'justified': '/ˈdʒʌs.tə.faɪd/', 'qualified': '/ˈkwɑː.lə.faɪd/',
    'verified': '/ˈver.ə.faɪd/', 'itemized': '/ˈaɪ.t̬ə.maɪzd/', 'authorized': '/ˈɔː.θə.raɪzd/',
    'organized': '/ˈɔːr.ɡə.naɪzd/', 'customized': '/ˈkʌs.tə.maɪzd/',
    'amenities': '/əˈmen.ə.t̬iz/', 'penalties': '/ˈpen.əl.tiz/', 'quantities': '/ˈkwɑːn.tə.tiz/',
    'priorities': '/praɪˈɔːr.ə.tiz/', 'prognosis': '/prɑːɡˈnoʊ.sɪs/', 'emphasis': '/ˈem.fə.sɪs/',
    'withstand': '/wɪðˈstænd/', 'uphold': '/ʌpˈhoʊld/', 'behold': '/bɪˈhoʊld/',
    'overall': '/ˌoʊ.vərˈɔːl/', 'downturn': '/ˈdaʊn.tɜːrn/', 'overdraft': '/ˈoʊ.vər.dræft/',
    'outage': '/ˈaʊ.t̬ɪdʒ/', 'deficit': '/ˈdef.ə.sɪt/', 'ledger': '/ˈledʒ.ər/',
    'remedy': '/ˈrem.ə.di/', 'affect': '/əˈfekt/', 'effect': '/ɪˈfekt/',
    'accept': '/əkˈsept/', 'except': '/ɪkˈsept/', 'adapt': '/əˈdæpt/', 'adopt': '/əˈdɑːpt/',
    'advice': '/ədˈvaɪs/', 'advise': '/ədˈvaɪz/', 'ensure': '/ɪnˈʃʊr/', 'insure': '/ɪnˈʃʊr/', 'assure': '/əˈʃʊr/',
    'stationary': '/ˈsteɪ.ʃə.ner.i/', 'stationery': '/ˈsteɪ.ʃə.ner.i/', 'principal': '/ˈprɪn.sə.pəl/', 'principle': '/ˈprɪn.sə.pəl/',
    'compliment': '/ˈkɑːm.plə.mənt/', 'complement': '/ˈkɑːm.plə.ment/', 'personnel': '/ˌpɜːr.səˈnel/', 'personal': '/ˈpɜːr.sə.nəl/',
    'economic': '/ˌiː.kəˈnɑː.mɪk/', 'economical': '/ˌiː.kəˈnɑː.mɪ.kəl/', 'besides': '/bɪˈsaɪdz/',
    'farther': '/ˈfɑːr.ðər/', 'further': '/ˈfɜːr.ðər/', 'respectful': '/rɪˈspekt.fəl/', 'respectable': '/rɪˈspek.tə.bəl/',
    'considerate': '/kənˈsɪd.ər.ət/', 'considerable': '/kənˈsɪd.ər.ə.bəl/', 'sensible': '/ˈsen.sə.bəl/', 'sensitive': '/ˈsen.sə.tɪv/',
    'continual': '/kənˈtɪn.ju.əl/', 'continuous': '/kənˈtɪn.ju.əs/', 'historic': '/hɪˈstɔːr.ɪk/', 'historical': '/hɪˈstɔːr.ɪ.kəl/',
    'lay': '/leɪ/', 'lie': '/laɪ/', 'raise': '/reɪz/', 'rise': '/raɪz/', 'loose': '/luːs/', 'quiet': '/ˈkwaɪ.ət/',
    'desert': '/ˈdez.ərt/', 'dessert': '/dɪˈzɜːrt/', 'emigrate': '/ˈem.ɪ.ɡreɪt/', 'immigrate': '/ˈɪm.ɪ.ɡreɪt/',
    'precede': '/prɪˈsiːd/', 'proceed': '/prəˈsiːd/', 'prosecute': '/ˈprɑː.sɪ.kjuːt/', 'persecute': '/ˈpɜːr.sɪ.kjuːt/',
    'allude': '/əˈluːd/', 'elude': '/ɪˈluːd/', 'cite': '/saɪt/', 'site': '/saɪt/', 'sight': '/saɪt/',
    'eminent': '/ˈem.ɪ.nənt/', 'imminent': '/ˈɪm.ɪ.nənt/', 'illicit': '/ɪˈlɪs.ɪt/', 'elicit': '/ɪˈlɪs.ɪt/',
    'discreet': '/dɪˈskriːt/', 'discrete': '/dɪˈskriːt/', 'council': '/ˈkaʊn.səl/', 'counsel': '/ˈkaʊn.səl/',
    'canvas': '/ˈkæn.vəs/', 'canvass': '/ˈkæn.vəs/', 'appraise': '/əˈpreɪz/', 'apprise': '/əˈpraɪz/',
    'defer': '/dɪˈfɜːr/', 'inquire': '/ɪnˈkwaɪər/', 'require': '/rɪˈkwaɪər/', 'acquire': '/əˈkwaɪər/',
    'prescribe': '/prɪˈskraɪb/', 'proscribe': '/proʊˈskraɪb/', 'statute': '/ˈstætʃ.uːt/', 'statue': '/ˈstætʃ.uː/', 'stature': '/ˈstætʃ.ər/',

    // Numbers, time & days
    'zero': '/ˈzɪr.oʊ/', 'one': '/wʌn/', 'two': '/tuː/', 'three': '/θriː/', 'four': '/fɔːr/',
    'five': '/faɪv/', 'six': '/sɪks/', 'seven': '/ˈsev.ən/', 'eight': '/eɪt/', 'nine': '/naɪn/',
    'ten': '/ten/', 'hundred': '/ˈhʌn.drəd/', 'thousand': '/ˈθaʊ.zənd/', 'million': '/ˈmɪl.jən/',
    'first': '/fɜːrst/', 'second': '/ˈsek.ənd/', 'third': '/θɜːrd/', 'next': '/nekst/', 'last': '/læst/',
    'time': '/taɪm/', 'hour': '/ˈaʊər/', 'hours': '/ˈaʊərz/', 'minute': '/ˈmɪn.ɪt/',
    'day': '/deɪ/', 'days': '/deɪz/', 'week': '/wiːk/', 'weeks': '/wiːks/',
    'month': '/mʌnθ/', 'months': '/mʌnθs/', 'year': '/jɪr/', 'years': '/jɪrz/',
    'today': '/təˈdeɪ/', 'tomorrow': '/təˈmɑː.roʊ/', 'yesterday': '/ˈjes.tər.deɪ/',
    'monday': '/ˈmʌn.deɪ/', 'tuesday': '/ˈtuːz.deɪ/', 'wednesday': '/ˈwenz.deɪ/',
    'thursday': '/ˈθɜːrz.deɪ/', 'friday': '/ˈfraɪ.deɪ/', 'saturday': '/ˈsæt.ər.deɪ/', 'sunday': '/ˈsʌn.deɪ/',

    // Adjectives & minimal pairs
    'good': '/ɡʊd/', 'better': '/ˈbet.ər/', 'best': '/best/', 'bad': '/bæd/', 'worse': '/wɜːrs/',
    'worst': '/wɜːrst/', 'new': '/nuː/', 'old': '/oʊld/', 'young': '/jʌŋ/', 'big': '/bɪɡ/',
    'small': '/smɔːl/', 'large': '/lɑːrdʒ/', 'long': '/lɔːŋ/', 'short': '/ʃɔːrt/',
    'high': '/haɪ/', 'low': '/loʊ/', 'full': '/fʊl/', 'empty': '/ˈemp.tiː/',
    'right': '/raɪt/', 'wrong': '/rɔːŋ/', 'true': '/truː/', 'false': '/fɔːls/',
    'same': '/seɪm/', 'different': '/ˈdɪf.ər.ənt/', 'free': '/friː/', 'busy': '/ˈbɪz.iː/',
    'ready': '/ˈred.iː/', 'able': '/ˈeɪ.bəl/', 'clear': '/klɪr/', 'easy': '/ˈiː.ziː/',
    'hard': '/hɑːrd/', 'great': '/ɡreɪt/', 'important': '/ɪmˈpɔːr.tənt/', 'possible': '/ˈpɑː.sə.bəl/',
    'available': '/əˈveɪ.lə.bəl/', 'latest': '/ˈleɪ.tɪst/', 'recent': '/ˈriː.sənt/',
    'honest': '/ˈɑː.nɪst/', 'special': '/ˈspeʃ.əl/', 'public': '/ˈpʌb.lɪk/', 'local': '/ˈloʊ.kəl/',

    // Core TOEIC business, office, finance, travel & phonetics test words
    'email': '/ˈiː.meɪl/', 'office': '/ˈɔː.fɪs/', 'company': '/ˈkʌm.pə.niː/',
    'business': '/ˈbɪz.nəs/', 'team': '/tiːm/', 'staff': '/stæf/', 'client': '/ˈklaɪ.ənt/',
    'clients': '/ˈklaɪ.ənts/', 'customer': '/ˈkʌs.tə.mər/', 'customers': '/ˈkʌs.tə.mərz/',
    'manager': '/ˈmæn.ɪ.dʒər/', 'employee': '/ɪmˈplɔɪ.iː/', 'employees': '/ɪmˈplɔɪ.iːz/',
    'department': '/dɪˈpɑːrt.mənt/', 'meeting': '/ˈmiː.tɪŋ/', 'briefing': '/ˈbriː.fɪŋ/',
    'conference': '/ˈkɑːn.fər.əns/', 'schedule': '/ˈskedʒ.uːl/', 'agenda': '/əˈdʒen.də/',
    'plan': '/plæn/', 'policy': '/ˈpɑː.lə.siː/', 'report': '/rɪˈpɔːrt/',
    'project': '/ˈprɑː.dʒekt/', 'contract': '/ˈkɑːn.trækt/', 'agreement': '/əˈɡriː.mənt/',
    'budget': '/ˈbʌdʒ.ɪt/', 'invoice': '/ˈɪn.vɔɪs/', 'receipt': '/rɪˈsiːt/',
    'payment': '/ˈpeɪ.mənt/', 'balance': '/ˈbæl.əns/', 'account': '/əˈkaʊnt/',
    'bank': '/bæŋk/', 'money': '/ˈmʌn.iː/', 'price': '/praɪs/', 'cost': '/kɔːst/',
    'tax': '/tæks/', 'salary': '/ˈsæl.ər.iː/', 'income': '/ˈɪn.kʌm/',
    'profit': '/ˈprɑː.fɪt/', 'revenue': '/ˈrev.ə.nuː/', 'discount': '/ˈdɪs.kaʊnt/',
    'refund': '/ˈriː.fʌnd/', 'order': '/ˈɔːr.dər/', 'product': '/ˈprɑː.dʌkt/',
    'service': '/ˈsɜːr.vɪs/', 'quality': '/ˈkwɑː.lə.tiː/', 'market': '/ˈmɑːr.kɪt/',
    'sales': '/seɪlz/', 'delivery': '/dɪˈlɪv.ər.iː/', 'shipping': '/ˈʃɪp.ɪŋ/',
    'package': '/ˈpæk.ɪdʒ/', 'equipment': '/ɪˈkwɪp.mənt/', 'system': '/ˈsɪs.təm/',
    'network': '/ˈnet.wɜːrk/', 'data': '/ˈdeɪ.tə/', 'file': '/faɪl/',
    'document': '/ˈdɑː.kjə.mənt/', 'form': '/fɔːrm/', 'letter': '/ˈlet.ər/',
    'message': '/ˈmes.ɪdʒ/', 'phone': '/foʊn/', 'number': '/ˈnʌm.bər/',
    'address': '/ˈæd.res/', 'room': '/ruːm/', 'building': '/ˈbɪl.dɪŋ/',
    'hotel': '/hoʊˈtel/', 'flight': '/flaɪt/', 'ticket': '/ˈtɪk.ɪt/',
    'airport': '/ˈer.pɔːrt/', 'train': '/treɪn/', 'station': '/ˈsteɪ.ʃən/',
    'travel': '/ˈtræv.əl/', 'trip': '/trɪp/', 'luggage': '/ˈlʌɡ.ɪdʒ/',
    'health': '/helθ/', 'insurance': '/ɪnˈʃʊr.əns/', 'doctor': '/ˈdɑːk.tər/',
    'medicine': '/ˈmed.ɪ.sən/', 'problem': '/ˈprɑː.bləm/', 'solution': '/səˈluː.ʃən/',
    'situation': '/ˌsɪtʃ.uˈeɪ.ʃən/', 'result': '/rɪˈzʌlt/', 'change': '/tʃeɪndʒ/',
    'process': '/ˈprɑː.ses/', 'training': '/ˈtreɪ.nɪŋ/', 'interview': '/ˈɪn.tər.vjuː/',
    'career': '/kəˈrɪr/', 'job': '/dʒɑːb/', 'position': '/pəˈzɪʃ.ən/',
    'discussed': '/dɪˈskʌst/', 'updated': '/ˌʌpˈdeɪ.tɪd/', 'design': '/dɪˈzaɪn/',
    'debt': '/det/', 'doubt': '/daʊt/', 'knife': '/naɪf/', 'climb': '/klaɪm/',
    'light': '/laɪt/', 'night': '/naɪt/', 'tough': '/tʌf/', 'rough': '/rʌf/',
    'sheep': '/ʃiːp/', 'ship': '/ʃɪp/', 'tree': '/triː/', 'life': '/laɪf/',
    'world': '/wɜːrld/', 'word': '/wɜːrd/', 'words': '/wɜːrdz/', 'people': '/ˈpiː.pəl/',
    'person': '/ˈpɜːr.sən/', 'colleague': '/ˈkɑː.liːɡ/', 'partner': '/ˈpɑːrt.nər/'
  };

  // Multi-character IPA symbols ordered longest-first for accurate phoneme tokenization
  const IPA_MULTI = [
    'tʃ', 'dʒ', 'ɜːr', 'ɝː', 'ɑːr', 'ɔːr', 'eɪ', 'aɪ', 'ɔɪ', 'aʊ', 'oʊ', 'əʊ',
    'ɪə', 'eə', 'ʊə', 'iː', 'uː', 'ɑː', 'ɔː', 'ɜː', 'ər', 'ɚ', 't̬'
  ];

  // Post-tokenization canonical IPA normalization map (never applied inside diphthongs aɪ, aʊ, ɔɪ, eɪ, oʊ)
  const PHONEME_NORM_MAP = {
    'i': 'iː',
    'u': 'uː',
    'ɑ': 'ɑː',
    'ɔ': 'ɔː',
    'ɚ': 'ər',
    'ɝː': 'ɜːr',
    'ɝ': 'ɜːr',
    't̬': 't',
    'ɾ': 't',
    'g': 'ɡ',
    'ɛ': 'e',
    'əʊ': 'oʊ',
    'ɹ': 'r'
  };

  function normalizePhonemeSymbol(sym) {
    const s = String(sym || '').trim();
    return PHONEME_NORM_MAP[s] || s;
  }

  // Detailed Vietnamese articulatory coaching per IPA phoneme
  const IPA_COACH = {
    'θ': 'Âm /θ/ (th vô thanh): Đặt nhẹ đầu lưỡi giữa hai hàm răng trên–dưới rồi thổi hơi nhẹ, KHÔNG rung cổ họng (tránh đọc thành /t/ hoặc /s/).',
    'ð': 'Âm /ð/ (th hữu thanh): Đặt đầu lưỡi giữa hai răng giống /θ/ nhưng RUNG dây thanh quản (tránh đọc thành /d/ hoặc /z/).',
    'ʃ': 'Âm /ʃ/ (sh): Chu tròn môi nhẹ, nâng thân lưỡi lên gần vòm miệng, đẩy luồng hơi êm (khác với /s/ cười miệng).',
    'ʒ': 'Âm /ʒ/: Khẩu hình giống /ʃ/ nhưng RUNG dây thanh quản (gặp trong genre, decision, measure, concierge).',
    'tʃ': 'Âm /tʃ/ (ch): Ép đầu lưỡi vào gờ lợi trên rồi bật mạnh luồng hơi vô thanh, chu nhẹ môi.',
    'dʒ': 'Âm /dʒ/ (j/g): Bật hơi giống /tʃ/ nhưng RUNG cổ họng (gặp trong budget, adjust, manager).',
    'r': 'Âm /r/: Cong nhẹ đầu lưỡi vào trong, KHÔNG chạm vòm miệng, hơi chu môi (tránh nhầm sang /l/).',
    'l': 'Âm /l/: Đầu lưỡi chạm rõ vào chân răng cửa trên; với âm /l/ cuối từ (dark L), giữ lưỡi chạm lợi trên trước khi ngắt.',
    'v': 'Âm /v/: Răng cửa trên chạm nhẹ môi dưới và RUNG dây thanh quản (tránh đọc thành /b/ hoặc bỏ mất ở cuối từ).',
    'f': 'Âm /f/: Răng cửa trên chạm nhẹ môi dưới, thổi hơi vô thanh rõ ràng (đặc biệt khi nằm ở cuối từ).',
    'z': 'Âm /z/: Khẩu hình giống /s/ nhưng RUNG cổ họng (rất quan trọng ở âm đuôi số nhiều/động từ).',
    's': 'Âm /s/: Hai hàm răng khép hờ, đầu lưỡi gần lợi trên, xì hơi sắc và rõ — đừng bỏ quên âm /s/ cuối từ.',
    'ŋ': 'Âm /ŋ/ (ng): Nâng gốc lưỡi chạm ngạc mềm để hơi thoát qua mũi, không bật âm /g/ rời ở cuối.',
    'iː': 'Nguyên âm dài /iː/: Kéo khóe miệng sang ngang như cười và giữ dài hơi hơn /ɪ/.',
    'ɪ': 'Nguyên âm ngắn /ɪ/: Thả lỏng môi, phát âm ngắn, gọn và dứt khoát hơn /iː/.',
    'æ': 'Âm /æ/ (a bẹt): Mở rộng miệng cả chiều ngang lẫn hạ cằm xuống (trung gian giữa "a" và "e", tránh đọc thành /e/).',
    'uː': 'Nguyên âm dài /uː/: Chu tròn môi chặt và kéo dài hơi (phân biệt với /ʊ/ ngắn).',
    'ʊ': 'Nguyên âm ngắn /ʊ/: Tròn môi nhẹ, thả lỏng cơ môi và phát âm thật ngắn.',
    'ɑː': 'Nguyên âm dài /ɑː/: Mở rộng khoang miệng theo chiều dọc, hạ thấp lưỡi và kéo dài.',
    'ɔː': 'Nguyên âm dài /ɔː/: Chu tròn môi sâu và kéo dài âm "o" trầm.',
    'ɜːr': 'Âm /ɜːr/ (ơ dài có r): Kéo dài nguyên âm giữa kết hợp cong lưỡi nhẹ về sau.',
    'ɝː': 'Âm /ɝː/ (ơ dài có r kiểu Mỹ): Kéo dài nguyên âm giữa và cuộn đầu lưỡi nhẹ lên.',
    'eɪ': 'Nguyên âm đôi /eɪ/: Trượt mượt từ /e/ sang /ɪ/ (tránh đọc phẳng thành "ê" tiếng Việt).',
    'oʊ': 'Nguyên âm đôi /oʊ/: Bắt đầu bằng /o/ rồi chu tròn môi trượt sang /ʊ/ (tránh đọc thành "ô" phẳng).',
    'aɪ': 'Nguyên âm đôi /aɪ/: Mở miệng rõ ở /a/ rồi khép nhanh lên /ɪ/.',
    'aʊ': 'Nguyên âm đôi /aʊ/: Mở rộng miệng ở /a/ rồi chu tròn môi về /ʊ/.',
    't': 'Âm bật /t/: Đặt đầu lưỡi sát lợi trên rồi bật hơi dứt khoát, đặc biệt chú ý không nuốt âm /t/ ở cuối từ.',
    'd': 'Âm bật /d/: Bật đầu lưỡi từ lợi trên có rung cổ họng — đừng bỏ qua âm /d/ cuối từ quá khứ (-ed).',
    'k': 'Âm bật /k/: Gốc lưỡi chạm ngạc mềm bật hơi nhẹ, chú ý bật rõ khi đứng cuối từ.',
    'p': 'Âm bật /p/: Mím hai môi rồi bật hơi vô thanh rõ ràng (nhớ phân biệt với /b/).',
    'b': 'Âm /b/: Mím hai môi và bật âm có rung cổ họng.',
    'ɡ': 'Âm bật /ɡ/: Nâng gốc lưỡi chạm ngạc mềm rồi bật âm có rung cổ họng (khác với /k/ vô thanh).',
    'e': 'Nguyên âm ngắn /e/: Mở miệng vừa phải, hạ nhẹ hàm dưới, phát âm gọn và dứt khoát (tránh kéo dài thành /eɪ/).',
    'ʌ': 'Nguyên âm ngắn /ʌ/: Thả lỏng lưỡi ở vị trí trung tâm, mở miệng nhẹ và phát âm ngắn gọn như "ă" nhẹ.',
    'ə': 'Âm schwa /ə/ (âm lướt): Thả lỏng hoàn toàn môi và lưỡi, phát âm thật nhẹ và ngắn ở âm tiết không nhấn trọng âm.',
    'ɑːr': 'Âm /ɑːr/: Mở rộng miệng ở /ɑː/ rồi cuộn nhẹ đầu lưỡi lên để kéo âm /r/ rõ ràng.',
    'ɔːr': 'Âm /ɔːr/: Chu tròn môi ở /ɔː/ rồi cong nhẹ đầu lưỡi về sau tạo âm /r/.',
    'ɔɪ': 'Nguyên âm đôi /ɔɪ/: Bắt đầu bằng môi tròn ở /ɔ/ rồi trượt nhanh khóe miệng lên /ɪ/.',
    'w': 'Âm /w/: Chu tròn hai môi chặt như chuẩn bị đọc /u/ rồi mở nhanh sang nguyên âm kế tiếp (tránh đọc thành /v/).',
    'j': 'Âm /j/: Nâng mặt lưỡi lên gần vòm cứng rồi lướt nhanh sang nguyên âm sau (giống chữ "y" trong yes).',
    'h': 'Âm /h/: Thả lỏng cổ họng và đẩy một luồng hơi nhẹ, vô thanh ra trước nguyên âm.',
    'm': 'Âm mũi /m/: Khép kín hai môi để luồng hơi thoát qua mũi và rung dây thanh quản.',
    'n': 'Âm mũi /n/: Đặt đầu lưỡi chạm gờ lợi trên, để hơi thoát qua mũi (chú ý giữ rõ âm /n/ cuối từ).'
  };

  // Tricky consonants & vowels that Vietnamese learners frequently substitute
  const CONFUSABLE_PAIRS = [
    ['θ', 't'], ['θ', 's'], ['θ', 'f'],
    ['ð', 'd'], ['ð', 'z'],
    ['ʃ', 's'], ['ʒ', 'z'], ['tʃ', 's'], ['tʃ', 'ʃ'], ['dʒ', 'z'],
    ['r', 'l'], ['v', 'b'], ['v', 'f'], ['p', 'b'], ['t', 'd'], ['k', 'ɡ'],
    ['iː', 'ɪ'], ['uː', 'ʊ'], ['æ', 'e'], ['ɑː', 'ʌ'], ['ɔː', 'ɑː'],
    ['ɑːr', 'ɑː'], ['ɔːr', 'ɔː'], ['ɜːr', 'ər'], ['ɜːr', 'ʌ'], ['eɪ', 'e'], ['oʊ', 'ɔː']
  ];

  const ENDING_CONSONANTS = new Set(['t', 'd', 'k', 'p', 's', 'z', 'f', 'v', 'ʃ', 'tʃ', 'dʒ', 'θ', 'ð', 'l', 'n', 'm', 'ŋ']);
  const VOWEL_SYMBOLS = new Set(['iː', 'ɪ', 'e', 'æ', 'ɑː', 'ɔː', 'ʌ', 'ʊ', 'uː', 'ə', 'ɜː', 'ɜːr', 'ər', 'eɪ', 'aɪ', 'ɔɪ', 'aʊ', 'oʊ', 'ɪə', 'eə', 'ʊə']);
  const SIBILANTS = new Set(['s', 'z', 'ʃ', 'ʒ', 'tʃ', 'dʒ']);
  const VOICELESS = new Set(['p', 't', 'k', 'f', 'θ']);
  const IPA_INDICATOR_RE = /[əɑɒæɔɛɜɝɪʊʌðθʃʒŋɡːˈˌɚɾɹ]/;

  let localVocabMap = null;

  function getLocalVocabMap() {
    if (localVocabMap) return localVocabMap;
    localVocabMap = Object.create(null);
    const words = window.TOEIC_VOCAB || [];
    words.forEach(item => {
      const key = item.word.toLowerCase().trim();
      if (!localVocabMap[key]) {
        const firstIpa = String(item.ipa || '').split(';')[0].replace(/\(.*?\)/g, '').trim();
        localVocabMap[key] = firstIpa;
      }
    });
    return localVocabMap;
  }

  function isMicSupported() {
    return Boolean(SpeechRec);
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s'-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function editDistance(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  function similarityPct(actual, expected) {
    const a = normalizeText(actual);
    const b = normalizeText(expected);
    if (!a && !b) return 100;
    if (!a || !b) return 0;
    const dist = editDistance(a, b);
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0, Math.round((1 - dist / maxLen) * 100));
  }

  // Parse an IPA string into structured phoneme tokens (applying post-tokenization normalization without breaking diphthongs)
  function tokenizeIPA(ipaStr) {
    const s = String(ipaStr || '')
      .split(';')[0]
      .replace(/\(.*?\)/g, '')
      .replace(/[\/\[\]͜͡]/g, '')
      .trim();
    const tokens = [];
    let i = 0;
    let hadSeparator = false;
    while (i < s.length) {
      const ch = s[i];
      if (ch === ' ' || ch === '.' || ch === '-' || ch === ',') {
        hadSeparator = true;
        i++;
        continue;
      }
      if (ch === 'ˈ' || ch === 'ˌ') {
        tokens.push({ symbol: ch, isStress: true });
        hadSeparator = false;
        i++;
        continue;
      }
      let matched = null;
      for (const m of IPA_MULTI) {
        if (s.startsWith(m, i)) {
          matched = m;
          break;
        }
      }
      const rawSym = matched || ch;
      const normSym = normalizePhonemeSymbol(rawSym);
      if (normSym === 'ː') {
        i += rawSym.length;
        continue;
      }
      // Coalesce r-colored long vowel + r when adjacent within same syllable (e.g. gruut 'ɑɹ' -> 'ɑːr')
      const prev = tokens[tokens.length - 1];
      if (!hadSeparator && prev && !prev.isStress && normSym === 'r' &&
        (prev.symbol === 'ɑː' || prev.symbol === 'ɔː' || prev.symbol === 'ɜː')) {
        prev.symbol = prev.symbol + 'r';
      } else {
        tokens.push({ symbol: normSym, isStress: false });
      }
      hadSeparator = false;
      i += rawSym.length;
    }
    return tokens;
  }

  function lookupKnownSingleWordIPA(lowerWord) {
    if (!lowerWord) return '';
    if (COMMON_IPA[lowerWord]) return COMMON_IPA[lowerWord];
    const catalog = Array.isArray(window.TOEIC_VOCAB) ? window.TOEIC_VOCAB : [];
    for (let i = 0; i < catalog.length; i++) {
      const it = catalog[i];
      if (!it || !it.word) continue;
      if (String(it.word).trim().toLowerCase() === lowerWord) {
        const first = String(it.ipaUS || it.ipa || '').split(';')[0].replace(/\s*\([^)]*\)\s*/g, ' ').trim();
        if (first) return first;
      }
    }
    return '';
  }

  function appendInflectionPhoneme(baseIpa, suffixType) {
    const clean = String(baseIpa || '').replace(/[\/\[\]]/g, '').trim();
    if (!clean) return '';
    const toks = tokenizeIPA(baseIpa).filter(t => !t.isStress);
    const last = toks[toks.length - 1]?.symbol || '';
    if (suffixType === 'ed') {
      if (last === 't' || last === 'd') return `/${clean}ɪd/`;
      if (['p', 'k', 'f', 's', 'ʃ', 'tʃ', 'θ'].includes(last)) return `/${clean}t/`;
      return `/${clean}d/`;
    }
    if (suffixType === 's') {
      if (['s', 'z', 'ʃ', 'ʒ', 'tʃ', 'dʒ'].includes(last)) return `/${clean}ɪz/`;
      if (['p', 't', 'k', 'f', 'θ'].includes(last)) return `/${clean}s/`;
      return `/${clean}z/`;
    }
    if (suffixType === 'ing') return `/${clean}ɪŋ/`;
    if (suffixType === 'ly') return `/${clean}li/`;
    return `/${clean}/`;
  }

  function lookupInflectedKnownIPA(w) {
    if (!w || w.length < 4) return '';
    if (w.endsWith('ed') && w.length >= 5) {
      const stems = [w.slice(0, -2), w.slice(0, -1)];
      if (w.endsWith('ied')) stems.push(`${w.slice(0, -3)}y`);
      if (w.length >= 6 && w[w.length - 3] === w[w.length - 4]) stems.push(w.slice(0, -3));
      for (const st of stems) {
        const base = lookupKnownSingleWordIPA(st);
        if (base) return appendInflectionPhoneme(base, 'ed');
      }
    }
    if (w.endsWith('ing') && w.length >= 6) {
      const stems = [w.slice(0, -3), `${w.slice(0, -3)}e`];
      if (w.length >= 7 && w[w.length - 4] === w[w.length - 5]) stems.push(w.slice(0, -4));
      for (const st of stems) {
        const base = lookupKnownSingleWordIPA(st);
        if (base) return appendInflectionPhoneme(base, 'ing');
      }
    }
    if (w.endsWith('es') && w.length >= 4) {
      const stems = [w.slice(0, -1), w.slice(0, -2)];
      if (w.endsWith('ies')) stems.push(`${w.slice(0, -3)}y`);
      for (const st of stems) {
        const base = lookupKnownSingleWordIPA(st);
        if (base) return appendInflectionPhoneme(base, 's');
      }
    }
    if (w.endsWith('s') && !w.endsWith('ss') && w.length >= 4) {
      const base = lookupKnownSingleWordIPA(w.slice(0, -1));
      if (base) return appendInflectionPhoneme(base, 's');
    }
    if (w.endsWith('ly') && w.length >= 5) {
      const stems = [w.slice(0, -2)];
      if (w.endsWith('ily')) stems.push(`${w.slice(0, -3)}y`);
      for (const st of stems) {
        const base = lookupKnownSingleWordIPA(st);
        if (base) return appendInflectionPhoneme(base, 'ly');
      }
    }
    return '';
  }

  // Upgraded English grapheme-to-IPA scanner for offline custom words
  function estimateIPA(rawWord) {
    const w = normalizeText(rawWord).replace(/[^a-z]/g, '');
    if (!w) return '';
    const exactKnown = lookupKnownSingleWordIPA(w);
    if (exactKnown) return exactKnown;
    const inflectedKnown = lookupInflectedKnownIPA(w);
    if (inflectedKnown) return inflectedKnown;

    const out = [];
    let i = 0;

    const startsWithAt = (pat, idx) => w.startsWith(pat, idx);
    const isVowelChar = ch => ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u';
    const isConsonantChar = ch => Boolean(ch) && /[a-z]/.test(ch) && !isVowelChar(ch);

    while (i < w.length) {
      const rem = w.length - i;

      // Silent onset clusters
      if (i === 0 && startsWithAt('kn', 0)) { out.push('n'); i += 2; continue; }
      if (i === 0 && startsWithAt('wr', 0)) { out.push('r'); i += 2; continue; }
      if (i === 0 && startsWithAt('gn', 0)) { out.push('n'); i += 2; continue; }
      if (i === 0 && startsWithAt('ps', 0)) { out.push('s'); i += 2; continue; }

      // Silent ending clusters
      if (rem === 2 && startsWithAt('mb', i)) { out.push('m'); i += 2; continue; }
      if (rem === 2 && startsWithAt('bt', i)) { out.push('t'); i += 2; continue; }
      if (rem === 2 && startsWithAt('mn', i)) { out.push('m'); i += 2; continue; }

      // Common suffixes at word end
      if (rem === 4 && startsWithAt('tion', i)) { out.push('ʃən'); i += 4; continue; }
      if (rem === 4 && startsWithAt('sion', i)) { out.push('ʒən'); i += 4; continue; }
      if (rem === 4 && startsWithAt('ture', i)) { out.push('tʃər'); i += 4; continue; }
      if (rem === 4 && startsWithAt('sure', i)) { out.push('ʒər'); i += 4; continue; }
      if (rem === 4 && startsWithAt('ious', i)) { out.push('iːəs'); i += 4; continue; }
      if (rem === 4 && startsWithAt('eous', i)) { out.push('iːəs'); i += 4; continue; }
      if (rem === 4 && startsWithAt('ment', i)) { out.push('mənt'); i += 4; continue; }
      if (rem === 4 && startsWithAt('ness', i)) { out.push('nəs'); i += 4; continue; }
      if (rem === 4 && startsWithAt('less', i)) { out.push('ləs'); i += 4; continue; }
      if (rem === 4 && startsWithAt('able', i)) { out.push('əbəl'); i += 4; continue; }
      if (rem === 4 && startsWithAt('ible', i)) { out.push('əbəl'); i += 4; continue; }
      if (rem === 3 && startsWithAt('ing', i)) { out.push('ɪŋ'); i += 3; continue; }
      if (rem === 3 && startsWithAt('ous', i)) { out.push('əs'); i += 3; continue; }
      if (rem === 3 && startsWithAt('ful', i)) { out.push('fəl'); i += 3; continue; }
      if (rem === 3 && startsWithAt('age', i)) { out.push('ɪdʒ'); i += 3; continue; }
      if (rem === 3 && startsWithAt('ive', i) && i >= 2) { out.push('ɪv'); i += 3; continue; }
      if (rem === 3 && startsWithAt('ent', i) && i >= 3) { out.push('ənt'); i += 3; continue; }
      if (rem === 3 && startsWithAt('ant', i) && i >= 3) { out.push('ənt'); i += 3; continue; }
      if (rem === 2 && startsWithAt('er', i) && i >= 3) { out.push('ər'); i += 2; continue; }
      if (rem === 2 && startsWithAt('or', i) && i >= 3) { out.push('ər'); i += 2; continue; }

      // -igh and -ough / -augh patterns
      if (startsWithAt('ought', i)) { out.push('ɔːt'); i += 5; continue; }
      if (startsWithAt('aught', i)) { out.push('ɔːt'); i += 5; continue; }
      if (startsWithAt('ough', i)) { out.push(rem === 4 ? 'oʊ' : 'ɔː'); i += 4; continue; }
      if (startsWithAt('augh', i)) { out.push('ɔː'); i += 4; continue; }
      if (startsWithAt('igh', i)) { out.push('aɪ'); i += 3; continue; }

      // Consonant trigraphs & digraphs
      if (startsWithAt('tch', i)) { out.push('tʃ'); i += 3; continue; }
      if (startsWithAt('dge', i)) { out.push('dʒ'); i += 3; continue; }
      if (startsWithAt('ph', i)) { out.push('f'); i += 2; continue; }
      if (startsWithAt('sh', i)) { out.push('ʃ'); i += 2; continue; }
      if (startsWithAt('ch', i)) { out.push('tʃ'); i += 2; continue; }
      if (startsWithAt('th', i)) { out.push('θ'); i += 2; continue; }
      if (startsWithAt('qu', i)) { out.push('kw'); i += 2; continue; }
      if (startsWithAt('ck', i)) { out.push('k'); i += 2; continue; }
      if (startsWithAt('ng', i)) { out.push('ŋ'); i += 2; continue; }
      if (startsWithAt('wh', i)) { out.push('w'); i += 2; continue; }

      // Vowel + r
      if (startsWithAt('er', i) || startsWithAt('ir', i) || startsWithAt('ur', i)) {
        out.push('ɜːr'); i += 2; continue;
      }
      if (startsWithAt('ar', i)) { out.push('ɑːr'); i += 2; continue; }
      if (startsWithAt('or', i)) { out.push('ɔːr'); i += 2; continue; }

      // Vowel digraphs
      if (startsWithAt('cei', i)) { out.push('siː'); i += 3; continue; }
      if (startsWithAt('ee', i) || startsWithAt('ea', i)) {
        out.push('iː'); i += 2; continue;
      }
      if (startsWithAt('ie', i)) {
        out.push(rem === 2 ? 'aɪ' : 'iː'); i += 2; continue;
      }
      if (startsWithAt('ew', i)) { out.push('juː'); i += 2; continue; }
      if (startsWithAt('oo', i)) { out.push('uː'); i += 2; continue; }
      if (startsWithAt('ai', i) || startsWithAt('ay', i)) { out.push('eɪ'); i += 2; continue; }
      if (startsWithAt('oa', i)) { out.push('oʊ'); i += 2; continue; }
      if (startsWithAt('ou', i) || startsWithAt('ow', i)) { out.push('aʊ'); i += 2; continue; }
      if (startsWithAt('oi', i) || startsWithAt('oy', i)) { out.push('ɔɪ'); i += 2; continue; }
      if (startsWithAt('au', i) || startsWithAt('aw', i)) { out.push('ɔː'); i += 2; continue; }

      // Magic silent -e lengthening: V + single C + 'e' at word end
      const ch = w[i];
      if (isVowelChar(ch) && rem === 3 && isConsonantChar(w[i + 1]) && w[i + 2] === 'e') {
        const longMap = { a: 'eɪ', e: 'iː', i: 'aɪ', o: 'oʊ', u: 'juː' };
        const mid = w[i + 1];
        const midPh = mid === 'c' ? 's' : mid === 'g' ? 'dʒ' : mid === 'x' ? 'ks' : mid;
        out.push(longMap[ch] + midPh);
        i += 3;
        continue;
      }

      // Word-final silent -e (when preceded by non-empty stem)
      if (ch === 'e' && rem === 1 && out.length > 0) {
        i += 1;
        continue;
      }

      // Soft c/g and single character fallbacks
      if (ch === 'c') {
        const nxt = w[i + 1] || '';
        out.push((nxt === 'e' || nxt === 'i' || nxt === 'y') ? 's' : 'k');
        i += 1;
        continue;
      }
      if (ch === 'g') {
        const nxt = w[i + 1] || '';
        out.push((nxt === 'e' && rem === 2) ? 'dʒ' : 'ɡ');
        i += 1;
        continue;
      }
      if (ch === 'x') { out.push('ks'); i += 1; continue; }
      if (ch === 'y') {
        out.push(rem === 1 && out.length > 0 ? 'iː' : i === 0 ? 'j' : 'ɪ');
        i += 1;
        continue;
      }
      // Collapse doubled consonants (e.g. 'll', 'tt', 'ss')
      if (isConsonantChar(ch) && w[i + 1] === ch) {
        out.push(ch);
        i += 2;
        continue;
      }

      const shortVowels = { a: 'æ', e: 'e', i: 'ɪ', o: 'ɑː', u: 'ʌ' };
      out.push(shortVowels[ch] || ch);
      i += 1;
    }

    return out.length ? `/${out.join('')}/` : '';
  }

  function appendPossessivePhoneme(baseIpa, baseTokens) {
    const clean = String(baseIpa || '').replace(/[\/\[\]]/g, '').trim();
    const nonStress = (baseTokens || []).filter(t => !t.isStress);
    const last = nonStress[nonStress.length - 1]?.symbol || '';
    const suffix = SIBILANTS.has(last) ? 'ɪz' : VOICELESS.has(last) ? 's' : 'z';
    return clean ? `/${clean}${suffix}/` : '';
  }

  async function resolveSingleWordToken(tok, vocabMap, accent, allowApiLookup) {
    const clean = tok.toLowerCase().replace(/^[^a-zA-ZÀ-ÿ']+|[^a-zA-ZÀ-ÿ']+$/g, '');
    const ascii = normalizeText(clean);
    if (!clean && !ascii) {
      return { word: tok, clean: '', ipa: '', source: 'Ngữ cảnh (không chấm)', phonemes: [], nonGraded: true };
    }

    if (vocabMap[clean]) {
      return { word: tok, clean: ascii, ipa: vocabMap[clean], source: 'PDF TOEIC', phonemes: tokenizeIPA(vocabMap[clean]) };
    }
    if (COMMON_IPA[ascii]) {
      return { word: tok, clean: ascii, ipa: COMMON_IPA[ascii], source: 'Từ điển chuẩn', phonemes: tokenizeIPA(COMMON_IPA[ascii]) };
    }

    // Possessive handling (e.g. Pharmacist's -> Pharmacist + /s/)
    const possMatch = clean.match(/^(.+?)(?:'s|’s)$/);
    if (possMatch) {
      const base = possMatch[1];
      const baseAscii = normalizeText(base);
      let baseIpa = vocabMap[base] || COMMON_IPA[baseAscii] || '';
      let baseSource = vocabMap[base] ? 'PDF TOEIC' : COMMON_IPA[baseAscii] ? 'Từ điển chuẩn' : '';
      if (!baseIpa && allowApiLookup && window.ToeicTTS?.lookupDictionary) {
        const entry = await window.ToeicTTS.lookupDictionary(base);
        const apiIpa = entry ? (accent === 'en-GB' ? entry.ukIpa : entry.usIpa) : '';
        if (apiIpa) { baseIpa = apiIpa; baseSource = 'Từ điển chính thống'; }
      }
      if (!baseIpa) {
        baseIpa = estimateIPA(base);
        baseSource = 'Ước lượng quy tắc';
      }
      const possIpa = appendPossessivePhoneme(baseIpa, tokenizeIPA(baseIpa));
      return { word: tok, clean: ascii, ipa: possIpa, source: baseSource, phonemes: tokenizeIPA(possIpa) };
    }

    if (allowApiLookup && window.ToeicTTS?.lookupDictionary) {
      const entry = await window.ToeicTTS.lookupDictionary(clean);
      const apiIpa = entry ? (accent === 'en-GB' ? entry.ukIpa : entry.usIpa) : '';
      if (apiIpa) {
        return { word: tok, clean: ascii, ipa: apiIpa, source: 'Từ điển chính thống', phonemes: tokenizeIPA(apiIpa) };
      }
    }
    const est = estimateIPA(clean);
    return { word: tok, clean: ascii, ipa: est, source: 'Ước lượng quy tắc', phonemes: tokenizeIPA(est) };
  }

  function makeParenToken(rawTok) {
    const inner = String(rawTok || '').replace(/^\(|\)$/g, '').trim();
    const optionalClean = normalizeText(inner);
    return {
      word: rawTok,
      clean: '',
      optionalWord: inner,
      optionalClean,
      ipa: '',
      source: 'Ngữ cảnh (không chấm)',
      phonemes: [],
      nonGraded: true
    };
  }

  // Resolve authoritative IPA word-by-word for ANY word, phrase, or sentence
  async function resolvePhraseIPA(text, knownIpaOverride = '', opts = {}) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return [];
    const rawTokens = cleanText.split(/\s+/).filter(Boolean);
    const vocabMap = getLocalVocabMap();
    const accent = window.ToeicStore?.getState().settings.ttsAccent || 'en-US';
    const allowApiLookup = opts.allowApiLookup !== false;

    const fullKey = cleanText.toLowerCase();
    const overrideRaw = String(knownIpaOverride || vocabMap[fullKey] || '').trim();
    const overrideSource = 'PDF TOEIC (đã hiệu đính)';

    if (overrideRaw) {
      const cleanFullIpa = overrideRaw.split(';')[0].replace(/\(.*?\)/g, '').trim();
      const wrappedFullIpa = cleanFullIpa.startsWith('/') ? cleanFullIpa : `/${cleanFullIpa}/`;
      const ipaParts = cleanFullIpa.replace(/[\/\[\]]/g, '').trim().split(/\s+/).filter(Boolean);

      const spaceUnits = rawTokens.map(tok => ({
        raw: tok,
        isParen: /^\([^)]*\)$/.test(tok)
      }));
      const gradableSpaceUnits = spaceUnits.filter(u => !u.isParen);

      const hyphenUnits = [];
      spaceUnits.forEach(u => {
        if (!u.isParen && u.raw.includes('-') && /[a-zA-Z]-[a-zA-Z]/.test(u.raw)) {
          u.raw.split('-').filter(Boolean).forEach(part => {
            hyphenUnits.push({ raw: part, isParen: false });
          });
        } else {
          hyphenUnits.push(u);
        }
      });
      const gradableHyphenUnits = hyphenUnits.filter(u => !u.isParen);

      // 1. Single gradable token (e.g., "ATM" -> "/ˌeɪ tiː ˈem/", or "Time-consuming" -> "/ˈtaɪm.kənˌsuː.mɪŋ/")
      if (gradableSpaceUnits.length === 1 && (!gradableSpaceUnits[0].raw.includes('-') || ipaParts.length === 1)) {
        return spaceUnits.map(u => {
          if (u.isParen) return makeParenToken(u.raw);
          return {
            word: u.raw,
            clean: normalizeText(u.raw),
            ipa: wrappedFullIpa,
            source: overrideSource,
            phonemes: tokenizeIPA(wrappedFullIpa)
          };
        });
      }

      // 2. Exact match between space-separated gradable tokens and IPA parts (including "Bring (someone) in", "Pharmacist's advice")
      if (gradableSpaceUnits.length > 0 && ipaParts.length === gradableSpaceUnits.length) {
        let gIdx = 0;
        return spaceUnits.map(u => {
          if (u.isParen) return makeParenToken(u.raw);
          const partIpa = `/${ipaParts[gIdx++]}/`;
          return {
            word: u.raw,
            clean: normalizeText(u.raw),
            ipa: partIpa,
            source: overrideSource,
            phonemes: tokenizeIPA(partIpa)
          };
        });
      }

      // 3. Exact match after splitting hyphenated compounds on '-' (e.g., "Work-life balance", "Over-the-counter medicine")
      if (gradableHyphenUnits.length > 0 && ipaParts.length === gradableHyphenUnits.length) {
        let gIdx = 0;
        return hyphenUnits.map(u => {
          if (u.isParen) return makeParenToken(u.raw);
          const partIpa = `/${ipaParts[gIdx++]}/`;
          return {
            word: u.raw,
            clean: normalizeText(u.raw),
            ipa: partIpa,
            source: overrideSource,
            phonemes: tokenizeIPA(partIpa)
          };
        });
      }
    }

    // Per-token fallback resolution (splitting hyphenated tokens if not a known full-key entry)
    const expandedTokens = [];
    rawTokens.forEach(tok => {
      if (/^\([^)]*\)$/.test(tok)) {
        expandedTokens.push({ raw: tok, isParen: true });
      } else if (tok.includes('-') && /[a-zA-Z]-[a-zA-Z]/.test(tok) && !vocabMap[tok.toLowerCase()]) {
        tok.split('-').filter(Boolean).forEach(part => expandedTokens.push({ raw: part, isParen: false }));
      } else {
        expandedTokens.push({ raw: tok, isParen: false });
      }
    });

    const resolved = await Promise.all(expandedTokens.map(async u => {
      if (u.isParen) return makeParenToken(u.raw);
      return resolveSingleWordToken(u.raw, vocabMap, accent, allowApiLookup);
    }));

    return resolved;
  }

  function isConfusable(p1, p2) {
    const a1 = normalizePhonemeSymbol(p1);
    const b1 = normalizePhonemeSymbol(p2);
    return CONFUSABLE_PAIRS.some(([a, b]) => (a === a1 && b === b1) || (a === b1 && b === a1));
  }

  // Full DP Phoneme alignment returning backward-compatible Array with .insertions and .stats attached
  function alignPhonemes(expTokens, spkTokens) {
    const exp = (expTokens || []).filter(t => !t.isStress).map(t => normalizePhonemeSymbol(t.symbol));
    const spk = (spkTokens || []).filter(t => !t.isStress).map(t => normalizePhonemeSymbol(t.symbol));
    const m = exp.length;
    const n = spk.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    const bt = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0)); // 1:diag, 2:up(del), 3:left(ins)

    for (let i = 1; i <= m; i++) { dp[i][0] = i * 2; bt[i][0] = 2; }
    for (let j = 1; j <= n; j++) { dp[0][j] = j * 2; bt[0][j] = 3; }

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const subCost = exp[i - 1] === spk[j - 1] ? 0 : isConfusable(exp[i - 1], spk[j - 1]) ? 1 : 2;
        const diag = dp[i - 1][j - 1] + subCost;
        const up = dp[i - 1][j] + 2;
        const left = dp[i][j - 1] + 2;
        if (diag <= up && diag <= left) { dp[i][j] = diag; bt[i][j] = 1; }
        else if (up <= left) { dp[i][j] = up; bt[i][j] = 2; }
        else { dp[i][j] = left; bt[i][j] = 3; }
      }
    }

    const statuses = new Array(m).fill('miss');
    const actualAt = new Array(m).fill('');
    const insertionsRev = [];
    let okCount = 0;
    let warnCount = 0;
    let missCount = 0;
    let deletions = 0;
    let substitutions = 0;

    let i = m, j = n;
    while (i > 0 || j > 0) {
      const move = bt[i][j];
      if (move === 1 && i > 0 && j > 0) {
        if (exp[i - 1] === spk[j - 1]) {
          statuses[i - 1] = 'ok';
          okCount++;
        } else if (isConfusable(exp[i - 1], spk[j - 1])) {
          statuses[i - 1] = 'warn';
          actualAt[i - 1] = spk[j - 1];
          warnCount++;
          substitutions++;
        } else {
          statuses[i - 1] = 'miss';
          actualAt[i - 1] = spk[j - 1];
          missCount++;
          substitutions++;
        }
        i--; j--;
      } else if (move === 2 && i > 0) {
        statuses[i - 1] = 'miss';
        actualAt[i - 1] = '∅ (bị nuốt)';
        missCount++;
        deletions++;
        i--;
      } else if (j > 0) {
        insertionsRev.push({ symbol: spk[j - 1], afterIndex: i - 1 });
        j--;
      } else {
        break;
      }
    }

    const insertions = insertionsRev.reverse();
    let idx = 0;
    const alignedArr = (expTokens || []).map(tk => {
      if (tk.isStress) {
        return { symbol: tk.symbol, expected: tk.symbol, isStress: true, stress: true, status: 'stress', actual: '' };
      }
      const normSym = normalizePhonemeSymbol(tk.symbol);
      const st = statuses[idx] || 'miss';
      const act = actualAt[idx] || '';
      idx++;
      return { symbol: normSym, expected: normSym, isStress: false, stress: false, status: st, actual: act };
    });

    alignedArr.insertions = insertions;
    alignedArr.stats = {
      totalExp: m,
      ok: okCount,
      warn: warnCount,
      miss: missCount,
      deletions,
      substitutions,
      insertions: insertions.length
    };
    return alignedArr;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function detectInputType(raw, inputType = 'auto') {
    if (inputType === 'ipa' || inputType === 'text') return inputType;
    const s = String(raw || '').trim();
    if (!s) return 'text';
    if ((s.startsWith('/') && s.endsWith('/')) || (s.startsWith('[') && s.endsWith(']'))) return 'ipa';
    if (IPA_INDICATOR_RE.test(s)) return 'ipa';
    return 'text';
  }

  function countWordSyllables(phonemes) {
    const nonStress = (phonemes || []).filter(p => !p.isStress);
    let vowels = 0;
    nonStress.forEach(p => { if (VOWEL_SYMBOLS.has(normalizePhonemeSymbol(p.symbol))) vowels++; });
    return Math.max(1, vowels);
  }

  function findPrimaryStressTargets(phonemes) {
    const targets = [];
    for (let i = 0; i < phonemes.length; i++) {
      if (phonemes[i].isStress && phonemes[i].symbol === 'ˈ') {
        let picked = null;
        for (let k = i + 1; k < phonemes.length && k <= i + 4; k++) {
          if (phonemes[k].isStress) break;
          if (VOWEL_SYMBOLS.has(phonemes[k].symbol)) { picked = phonemes[k]; break; }
          if (!picked) picked = phonemes[k];
        }
        if (picked) targets.push(picked);
      }
    }
    return targets;
  }

  function computeAlignEditCost(aligned) {
    if (!aligned || !aligned.stats) return 0;
    return aligned.stats.warn * 1 + aligned.stats.miss * 2 + aligned.stats.insertions * 2;
  }

  function collectCandidateIpaVariants(targetText, opts = {}) {
    if (Array.isArray(opts.ipaVariants) && opts.ipaVariants.length > 1) {
      return opts.ipaVariants.filter(Boolean);
    }
    const rawOverride = String(opts.knownIpa || opts.ipa || '').trim();
    if (rawOverride.includes(';')) {
      const parts = rawOverride.split(';').map(s => s.replace(/\([^)]*\)/g, '').trim()).filter(Boolean);
      if (parts.length > 1) return parts;
    }
    if (!rawOverride) {
      const key = String(targetText || '').toLowerCase().trim();
      const entries = (window.TOEIC_VOCAB || []).filter(v => v.word.toLowerCase().trim() === key);
      if (entries.length) {
        const collected = new Set();
        const posFilter = opts.pos ? String(opts.pos).toLowerCase().trim() : '';
        entries.forEach(entry => {
          if (posFilter && entry.ipaByPos && entry.ipaByPos[posFilter]) {
            collected.add(entry.ipaByPos[posFilter]);
            return;
          }
          if (!String(entry.pos || '').includes(',')) {
            if (Array.isArray(entry.ipaVariants) && entry.ipaVariants.length) {
              entry.ipaVariants.forEach(v => { if (v) collected.add(v); });
            } else if (entry.ipa) {
              String(entry.ipa).split(';').map(s => s.replace(/\([^)]*\)/g, '').trim()).filter(Boolean).forEach(v => collected.add(v));
            }
          } else if (!opts.resolvedTargetWords) {
            if (Array.isArray(entry.ipaVariants) && entry.ipaVariants.length) {
              entry.ipaVariants.forEach(v => { if (v) collected.add(v); });
            }
          }
        });
        if (collected.size > 1 || (posFilter && collected.size === 1)) {
          return Array.from(collected);
        }
      }
    }
    return [];
  }

  // Strict Phoneme-Level Scorer (40 / 25 / 20 / 15 = 100) supporting both text, continuous ONNX IPA streams, optional parenthetical words, and multi-variant IPAs
  async function gradePronunciationFromPhonemes(targetText, spokenIpaOrText, opts = {}) {
    if (!opts._skipVariants) {
      const variants = collectCandidateIpaVariants(targetText, opts);
      if (variants.length > 1) {
        let bestReport = null;
        for (const variantIpa of variants) {
          const candidateOpts = Object.assign({}, opts, {
            knownIpa: variantIpa,
            resolvedTargetWords: null,
            _skipVariants: true
          });
          const rep = await gradePronunciationFromPhonemes(targetText, spokenIpaOrText, candidateOpts);
          if (!bestReport ||
            rep.overallScore > bestReport.overallScore ||
            (rep.overallScore === bestReport.overallScore && rep.breakdown.phonemeScore > bestReport.breakdown.phonemeScore)) {
            bestReport = rep;
          }
        }
        if (bestReport) return bestReport;
      }
    }

    const allTargetWords = opts.resolvedTargetWords || await resolvePhraseIPA(targetText, opts.knownIpa || '', {
      allowApiLookup: opts.allowApiLookup !== false
    });

    const spokenRaw = String(spokenIpaOrText || '').trim();
    const spokenMode = detectInputType(spokenRaw, opts.inputType || 'auto');
    const spokenConfidence = typeof opts.confidence === 'number' && opts.confidence > 0 ? opts.confidence : 0.88;

    let spkTokens = [];
    let spokenResolvedWords = [];
    if (spokenRaw) {
      if (spokenMode === 'ipa') {
        spkTokens = tokenizeIPA(spokenRaw);
      } else {
        spokenResolvedWords = await resolvePhraseIPA(spokenRaw, '', { allowApiLookup: opts.allowApiLookup !== false });
      }
    }

    // Handle optional parenthetical tokens (e.g. "(someone)" in "Bring (someone) in"):
    // If spoken, consume without insertion/extraWord penalty; if omitted, exclude from scoring targets without omission penalty.
    const optionalCleanSet = new Set(allTargetWords.filter(tw => tw.nonGraded && tw.optionalClean).map(tw => tw.optionalClean));
    if (spokenMode === 'text' && optionalCleanSet.size > 0 && spokenResolvedWords.length > 0) {
      spokenResolvedWords = spokenResolvedWords.filter(sw => !optionalCleanSet.has(sw.clean));
    }

    if (spokenMode === 'text') {
      spokenResolvedWords.forEach(sw => {
        if (!sw.nonGraded && Array.isArray(sw.phonemes)) {
          sw.phonemes.forEach(ph => { if (!ph.isStress) spkTokens.push(ph); });
        }
      });
    }

    // Build flat expected phoneme stream & word spans for gradable words
    let gradableWords = allTargetWords.filter(tw => !tw.nonGraded && Array.isArray(tw.phonemes) && tw.phonemes.some(p => !p.isStress));

    // In 'ipa' mode, check if including an optional parenthetical word's phonemes reduces DP alignment edit cost
    if (spokenMode === 'ipa' && optionalCleanSet.size > 0 && spkTokens.length > 0) {
      const baseExp = [];
      gradableWords.forEach(tw => {
        (tw.phonemes || []).forEach(ph => { if (!ph.isStress) baseExp.push({ symbol: normalizePhonemeSymbol(ph.symbol), isStress: false }); });
      });
      const baseAlign = alignPhonemes(baseExp, spkTokens);
      const baseCost = computeAlignEditCost(baseAlign);

      const expandedList = [];
      for (const tw of allTargetWords) {
        if (tw.nonGraded && tw.optionalWord) {
          const optRes = await resolvePhraseIPA(tw.optionalWord, '', { allowApiLookup: opts.allowApiLookup !== false });
          optRes.forEach(ow => {
            if (!ow.nonGraded && ow.phonemes?.length) expandedList.push(Object.assign({}, ow, { _isOptionalSpoken: true }));
          });
        } else if (!tw.nonGraded) {
          expandedList.push(tw);
        }
      }
      const optExp = [];
      expandedList.forEach(tw => {
        (tw.phonemes || []).forEach(ph => { if (!ph.isStress) optExp.push({ symbol: normalizePhonemeSymbol(ph.symbol), isStress: false }); });
      });
      const optAlign = alignPhonemes(optExp, spkTokens);
      if (computeAlignEditCost(optAlign) < baseCost) {
        gradableWords = expandedList;
      }
    }

    const flatExpTokens = [];
    const wordSpans = [];
    let nonStressCursor = 0;
    gradableWords.forEach(tw => {
      const start = nonStressCursor;
      (tw.phonemes || []).forEach(ph => {
        if (!ph.isStress) {
          flatExpTokens.push({ symbol: normalizePhonemeSymbol(ph.symbol), isStress: false });
          nonStressCursor++;
        }
      });
      wordSpans.push({ tw, start, end: nonStressCursor });
    });

    const fullAlign = alignPhonemes(flatExpTokens, spkTokens);
    const flatAlignedNonStress = fullAlign.filter(p => !p.isStress);
    const totalExp = fullAlign.stats.totalExp;
    const totalInsertions = fullAlign.stats.insertions;

    // Slice aligned results back to each target word
    const engineName = opts.engine || 'local-ipa';
    const acousticStats = opts.acousticStats || null;
    const issueMap = new Map();
    const missingWords = [];
    const droppedEndings = [];
    const wordReports = [];

    let endingTotal = 0;
    let endingOk = 0;
    let matchedWordCount = 0;
    let stressWeighted = 0;
    let stressTotal = 0;
    let totalSyllables = 0;

    wordSpans.forEach((span, wIdx) => {
      const tw = span.tw;
      const slice = flatAlignedNonStress.slice(span.start, span.end);

      // Reconstruct word's phoneme array with stress marks preserved
      let sPtr = 0;
      const wordPhonemes = (tw.phonemes || []).map(orig => {
        if (orig.isStress) {
          return { symbol: orig.symbol, expected: orig.symbol, isStress: true, stress: true, status: 'stress', actual: '' };
        }
        const alignedItem = slice[sPtr++];
        return alignedItem || { symbol: normalizePhonemeSymbol(orig.symbol), expected: normalizePhonemeSymbol(orig.symbol), isStress: false, stress: false, status: 'miss', actual: '∅ (bị nuốt)' };
      });

      const nonStress = wordPhonemes.filter(p => !p.isStress);
      totalSyllables += countWordSyllables(nonStress);

      // Acoustic trailing-energy guard for local-ipa when SpeechRecognition guessed a word whose ending was clipped
      const lastPh = nonStress[nonStress.length - 1];
      if (engineName === 'local-ipa' && lastPh && ENDING_CONSONANTS.has(lastPh.symbol) && lastPh.status === 'ok' &&
        acousticStats && typeof acousticStats.trailingEnergyRatio === 'number' && acousticStats.trailingEnergyRatio < 0.12) {
        lastPh.status = 'warn';
        lastPh.actual = 'âm cuối yếu/ngắt sớm';
      }

      const wordOk = nonStress.filter(p => p.status === 'ok').length;
      const wordWarn = nonStress.filter(p => p.status === 'warn').length;
      const wordPresenceRatio = nonStress.length ? (wordOk + wordWarn * 0.5) / nonStress.length : 0;
      const isWordMatched = nonStress.length === 1 ? (wordOk + wordWarn >= 1) : ((wordOk + wordWarn >= 1) && wordPresenceRatio >= 0.35);

      if (isWordMatched) matchedWordCount++;
      else missingWords.push(tw.word);

      // Attribute insertions belonging to this word's span
      const wordInsertions = fullAlign.insertions.filter(ins => {
        if (wIdx === 0 && ins.afterIndex < span.start) return true;
        if (wIdx === wordSpans.length - 1 && ins.afterIndex >= span.start) return true;
        return ins.afterIndex >= span.start && ins.afterIndex < span.end;
      });

      // Ending consonant integrity check
      let hasDroppedEnding = false;
      if (lastPh && ENDING_CONSONANTS.has(lastPh.symbol)) {
        endingTotal++;
        if (lastPh.status === 'ok') {
          endingOk += 1;
        } else if (lastPh.status === 'warn') {
          endingOk += 0.35;
        } else {
          hasDroppedEnding = true;
          droppedEndings.push(`${tw.word} (/${lastPh.symbol}/)`);
        }
      }

      // Primary stress vowel check
      if (tw.ipa.includes('ˈ')) {
        const stTargets = findPrimaryStressTargets(wordPhonemes);
        stTargets.forEach(stPh => {
          stressTotal++;
          if (stPh.status === 'ok') stressWeighted += 1;
          else if (stPh.status === 'warn') stressWeighted += 0.25;
        });
      }

      // Collect per-word issues
      const wordIssues = [];
      nonStress.forEach((ph, pIdx) => {
        if (ph.status !== 'ok') {
          const isEnding = pIdx === nonStress.length - 1 && ENDING_CONSONANTS.has(ph.symbol);
          const key = isEnding ? `END:${ph.symbol}` : ph.symbol;
          if (!issueMap.has(key)) issueMap.set(key, new Set());
          issueMap.get(key).add(tw.word);
          wordIssues.push({ symbol: ph.symbol, status: ph.status, actual: ph.actual, isEnding });
        }
      });

      const wordWeighted = wordOk + wordWarn * 0.25;
      let wordScore = nonStress.length
        ? clamp(Math.round((wordWeighted / nonStress.length) * 100 - wordInsertions.length * 10), 0, 100)
        : 0;
      if (hasDroppedEnding) {
        wordScore = Math.min(wordScore, 70);
      }

      let spokenWordLabel = '(bỏ sót)';
      if (isWordMatched) {
        if (spokenMode === 'text' && spokenResolvedWords[wIdx]) {
          spokenWordLabel = spokenResolvedWords[wIdx].word;
        } else if (spokenMode === 'text') {
          spokenWordLabel = tw.word;
        } else {
          spokenWordLabel = nonStress.map(p => (p.status === 'ok' ? p.symbol : p.actual || '')).filter(Boolean).join('');
        }
      }

      wordReports.push({
        word: tw.word,
        ipa: tw.ipa,
        ipaSource: tw.source,
        spokenWord: spokenWordLabel,
        score: wordScore,
        phonemes: wordPhonemes,
        insertions: wordInsertions,
        issues: wordIssues
      });
    });

    // Recompute totals after any acoustic trailing-energy adjustments
    const adjOk = wordReports.reduce((acc, w) => acc + w.phonemes.filter(p => !p.isStress && p.status === 'ok').length, 0);
    const adjWarn = wordReports.reduce((acc, w) => acc + w.phonemes.filter(p => !p.isStress && p.status === 'warn').length, 0);
    const weightedPhonemes = adjOk + adjWarn * 0.25;
    const phonemeRatio = totalExp > 0 ? weightedPhonemes / totalExp : 0;

    // 1. Phoneme Accuracy (max 40)
    const phonemeScore = totalExp > 0
      ? clamp(Math.round(phonemeRatio * 40 - 2.5 * totalInsertions), 0, 40)
      : 0;

    // 2. Final Consonant & Cluster Integrity (max 25)
    const endingScore = endingTotal > 0
      ? clamp(Math.round((endingOk / endingTotal) * 25), 0, 25)
      : (matchedWordCount > 0 ? clamp(Math.round(phonemeRatio * 25), 0, 25) : 0);

    // 3. Stress, Rhythm & Acoustic Duration (max 20)
    const stressVowelOkRatio = stressTotal > 0 ? stressWeighted / stressTotal : phonemeRatio;
    let acousticDurationRhythm = stressVowelOkRatio;
    if (acousticStats && typeof acousticStats.activeSpeechMs === 'number' && acousticStats.activeSpeechMs > 0 && totalSyllables > 0) {
      const durationRatio = acousticStats.activeSpeechMs / (totalSyllables * 180);
      if (durationRatio >= 0.65 && durationRatio <= 1.65) {
        acousticDurationRhythm = 1.0;
      } else if (durationRatio < 0.65) {
        acousticDurationRhythm = Math.max(0, durationRatio / 0.65);
      } else {
        acousticDurationRhythm = Math.max(0, 1 - (durationRatio - 1.65) / 1.65);
      }
      if (matchedWordCount === 0) acousticDurationRhythm = 0;
    }
    const stressScore = clamp(Math.round((0.65 * stressVowelOkRatio + 0.35 * acousticDurationRhythm) * 20), 0, 20);

    // 4. Word Completeness & Fluency (max 15 + completeness ceiling)
    const wordCompleteness = gradableWords.length ? matchedWordCount / gradableWords.length : 0;
    let extraWords = 0;
    if (spokenMode === 'text' && spokenResolvedWords.length > gradableWords.length) {
      extraWords = spokenResolvedWords.length - gradableWords.length;
    } else if (spokenMode === 'ipa') {
      const spkChunks = spokenRaw.replace(/[\/\[\]]/g, '').trim().split(/\s+/).filter(Boolean);
      const isSpacedPhonemeList = spkChunks.every(c => tokenizeIPA(c).filter(t => !t.isStress).length <= 1);
      if (!isSpacedPhonemeList && spkChunks.length > 1 && spkChunks.length > gradableWords.length && totalInsertions >= 2) {
        extraWords = Math.min(spkChunks.length - gradableWords.length, Math.floor(totalInsertions / 2));
      }
    }
    const fluencyScore = clamp(Math.round(wordCompleteness * 15 - extraWords * 3), 0, 15);

    const rawTotal = phonemeScore + endingScore + stressScore + fluencyScore;
    const overallScore = wordCompleteness < 1
      ? Math.min(rawTotal, Math.round(wordCompleteness * 85 + 10))
      : Math.min(100, rawTotal);

    // Build detailed Vietnamese coaching
    const coaching = [];
    if (missingWords.length) {
      coaching.push({
        tag: 'Thiếu từ',
        words: missingWords.slice(0, 4).join(', '),
        tip: `Bạn đã nói thiếu hoặc nuốt trọn ${missingWords.length} từ (${missingWords.join(', ')}). Hãy đọc đầy đủ từng từ trong cụm trước khi tăng tốc.`
      });
    }

    if (totalInsertions > 0) {
      const insList = fullAlign.insertions.map(x => `/${x.symbol}/`).slice(0, 5).join(', ');
      coaching.push({
        tag: `Thừa âm ${insList}`,
        words: targetText,
        tip: `Phát hiện ${totalInsertions} âm thừa (${insList}) không có trong phiên âm chuẩn. Tránh thêm âm gió hoặc âm đệm cuối từ.`
      });
    }

    issueMap.forEach((wordSet, key) => {
      const wordsStr = Array.from(wordSet).slice(0, 3).join(', ');
      if (key.startsWith('END:')) {
        const sym = key.slice(4);
        coaching.push({
          tag: `Âm cuối /${sym}/`,
          words: wordsStr,
          tip: `Bạn bị nuốt hoặc bật chưa rõ âm cuối /${sym}/ trong (${wordsStr}). ${IPA_COACH[sym] || 'Hãy bật nhẹ âm cuối trước khi kết thúc từ.'}`
        });
      } else {
        coaching.push({
          tag: `Âm vị /${key}/`,
          words: wordsStr,
          tip: `Cần chỉnh âm /${key}/ trong (${wordsStr}). ${IPA_COACH[key] || 'Hãy nghe lại giọng bản ngữ ở tốc độ 0.75x và bắt chước đúng khẩu hình.'}`
        });
      }
    });

    const multiSyllable = gradableWords.filter(tw => tw.ipa.includes('ˈ') && tw.ipa.length > 6);
    if (multiSyllable.length && overallScore < 95) {
      const sample = multiSyllable[0];
      coaching.push({
        tag: 'Trọng âm (ˈ)',
        words: sample.word,
        tip: `Chú ý dấu trọng âm chính (ˈ) trong ${sample.word} ${sample.ipa}: đọc âm tiết ngay sau dấu ˈ cao hơn, dài hơn và mạnh hơn; các âm tiết còn lại đọc lướt nhẹ thành /ə/ hoặc /ɪ/.`
      });
    }

    if (!coaching.length) {
      coaching.push({
        tag: 'Rất tốt!',
        words: targetText,
        tip: 'Bạn đã khớp chính xác từng âm vị IPA, âm cuối và trọng âm. Hãy luyện lặp lại thêm vài lần để giữ phản xạ tự nhiên.'
      });
    }

    const detectedPhonemes = spkTokens.filter(t => !t.isStress).map(t => t.symbol).join(' ');
    const summary = overallScore >= 90
      ? 'Phát âm rất rõ ràng và sát chuẩn IPA!'
      : overallScore >= 75
      ? 'Phát âm khá tốt — chỉnh thêm vài âm vị và âm cuối tô vàng/đỏ bên dưới để đạt chuẩn 90+.'
      : 'Cần sửa kỹ các âm vị IPA thiếu/sai/thừa tô đỏ bên dưới. Hãy bấm nghe chậm 0.75x và tập đọc từng âm tiết.';

    return {
      engine: engineName,
      engineBadge: opts.engineBadge || 'Bộ phân tích âm vị IPA cục bộ',
      overallScore,
      breakdown: { phonemeScore, endingScore, stressScore, fluencyScore },
      errorSummary: {
        substitutions: fullAlign.stats.substitutions,
        deletions: fullAlign.stats.deletions,
        insertions: fullAlign.stats.insertions,
        missingWords,
        droppedEndings
      },
      spokenText: opts.spokenText !== undefined ? opts.spokenText : (spokenMode === 'text' ? spokenRaw : ''),
      detectedPhonemes,
      confidencePct: Math.round(spokenConfidence * 100),
      alternatives: Array.isArray(opts.alternatives) ? opts.alternatives : [],
      audioUrl: opts.audioUrl || null,
      words: wordReports,
      coaching,
      summary
    };
  }

  // Persistent microphone stream & Web Audio acoustic meter
  let cachedMicStream = null;
  let activeRecognition = null;
  let activeStopHandler = null;
  let meterRaf = null;
  let meterAudioCtx = null;
  let meterSamples = [];
  let meterStartTime = 0;

  function isSecureForPersistentMic() {
    return window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
  }

  async function ensureMicStream() {
    if (!navigator.mediaDevices?.getUserMedia) return null;
    if (cachedMicStream && cachedMicStream.active) {
      const liveTracks = cachedMicStream.getAudioTracks().filter(t => t.readyState === 'live');
      if (liveTracks.length) return cachedMicStream;
    }
    cachedMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return cachedMicStream;
  }

  function releaseMic() {
    if (cachedMicStream) {
      cachedMicStream.getTracks().forEach(t => t.stop());
      cachedMicStream = null;
    }
  }

  function releaseMicIfSecure() {
    if (isSecureForPersistentMic()) {
      releaseMic();
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => {
      stopRecording();
      releaseMicIfSecure();
    });
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        stopRecording();
        releaseMicIfSecure();
      }
    });
  }

  function finalizeAcousticStats() {
    const durationMs = meterStartTime ? Math.max(0, Math.round(performance.now() - meterStartTime)) : 0;
    const samples = meterSamples;
    meterSamples = [];
    meterStartTime = 0;
    if (!samples.length) {
      return { durationMs, activeSpeechMs: 0, rmsEnergy: 0, trailingEnergyRatio: 1, peakCount: 0 };
    }
    const active = samples.filter(s => s.rms >= 0.015);
    const activeSpeechMs = active.length >= 2
      ? Math.min(durationMs || active.length * 20, Math.round(active[active.length - 1].t - active[0].t + 40))
      : Math.round(active.length * 20);
    const baseSet = active.length ? active : samples;
    const rmsEnergy = Number((baseSet.reduce((sum, s) => sum + s.rms, 0) / baseSet.length).toFixed(4));

    let trailingEnergyRatio = 1;
    if (active.length >= 5) {
      const midStart = Math.floor(active.length * 0.2);
      const tailStart = Math.floor(active.length * 0.8);
      const midSlice = active.slice(midStart, tailStart);
      const tailSlice = active.slice(tailStart);
      const midMean = midSlice.length ? midSlice.reduce((s, x) => s + x.rms, 0) / midSlice.length : rmsEnergy;
      const tailMean = tailSlice.length ? tailSlice.reduce((s, x) => s + x.rms, 0) / tailSlice.length : rmsEnergy;
      trailingEnergyRatio = Number((tailMean / Math.max(0.001, midMean)).toFixed(3));
    }

    let peakCount = 0;
    let lastPeakT = -1000;
    for (let k = 1; k < samples.length - 1; k++) {
      if (samples[k].rms >= 0.03 && samples[k].rms > samples[k - 1].rms && samples[k].rms >= samples[k + 1].rms) {
        if (samples[k].t - lastPeakT >= 80) {
          peakCount++;
          lastPeakT = samples[k].t;
        }
      }
    }

    return { durationMs, activeSpeechMs, rmsEnergy, trailingEnergyRatio, peakCount };
  }

  // Live (non-destructive) estimate of voiced milliseconds so far; -1 when no level meter is running
  function peekActiveSpeechMs() {
    if (!meterSamples.length) return -1;
    const active = meterSamples.filter(s => s.rms >= 0.015);
    if (active.length < 2) return active.length * 20;
    return Math.round(active[active.length - 1].t - active[0].t + 40);
  }

  const audioUrlsBySurface = new Map();
  function revokeAudioUrl(surfaceOrUrl) {
    if (!surfaceOrUrl) {
      audioUrlsBySurface.forEach(url => {
        try { URL.revokeObjectURL(url); } catch (_) {}
      });
      audioUrlsBySurface.clear();
      return;
    }
    if (audioUrlsBySurface.has(surfaceOrUrl)) {
      const oldUrl = audioUrlsBySurface.get(surfaceOrUrl);
      if (oldUrl) {
        try { URL.revokeObjectURL(oldUrl); } catch (_) {}
      }
      audioUrlsBySurface.delete(surfaceOrUrl);
      return;
    }
    if (typeof surfaceOrUrl === 'string' && surfaceOrUrl.startsWith('blob:')) {
      try { URL.revokeObjectURL(surfaceOrUrl); } catch (_) {}
      for (const [k, v] of audioUrlsBySurface.entries()) {
        if (v === surfaceOrUrl) audioUrlsBySurface.delete(k);
      }
    }
  }

  function registerSurfaceAudioUrl(surfaceKey, blob) {
    revokeAudioUrl(surfaceKey);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    audioUrlsBySurface.set(surfaceKey, url);
    return url;
  }

  function stopLevelMeter() {
    if (meterRaf) { cancelAnimationFrame(meterRaf); meterRaf = null; }
    if (meterAudioCtx) {
      try { meterAudioCtx.close(); } catch (_) {}
      meterAudioCtx = null;
    }
    return finalizeAcousticStats();
  }

  function startLevelMeter(stream, onLevel) {
    if (!stream) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      stopLevelMeter();
      meterAudioCtx = new AudioCtx();
      meterSamples = [];
      meterStartTime = performance.now();
      const src = meterAudioCtx.createMediaStreamSource(stream);
      const analyser = meterAudioCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      const tick = () => {
        if (!meterAudioCtx) return;
        analyser.getByteTimeDomainData(timeData);
        let sqSum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sqSum += norm * norm;
        }
        const rms = Math.sqrt(sqSum / timeData.length);
        meterSamples.push({ t: performance.now() - meterStartTime, rms });

        if (typeof onLevel === 'function') {
          analyser.getByteFrequencyData(freqData);
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) sum += freqData[i];
          const avg = sum / freqData.length;
          onLevel(Math.min(100, Math.round((avg / 90) * 100)));
        }
        meterRaf = requestAnimationFrame(tick);
      };
      tick();
    } catch (_) {}
  }

  function stopRecording() {
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch (_) {}
    }
    if (typeof activeStopHandler === 'function') {
      try { activeStopHandler(); } catch (_) {}
    }
  }

  // Record audio via cached MediaStream + transcribe via SpeechRecognition simultaneously,
  // decoupled so MediaRecorder audioBlob + acousticStats are preserved when SpeechRecognition errors offline
  function recordAndRecognize(opts = {}) {
    return new Promise((resolve, reject) => {
      const allowAudioFallback = opts.allowAudioOnlyFallback !== false;
      const RecCtor = opts.SpeechRecognition || SpeechRec;

      if (!RecCtor && !allowAudioFallback) {
        reject(new Error('Trình duyệt không hỗ trợ SpeechRecognition. Hãy dùng Chrome hoặc Edge.'));
        return;
      }

      const rec = RecCtor ? new RecCtor() : null;
      activeRecognition = rec;
      const settings = window.ToeicStore ? window.ToeicStore.getState().settings : {};
      if (rec) {
        rec.lang = opts.lang || settings.ttsAccent || 'en-US';
        rec.interimResults = true;
        rec.maxAlternatives = 5;
      }

      let mediaRecorder = null;
      let audioChunks = [];
      let settled = false;
      let latestInterim = '';
      let pendingSpeechError = '';
      let offlineStopTimer = null;
      let manualStopTimer = null;
      let cancelled = false;
      let mediaReady = false;
      const surfaceKey = String(opts.surface || 'default');
      revokeAudioUrl(surfaceKey);

      const startMedia = async () => {
        if (typeof MediaRecorder === 'undefined') return;
        try {
          const stream = await ensureMicStream();
          if (!stream || cancelled) {
            if (cancelled) releaseMicIfSecure();
            return;
          }
          startLevelMeter(stream, opts.onLevel);
          const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : '';
          mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          mediaRecorder.ondataavailable = ev => { if (ev.data && ev.data.size > 0) audioChunks.push(ev.data); };
          mediaRecorder.start(250);
        } catch (_) {
          // Proceed with SpeechRecognition if MediaRecorder unavailable
        }
      };

      function stopMediaAndReturn(payload) {
        if (offlineStopTimer) { clearTimeout(offlineStopTimer); offlineStopTimer = null; }
        if (manualStopTimer) { clearTimeout(manualStopTimer); manualStopTimer = null; }
        activeRecognition = null;
        activeStopHandler = null;
        const acousticStats = stopLevelMeter();
        const finalize = (blob, blobUrl) => {
          releaseMicIfSecure();
          resolve(Object.assign({}, payload, { audioBlob: blob, audioUrl: blobUrl, acousticStats }));
        };

        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          mediaRecorder.onstop = () => {
            const blob = audioChunks.length ? new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' }) : null;
            const url = registerSurfaceAudioUrl(surfaceKey, blob);
            finalize(blob, url);
          };
          try { mediaRecorder.stop(); } catch (_) {
            const fallbackBlob = audioChunks.length ? new Blob(audioChunks, { type: 'audio/webm' }) : null;
            const url = registerSurfaceAudioUrl(surfaceKey, fallbackBlob);
            finalize(fallbackBlob, url);
          }
        } else if (audioChunks.length) {
          const fallbackBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const url = registerSurfaceAudioUrl(surfaceKey, fallbackBlob);
          finalize(fallbackBlob, url);
        } else {
          finalize(null, null);
        }
      }

      activeStopHandler = () => {
        if (settled) return;
        if (!mediaReady) {
          // Stop pressed while the mic permission/stream is still pending: abort cleanly, never spawn recorders later
          cancelled = true;
          settled = true;
          activeRecognition = null;
          activeStopHandler = null;
          stopLevelMeter();
          releaseMicIfSecure();
          const cancelErr = new Error('Đã dừng trước khi bắt đầu thu âm.');
          cancelErr.cancelled = true;
          reject(cancelErr);
          return;
        }
        if (pendingSpeechError || !rec) {
          settled = true;
          stopMediaAndReturn({
            transcript: latestInterim || '',
            confidence: latestInterim ? 0.75 : 0,
            speechRecError: pendingSpeechError || 'audio-only',
            alternatives: latestInterim ? [{ transcript: latestInterim, confidence: 0.75 }] : []
          });
          return;
        }
        if (rec && !pendingSpeechError) {
          if (manualStopTimer) { clearTimeout(manualStopTimer); manualStopTimer = null; }
          manualStopTimer = setTimeout(() => {
            if (settled) return;
            try { rec.abort(); } catch (_) {}
            settled = true;
            if (latestInterim || audioChunks.length > 0) {
              stopMediaAndReturn({
                transcript: latestInterim || '',
                confidence: latestInterim ? 0.75 : 0,
                speechRecError: 'stop-timeout',
                alternatives: latestInterim ? [{ transcript: latestInterim, confidence: 0.75 }] : []
              });
            } else {
              activeRecognition = null;
              activeStopHandler = null;
              stopLevelMeter();
              if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
              releaseMicIfSecure();
              reject(new Error('Không thu được giọng nói. Hãy thử lại gần micro hơn.'));
            }
          }, 2500);
        }
      };

      if (rec) {
        rec.onresult = e => {
          if (settled) return;
          let finalRes = null;
          let interimTxt = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) finalRes = e.results[i];
            else interimTxt += e.results[i][0]?.transcript || '';
          }
          if (interimTxt) {
            latestInterim = interimTxt.trim();
            if (opts.onInterim) opts.onInterim(latestInterim);
          }
          if (finalRes) {
            settled = true;
            const alternatives = [];
            for (let i = 0; i < finalRes.length; i++) {
              alternatives.push({
                transcript: finalRes[i].transcript || '',
                confidence: finalRes[i].confidence || 0
              });
            }
            stopMediaAndReturn({
              transcript: alternatives[0]?.transcript || '',
              confidence: alternatives[0]?.confidence || 0,
              alternatives
            });
          }
        };

        rec.onerror = e => {
          if (settled) return;
          if (manualStopTimer) { clearTimeout(manualStopTimer); manualStopTimer = null; }
          const errCode = e?.error || 'unknown';
          if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            settled = true;
            activeRecognition = null;
            activeStopHandler = null;
            stopLevelMeter();
            if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
            releaseMicIfSecure();
            reject(new Error('Trình duyệt chưa cấp quyền Micro. Hãy chạy qua Start-TOEIC-Web.bat (localhost) hoặc HTTPS để trình duyệt nhớ quyền vĩnh viễn.'));
            return;
          }

          // Decouple MediaRecorder from offline SpeechRecognition 'network' / 'no-speech' errors
          // Silent/muted mic: MediaRecorder still yields chunks, so also require voiced energy before preserving 'no-speech'
          const voicedMs = peekActiveSpeechMs();
          const silentMic = errCode === 'no-speech' && !latestInterim && voicedMs >= 0 && voicedMs < 150;
          const canPreserveAudio = !silentMic && allowAudioFallback && (
            errCode === 'network' ||
            (errCode === 'no-speech' && audioChunks.length > 0) ||
            Boolean(latestInterim)
          );

          if (canPreserveAudio) {
            pendingSpeechError = errCode;
            activeRecognition = null;

            if (errCode === 'network' && mediaRecorder && mediaRecorder.state === 'recording' && opts.autoResolveOnNetworkError !== true) {
              // Keep recording until user clicks Stop or maxDurationMs elapses
              if (opts.onInterim) {
                opts.onInterim('Đang thu âm ngoại tuyến — nhấn "Dừng thu âm" khi đọc xong...');
              }
              const maxWait = Number(opts.maxOfflineRecordMs) || 7000;
              offlineStopTimer = setTimeout(() => {
                if (!settled && activeStopHandler) activeStopHandler();
              }, maxWait);
              return;
            }

            if (audioChunks.length > 0 || (mediaRecorder && mediaRecorder.state !== 'inactive')) {
              settled = true;
              stopMediaAndReturn({
                transcript: latestInterim || '',
                confidence: latestInterim ? 0.75 : 0,
                speechRecError: errCode,
                alternatives: latestInterim ? [{ transcript: latestInterim, confidence: 0.75 }] : []
              });
              return;
            }
          }

          settled = true;
          activeRecognition = null;
          activeStopHandler = null;
          stopLevelMeter();
          if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
          releaseMicIfSecure();
          const msg = errCode === 'no-speech'
            ? 'Không nghe thấy giọng nói. Hãy nhấn lại và nói rõ vào micro.'
            : errCode === 'network'
            ? 'SpeechRecognition cần kết nối mạng. Hãy tải mô hình ONNX hoặc kiểm tra Internet.'
            : `Lỗi thu âm (${errCode}).`;
          reject(new Error(msg));
        };

        rec.onend = () => {
          if (manualStopTimer) { clearTimeout(manualStopTimer); manualStopTimer = null; }
          if (settled || pendingSpeechError) return;
          if (latestInterim) {
            settled = true;
            stopMediaAndReturn({
              transcript: latestInterim,
              confidence: 0.8,
              alternatives: [{ transcript: latestInterim, confidence: 0.8 }]
            });
          } else if (allowAudioFallback && audioChunks.length > 0 && !(peekActiveSpeechMs() >= 0 && peekActiveSpeechMs() < 150)) {
            settled = true;
            stopMediaAndReturn({
              transcript: '',
              confidence: 0,
              speechRecError: 'no-speech',
              alternatives: []
            });
          } else {
            settled = true;
            activeRecognition = null;
            activeStopHandler = null;
            stopLevelMeter();
            if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
            releaseMicIfSecure();
            reject(new Error('Không thu được giọng nói. Hãy thử lại gần micro hơn.'));
          }
        };
      }

      startMedia().finally(() => {
        if (cancelled || settled) {
          // Aborted while awaiting the mic: tear down anything half-created and never start recognition
          if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (_) {} }
          stopLevelMeter();
          releaseMicIfSecure();
          return;
        }
        mediaReady = true;
        if (!rec) {
          if (!mediaRecorder) {
            activeStopHandler = null;
            stopLevelMeter();
            releaseMicIfSecure();
            reject(new Error('Trình duyệt không hỗ trợ SpeechRecognition hoặc MediaRecorder.'));
            return;
          }
          if (opts.onInterim) opts.onInterim('Đang thu âm trực tiếp — nhấn "Dừng thu âm" khi đọc xong...');
          const maxWait = Number(opts.maxOfflineRecordMs) || 7000;
          offlineStopTimer = setTimeout(() => {
            if (!settled && activeStopHandler) activeStopHandler();
          }, maxWait);
          return;
        }
        try {
          rec.start();
        } catch (err) {
          if (allowAudioFallback && mediaRecorder && mediaRecorder.state === 'recording') {
            pendingSpeechError = err?.name || 'start-failed';
            activeRecognition = null;
            const maxWait = Number(opts.maxOfflineRecordMs) || 7000;
            offlineStopTimer = setTimeout(() => {
              if (!settled && activeStopHandler) activeStopHandler();
            }, maxWait);
          } else {
            activeRecognition = null;
            activeStopHandler = null;
            stopLevelMeter();
            releaseMicIfSecure();
            reject(err);
          }
        }
      });
    });
  }

  // Backward-compatible quick listener for flashcards & grammar voice dictation
  function listenOnce(opts = {}) {
    return recordAndRecognize(opts).then(r => ({
      transcript: r.transcript,
      confidence: r.confidence,
      alternatives: r.alternatives,
      audioUrl: r.audioUrl,
      audioBlob: r.audioBlob,
      speechRecError: r.speechRecError,
      acousticStats: r.acousticStats
    }));
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = String(reader.result || '');
        const idx = result.indexOf(',');
        resolve(idx >= 0 ? result.slice(idx + 1) : result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Open-source Browser ONNX Phoneme Model via CDN (@huggingface/transformers@3 + wav2vec2-ljspeech-gruut-ONNX)
  const DEFAULT_PHONEME_MODEL_ID = 'onnx-community/wav2vec2-ljspeech-gruut-ONNX';
  const TRANSFORMERS_CDN_URLS = [
    'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3',
    'https://unpkg.com/@huggingface/transformers@3'
  ];

  let phonemeModelStatus = {
    state: 'idle',
    modelId: DEFAULT_PHONEME_MODEL_ID,
    device: 'none',
    progress: 0,
    message: 'Mô hình âm vị ONNX chưa được tải.'
  };
  const phonemeStatusListeners = new Set();
  let phonemePipeline = null;
  let phonemeInitPromise = null;
  let phonemeInitMeta = null;
  let phonemeInitGen = 0;
  let phonemeTestHooks = null;

  function _setPhonemeTestHooks(hooks) {
    phonemeTestHooks = hooks && typeof hooks === 'object' ? Object.assign({}, hooks) : null;
    if (hooks && hooks.resetState) {
      phonemeInitGen++;
      phonemePipeline = null;
      phonemeInitPromise = null;
      phonemeInitMeta = null;
      phonemeModelStatus = {
        state: 'idle',
        modelId: DEFAULT_PHONEME_MODEL_ID,
        device: 'none',
        progress: 0,
        message: 'Mô hình âm vị ONNX chưa được tải.'
      };
    }
  }

  function getEffectivePhonemeEnv(opts = {}) {
    const hooks = phonemeTestHooks || {};
    const modelId = opts.modelId || hooks.modelId || DEFAULT_PHONEME_MODEL_ID;
    const proto = opts.protocol !== undefined
      ? opts.protocol
      : (hooks.protocol !== undefined ? hooks.protocol : (window.location?.protocol || ''));
    const online = typeof opts.online === 'boolean'
      ? opts.online
      : (typeof hooks.online === 'boolean' ? hooks.online : (navigator.onLine !== false));
    const importer = typeof opts.importer === 'function'
      ? opts.importer
      : (typeof hooks.importer === 'function' ? hooks.importer : null);
    const vocab = opts.vocab || hooks.vocab || null;
    return { modelId, proto, online, importer, vocab };
  }

  function getPhonemeModelStatus() {
    return Object.assign({}, phonemeModelStatus);
  }

  function setPhonemeModelStatus(patch) {
    phonemeModelStatus = Object.assign({}, phonemeModelStatus, patch);
    const snapshot = getPhonemeModelStatus();
    phonemeStatusListeners.forEach(fn => {
      try { fn(snapshot); } catch (_) {}
    });
    try {
      if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('toeic:phoneme-model-status', { detail: snapshot }));
      }
    } catch (_) {}
    return snapshot;
  }

  function onPhonemeModelStatus(fn) {
    if (typeof fn !== 'function') return () => {};
    phonemeStatusListeners.add(fn);
    return () => phonemeStatusListeners.delete(fn);
  }

  function defaultDynamicImporter(url) {
    return import(url);
  }

  function buildVocabLookup(vocabRaw) {
    const idToToken = [];
    let blankId = 0;
    if (Array.isArray(vocabRaw)) {
      vocabRaw.forEach((tok, idx) => { idToToken[idx] = tok; });
    } else if (vocabRaw && typeof vocabRaw === 'object') {
      Object.entries(vocabRaw).forEach(([tok, idx]) => {
        const num = Number(idx);
        if (Number.isInteger(num) && num >= 0) {
          idToToken[num] = tok;
          if (tok === '[PAD]' || tok === '<pad>') blankId = num;
        }
      });
    }
    return { idToToken, blankId };
  }

  function decodeCtcLogits(logits, idToToken, blankId = 0) {
    if (!logits || !idToToken.length) return '';
    const pieces = [];
    let prevId = -1;

    if (logits.data && Array.isArray(logits.dims) && logits.dims.length === 3) {
      const T = logits.dims[1];
      const V = logits.dims[2];
      const data = logits.data;
      for (let t = 0; t < T; t++) {
        const offset = t * V;
        let bestId = 0;
        let bestVal = -Infinity;
        for (let v = 0; v < V; v++) {
          const val = data[offset + v];
          if (val > bestVal) { bestVal = val; bestId = v; }
        }
        if (bestId !== prevId) {
          prevId = bestId;
          if (bestId !== blankId) {
            const tok = idToToken[bestId];
            if (tok && tok !== '[PAD]' && tok !== '<pad>' && tok !== '<s>' && tok !== '</s>' && tok !== '[UNK]' && tok !== '<unk>') {
              pieces.push(tok === '|' ? ' ' : tok);
            }
          }
        }
      }
    } else if (Array.isArray(logits)) {
      const seq = Array.isArray(logits[0]?.[0]) ? logits[0] : logits;
      for (let t = 0; t < seq.length; t++) {
        const row = seq[t];
        let bestId = 0;
        let bestVal = -Infinity;
        for (let v = 0; v < row.length; v++) {
          if (row[v] > bestVal) { bestVal = row[v]; bestId = v; }
        }
        if (bestId !== prevId) {
          prevId = bestId;
          if (bestId !== blankId) {
            const tok = idToToken[bestId];
            if (tok && tok !== '[PAD]' && tok !== '<pad>' && tok !== '<s>' && tok !== '</s>' && tok !== '[UNK]' && tok !== '<unk>') {
              pieces.push(tok === '|' ? ' ' : tok);
            }
          }
        }
      }
    }

    return pieces.join('').replace(/\s+/g, ' ').trim();
  }

  function initPhonemeModel(opts = {}) {
    const env = getEffectivePhonemeEnv(opts);
    const modelId = env.modelId;
    const proto = env.proto;
    const online = env.online;
    const hasExplicitImporter = typeof opts.importer === 'function';
    const effectiveImporter = env.importer || defaultDynamicImporter;

    if (proto === 'file:') {
      phonemeInitGen++;
      phonemeInitPromise = null;
      phonemeInitMeta = null;
      phonemePipeline = null;
      return Promise.resolve(setPhonemeModelStatus({
        state: 'file-blocked',
        modelId,
        device: 'none',
        progress: 0,
        message: 'Đang chạy từ file:// — trình duyệt chặn cache/tải ONNX. Hệ thống tự động dùng bộ chấm IPA cục bộ.'
      }));
    }

    // Deduplicate concurrent in-flight init calls cleanly while respecting distinct test overrides
    if (phonemeInitPromise && phonemeInitMeta && !opts.force) {
      const noExplicitOverrides = !hasExplicitImporter &&
        opts.protocol === undefined &&
        typeof opts.online !== 'boolean' &&
        opts.vocab === undefined &&
        modelId === phonemeInitMeta.modelId;
      const sameOverrides = modelId === phonemeInitMeta.modelId &&
        proto === phonemeInitMeta.proto &&
        online === phonemeInitMeta.online &&
        effectiveImporter === phonemeInitMeta.importer &&
        (env.vocab || null) === phonemeInitMeta.vocab;
      if (noExplicitOverrides || sameOverrides) {
        return phonemeInitPromise;
      }
    }

    if (!hasExplicitImporter && !opts.force && phonemePipeline && phonemeModelStatus.state === 'ready' && phonemeModelStatus.modelId === modelId) {
      return Promise.resolve(getPhonemeModelStatus());
    }

    const offlineFlag = !online;
    if (offlineFlag && !hasExplicitImporter) {
      phonemeInitGen++;
      phonemeInitPromise = null;
      phonemeInitMeta = null;
      phonemePipeline = null;
      return Promise.resolve(setPhonemeModelStatus({
        state: 'offline-fallback',
        modelId,
        device: 'none',
        progress: 0,
        message: 'Đang ngoại tuyến — không thể tải mô hình ONNX từ CDN. Tự động hạ cấp về chấm IPA cục bộ.'
      }));
    }

    const myGen = ++phonemeInitGen;
    const isCurrent = () => myGen === phonemeInitGen;
    const updateIfCurrent = patch => (isCurrent() ? setPhonemeModelStatus(patch) : getPhonemeModelStatus());

    if (hasExplicitImporter || opts.force) {
      phonemePipeline = null;
    }

    let resolveInit;
    const sharedPromise = new Promise(resolve => { resolveInit = resolve; });
    phonemeInitPromise = sharedPromise;
    phonemeInitMeta = {
      gen: myGen,
      modelId,
      proto,
      online,
      importer: effectiveImporter,
      vocab: env.vocab || null
    };

    (async () => {
      updateIfCurrent({
        state: 'loading',
        modelId,
        device: 'none',
        progress: 2,
        message: 'Đang kết nối thư viện Transformers.js từ CDN...'
      });

      let transformers = null;
      let importErr = null;
      for (const cdnUrl of TRANSFORMERS_CDN_URLS) {
        if (!isCurrent()) return getPhonemeModelStatus();
        try {
          const mod = await effectiveImporter(cdnUrl);
          if (mod && (typeof mod.AutoModelForCTC?.from_pretrained === 'function' || typeof mod.pipeline === 'function')) {
            transformers = mod;
            break;
          }
        } catch (err) {
          importErr = err;
          transformers = null;
        }
      }

      if (!isCurrent()) return getPhonemeModelStatus();

      if (!transformers) {
        phonemePipeline = null;
        const isOffline = offlineFlag || /fetch|network|offline|load|import/i.test(String(importErr?.message || ''));
        return updateIfCurrent({
          state: isOffline ? 'offline-fallback' : 'error',
          modelId,
          device: 'none',
          progress: 0,
          message: isOffline
            ? 'Không kết nối được CDN Transformers.js — tự động chuyển về bộ chấm IPA cục bộ.'
            : `Lỗi tải thư viện ONNX: ${importErr?.message || 'Không xác định'}`
        });
      }

      const isHttpOrigin = proto === 'http:' || proto === 'https:';
      if (transformers.env) {
        transformers.env.allowLocalModels = false;
        transformers.env.useBrowserCache = isHttpOrigin;
        if (transformers.env.backends?.onnx?.wasm) {
          transformers.env.backends.onnx.wasm.numThreads = 1;
        }
      }

      let hasWebGPU = false;
      try {
        if (navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
          const adapter = await navigator.gpu.requestAdapter();
          hasWebGPU = Boolean(adapter);
        }
      } catch (_) {
        hasWebGPU = false;
      }

      if (!isCurrent()) return getPhonemeModelStatus();

      // Note: onnx-community/wav2vec2-ljspeech-gruut-ONNX ships q4f16, q4, fp32 (no q8)
      const candidates = [];
      if (hasWebGPU) {
        candidates.push({ device: 'webgpu', dtype: 'q4f16' });
        candidates.push({ device: 'webgpu', dtype: 'fp32' });
      }
      candidates.push({ device: 'wasm', dtype: 'q4' });
      candidates.push({ device: 'wasm', dtype: 'fp32' });

      const onProgress = info => {
        if (!isCurrent()) return;
        let pct = phonemeModelStatus.progress;
        if (info && typeof info.progress === 'number') {
          pct = clamp(Math.round(info.progress), 0, 100);
        }
        setPhonemeModelStatus({
          state: 'loading',
          modelId,
          device: phonemeModelStatus.device,
          progress: pct,
          message: `Đang tải mô hình âm vị ONNX... ${pct}%`
        });
        if (typeof opts.onProgress === 'function') {
          try { opts.onProgress(pct, info); } catch (_) {}
        }
      };

      const hasCtcApi = typeof transformers.AutoModelForCTC?.from_pretrained === 'function' &&
        (typeof transformers.AutoProcessor?.from_pretrained === 'function' || typeof transformers.AutoFeatureExtractor?.from_pretrained === 'function');

      let lastErr = null;
      if (hasCtcApi) {
        try {
          // Load feature processor & vocab.json once (avoiding tokenizer.json 404 on gruut ONNX)
          let processor = null;
          if (typeof transformers.AutoFeatureExtractor?.from_pretrained === 'function') {
            processor = await transformers.AutoFeatureExtractor.from_pretrained(modelId, { progress_callback: onProgress });
          } else {
            processor = await transformers.AutoProcessor.from_pretrained(modelId, { progress_callback: onProgress });
          }
          if (!isCurrent()) return getPhonemeModelStatus();

          let vocabRaw = env.vocab || null;
          if (!vocabRaw) {
            const vocabUrl = `https://huggingface.co/${modelId}/resolve/main/vocab.json`;
            const ctl = typeof AbortController === 'function' ? new AbortController() : null;
            const ctlTimer = ctl ? setTimeout(() => ctl.abort(), 6000) : null;
            let vRes;
            try {
              vRes = await fetch(vocabUrl, ctl ? { signal: ctl.signal } : undefined);
            } finally {
              if (ctlTimer) clearTimeout(ctlTimer);
            }
            if (!vRes.ok) throw new Error(`vocab.json ${vRes.status}`);
            vocabRaw = await vRes.json();
          }
          if (!isCurrent()) return getPhonemeModelStatus();

          const { idToToken, blankId } = buildVocabLookup(vocabRaw);
          if (!idToToken.length) throw new Error('Empty CTC vocab.json');

          for (const cand of candidates) {
            if (!isCurrent()) return getPhonemeModelStatus();
            try {
              updateIfCurrent({
                state: 'loading',
                modelId,
                device: cand.device,
                progress: Math.max(10, phonemeModelStatus.progress),
                message: `Đang khởi tạo ${modelId} (${cand.device.toUpperCase()} / ${cand.dtype})...`
              });
              const model = await transformers.AutoModelForCTC.from_pretrained(modelId, {
                device: cand.device,
                dtype: cand.dtype,
                progress_callback: onProgress
              });
              if (!isCurrent()) return getPhonemeModelStatus();
              phonemePipeline = { type: 'ctc', processor, model, idToToken, blankId };
              return updateIfCurrent({
                state: 'ready',
                modelId,
                device: cand.device,
                progress: 100,
                message: `Mô hình âm vị ONNX sẵn sàng (${cand.device.toUpperCase()} / ${cand.dtype})`
              });
            } catch (err) {
              lastErr = err;
            }
          }
        } catch (err) {
          lastErr = err;
        }
      } else if (typeof transformers.pipeline === 'function') {
        for (const cand of candidates) {
          if (!isCurrent()) return getPhonemeModelStatus();
          try {
            updateIfCurrent({
              state: 'loading',
              modelId,
              device: cand.device,
              progress: Math.max(5, phonemeModelStatus.progress),
              message: `Đang khởi tạo ${modelId} (${cand.device.toUpperCase()} / ${cand.dtype})...`
            });
            const pipe = await transformers.pipeline('automatic-speech-recognition', modelId, {
              device: cand.device,
              dtype: cand.dtype,
              progress_callback: onProgress
            });
            if (!isCurrent()) return getPhonemeModelStatus();
            phonemePipeline = { type: 'pipeline', run: pipe };
            return updateIfCurrent({
              state: 'ready',
              modelId,
              device: cand.device,
              progress: 100,
              message: `Mô hình âm vị ONNX sẵn sàng (${cand.device.toUpperCase()} / ${cand.dtype})`
            });
          } catch (err) {
            lastErr = err;
          }
        }
      }

      if (!isCurrent()) return getPhonemeModelStatus();
      phonemePipeline = null;
      const isNetErr = offlineFlag || /fetch|network|offline|abort|timeout/i.test(String(lastErr?.message || ''));
      return updateIfCurrent({
        state: isNetErr ? 'offline-fallback' : 'error',
        modelId,
        device: 'none',
        progress: 0,
        message: isNetErr
          ? 'Không tải được mô hình ONNX (ngoại tuyến hoặc lỗi mạng) — đang dùng bộ chấm IPA cục bộ.'
          : `Không khởi tạo được mô hình ONNX: ${lastErr?.message || 'Lỗi thiết bị'}`
      });
    })().catch(err => {
      if (!isCurrent()) return getPhonemeModelStatus();
      phonemePipeline = null;
      return updateIfCurrent({
        state: 'error',
        modelId,
        device: 'none',
        progress: 0,
        message: `Không khởi tạo được mô hình ONNX: ${err?.message || 'Lỗi không xác định'}`
      });
    }).then(statusSnapshot => {
      if (phonemeInitMeta && phonemeInitMeta.gen === myGen) {
        phonemeInitPromise = null;
        phonemeInitMeta = null;
      }
      resolveInit(statusSnapshot);
    });

    return sharedPromise;
  }

  async function ensurePhonemeModelReady(opts = {}) {
    const useBrowserModel = typeof opts.useBrowserPhonemeModel === 'boolean'
      ? opts.useBrowserPhonemeModel
      : (window.ToeicStore?.getState?.()?.settings?.useBrowserPhonemeModel !== false);
    if (!useBrowserModel) {
      return getPhonemeModelStatus();
    }

    const env = getEffectivePhonemeEnv(opts);
    const isHttp = env.proto === 'http:' || env.proto === 'https:';
    const state = phonemeModelStatus.state;

    if (state === 'ready' && phonemePipeline && !opts.force) {
      return getPhonemeModelStatus();
    }

    if (env.proto === 'file:') {
      if (state === 'file-blocked') return getPhonemeModelStatus();
      return initPhonemeModel(Object.assign({}, opts, { protocol: 'file:' }));
    }

    if (!isHttp) {
      return getPhonemeModelStatus();
    }

    if (state === 'file-blocked' || state === 'offline-fallback') {
      if (!opts.retry && !opts.force) return getPhonemeModelStatus();
    }

    if (state === 'error' && !opts.retry && !opts.force) {
      return getPhonemeModelStatus();
    }

    if (state === 'loading' && phonemeInitPromise && !opts.force) {
      return phonemeInitPromise;
    }

    if (!env.online && typeof opts.importer !== 'function') {
      if (state === 'idle') {
        return setPhonemeModelStatus({
          state: 'offline-fallback',
          modelId: env.modelId,
          device: 'none',
          progress: 0,
          message: 'Đang ngoại tuyến — không thể tải mô hình ONNX từ CDN. Tự động hạ cấp về chấm IPA cục bộ.'
        });
      }
      return getPhonemeModelStatus();
    }

    if (state === 'idle' || state === 'loading' || opts.retry || opts.force) {
      return initPhonemeModel(opts);
    }

    return getPhonemeModelStatus();
  }

  function computeBufferAcousticStats(float32, sampleRate = 16000) {
    if (!float32 || !float32.length) return null;
    const durationMs = Math.round((float32.length / sampleRate) * 1000);
    const frameSize = Math.max(1, Math.floor(sampleRate * 0.02));
    const frameRms = [];
    for (let start = 0; start < float32.length; start += frameSize) {
      const end = Math.min(float32.length, start + frameSize);
      let sq = 0;
      for (let i = start; i < end; i++) sq += float32[i] * float32[i];
      frameRms.push(Math.sqrt(sq / (end - start)));
    }
    const active = frameRms.filter(r => r >= 0.015);
    const activeSpeechMs = active.length * 20;
    const base = active.length ? active : frameRms;
    const rmsEnergy = Number((base.reduce((s, r) => s + r, 0) / Math.max(1, base.length)).toFixed(4));
    let trailingEnergyRatio = 1;
    if (active.length >= 5) {
      const mid = active.slice(Math.floor(active.length * 0.2), Math.floor(active.length * 0.8));
      const tail = active.slice(Math.floor(active.length * 0.8));
      const midMean = mid.length ? mid.reduce((s, r) => s + r, 0) / mid.length : rmsEnergy;
      const tailMean = tail.length ? tail.reduce((s, r) => s + r, 0) / tail.length : rmsEnergy;
      trailingEnergyRatio = Number((tailMean / Math.max(0.001, midMean)).toFixed(3));
    }
    return { durationMs, activeSpeechMs, rmsEnergy, trailingEnergyRatio, peakCount: Math.max(1, Math.round(activeSpeechMs / 180)) };
  }

  async function transcribeAudioToPhonemes(audioBlob) {
    if (!phonemePipeline || phonemeModelStatus.state !== 'ready' || !audioBlob) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AudioCtx || !OfflineCtx) return null;

    try {
      const ctx = new AudioCtx();
      let decoded = null;
      try {
        const arrayBuf = await audioBlob.arrayBuffer();
        decoded = await ctx.decodeAudioData(arrayBuf);
      } finally {
        await ctx.close().catch(() => {});
      }

      if (!decoded || !decoded.length || !decoded.duration) return null;
      const targetLen = Math.ceil(decoded.duration * 16000);
      if (targetLen <= 0) return null;

      const offline = new OfflineCtx(1, targetLen, 16000);
      const src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      const float32Audio = rendered.getChannelData(0);
      if (!float32Audio || !float32Audio.length) return null;

      let rawPhonemes = '';
      if (phonemePipeline.type === 'ctc') {
        const inputs = await phonemePipeline.processor(float32Audio);
        const output = await phonemePipeline.model(inputs);
        const logits = output?.logits || output;
        rawPhonemes = decodeCtcLogits(logits, phonemePipeline.idToToken, phonemePipeline.blankId);
      } else if (typeof phonemePipeline.run === 'function') {
        const out = await phonemePipeline.run(float32Audio);
        rawPhonemes = String(out?.text || '').trim();
      } else if (typeof phonemePipeline === 'function') {
        const out = await phonemePipeline(float32Audio);
        rawPhonemes = String(out?.text || '').trim();
      }

      const tokens = tokenizeIPA(rawPhonemes);
      return {
        phonemes: rawPhonemes,
        tokens,
        device: phonemeModelStatus.device,
        audioStats: computeBufferAcousticStats(float32Audio, 16000)
      };
    } catch (_) {
      return null;
    }
  }

  function isSilentRecording(rec, spokenText) {
    if (spokenText) return false;
    if (rec.speechRecError === 'no-speech') return true;
    const st = rec.acousticStats;
    return Boolean(st && typeof st.activeSpeechMs === 'number' && st.activeSpeechMs < 120 && !(st.durationMs === 0));
  }

  // Deep Local IPA Phoneme Grader (works 100% offline/free)
  async function gradePronunciationLocal(targetText, recResult, resolvedTargetWords) {
    const rec = recResult || {};
    const spokenText = String(rec.transcript || '').trim();
    const spokenConfidence = typeof rec.confidence === 'number' && rec.confidence > 0 ? rec.confidence : 0.86;
    const targetWords = resolvedTargetWords || await resolvePhraseIPA(targetText);

    if (isSilentRecording(rec, spokenText)) {
      const silentReport = await gradePronunciationFromPhonemes(targetText, '', {
        inputType: 'text',
        resolvedTargetWords: targetWords,
        acousticStats: rec.acousticStats,
        confidence: 0,
        audioUrl: rec.audioUrl || null,
        alternatives: [],
        spokenText: '',
        engine: 'local-ipa',
        engineBadge: 'Bộ phân tích âm vị IPA cục bộ'
      });
      silentReport.ungraded = true;
      silentReport.overallScore = 0;
      silentReport.summary = 'Chưa nghe thấy giọng nói nên chưa chấm điểm. Hãy kiểm tra micro rồi thử lại.';
      silentReport.coaching = [{
        tag: 'Thử lại',
        words: targetText,
        tip: 'Micro gần như im lặng. Hãy bật micro, nói to và rõ hơn rồi nhấn thu âm lại. Lần này sẽ không bị tính điểm hay đưa vào hàng đợi từ khó.'
      }];
      return silentReport;
    }

    if (!spokenText && rec.speechRecError === 'network') {
      const emptyReport = await gradePronunciationFromPhonemes(targetText, '', {
        inputType: 'text',
        resolvedTargetWords: targetWords,
        acousticStats: rec.acousticStats,
        confidence: 0,
        audioUrl: rec.audioUrl || null,
        alternatives: [],
        spokenText: '',
        engine: 'local-ipa',
        engineBadge: 'Bộ phân tích âm vị IPA cục bộ (Ngoại tuyến)'
      });
      emptyReport.ungraded = true;
      emptyReport.overallScore = 0;
      emptyReport.summary = 'Đang ngoại tuyến: SpeechRecognition không hoạt động. Hãy bật mô hình ONNX trên trình duyệt để chấm âm vị offline.';
      emptyReport.coaching = [{
        tag: 'Ngoại tuyến',
        words: targetText,
        tip: 'Trình duyệt đang ngoại tuyến nên SpeechRecognition trả về lỗi mạng. Hãy nhấn "Tải mô hình âm vị ONNX" khi có mạng một lần (chạy qua Start-TOEIC-Web.bat) để chấm IPA hoàn toàn ngoại tuyến.'
      }];
      return emptyReport;
    }

    if (!spokenText && (rec.speechRecError === 'audio-only' || rec.speechRecError === 'stop-timeout')) {
      const fallbackReport = await gradePronunciationFromPhonemes(targetText, '', {
        inputType: 'text',
        resolvedTargetWords: targetWords,
        acousticStats: rec.acousticStats,
        confidence: 0,
        audioUrl: rec.audioUrl || null,
        alternatives: [],
        spokenText: '',
        engine: 'local-ipa',
        engineBadge: 'Bộ phân tích âm vị IPA cục bộ'
      });
      fallbackReport.ungraded = true;
      fallbackReport.overallScore = 0;
      fallbackReport.summary = rec.speechRecError === 'stop-timeout'
        ? 'Trình duyệt phản hồi chậm khi dừng thu âm nên chưa chấm điểm. Hãy thử đọc lại gần micro hơn hoặc bật ONNX AI.'
        : 'Chưa nhận diện được văn bản giọng nói ở chế độ chỉ ghi âm. Hãy bật mô hình ONNX AI hoặc thử đọc lại gần micro hơn.';
      fallbackReport.coaching = [{
        tag: 'Chưa chấm điểm',
        words: targetText,
        tip: 'Lượt đọc này không bị trừ điểm hay đưa vào hàng đợi Từ hay sai. Hãy bật mô hình âm vị ONNX trên trình duyệt hoặc kiểm tra kết nối mạng / micro rồi thử lại.'
      }];
      return fallbackReport;
    }

    const report = await gradePronunciationFromPhonemes(targetText, spokenText, {
      inputType: 'text',
      resolvedTargetWords: targetWords,
      acousticStats: rec.acousticStats,
      confidence: spokenConfidence,
      audioUrl: rec.audioUrl || null,
      alternatives: (rec.alternatives || []).slice(0, 3).map(a => a.transcript),
      spokenText,
      engine: 'local-ipa',
      engineBadge: 'Bộ phân tích âm vị IPA cục bộ'
    });

    // If SpeechRecognition matched text with low confidence (<0.78), add low-clarity note
    if (spokenText && spokenConfidence < 0.78 && report.overallScore > 80) {
      report.coaching.unshift({
        tag: 'Độ rõ micro',
        words: targetText,
        tip: `Độ tin cậy nhận diện giọng nói chỉ đạt ${Math.round(spokenConfidence * 100)}%. Hãy đọc dứt khoát và rõ khẩu hình hơn để giữ điểm ổn định.`
      });
    }

    return report;
  }

  function parseGeminiJson(rawText) {
    const cleaned = String(rawText || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  }

  // Priority Grader: 1) BYOK Gemini Audio (online) -> 2) Browser ONNX Phoneme Model (offline-capable) -> 3) Local IPA
  async function gradePronunciation(targetText, recResult, resolvedTargetWords) {
    const rec = recResult || {};
    const targetWords = resolvedTargetWords || await resolvePhraseIPA(targetText);
    const apiKey = window.ToeicStore?.getState().settings.geminiApiKey?.trim();
    const isOnline = navigator.onLine !== false;

    // 0. Silent recording: never send to Gemini/ONNX; local grader returns an ungraded retry report
    if (isSilentRecording(rec, String(rec.transcript || '').trim())) {
      return gradePronunciationLocal(targetText, rec, targetWords);
    }

    // 1. BYOK Gemini Multimodal Audio Grader
    if (apiKey && isOnline && rec.audioBlob) {
      try {
        const baseLocal = await gradePronunciationLocal(targetText, rec, targetWords);
        const b64 = await blobToBase64(rec.audioBlob);
        const ipaLine = targetWords.filter(w => !w.nonGraded).map(w => `${w.word} ${w.ipa}`).join(' | ');

        const prompt = `You are a strict English phonetics & TOEIC pronunciation coach.
Listen CAREFULLY to the user's audio recording and compare EVERY IPA phoneme against the target text.
Target text: "${targetText}"
Reference IPA: ${ipaLine}

Grade strictly like a real linguist (detect vowel length /iː/ vs /ɪ/, /æ/ vs /e/, /θ/ /ð/, /ʃ/ /tʃ/ /dʒ/, dropped ending consonants, extra inserted phonemes, missing words, wrong word stress).
Return ONLY valid JSON with this exact schema:
{
  "overallScore": <0-100>,
  "breakdown": { "phonemeScore": <0-40>, "endingScore": <0-25>, "stressScore": <0-20>, "fluencyScore": <0-15> },
  "summary": "<1 concise Vietnamese sentence summarizing pronunciation quality>",
  "words": [
    {
      "word": "<target word>",
      "ipa": "</ipa/>",
      "score": <0-100>,
      "phonemes": [{ "symbol": "<ipa phoneme or ˈ>", "isStress": <boolean>, "status": "<ok|warn|miss|stress>", "actual": "<what user pronounced if warn/miss, else empty>" }]
    }
  ],
  "coaching": [
    { "tag": "<e.g. Âm /θ/ hoặc Trọng âm>", "words": "<word(s)>", "tip": "<detailed Vietnamese articulatory tip explaining exact mistake and tongue/lip correction>" }
  ]
}`;

        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
        let res;
        try {
          res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: ctrl ? ctrl.signal : undefined,
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { text: prompt },
                    { inline_data: { mime_type: rec.audioBlob.type || 'audio/webm', data: b64 } }
                  ]
                }],
                generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
              })
            }
          );
        } finally {
          if (timer) clearTimeout(timer);
        }
        if (!res.ok) throw new Error(`Gemini ${res.status}`);
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = parseGeminiJson(raw);
        if (parsed && Number.isFinite(parsed.overallScore) && Array.isArray(parsed.words)) {
          const safeBreakdown = (parsed.breakdown && typeof parsed.breakdown === 'object' && !Array.isArray(parsed.breakdown))
            ? Object.assign({}, baseLocal.breakdown, parsed.breakdown)
            : baseLocal.breakdown;
          return Object.assign({}, baseLocal, parsed, {
            ungraded: false,
            overallScore: clamp(Math.round(parsed.overallScore), 0, 100),
            breakdown: safeBreakdown,
            coaching: Array.isArray(parsed.coaching) && parsed.coaching.length ? parsed.coaching : baseLocal.coaching,
            summary: typeof parsed.summary === 'string' && parsed.summary.trim() ? parsed.summary.trim() : baseLocal.summary,
            engine: 'gemini-audio',
            engineBadge: 'Gemini Audio AI (Nghe trực tiếp file ghi âm)',
            spokenText: rec.transcript || '',
            audioUrl: rec.audioUrl || null
          });
        }
      } catch (_) {
        // Fall through to ONNX phoneme model or local IPA
      }
    }

    // 2. Open-Source Browser ONNX Phoneme Model (works offline once cached, respects setting!)
    // Auto-load & await on first HTTP/HTTPS attempt when idle/loading so attempt #1 is graded by ONNX.
    const useBrowserModel = window.ToeicStore?.getState?.()?.settings?.useBrowserPhonemeModel !== false;
    if (useBrowserModel && rec.audioBlob) {
      if (phonemeModelStatus.state === 'idle' || phonemeModelStatus.state === 'loading') {
        try {
          // Race with a short timeout: attempt #1 degrades to Local IPA while ONNX keeps warming up in background
          let raceTimer = null;
          const warm = Promise.resolve(ensurePhonemeModelReady()).catch(() => null);
          await Promise.race([warm, new Promise(r => { raceTimer = setTimeout(r, 3500); })]);
          if (raceTimer) clearTimeout(raceTimer);
        } catch (_) {
          // Graceful degradation to local-ipa below
        }
      }
      if (phonemeModelStatus.state === 'ready' && phonemePipeline) {
        const onnxOut = await transcribeAudioToPhonemes(rec.audioBlob);
        if (onnxOut && onnxOut.tokens && onnxOut.tokens.length) {
          return gradePronunciationFromPhonemes(targetText, onnxOut.phonemes, {
            inputType: 'ipa',
            resolvedTargetWords: targetWords,
            acousticStats: rec.acousticStats || onnxOut.audioStats,
            confidence: rec.confidence || 0.9,
            audioUrl: rec.audioUrl || null,
            alternatives: (rec.alternatives || []).slice(0, 3).map(a => a.transcript),
            spokenText: rec.transcript || `[ONNX IPA] /${onnxOut.phonemes}/`,
            engine: 'onnx-phoneme',
            engineBadge: `ONNX Phoneme (${onnxOut.device.toUpperCase()})`
          });
        }
      }
    }

    // 3. Fallback: Strict Local IPA Grader
    return gradePronunciationLocal(targetText, rec, targetWords);
  }

  function compareWords(spoken, expected) {
    const expWords = normalizeText(expected).split(' ').filter(Boolean);
    const spkWords = normalizeText(spoken).split(' ').filter(Boolean);
    const spkSet = new Set(spkWords);
    const tokens = expWords.map(w => {
      const exact = spkSet.has(w);
      const near = !exact && spkWords.some(sw => editDistance(sw, w) <= Math.max(1, Math.floor(w.length / 4)));
      return { word: w, status: exact ? 'ok' : near ? 'warn' : 'miss' };
    });
    return { pct: similarityPct(spoken, expected), tokens };
  }

  function gradeDictation(input, target) {
    const cleanIn = normalizeText(input);
    const cleanTarget = normalizeText(target);
    return { exact: cleanIn === cleanTarget, pct: similarityPct(cleanIn, cleanTarget), cleanIn, cleanTarget };
  }

  function checkTermUsed(sentence, word) {
    const normSentence = normalizeText(sentence);
    const base = normalizeText(word.replace(/\(.*?\)/g, ''));
    if (!base) return false;
    if (normSentence.includes(base)) return true;
    if (!base.includes(' ') && base.length >= 4) {
      const stem = base.replace(/(e|y)$/, '');
      const re = new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]{0,4}\\b`, 'i');
      return re.test(normSentence);
    }
    return false;
  }

  function runLocalGrammarRules(rawText) {
    let text = String(rawText || '').trim();
    const errors = [];
    if (!text) return { corrected: '', errors };

    const applyRule = (regex, getReplacement, getReason) => {
      text = text.replace(regex, (...args) => {
        const match = args[0];
        const fix = typeof getReplacement === 'function' ? getReplacement(...args) : getReplacement;
        if (fix !== match) {
          errors.push({ wrong: match, fix, reason: typeof getReason === 'function' ? getReason(match, fix) : getReason });
        }
        return fix;
      });
    };

    // Repeated adjacent words (e.g. "the the")
    applyRule(/\b([a-z]+)\s+\1\b/gi, (_m, w) => w, (m, f) => `Lặp từ "${m}" → dùng "${f}".`);

    // Classic Vietnamese learner error: "am/is/are/was/were agree"
    applyRule(/\b(am|is|are|was|were)\s+agree\b/gi, (_m, aux) => {
      const low = aux.toLowerCase();
      if (low === 'is') return 'agrees';
      if (low === 'was' || low === 'were') return 'agreed';
      return 'agree';
    }, (m, f) => `"agree" là động từ thường, không đi với to be ("${m}" → "${f}").`);

    // "a" before vowel sound (skip uni-/use-/one-/eu-)
    applyRule(/\b(a)\s+((?!uni|use|user|useful|usual|euro|one|once)[aeiou][a-z]+)\b/gi, (m, a, next) => {
      return `${a === 'A' ? 'An' : 'an'} ${next}`;
    }, (m, f) => `Trước nguyên âm dùng mạo từ "an" ("${m}" → "${f}").`);

    // "an" before consonant sound (skip silent-h hour/honest/honor/heir)
    applyRule(/\b(an)\s+((?!hour|honest|honor|honour|heir)[bcdfghjklmnpqrstvwxyz][a-z]+)\b/gi, (m, an, next) => {
      return `${an === 'An' ? 'A' : 'a'} ${next}`;
    }, (m, f) => `Trước phụ âm dùng mạo từ "a" ("${m}" → "${f}").`);

    // Plural subject + singular verb
    applyRule(/\b(they|we|you)\s+(is|was|has|doesn't|does not)\b/gi, (_m, subj, v) => {
      const map = { is: 'are', was: 'were', has: 'have', "doesn't": "don't", 'does not': 'do not' };
      return `${subj} ${map[v.toLowerCase()] || v}`;
    }, (m, f) => `Hòa hợp chủ ngữ–động từ ("${m}" → "${f}").`);

    // "I" + wrong auxiliary
    applyRule(/\b(I)\s+(is|are|has|doesn't|does not)\b/g, (_m, subj, v) => {
      const map = { is: 'am', are: 'am', has: 'have', "doesn't": "don't", 'does not': 'do not' };
      return `${subj} ${map[v.toLowerCase()] || v}`;
    }, (m, f) => `Hòa hợp với chủ ngữ "I" ("${m}" → "${f}").`);

    // 3rd-person singular subject + common bare verb (skip questions/modals/infinitives/causatives like "Did he go?", "Let it go")
    const thirdMap = {
      go: 'goes', have: 'has', do: 'does', "don't": "doesn't", 'do not': 'does not',
      make: 'makes', take: 'takes', need: 'needs', want: 'wants', work: 'works',
      sign: 'signs', agree: 'agrees', review: 'reviews', send: 'sends', pay: 'pays',
      confirm: 'confirms', resolve: 'resolves', provide: 'provides', manage: 'manages',
      prepare: 'prepares', submit: 'submits', attend: 'attends', require: 'requires',
      include: 'includes', offer: 'offers', accept: 'accepts', cancel: 'cancels',
      are: 'is', were: 'was'
    };
    const thirdGuardBeforeRe = /\b(?:did|does|do|will|would|can|could|should|must|may|might|to|let|lets|make|makes|made|help|helps|helped)\s+$/i;
    const thirdRe = new RegExp(`\\b(he|she|it)\\s+(${Object.keys(thirdMap).join('|')})\\b`, 'gi');
    applyRule(thirdRe, (match, subj, v, offset, fullStr) => {
      const before = fullStr.slice(Math.max(0, offset - 28), offset);
      if (thirdGuardBeforeRe.test(before)) return match;
      return `${subj} ${thirdMap[v.toLowerCase()] || v}`;
    }, (m, f) => `Chủ ngữ ngôi thứ 3 số ít cần chia động từ ("${m}" → "${f}").`);

    // Modal / do-support followed by past-tense -ed (exclude valid base verbs ending in -ed)
    const VALID_BASE_ED_VERBS = new Set([
      'succeed', 'proceed', 'exceed', 'speed', 'bleed', 'breed', 'embed',
      'shred', 'tread', 'need', 'feed', 'heed', 'seed', 'weed', 'shed', 'fled', 'wed', 'sled'
    ]);
    applyRule(/\b(will|would|can|could|should|must|may|might|did not|didn't|does not|doesn't|do not|don't)\s+([a-z]{3,}ed)\b/gi, (match, aux, verb) => {
      if (VALID_BASE_ED_VERBS.has(verb.toLowerCase())) return match;
      const base = verb.toLowerCase().endsWith('ied') ? `${verb.slice(0, -3)}y` : verb.slice(0, -2);
      return `${aux} ${base}`;
    }, (m, f) => `Sau trợ động từ/động từ khuyết thiếu dùng nguyên thể không "ed" ("${m}" → "${f}").`);

    // Missing article strictly for bare "to office" (never flag "in agreement", "to office supplies", "at company headquarters")
    applyRule(/\b(to)\s+(office)(?=\s*(?:$|[.,!?;:]|(?:and|but|today|tomorrow|yesterday|early|late|every|on|at|by)\b))/gi, (_m, prep, noun) => `${prep} the ${noun}`, (m, f) => `Thiếu mạo từ "the" trước danh từ đếm được ("${m}" → "${f}").`);

    // Coordinated 3rd-person singular verb ("She goes ... and sign" -> "and signs"), skipping modals/infinitives/questions/causatives
    const coordSkipSpanRe = /\b(?:will|would|can|could|should|must|may|might|did|does|didn't|doesn't|let|lets|make|makes|made|help|helps|helped)\b|\bto\s+(?!the\b|a\b|an\b|my\b|your\b|his\b|her\b|our\b|their\b|this\b|that\b|these\b|those\b)[a-z]+\b/i;
    const thirdCoordRe = new RegExp(`(\\b(?:he|she|it)\\b[^.!?]*?\\band\\s+)(${Object.keys(thirdMap).filter(k => !k.includes("'") && !k.includes(' ') && k !== 'are' && k !== 'were').join('|')})\\b`, 'gi');
    applyRule(thirdCoordRe, (match, prefix, v, offset, fullStr) => {
      const before = fullStr.slice(Math.max(0, offset - 28), offset);
      if (thirdGuardBeforeRe.test(before) || coordSkipSpanRe.test(prefix)) return match;
      return `${prefix}${thirdMap[v.toLowerCase()] || v}`;
    }, (m, f) => {
      const fixedV = f.split(/\s+/).pop();
      const origV = m.split(/\s+/).pop();
      return `Động từ nối sau "and" cũng phải chia theo ngôi thứ 3 số ít ("${origV}" → "${fixedV}").`;
    });

    // Capitalize first letter & ending punctuation
    if (/^[a-z]/.test(text)) {
      const fixed = text.charAt(0).toUpperCase() + text.slice(1);
      errors.push({ wrong: text.charAt(0), fix: fixed.charAt(0), reason: 'Cần viết hoa chữ cái đầu câu.' });
      text = fixed;
    }
    if (!/[.!?]$/.test(text)) {
      errors.push({ wrong: '(thiếu dấu câu)', fix: '.', reason: 'Cần kết thúc câu bằng dấu chấm (.), chấm hỏi (?) hoặc chấm than (!).' });
      text = `${text}.`;
    }

    return { corrected: text, errors };
  }

  function translateLtMessageVi(msg, ruleId, categoryId) {
    const m = String(msg || '');
    const r = String(ruleId || '').toUpperCase();
    const c = String(categoryId || '').toUpperCase();
    if (r.includes('EN_A_VS_AN') || /Use 'an'|Use 'a'/i.test(m)) return `Sai mạo từ a/an: ${m}`;
    if (r.includes('SUBJECT_VERB') || r.includes('HE_VERB_AGR') || /agreement|singular|plural/i.test(m)) return `Lỗi hòa hợp chủ ngữ – động từ: ${m}`;
    if (c === 'TYPOS' || r.includes('MORFOLOGIK_RULE')) return `Lỗi chính tả tiếng Anh: ${m}`;
    if (r.includes('UPPERCASE_SENTENCE_START')) return 'Chữ cái đầu câu cần viết hoa.';
    if (c === 'PUNCTUATION') return `Lỗi dấu câu: ${m}`;
    if (c === 'GRAMMAR') return `Lỗi ngữ pháp: ${m}`;
    return m || 'Lỗi ngữ pháp/diễn đạt.';
  }

  async function checkGrammarWithLanguageTool(text) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    if (typeof fetch !== 'function') return null;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
    try {
      const body = new URLSearchParams({ text, language: 'en-US' });
      const res = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) return null;
      const data = await res.json();
      const matches = Array.isArray(data?.matches) ? data.matches : [];
      const relevant = matches.filter(m => {
        const cat = String(m?.rule?.category?.id || '').toUpperCase();
        const rid = String(m?.rule?.id || '').toUpperCase();
        if (cat === 'TYPOGRAPHY' && !rid.includes('PUNCT')) return false;
        if (rid === 'WHITESPACE_RULE') return false;
        return true;
      });

      // Apply replacements from end to start so offsets stay valid
      const sortedDesc = [...relevant].sort((a, b) => (b.offset || 0) - (a.offset || 0));
      let corrected = text;
      const errors = [];
      let lastAppliedStart = Infinity;
      sortedDesc.forEach(m => {
        const off = Number(m.offset);
        const len = Number(m.length);
        const rep = Array.isArray(m.replacements) && m.replacements[0]?.value !== undefined ? String(m.replacements[0].value) : '';
        const wrong = text.slice(off, off + len);
        errors.unshift({
          wrong: wrong || '(thiếu)',
          fix: rep || '(sửa lại)',
          reason: translateLtMessageVi(m.message || m.shortMessage, m.rule?.id, m.rule?.category?.id),
          severity: String(m.rule?.category?.id || '').toUpperCase() === 'GRAMMAR' ? 'major' : 'minor'
        });
        if (rep && off >= 0 && off + len <= lastAppliedStart) {
          corrected = corrected.slice(0, off) + rep + corrected.slice(off + len);
          lastAppliedStart = off;
        }
      });

      if (/^[a-z]/.test(corrected)) {
        corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
      }
      if (corrected && !/[.!?]$/.test(corrected)) {
        errors.push({ wrong: '(thiếu dấu câu)', fix: '.', reason: 'Cần kết thúc câu bằng dấu chấm (.), chấm hỏi (?) hoặc chấm than (!).', severity: 'minor' });
        corrected = `${corrected}.`;
      }

      return { corrected, errors };
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function buildGrammarVerdict(sentence, wordItem, grammarCheck, source) {
    const item = wordItem || { word: '', example: '' };
    const text = String(sentence || '').trim();
    const words = text.split(/\s+/).filter(Boolean);
    const termUsed = item.word ? checkTermUsed(text, item.word) : false;
    const errors = Array.isArray(grammarCheck?.errors) ? grammarCheck.errors : [];
    const correctedUser = String(grammarCheck?.corrected || text).trim();

    if (words.length < 4) {
      let score = Math.min(25, words.length * 5 + (termUsed ? 6 : 0));
      if (!words.length) score = 0;
      const tips = ['Câu quá ngắn (cần tối thiểu 4 từ có chủ ngữ và vị ngữ).'];
      if (item.word && !termUsed) tips.push(`Chưa dùng từ mục tiêu "${item.word}".`);
      if (errors.length) tips.push(`Phát hiện ${errors.length} lỗi: ${errors.map(e => e.reason).join(' ')}`);
      return {
        source,
        score,
        isCorrect: false,
        termUsed,
        cefr: 'A1',
        tone: 'Quá ngắn',
        errors,
        corrected: item.example || correctedUser,
        correctedUser: errors.length ? correctedUser : '',
        exampleRef: item.example || '',
        tip: tips.join(' ')
      };
    }

    if (item.word && !termUsed) {
      const penalty = errors.reduce((acc, e) => acc + (e.severity === 'minor' ? 6 : 10), 0);
      const score = Math.max(10, Math.min(45, (words.length >= 6 ? 40 : 32) - penalty));
      const tips = [`Chưa dùng từ mục tiêu "${item.word}" (tối đa 45%).`];
      if (errors.length) tips.push(`Có ${errors.length} lỗi ngữ pháp/chính tả trong câu bạn viết.`);
      return {
        source,
        score,
        isCorrect: false,
        termUsed: false,
        cefr: score >= 35 ? 'A2' : 'A1',
        tone: 'Thiếu từ mục tiêu',
        errors,
        corrected: errors.length ? correctedUser : (item.example || correctedUser),
        correctedUser: errors.length ? correctedUser : '',
        exampleRef: item.example || '',
        tip: tips.join(' ')
      };
    }

    const baseScore = words.length >= 6 ? 96 : 84;
    const penalty = errors.reduce((acc, e) => acc + (e.severity === 'minor' ? 10 : 18), 0);
    const score = Math.max(15, Math.min(98, baseScore - penalty));
    const isCorrect = errors.length === 0 && words.length >= 4;

    const tips = [];
    if (errors.length > 0) {
      tips.push(`Phát hiện ${errors.length} lỗi ngữ pháp/chính tả — xem câu đã sửa bên trên để điều chỉnh lại.`);
    } else if (words.length < 6) {
      tips.push('Đúng ngữ pháp và đã dùng từ mục tiêu! Có thể mở rộng thêm bối cảnh công sở.');
    } else {
      tips.push('Chuẩn ngữ pháp và vận dụng tốt từ mục tiêu!');
    }

    return {
      source,
      score,
      isCorrect,
      termUsed: true,
      cefr: score >= 88 ? 'B2' : score >= 68 ? 'B1' : 'A2',
      tone: errors.length ? 'Cần sửa ngữ pháp' : 'Công sở (TOEIC)',
      errors,
      corrected: correctedUser,
      correctedUser: errors.length ? correctedUser : '',
      exampleRef: item.example || '',
      tip: tips.join(' ')
    };
  }

  function evaluateSentenceLocally(sentence, wordItem) {
    const localCheck = runLocalGrammarRules(sentence);
    return buildGrammarVerdict(sentence, wordItem, localCheck, 'local-grammar');
  }

  async function evaluateSentenceWithAI(sentence, wordItem) {
    const apiKey = window.ToeicStore?.getState().settings.geminiApiKey?.trim();
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (apiKey && isOnline) {
      const prompt = `You are a strict English TOEIC grammar checker.
Target TOEIC word: "${wordItem.word}" (${wordItem.pos}) - Vietnamese meaning: "${wordItem.meaning}".
Learner's sentence: "${sentence}"
Check ALL grammar, tense, subject-verb agreement, article (a/an/the), preposition, word form, and spelling errors. If there are ANY grammar errors, lower the score accordingly (<=75 for 1 error, <=55 for 2+ errors) and provide the exact grammatically corrected version of the learner's sentence in "corrected".
Return ONLY valid JSON: {"score":<0-100>,"isCorrect":<bool>,"termUsed":<bool>,"cefr":"<A1|A2|B1|B2|C1>","tone":"<short Vietnamese label>","errors":[{"wrong":"...","fix":"...","reason":"concise Vietnamese explanation"}],"corrected":"<exact corrected English sentence>","tip":"<concise Vietnamese feedback>"}`;
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } })
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        const parsed = parseGeminiJson(data?.candidates?.[0]?.content?.parts?.[0]?.text || '');
        if (parsed && Number.isFinite(parsed.score)) {
          const normScore = clamp(Math.round(parsed.score), 0, 100);
          const normErrors = Array.isArray(parsed.errors) ? parsed.errors : [];
          const normTermUsed = typeof parsed.termUsed === 'boolean' ? parsed.termUsed : checkTermUsed(sentence, wordItem?.word || '');
          const normIsCorrect = typeof parsed.isCorrect === 'boolean' ? parsed.isCorrect : (normScore >= 80 && normErrors.length === 0);
          const normCefr = typeof parsed.cefr === 'string' && parsed.cefr.trim()
            ? parsed.cefr.trim()
            : (normScore >= 85 ? 'B2' : normScore >= 65 ? 'B1' : 'A2');
          const normTip = typeof parsed.tip === 'string' ? parsed.tip : '';
          return Object.assign({ source: 'gemini', exampleRef: wordItem?.example || '' }, parsed, {
            score: normScore,
            errors: normErrors,
            termUsed: normTermUsed,
            isCorrect: normIsCorrect,
            cefr: normCefr,
            tip: normTip
          });
        }
      } catch (_) { /* fall through to LanguageTool */ }
      finally {
        if (timer) clearTimeout(timer);
      }
    }

    // Tier 2: Free LanguageTool Public API (do not overwrite valid LanguageTool verdict with local regex rules)
    const ltResult = await checkGrammarWithLanguageTool(String(sentence || '').trim());
    if (ltResult) {
      return buildGrammarVerdict(sentence, wordItem, ltResult, 'languagetool');
    }

    return evaluateSentenceLocally(sentence, wordItem);
  }

  function buildNaturalReadingSentence(item, topicEn, idx, usedSet) {
    if (!item || !item.word) return '';
    const key = String(item.word).trim().toLowerCase();
    const clozeBank = window.TOEIC_CLOZE_BANK && window.TOEIC_CLOZE_BANK[key];
    if (Array.isArray(clozeBank) && clozeBank.length) {
      for (const entry of clozeBank) {
        if (entry && entry.sentence) {
          const filled = entry.sentence.replace(/______/g, item.word.toLowerCase());
          if (!usedSet || !usedSet.has(filled)) {
            if (usedSet) usedSet.add(filled);
            return filled;
          }
        }
      }
    }
    const rawW = String(item.word).trim();
    const lowerW = rawW.charAt(0).toLowerCase() + rawW.slice(1);
    const pos = String(item.pos || '').split(/[,;/|]+/)[0].trim().toLowerCase();

    const pickUnique = (templates) => {
      for (let offset = 0; offset < templates.length; offset++) {
        const candidate = templates[(idx + offset) % templates.length];
        if (!usedSet || !usedSet.has(candidate)) {
          if (usedSet) usedSet.add(candidate);
          return candidate;
        }
      }
      return templates[idx % templates.length];
    };

    if (pos === 'v' || pos === 'phr v' || pos === 'v phr') {
      return pickUnique([
        `Each department is expected to ${lowerW} all pending assignments before Friday afternoon.`,
        `Our project lead asked staff members to ${lowerW} the updated internal records promptly.`,
        `To prevent unnecessary delays, coordinators will ${lowerW} the remaining items during today's review.`,
        `Regional supervisors plan to ${lowerW} key deliverables ahead of next week's client meeting.`,
        `Please remember to ${lowerW} any outstanding requests before submitting the monthly summary.`
      ]);
    }
    if (pos === 'adj') {
      const adjArt = (/^(?:[aeiou]|hon(?:est|or|our)|hour)/i.test(lowerW) && !/^(uni|use|user|useful|usual|euro|one|once)/i.test(lowerW)) ? 'an' : 'a';
      return pickUnique([
        `Management requested ${adjArt} ${lowerW} approach for the upcoming project phase.`,
        `Supervisors noted that ${lowerW} procedures help clients and partners stay fully aligned.`,
        `Please confirm that every ${lowerW} detail is verified before the weekly briefing.`,
        `Recent feedback showed that ${lowerW} scheduling improves coordination across all branches.`,
        `Team leads emphasized maintaining ${lowerW} standards throughout this quarter.`
      ]);
    }
    if (pos === 'adv') {
      return pickUnique([
        `All team members must review the updated guidelines ${lowerW} prior to approval.`,
        `Please submit the revised summary ${lowerW} so the operations desk can finalize the schedule.`,
        `Coordinators should respond ${lowerW} whenever a client requests changes to the timeline.`,
        `Department heads checked the figures ${lowerW} before sharing the quarterly report.`
      ]);
    }
    if (pos === 'prep' || pos === 'conj') {
      return pickUnique([
        `All regional branches updated their daily workflows ${lowerW} the revised corporate policy.`,
        `The operations team adjusted this week's schedule ${lowerW} the latest management notice.`,
        `Staff members completed the quarterly checklist ${lowerW} standard office guidelines.`
      ]);
    }
    return pickUnique([
      `First, every department should carefully review the latest ${lowerW} before the end of this week.`,
      `Our coordinator highlighted the ${lowerW} as a key priority for improving overall efficiency.`,
      `In addition, staff members handling the ${lowerW} are advised to document any updates promptly.`,
      `Finally, please contact the office if you have questions regarding the ${lowerW} ahead of Friday's briefing.`,
      `During the morning meeting, managers confirmed that the ${lowerW} will take effect next Monday.`
    ]);
  }

  function buildSetReadingLocally(setObj, pickedWords) {
    const w = pickedWords || [];
    const topicEn = setObj.titleEn || setObj.title || 'Workplace Updates';
    const usedSentences = new Set();
    const sentences = [
      `Dear Team, please note the following key updates regarding "${topicEn}" for this week.`
    ];
    w.slice(0, 5).forEach((item, idx) => {
      const s = buildNaturalReadingSentence(item, topicEn, idx, usedSentences);
      if (s) sentences.push(s);
    });

    const collectDistractors = (correctItem, offset) => {
      const seenMeanings = new Set([String(correctItem?.meaning || '').trim().toLowerCase()]);
      const picked = [];
      const addFrom = (pool, startIdx) => {
        if (!Array.isArray(pool) || !pool.length) return;
        const len = pool.length;
        for (let i = 0; i < len && picked.length < 3; i++) {
          const cand = pool[(startIdx + i) % len];
          if (!cand || cand.id === correctItem.id) continue;
          const m = String(cand.meaning || '').trim();
          const key = m.toLowerCase();
          if (!m || seenMeanings.has(key)) continue;
          seenMeanings.add(key);
          picked.push(cand);
        }
      };
      addFrom(setObj.words || [], offset);
      if (picked.length < 3 && Array.isArray(window.TOEIC_VOCAB)) {
        addFrom(window.TOEIC_VOCAB, offset * 7);
      }
      return picked;
    };

    const q1Word = w[0];
    const q2Word = w[Math.min(1, w.length - 1)];
    const makeOpts = (correctItem, offset) => {
      const others = collectDistractors(correctItem, offset);
      const list = [correctItem, ...others.slice(0, 3)].filter(Boolean).sort(() => Math.random() - 0.5);
      return { options: list.map(x => x.meaning), answer: list.findIndex(x => x.id === correctItem.id) };
    };
    const questions = [];
    if (q1Word) {
      const q1 = makeOpts(q1Word, 0);
      questions.push({ id: `dyn_q1_${q1Word.id}`, question: `Trong đoạn thông báo trên, từ "${q1Word.word}" mang nghĩa nào sau đây?`, options: q1.options, answer: q1.answer, explanation: `"${q1Word.word}" (${q1Word.pos}) ${q1Word.ipa} = ${q1Word.meaning}.` });
    }
    if (q2Word && q2Word.id !== q1Word?.id) {
      const q2 = makeOpts(q2Word, 2);
      questions.push({ id: `dyn_q2_${q2Word.id}`, question: `Thuật ngữ "${q2Word.word}" trong đoạn thông báo có nghĩa là gì?`, options: q2.options, answer: q2.answer, explanation: `"${q2Word.word}" (${q2Word.pos}) ${q2Word.ipa} = ${q2Word.meaning}.` });
    }
    return { source: 'local', title: `Workplace Memo — ${setObj.title} (${topicEn})`, sentences, glossary: pickedWords, questions };
  }

  return {
    isMicSupported,
    isSecureForPersistentMic,
    releaseMic,
    revokeAudioUrl,
    stopRecording,
    normalizeText,
    similarityPct,
    normalizePhonemeSymbol,
    tokenizeIPA,
    estimateWordIPA: estimateIPA,
    resolvePhraseIPA,
    alignPhonemes,
    recordAndRecognize,
    listenOnce,
    gradePronunciationFromPhonemes,
    gradePronunciationLocal,
    gradePronunciation,
    getPhonemeModelStatus,
    onPhonemeModelStatus,
    initPhonemeModel,
    ensurePhonemeModelReady,
    transcribeAudioToPhonemes,
    _setPhonemeTestHooks,
    compareWords,
    gradeDictation,
    checkTermUsed,
    evaluateSentenceLocally,
    evaluateSentenceWithAI,
    buildSetReadingLocally,
    IPA_COACH
  };
})();
