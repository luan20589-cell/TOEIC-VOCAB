// Unified Loader for all 44 TOEIC PDF Study Sets (2,106 entries) + Additive Phonetic/Collocation/Family Metadata
(function () {
  const chunks = window.TOEIC_PDF_CHUNKS || [];

  // Curated high-yield TOEIC 700-850+ collocations & paraphrases (220+ entries)
  const COLLOCATIONS = {
    'abide by': ['comply with (tuân thủ)', 'adhere to the agreement'],
    'accept': ['accept an invitation', 'accept a job offer'],
    'access': ['gain access to', 'restricted access'],
    'accommodate': ['accommodate 100 guests', 'meet special requests'],
    'accommodation': ['hotel accommodation', 'arrange accommodation'],
    'according to': ['according to the report', 'according to company policy'],
    'account': ['open a checking account', 'settle an account'],
    'accurate': ['accurate figures', 'accurate forecast'],
    'achieve': ['achieve a target', 'achieve sales goals'],
    'acquire': ['acquire a subsidiary', 'obtain approval'],
    'adapt': ['adapt to new technology', 'adapt a novel for film'],
    'address': ['address a concern', 'shipping address'],
    'adjacent': ['adjacent to the station', 'next to / neighboring'],
    'adjust': ['adjust the schedule', 'adjust prices'],
    'admit': ['admit a patient', 'admit an error'],
    'advertise': ['advertise a product', 'advertise a vacancy'],
    'affordable': ['affordable price', 'affordable housing'],
    'agenda': ['on the agenda', 'set the meeting agenda'],
    'agreement': ['sign an agreement', 'reach a mutual agreement'],
    'allocate': ['allocate funds/resources', 'earmark a budget'],
    'allow': ['allow sufficient time', 'allow access to'],
    'alternative': ['viable alternative', 'alternative route'],
    'amendment': ['finalize an amendment', 'contract revision'],
    'amenity': ['hotel amenities', 'complimentary amenities'],
    'analysis': ['conduct an analysis', 'cost-benefit analysis'],
    'analyze': ['analyze market trends', 'analyze financial data'],
    'announce': ['announce a merger', 'officially announce'],
    'annual': ['annual report', 'annual general meeting'],
    'anticipate': ['anticipate delays', 'foresee high demand'],
    'applicant': ['qualified applicant', 'screen applicants'],
    'application': ['submit an application', 'mobile application'],
    'apply': ['apply for a position', 'apply a discount'],
    'appoint': ['appoint a director', 'appoint a committee'],
    'appointment': ['schedule an appointment', 'confirm an appointment'],
    'appraisal': ['performance appraisal', 'annual evaluation'],
    'approach': ['innovative approach', 'approach a deadline'],
    'approval': ['grant final approval', 'subject to approval'],
    'approve': ['approve a budget', 'approve a request'],
    'arrange': ['arrange a meeting', 'arrange transportation'],
    'ascertain': ['ascertain the cause', 'determine / verify'],
    'assess': ['assess the damage', 'assess performance'],
    'asset': ['company assets', 'valuable asset'],
    'assign': ['assign a task', 'assign responsibility'],
    'assist': ['assist customers', 'assist with inquiries'],
    'attach': ['attach a file', 'attach a receipt'],
    'attendance': ['perfect attendance', 'mandatory attendance'],
    'audit': ['conduct an audit', 'financial audit'],
    'authorize': ['authorize a payment', 'grant written approval'],
    'available': ['readily available', 'available upon request'],
    'backup': ['create a backup', 'backup system'],
    'balance': ['outstanding balance', 'work-life balance'],
    'bargain': ['strike a bargain', 'real bargain'],
    'benefit': ['employee benefits', 'mutual benefit'],
    'bill': ['settle a bill', 'utility bill'],
    'board': ['board a flight', 'board of directors'],
    'bonus': ['annual bonus', 'performance bonus'],
    'borrow': ['borrow funds', 'borrow equipment'],
    'brand': ['brand recognition', 'leading brand'],
    'breakdown': ['equipment breakdown', 'cost breakdown'],
    'broadcast': ['live broadcast', 'broadcast an announcement'],
    'budget': ['tight budget', 'within budget'],
    'bulk': ['buy in bulk', 'bulk discount'],
    'calculate': ['calculate expenses', 'calculate the total'],
    'campaign': ['marketing campaign', 'launch a campaign'],
    'cancel': ['cancel a reservation', 'cancel an order'],
    'candidate': ['ideal candidate', 'shortlist candidates'],
    'capacity': ['at full capacity', 'production capacity'],
    'career': ['career advancement', 'pursue a career'],
    'carrier': ['freight carrier', 'major air carrier'],
    'cashier': ['pay the cashier', 'bank cashier'],
    'catering': ['catering service', 'corporate catering'],
    'certificate': ['gift certificate', 'medical certificate'],
    'charge': ['free of charge', 'service charge'],
    'check in': ['check in online', 'check in at the front desk'],
    'check out': ['check out by noon', 'check out the catalog'],
    'claim': ['file an insurance claim', 'baggage claim'],
    'client': ['prospective client', 'retain clients'],
    'collaborate': ['collaborate closely with', 'collaborate on a project'],
    'commute': ['daily commute', 'commute to work'],
    'compatible': ['compatible with', 'backward compatible'],
    'compensate': ['compensate for overtime', 'compensate losses'],
    'compensation': ['workers compensation', 'compensation package'],
    'compile': ['compile a report', 'compile statistics'],
    'complete': ['complete a form', 'complete on schedule'],
    'compliance': ['in compliance with', 'regulatory compliance'],
    'comply': ['comply with regulations', 'abide by safety rules'],
    'compromise': ['reach a compromise', 'compromise quality'],
    'concierge': ['hotel concierge', 'concierge desk'],
    'conducive': ['conducive to productivity', 'favorable for growth'],
    'conduct': ['conduct a survey', 'code of conduct'],
    'conference': ['press conference', 'annual conference'],
    'confidential': ['strictly confidential', 'confidential document'],
    'configure': ['configure settings', 'configure a network'],
    'confirm': ['confirm a reservation', 'verify attendance'],
    'conform to': ['conform to safety standards', 'comply with rules'],
    'consignment': ['inspect a consignment', 'shipment / batch'],
    'consistent': ['consistent quality', 'consistent with policy'],
    'consumer': ['consumer demand', 'consumer protection'],
    'contract': ['sign a contract', 'renew a contract'],
    'coordinate': ['coordinate logistics', 'arrange a schedule'],
    'cost-effective': ['cost-effective solution', 'economical approach'],
    'courier': ['courier service', 'send by courier'],
    'credit': ['line of credit', 'credit limit'],
    'curb': ['curb expenditure', 'restrict / control costs'],
    'customer': ['loyal customer', 'customer satisfaction'],
    'customs': ['clear customs', 'customs declaration'],
    'damage': ['suffer damage', 'prevent damage'],
    'data': ['analyze data', 'back up data'],
    'deadline': ['meet a strict deadline', 'extend the due date'],
    'debt': ['pay off debt', 'outstanding debt'],
    'deduct': ['deduct from salary', 'tax-deductible'],
    'deduction': ['tax deduction', 'payroll deduction'],
    'defect': ['manufacturing defect', 'report a defect'],
    'defective': ['defective item', 'replace defective goods'],
    'delegate': ['delegate tasks to staff', 'assign responsibility'],
    'delay': ['cause a delay', 'without delay'],
    'deliver': ['deliver on time', 'deliver a presentation'],
    'delivery': ['express delivery', 'estimated delivery date'],
    'demand': ['high demand', 'meet demand'],
    'depart': ['depart on schedule', 'depart from Gate 4'],
    'deposit': ['security deposit', 'direct deposit'],
    'designate': ['designate a representative', 'designated area'],
    'destination': ['final destination', 'popular tourist destination'],
    'determine': ['determine the cause', 'determine eligibility'],
    'detour': ['take a detour', 'traffic detour'],
    'develop': ['develop a strategy', 'develop software'],
    'device': ['electronic device', 'mobile device'],
    'diagnosis': ['early diagnosis', 'medical diagnosis'],
    'discharge': ['discharge a patient', 'discharge duties'],
    'discount': ['offer a discount', '20% discount'],
    'discrepancy': ['billing discrepancy', 'mismatch in figures'],
    'dispatch': ['dispatch a replacement', 'priority shipment'],
    'display': ['on display', 'window display'],
    'dispute': ['resolve a dispute', 'billing dispute'],
    'disruption': ['service disruption', 'minimize disruption'],
    'disseminate': ['disseminate information', 'distribute a memo'],
    'distribute': ['distribute flyers', 'distribute evenly'],
    'dividend': ['quarterly dividend', 'pay dividends'],
    'document': ['official document', 'document the process'],
    'dosage': ['recommended dosage', 'exceed the dosage'],
    'download': ['download an attachment', 'free download'],
    'due': ['due date', 'payment is due'],
    'durable': ['durable materials', 'durable goods'],
    'editorial': ['editorial team', 'newspaper editorial'],
    'effective': ['cost-effective', 'take effect / become effective'],
    'efficient': ['energy-efficient', 'efficient workflow'],
    'eligible': ['eligible for reimbursement', 'qualify for benefits'],
    'enclose': ['enclose a check', 'please find enclosed'],
    'endorse': ['endorse a proposal', 'officially support'],
    'enhance': ['enhance productivity', 'enhance customer experience'],
    'enroll': ['enroll in a workshop', 'enroll in a benefits plan'],
    'ensure': ['ensure compliance', 'ensure timely delivery'],
    'entitlement': ['leave entitlement', 'pension entitlement'],
    'equipment': ['safety equipment', 'upgrade equipment'],
    'equity': ['brand equity', 'private equity'],
    'escort': ['security escort', 'escort visitors'],
    'establish': ['establish a branch', 'establish guidelines'],
    'estimate': ['rough estimate', 'cost estimate'],
    'evaluate': ['evaluate performance', 'evaluate options'],
    'exchange': ['exchange rate', 'exchange defective items'],
    'exhibition': ['art exhibition', 'trade exhibition'],
    'expand': ['expand operations', 'expand into new markets'],
    'expedite': ['expedite delivery', 'accelerate the process'],
    'expenditure': ['curb expenditure', 'operating expenses'],
    'expense': ['travel expenses', 'at company expense'],
    'expired': ['expired passport', 'expired coupon'],
    'extension': ['request an extension', 'phone extension'],
    'facilitate': ['facilitate communication', 'facilitate a workshop'],
    'facility': ['manufacturing facility', 'conference facility'],
    'fare': ['airfare / bus fare', 'round-trip fare'],
    'feasible': ['economically feasible', 'viable alternative'],
    'feedback': ['constructive feedback', 'solicit feedback'],
    'fill out': ['fill out a form', 'fill out a survey'],
    'finance': ['corporate finance', 'finance a project'],
    'fluctuate': ['fluctuate seasonally', 'vary / shift'],
    'forecast': ['sales forecast', 'weather forecast'],
    'forward': ['forward an email', 'look forward to'],
    'freight': ['freight charges', 'air freight'],
    'fulfill': ['fulfill an order', 'fulfill requirements'],
    'fund': ['mutual fund', 'raise funds'],
    'guideline': ['follow safety guidelines', 'issue new guidelines'],
    'hamper': ['hamper operations', 'hinder / impede progress'],
    'handle': ['handle complaints', 'handle with care'],
    'headline': ['newspaper headline', 'make headlines'],
    'hire': ['hire new staff', 'newly hired'],
    'host': ['host a conference', 'host city'],
    'identify': ['identify a problem', 'identify potential risks'],
    'immediately': ['take effect immediately', 'respond immediately'],
    'impact': ['financial impact', 'impact sales'],
    'implement': ['implement a policy', 'put into effect'],
    'impose': ['impose a fine', 'impose restrictions'],
    'improve': ['improve efficiency', 'room for improvement'],
    'incentive': ['performance incentive', 'financial bonus'],
    'include': ['tax included', 'include in the agenda'],
    'income': ['net income', 'taxable income'],
    'increase': ['significant increase', 'increase productivity'],
    'inquire': ['inquire about availability', 'inquire within'],
    'inquiry': ['direct inquiries to', 'customer request'],
    'inspect': ['inspect merchandise', 'conduct an inspection'],
    'install': ['install software', 'install equipment'],
    'insurance': ['health insurance', 'insurance coverage'],
    'interest': ['interest rate', 'conflict of interest'],
    'intersection': ['busy intersection', 'at the intersection of'],
    'interview': ['job interview', 'conduct an interview'],
    'inventory': ['conduct an inventory', 'stock on hand'],
    'invest': ['invest in stocks', 'invest heavily in R&D'],
    'invoice': ['issue an invoice', 'settle an invoice'],
    'itemize': ['itemized receipt', 'list expenses in detail'],
    'itinerary': ['travel itinerary', 'plan an itinerary'],
    'launch': ['product launch', 'launch a campaign'],
    'lease': ['sign a lease', 'lease agreement'],
    'liability': ['tax liability', 'legal responsibility'],
    'loan': ['apply for a loan', 'repay a loan'],
    'locate': ['conveniently located', 'locate a file'],
    'loyalty': ['customer loyalty', 'loyalty program'],
    'luggage': ['carry-on luggage', 'lost luggage'],
    'maintain': ['maintain high standards', 'maintain equipment'],
    'maintenance': ['routine maintenance', 'under maintenance'],
    'malfunction': ['system malfunction', 'report a malfunction'],
    'mandatory': ['mandatory safety briefing', 'compulsory / required'],
    'manufacturer': ['leading manufacturer', 'contact the manufacturer'],
    'merchandise': ['return merchandise', 'display merchandise'],
    'merger': ['corporate merger', 'announce a merger'],
    'minimize': ['minimize costs', 'minimize risk'],
    'monitor': ['monitor progress', 'computer monitor'],
    'mortgage': ['mortgage rate', 'apply for a mortgage'],
    'negotiate': ['negotiate contract terms', 'reach a compromise'],
    'network': ['corporate network', 'professional network'],
    'notify': ['notify in advance', 'notify HR'],
    'objective': ['primary objective', 'meet objectives'],
    'obligate': ['legally obligated to', 'bound by contract'],
    'obtain': ['obtain permission', 'obtain a visa'],
    'occupy': ['occupy office space', 'fully occupied'],
    'operate': ['operate machinery', 'operate efficiently'],
    'optimize': ['optimize workflow', 'optimize resources'],
    'order': ['place an order', 'out of order'],
    'outdated': ['outdated software', 'outdated policy'],
    'outcome': ['positive outcome', 'expected outcome'],
    'outstanding': ['outstanding balance', 'unpaid / exceptional'],
    'overcharge': ['overcharge a customer', 'refund an overcharge'],
    'overdue': ['overdue payment', 'past due / late'],
    'overtime': ['work overtime', 'overtime pay'],
    'package': ['benefits package', 'deliver a package'],
    'participant': ['conference participant', 'active participant'],
    'patent': ['file a patent', 'patent pending'],
    'payroll': ['on the payroll', 'payroll department'],
    'pedestrian': ['pedestrian crossing', 'pedestrian zone'],
    'penalty': ['late penalty', 'impose a penalty'],
    'pension': ['pension plan', 'retirement pension'],
    'performance': ['job performance', 'performance review'],
    'persuade': ['persuade clients', 'persuade management'],
    'postpone': ['postpone until further notice', 'defer / reschedule'],
    'potential': ['sales potential', 'potential client'],
    'premises': ['on the premises', 'business premises'],
    'prerequisite': ['prerequisite for promotion', 'essential requirement'],
    'prescription': ['fill a prescription', 'prescription drug'],
    'present': ['present a proposal', 'at present'],
    'preserve': ['preserve artifacts', 'preserve confidentiality'],
    'prevent': ['prevent accidents', 'preventive maintenance'],
    'priority': ['top priority', 'give priority to'],
    'procedure': ['standard procedure', 'safety procedures'],
    'process': ['application process', 'process an order'],
    'profit': ['net profit', 'make a profit'],
    'prohibit': ['strictly prohibited', 'ban / forbid'],
    'project': ['launch a project', 'projected revenue'],
    'promote': ['promote a product', 'get promoted'],
    'promotion': ['sales promotion', 'earn a promotion'],
    'promptly': ['respond promptly', 'remit promptly'],
    'proposal': ['submit a proposal', 'approve a proposal'],
    'prototype': ['test a prototype', 'working prototype'],
    'provision': ['contract provision', 'clause / stipulation'],
    'purchase': ['purchase order', 'make a purchase'],
    'qualification': ['meet qualifications', 'academic qualifications'],
    'quality': ['quality assurance', 'high quality'],
    'quantity': ['bulk quantity', 'in large quantities'],
    'receipt': ['itemized receipt', 'acknowledge receipt'],
    'receive': ['receive confirmation', 'receive a shipment'],
    'reception': ['front reception', 'wedding/welcome reception'],
    'recommend': ['strongly recommend', 'recommend a candidate'],
    'reconcile': ['reconcile bank statements', 'match financial records'],
    'record': ['keep records', 'break a record'],
    'recover': ['recover lost files', 'economic recovery'],
    'recruit': ['recruit talent', 'new recruit'],
    'rectify': ['rectify an error', 'correct / remedy'],
    'reduction': ['cost reduction', 'price reduction'],
    'refill': ['refill a prescription', 'free refill'],
    'refund': ['full refund', 'issue a refund'],
    'register': ['register online', 'cash register'],
    'regulation': ['safety regulations', 'comply with regulations'],
    'reimburse': ['reimburse travel expenses', 'issue a refund'],
    'reject': ['reject an offer', 'reject defective parts'],
    'relevant': ['relevant experience', 'relevant documents'],
    'reliable': ['reliable supplier', 'reliable data'],
    'relocate': ['relocate headquarters', 'move to a new site'],
    'remit': ['remit payment promptly', 'send funds'],
    'remuneration': ['remuneration package', 'fair remuneration'],
    'renew': ['renew a lease', 'renew a subscription'],
    'renovation': ['undergo renovation', 'closed for renovation'],
    'repair': ['under repair', 'repair costs'],
    'replace': ['replace damaged parts', 'replace outdated systems'],
    'replenish': ['replenish stock', 'restock inventory'],
    'reputation': ['solid reputation', 'damage a reputation'],
    'request': ['upon request', 'submit a request'],
    'requirement': ['meet requirements', 'dietary requirement'],
    'reschedule': ['reschedule an appointment', 'reschedule a flight'],
    'research': ['market research', 'conduct research'],
    'reservation': ['make a reservation', 'confirm a reservation'],
    'reserve': ['reserve a conference room', 'cash reserves'],
    'resolve': ['resolve a dispute', 'settle an issue'],
    'resource': ['human resources', 'allocate resources'],
    'retail': ['retail price', 'retail outlet'],
    'retain': ['retain talented staff', 'retain a receipt'],
    'revenue': ['generate revenue', 'annual revenue'],
    'revise': ['revise a budget', 'revised edition'],
    'route': ['delivery route', 'alternative route'],
    'salary': ['competitive salary', 'annual salary'],
    'schedule': ['ahead of schedule', 'on schedule'],
    'scrutiny': ['under close scrutiny', 'thorough inspection'],
    'seminar': ['attend a seminar', 'training seminar'],
    'shipment': ['track a shipment', 'receive a shipment'],
    'shortage': ['staffing shortage', 'scarcity / deficit'],
    'signature': ['authorized signature', 'require a signature'],
    'software': ['install software', 'update software'],
    'solicit': ['solicit client feedback', 'request bids'],
    'specification': ['meet specifications', 'technical specifications'],
    'statement': ['bank statement', 'financial statement'],
    'stipulate': ['stipulate in the contract', 'specify clearly'],
    'stock': ['in stock / out of stock', 'restock inventory'],
    'strategy': ['marketing strategy', 'long-term strategy'],
    'streamline': ['streamline workflow', 'simplify procedures'],
    'submit': ['submit an expense claim', 'turn in a proposal'],
    'subscribe to': ['subscribe to a newsletter', 'subscribe to a service'],
    'sufficient': ['sufficient notice', 'adequate resources'],
    'supplier': ['reliable supplier', 'local supplier'],
    'supply': ['office supplies', 'supply chain'],
    'surplus': ['budget surplus', 'excess inventory'],
    'sustainable': ['sustainable growth', 'environmentally sustainable'],
    'symptom': ['mild symptoms', 'relieve symptoms'],
    'target': ['target audience', 'meet a target'],
    'tax': ['sales tax', 'tax return'],
    'tenant': ['commercial tenant', 'notify tenants'],
    'terminate': ['terminate an agreement', 'end a contract'],
    'timeline': ['project timeline', 'meet a timeline'],
    'tolerance': ['within tolerance', 'zero tolerance'],
    'track': ['track a package', 'on track'],
    'transaction': ['financial transaction', 'complete a transaction'],
    'transfer': ['wire transfer', 'transfer departments'],
    'transport': ['public transport', 'transport goods'],
    'treatment': ['medical treatment', 'preferential treatment'],
    'trend': ['market trend', 'upward trend'],
    'troubleshoot': ['troubleshoot an issue', 'troubleshoot network errors'],
    'update': ['software update', 'update records'],
    'upgrade': ['room upgrade', 'upgrade equipment'],
    'urgent': ['urgent matter', 'urgent delivery'],
    'vacancy': ['job vacancy', 'hotel vacancy'],
    'validate': ['validate a ticket', 'validate data'],
    'vendor': ['approved vendor', 'software vendor'],
    'venue': ['conference venue', 'select a venue'],
    'verify': ['verify credentials', 'confirm accuracy'],
    'viable': ['commercially viable', 'practical / feasible'],
    'warehouse': ['storage warehouse', 'warehouse inventory'],
    'warranty': ['extended warranty', 'under warranty'],
    'wholesale': ['wholesale price', 'buy wholesale'],
    'withdraw': ['withdraw funds / an offer', 'pull out of'],
    'withhold': ['withhold income tax', 'deduct at source'],
    'workforce': ['skilled workforce', 'expand the workforce']
  };

  function buildContextSentence(word, pos, topicEn) {
    const w = word.trim();
    const p = (pos || '').toLowerCase();
    const lower = w.charAt(0).toLowerCase() + w.slice(1);
    let hash = 0;
    for (let i = 0; i < lower.length; i++) hash = ((hash << 5) - hash + lower.charCodeAt(i)) | 0;
    const pick = arr => arr[Math.abs(hash) % arr.length];
    if (p.startsWith('v')) {
      return pick([
        `Our team needs to ${lower} carefully before finalizing the schedule.`,
        `Managers expect staff to ${lower} accurately during peak hours.`,
        `Please make sure to ${lower} everything ahead of Friday's deadline.`
      ]);
    }
    if (p.startsWith('adj')) {
      return pick([
        `This ${lower} detail is important for our quarterly plan.`,
        `The supervisor highlighted ${(/^(?:[aeiou]|hon(?:est|or|our)|hour)/i.test(lower) && !/^(uni|use|user|useful|usual|euro|one|once)/i.test(lower)) ? 'an' : 'a'} ${lower} update in today's memo.`,
        `Clients appreciated the ${lower} approach proposed by our department.`
      ]);
    }
    if (p.startsWith('adv')) {
      return pick([
        `Please review the updated report ${lower} before Friday.`,
        `All staff should check the figures ${lower} prior to approval.`,
        `The coordinator handled the urgent request ${lower} this morning.`
      ]);
    }
    if (p.startsWith('prep')) {
      return pick([
        `The staff updated the schedule ${lower} the latest company policy.`,
        `Operations adjusted the timeline ${lower} recent department guidelines.`
      ]);
    }
    return pick([
      `We discussed the ${lower} during today's department briefing.`,
      `The coordinator reviewed the ${lower} before the afternoon meeting.`,
      `Please confirm the ${lower} with the operations team this week.`
    ]);
  }

  function normalizeSpokenText(word) {
    return String(word || '')
      .replace(/\(([^)]+)\)/g, ' $1 ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizePosKey(rawPos) {
    const p = String(rawPos || '').trim().toLowerCase();
    if (!p) return '';
    if (p === 'phr v' || p === 'v phr') return 'v';
    return p;
  }

  function parsePosList(posStr) {
    return String(posStr || '')
      .split(',')
      .map(s => normalizePosKey(s))
      .filter(Boolean);
  }

  function parseIpaMetadata(ipaStr, posStr) {
    const rawParts = String(ipaStr || '')
      .split(';')
      .map(s => s.trim())
      .filter(Boolean);
    const posList = parsePosList(posStr);
    const ipaByPos = {};
    const ipaVariants = [];
    const untaggedSegments = [];

    rawParts.forEach(part => {
      const tagMatches = [...part.matchAll(/\(([^)]+)\)/g)];
      const cleanIpa = part.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
      if (!cleanIpa) return;
      if (!ipaVariants.includes(cleanIpa)) ipaVariants.push(cleanIpa);

      if (tagMatches.length) {
        tagMatches.forEach(m => {
          m[1].split(/[,/]/).forEach(t => {
            const k = normalizePosKey(t);
            if (k && !ipaByPos[k]) ipaByPos[k] = cleanIpa;
          });
        });
      } else {
        untaggedSegments.push(cleanIpa);
      }
    });

    if (untaggedSegments.length) {
      if (posList.length > 1 && untaggedSegments.length === posList.length) {
        posList.forEach((pKey, idx) => {
          if (!ipaByPos[pKey]) ipaByPos[pKey] = untaggedSegments[idx];
        });
      } else if (posList.length) {
        posList.forEach(pKey => {
          if (!ipaByPos[pKey]) ipaByPos[pKey] = untaggedSegments[0];
        });
      }
    }

    return { ipaByPos, ipaVariants };
  }

  // Strict derivational stemmer: keeps root stem >= 4 chars (or >= 5 for short ambiguous suffixes)
  const STEM_OVERRIDES = {
    appliance: 'applianc',
    department: 'departm',
    experiment: 'experiment',
    experience: 'experienc',
    internal: 'intern_adj',
    terminal: 'terminal_n'
  };

  function deriveStrictStem(rawWord) {
    const w = String(rawWord || '').trim().toLowerCase();
    if (!/^[a-z]{4,}$/.test(w)) return '';
    if (STEM_OVERRIDES[w]) return STEM_OVERRIDES[w];

    const suffixRules = [
      { re: /ization$/, rep: 'iz', min: 4 },
      { re: /isation$/, rep: 'is', min: 4 },
      { re: /ification$/, rep: 'if', min: 4 },
      { re: /ational$/, rep: 'at', min: 4 },
      { re: /fulness$/, rep: '', min: 4 },
      { re: /lessness$/, rep: '', min: 4 },
      { re: /iveness$/, rep: 'iv', min: 4 },
      { re: /ability$/, rep: '', min: 4 },
      { re: /ibility$/, rep: '', min: 4 },
      { re: /ments?$/, rep: '', min: 4 },
      { re: /ness$/, rep: '', min: 4 },
      { re: /ships?$/, rep: '', min: 4 },
      { re: /ations?$/, rep: '', min: 4 },
      { re: /itions?$/, rep: '', min: 5 },
      { re: /utions?$/, rep: 'ut', min: 4 },
      { re: /ances?$/, rep: '', min: 4 },
      { re: /ences?$/, rep: '', min: 4 },
      { re: /ancy$/, rep: '', min: 4 },
      { re: /ency$/, rep: '', min: 4 },
      { re: /ities$/, rep: '', min: 5 },
      { re: /ity$/, rep: '', min: 5 },
      { re: /ables?$/, rep: '', min: 4 },
      { re: /ibles?$/, rep: '', min: 4 },
      { re: /ings?$/, rep: '', min: 4 },
      { re: /ers?$/, rep: '', min: 5 },
      { re: /ors?$/, rep: '', min: 5 },
      { re: /ees?$/, rep: '', min: 5 },
      { re: /ists?$/, rep: '', min: 5 },
      { re: /isms?$/, rep: '', min: 5 },
      { re: /tions?$/, rep: '', min: 5 },
      { re: /sions?$/, rep: '', min: 5 },
      { re: /ives?$/, rep: '', min: 5 },
      { re: /ous$/, rep: '', min: 5 },
      { re: /ful$/, rep: '', min: 4 },
      { re: /less$/, rep: '', min: 4 },
      { re: /ify$/, rep: 'if', min: 4 },
      { re: /ized?$/, rep: 'iz', min: 4 },
      { re: /ised?$/, rep: 'is', min: 4 },
      { re: /ize$/, rep: 'iz', min: 4 },
      { re: /ise$/, rep: 'is', min: 4 },
      { re: /ated$/, rep: 'at', min: 4 },
      { re: /ating$/, rep: 'at', min: 4 },
      { re: /ates?$/, rep: 'at', min: 4 },
      { re: /ied$/, rep: 'i', min: 4 },
      { re: /ies$/, rep: 'i', min: 4 },
      { re: /ed$/, rep: '', min: 5 },
      { re: /ly$/, rep: '', min: 4 },
      { re: /al$/, rep: '', min: 5 }
    ];

    let stem = w;
    for (let pass = 0; pass < 2; pass++) {
      let changed = false;
      for (const rule of suffixRules) {
        if (rule.re.test(stem)) {
          const next = stem.replace(rule.re, rule.rep);
          if (next.length >= rule.min) {
            stem = next;
            changed = true;
            break;
          }
        }
      }
      if (!changed) break;
    }

    // Normalize doubled terminal consonant from suffixing (e.g. cancell -> cancel, shipp -> ship)
    if (stem.length >= 5 && /([bcdfglmnprst])\1$/.test(stem)) {
      stem = stem.slice(0, -1);
    }
    // Strip trailing silent -e only when stem remains >= 5 chars (e.g. advertise -> advertis, approve -> approv)
    if (stem.length >= 6 && stem.endsWith('e')) {
      stem = stem.slice(0, -1);
    }
    // Normalize consonant + y -> consonant + i when stem >= 5 (e.g. comply -> compli)
    if (stem.length >= 5 && /[^aeiou]y$/.test(stem)) {
      stem = stem.slice(0, -1) + 'i';
    }

    return stem.length >= 4 ? stem : '';
  }

  // Authoritative Cambridge/Oxford US vs UK IPA Exception Table & Phonological Converter
  const US_UK_EXCEPTIONS = {
    // Signature dictionary US/UK divergences
    'schedule': { us: '/ˈskedʒ.uːl/', uk: '/ˈʃedʒ.uːl/' },
    'reschedule': { us: '/ˌriːˈskedʒ.uːl/', uk: '/ˌriːˈʃedʒ.uːl/' },
    'advertisement': { us: '/ˌæd.vɚˈtaɪz.mənt/', uk: '/ədˈvɜː.tɪs.mənt/' },
    'clerk': { us: '/klɜːrk/', uk: '/klɑːk/' },
    'leisure': { us: '/ˈliː.ʒɚ/', uk: '/ˈleʒ.ə/' },
    'laboratory': { us: '/ˈlæb.rə.tɔːr.i/', uk: '/ləˈbɒr.ə.tər.i/' },
    'route': { us: '/ruːt/; /raʊt/', uk: '/ruːt/' },
    'inquiry': { us: '/ˈɪn.kwə.ri/', uk: '/ɪnˈkwaɪə.ri/' },
    'inquiries': { us: '/ˈɪn.kwə.riz/', uk: '/ɪnˈkwaɪə.riz/' },
    'brochure': { us: '/broʊˈʃʊr/', uk: '/ˈbrəʊ.ʃə/' },
    'privacy': { us: '/ˈpraɪ.və.si/', uk: '/ˈprɪv.ə.si/' },
    'status': { us: '/ˈsteɪ.t̬əs/', uk: '/ˈsteɪ.təs/' },
    'mobile': { us: '/ˈmoʊ.bəl/', uk: '/ˈməʊ.baɪl/' },
    'direct': { us: '/dəˈrekt/', uk: '/daɪˈrekt/' },
    'direction': { us: '/dəˈrek.ʃən/', uk: '/daɪˈrek.ʃən/' },
    'director': { us: '/dəˈrek.tɚ/', uk: '/daɪˈrek.tə/' },
    'directory': { us: '/dəˈrek.tɚ.i/', uk: '/daɪˈrek.tər.i/' },
    'finance': { us: '/ˈfaɪ.næns/', uk: '/ˈfaɪ.næns/; /fɪˈnæns/' },
    'financial': { us: '/fəˈnæn.ʃəl/', uk: '/faɪˈnæn.ʃəl/' },
    'patent': { us: '/ˈpæt.ənt/', uk: '/ˈpeɪ.tənt/' },
    'process': { us: '/ˈprɑː.ses/', uk: '/ˈprəʊ.ses/' },
    'data': { us: '/ˈdeɪ.t̬ə/', uk: '/ˈdeɪ.tə/' },
    'address': { us: '/ˈæd.res/ (n); /əˈdres/ (v)', uk: '/əˈdres/ (n, v)' },
    'address|n': { us: '/ˈæd.res/', uk: '/əˈdres/' },
    'address|v': { us: '/əˈdres/', uk: '/əˈdres/' },
    'research': { us: '/ˈriː.sɜːrtʃ/ (n); /rɪˈsɜːrtʃ/ (v)', uk: '/rɪˈsɜːtʃ/ (n, v)' },
    'research|n': { us: '/ˈriː.sɜːrtʃ/', uk: '/rɪˈsɜːtʃ/' },
    'research|v': { us: '/rɪˈsɜːrtʃ/', uk: '/rɪˈsɜːtʃ/' },
    'detail': { us: '/dɪˈteɪl/; /ˈdiː.teɪl/', uk: '/ˈdiː.teɪl/' },
    'details': { us: '/dɪˈteɪlz/; /ˈdiː.teɪlz/', uk: '/ˈdiː.teɪlz/' },
    // TRAP-BATH (/æ/ -> /ɑː/ in RP)
    'staff': { us: '/stæf/', uk: '/stɑːf/' },
    'staffing': { us: '/ˈstæf.ɪŋ/', uk: '/ˈstɑː.fɪŋ/' },
    'draft': { us: '/dræft/', uk: '/drɑːft/' },
    'craft': { us: '/kræft/', uk: '/krɑːft/' },
    'grant': { us: '/ɡrænt/', uk: '/ɡrɑːnt/' },
    'plant': { us: '/plænt/', uk: '/plɑːnt/' },
    'branch': { us: '/bræntʃ/', uk: '/brɑːntʃ/' },
    'chance': { us: '/tʃæns/', uk: '/tʃɑːns/' },
    'advance': { us: '/ədˈvæns/', uk: '/ədˈvɑːns/' },
    'advanced': { us: '/ədˈvænst/', uk: '/ədˈvɑːnst/' },
    'advancement': { us: '/ədˈvæns.mənt/', uk: '/ədˈvɑːns.mənt/' },
    'enhance': { us: '/ɪnˈhæns/', uk: '/ɪnˈhɑːns/' },
    'glance': { us: '/ɡlæns/', uk: '/ɡlɑːns/' },
    'dance': { us: '/dæns/', uk: '/dɑːns/' },
    'answer': { us: '/ˈæn.sɚ/', uk: '/ˈɑːn.sə/' },
    'sample': { us: '/ˈsæm.pəl/', uk: '/ˈsɑːm.pəl/' },
    'example': { us: '/ɪɡˈzæm.pəl/', uk: '/ɪɡˈzɑːm.pəl/' },
    'command': { us: '/kəˈmænd/', uk: '/kəˈmɑːnd/' },
    'demand': { us: '/dɪˈmænd/', uk: '/dɪˈmɑːnd/' },
    'advantage': { us: '/ədˈvæn.t̬ɪdʒ/', uk: '/ədˈvɑːn.tɪdʒ/' },
    'after': { us: '/ˈæf.tɚ/', uk: '/ˈɑːf.tə/' },
    'afternoon': { us: '/ˌæf.tɚˈnuːn/', uk: '/ˌɑːf.təˈnuːn/' },
    'half': { us: '/hæf/', uk: '/hɑːf/' },
    'behalf': { us: '/bɪˈhæf/', uk: '/bɪˈhɑːf/' },
    'master': { us: '/ˈmæs.tɚ/', uk: '/ˈmɑː.stə/' },
    'disaster': { us: '/dɪˈzæs.tɚ/', uk: '/dɪˈzɑː.stə/' },
    'forecast': { us: '/ˈfɔːr.kæst/', uk: '/ˈfɔː.kɑːst/' },
    'broadcast': { us: '/ˈbrɔːd.kæst/', uk: '/ˈbrɔːd.kɑːst/' },
    'contrast': { us: '/ˈkɑːn.træst/ (n); /kənˈtræst/ (v)', uk: '/ˈkɒn.trɑːst/ (n); /kənˈtrɑːst/ (v)' },
    'contrast|n': { us: '/ˈkɑːn.træst/', uk: '/ˈkɒn.trɑːst/' },
    'contrast|v': { us: '/kənˈtræst/', uk: '/kənˈtrɑːst/' },
    'fast': { us: '/fæst/', uk: '/fɑːst/' },
    'last': { us: '/læst/', uk: '/lɑːst/' },
    'past': { us: '/pæst/', uk: '/pɑːst/' },
    'pass': { us: '/pæs/', uk: '/pɑːs/' },
    'passport': { us: '/ˈpæs.pɔːrt/', uk: '/ˈpɑːs.pɔːt/' },
    'passenger': { us: '/ˈpæs.ən.dʒɚ/', uk: '/ˈpæs.ən.dʒə/' },
    'class': { us: '/klæs/', uk: '/klɑːs/' },
    'glass': { us: '/ɡlæs/', uk: '/ɡlɑːs/' },
    'task': { us: '/tæsk/', uk: '/tɑːsk/' },
    'ask': { us: '/æsk/', uk: '/ɑːsk/' },
    'bath': { us: '/bæθ/', uk: '/bɑːθ/' },
    'path': { us: '/pæθ/', uk: '/pɑːθ/' },
    'castle': { us: '/ˈkæs.əl/', uk: '/ˈkɑː.səl/' },
    'basket': { us: '/ˈbæs.kɪt/', uk: '/ˈbɑː.skɪt/' },
    'mask': { us: '/mæsk/', uk: '/mɑːsk/' },
    'graph': { us: '/ɡræf/', uk: '/ɡrɑːf/' },
    'paragraph': { us: '/ˈper.ə.ɡræf/', uk: '/ˈpær.ə.ɡrɑːf/' },
    'photograph': { us: '/ˈfoʊ.t̬ə.ɡræf/', uk: '/ˈfəʊ.tə.ɡrɑːf/' },
    // Yod-retention in RP (/uː/ -> /juː/ after /t, d, n/)
    'new': { us: '/nuː/', uk: '/njuː/' },
    'news': { us: '/nuːz/', uk: '/njuːz/' },
    'newspaper': { us: '/ˈnuːz.peɪ.pɚ/', uk: '/ˈnjuːz.peɪ.pə/' },
    'newsletter': { us: '/ˈnuːz.let̬.ɚ/', uk: '/ˈnjuːz.let.ə/' },
    'due': { us: '/duː/', uk: '/djuː/' },
    'overdue': { us: '/ˌoʊ.vɚˈduː/', uk: '/ˌəʊ.vəˈdjuː/' },
    'duty': { us: '/ˈduː.t̬i/', uk: '/ˈdjuː.ti/' },
    'student': { us: '/ˈstuː.dənt/', uk: '/ˈstjuː.dənt/' },
    'studio': { us: '/ˈstuː.di.oʊ/', uk: '/ˈstjuː.di.əʊ/' },
    'tube': { us: '/tuːb/', uk: '/tjuːb/' },
    'tune': { us: '/tuːn/', uk: '/tjuːn/' },
    'opportunity': { us: '/ˌɑː.pɚˈtuː.nə.t̬i/', uk: '/ˌɒp.əˈtjuː.nə.ti/' },
    'tuesday': { us: '/ˈtuːz.deɪ/', uk: '/ˈtjuːz.deɪ/' },
    'reduce': { us: '/rɪˈduːs/', uk: '/rɪˈdjuːs/' },
    'produce': { us: '/prəˈduːs/ (v); /ˈproʊ.duːs/ (n)', uk: '/prəˈdjuːs/ (v); /ˈprɒd.juːs/ (n)' },
    'produce|v': { us: '/prəˈduːs/', uk: '/prəˈdjuːs/' },
    'produce|n': { us: '/ˈproʊ.duːs/', uk: '/ˈprɒd.juːs/' },
    'introduce': { us: '/ˌɪn.trəˈduːs/', uk: '/ˌɪn.trəˈdjuːs/' },
    'revenue': { us: '/ˈrev.ə.nuː/', uk: '/ˈrev.ə.njuː/' },
    'avenue': { us: '/ˈæv.ə.nuː/', uk: '/ˈæv.ə.njuː/' },
    'venue': { us: '/ˈven.juː/', uk: '/ˈven.juː/' },
    'attitude': { us: '/ˈæt̬.ə.tuːd/', uk: '/ˈæt.ɪ.tjuːd/' },
    'institute': { us: '/ˈɪn.stə.tuːt/', uk: '/ˈɪn.stɪ.tjuːt/' },
    'institution': { us: '/ˌɪn.stəˈtuː.ʃən/', uk: '/ˌɪn.stɪˈtjuː.ʃən/' },
    'substitute': { us: '/ˈsʌb.stə.tuːt/', uk: '/ˈsʌb.stɪ.tjuːt/' },
    'duplicate': { us: '/ˈduː.plə.kət/ (n, adj); /ˈduː.plə.keɪt/ (v)', uk: '/ˈdjuː.plɪ.kət/ (n, adj); /ˈdjuː.plɪ.keɪt/ (v)' },
    'numerous': { us: '/ˈnuː.mɚ.əs/', uk: '/ˈnjuː.mə.rəs/' },
    'nutrition': { us: '/nuˈtrɪʃ.ən/', uk: '/njuːˈtrɪʃ.ən/' },
    'neutral': { us: '/ˈnuː.trəl/', uk: '/ˈnjuː.trəl/' },
    'nuclear': { us: '/ˈnuː.kli.ɚ/', uk: '/ˈnjuː.klɪə/' },
    'assume': { us: '/əˈsuːm/', uk: '/əˈsjuːm/' },
    'consume': { us: '/kənˈsuːm/', uk: '/kənˈsjuːm/' },
    'consumer': { us: '/kənˈsuː.mɚ/', uk: '/kənˈsjuː.mə/' },
    'resume|v': { us: '/rɪˈzuːm/', uk: '/rɪˈzjuːm/' },
    'resume|n': { us: '/ˈrez.ə.meɪ/', uk: '/ˈrez.juː.meɪ/' },
    'résumé': { us: '/ˈrez.ə.meɪ/', uk: '/ˈrez.juː.meɪ/' },
    'during': { us: '/ˈdʊr.ɪŋ/', uk: '/ˈdjʊə.rɪŋ/' },
    'durable': { us: '/ˈdʊr.ə.bəl/', uk: '/ˈdjʊə.rə.bəl/' },
    // -ile words, French loans & classic lexical US/UK differences
    'agile': { us: '/ˈædʒ.əl/', uk: '/ˈædʒ.aɪl/' },
    'hostile': { us: '/ˈhɑː.stəl/', uk: '/ˈhɒs.taɪl/' },
    'fragile': { us: '/ˈfrædʒ.əl/', uk: '/ˈfrædʒ.aɪl/' },
    'fertile': { us: '/ˈfɜːr.t̬əl/', uk: '/ˈfɜː.taɪl/' },
    'versatile': { us: '/ˈvɜːr.sə.t̬əl/', uk: '/ˈvɜː.sə.taɪl/' },
    'missile': { us: '/ˈmɪs.əl/', uk: '/ˈmɪs.aɪl/' },
    'garage': { us: '/ɡəˈrɑːʒ/', uk: '/ˈɡær.ɑːʒ/' },
    'ballet': { us: '/bæˈleɪ/', uk: '/ˈbæl.eɪ/' },
    'buffet': { us: '/bəˈfeɪ/', uk: '/ˈbʊf.eɪ/' },
    'cafe': { us: '/kæˈfeɪ/', uk: '/ˈkæf.eɪ/' },
    'café': { us: '/kæˈfeɪ/', uk: '/ˈkæf.eɪ/' },
    'debris': { us: '/dəˈbriː/', uk: '/ˈdeb.riː/' },
    'premiere': { us: '/prɪˈmɪr/', uk: '/ˈprem.i.eə/' },
    'premier': { us: '/prɪˈmɪr/', uk: '/ˈprem.i.ə/' },
    'massage': { us: '/məˈsɑːʒ/', uk: '/ˈmæs.ɑːʒ/' },
    'salon': { us: '/səˈlɑːn/', uk: '/ˈsæl.ɒn/' },
    'vitamin': { us: '/ˈvaɪ.t̬ə.mɪn/', uk: '/ˈvɪt.ə.mɪn/' },
    'tomato': { us: '/təˈmeɪ.t̬oʊ/', uk: '/təˈmɑː.təʊ/' },
    'vase': { us: '/veɪs/', uk: '/vɑːz/' },
    'herb': { us: '/ɜːrb/', uk: '/hɜːb/' },
    'either': { us: '/ˈiː.ðɚ/', uk: '/ˈaɪ.ðə/' },
    'neither': { us: '/ˈnaɪ.ðɚ/', uk: '/ˈnaɪ.ðə/' },
    'lever': { us: '/ˈlev.ɚ/', uk: '/ˈliː.və/' },
    'zebra': { us: '/ˈziː.brə/', uk: '/ˈzeb.rə/' },
    'area': { us: '/ˈer.i.ə/', uk: '/ˈeə.ri.ə/' },
    'various': { us: '/ˈver.i.əs/', uk: '/ˈveə.ri.əs/' },
    'vary': { us: '/ˈver.i/', uk: '/ˈveə.ri/' },
    'warranty': { us: '/ˈwɔːr.ən.t̬i/', uk: '/ˈwɒr.ən.ti/' },
    'quarantine': { us: '/ˈkwɔːr.ən.tiːn/', uk: '/ˈkwɒr.ən.tiːn/' },
    'authority': { us: '/əˈθɔːr.ə.t̬i/', uk: '/ɔːˈθɒr.ə.ti/' },
    'majority': { us: '/məˈdʒɔːr.ə.t̬i/', uk: '/məˈdʒɒr.ə.ti/' },
    'priority': { us: '/praɪˈɔːr.ə.t̬i/', uk: '/praɪˈɒr.ə.ti/' },
    'corridor': { us: '/ˈkɔːr.ə.dɔːr/', uk: '/ˈkɒr.ɪ.dɔː/' },
    'foreign': { us: '/ˈfɔːr.ən/', uk: '/ˈfɒr.ən/' },
    'forest': { us: '/ˈfɔːr.ɪst/', uk: '/ˈfɒr.ɪst/' },
    'origin': { us: '/ˈɔːr.ə.dʒɪn/', uk: '/ˈɒr.ɪ.dʒɪn/' },
    'orange': { us: '/ˈɔːr.ɪndʒ/', uk: '/ˈɒr.ɪndʒ/' },
    'borrow': { us: '/ˈbɑːr.oʊ/', uk: '/ˈbɒr.əʊ/' },
    'tomorrow': { us: '/təˈmɑːr.oʊ/', uk: '/təˈmɒr.əʊ/' },
    'sorry': { us: '/ˈsɑːr.i/', uk: '/ˈsɒr.i/' },
    'economic': { us: '/ˌiː.kəˈnɑː.mɪk/', uk: '/ˌek.əˈnɒm.ɪk/' },
    'economy': { us: '/iˈkɑː.nə.mi/', uk: '/ɪˈkɒn.ə.mi/' },
    'water': { us: '/ˈwɑː.t̬ɚ/', uk: '/ˈwɔː.tə/' },
    'secretary': { us: '/ˈsek.rə.ter.i/', uk: '/ˈsek.rə.tər.i/' },
    'necessary': { us: '/ˈnes.ə.ser.i/', uk: '/ˈnes.ə.sər.i/' },
    'temporary': { us: '/ˈtem.pə.rer.i/', uk: '/ˈtem.pər.ər.i/' },
    'category': { us: '/ˈkæt̬.ə.ɡɔːr.i/', uk: '/ˈkæt.ə.ɡər.i/' },
    'inventory': { us: '/ˈɪn.vən.tɔːr.i/', uk: '/ˈɪn.vən.tər.i/' },
    'mandatory': { us: '/ˈmæn.də.tɔːr.i/', uk: '/ˈmæn.də.tər.i/' },
    'territory': { us: '/ˈter.ə.tɔːr.i/', uk: '/ˈter.ɪ.tər.i/' },
    'itinerary': { us: '/aɪˈtɪn.ə.rer.i/', uk: '/aɪˈtɪn.ər.ər.i/' },
    'dictionary': { us: '/ˈdɪk.ʃə.ner.i/', uk: '/ˈdɪk.ʃən.ər.i/' },
    'stationary': { us: '/ˈsteɪ.ʃə.ner.i/', uk: '/ˈsteɪ.ʃən.ər.i/' },
    'stationery': { us: '/ˈsteɪ.ʃə.ner.i/', uk: '/ˈsteɪ.ʃən.ər.i/' },
    'complimentary': { us: '/ˌkɑːm.pləˈmen.t̬ɚ.i/', uk: '/ˌkɒm.plɪˈmen.tər.i/' },
    'subsidiary': { us: '/səbˈsɪd.i.er.i/', uk: '/səbˈsɪd.i.ər.i/' },
    'beneficiary': { us: '/ˌben.əˈfɪʃ.i.er.i/', uk: '/ˌben.əˈfɪʃ.ər.i/' },
    'documentary': { us: '/ˌdɑː.kjəˈmen.t̬ɚ.i/', uk: '/ˌdɒk.jəˈmen.tər.i/' },
    'supervisory': { us: '/ˈsuː.pɚ.vaɪ.zɚ.i/', uk: '/ˌsuː.pəˈvaɪ.zər.i/' },
    'regulatory': { us: '/ˈreɡ.jə.lə.tɔːr.i/', uk: '/ˈreɡ.jə.lə.tər.i/' },
    'satisfactory': { us: '/ˌsæt̬.ɪsˈfæk.tɚ.i/', uk: '/ˌsæt.ɪsˈfæk.tər.i/' },
    'currency': { us: '/ˈkɜːr.ən.si/', uk: '/ˈkʌr.ən.si/' },
    'current': { us: '/ˈkɜːr.ənt/', uk: '/ˈkʌr.ənt/' },
    'currently': { us: '/ˈkɜːr.ənt.li/', uk: '/ˈkʌr.ənt.li/' },
    'hurry': { us: '/ˈhɜːr.i/', uk: '/ˈhʌr.i/' },
    'worry': { us: '/ˈwɜːr.i/', uk: '/ˈwʌr.i/' },
    'courage': { us: '/ˈkɜːr.ɪdʒ/', uk: '/ˈkʌr.ɪdʒ/' },
    'encourage': { us: '/ɪnˈkɜːr.ɪdʒ/', uk: '/ɪnˈkʌr.ɪdʒ/' },
    'flourish': { us: '/ˈflɜːr.ɪʃ/', uk: '/ˈflʌr.ɪʃ/' },
    'nourish': { us: '/ˈnɜːr.ɪʃ/', uk: '/ˈnʌr.ɪʃ/' },
    'occurrence': { us: '/əˈkɜːr.əns/', uk: '/əˈkʌr.əns/' },
    'assurance': { us: '/əˈʃʊr.əns/', uk: '/əˈʃʊə.rəns/' },
    'insurance': { us: '/ɪnˈʃʊr.əns/', uk: '/ɪnˈʃʊə.rəns/' },
    'security': { us: '/səˈkjʊr.ə.t̬i/', uk: '/sɪˈkjʊə.rə.ti/' },
    'clearance': { us: '/ˈklɪr.əns/', uk: '/ˈklɪə.rəns/' },
    'appearance': { us: '/əˈpɪr.əns/', uk: '/əˈpɪə.rəns/' },
    'conference': { us: '/ˈkɑːn.fɚ.əns/', uk: '/ˈkɒn.fər.əns/' },
    'reference': { us: '/ˈref.ɚ.əns/', uk: '/ˈref.ər.əns/' },
    'difference': { us: '/ˈdɪf.ɚ.əns/', uk: '/ˈdɪf.ər.əns/' },
    'preference': { us: '/ˈpref.ɚ.əns/', uk: '/ˈpref.ər.əns/' },
    'interest': { us: '/ˈɪn.trɪst/', uk: '/ˈɪn.trəst/' },
    'temperature': { us: '/ˈtem.pɚ.ə.tʃɚ/', uk: '/ˈtem.prə.tʃə/' },
    'literature': { us: '/ˈlɪt̬.ɚ.ə.tʃɚ/', uk: '/ˈlɪt.rə.tʃə/' }
  };

  const IPA_VOWEL_CHARS = 'aeiouæɑɒɔəɛɜɪʊʌ';
  const NEXT_NOT_VOWEL_RE = `(?![.ˈˌː]*(?:[${IPA_VOWEL_CHARS}]))`;

  function stripSlashes(s) {
    return String(s || '').trim().replace(/^\/+|\/+$/g, '').trim();
  }

  function wrapSlashes(s) {
    const clean = stripSlashes(s);
    return clean ? `/${clean}/` : '';
  }

  function lookupExceptionPair(rawWord, rawPos) {
    const w = String(rawWord || '').trim().toLowerCase();
    if (!w) return null;
    const posList = parsePosList(rawPos);
    if (posList.length === 1 && US_UK_EXCEPTIONS[`${w}|${posList[0]}`]) {
      return US_UK_EXCEPTIONS[`${w}|${posList[0]}`];
    }
    if (US_UK_EXCEPTIONS[w]) {
      return US_UK_EXCEPTIONS[w];
    }
    return null;
  }

  function spellingAllowsLotVowel(wordText) {
    const low = String(wordText || '').trim().toLowerCase();
    if (!low) return true;
    // PALM / FATHER words keep /ɑː/ in RP rather than shortening to /ɒ/
    if (/\b(?:father|calm|palm|balm|psalm|almond|spa|drama|plaza|pajama|pyjama|lava|java|safari|tsunami|mirage|garage|massage|corsage|camouflage|sabotage|barrage|collage|montage|entourage|melange|kebab|khaki|salami|spaghetti|avocado|bravo|macho|taco|guacamole)\b/.test(low)) {
      return false;
    }
    // Spelling must contain 'o' or 'wa'/'qua'/'au'/'ow' to represent the LOT set
    return /o|wa|qua|au/.test(low);
  }

  function convertSingleUsCoreToUk(core, wordHint) {
    let s = String(core || '').trim();
    if (!s) return '';

    // 1. Normalize rhotic symbols and alveolar flap (/t̬/ -> /t/)
    s = s
      .replace(/t̬|ɾ/g, 't')
      .replace(/d̬/g, 'd')
      .replace(/ɹ/g, 'r')
      .replace(/ɝː?/g, 'ɜːr')
      .replace(/ɚ/g, 'ər');

    // 2. GOAT diphthong (/oʊ/ -> /əʊ/)
    s = s.replace(/oʊ/g, 'əʊ');

    // 3. Protect START (/ɑːr/ before consonant/end) with a placeholder so LOT conversion doesn't touch it
    const START_MARK = '\uE001';
    s = s.replace(new RegExp(`ɑː?r${NEXT_NOT_VOWEL_RE}`, 'g'), START_MARK);

    // 4. Non-rhotic RP coda/pre-consonantal /r/
    s = s.replace(new RegExp(`aɪər${NEXT_NOT_VOWEL_RE}`, 'g'), 'aɪə');
    s = s.replace(new RegExp(`aʊər${NEXT_NOT_VOWEL_RE}`, 'g'), 'aʊə');
    s = s.replace(new RegExp(`ɪr${NEXT_NOT_VOWEL_RE}`, 'g'), 'ɪə');
    s = s.replace(new RegExp(`[eɛ]r${NEXT_NOT_VOWEL_RE}`, 'g'), 'eə');
    s = s.replace(new RegExp(`ʊr${NEXT_NOT_VOWEL_RE}`, 'g'), 'ʊə');
    s = s.replace(new RegExp(`ɔː?r${NEXT_NOT_VOWEL_RE}`, 'g'), 'ɔː');
    s = s.replace(new RegExp(`ɜː?r${NEXT_NOT_VOWEL_RE}`, 'g'), 'ɜː');
    s = s.replace(new RegExp(`ər${NEXT_NOT_VOWEL_RE}`, 'g'), 'ə');

    // 5. LOT vowel (/ɑː/ -> /ɒ/) when spelling indicates LOT rather than PALM/FATHER
    if (spellingAllowsLotVowel(wordHint)) {
      s = s.replace(/ɑː/g, 'ɒ');
    }

    // 6. Restore protected START vowel (/ɑː/)
    s = s.replace(new RegExp(START_MARK, 'g'), 'ɑː');

    // 7. Tidy RP-style /ɛ/ -> /e/ (Cambridge/Oxford standard)
    s = s.replace(/ɛ/g, 'e');

    return s;
  }

  function usIpaToUk(ipaUS, word, pos) {
    const raw = String(ipaUS || '').trim();
    const exc = lookupExceptionPair(word, pos);
    if (exc && exc.uk) return exc.uk;
    if (!raw) return '';

    const segments = raw.split(';').map(s => s.trim()).filter(Boolean);
    const wordTokens = normalizeSpokenText(word).split(/\s+/).filter(Boolean);

    const converted = segments.map(seg => {
      const tagMatches = seg.match(/\s*\([^)]*\)/g) || [];
      const trailingTag = tagMatches.join('');
      const cleanCore = stripSlashes(seg.replace(/\s*\([^)]*\)/g, '').trim());
      if (!cleanCore) return seg;

      // Multi-word phrase: check component exceptions word-by-word when token count matches
      const ipaChunks = cleanCore.split(/\s+/).filter(Boolean);
      let ukCore = '';
      if (wordTokens.length > 1 && ipaChunks.length === wordTokens.length) {
        ukCore = ipaChunks.map((chunk, idx) => {
          const wTok = wordTokens[idx].replace(/^[^a-zA-ZÀ-ÿ]+|[^a-zA-ZÀ-ÿ]+$/g, '');
          const tokExc = lookupExceptionPair(wTok, '');
          if (tokExc && tokExc.uk) {
            return stripSlashes(tokExc.uk.split(';')[0].replace(/\s*\([^)]*\)/g, '').trim());
          }
          return convertSingleUsCoreToUk(chunk, wTok);
        }).join(' ');
      } else {
        ukCore = convertSingleUsCoreToUk(cleanCore, word);
      }

      return `/${ukCore}/${trailingTag}`;
    });

    return converted.join('; ');
  }

  function convertSingleUkCoreToUs(core, wordHint) {
    let s = String(core || '').trim();
    if (!s) return '';
    const low = String(wordHint || '').trim().toLowerCase();

    s = s
      .replace(/əʊ/g, 'oʊ')
      .replace(/ɒ/g, 'ɑː')
      .replace(/(^|[^a])ɪə(?!r)/g, '$1ɪr')
      .replace(/eə(?!r)/g, 'er')
      .replace(/(^|[^a])ʊə(?!r)/g, '$1ʊr')
      .replace(/ɜː(?!r)/g, 'ɜːr');

    // Restore rhotic /r/ for single-word -ar/-or/-er spellings (never apply across multi-word sentences)
    if (!/\s/.test(low)) {
      if (/ar/.test(low)) {
        s = s.replace(/ɑː(?!r)/g, 'ɑːr');
      }
      if (/or|our|oar|oor|war|quar/.test(low)) {
        const withoutSuffixOr = low.replace(/ors?$/, '');
        const hasNonRhoticAwAu = /^(?:au|aw)/.test(low) || (/(?:au|aw|ough)/.test(withoutSuffixOr) && !/or|our|oar|oor|war|quar/.test(withoutSuffixOr));
        const hasNonRhoticAl = /all|alk|al(?:$|[^a-z])/.test(low);
        if (hasNonRhoticAwAu) {
          if (/or|our|oar|oor|war|quar/.test(withoutSuffixOr)) {
            s = s.replace(/ɔː(?!r|l)/g, 'ɔːr');
          }
        } else if (hasNonRhoticAl) {
          s = s.replace(/ɔː(?!r|l)/g, 'ɔːr');
        } else {
          s = s.replace(/ɔː(?!r)/g, 'ɔːr');
        }
      }
      if (/(?:er|or|ar|ure|re)s?$/.test(low)) {
        s = s.replace(/ə(z?)$/, 'ɚ$1');
      }
    }
    return s;
  }

  function ukIpaToUs(ipaUK, word, pos) {
    const raw = String(ipaUK || '').trim();
    const exc = lookupExceptionPair(word, pos);
    if (exc && exc.us) return exc.us;
    if (!raw) return '';

    const segments = raw.split(';').map(s => s.trim()).filter(Boolean);
    return segments.map(seg => {
      const tagMatches = seg.match(/\s*\([^)]*\)/g) || [];
      const trailingTag = tagMatches.join('');
      const cleanCore = stripSlashes(seg.replace(/\s*\([^)]*\)/g, '').trim());
      if (!cleanCore) return seg;
      return `/${convertSingleUkCoreToUs(cleanCore, word)}/${trailingTag}`;
    }).join('; ');
  }

  function isLikelyUkIpa(ipaStr) {
    const s = String(ipaStr || '');
    return /ɒ|əʊ|(?:^|[^a])ɪə(?![rɹ])|eə(?![rɹ])|(?:^|[^a])ʊə(?![rɹ])|ɜː(?![rɹ])/.test(s);
  }

  function resolvePair(word, pos, rawIpaUs, rawIpaUk) {
    const exc = lookupExceptionPair(word, pos);
    const inUs = String(rawIpaUs || '').trim();
    const inUk = String(rawIpaUk || '').trim();

    if (inUs && inUk) {
      const normUs = inUs.includes('/') ? inUs : wrapSlashes(inUs);
      const normUk = inUk.includes('/') ? inUk : wrapSlashes(inUk);
      if (normUs === normUk) {
        if (exc) {
          return { ipaUS: exc.us, ipaUK: exc.uk };
        }
        if (isLikelyUkIpa(normUs)) {
          return { ipaUS: ukIpaToUs(normUs, word, pos), ipaUK: normUk };
        }
        return { ipaUS: normUs, ipaUK: usIpaToUk(normUs, word, pos) };
      }
      return { ipaUS: normUs, ipaUK: normUk };
    }

    if (exc) {
      return {
        ipaUS: inUs ? (inUs.includes('/') ? inUs : wrapSlashes(inUs)) : exc.us,
        ipaUK: inUk ? (inUk.includes('/') ? inUk : wrapSlashes(inUk)) : exc.uk
      };
    }

    if (inUs && !inUk) {
      const normUs = inUs.includes('/') ? inUs : wrapSlashes(inUs);
      if (isLikelyUkIpa(normUs)) {
        return { ipaUS: ukIpaToUs(normUs, word, pos), ipaUK: normUs };
      }
      return { ipaUS: normUs, ipaUK: usIpaToUk(normUs, word, pos) };
    }

    if (!inUs && inUk) {
      const normUk = inUk.includes('/') ? inUk : wrapSlashes(inUk);
      return { ipaUS: ukIpaToUs(normUk, word, pos), ipaUK: normUk };
    }

    // Both empty: check catalog or fallback phonetic estimator if loaded
    const wLow = String(word || '').trim().toLowerCase();
    const cat = Array.isArray(window.TOEIC_VOCAB)
      ? window.TOEIC_VOCAB.find(item => String(item.word || '').trim().toLowerCase() === wLow)
      : null;
    if (cat && (cat.ipaUS || cat.ipa)) {
      return {
        ipaUS: cat.ipaUS || cat.ipa,
        ipaUK: cat.ipaUK || usIpaToUk(cat.ipaUS || cat.ipa, word, pos)
      };
    }

    if (window.ToeicTTS && typeof window.ToeicTTS.resolveTargetIPA === 'function') {
      const fromTts = window.ToeicTTS.resolveTargetIPA(word, pos, '');
      if (fromTts) {
        return { ipaUS: fromTts, ipaUK: usIpaToUk(fromTts, word, pos) };
      }
    }

    if (window.ToeicAI && typeof window.ToeicAI.estimateWordIPA === 'function') {
      const tokens = normalizeSpokenText(word).split(/\s+/).filter(Boolean);
      const est = tokens.map(t => stripSlashes(window.ToeicAI.estimateWordIPA(t))).filter(Boolean).join(' ');
      if (est) {
        const wrapped = wrapSlashes(est);
        return { ipaUS: wrapped, ipaUK: usIpaToUk(wrapped, word, pos) };
      }
    }

    return { ipaUS: '', ipaUK: '' };
  }

  window.ToeicIPA = {
    US_UK_EXCEPTIONS,
    usIpaToUk,
    ukIpaToUs,
    resolvePair,
    isLikelyUkIpa
  };

  const sets = [];
  const allWords = [];

  chunks.forEach((chunk, sIdx) => {
    const setWords = chunk.words.map((row, wIdx) => {
      const id = `${chunk.id}_w${String(wIdx + 1).padStart(3, '0')}`;
      const word = row[0];
      const pos = row[1];
      const ipa = row[2];
      const { ipaByPos, ipaVariants } = parseIpaMetadata(ipa, pos);
      const wordKey = String(word || '').trim().toLowerCase();
      const collocations = COLLOCATIONS[wordKey] ? COLLOCATIONS[wordKey].slice() : [];
      const excPair = lookupExceptionPair(word, pos);
      const ipaUS = excPair && excPair.us && !ipa.includes(';') ? excPair.us : ipa;
      const ipaUK = usIpaToUk(ipaUS, word, pos);

      const item = {
        id,
        setId: chunk.id,
        topic: `${chunk.title} (${chunk.titleEn})`,
        topicVi: chunk.title,
        topicEn: chunk.titleEn,
        category: chunk.category,
        word,
        pos,
        ipa,
        ipaUS,
        ipaUK,
        meaning: row[3],
        example: row[4] || buildContextSentence(word, pos, chunk.titleEn),
        spokenText: normalizeSpokenText(word),
        ipaByPos,
        ipaVariants,
        collocations,
        familyIds: []
      };
      allWords.push(item);
      return item;
    });

    sets.push({
      id: chunk.id,
      index: sIdx + 1,
      title: chunk.title,
      titleEn: chunk.titleEn,
      category: chunk.category,
      count: setWords.length,
      words: setWords
    });
  });

  // Build strict word-family index across all 2,106 words
  const stemIndex = Object.create(null);
  allWords.forEach(item => {
    const stem = deriveStrictStem(item.word);
    if (!stem) return;
    if (!stemIndex[stem]) stemIndex[stem] = [];
    stemIndex[stem].push(item);
  });

  allWords.forEach(item => {
    const stem = deriveStrictStem(item.word);
    if (!stem) return;
    const peers = stemIndex[stem] || [];
    const selfLower = item.word.trim().toLowerCase();
    const seenWords = new Set([selfLower]);
    const familyIds = [];
    for (const peer of peers) {
      const peerLower = peer.word.trim().toLowerCase();
      if (seenWords.has(peerLower)) continue;
      seenWords.add(peerLower);
      familyIds.push(peer.id);
      if (familyIds.length >= 6) break;
    }
    item.familyIds = familyIds;
  });

  window.TOEIC_SETS = sets;
  window.TOEIC_VOCAB = allWords;
  window.TOEIC_COLLOCATIONS = COLLOCATIONS;
})();
