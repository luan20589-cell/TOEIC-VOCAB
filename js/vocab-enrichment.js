// TOEIC VOCAB — Curated Enrichment Datasets & Context/Collocation/Word-Family Question Builders
(function () {
  const CONFUSABLE_PAIRS = [
    {
      id: 'conf_01',
      category: 'grammar',
      items: [
        { word: 'Affect', pos: 'v', ipa: '/əˈfekt/', meaning: 'Ảnh hưởng, tác động đến', example: 'The shipping delay will affect our delivery schedule.' },
        { word: 'Effect', pos: 'n', ipa: '/ɪˈfekt/', meaning: 'Tác động, hiệu quả, kết quả', example: 'The new policy had an immediate effect on sales.' }
      ],
      tip: 'Affect thường là động từ (tác động); Effect thường là danh từ (hiệu ứng/kết quả).',
      quiz: [
        { stem: 'The weather may ______ our outdoor event.', answer: 0, explain: 'Sau modal "may" cần động từ nguyên mẫu "affect".' },
        { stem: 'We studied the long-term ______ of the price cut.', answer: 1, explain: 'Sau tính từ "long-term" cần danh từ "effect".' }
      ]
    },
    {
      id: 'conf_02',
      category: 'meaning',
      items: [
        { word: 'Compliment', pos: 'n, v', ipa: '/ˈkɑːm.plə.mənt/', meaning: 'Lời khen ngợi; khen ngợi', example: 'The client paid us a compliment on our prompt service.' },
        { word: 'Complement', pos: 'n, v', ipa: '/ˈkɑːm.plə.ment/', meaning: 'Phần bổ sung; bổ sung hoàn thiện', example: 'This training module complements the onboarding manual.' }
      ],
      tip: 'Compliment (chữ i) = khen ngợi; Complement (chữ e) = bổ sung cho hoàn chỉnh (complete).',
      quiz: [
        { stem: 'The new software will ______ our existing accounting system.', answer: 1, explain: 'Cần động từ mang nghĩa bổ trợ, hoàn thiện: "complement".' },
        { stem: 'She received a warm ______ from the regional director.', answer: 0, explain: 'Cần danh từ mang nghĩa lời khen: "compliment".' }
      ]
    },
    {
      id: 'conf_03',
      category: 'form',
      items: [
        { word: 'Stationary', pos: 'adj', ipa: '/ˈsteɪ.ʃə.ner.i/', meaning: 'Đứng yên, cố định, không di chuyển', example: 'Keep the forklift stationary while loading cargo.' },
        { word: 'Stationery', pos: 'n', ipa: '/ˈsteɪ.ʃə.ner.i/', meaning: 'Văn phòng phẩm (giấy, bút, phong bì)', example: 'Please order more office stationery before Friday.' }
      ],
      tip: 'StationAry (A) = đứng yên (stay); StationEry (E) = văn phòng phẩm (envelope/paper).',
      quiz: [
        { stem: 'Our company logo is printed on all official ______.', answer: 1, explain: 'Sau tính từ "official" cần danh từ "stationery" (văn phòng phẩm).' },
        { stem: 'The traffic remained ______ for twenty minutes due to roadwork.', answer: 0, explain: 'Sau động từ nối "remained" cần tính từ "stationary" (đứng yên).' }
      ]
    },
    {
      id: 'conf_04',
      category: 'meaning',
      items: [
        { word: 'Principal', pos: 'adj, n', ipa: '/ˈprɪn.sə.pəl/', meaning: 'Chính, chủ yếu (adj); tiền gốc / hiệu trưởng (n)', example: 'The principal reason for the delay was customs clearance.' },
        { word: 'Principle', pos: 'n', ipa: '/ˈprɪn.sə.pəl/', meaning: 'Nguyên tắc, quy tắc đạo đức', example: 'Our firm operates on the principle of transparency.' }
      ],
      tip: 'PrinciPal = chính/chủ yếu hoặc tiền gốc (chỉ danh/tính); PrinciplE = nguyên tắc (chỉ danh từ).',
      quiz: [
        { stem: 'Honesty is a core ______ of our corporate culture.', answer: 1, explain: '"Core ______" mang nghĩa nguyên tắc cốt lõi -> "principle".' },
        { stem: 'Our ______ objective this quarter is cost reduction.', answer: 0, explain: 'Đứng trước danh từ "objective" cần tính từ "principal" (chính, chủ yếu).' }
      ]
    },
    {
      id: 'conf_05',
      category: 'meaning',
      items: [
        { word: 'Ensure', pos: 'v', ipa: '/ɪnˈʃʊr/', meaning: 'Đảm bảo, chắc chắn rằng', example: 'Double-check the figures to ensure accuracy.' },
        { word: 'Insure', pos: 'v', ipa: '/ɪnˈʃʊr/', meaning: 'Mua/cấp bảo hiểm cho', example: 'We insure all international shipments against damage.' },
        { word: 'Assure', pos: 'v', ipa: '/əˈʃʊr/', meaning: 'Cam đoan, trấn an ai đó', example: 'I can assure you that the order will arrive on time.' }
      ],
      tip: 'Ensure + sự việc (đảm bảo); Insure + tài sản/rủi ro (bảo hiểm); Assure + người (cam đoan với ai).',
      quiz: [
        { stem: 'Please inspect the package to ______ that nothing is missing.', answer: 0, explain: 'Đảm bảo một sự việc xảy ra -> "ensure".' },
        { stem: 'The manager tried to ______ the clients that the issue was resolved.', answer: 2, explain: 'Theo sau là tân ngữ chỉ người "the clients" -> "assure".' }
      ]
    },
    {
      id: 'conf_06',
      category: 'meaning',
      items: [
        { word: 'Economic', pos: 'adj', ipa: '/ˌiː.kəˈnɑː.mɪk/', meaning: 'Thuộc về kinh tế', example: 'The report analyzes recent economic growth.' },
        { word: 'Economical', pos: 'adj', ipa: '/ˌiː.kəˈnɑː.mɪ.kəl/', meaning: 'Tiết kiệm, ít tốn kém', example: 'Hybrid vehicles are more economical to operate.' }
      ],
      tip: 'Economic = liên quan đến nền kinh tế; Economical = tiết kiệm chi phí/nhiên liệu.',
      quiz: [
        { stem: 'Switching to LED lighting is a more ______ option for the warehouse.', answer: 1, explain: 'Mang nghĩa tiết kiệm chi phí -> "economical".' },
        { stem: 'Global ______ conditions affected export demand.', answer: 0, explain: 'Nói về điều kiện kinh tế -> "economic".' }
      ]
    },
    {
      id: 'conf_07',
      category: 'meaning',
      items: [
        { word: 'Continual', pos: 'adj', ipa: '/kənˈtɪn.ju.əl/', meaning: 'Liên tiếp, lặp đi lặp lại (có ngắt quãng)', example: 'Continual interruptions slowed down the assembly line.' },
        { word: 'Continuous', pos: 'adj', ipa: '/kənˈtɪn.ju.əs/', meaning: 'Liên tục không ngừng nghỉ (không gián đoạn)', example: 'The server requires continuous power supply.' }
      ],
      tip: 'Continual = xảy ra lặp đi lặp lại nhiều lần; Continuous = liền mạch không ngắt quãng.',
      quiz: [
        { stem: 'The manufacturing line runs in ______ operation 24 hours a day.', answer: 1, explain: 'Hoạt động liên tục không ngừng -> "continuous".' },
        { stem: '______ software glitches frustrated the support team all week.', answer: 0, explain: 'Lỗi xảy ra lặp đi lặp lại -> "continual".' }
      ]
    },
    {
      id: 'conf_08',
      category: 'meaning',
      items: [
        { word: 'Sensitive', pos: 'adj', ipa: '/ˈsen.sə.t̬ɪv/', meaning: 'Nhạy cảm, dễ bị tổn thương / bảo mật cao', example: 'Handle sensitive financial data with extreme care.' },
        { word: 'Sensible', pos: 'adj', ipa: '/ˈsen.sə.bəl/', meaning: 'Hợp lý, khôn ngoan, thực tế', example: 'Delaying expansion until Q3 is a sensible decision.' }
      ],
      tip: 'Sensitive = nhạy cảm, dễ bị tác động; Sensible = hợp lý, sáng suốt.',
      quiz: [
        { stem: 'Backing up files daily is a ______ precaution for any business.', answer: 1, explain: 'Biện pháp hợp lý, khôn ngoan -> "sensible".' },
        { stem: 'Employees must not share ______ client information.', answer: 0, explain: 'Thông tin nhạy cảm/bảo mật -> "sensitive".' }
      ]
    },
    {
      id: 'conf_09',
      category: 'grammar',
      items: [
        { word: 'Advice', pos: 'n', ipa: '/ədˈvaɪs/', meaning: 'Lời khuyên (danh từ không đếm được)', example: 'We followed the legal advisor’s advice.' },
        { word: 'Advise', pos: 'v', ipa: '/ədˈvaɪz/', meaning: 'Khuyên bảo, tư vấn', example: 'Consultants advise management on tax strategy.' }
      ],
      tip: 'AdviCe (c = /s/) là danh từ không đếm được (không dùng "an advice"); AdviSe (s = /z/) là động từ.',
      quiz: [
        { stem: 'We strongly ______ passengers to arrive two hours early.', answer: 1, explain: 'Vị trí động từ chính sau chủ ngữ "We" -> "advise".' },
        { stem: 'Thank you for your practical ______ on the contract.', answer: 0, explain: 'Sau tính từ "practical" cần danh từ -> "advice".' }
      ]
    },
    {
      id: 'conf_10',
      category: 'form',
      items: [
        { word: 'Adapt', pos: 'v', ipa: '/əˈdæpt/', meaning: 'Thích nghi; điều chỉnh cho phù hợp', example: 'Staff adapted quickly to the new CRM platform.' },
        { word: 'Adopt', pos: 'v', ipa: '/əˈdɑːpt/', meaning: 'Áp dụng, thông qua (chính sách/phương pháp)', example: 'The board voted to adopt the revised budget.' }
      ],
      tip: 'Adapt (to) = thích nghi / điều chỉnh; Adopt + chính sách/công nghệ = áp dụng, tiếp nhận.',
      quiz: [
        { stem: 'Our division decided to ______ a paperless billing workflow.', answer: 1, explain: 'Áp dụng một quy trình mới -> "adopt".' },
        { stem: 'Retailers must ______ to changing consumer preferences.', answer: 0, explain: 'Thích nghi với ("______ to") -> "adapt".' }
      ]
    },
    {
      id: 'conf_11',
      category: 'meaning',
      items: [
        { word: 'Personnel', pos: 'n', ipa: '/ˌpɜːr.səˈnel/', meaning: 'Nhân sự, đội ngũ cán bộ (tập hợp)', example: 'All authorized personnel must wear ID badges.' },
        { word: 'Personal', pos: 'adj', ipa: '/ˈpɜːr.sən.əl/', meaning: 'Cá nhân, riêng tư', example: 'Do not store personal files on company servers.' }
      ],
      tip: 'PersonnEl (nhấn âm 3) = nhân sự (danh từ); PersonAl (nhấn âm 1) = thuộc cá nhân (tính từ).',
      quiz: [
        { stem: 'The ______ department handles hiring and payroll.', answer: 0, explain: 'Phòng nhân sự -> "Personnel department".' },
        { stem: 'Please keep your ______ belongings in the locker.', answer: 1, explain: 'Đồ dùng cá nhân -> "personal belongings".' }
      ]
    },
    {
      id: 'conf_12',
      category: 'form',
      items: [
        { word: 'Expand', pos: 'v', ipa: '/ɪkˈspænd/', meaning: 'Mở rộng (quy mô, thị trường)', example: 'The firm plans to expand into Southeast Asia.' },
        { word: 'Expend', pos: 'v', ipa: '/ɪkˈspend/', meaning: 'Chi tiêu, tiêu tốn (tiền, công sức)', example: 'We expended considerable resources on R&D.' }
      ],
      tip: 'ExpAnd = mở rộng (A = area/quy mô); ExpEnd = chi tiêu (E = expense).',
      quiz: [
        { stem: 'Opening three new branches will ______ our regional presence.', answer: 0, explain: 'Mở rộng sự hiện diện -> "expand".' },
        { stem: 'Do not ______ the entire budget in the first quarter.', answer: 1, explain: 'Tiêu hết ngân sách -> "expend".' }
      ]
    },
    {
      id: 'conf_13',
      category: 'meaning',
      items: [
        { word: 'Former', pos: 'adj', ipa: '/ˈfɔːr.mər/', meaning: 'Trước đây, cựu; cái đứng trước', example: 'Our former supervisor now leads the Tokyo office.' },
        { word: 'Formal', pos: 'adj', ipa: '/ˈfɔːr.məl/', meaning: 'Trang trọng, chính thức', example: 'Please submit a formal complaint in writing.' }
      ],
      tip: 'Former = cũ/trước đây (former CEO); Formal = chính thức/trang trọng (formal attire/request).',
      quiz: [
        { stem: 'A ______ agreement must be signed by both parties.', answer: 1, explain: 'Thỏa thuận chính thức -> "formal".' },
        { stem: 'Ms. Tran is a ______ manager of our logistics division.', answer: 0, explain: 'Cựu quản lý -> "former".' }
      ]
    },
    {
      id: 'conf_14',
      category: 'form',
      items: [
        { word: 'Access', pos: 'n, v', ipa: '/ˈæk.ses/', meaning: 'Quyền truy cập; truy cập vào', example: 'Only managers have access to payroll records.' },
        { word: 'Assess', pos: 'v', ipa: '/əˈses/', meaning: 'Đánh giá, thẩm định', example: 'Inspectors will assess the damage tomorrow.' },
        { word: 'Excess', pos: 'n, adj', ipa: '/ɪkˈses/', meaning: 'Sự dư thừa, vượt mức; thừa', example: 'Check-in staff charge a fee for excess baggage.' }
      ],
      tip: 'Access = tiếp cận/truy cập; Assess = đánh giá; Excess = vượt quá/dư thừa.',
      quiz: [
        { stem: 'Auditors will ______ the company’s financial performance.', answer: 1, explain: 'Đánh giá hiệu quả tài chính -> "assess".' },
        { stem: 'We donated the ______ inventory to local charities.', answer: 2, explain: 'Hàng tồn kho dư thừa -> "excess".' }
      ]
    },
    {
      id: 'conf_15',
      category: 'form',
      items: [
        { word: 'Eligible', pos: 'adj', ipa: '/ˈel.ɪ.dʒə.bəl/', meaning: 'Đủ điều kiện, đủ tiêu chuẩn', example: 'Full-time staff are eligible for health benefits.' },
        { word: 'Illegible', pos: 'adj', ipa: '/ɪˈledʒ.ə.bəl/', meaning: 'Khó đọc, không thể đọc được (chữ viết)', example: 'The handwritten receipt was completely illegible.' }
      ],
      tip: 'Eligible (for) = đủ tư cách/điều kiện; Illegible = chữ viết mờ/không đọc nổi.',
      quiz: [
        { stem: 'Customers who spend over $100 are ______ for free shipping.', answer: 0, explain: '"______ for" mang nghĩa đủ điều kiện hưởng -> "eligible".' },
        { stem: 'Please type the form because handwritten entries are often ______.', answer: 1, explain: 'Chữ viết tay khó đọc -> "illegible".' }
      ]
    },
    {
      id: 'conf_16',
      category: 'meaning',
      items: [
        { word: 'Prospective', pos: 'adj', ipa: '/prəˈspek.tɪv/', meaning: 'Tiềm năng, tương lai (ứng viên/khách hàng)', example: 'We invited prospective clients to the product demo.' },
        { word: 'Perspective', pos: 'n', ipa: '/pərˈspek.tɪv/', meaning: 'Góc nhìn, quan điểm', example: 'From a financial perspective, the merger makes sense.' }
      ],
      tip: 'PrOspective = tiềm năng (tính từ đứng trước clients/candidates); PErspective = góc nhìn (danh từ).',
      quiz: [
        { stem: 'Human Resources interviewed five ______ candidates today.', answer: 0, explain: 'Ứng viên tiềm năng -> "prospective".' },
        { stem: 'The survey gave us a fresh ______ on customer habits.', answer: 1, explain: 'Góc nhìn mới -> "perspective".' }
      ]
    },
    {
      id: 'conf_17',
      category: 'form',
      items: [
        { word: 'Proceed', pos: 'v', ipa: '/prəˈsiːd/', meaning: 'Tiến hành, tiếp tục', example: 'Let us proceed to the next item on the agenda.' },
        { word: 'Precede', pos: 'v', ipa: '/prɪˈsiːd/', meaning: 'Đi trước, xảy ra trước', example: 'A brief welcome speech will precede the keynote.' }
      ],
      tip: 'PrOceed = tiến hành tiếp; PrEcede (pre = trước) = diễn ra trước.',
      quiz: [
        { stem: 'Once approved, the contractors may ______ with the renovation.', answer: 0, explain: '"______ with" = tiến hành -> "proceed".' },
        { stem: 'Safety training must ______ any hands-on factory work.', answer: 1, explain: 'Diễn ra trước -> "precede".' }
      ]
    },
    {
      id: 'conf_18',
      category: 'grammar',
      items: [
        { word: 'Beside', pos: 'prep', ipa: '/bɪˈsaɪd/', meaning: 'Bên cạnh (vị trí)', example: 'The printer is located beside the supply closet.' },
        { word: 'Besides', pos: 'prep, adv', ipa: '/bɪˈsaɪdz/', meaning: 'Ngoài ra, bên cạnh đó', example: 'Besides lowering costs, automation improves accuracy.' }
      ],
      tip: 'Beside = ngay cạnh (vị trí); Besides (có s) = ngoài ra / hơn nữa.',
      quiz: [
        { stem: 'Please place the visitor sign-in sheet ______ the reception desk.', answer: 0, explain: 'Chỉ vị trí bên cạnh quầy lễ tân -> "beside".' },
        { stem: '______, the vendor offers a two-year warranty.', answer: 1, explain: 'Liên từ trạng ngữ nghĩa "Ngoài ra" -> "Besides".' }
      ]
    },
    {
      id: 'conf_19',
      category: 'grammar',
      items: [
        { word: 'Late', pos: 'adj, adv', ipa: '/leɪt/', meaning: 'Muộn, trễ', example: 'The shipment arrived two days late.' },
        { word: 'Lately', pos: 'adv', ipa: '/ˈleɪt.li/', meaning: 'Gần đây, dạo này (thường đi với hiện tại hoàn thành)', example: 'Sales have risen steadily lately.' }
      ],
      tip: 'Late = trễ giờ/muộn; Lately = gần đây (= recently, dùng với thì hoàn thành).',
      quiz: [
        { stem: 'Have you noticed any network delays ______?', answer: 1, explain: 'Đi với thì hiện tại hoàn thành nghĩa "gần đây" -> "lately".' },
        { stem: 'A late fee applies if payment is received ______.', answer: 0, explain: 'Nhận thanh toán trễ hạn -> "late".' }
      ]
    },
    {
      id: 'conf_20',
      category: 'grammar',
      items: [
        { word: 'Hard', pos: 'adj, adv', ipa: '/hɑːrd/', meaning: 'Chăm chỉ; khó khăn; cứng', example: 'The engineering team worked hard to meet the deadline.' },
        { word: 'Hardly', pos: 'adv', ipa: '/ˈhɑːrd.li/', meaning: 'Hầu như không (mang nghĩa phủ định)', example: 'There is hardly any space left in the warehouse.' }
      ],
      tip: 'Hard = chăm chỉ/vất vả; Hardly = hầu như không (không phải "một cách chăm chỉ"!).',
      quiz: [
        { stem: 'Because of the noise, we could ______ hear the speaker.', answer: 1, explain: 'Hầu như không thể nghe thấy -> "hardly".' },
        { stem: 'Everyone worked ______ to prepare for the trade show.', answer: 0, explain: 'Làm việc chăm chỉ -> "worked hard".' }
      ]
    },
    {
      id: 'conf_21',
      category: 'grammar',
      items: [
        { word: 'Raise', pos: 'v, n', ipa: '/reɪz/', meaning: 'Nâng lên, tăng lên (ngoại động từ + O); sự tăng lương (n)', example: 'The supplier raised prices by five percent.' },
        { word: 'Rise', pos: 'v, n', ipa: '/raɪz/', meaning: 'Tăng lên, mọc lên (nội động từ, không có O); sự gia tăng', example: 'Operating costs continue to rise.' }
      ],
      tip: 'Raise + tân ngữ (raise funds/prices); Rise không cần tân ngữ (prices rise).',
      quiz: [
        { stem: 'Fuel expenses are expected to ______ next month.', answer: 1, explain: 'Không có tân ngữ theo sau -> nội động từ "rise".' },
        { stem: 'The board agreed to ______ the annual travel allowance.', answer: 0, explain: 'Có tân ngữ "the annual travel allowance" -> ngoại động từ "raise".' }
      ]
    },
    {
      id: 'conf_22',
      category: 'meaning',
      items: [
        { word: 'Acquire', pos: 'v', ipa: '/əˈkwaɪər/', meaning: 'Mua lại, thu được, đạt được', example: 'The corporation acquired a smaller logistics firm.' },
        { word: 'Require', pos: 'v', ipa: '/rɪˈkwaɪər/', meaning: 'Yêu cầu, đòi hỏi', example: 'This role requires five years of management experience.' },
        { word: 'Inquire', pos: 'v', ipa: '/ɪnˈkwaɪər/', meaning: 'Hỏi thăm, yêu cầu thông tin', example: 'Several buyers inquired about bulk pricing.' }
      ],
      tip: 'Acquire = mua lại/đạt được; Require = yêu cầu/cần; Inquire (about) = hỏi thông tin.',
      quiz: [
        { stem: 'Our safety regulations ______ all visitors to sign in at security.', answer: 1, explain: 'Động từ chia theo chủ ngữ số nhiều "regulations" mang nghĩa "yêu cầu" -> "require".' },
        { stem: 'Please ______ at the front desk regarding shuttle times.', answer: 2, explain: 'Hỏi thông tin ("______ regarding") -> "inquire".' }
      ]
    },
    {
      id: 'conf_23',
      category: 'meaning',
      items: [
        { word: 'Respectful', pos: 'adj', ipa: '/rɪˈspekt.fəl/', meaning: 'Tỏ ra tôn trọng, lễ phép', example: 'Maintain a respectful tone in client emails.' },
        { word: 'Respective', pos: 'adj', ipa: '/rɪˈspek.tɪv/', meaning: 'Tương ứng, riêng từng người/bộ phận', example: 'Managers returned to their respective departments.' },
        { word: 'Respectable', pos: 'adj', ipa: '/rɪˈspek.tə.bəl/', meaning: 'Đáng kính trọng; khá tốt (số lượng/kết quả)', example: 'The branch achieved a respectable profit margin.' }
      ],
      tip: 'Respectful = lịch sự/tôn trọng; Respective = tương ứng của từng bên; Respectable = đáng nể/khá tốt.',
      quiz: [
        { stem: 'After the briefing, attendees returned to their ______ offices.', answer: 1, explain: 'Văn phòng riêng tương ứng của từng người -> "respective".' },
        { stem: 'Customer service agents must remain ______ at all times.', answer: 0, explain: 'Thái độ tôn trọng, lịch sự -> "respectful".' }
      ]
    },
    {
      id: 'conf_24',
      category: 'grammar',
      items: [
        { word: 'Worth', pos: 'adj, n', ipa: '/wɜːrθ/', meaning: 'Đáng giá, xứng đáng (+ V-ing / danh từ)', example: 'The new accounting tool is well worth the investment.' },
        { word: 'Worthy', pos: 'adj', ipa: '/ˈwɜːr.ði/', meaning: 'Xứng đáng (thường đi với "of")', example: 'Her dedication is worthy of recognition.' }
      ],
      tip: 'Worth + N/V-ing (không có "of"); Worthy + of + N.',
      quiz: [
        { stem: 'The proposal is ______ of careful consideration by the board.', answer: 1, explain: 'Có giới từ "of" theo sau -> "worthy".' },
        { stem: 'Attending the trade expo is definitely ______ the trip.', answer: 0, explain: 'Theo sau trực tiếp là danh từ "the trip" -> "worth".' }
      ]
    },
    {
      id: 'conf_25',
      category: 'meaning',
      items: [
        { word: 'Industrial', pos: 'adj', ipa: '/ɪnˈdʌs.tri.əl/', meaning: 'Thuộc về công nghiệp', example: 'The warehouse is located in an industrial park.' },
        { word: 'Industrious', pos: 'adj', ipa: '/ɪnˈdʌs.tri.əs/', meaning: 'Chăm chỉ, cần cù, siêng năng', example: 'Our industrious interns completed the audit early.' }
      ],
      tip: 'Industrial = thuộc công nghiệp; Industrious = cần cù, chăm chỉ (chỉ tính cách).',
      quiz: [
        { stem: 'Heavy machinery is stored at the ______ zone outside town.', answer: 0, explain: 'Khu công nghiệp -> "industrial zone".' },
        { stem: 'We are looking for an ______ assistant who meets tight deadlines.', answer: 1, explain: 'Trợ lý chăm chỉ, cần cù -> "industrious".' }
      ]
    },
    {
      id: 'conf_26',
      category: 'meaning',
      items: [
        { word: 'Prescribe', pos: 'v', ipa: '/prɪˈskraɪb/', meaning: 'Kê đơn thuốc; quy định', example: 'The physician prescribed antibiotics for the infection.' },
        { word: 'Proscribe', pos: 'v', ipa: '/proʊˈskraɪb/', meaning: 'Cấm đoán chính thức', example: 'Company rules proscribe the use of unapproved USB drives.' }
      ],
      tip: 'PrEscribe = kê đơn/quy định nên làm; PrOscribe = cấm đoán.',
      quiz: [
        { stem: 'Only a licensed doctor may ______ this medication.', answer: 0, explain: 'Kê đơn thuốc -> "prescribe".' },
        { stem: 'Safety regulations strictly ______ smoking inside the facility.', answer: 1, explain: 'Nghiêm cấm -> "proscribe".' }
      ]
    },
    {
      id: 'conf_27',
      category: 'grammar',
      items: [
        { word: 'Devise', pos: 'v', ipa: '/dɪˈvaɪz/', meaning: 'Nghĩ ra, thiết kế (kế hoạch/giải pháp)', example: 'The team devised a faster shipping route.' },
        { word: 'Device', pos: 'n', ipa: '/dɪˈvaɪs/', meaning: 'Thiết bị, dụng cụ', example: 'Register your mobile device with IT support.' }
      ],
      tip: 'DeviSe (động từ, âm /z/) = nghĩ ra/vạch ra; DeviCe (danh từ, âm /s/) = thiết bị.',
      quiz: [
        { stem: 'We need to ______ a strategy to reduce energy waste.', answer: 0, explain: 'Sau "need to" cần động từ -> "devise".' },
        { stem: 'This handheld ______ scans barcodes in under a second.', answer: 1, explain: 'Chủ ngữ là danh từ "thiết bị" -> "device".' }
      ]
    },
    {
      id: 'conf_28',
      category: 'form',
      items: [
        { word: 'Loose', pos: 'adj', ipa: '/luːs/', meaning: 'Lỏng lẻo, không chặt', example: 'Check the crate for any loose screws.' },
        { word: 'Lose', pos: 'v', ipa: '/luːz/', meaning: 'Đánh mất, thua lỗ, mất', example: 'We cannot afford to lose key clients.' }
      ],
      tip: 'Loose (2 chữ o, /s/) = lỏng (tính từ); Lose (1 chữ o, /z/) = mất/thua (động từ).',
      quiz: [
        { stem: 'Tighten any ______ cables behind the server rack.', answer: 0, explain: 'Đứng trước danh từ "cables" cần tính từ -> "loose".' },
        { stem: 'Back up the database so you do not ______ recent updates.', answer: 1, explain: 'Sau "do not" cần động từ -> "lose".' }
      ]
    },
    {
      id: 'conf_29',
      category: 'meaning',
      items: [
        { word: 'Accept', pos: 'v', ipa: '/əkˈsept/', meaning: 'Chấp nhận, đồng ý nhận', example: 'We accept credit cards and wire transfers.' },
        { word: 'Except', pos: 'prep, conj', ipa: '/ɪkˈsept/', meaning: 'Ngoại trừ, trừ ra', example: 'All branches are open daily except Sunday.' }
      ],
      tip: 'Accept = chấp nhận (động từ); Except = ngoại trừ (giới từ).',
      quiz: [
        { stem: 'Everyone attended the safety briefing ______ the night-shift crew.', answer: 1, explain: 'Mang nghĩa "ngoại trừ" -> "except".' },
        { stem: 'She was thrilled to ______ the promotion offer.', answer: 0, explain: 'Sau "to" cần động từ "chấp nhận" -> "accept".' }
      ]
    },
    {
      id: 'conf_30',
      category: 'meaning',
      items: [
        { word: 'Lend', pos: 'v', ipa: '/lend/', meaning: 'Cho vay, cho mượn (đưa ra)', example: 'Banks lend capital to qualified small businesses.' },
        { word: 'Borrow', pos: 'v', ipa: '/ˈbɑːr.oʊ/', meaning: 'Vay, mượn (lấy vào, thường đi với "from")', example: 'Employees may borrow projectors from the media room.' }
      ],
      tip: 'Lend (to sb) = cho ai mượn; Borrow (from sb) = mượn của ai.',
      quiz: [
        { stem: 'You can ______ a spare laptop from the IT desk.', answer: 1, explain: 'Có "from the IT desk" -> mượn từ -> "borrow".' },
        { stem: 'Could you ______ me your copy of the annual report?', answer: 0, explain: '"______ me your copy" (cho tôi mượn) -> "lend".' }
      ]
    },
    {
      id: 'conf_31',
      category: 'meaning',
      items: [
        { word: 'Considerable', pos: 'adj', ipa: '/kənˈsɪd.ər.ə.bəl/', meaning: 'Đáng kể, lớn lao (số lượng/chi phí)', example: 'The redesign required considerable time and effort.' },
        { word: 'Considerate', pos: 'adj', ipa: '/kənˈsɪd.ər.ət/', meaning: 'Chu đáo, ân cần, biết nghĩ cho người khác', example: 'It was considerate of you to notify everyone early.' }
      ],
      tip: 'Considerable = đáng kể (lớn); Considerate = chu đáo, ân cần (người).',
      quiz: [
        { stem: 'Automation led to a ______ reduction in processing time.', answer: 0, explain: 'Giảm đáng kể -> "considerable".' },
        { stem: 'Please be ______ of colleagues working nearby and keep calls quiet.', answer: 1, explain: 'Biết nghĩ cho người khác -> "considerate".' }
      ]
    },
    {
      id: 'conf_32',
      category: 'meaning',
      items: [
        { word: 'Confidential', pos: 'adj', ipa: '/ˌkɑːn.fəˈden.ʃəl/', meaning: 'Bí mật, bảo mật', example: 'Mark all salary sheets as confidential.' },
        { word: 'Confident', pos: 'adj', ipa: '/ˈkɑːn.fɪ.dənt/', meaning: 'Tự tin, tin chắc', example: 'We are confident that sales will rebound in Q4.' }
      ],
      tip: 'Confidential = mật/bảo mật (tài liệu); Confident = tự tin/chắc chắn (con người).',
      quiz: [
        { stem: 'The merger terms remain strictly ______ until Monday.', answer: 0, explain: 'Bảo mật nghiêm ngặt -> "confidential".' },
        { stem: 'The director is ______ about meeting the annual target.', answer: 1, explain: 'Tự tin/tin tưởng vào -> "confident".' }
      ]
    },
    {
      id: 'conf_33',
      category: 'form',
      items: [
        { word: 'Collaborate', pos: 'v', ipa: '/kəˈlæb.ə.reɪt/', meaning: 'Cộng tác, hợp tác làm việc', example: 'Design and marketing collaborated on the launch.' },
        { word: 'Corroborate', pos: 'v', ipa: '/kəˈrɑː.bə.reɪt/', meaning: 'Xác thực, củng cố thêm bằng chứng', example: 'Invoices corroborate the auditor’s findings.' }
      ],
      tip: 'Collaborate = hợp tác (co-labor); Corroborate = xác minh bằng chứng.',
      quiz: [
        { stem: 'Two regional teams will ______ on the software upgrade.', answer: 0, explain: 'Cộng tác cùng nhau -> "collaborate".' },
        { stem: 'Signed receipts ______ the reimbursement claim.', answer: 1, explain: 'Xác thực cho hồ sơ -> "corroborate".' }
      ]
    },
    {
      id: 'conf_34',
      category: 'meaning',
      items: [
        { word: 'Appraise', pos: 'v', ipa: '/əˈpreɪz/', meaning: 'Đánh giá, định giá (hiệu suất, tài sản)', example: 'Supervisors appraise employee performance twice a year.' },
        { word: 'Apprise', pos: 'v', ipa: '/əˈpraɪz/', meaning: 'Thông báo, báo cho biết (apprise sb of sth)', example: 'Keep the board apprised of any budget changes.' }
      ],
      tip: 'ApprAise = định giá/đánh giá; ApprIse (of) = thông báo cho biết.',
      quiz: [
        { stem: 'An independent firm will ______ the commercial property.', answer: 0, explain: 'Định giá bất động sản -> "appraise".' },
        { stem: 'Please ______ management of any shipping delays immediately.', answer: 1, explain: 'Cấu trúc "apprise sb of sth" -> "apprise".' }
      ]
    },
    {
      id: 'conf_35',
      category: 'grammar',
      items: [
        { word: 'Almost', pos: 'adv', ipa: '/ˈɔːl.moʊst/', meaning: 'Hầu như, gần như (bổ nghĩa cho adj/adv/all/every)', example: 'Almost all attendees registered online.' },
        { word: 'Most', pos: 'det, adv', ipa: '/moʊst/', meaning: 'Hầu hết (+ danh từ số nhiều / most of the...)', example: 'Most employees prefer flexible hours.' }
      ],
      tip: 'Almost + all/every/no + N (không đứng trực tiếp trước danh từ số nhiều!); Most + N hoặc Most of + the/these + N.',
      quiz: [
        { stem: '______ all of the invoices have been reconciled.', answer: 0, explain: 'Đứng trước "all" -> dùng trạng từ "Almost".' },
        { stem: '______ commuters take the express train downtown.', answer: 1, explain: 'Đứng trực tiếp trước danh từ số nhiều "commuters" -> dùng "Most".' }
      ]
    },
    {
      id: 'conf_36',
      category: 'grammar',
      items: [
        { word: 'Despite', pos: 'prep', ipa: '/dɪˈspaɪt/', meaning: 'Mặc dù (+ cụm danh từ / V-ing, KHÔNG có "of")', example: 'Despite the rain, attendance exceeded expectations.' },
        { word: 'Although', pos: 'conj', ipa: '/ɔːlˈðoʊ/', meaning: 'Mặc dù (+ mệnh đề S + V)', example: 'Although it rained, attendance exceeded expectations.' }
      ],
      tip: 'Despite / In spite of + Noun/V-ing; Although / Even though + S + V.',
      quiz: [
        { stem: '______ the tight deadline, the team delivered high-quality work.', answer: 0, explain: 'Theo sau là cụm danh từ "the tight deadline" -> "Despite".' },
        { stem: '______ the deadline was tight, the team delivered on time.', answer: 1, explain: 'Theo sau là mệnh đề "the deadline was tight" -> "Although".' }
      ]
    },
    {
      id: 'conf_37',
      category: 'grammar',
      items: [
        { word: 'During', pos: 'prep', ipa: '/ˈdʊr.ɪŋ/', meaning: 'Trong suốt (+ danh từ chỉ khoảng thời gian)', example: 'Phones must be silenced during the seminar.' },
        { word: 'While', pos: 'conj', ipa: '/waɪl/', meaning: 'Trong khi (+ mệnh đề S + V hoặc V-ing)', example: 'Wait in the lobby while we prepare your badge.' }
      ],
      tip: 'During + Noun; While + S + V (hoặc rút gọn While + V-ing).',
      quiz: [
        { stem: 'Refreshments will be served ______ the intermission.', answer: 0, explain: 'Theo sau là danh từ "the intermission" -> "during".' },
        { stem: 'Please review the contract ______ you wait.', answer: 1, explain: 'Theo sau là mệnh đề "you wait" -> "while".' }
      ]
    },
    {
      id: 'conf_38',
      category: 'meaning',
      items: [
        { word: 'Remind', pos: 'v', ipa: '/rɪˈmaɪnd/', meaning: 'Nhắc nhở ai (remind sb to do / of sth)', example: 'Please remind staff to submit timesheets by noon.' },
        { word: 'Remember', pos: 'v', ipa: '/rɪˈmem.bər/', meaning: 'Tự nhớ ra, ghi nhớ', example: 'Remember to lock the storage room before leaving.' }
      ],
      tip: 'Remind = nhắc nhở người khác (luôn có tân ngữ người); Remember = tự mình nhớ.',
      quiz: [
        { stem: 'Can you ______ me to attach the revised schedule?', answer: 0, explain: 'Nhắc tôi ("______ me to...") -> "remind".' },
        { stem: 'Always ______ to save a backup copy of your report.', answer: 1, explain: 'Không có tân ngữ chỉ người -> "remember".' }
      ]
    },
    {
      id: 'conf_39',
      category: 'meaning',
      items: [
        { word: 'Customer', pos: 'n', ipa: '/ˈkʌs.tə.mər/', meaning: 'Khách hàng (mua hàng hóa, sản phẩm)', example: 'Customers receive a receipt at checkout.' },
        { word: 'Client', pos: 'n', ipa: '/ˈklaɪ.ənt/', meaning: 'Khách hàng (sử dụng dịch vụ chuyên môn: luật, tư vấn)', example: 'Our law firm serves corporate clients.' }
      ],
      tip: 'Customer thường mua hàng bán lẻ; Client thường dùng dịch vụ tư vấn, ngân hàng, thiết kế.',
      quiz: [
        { stem: 'The accounting firm scheduled a meeting with an important corporate ______.', answer: 1, explain: 'Danh từ số ít chỉ khách hàng sử dụng dịch vụ tư vấn/kế toán -> "client".' },
        { stem: 'Any retail ______ may return an unused item within 30 days.', answer: 0, explain: 'Sau "Any retail" cần danh từ số ít chỉ người mua hàng -> "customer".' }
      ]
    },
    {
      id: 'conf_40',
      category: 'meaning',
      items: [
        { word: 'Wage', pos: 'n', ipa: '/weɪdʒ/', meaning: 'Tiền công (trả theo giờ/ngày/tuần)', example: 'Hourly wages increased for warehouse staff.' },
        { word: 'Salary', pos: 'n', ipa: '/ˈsæl.ə.ri/', meaning: 'Tiền lương cố định (trả theo tháng/năm)', example: 'The position offers a competitive annual salary.' }
      ],
      tip: 'Wage = trả theo giờ/ngày; Salary = lương tháng/năm cố định.',
      quiz: [
        { stem: 'Full-time engineers receive an annual ______ plus bonuses.', answer: 1, explain: 'Lương năm cố định ("annual ______") -> "salary".' },
        { stem: 'Part-time workers are paid an hourly ______ every Friday.', answer: 0, explain: 'Trả theo giờ ("hourly ______") -> "wage".' }
      ]
    },
    {
      id: 'conf_41',
      category: 'meaning',
      items: [
        { word: 'Vacant', pos: 'adj', ipa: '/ˈveɪ.kənt/', meaning: 'Còn trống (phòng, vị trí, mặt bằng chưa có người)', example: 'Two corner offices remain vacant on the third floor.' },
        { word: 'Empty', pos: 'adj', ipa: '/ˈemp.ti/', meaning: 'Trống rỗng (không có vật gì bên trong)', example: 'Leave the empty cartons near the loading dock.' }
      ],
      tip: 'Vacant = trống người ở/làm việc (hotel room, job position); Empty = không có đồ vật bên trong (box, bottle).',
      quiz: [
        { stem: 'The receptionist checked whether any suites were ______.', answer: 0, explain: 'Phòng khách sạn còn trống người thuê -> "vacant".' },
        { stem: 'Please recycle the ______ printer cartridges.', answer: 1, explain: 'Hộp mực rỗng -> "empty".' }
      ]
    },
    {
      id: 'conf_42',
      category: 'form',
      items: [
        { word: 'Enclose', pos: 'v', ipa: '/ɪnˈkloʊz/', meaning: 'Gửi kèm (trong phong bì, bưu kiện)', example: 'We have enclosed a copy of the signed contract.' },
        { word: 'Attach', pos: 'v', ipa: '/əˈtætʃ/', meaning: 'Đính kèm (tệp vào email, nhãn lên hàng)', example: 'Please attach the PDF invoice to your email.' }
      ],
      tip: 'Enclose = gửi kèm trong thư giấy/phong bì; Attach = đính kèm file email hoặc gắn vật lý.',
      quiz: [
        { stem: 'Remember to ______ the signed form inside the return envelope.', answer: 0, explain: 'Sau "Remember to" cần động từ nguyên mẫu mang nghĩa gửi kèm trong phong bì -> "enclose".' },
        { stem: 'Remember to ______ your résumé before clicking Send.', answer: 1, explain: 'Đính kèm tệp khi gửi email -> "attach".' }
      ]
    },
    {
      id: 'conf_43',
      category: 'meaning',
      items: [
        { word: 'Efficient', pos: 'adj', ipa: '/ɪˈfɪʃ.ənt/', meaning: 'Hiệu quả, ít lãng phí thời gian/nguồn lực', example: 'The new workflow is far more efficient.' },
        { word: 'Effective', pos: 'adj', ipa: '/ɪˈfek.tɪv/', meaning: 'Có hiệu lực / đạt được kết quả mong muốn', example: 'The revised policy becomes effective on May 1.' }
      ],
      tip: 'Efficient = làm việc nhanh gọn, tiết kiệm nguồn lực; Effective = tạo ra kết quả (hoặc "có hiệu lực" với ngày tháng).',
      quiz: [
        { stem: 'The updated parking rules will become ______ next Monday.', answer: 1, explain: '"Become ______ + thời điểm" (có hiệu lực) -> "effective".' },
        { stem: 'Automated sorting is a more ______ way to handle parcels.', answer: 0, explain: 'Tối ưu thời gian/công sức -> "efficient".' }
      ]
    },
    {
      id: 'conf_44',
      category: 'form',
      items: [
        { word: 'Warranty', pos: 'n', ipa: '/ˈwɔːr.ən.ti/', meaning: 'Giấy/chế độ bảo hành sản phẩm', example: 'Every laptop includes a two-year manufacturer warranty.' },
        { word: 'Guarantee', pos: 'n, v', ipa: '/ˌɡer.ənˈtiː/', meaning: 'Sự cam kết bảo đảm; bảo đảm chắc chắn', example: 'We guarantee same-day dispatch for orders before noon.' }
      ],
      tip: 'Warranty = danh từ chỉ bảo hành kỹ thuật/sản phẩm; Guarantee = vừa là danh từ vừa là động từ (cam kết chắc chắn).',
      quiz: [
        { stem: 'We cannot ______ that hotel rooms will still be available.', answer: 1, explain: 'Vị trí động từ sau "cannot" -> "guarantee".' },
        { stem: 'Free repairs are covered under the extended ______.', answer: 0, explain: 'Bảo hành mở rộng -> "extended warranty".' }
      ]
    }
  ];

  const PARAPHRASE_PAIRS = [
    {
      id: 'para_01',
      partHint: 'Part 3/7',
      termA: { word: 'Abide by', pos: 'phr v', ipa: '/əˈbaɪd baɪ/', meaning: 'Tuân thủ' },
      termB: { word: 'Comply with', pos: 'phr v', ipa: '/kəmˈplaɪ wɪð/', meaning: 'Tuân theo quy định' },
      context: 'All contractors must ______ local safety regulations.',
      tip: 'Trong TOEIC Part 7, hợp đồng hay dùng "abide by", còn câu hỏi dùng "comply with" hoặc "adhere to".'
    },
    {
      id: 'para_02',
      partHint: 'Part 5/7',
      termA: { word: 'Expedite', pos: 'v', ipa: '/ˈek.spə.daɪt/', meaning: 'Đẩy nhanh tiến độ' },
      termB: { word: 'Accelerate', pos: 'v', ipa: '/əkˈsel.ə.reɪt/', meaning: 'Tăng tốc, xúc tiến' },
      context: 'Paying an express fee will ______ the delivery of your parcel.',
      tip: 'Expedite delivery thường được paraphrase thành speed up / accelerate shipping.'
    },
    {
      id: 'para_03',
      partHint: 'Part 7',
      termA: { word: 'Discrepancy', pos: 'n', ipa: '/dɪˈskrep.ən.si/', meaning: 'Sự chênh lệch, sai lệch' },
      termB: { word: 'Mismatch', pos: 'n', ipa: '/ˈmɪs.mætʃ/', meaning: 'Sự không khớp' },
      context: 'Accountants found a ______ between the invoice and the purchase order.',
      tip: 'Khi hóa đơn có số liệu không khớp, TOEIC hay đổi "discrepancy" thành "difference / error / mismatch".'
    },
    {
      id: 'para_04',
      partHint: 'Part 3/7',
      termA: { word: 'Reimburse', pos: 'v', ipa: '/ˌriː.ɪmˈbɜːrs/', meaning: 'Hoàn trả chi phí' },
      termB: { word: 'Compensate', pos: 'v', ipa: '/ˈkɑːm.pen.seɪt/', meaning: 'Bồi hoàn, hoàn lại tiền' },
      context: 'The company will ______ employees for approved travel expenses.',
      tip: 'Reimburse (hoàn tiền công tác) thường paraphrase thành pay back / refund / compensate.'
    },
    {
      id: 'para_05',
      partHint: 'Part 3/4/7',
      termA: { word: 'Postpone', pos: 'v', ipa: '/poʊstˈpoʊn/', meaning: 'Hoãn lại' },
      termB: { word: 'Defer', pos: 'v', ipa: '/dɪˈfɜːr/', meaning: 'Trì hoãn, dời lại' },
      context: 'Management decided to ______ the seminar until next month.',
      tip: 'Postpone / put off / defer / reschedule là bộ tứ paraphrase kinh điển về lịch họp và sự kiện.'
    },
    {
      id: 'para_06',
      partHint: 'Part 5/7',
      termA: { word: 'Mandatory', pos: 'adj', ipa: '/ˈmæn.də.tɔːr.i/', meaning: 'Bắt buộc' },
      termB: { word: 'Compulsory', pos: 'adj', ipa: '/kəmˈpʌl.sər.i/', meaning: 'Bắt buộc phải thực hiện' },
      context: 'Attendance at the annual safety orientation is ______ for new hires.',
      tip: 'Mandatory = compulsory = required (trái nghĩa với optional).'
    },
    {
      id: 'para_07',
      partHint: 'Part 7',
      termA: { word: 'Eligible', pos: 'adj', ipa: '/ˈel.ɪ.dʒə.bəl/', meaning: 'Đủ điều kiện' },
      termB: { word: 'Qualify for', pos: 'phr v', ipa: '/ˈkwɑː.lɪ.faɪ fɔːr/', meaning: 'Đủ tiêu chuẩn hưởng' },
      context: 'Customers who renew early ______ a twenty percent discount.',
      tip: '"Be eligible for" trong thông báo thường biến thành "qualify for" ở đáp án đúng.'
    },
    {
      id: 'para_08',
      partHint: 'Part 5/7',
      termA: { word: 'Allocate', pos: 'v', ipa: '/ˈæl.ə.keɪt/', meaning: 'Phân bổ (ngân sách/nguồn lực)' },
      termB: { word: 'Designate', pos: 'v', ipa: '/ˈdez.ɪɡ.neɪt/', meaning: 'Chỉ định, dành riêng cho' },
      context: 'The committee will ______ additional funds for equipment upgrades.',
      tip: 'Allocate funds/resources thường tương ứng với assign / set aside / designate in the budget.'
    },
    {
      id: 'para_09',
      partHint: 'Part 7',
      termA: { word: 'Rectify', pos: 'v', ipa: '/ˈrek.tə.faɪ/', meaning: 'Khắc phục, sửa chữa sai sót' },
      termB: { word: 'Remedy', pos: 'v', ipa: '/ˈrem.ə.di/', meaning: 'Sửa đổi, khắc phục' },
      context: 'Our billing team acted quickly to ______ the overcharge.',
      tip: 'Rectify an error = fix / correct / remedy a mistake.'
    },
    {
      id: 'para_10',
      partHint: 'Part 5/7',
      termA: { word: 'Terminate', pos: 'v', ipa: '/ˈtɜːr.mɪ.neɪt/', meaning: 'Chấm dứt (hợp đồng/dịch vụ)' },
      termB: { word: 'Discontinue', pos: 'v', ipa: '/ˌdɪs.kənˈtɪn.juː/', meaning: 'Ngừng cung cấp, chấm dứt' },
      context: 'Either party may ______ the agreement with 30 days’ written notice.',
      tip: 'Terminate a contract/service thường paraphrase thành end / cancel / discontinue.'
    },
    {
      id: 'para_11',
      partHint: 'Part 5/7',
      termA: { word: 'Surplus', pos: 'n', ipa: '/ˈsɜːr.pləs/', meaning: 'Phần dư, lượng thặng dư' },
      termB: { word: 'Excess', pos: 'n', ipa: '/ɪkˈses/', meaning: 'Lượng vượt mức, dư thừa' },
      context: 'The warehouse stored the ______ inventory in an adjacent facility.',
      tip: 'Surplus (hàng dư/ngân sách dư) tương ứng với extra / excess.'
    },
    {
      id: 'para_12',
      partHint: 'Part 5/7',
      termA: { word: 'Shortage', pos: 'n', ipa: '/ˈʃɔːr.tɪdʒ/', meaning: 'Sự thiếu hụt' },
      termB: { word: 'Deficit', pos: 'n', ipa: '/ˈdef.ɪ.sɪt/', meaning: 'Sự thiếu hụt, thâm hụt' },
      context: 'A temporary ______ of components delayed final assembly.',
      tip: 'Shortage = lack = scarcity = deficit (thiếu hàng/nhân lực).'
    },
    {
      id: 'para_13',
      partHint: 'Part 7',
      termA: { word: 'Ascertain', pos: 'v', ipa: '/ˌæs.ərˈteɪn/', meaning: 'Xác minh chắc chắn' },
      termB: { word: 'Verify', pos: 'v', ipa: '/ˈver.ə.faɪ/', meaning: 'Kiểm chứng, xác nhận' },
      context: 'Technicians inspected the motor to ______ the cause of the malfunction.',
      tip: 'Ascertain = determine = verify = find out.'
    },
    {
      id: 'para_14',
      partHint: 'Part 7',
      termA: { word: 'Disseminate', pos: 'v', ipa: '/dɪˈsem.ɪ.neɪt/', meaning: 'Phổ biến, truyền đạt rộng rãi' },
      termB: { word: 'Distribute', pos: 'v', ipa: '/dɪˈstrɪb.juːt/', meaning: 'Phân phát, phát hành' },
      context: 'HR will ______ the updated handbook to all branch offices.',
      tip: 'Disseminate information/memos thường paraphrase thành distribute / send out / share.'
    },
    {
      id: 'para_15',
      partHint: 'Part 5/7',
      termA: { word: 'Endorse', pos: 'v', ipa: '/ɪnˈdɔːrs/', meaning: 'Ủng hộ, phê chuẩn' },
      termB: { word: 'Approve', pos: 'v', ipa: '/əˈpruːv/', meaning: 'Chấp thuận, thông qua' },
      context: 'The executive board decided to ______ the expansion proposal.',
      tip: 'Endorse = support = approve (ủng hộ/tán thành kế hoạch).'
    },
    {
      id: 'para_16',
      partHint: 'Part 5/7',
      termA: { word: 'Feasible', pos: 'adj', ipa: '/ˈfiː.zə.bəl/', meaning: 'Khả thi' },
      termB: { word: 'Viable', pos: 'adj', ipa: '/ˈvaɪ.ə.bəl/', meaning: 'Có tính khả thi' },
      context: 'Opening a regional hub is economically ______ this year.',
      tip: 'Feasible = viable = practical / workable (thường xuất hiện trong đề tài lập kế hoạch).'
    },
    {
      id: 'para_17',
      partHint: 'Part 5/7',
      termA: { word: 'Hamper', pos: 'v', ipa: '/ˈhæm.pər/', meaning: 'Cản trở' },
      termB: { word: 'Hinder', pos: 'v', ipa: '/ˈhɪn.dər/', meaning: 'Làm trở ngại, kìm hãm' },
      context: 'Severe weather may ______ freight transportation along the coast.',
      tip: 'Hamper = hinder = impede = slow down.'
    },
    {
      id: 'para_18',
      partHint: 'Part 3/7',
      termA: { word: 'Merchandise', pos: 'n', ipa: '/ˈmɜːr.tʃən.daɪs/', meaning: 'Hàng hóa' },
      termB: { word: 'Goods', pos: 'n', ipa: '/ɡʊdz/', meaning: 'Sản phẩm, hàng hóa' },
      context: 'Damaged ______ can be exchanged within fourteen days.',
      tip: 'Merchandise (không đếm được) thường đổi thành goods / products / items.'
    },
    {
      id: 'para_19',
      partHint: 'Part 5/7',
      termA: { word: 'Prior to', pos: 'prep', ipa: '/ˈpraɪ.ər tuː/', meaning: 'Trước khi' },
      termB: { word: 'Before', pos: 'prep', ipa: '/bɪˈfɔːr/', meaning: 'Trước' },
      context: 'Submit expense forms ______ the last business day of the month.',
      tip: '"Prior to + mốc thời gian/sự kiện" luôn là paraphrase trang trọng của "before".'
    },
    {
      id: 'para_20',
      partHint: 'Part 3/7',
      termA: { word: 'Promptly', pos: 'adv', ipa: '/ˈprɑːmpt.li/', meaning: 'Nhanh chóng, kịp thời' },
      termB: { word: 'Immediately', pos: 'adv', ipa: '/ɪˈmiː.di.ət.li/', meaning: 'Ngay lập tức' },
      context: 'Support agents respond ______ to urgent client inquiries.',
      tip: 'Promptly = right away = immediately = without delay.'
    },
    {
      id: 'para_21',
      partHint: 'Part 3/7',
      termA: { word: 'Relocate', pos: 'v', ipa: '/ˌriːˈloʊ.keɪt/', meaning: 'Chuyển địa điểm' },
      termB: { word: 'Move', pos: 'v', ipa: '/muːv/', meaning: 'Di dời, chuyển đến' },
      context: 'The company will ______ its headquarters to downtown Seattle.',
      tip: 'Trong bài nghe/đọc về văn phòng mới, "relocate" thường paraphrase thành "move to a new site".'
    },
    {
      id: 'para_22',
      partHint: 'Part 7',
      termA: { word: 'Remit', pos: 'v', ipa: '/rɪˈmɪt/', meaning: 'Chuyển tiền thanh toán' },
      termB: { word: 'Send payment', pos: 'phr v', ipa: '/send ˈpeɪ.mənt/', meaning: 'Gửi tiền thanh toán' },
      context: 'Please ______ the outstanding balance within fifteen days.',
      tip: 'Trong hóa đơn, "remit payment" đồng nghĩa với "pay / send funds".'
    },
    {
      id: 'para_23',
      partHint: 'Part 3/4/7',
      termA: { word: 'Renovate', pos: 'v', ipa: '/ˈren.ə.veɪt/', meaning: 'Cải tạo, tu sửa' },
      termB: { word: 'Refurbish', pos: 'v', ipa: '/ˌriːˈfɜːr.bɪʃ/', meaning: 'Tân trang, sửa sang lại' },
      context: 'The hotel plans to ______ the main lobby next spring.',
      tip: 'Renovate = remodel = refurbish (cải tạo cửa hàng/khách sạn/văn phòng).'
    },
    {
      id: 'para_24',
      partHint: 'Part 7',
      termA: { word: 'Replenish', pos: 'v', ipa: '/rɪˈplen.ɪʃ/', meaning: 'Bổ sung lại (hàng hóa)' },
      termB: { word: 'Restock', pos: 'v', ipa: '/ˌriːˈstɑːk/', meaning: 'Nhập thêm hàng dự trữ' },
      context: 'Staff ______ the shelves each morning before the store opens.',
      tip: 'Replenish inventory = restock supplies.'
    },
    {
      id: 'para_25',
      partHint: 'Part 7',
      termA: { word: 'Scrutiny', pos: 'n', ipa: '/ˈskruː.tə.ni/', meaning: 'Sự xem xét kỹ lưỡng' },
      termB: { word: 'Close inspection', pos: 'n', ipa: '/kloʊs ɪnˈspek.ʃən/', meaning: 'Sự kiểm tra chặt chẽ' },
      context: 'All expense claims are subject to ______ by the audit team.',
      tip: 'Under close scrutiny = examined carefully / closely inspected.'
    },
    {
      id: 'para_26',
      partHint: 'Part 7',
      termA: { word: 'Solicit', pos: 'v', ipa: '/səˈlɪs.ɪt/', meaning: 'Kêu gọi, thu thập, xin ý kiến' },
      termB: { word: 'Request', pos: 'v', ipa: '/rɪˈkwest/', meaning: 'Yêu cầu, đề nghị' },
      context: 'The marketing team will ______ feedback from recent buyers.',
      tip: 'Solicit feedback/bids = ask for / request comments or proposals.'
    },
    {
      id: 'para_27',
      partHint: 'Part 5/7',
      termA: { word: 'Stipulate', pos: 'v', ipa: '/ˈstɪp.jə.leɪt/', meaning: 'Quy định rõ (trong hợp đồng)' },
      termB: { word: 'Specify', pos: 'v', ipa: '/ˈspes.ɪ.faɪ/', meaning: 'Nêu rõ, chỉ rõ' },
      context: 'The lease ______ that tenants must maintain liability insurance.',
      tip: 'Stipulate in the agreement = state clearly / specify.'
    },
    {
      id: 'para_28',
      partHint: 'Part 5/7',
      termA: { word: 'Streamline', pos: 'v', ipa: '/ˈstriːm.laɪn/', meaning: 'Tinh giản, hợp lý hóa quy trình' },
      termB: { word: 'Simplify', pos: 'v', ipa: '/ˈsɪm.plə.faɪ/', meaning: 'Đơn giản hóa' },
      context: 'New software helped ______ our approval procedures.',
      tip: 'Streamline workflow = simplify / make a process more efficient.'
    },
    {
      id: 'para_29',
      partHint: 'Part 5/7',
      termA: { word: 'Sufficient', pos: 'adj', ipa: '/səˈfɪʃ.ənt/', meaning: 'Đầy đủ, đủ mức' },
      termB: { word: 'Adequate', pos: 'adj', ipa: '/ˈæd.ə.kwət/', meaning: 'Đủ, đáp ứng yêu cầu' },
      context: 'Please give ______ notice before taking extended leave.',
      tip: 'Sufficient = adequate = enough.'
    },
    {
      id: 'para_30',
      partHint: 'Part 3/7',
      termA: { word: 'Venue', pos: 'n', ipa: '/ˈven.juː/', meaning: 'Địa điểm tổ chức' },
      termB: { word: 'Location', pos: 'n', ipa: '/loʊˈkeɪ.ʃən/', meaning: 'Địa điểm, vị trí' },
      context: 'The Grand Hall was chosen as the ______ for the trade expo.',
      tip: 'Venue (nơi tổ chức sự kiện) thường paraphrase thành location / site / place.'
    },
    {
      id: 'para_31',
      partHint: 'Part 3/7',
      termA: { word: 'Adjacent to', pos: 'adj', ipa: '/əˈdʒeɪ.sənt tuː/', meaning: 'Liền kề với' },
      termB: { word: 'Next to', pos: 'prep', ipa: '/nekst tuː/', meaning: 'Ngay bên cạnh' },
      context: 'Parking is available in the garage ______ the conference center.',
      tip: 'Adjacent to = next to = right beside (rất hay gặp trong Part 1/2/7 chỉ đường).'
    },
    {
      id: 'para_32',
      partHint: 'Part 5/7',
      termA: { word: 'Anticipate', pos: 'v', ipa: '/ænˈtɪs.ə.peɪt/', meaning: 'Dự đoán, lường trước' },
      termB: { word: 'Expect', pos: 'v', ipa: '/ɪkˈspekt/', meaning: 'Kỳ vọng, dự kiến' },
      context: 'Analysts ______ strong demand during the holiday quarter.',
      tip: 'Anticipate = expect = foresee.'
    },
    {
      id: 'para_33',
      partHint: 'Part 7',
      termA: { word: 'Complimentary', pos: 'adj', ipa: '/ˌkɑːm.pləˈmen.tər.i/', meaning: 'Miễn phí (ưu đãi tặng kèm)' },
      termB: { word: 'Free of charge', pos: 'phr', ipa: '/friː əv tʃɑːrdʒ/', meaning: 'Không mất phí' },
      context: 'Hotel guests enjoy ______ Wi-Fi and morning breakfast.',
      tip: 'Complimentary trong khách sạn/hãng bay luôn có nghĩa là FREE (miễn phí).'
    },
    {
      id: 'para_34',
      partHint: 'Part 5/7',
      termA: { word: 'Curb', pos: 'v', ipa: '/kɜːrb/', meaning: 'Kiềm chế, cắt giảm' },
      termB: { word: 'Restrict', pos: 'v', ipa: '/rɪˈstrɪkt/', meaning: 'Hạn chế, kiểm soát' },
      context: 'Management introduced measures to ______ unnecessary travel expenses.',
      tip: 'Curb expenditure/costs = limit / reduce / restrict spending.'
    },
    {
      id: 'para_35',
      partHint: 'Part 7',
      termA: { word: 'Itinerary', pos: 'n', ipa: '/aɪˈtɪn.ə.rer.i/', meaning: 'Lịch trình chuyến đi' },
      termB: { word: 'Travel schedule', pos: 'n', ipa: '/ˈtræv.əl ˈskedʒ.uːl/', meaning: 'Kế hoạch đi lại' },
      context: 'Your updated flight ______ has been emailed to you.',
      tip: 'Itinerary (lịch trình du lịch/công tác) thường đổi thành travel schedule/plan.'
    },
    {
      id: 'para_36',
      partHint: 'Part 5/7',
      termA: { word: 'Preclude', pos: 'v', ipa: '/prɪˈkluːd/', meaning: 'Ngăn ngừa, loại trừ khả năng' },
      termB: { word: 'Prevent', pos: 'v', ipa: '/prɪˈvent/', meaning: 'Ngăn chặn' },
      context: 'A signed waiver does not ______ legal responsibility for defects.',
      tip: 'Preclude = prevent = rule out.'
    },
    {
      id: 'para_37',
      partHint: 'Part 3/7',
      termA: { word: 'Punctual', pos: 'adj', ipa: '/ˈpʌŋk.tʃu.əl/', meaning: 'Đúng giờ' },
      termB: { word: 'On time', pos: 'phr', ipa: '/ɑːn taɪm/', meaning: 'Đúng giờ quy định' },
      context: 'Commuter trains are remarkably ______ on weekday mornings.',
      tip: 'Punctual = on time / on schedule.'
    },
    {
      id: 'para_38',
      partHint: 'Part 7',
      termA: { word: 'Acquire', pos: 'v', ipa: '/əˈkwaɪər/', meaning: 'Mua lại, sở hữu' },
      termB: { word: 'Purchase', pos: 'v', ipa: '/ˈpɜːr.tʃəs/', meaning: 'Mua' },
      context: 'The museum plans to ______ three historic paintings this fall.',
      tip: 'Acquire (thêm vào bộ sưu tập/doanh nghiệp) = buy / purchase / obtain.'
    },
    {
      id: 'para_39',
      partHint: 'Part 5/7',
      termA: { word: 'Notify', pos: 'v', ipa: '/ˈnoʊ.t̬ə.faɪ/', meaning: 'Thông báo cho ai' },
      termB: { word: 'Inform', pos: 'v', ipa: '/ɪnˈfɔːrm/', meaning: 'Báo tin, thông báo' },
      context: 'Please ______ Human Resources if your mailing address changes.',
      tip: 'Notify = inform = let someone know.'
    },
    {
      id: 'para_40',
      partHint: 'Part 7',
      termA: { word: 'Discard', pos: 'v', ipa: '/dɪˈskɑːrd/', meaning: 'Loại bỏ, bỏ đi' },
      termB: { word: 'Dispose of', pos: 'phr v', ipa: '/dɪˈspoʊz əv/', meaning: 'Vứt bỏ, xử lý bỏ' },
      context: 'Warehouse staff must ______ expired materials safely.',
      tip: 'Discard = throw out = dispose of.'
    },
    {
      id: 'para_41',
      partHint: 'Part 5/7',
      termA: { word: 'Vacate', pos: 'v', ipa: '/ˈveɪ.keɪt/', meaning: 'Rời khỏi, bàn giao lại phòng/mặt bằng' },
      termB: { word: 'Leave', pos: 'v', ipa: '/liːv/', meaning: 'Rời đi' },
      context: 'Tenants must ______ the office suite before the lease expires.',
      tip: 'Vacate the premises = move out / leave the building.'
    },
    {
      id: 'para_42',
      partHint: 'Part 7',
      termA: { word: 'Redundant', pos: 'adj', ipa: '/rɪˈdʌn.dənt/', meaning: 'Dư thừa, trùng lặp' },
      termB: { word: 'Unnecessary', pos: 'adj', ipa: '/ʌnˈnes.ə.ser.i/', meaning: 'Không cần thiết' },
      context: 'Consolidating the two forms eliminated ______ paperwork.',
      tip: 'Redundant = repetitive / extra / unnecessary.'
    },
    {
      id: 'para_43',
      partHint: 'Part 5/7',
      termA: { word: 'Prerequisite', pos: 'n', ipa: '/ˌpriːˈrek.wə.zɪt/', meaning: 'Điều kiện tiên quyết' },
      termB: { word: 'Requirement', pos: 'n', ipa: '/rɪˈkwaɪr.mənt/', meaning: 'Yêu cầu bắt buộc' },
      context: 'Fluency in English is a ______ for the coordinator role.',
      tip: 'Prerequisite = essential requirement = necessary condition.'
    },
    {
      id: 'para_44',
      partHint: 'Part 7',
      termA: { word: 'Consignment', pos: 'n', ipa: '/kənˈsaɪn.mənt/', meaning: 'Lô hàng ký gửi' },
      termB: { word: 'Shipment', pos: 'n', ipa: '/ˈʃɪp.mənt/', meaning: 'Lô hàng vận chuyển' },
      context: 'The customs agent inspected the incoming ______ at the port.',
      tip: 'Consignment trong thương mại quốc tế thường paraphrase thành shipment / batch of goods.'
    },
    {
      id: 'para_45',
      partHint: 'Part 3/7',
      termA: { word: 'Outdated', pos: 'adj', ipa: '/ˌaʊtˈdeɪ.t̬ɪd/', meaning: 'Lỗi thời, cũ kỹ' },
      termB: { word: 'Obsolete', pos: 'adj', ipa: '/ˌɑːb.səˈliːt/', meaning: 'Lạc hậu, không còn dùng' },
      context: 'IT plans to replace all ______ servers by the end of the quarter.',
      tip: 'Outdated = out of date = obsolete.'
    }
  ];

  // Curated Cloze bank for phrases, parentheticals, heteronyms & core TOEIC items
  const CLOZE_BANK = {
    'abide by': [{ sentence: 'All contractors must ______ local safety regulations at the job site.', blankWord: 'Abide by', hintPos: 'v', hintVi: 'Tuân thủ' }],
    'according to': [{ sentence: '______ the quarterly report, online sales rose by 18 percent.', blankWord: 'According to', hintPos: 'prep', hintVi: 'Theo, căn cứ theo' }],
    'bring (someone) in': [{ sentence: 'Management decided to ______ an external auditor to review the accounts.', blankWord: 'Bring (someone) in', hintPos: 'v', hintVi: 'Mời hoặc đưa ai vào' }],
    'be in charge of': [{ sentence: 'Ms. Lin will ______ the logistics team during the conference.', blankWord: 'Be in charge of', hintPos: 'v', hintVi: 'Chịu trách nhiệm về' }],
    'stay on top of': [{ sentence: 'Project coordinators must ______ daily supplier updates.', blankWord: 'Stay on top of', hintPos: 'v', hintVi: 'Theo sát, kiểm soát tốt' }],
    'be made of': [{ sentence: 'These reusable shipping crates will ______ recycled aluminum.', blankWord: 'Be made of', hintPos: 'v', hintVi: 'Được làm từ' }],
    'be aware of': [{ sentence: 'All staff should ______ the updated evacuation procedures.', blankWord: 'Be aware of', hintPos: 'v', hintVi: 'Nhận thức được, biết về' }],
    'come up with': [{ sentence: 'The design group needs to ______ a cost-effective packaging idea.', blankWord: 'Come up with', hintPos: 'v', hintVi: 'Đưa ra, nghĩ ra' }],
    'bring together': [{ sentence: 'The annual summit will ______ industry leaders from twelve countries.', blankWord: 'Bring together', hintPos: 'v', hintVi: 'Tập hợp, kết nối' }],
    'commensurate with': [{ sentence: 'We offer a competitive salary ______ your professional experience.', blankWord: 'Commensurate with', hintPos: 'adj', hintVi: 'Tương xứng với' }],
    'keep up with': [{ sentence: 'Technicians attend workshops to ______ new diagnostic tools.', blankWord: 'Keep up with', hintPos: 'v', hintVi: 'Theo kịp, cập nhật theo' }],
    'look up to somebody': [{ sentence: 'Junior analysts often ______ for career guidance and inspiration.', blankWord: 'Look up to somebody', hintPos: 'v', hintVi: 'Tôn trọng, ngưỡng mộ ai đó' }],
    'apply for': [{ sentence: 'Qualified candidates are encouraged to ______ the senior accountant position.', blankWord: 'Apply for', hintPos: 'v', hintVi: 'Ứng tuyển vào' }],
    'follow up': [{ sentence: 'Please ______ with the vendor if the invoice does not arrive today.', blankWord: 'Follow up', hintPos: 'v', hintVi: 'Theo dõi, liên hệ lại' }],
    'call in': [{ sentence: 'The clinic had to ______ an extra nurse during peak hours.', blankWord: 'Call in', hintPos: 'v', hintVi: 'Gọi đến, yêu cầu có mặt' }],
    'take out': [{ sentence: 'Small businesses often ______ a low-interest loan to expand.', blankWord: 'Take out', hintPos: 'phr v', hintVi: 'Vay; rút tiền' }],
    'fill out': [{ sentence: 'Applicants must ______ the registration form in black ink.', blankWord: 'Fill out', hintPos: 'phr v', hintVi: 'Điền vào biểu mẫu' }],
    'give up': [{ sentence: 'Even when negotiations stalled, the team refused to ______.', blankWord: 'Give up', hintPos: 'phr v', hintVi: 'Từ bỏ' }],
    'concentrate on': [{ sentence: 'Let us ______ improving delivery speed this quarter.', blankWord: 'Concentrate on', hintPos: 'phr v', hintVi: 'Tập trung vào' }],
    'open to': [{ sentence: 'Management is ______ constructive suggestions from every department.', blankWord: 'Open to', hintPos: 'adj', hintVi: 'Sẵn sàng tiếp nhận' }],
    'move up': [{ sentence: 'Employees who complete leadership training often ______ quickly.', blankWord: 'Move up', hintPos: 'phr v', hintVi: 'Thăng tiến' }],
    'conform to': [{ sentence: 'Every imported device must ______ national electrical standards.', blankWord: 'Conform to', hintPos: 'phr v', hintVi: 'Tuân thủ, phù hợp với' }],
    'comply with': [{ sentence: 'All branches must ______ the revised privacy policy immediately.', blankWord: 'Comply with', hintPos: 'phr v', hintVi: 'Tuân thủ' }],
    'take back': [{ sentence: 'The store agreed to ______ the defective monitor for a full refund.', blankWord: 'Take back', hintPos: 'phr v', hintVi: 'Nhận lại hàng trả' }],
    'throw out': [{ sentence: 'Remember to ______ expired brochures before the trade show.', blankWord: 'Throw out', hintPos: 'phr v', hintVi: 'Loại bỏ, vứt bỏ' }],
    'get out of': [{ sentence: 'Neither party can ______ the lease without paying a penalty.', blankWord: 'Get out of', hintPos: 'phr v', hintVi: 'Thoát khỏi nghĩa vụ' }],
    'lock into': [{ sentence: 'Signing a five-year contract will ______ a fixed monthly rate.', blankWord: 'Lock into', hintPos: 'phr v', hintVi: 'Ràng buộc vào thỏa thuận' }],
    'subject to': [{ sentence: 'All discount offers are ______ availability and prior approval.', blankWord: 'Subject to', hintPos: 'prep', hintVi: 'Phụ thuộc vào, tuân theo' }],
    'build up': [{ sentence: 'Consistent quality helped us ______ a loyal customer base.', blankWord: 'Build up', hintPos: 'phr v', hintVi: 'Tích lũy, xây dựng dần' }],
    'pull out': [{ sentence: 'Two major investors decided to ______ when costs exceeded forecasts.', blankWord: 'Pull out', hintPos: 'phr v', hintVi: 'Rút khỏi dự án' }],
    'dispose of': [{ sentence: 'Hospital staff must ______ medical waste according to guidelines.', blankWord: 'Dispose of', hintPos: 'v', hintVi: 'Loại bỏ, xử lý' }],
    'specialize in': [{ sentence: 'Our consulting teams ______ supply-chain optimization.', blankWord: 'Specialize in', hintPos: 'v', hintVi: 'Chuyên về' }],
    'subscribe to': [{ sentence: 'More than 50,000 readers ______ our weekly business newsletter.', blankWord: 'Subscribe to', hintPos: 'v', hintVi: 'Đăng ký nhận' }],
    'deal with': [{ sentence: 'Customer service representatives ______ billing inquiries every day.', blankWord: 'Deal with', hintPos: 'v', hintVi: 'Giải quyết, xử lý' }],
    'check in': [{ sentence: 'Passengers may ______ online 24 hours before departure.', blankWord: 'Check in', hintPos: 'v', hintVi: 'Làm thủ tục' }],
    'check out': [{ sentence: 'Guests must ______ of their hotel rooms before 11:00 a.m.', blankWord: 'Check out', hintPos: 'v', hintVi: 'Làm thủ tục trả phòng' }],
    'get on': [{ sentence: 'Passengers should ______ the shuttle bus at Terminal B.', blankWord: 'Get on', hintPos: 'phr v', hintVi: 'Lên xe, tàu' }],
    'get off': [{ sentence: 'Please ______ at Central Station and walk two blocks north.', blankWord: 'Get off', hintPos: 'phr v', hintVi: 'Xuống xe, tàu' }],
    'agreement': [{ sentence: 'Both companies signed the distribution ______ yesterday afternoon.', blankWord: 'Agreement', hintPos: 'n', hintVi: 'Sự thỏa thuận, hợp đồng' }],
    'allocate': [{ sentence: 'The finance committee will ______ $50,000 to software upgrades.', blankWord: 'Allocate', hintPos: 'v', hintVi: 'Phân bổ' }],
    'ascertain': [{ sentence: 'Engineers ran diagnostics to ______ the root cause of the outage.', blankWord: 'Ascertain', hintPos: 'v', hintVi: 'Xác minh chắc chắn' }],
    'conducive': [{ sentence: 'Quiet workspaces are ______ to higher employee concentration.', blankWord: 'Conducive', hintPos: 'adj', hintVi: 'Có lợi cho, thúc đẩy' }],
    'discrepancy': [{ sentence: 'The auditor spotted a ______ between the receipt and the ledger.', blankWord: 'Discrepancy', hintPos: 'n', hintVi: 'Sự chênh lệch' }],
    'eligible': [{ sentence: 'Full-time staff are ______ for annual tuition reimbursement.', blankWord: 'Eligible', hintPos: 'adj', hintVi: 'Đủ điều kiện' }],
    'expedite': [{ sentence: 'Our carrier can ______ customs clearance for urgent medical cargo.', blankWord: 'Expedite', hintPos: 'v', hintVi: 'Đẩy nhanh' }],
    'feasible': [{ sentence: 'Expanding the warehouse this year is both practical and ______.', blankWord: 'Feasible', hintPos: 'adj', hintVi: 'Khả thi' }],
    'implement': [{ sentence: 'Human Resources will ______ the new remote-work policy next month.', blankWord: 'Implement', hintPos: 'v', hintVi: 'Triển khai, thực hiện' }],
    'mandatory': [{ sentence: 'Wearing protective eyewear is ______ inside the production area.', blankWord: 'Mandatory', hintPos: 'adj', hintVi: 'Bắt buộc' }],
    'prerequisite': [{ sentence: 'A valid license is a ______ for operating heavy machinery.', blankWord: 'Prerequisite', hintPos: 'n', hintVi: 'Điều kiện tiên quyết' }],
    'reconcile': [{ sentence: 'Accountants ______ bank statements at the end of every month.', blankWord: 'Reconcile', hintPos: 'v', hintVi: 'Đối chiếu số liệu' }],
    'rectify': [{ sentence: 'The billing office promised to ______ the error on your next statement.', blankWord: 'Rectify', hintPos: 'v', hintVi: 'Khắc phục sai sót' }],
    'reimburse': [{ sentence: 'The company will ______ you for hotel and meal receipts.', blankWord: 'Reimburse', hintPos: 'v', hintVi: 'Hoàn trả chi phí' }],
    'replenish': [{ sentence: 'Store clerks ______ display shelves every evening before closing.', blankWord: 'Replenish', hintPos: 'v', hintVi: 'Bổ sung hàng' }],
    'research': [{ sentence: 'The marketing team conducted extensive ______ before the launch.', blankWord: 'Research', hintPos: 'n, v', hintVi: 'Nghiên cứu' }],
    'résumé': [{ sentence: 'Please submit your updated ______ along with a cover letter.', blankWord: 'Résumé', hintPos: 'n', hintVi: 'Sơ yếu lý lịch, CV' }],
    'stipulate': [{ sentence: 'The warranty terms ______ that repairs must be done by certified technicians.', blankWord: 'Stipulate', hintPos: 'v', hintVi: 'Quy định rõ' }],
    'streamline': [{ sentence: 'Digital signatures will ______ our contract approval workflow.', blankWord: 'Streamline', hintPos: 'v', hintVi: 'Tinh giản quy trình' }],
    'update': [{ sentence: 'Remember to ______ your contact details in the employee portal.', blankWord: 'Update', hintPos: 'v, n', hintVi: 'Cập nhật' }],
    'verify': [{ sentence: 'Bank tellers always ______ customer identification before processing transfers.', blankWord: 'Verify', hintPos: 'v', hintVi: 'Xác minh' }]
  };

  // Interactive blanked collocation drills
  const EXTRA_COLLOCATIONS = {
    'abide by': [{ phrase: 'abide by safety regulations', blankPhrase: 'abide ______ safety regulations', answer: 'by', options: ['by', 'with', 'for', 'to'], vi: 'tuân thủ quy định an toàn' }],
    'comply': [{ phrase: 'comply with company policy', blankPhrase: 'comply ______ company policy', answer: 'with', options: ['with', 'by', 'to', 'for'], vi: 'tuân theo chính sách công ty' }],
    'comply with': [{ phrase: 'comply with safety standards', blankPhrase: '______ with safety standards', answer: 'comply', options: ['comply', 'apply', 'reply', 'supply'], vi: 'tuân thủ tiêu chuẩn an toàn' }],
    'eligible': [{ phrase: 'eligible for reimbursement', blankPhrase: 'eligible ______ reimbursement', answer: 'for', options: ['for', 'to', 'with', 'by'], vi: 'đủ điều kiện được hoàn tiền' }],
    'conducive': [{ phrase: 'conducive to productivity', blankPhrase: 'conducive ______ productivity', answer: 'to', options: ['to', 'for', 'with', 'in'], vi: 'có lợi cho năng suất' }],
    'adjacent': [{ phrase: 'adjacent to the station', blankPhrase: 'adjacent ______ the station', answer: 'to', options: ['to', 'at', 'by', 'with'], vi: 'liền kề nhà ga' }],
    'deadline': [{ phrase: 'meet a strict deadline', blankPhrase: '______ a strict deadline', answer: 'meet', options: ['meet', 'make', 'do', 'give'], vi: 'đáp ứng đúng hạn chót' }],
    'implement': [{ phrase: 'implement a new policy', blankPhrase: '______ a new policy', answer: 'implement', options: ['implement', 'complain', 'display', 'depart'], vi: 'triển khai chính sách mới' }],
    'allocate': [{ phrase: 'allocate funds for training', blankPhrase: '______ funds for training', answer: 'allocate', options: ['allocate', 'vacate', 'hesitate', 'decorate'], vi: 'phân bổ ngân sách cho đào tạo' }],
    'conduct': [{ phrase: 'conduct an annual audit', blankPhrase: '______ an annual audit', answer: 'conduct', options: ['conduct', 'deduct', 'instruct', 'produce'], vi: 'tiến hành kiểm toán hằng năm' }],
    'reconcile': [{ phrase: 'reconcile bank statements', blankPhrase: '______ bank statements', answer: 'reconcile', options: ['reconcile', 'compile', 'resign', 'decline'], vi: 'đối chiếu sao kê ngân hàng' }],
    'rectify': [{ phrase: 'rectify a billing error', blankPhrase: '______ a billing error', answer: 'rectify', options: ['rectify', 'notify', 'clarify', 'justify'], vi: 'khắc phục lỗi hóa đơn' }],
    'reimburse': [{ phrase: 'reimburse travel expenses', blankPhrase: '______ travel expenses', answer: 'reimburse', options: ['reimburse', 'disperse', 'endorse', 'immerse'], vi: 'hoàn trả chi phí công tác' }],
    'replenish': [{ phrase: 'replenish warehouse stock', blankPhrase: '______ warehouse stock', answer: 'replenish', options: ['replenish', 'abolish', 'publish', 'furnish'], vi: 'bổ sung hàng tồn kho' }],
    'expedite': [{ phrase: 'expedite priority delivery', blankPhrase: '______ priority delivery', answer: 'expedite', options: ['expedite', 'hesitate', 'postpone', 'prohibit'], vi: 'đẩy nhanh giao hàng ưu tiên' }],
    'streamline': [{ phrase: 'streamline workflow procedures', blankPhrase: '______ workflow procedures', answer: 'streamline', options: ['streamline', 'headline', 'deadline', 'outline'], vi: 'tinh giản quy trình làm việc' }],
    'solicit': [{ phrase: 'solicit customer feedback', blankPhrase: '______ customer feedback', answer: 'solicit', options: ['solicit', 'prohibit', 'deposit', 'audit'], vi: 'thu thập phản hồi khách hàng' }],
    'curb': [{ phrase: 'curb operating expenditure', blankPhrase: '______ operating expenditure', answer: 'curb', options: ['curb', 'urge', 'merge', 'serve'], vi: 'kiềm chế chi phí vận hành' }],
    'scrutiny': [{ phrase: 'under close scrutiny', blankPhrase: 'under ______ scrutiny', answer: 'close', options: ['close', 'heavy', 'tall', 'loud'], vi: 'dưới sự kiểm tra chặt chẽ' }],
    'warranty': [{ phrase: 'covered under warranty', blankPhrase: 'covered ______ warranty', answer: 'under', options: ['under', 'over', 'above', 'beside'], vi: 'được bảo hành' }],
    'agreement': [{ phrase: 'reach a mutual agreement', blankPhrase: '______ a mutual agreement', answer: 'reach', options: ['reach', 'arrive', 'do', 'bring'], vi: 'đạt được thỏa thuận chung' }],
    'reservation': [{ phrase: 'confirm a hotel reservation', blankPhrase: '______ a hotel reservation', answer: 'confirm', options: ['confirm', 'inform', 'perform', 'conform'], vi: 'xác nhận đặt phòng khách sạn' }],
    'appointment': [{ phrase: 'schedule an appointment', blankPhrase: '______ an appointment', answer: 'schedule', options: ['schedule', 'invent', 'assist', 'attend'], vi: 'lên lịch hẹn' }],
    'invoice': [{ phrase: 'settle an overdue invoice', blankPhrase: '______ an overdue invoice', answer: 'settle', options: ['settle', 'enroll', 'depart', 'borrow'], vi: 'thanh toán hóa đơn quá hạn' }],
    'complaint': [{ phrase: 'handle customer complaints', blankPhrase: '______ customer complaints', answer: 'handle', options: ['handle', 'cancel', 'travel', 'assemble'], vi: 'xử lý khiếu nại khách hàng' }],
    'customs': [{ phrase: 'clear customs promptly', blankPhrase: '______ customs promptly', answer: 'clear', options: ['clear', 'clean', 'close', 'claim'], vi: 'làm thủ tục thông quan nhanh' }],
    'prescription': [{ phrase: 'fill a prescription', blankPhrase: '______ a prescription', answer: 'fill', options: ['fill', 'feel', 'fall', 'fail'], vi: 'cấp thuốc theo đơn' }],
    'subscription': [{ phrase: 'renew an annual subscription', blankPhrase: '______ an annual subscription', answer: 'renew', options: ['renew', 'review', 'remove', 'repair'], vi: 'gia hạn gói đăng ký hằng năm' }],
    'lease': [{ phrase: 'terminate a commercial lease', blankPhrase: '______ a commercial lease', answer: 'terminate', options: ['terminate', 'nominate', 'estimate', 'hesitate'], vi: 'chấm dứt hợp đồng thuê' }],
    'itinerary': [{ phrase: 'revise a travel itinerary', blankPhrase: 'revise a travel ______', answer: 'itinerary', options: ['itinerary', 'inventory', 'stationery', 'warranty'], vi: 'chỉnh sửa lịch trình chuyến đi' }],
    'discrepancy': [{ phrase: 'investigate a billing discrepancy', blankPhrase: 'investigate a billing ______', answer: 'discrepancy', options: ['discrepancy', 'efficiency', 'vacancy', 'currency'], vi: 'điều tra sai lệch hóa đơn' }],
    'inventory': [{ phrase: 'conduct an inventory check', blankPhrase: '______ an inventory check', answer: 'conduct', options: ['conduct', 'construct', 'instruct', 'deduct'], vi: 'tiến hành kiểm kê tồn kho' }],
    'budget': [{ phrase: 'stay within budget', blankPhrase: 'stay ______ budget', answer: 'within', options: ['within', 'among', 'between', 'onto'], vi: 'giữ chi tiêu trong ngân sách' }],
    'schedule': [{ phrase: 'ahead of schedule', blankPhrase: '______ of schedule', answer: 'ahead', options: ['ahead', 'front', 'upper', 'before'], vi: 'sớm hơn tiến độ' }],
    'request': [{ phrase: 'available upon request', blankPhrase: 'available ______ request', answer: 'upon', options: ['upon', 'into', 'onto', 'over'], vi: 'có sẵn khi được yêu cầu' }],
    'charge': [{ phrase: 'free of charge', blankPhrase: 'free ______ charge', answer: 'of', options: ['of', 'for', 'from', 'with'], vi: 'miễn phí hoàn toàn' }],
    'stock': [{ phrase: 'currently out of stock', blankPhrase: 'currently ______ of stock', answer: 'out', options: ['out', 'off', 'away', 'from'], vi: 'hiện tại đã hết hàng' }],
    'access': [{ phrase: 'gain access to the database', blankPhrase: 'gain access ______ the database', answer: 'to', options: ['to', 'for', 'with', 'at'], vi: 'được quyền truy cập cơ sở dữ liệu' }],
    'compatible': [{ phrase: 'compatible with all devices', blankPhrase: 'compatible ______ all devices', answer: 'with', options: ['with', 'for', 'to', 'by'], vi: 'tương thích với mọi thiết bị' }],
    'enroll': [{ phrase: 'enroll in a training course', blankPhrase: 'enroll ______ a training course', answer: 'in', options: ['in', 'on', 'at', 'to'], vi: 'đăng ký tham gia khóa đào tạo' }],
    'specialize in': [{ phrase: 'specialize in corporate law', blankPhrase: 'specialize ______ corporate law', answer: 'in', options: ['in', 'on', 'at', 'for'], vi: 'chuyên về luật doanh nghiệp' }],
    'concentrate on': [{ phrase: 'concentrate on core tasks', blankPhrase: 'concentrate ______ core tasks', answer: 'on', options: ['on', 'in', 'at', 'with'], vi: 'tập trung vào nhiệm vụ cốt lõi' }],
    'conform to': [{ phrase: 'conform to safety rules', blankPhrase: 'conform ______ safety rules', answer: 'to', options: ['to', 'with', 'for', 'by'], vi: 'tuân theo quy tắc an toàn' }],
    'compensate': [{ phrase: 'compensate staff for overtime', blankPhrase: 'compensate staff ______ overtime', answer: 'for', options: ['for', 'with', 'to', 'by'], vi: 'bù đắp lương làm thêm giờ' }],
    'discount': [{ phrase: 'offer a 20% discount', blankPhrase: '______ a 20% discount', answer: 'offer', options: ['offer', 'refer', 'prefer', 'differ'], vi: 'áp dụng mức giảm giá 20%' }],
    'refund': [{ phrase: 'issue a full refund', blankPhrase: '______ a full refund', answer: 'issue', options: ['issue', 'insure', 'ensure', 'pursue'], vi: 'hoàn trả toàn bộ tiền' }],
    'proposal': [{ phrase: 'submit a budget proposal', blankPhrase: '______ a budget proposal', answer: 'submit', options: ['submit', 'admit', 'permit', 'remit'], vi: 'nộp bản đề xuất ngân sách' }],
    'approval': [{ phrase: 'subject to final approval', blankPhrase: 'subject ______ final approval', answer: 'to', options: ['to', 'for', 'with', 'on'], vi: 'chờ phê duyệt cuối cùng' }],
    'notice': [{ phrase: 'until further notice', blankPhrase: 'until ______ notice', answer: 'further', options: ['further', 'farther', 'more', 'most'], vi: 'cho đến khi có thông báo mới' }],
    'premises': [{ phrase: 'on company premises', blankPhrase: '______ company premises', answer: 'on', options: ['on', 'to', 'for', 'by'], vi: 'trong khuôn viên công ty' }],
    'record': [{ phrase: 'keep accurate records', blankPhrase: '______ accurate records', answer: 'keep', options: ['keep', 'hold', 'stay', 'do'], vi: 'lưu giữ hồ sơ chính xác' }],
    'survey': [{ phrase: 'conduct a customer survey', blankPhrase: '______ a customer survey', answer: 'conduct', options: ['conduct', 'collect', 'connect', 'contact'], vi: 'tiến hành khảo sát khách hàng' }],
    'research': [{ phrase: 'conduct market research', blankPhrase: 'conduct ______ research', answer: 'market', options: ['market', 'margin', 'manual', 'mutual'], vi: 'tiến hành nghiên cứu thị trường' }],
    'candidate': [{ phrase: 'shortlist qualified candidates', blankPhrase: 'shortlist ______ candidates', answer: 'qualified', options: ['qualified', 'quantified', 'justified', 'verified'], vi: 'chọn lọc ứng viên đủ tiêu chuẩn' }],
    'loan': [{ phrase: 'apply for a business loan', blankPhrase: 'apply ______ a business loan', answer: 'for', options: ['for', 'to', 'with', 'in'], vi: 'nộp đơn xin vay vốn kinh doanh' }],
    'debt': [{ phrase: 'pay off outstanding debt', blankPhrase: 'pay ______ outstanding debt', answer: 'off', options: ['off', 'out', 'in', 'by'], vi: 'thanh toán hết khoản nợ tồn đọng' }],
    'receipt': [{ phrase: 'provide an itemized receipt', blankPhrase: 'provide an ______ receipt', answer: 'itemized', options: ['itemized', 'authorized', 'organized', 'customized'], vi: 'cung cấp biên lai liệt kê chi tiết' }],
    'delivery': [{ phrase: 'estimated delivery date', blankPhrase: 'estimated ______ date', answer: 'delivery', options: ['delivery', 'discovery', 'recovery', 'directory'], vi: 'ngày giao hàng dự kiến' }],
    'revenue': [{ phrase: 'generate steady revenue', blankPhrase: '______ steady revenue', answer: 'generate', options: ['generate', 'operate', 'indicate', 'hesitate'], vi: 'tạo ra doanh thu ổn định' }],
    'merger': [{ phrase: 'announce a corporate merger', blankPhrase: 'announce a corporate ______', answer: 'merger', options: ['merger', 'ledger', 'carrier', 'courier'], vi: 'công bố thương vụ sáp nhập' }],
    'conference': [{ phrase: 'attend an annual conference', blankPhrase: '______ an annual conference', answer: 'attend', options: ['attend', 'extend', 'intend', 'depend'], vi: 'tham dự hội nghị thường niên' }],
    'reschedule': [{ phrase: 'reschedule a meeting', blankPhrase: '______ a meeting', answer: 'reschedule', options: ['reschedule', 'reconcile', 'reimburse', 'relocate'], vi: 'dời lịch cuộc họp' }],
    'relocate': [{ phrase: 'relocate headquarters overseas', blankPhrase: '______ headquarters overseas', answer: 'relocate', options: ['relocate', 'allocate', 'duplicate', 'indicate'], vi: 'chuyển trụ sở ra nước ngoài' }],
    'backup': [{ phrase: 'create a data backup', blankPhrase: '______ a data backup', answer: 'create', options: ['create', 'raise', 'attend', 'borrow'], vi: 'tạo bản sao lưu dữ liệu' }],
    'attach': [{ phrase: 'attach supporting documents', blankPhrase: '______ supporting documents', answer: 'attach', options: ['attach', 'obtain', 'attain', 'retain'], vi: 'đính kèm tài liệu chứng minh' }],
    'verify': [{ phrase: 'verify user credentials', blankPhrase: '______ user credentials', answer: 'verify', options: ['verify', 'notify', 'clarify', 'modify'], vi: 'xác minh thông tin người dùng' }],
    'update': [{ phrase: 'install a software update', blankPhrase: 'install a software ______', answer: 'update', options: ['update', 'upset', 'outlet', 'intake'], vi: 'cài đặt bản cập nhật phần mềm' }],
    'upgrade': [{ phrase: 'offer a complimentary upgrade', blankPhrase: 'offer a complimentary ______', answer: 'upgrade', options: ['upgrade', 'downturn', 'overdraft', 'outage'], vi: 'tặng nâng cấp hạng miễn phí' }],
    'transfer': [{ phrase: 'process a wire transfer', blankPhrase: 'process a wire ______', answer: 'transfer', options: ['transfer', 'transit', 'refund', 'invoice'], vi: 'xử lý lệnh chuyển khoản' }],
    'withdraw': [{ phrase: 'withdraw funds from an ATM', blankPhrase: '______ funds from an ATM', answer: 'withdraw', options: ['withdraw', 'withhold', 'withstand', 'outline'], vi: 'rút tiền từ cây ATM' }],
    'withhold': [{ phrase: 'withhold income tax', blankPhrase: '______ income tax', answer: 'withhold', options: ['withhold', 'withdraw', 'uphold', 'behold'], vi: 'khấu trừ thuế thu nhập' }],
    'overtime': [{ phrase: 'receive overtime pay', blankPhrase: 'receive ______ pay', answer: 'overtime', options: ['overtime', 'overdue', 'overcharge', 'overall'], vi: 'nhận lương làm thêm giờ' }],
    'commute': [{ phrase: 'daily commute to work', blankPhrase: 'daily ______ to work', answer: 'commute', options: ['commute', 'detour', 'shuttle', 'transit'], vi: 'quãng đường đi làm hằng ngày' }],
    'detour': [{ phrase: 'take an alternate detour', blankPhrase: 'take an alternate ______', answer: 'detour', options: ['detour', 'delay', 'deficit', 'deposit'], vi: 'đi theo đường vòng thay thế' }],
    'escort': [{ phrase: 'escort visitors to the lab', blankPhrase: '______ visitors to the lab', answer: 'escort', options: ['escort', 'export', 'report', 'support'], vi: 'hộ tống khách đến phòng lab' }],
    'refill': [{ phrase: 'request a prescription refill', blankPhrase: 'request a prescription ______', answer: 'refill', options: ['refill', 'refund', 'recall', 'repair'], vi: 'yêu cầu cấp thêm thuốc theo đơn' }],
    'diagnosis': [{ phrase: 'confirm a medical diagnosis', blankPhrase: 'confirm a medical ______', answer: 'diagnosis', options: ['diagnosis', 'prognosis', 'analysis', 'emphasis'], vi: 'xác nhận chẩn đoán y khoa' }],
    'discharge': [{ phrase: 'discharge a patient early', blankPhrase: '______ a patient early', answer: 'discharge', options: ['discharge', 'recharge', 'overcharge', 'enlarge'], vi: 'cho bệnh nhân xuất viện sớm' }],
    'amenity': [{ phrase: 'complimentary hotel amenities', blankPhrase: 'complimentary hotel ______', answer: 'amenities', options: ['amenities', 'penalties', 'quantities', 'priorities'], vi: 'tiện nghi khách sạn miễn phí' }],
    'vacancy': [{ phrase: 'fill a job vacancy', blankPhrase: 'fill a job ______', answer: 'vacancy', options: ['vacancy', 'currency', 'accuracy', 'frequency'], vi: 'tuyển người vào vị trí trống' }]
  };

  function escapeRegExp(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function normalizePosTag(posStr) {
    const first = String(posStr || '').split(/[,;/|]+/)[0].trim().toLowerCase();
    if (first === 'phr v' || first === 'v phr') return 'v';
    if (first === 'phr') return 'phr';
    return first || 'n';
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function pickPosTemplate(posTag, rawWord) {
    const low = String(rawWord || '').trim().toLowerCase();
    const candidates = {
      v: [
        'The operations group needs to ______ this matter before Friday.',
        'Please arrange to ______ these items as soon as possible.'
      ],
      adj: [
        'This ______ detail is essential for our quarterly plan.',
        'Management requested a very ______ summary before the noon call.'
      ],
      adv: [
        'All staff members should review the guidelines ______ before submitting.',
        'Please check every section ______ prior to final approval.'
      ],
      prep: [
        'Please update the schedule ______ the latest policy.',
        'The group adjusted the budget ______ recent guidelines.'
      ],
      n: [
        'We reviewed the ______ thoroughly during this morning’s briefing.',
        'Everyone discussed the ______ carefully ahead of tomorrow’s session.'
      ]
    };
    const list = candidates[posTag] || candidates.n;
    const wordRe = low ? new RegExp(`\\b${escapeRegExp(low)}\\b`, 'i') : null;
    return (wordRe && list.find(s => !wordRe.test(s))) || list[0];
  }

  function collectDistractors(targetAnswer, targetPos, primaryPool, targetCount) {
    const used = new Set([String(targetAnswer || '').trim().toLowerCase()]);
    const result = [];
    const globalPool = Array.isArray(window.TOEIC_VOCAB) ? window.TOEIC_VOCAB : [];

    const scanPool = (items, requireSamePos) => {
      if (!Array.isArray(items) || result.length >= targetCount) return;
      const candidates = shuffleArray(items);
      for (let i = 0; i < candidates.length && result.length < targetCount; i++) {
        const it = candidates[i];
        if (!it || !it.word) continue;
        const low = it.word.trim().toLowerCase();
        if (used.has(low)) continue;
        if (requireSamePos && normalizePosTag(it.pos) !== targetPos) continue;
        used.add(low);
        result.push(it.word);
      }
    };

    scanPool(primaryPool, true);
    scanPool(primaryPool, false);
    scanPool(globalPool, true);
    scanPool(globalPool, false);
    return result;
  }

  function buildClozeQuestion(wordItem, pool) {
    if (!wordItem || !wordItem.word) return null;
    const rawWord = String(wordItem.word).trim();
    const wordKey = rawWord.toLowerCase();
    const primaryPos = normalizePosTag(wordItem.pos);
    let stem = '';
    const answer = rawWord;
    const noParen = rawWord.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    const spoken = wordItem.spokenText
      ? String(wordItem.spokenText).trim()
      : rawWord.replace(/\(([^)]+)\)/g, ' $1 ').replace(/\s+/g, ' ').trim();

    const acceptedAnswers = [wordKey];
    if (noParen && noParen.toLowerCase() !== wordKey) {
      acceptedAnswers.push(noParen.toLowerCase());
    }
    if (spoken && spoken.toLowerCase() !== wordKey && !acceptedAnswers.includes(spoken.toLowerCase())) {
      acceptedAnswers.push(spoken.toLowerCase());
    }

    const bankEntries = CLOZE_BANK[wordKey];
    if (Array.isArray(bankEntries) && bankEntries.length) {
      const picked = bankEntries[Math.floor(Math.random() * bankEntries.length)];
      if (picked && picked.sentence && picked.sentence.includes('______')) {
        stem = picked.sentence;
      }
    }

    if (!stem && wordItem.example) {
      const ex = String(wordItem.example);
      const candidates = [rawWord];
      if (spoken && !candidates.includes(spoken)) candidates.push(spoken);
      if (noParen && !candidates.includes(noParen)) candidates.push(noParen);
      const topicLower = String(wordItem.topicEn || '').trim().toLowerCase();
      const roboticTopicPaste = /\bin this [^.!?\n]+ situation\b/i.test(ex);
      const topicLeaks = cand => Boolean(
        roboticTopicPaste || (
          topicLower &&
          cand.length >= 3 &&
          new RegExp(`\\b${escapeRegExp(cand)}`, 'i').test(topicLower) &&
          ex.toLowerCase().includes(topicLower)
        )
      );

      for (let i = 0; i < candidates.length; i++) {
        const cand = candidates[i];
        if (!cand) continue;
        const re = new RegExp(`\\b${escapeRegExp(cand)}\\b`, 'gi');
        const matches = ex.match(re);
        if (matches && matches.length) {
          if (topicLeaks(cand)) {
            continue;
          }
          const replaced = ex.replace(re, '______');
          if (replaced.includes('______')) {
            stem = replaced;
            break;
          }
        }
      }
    }

    if (!stem || !stem.includes('______')) {
      stem = pickPosTemplate(primaryPos, rawWord);
    }

    const distractors = collectDistractors(answer, primaryPos, pool, 3);
    const options = shuffleArray([answer, ...distractors]);

    return {
      wordId: wordItem.id || '',
      word: rawWord,
      pos: wordItem.pos || '',
      ipa: wordItem.ipa || '',
      meaning: wordItem.meaning || '',
      stem,
      answer,
      acceptedAnswers,
      options,
      example: wordItem.example || stem.replace(/______/g, noParen || answer),
      explain: `${rawWord} (${wordItem.pos || 'word'}): ${wordItem.meaning || ''}`
    };
  }

  const PREP_POOL = ['by', 'with', 'for', 'to', 'on', 'in', 'of', 'from', 'at', 'under', 'into', 'out'];
  const VERB_FILLERS = ['submit', 'confirm', 'conduct', 'approve', 'verify', 'review', 'process', 'arrange', 'update', 'resolve'];
  const NOUN_FILLERS = ['policy', 'budget', 'report', 'schedule', 'contract', 'deadline', 'request', 'invoice', 'account', 'service'];

  function buildCollocationQuestion(wordItem, allWords) {
    if (!wordItem || !wordItem.word) return null;
    const wordKey = String(wordItem.word).trim().toLowerCase();

    // 1. Curated interactive collocation drills first
    const extraList = EXTRA_COLLOCATIONS[wordKey];
    if (Array.isArray(extraList) && extraList.length) {
      const picked = extraList[Math.floor(Math.random() * extraList.length)];
      if (picked && picked.blankPhrase && picked.blankPhrase.includes('______') && picked.answer) {
        const opts = Array.isArray(picked.options) ? picked.options.slice() : [picked.answer];
        if (!opts.includes(picked.answer)) opts.unshift(picked.answer);
        const deduped = [...new Set(opts)].slice(0, 4);
        while (deduped.length < 4) {
          const filler = VERB_FILLERS.find(f => !deduped.includes(f)) || NOUN_FILLERS.find(f => !deduped.includes(f)) || `opt${deduped.length}`;
          deduped.push(filler);
        }
        const ansLow = String(picked.answer).toLowerCase();
        const inferredPos = PREP_POOL.includes(ansLow)
          ? 'prep'
          : (picked.blankPhrase.startsWith('______ ') || VERB_FILLERS.includes(ansLow)) ? 'v' : 'n';
        return {
          wordId: wordItem.id || '',
          word: wordItem.word,
          pos: inferredPos,
          phrase: picked.phrase,
          stem: picked.blankPhrase,
          answer: picked.answer,
          options: shuffleArray(deduped),
          meaningVi: picked.vi || wordItem.meaning || '',
          explain: `${picked.phrase}${picked.vi ? ` — ${picked.vi}` : ''}`
        };
      }
    }

    // 2. Fallback to wordItem.collocations or window.TOEIC_COLLOCATIONS
    const dictCols = (window.TOEIC_COLLOCATIONS && window.TOEIC_COLLOCATIONS[wordKey]) || [];
    const rawCols = Array.isArray(wordItem.collocations) && wordItem.collocations.length
      ? wordItem.collocations
      : dictCols;

    if (!Array.isArray(rawCols) || !rawCols.length) return null;

    const cleanCandidates = rawCols
      .map(c => String(c || '').replace(/\([^)]*\)/g, '').split('/')[0].trim())
      .filter(c => c.split(/\s+/).length >= 2);

    if (!cleanCandidates.length) return null;

    const phrase = cleanCandidates[Math.floor(Math.random() * cleanCandidates.length)];
    const tokens = phrase.split(/\s+/);
    const stopSet = new Set(['a', 'an', 'the', 'your', 'our', 'his', 'her', 'their']);

    // Prefer blanking a preposition, else a non-stopword token
    let blankIdx = tokens.findIndex(t => PREP_POOL.includes(t.toLowerCase()));
    if (blankIdx === -1) {
      const targetParts = wordKey.split(/\s+/);
      blankIdx = tokens.findIndex(t => !stopSet.has(t.toLowerCase()) && !targetParts.includes(t.toLowerCase()));
    }
    if (blankIdx === -1) {
      blankIdx = tokens.findIndex(t => !stopSet.has(t.toLowerCase()));
    }
    if (blankIdx === -1) blankIdx = 0;

    const answer = tokens[blankIdx];
    const blankTokens = tokens.slice();
    blankTokens[blankIdx] = '______';
    const stem = blankTokens.join(' ');
    const ansLower = answer.toLowerCase();

    const distractorSet = new Set([ansLower]);
    const distractors = [];

    if (PREP_POOL.includes(ansLower)) {
      shuffleArray(PREP_POOL).forEach(p => {
        if (distractors.length < 3 && !distractorSet.has(p)) {
          distractorSet.add(p);
          distractors.push(p);
        }
      });
    } else {
      const ansWordMatch = (window.TOEIC_VOCAB || []).find(it => it && it.word && it.word.trim().toLowerCase() === ansLower);
      const blankPos = ansWordMatch ? normalizePosTag(ansWordMatch.pos) : (blankIdx === 0 ? 'v' : 'n');
      const pool = Array.isArray(allWords) && allWords.length ? allWords : (window.TOEIC_VOCAB || []);
      const samePosPool = shuffleArray(pool).filter(it => it && it.word && !/\s/.test(it.word.trim()) && normalizePosTag(it.pos) === blankPos);
      const anyPool = shuffleArray(pool).filter(it => it && it.word && !/\s/.test(it.word.trim()));
      const orderedPool = [...samePosPool, ...anyPool];
      for (let i = 0; i < orderedPool.length && distractors.length < 3; i++) {
        const cand = orderedPool[i].word.trim().toLowerCase();
        if (!distractorSet.has(cand) && cand !== wordKey) {
          distractorSet.add(cand);
          distractors.push(cand);
        }
      }
      const backupFillers = shuffleArray(blankPos === 'v' ? VERB_FILLERS : NOUN_FILLERS);
      for (let i = 0; i < backupFillers.length && distractors.length < 3; i++) {
        const cand = backupFillers[i];
        if (!distractorSet.has(cand)) {
          distractorSet.add(cand);
          distractors.push(cand);
        }
      }
    }

    const ansBlankPos = PREP_POOL.includes(ansLower) ? 'prep' : (blankIdx === 0 ? 'v' : 'n');
    return {
      wordId: wordItem.id || '',
      word: wordItem.word,
      pos: ansBlankPos,
      phrase,
      stem,
      answer,
      options: shuffleArray([answer, ...distractors]),
      meaningVi: wordItem.meaning || '',
      explain: `Cụm từ chuẩn TOEIC: "${phrase}" (${wordItem.meaning || ''})`
    };
  }

  function resolveWordById(id, wordResolver) {
    if (!id) return null;
    if (typeof wordResolver === 'function') return wordResolver(id) || null;
    if (wordResolver instanceof Map) return wordResolver.get(id) || null;
    if (wordResolver && typeof wordResolver === 'object') return wordResolver[id] || null;
    const all = Array.isArray(window.TOEIC_VOCAB) ? window.TOEIC_VOCAB : [];
    return all.find(w => w.id === id) || null;
  }

  function buildFamilyPosStem(wordItem) {
    const rawWord = String(wordItem.word || '').trim();
    const pos = normalizePosTag(wordItem.pos);
    const topicLower = String(wordItem.topicEn || '').trim().toLowerCase();

    if (wordItem.example) {
      const ex = String(wordItem.example);
      const re = new RegExp(`\\b${escapeRegExp(rawWord)}\\b`, 'gi');
      const matches = ex.match(re);
      const topicLeaks = Boolean(
        topicLower &&
        rawWord.length >= 3 &&
        new RegExp(`\\b${escapeRegExp(rawWord)}`, 'i').test(topicLower) &&
        ex.toLowerCase().includes(topicLower)
      );
      if (matches && matches.length && !topicLeaks) {
        const masked = ex.replace(re, '______');
        if (masked.includes('______')) return masked;
      }
    }

    if (pos === 'n') {
      return 'The committee reviewed the new ______ during this morning’s meeting.';
    }
    if (pos === 'v') {
      return 'Our team plans to ______ the new procedure before the end of the quarter.';
    }
    if (pos === 'adj') {
      return 'The supervisor proposed a very ______ approach to reduce operating costs.';
    }
    if (pos === 'adv') {
      return 'All employees must complete the safety checklist ______ before leaving the site.';
    }
    return 'Please choose the correct word form for ______ in this business context.';
  }

  function buildFamilyQuestion(wordItem, vocabById) {
    if (!wordItem || !Array.isArray(wordItem.familyIds) || !wordItem.familyIds.length) {
      return null;
    }

    const answer = String(wordItem.word || '').trim();
    const answerLow = answer.toLowerCase();
    const targetPos = normalizePosTag(wordItem.pos);
    const used = new Set([answerLow]);
    const siblings = [];

    for (let i = 0; i < wordItem.familyIds.length; i++) {
      const peer = resolveWordById(wordItem.familyIds[i], vocabById);
      if (!peer || !peer.word) continue;
      const low = peer.word.trim().toLowerCase();
      if (used.has(low)) continue;
      used.add(low);
      siblings.push(peer);
    }

    if (!siblings.length) return null;

    // Prefer genuine morphological family siblings with a distinct POS from the target
    const distinctPosSiblings = siblings.filter(s => normalizePosTag(s.pos) !== targetPos);
    const samePosSiblings = siblings.filter(s => normalizePosTag(s.pos) === targetPos);
    const orderedSiblings = [...distinctPosSiblings, ...samePosSiblings];

    const stem = buildFamilyPosStem(wordItem);
    const optionWords = [answer];
    const usedPosTags = new Set([targetPos]);
    orderedSiblings.slice(0, 3).forEach(s => {
      optionWords.push(s.word);
      usedPosTags.add(normalizePosTag(s.pos));
    });

    if (optionWords.length < 4) {
      const all = Array.isArray(window.TOEIC_VOCAB) ? window.TOEIC_VOCAB : [];
      const rootPrefix = answerLow.replace(/[^a-z]/g, '').slice(0, 4);
      const isSingleWord = w => !/\s/.test(String(w || '').trim());

      // 1. Prefer extra shared-root (>=4 chars) morphological siblings with distinct POS
      if (rootPrefix.length >= 4) {
        const rootPeers = all.filter(w => {
          if (!w || !w.word || !isSingleWord(w.word)) return false;
          const low = w.word.trim().toLowerCase();
          if (used.has(low)) return false;
          return low.replace(/[^a-z]/g, '').startsWith(rootPrefix) && normalizePosTag(w.pos) !== targetPos;
        });
        for (let i = 0; i < rootPeers.length && optionWords.length < 4; i++) {
          const low = rootPeers[i].word.trim().toLowerCase();
          if (used.has(low)) continue;
          used.add(low);
          optionWords.push(rootPeers[i].word);
          usedPosTags.add(normalizePosTag(rootPeers[i].pos));
        }
      }

      // 2. Pad remaining slots ONLY with distinct-POS single words (never same-POS unrelated words!)
      if (optionWords.length < 4) {
        const sameTopic = all.filter(w => w && w.setId === wordItem.setId);
        const candidates = shuffleArray([...sameTopic, ...shuffleArray(all).slice(0, 80)]);
        // First pass: prefer POS tags not yet represented among options
        for (let pass = 0; pass < 2 && optionWords.length < 4; pass++) {
          for (let i = 0; i < candidates.length && optionWords.length < 4; i++) {
            const w = candidates[i];
            if (!w || !w.word || !isSingleWord(w.word)) continue;
            const low = w.word.trim().toLowerCase();
            if (used.has(low)) continue;
            const wPos = normalizePosTag(w.pos);
            if (!wPos || wPos === targetPos) continue;
            if (pass === 0 && usedPosTags.has(wPos)) continue;
            used.add(low);
            usedPosTags.add(wPos);
            optionWords.push(w.word);
          }
        }
      }
    }

    if (optionWords.length < 2) return null;

    return {
      wordId: wordItem.id || '',
      word: answer,
      pos: '',
      ipa: wordItem.ipa || '',
      meaning: '',
      meaningVi: 'Chọn đúng dạng từ loại (n / v / adj / adv) phù hợp với vị trí chỗ trống',
      stem,
      answer,
      options: shuffleArray(optionWords),
      familyWords: siblings.map(s => ({
        id: s.id,
        word: s.word,
        pos: s.pos,
        ipa: s.ipa,
        meaning: s.meaning
      })),
      explain: `Từ loại cần điền là (${wordItem.pos || 'n'}): ${answer} — ${wordItem.meaning || ''}`
    };
  }

  if (window.ToeicIPA && typeof window.ToeicIPA.resolvePair === 'function') {
    CONFUSABLE_PAIRS.forEach(pair => {
      (pair.items || []).forEach(it => {
        const pairIpa = window.ToeicIPA.resolvePair(it.word, it.pos, it.ipa, '');
        it.ipaUS = pairIpa.ipaUS || it.ipa || '';
        it.ipaUK = pairIpa.ipaUK || it.ipa || '';
      });
    });
    PARAPHRASE_PAIRS.forEach(pair => {
      [pair.termA, pair.termB].forEach(it => {
        if (!it) return;
        const pairIpa = window.ToeicIPA.resolvePair(it.word, it.pos, it.ipa, '');
        it.ipaUS = pairIpa.ipaUS || it.ipa || '';
        it.ipaUK = pairIpa.ipaUK || it.ipa || '';
      });
    });
  }

  window.TOEIC_CONFUSABLE_PAIRS = CONFUSABLE_PAIRS;
  window.TOEIC_PARAPHRASE_PAIRS = PARAPHRASE_PAIRS;
  window.TOEIC_CLOZE_BANK = CLOZE_BANK;
  window.TOEIC_EXTRA_COLLOCATIONS = EXTRA_COLLOCATIONS;

  window.ToeicEnrichment = {
    getConfusablePairs: () => CONFUSABLE_PAIRS,
    getParaphrasePairs: () => PARAPHRASE_PAIRS,
    buildClozeQuestion,
    buildCollocationQuestion,
    buildFamilyQuestion
  };
})();
