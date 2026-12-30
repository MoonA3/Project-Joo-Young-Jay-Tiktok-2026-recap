/* ============================================================
   PART IX: WHO WANTS TO BE A MILLIONAIRE — FLAMINGO XMAS SPECIAL
   Self-contained interactive TV game show module
   ============================================================ */
(function () {
  "use strict";

  const WWTBAM_BASE = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/wttbam/";
  const INTRO_VIDEO = "wwtbam-intro-clean.mp4?v=2";
  const SFX_BASE = "wwtbam-sfx/";
  const SFX_VER = "?v=4";

  const encodePath = (p) => {
    if (typeof window.resolveMediaUrl === "function") {
      return window.resolveMediaUrl(p);
    }
    const [base, qs] = p.split("?");
    const enc = base.split("/").map((seg) => encodeURIComponent(seg)).join("/");
    return qs ? `${enc}?${qs}` : enc;
  };

  const QUESTIONS = [
    {
      tier: 1,
      prize: "₩100,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · WARM-UP",
      submittedBy: "Kendall 🦩",
      submissionImg: WWTBAM_BASE + "kendall-husband-submission.png",
      qEn: "Who is Kendall's actual husband?",
      qKo: "켄달의 진짜 남편은 누구일까요?",
      options: [
        { k: "A", text: "Changmin", sub: "창민" },
        { k: "B", text: "Gyu", sub: "규" },
        { k: "C", text: "YoungJay", sub: "영제이" },
        { k: "D", text: "He's Single", sub: "그는 솔로임 (싱글)" }
      ],
      answer: 3,
      factEn: "Submitted by Kendall 🦩 — PLOT TWIST!! Answer: D. He's Single! (Kendall literally updated it last-second to remove Kyum & make 'He's Single' the right answer 💀💜)",
      factKo: "켄달 🦩 출제 문제 — 대반전!! 정답은 D. 그는 솔로임(He's Single)! (영제이인 줄 알았죠?! 마지막에 긴급 수정됨 💀💜)",
      friendHint: {
        caller: "Kendall",
        avatar: "💜",
        line: "HAHAHA don't get too confident clicking C!! Plot twist update — the real answer is D, He's Single!! 😈💜"
      },
      chatVotes: [7, 6, 22, 65],
      chatLines: [
        "Kendall: PLOT TWIST!! Pick D — He's Single!! 😂💜",
        "Josie: NOT YJ THINKING IT'S C 😭 Pick D!!",
        "Wonton: Instant Q1 drama 💀 Pick D!"
      ]
    },
    {
      tier: 2,
      prize: "₩200,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · WARM-UP",
      submittedBy: "Josie 💌",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-24 234825.png",
      qEn: "What does Josie drink every morning?",
      qKo: "조시가 매일 아침 마시는 음료는 무엇일까요?",
      options: [
        { k: "A", text: "Black coffee", sub: "블랙 커피" },
        { k: "B", text: "Iced latte", sub: "아이스 라떼" },
        { k: "C", text: "Iced coffee", sub: "아이스 커피" },
        { k: "D", text: "Water", sub: "물" }
      ],
      answer: 1,
      factEn: "Submitted by Josie 💌 — Answer: B. Iced latte! Never skip the morning iced latte ☕🧊",
      factKo: "조시 💌 출제 문제 — 정답은 B. 아이스 라떼! 매일 아침의 필수템 ☕🧊",
      friendHint: {
        caller: "Josie",
        avatar: "💌",
        line: "Ooh careful between B and C! I need that creamy milk with my espresso on ice — go with B, Iced latte! ☕"
      },
      chatVotes: [8, 66, 20, 6],
      chatLines: [
        "Josie: Hehe don't mix up B and C!! ☕",
        "Kendall: Definitely B — Iced latte every morning!",
        "Wonton: clearly D, water only 💀 (jk pick B)"
      ]
    },
    {
      tier: 3,
      prize: "₩300,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · WARM-UP",
      submittedBy: "블루버드(철규) 🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-24 125917.png",
      qEn: "26년 8월 빅매치 당시 블루버드(철규)가 보낸 TTU(틱톡 유니버스) 선물 횟수는?",
      qKo: "During the August 2026 Big Match, how many TikTok Universes (TTU) did Bluebird send?",
      options: [
        { k: "A", text: "2개 (2 TTUs)", sub: "2 TikTok Universes" },
        { k: "B", text: "3개 (3 TTUs)", sub: "3 TikTok Universes" },
        { k: "C", text: "5개 (5 TTUs)", sub: "5 TikTok Universes" },
        { k: "D", text: "1개 (1 TTU)", sub: "1 TikTok Universe" }
      ],
      answer: 1,
      factEn: "Submitted by 블루버드(철규) 🦩 — Answer: B. 3개 (3 TikTok Universes)!! Legendary August Big Match carry!",
      factKo: "블루버드(철규) 🦩 출제 문제 — 정답은 B. 3개!! 8월 빅매치 레전드 캐리!",
      friendHint: {
        caller: "Bluebird (블루버드)",
        avatar: "💙",
        line: "영제이 형!! 2개는 아니고 5개도 아니에요~ 딱 기분 좋은 숫자 3개!! B번 가시죠!! 💙"
      },
      chatVotes: [16, 67, 12, 5],
      chatLines: [
        "Bluebird: 형 이거 맞히면 진짜 인정 💙",
        "Wonton: THREE UNIVERSES!! Pick B!!",
        "Josie: B!! 3 TTUs in August!!"
      ]
    },
    {
      tier: 4,
      prize: "₩500,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · WARM-UP",
      submittedBy: "Carlos S 🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-28 095901.png",
      qEn: "What souvenir did YJ bring from Japan?",
      qKo: "영제이가 일본 여행에서 가져온 기념품(?)은 무엇일까요?",
      options: [
        { k: "A", text: "A new tenga", sub: "새 텐가" },
        { k: "B", text: "A new maid's outfit", sub: "새 메이드복" },
        { k: "C", text: "An STD", sub: "성병..." },
        { k: "D", text: "A sunburn", sub: "화상 (햇볕에 탐)" }
      ],
      answer: 3,
      factEn: "Submitted by Carlos S 🦩 — Answer: D. A sunburn! (Thank goodness it wasn't A, B, or C 💀☀️)",
      factKo: "카를로스(Carlos S) 🦩 출제 문제 — 정답은 D. 햇볕 화상(선번)! A, B, C가 아니라서 천만다행 💀☀️",
      friendHint: {
        caller: "Carlos",
        avatar: "🐉",
        line: "LMAOOO ignore A, B, and C — you came back crispy red from the sun!! Pick D, A sunburn! ☀️🔥"
      },
      chatVotes: [14, 11, 6, 69],
      chatLines: [
        "Carlos: These options are pure evil 😂 Pick D!",
        "Josie: A SUNBURN!! Lobster YJ 🦞 Pick D!!",
        "Wonton: are we 100% sure it wasn't A or B though 👀"
      ]
    },
    {
      tier: 5,
      prize: "₩1,000,000",
      safe: true,
      category: "FLAM FAM SUBMISSION · ★ SAFE HAVEN",
      submittedBy: "Wonton (Won Moon) 😈",
      submissionImg: WWTBAM_BASE + "wonton-streak-15.jpg",
      qEn: "What's the biggest streak that Wonton took from YJ?",
      qKo: "완탄이 영제이에게서 빼앗은 가장 큰 연승 기록은 몇 연승일까요?",
      options: [
        { k: "A", text: "12", sub: "12연승 (WIN × 12)" },
        { k: "B", text: "13", sub: "13연승 (WIN × 13)" },
        { k: "C", text: "14", sub: "14연승 (WIN × 14)" },
        { k: "D", text: "15", sub: "15연승 (WIN × 15)" }
      ],
      answer: 3,
      factEn: "Submitted by Wonton (Won Moon) 😈 — Answer: D. 15!! Nov 6, 2026: 'Betrayed by Wonton' sniped YJ's massive WIN × 15 streak!!",
      factKo: "완탄(Won Moon) 😈 출제 문제 — 정답은 D. 15연승!! 11월 6일 전설의 배신 스나이핑으로 WIN × 15 연승을 끊어버림!!",
      friendHint: {
        caller: "Wonton",
        avatar: "😈",
        line: "HAHAHA remember Nov 6 when TP begged 'dont Wonton 15 wins'?! Pick D — 15 wins!! 😈🔥"
      },
      chatVotes: [9, 11, 14, 66],
      chatLines: [
        "Wonton: D!! 15 wins — greatest heist of 2026 😈",
        "TP AUJ: dont Wonton 15 wins 😭 Pick D!!",
        "Josie: Still traumatic 💀 definitely D!"
      ]
    },
    {
      tier: 6,
      prize: "₩2,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · DRAMA ALERT",
      submittedBy: "Kendall 🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-28 095829.png",
      qEn: "How many times has YJ cheated on Kendall?",
      qKo: "영제이는 켄달 몰래 몇 번이나 바람을 피웠을까요?",
      options: [
        { k: "A", text: "Never", sub: "단 한 번도 없음" },
        { k: "B", text: "10", sub: "10번" },
        { k: "C", text: "100", sub: "100번" },
        { k: "D", text: "Too many to count", sub: "셀 수 없이 많음" }
      ],
      answer: 3,
      factEn: "Submitted by Kendall 🦩 ('Ooh, fun question') — Answer: D. Too many to count!! Caught in 4K 📸💔",
      factKo: "켄달 🦩 출제 문제 ('재밌는 질문~') — 정답은 D. 셀 수 없이 많음!! 완벽하게 딱 걸림 📸💔",
      friendHint: {
        caller: "Kendall",
        avatar: "💜",
        line: "Don't you DARE click 'Never'!! Be honest with yourself — it's D, Too many to count!! 😤💜"
      },
      chatVotes: [5, 7, 13, 75],
      chatLines: [
        "Kendall: D!! TOO MANY TO COUNT!! 😤💜",
        "Josie: If YJ clicks A the whole chat is rioting 😂 Pick D!",
        "Bran: 1000% D, zero hesitation 💀"
      ]
    },
    {
      tier: 7,
      prize: "₩4,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · 2026 LORE",
      submittedBy: "Carlos S 🦩",
      submissionImg: WWTBAM_BASE + "carlos-wallet-jjimbang.png",
      qEn: "In which type of establishment did YJ lose his wallet this year?",
      qKo: "올해 영제이가 지갑을 잃어버린 장소는 어디였을까요?",
      options: [
        { k: "A", text: "Nunu Hotel", sub: "누누 호텔" },
        { k: "B", text: "Bbq place", sub: "고기집 (BBQ 식당)" },
        { k: "C", text: "Jjimbang", sub: "찜질방" },
        { k: "D", text: "Kyum's Place", sub: "겸이네 집" }
      ],
      answer: 2,
      factEn: "Submitted by Carlos S 🦩 — Answer: C. Jjimbang (찜질방)! Got too relaxed in the sauna and left the wallet behind 🧖‍♂️💸",
      factKo: "카를로스(Carlos S) 🦩 출제 문제 — 정답은 C. 찜질방(Jjimbang)! 사우나에서 너무 힐링하다 지갑을 두고 옴 🧖‍♂️💸",
      friendHint: {
        caller: "Carlos",
        avatar: "🐉",
        line: "Haha not Nunu Hotel and not the BBQ place — think steamy Korean sauna!! It's C, Jjimbang! 🧖‍♂️"
      },
      chatVotes: [11, 15, 65, 9],
      chatLines: [
        "Carlos: C!! Jjimbang!! 🧖‍♂️💸",
        "Wonton: 'Nunu Hotel' and 'Kyum's Place' are foul 😭 Pick C!",
        "Bluebird: C번 찜질방!! ㅋㅋㅋ 🧖‍♂️"
      ]
    },
    {
      tier: 8,
      prize: "₩8,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · 2026 LORE",
      submittedBy: "josie_amaretto 🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-28 095939.png",
      qEn: "How many sunburns did YJ get this year?",
      qKo: "올해 영제이가 햇볕에 탄(선번) 횟수는 총 몇 번일까요?",
      options: [
        { k: "A", text: "1", sub: "1번" },
        { k: "B", text: "0", sub: "0번" },
        { k: "C", text: "4", sub: "4번" },
        { k: "D", text: "2", sub: "2번" }
      ],
      answer: 3,
      factEn: "Submitted by josie_amaretto 🦩 — Answer: D. 2 sunburns! Please wear sunscreen in 2027 YJ 🧴☀️",
      factKo: "조시(josie_amaretto) 🦩 출제 문제 — 정답은 D. 무려 2번!! 2027년엔 선크림 꼭 바르자 🧴☀️",
      friendHint: {
        caller: "Josie",
        avatar: "💌",
        line: "Not once, not four times — you got roasted TWICE this year!! Go with D, 2! 🦞☀️"
      },
      chatVotes: [19, 5, 10, 66],
      chatLines: [
        "Josie: Twice!! Buy sunscreen please 😭 Pick D!",
        "Carlos: Lobster YJ x2 lmaooo D!!",
        "Kendall: Definitely D — 2 sunburns!!"
      ]
    },
    {
      tier: 9,
      prize: "₩16,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · EVIL ROUND 😈",
      submittedBy: "MeowKurse Brains (Bran) 🐈‍⬛",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-28 100141.png",
      qEn: "How many days does it take to refill his hand cream and how many days does it take to finish one bottle?",
      qKo: "영제이의 핸드크림을 리필하는 데 며칠, 한 통을 다 쓰는 데 며칠이 걸릴까요?",
      options: [
        { k: "A", text: "1 day, 1 year", sub: "1일, 1년" },
        { k: "B", text: "1 month, 1 month", sub: "1개월, 1개월" },
        { k: "C", text: "1 release of mayo, it doesn't run out", sub: "마요네즈 한 번 짜면 평생 안 줄어듦" },
        { k: "D", text: "YJ doesn't wash his hands anyway", sub: "어차피 영제이는 손을 안 씻음" }
      ],
      answer: 2,
      factEn: "Submitted by MeowKurse Brains (Bran) 🐈‍⬛ — Answer: C. 1 release of mayo, it doesn't run out! (Bran's note: 'although D is also correct but he won't admit it' 💀)",
      factKo: "브랜(MeowKurse) 🐈‍⬛ 출제 문제 — 정답은 C! (브랜의 추가 메모: '사실 D도 정답인데 영제이가 인정 안 할 듯' 💀)",
      friendHint: {
        caller: "Bran",
        avatar: "🐈‍⬛",
        line: "😈 Pure evil question time! Honestly D is also true, even if you won't admit it — but the official answer is C, 1 release of mayo, it doesn't run out!"
      },
      chatVotes: [7, 6, 65, 22],
      chatLines: [
        "Bran: 😈 C!! (Although D is also correct, don't lie 💀)",
        "Carlos: INFINITE HAND CREAM LORE LMAOOO C!!",
        "Josie: I'M CRYING 😂 Pick C!!"
      ]
    },
    {
      tier: 10,
      prize: "₩32,000,000",
      safe: true,
      category: "FLAM FAM SUBMISSION · ★ SAFE HAVEN",
      submittedBy: "Carlos S 🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-28 095702.png",
      qEn: "Out of all these stickers, which one was the first one YJ created?",
      qKo: "다음 스티커들 중 영제이가 가장 먼저 만든 스티커는 무엇일까요?",
      options: [
        { k: "A", text: "100% bottom sticker", sub: "100% 바텀 스티커" },
        { k: "B", text: "tornado bottom sticker", sub: "토네이도 바텀 스티커" },
        { k: "C", text: "tsunami sticker", sub: "쓰나미 스티커" },
        { k: "D", text: "YJ's yoman sticker", sub: "영제이의 요맨 스티커" }
      ],
      answer: 1,
      factEn: "Submitted by Carlos S 🦩 ('Then an easy one') — Answer: B. tornado bottom sticker! The legendary OG sticker 🌪️",
      factKo: "카를로스(Carlos S) 🦩 출제 ('쉬운 문제!') — 정답은 B. 토네이도 바텀 스티커! 전설의 첫 스티커 🌪️",
      friendHint: {
        caller: "Carlos",
        avatar: "🐉",
        line: "Don't mix it up with 100% bottom — the OG first sticker was B, tornado bottom sticker! 🌪️"
      },
      chatVotes: [18, 69, 7, 6],
      chatLines: [
        "Carlos: Safe haven gift hehe — B!! 🌪️",
        "Josie: TORNADO BOTTOM!! Iconic first sticker 😂",
        "Wonton: Pick B and lock in ₩32M 💀"
      ]
    },
    {
      tier: 11,
      prize: "₩64,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · SPECIAL ROUND",
      submittedBy: "Emmanuel_🎮♊🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-24 125948.png",
      qEn: "What is the name of Emmanuel's dog?",
      qKo: "에마누엘의 강아지 이름은 무엇일까요?",
      options: [
        { k: "A", text: "Ami", sub: "아미" },
        { k: "B", text: "Moa", sub: "모아" },
        { k: "C", text: "Engene", sub: "엔진" },
        { k: "D", text: "Carat", sub: "캐럿" }
      ],
      answer: 1,
      factEn: "Submitted by Emmanuel 🎮♊🦩 — Answer: B. Moa! (All 4 choices were clever K-Pop fandom names!)",
      factKo: "에마누엘 🎮♊🦩 출제 문제 — 정답은 B. Moa(모아)! (보기 4개 다 K-POP 팬덤명 센스!)",
      friendHint: {
        caller: "Bran",
        avatar: "🐈‍⬛",
        line: "All four sound like K-Pop fandoms, right?! Think TXT's fandom name — I'm 90% sure Emmanuel's dog is B, Moa!"
      },
      chatVotes: [12, 68, 10, 10],
      chatLines: [
        "Emmanuel: All K-pop fandom names hehe 🐶",
        "Josie: MOA!! Like TXT!! Pick B!!",
        "Bluebird: B번 모아 귀여워 🐶"
      ]
    },
    {
      tier: 12,
      prize: "₩125,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · SPECIAL ROUND",
      submittedBy: "Moon Sun (문썬) 🐼🎄",
      submissionImg: WWTBAM_BASE + "moonsun-question.png",
      qEn: "제가 가장 많이 쓴 코인은 몇 코인 일까요?",
      qKo: "What is the highest number of coins Moon Sun has ever spent?",
      options: [
        { k: "A", text: "1,500 코인", sub: "1,500 Coins" },
        { k: "B", text: "1,088 코인", sub: "1,088 Coins" },
        { k: "C", text: "1,000 코인", sub: "1,000 Coins" },
        { k: "D", text: "1,200 코인", sub: "1,200 Coins" }
      ],
      answer: 1,
      factEn: "Submitted by Moon Sun (문썬) 🐼🎄 — Answer: B. 1,088 Coins! Not 1,500 or 1,000 — exact 1,088!",
      factKo: "문썬(Moon Sun) 🐼🎄 출제 문제 — 정답은 B. 1,088 코인!! 1500도 1000도 아닌 딱 1,088 코인!",
      friendHint: {
        caller: "Moon Sun (문썬)",
        avatar: "🐼",
        line: "영제이 형!! 딱 떨어지는 1000이나 1500 같죠? 함정이에요~ 8이 두 번 들어간 B번, 1,088 코인!! 🐼🎄"
      },
      chatVotes: [14, 68, 12, 6],
      chatLines: [
        "Moon Sun: 🐼 1500? 1000? 헷갈리지 마세요ㅋㅋ",
        "Bluebird: B번!! 딱 1,088 코인!! 🐼🎄",
        "Josie: Suspiciously specific number = always right! Pick B!!"
      ]
    },
    {
      tier: 13,
      prize: "₩250,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · SPECIAL ROUND",
      submittedBy: "MeowKurse Brains (Bran) 🐈‍⬛",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-24 125819.png",
      qEn: "How many gifter levels has Mucus (MeowKurse/Bran) increased since first coming to YJ's live till now? 😈",
      qKo: "뮤커스(브랜)가 영제이 방송에 처음 온 이후 지금까지 올린 기프터 레벨 수는? 😈",
      options: [
        { k: "A", text: "4 levels", sub: "4 레벨" },
        { k: "B", text: "5 levels", sub: "5 레벨" },
        { k: "C", text: "6 levels", sub: "6 레벨" },
        { k: "D", text: "7 levels", sub: "7 레벨" }
      ],
      answer: 2,
      factEn: "Submitted by MeowKurse Brains (Bran) 🐈‍⬛ — Answer: C. 6 whole gifter levels! Silently supporting & loudly commenting!",
      factKo: "브랜(MeowKurse) 🐈‍⬛ 출제 문제 — 정답은 C. 무려 6레벨 상승! 조용히 응원하고 시끄럽게 댓글 다는 중!",
      friendHint: {
        caller: "Bran",
        avatar: "🐈‍⬛",
        line: "😈 Hehe... more than 5, not quite 7! My wallet remembers every single one of those levels — go with C!"
      },
      chatVotes: [8, 19, 62, 11],
      chatLines: [
        "Bran: 😈 Let's see how well you pay attention YJ!",
        "Josie: I remember Mucus leveling up SO many times — C!!",
        "Wonton: 6 levels!! C!!"
      ]
    },
    {
      tier: 14,
      prize: "₩500,000,000",
      safe: false,
      category: "FLAM FAM SUBMISSION · PENULTIMATE ROUND",
      submittedBy: "Lexia 📚❄️",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-27 003732.png",
      qEn: "What does Lexia do for work?",
      qKo: "렉시아(Lexia)의 직업은 무엇일까요?",
      options: [
        { k: "A", text: "Therapist", sub: "심리 상담사 (테라피스트)" },
        { k: "B", text: "Office worker", sub: "회사원" },
        { k: "C", text: "Librarian", sub: "도서관 사서" },
        { k: "D", text: "Food service", sub: "요식업" }
      ],
      answer: 2,
      factEn: "Submitted by Lexia 📚❄️ — Answer: C. Librarian! Surrounded by books every day 📖✨",
      factKo: "렉시아(Lexia) 📚❄️ 출제 문제 — 정답은 C. 도서관 사서(Librarian)! 책과 함께하는 매일 📖✨",
      friendHint: {
        caller: "Lexia",
        avatar: "📚",
        line: "Shhh... think quiet shelves and lots of books! You've got this — it's C, Librarian! 📖❄️"
      },
      chatVotes: [9, 11, 74, 6],
      chatLines: [
        "Lexia: Hehe let's see if you remember! 📚",
        "Josie: LIBRARIAN!! Pick C!! 📖",
        "Bluebird: C번 도서관 사서!! 📚✨"
      ]
    },
    {
      tier: 15,
      prize: "₩1,000,000,000",
      safe: true,
      category: "👑 THE BILLION-WON FINAL QUESTION · FLAM FAM SUBMISSION",
      submittedBy: "Carlos S 🦩",
      submissionImg: WWTBAM_BASE + "Screenshot 2026-12-28 100006.png",
      qEn: "When was the last time YJ topped?",
      qKo: "영제이가 마지막으로 탑(Top)이었던 건 언제였을까요?",
      options: [
        { k: "A", text: "He won't tell us", sub: "끝까지 안 알려줌" },
        { k: "B", text: "Back in high school with Ashley", sub: "고등학교 때 애슐리랑" },
        { k: "C", text: "Back in his King club days, when he was the TOP stage girl", sub: "킹 클럽 시절 TOP 스테이지 걸일 때" },
        { k: "D", text: "He only bottoms", sub: "그냥 영원한 바텀임" }
      ],
      answer: 0,
      factEn: "Submitted by Carlos S 🦩 — Answer: A. He won't tell us! (The ultimate ₩1,000,000,000 mystery of 2026 😭👑💀)",
      factKo: "카를로스(Carlos S) 🦩 출제 10억 파이널 문제 — 정답은 A. 끝까지 안 알려줌! (2026년 최대 미스터리 😭👑💀)",
      friendHint: {
        caller: "Carlos",
        avatar: "🐉",
        line: "HAHAHA I know D is super tempting, and C is legendary lore, but for ONE BILLION WON the honest truth is A — He won't tell us!! 😂👑"
      },
      chatVotes: [61, 8, 13, 18],
      chatLines: [
        "Carlos: A!! Because he STILL refuses to tell us 😂",
        "Kendall: NOT 'TOP STAGE GIRL' AT KING CLUB 💀 Pick A!",
        "Wonton: why is D not also right though 😭 Pick A!"
      ]
    }
  ];

  // Authentic per-tier broadcast audio map (Q1-Q15 key-escalating UK/US TV soundtrack)
  const TIER_AUDIO = {
    1:  { lights: "lights-q1.mp3",   bed: "bed-easy.mp3",    final: null,                correct: "correct-q1-4.mp3", wrong: "wrong-low.mp3",     suspenseMs: 650  },
    2:  { lights: null,              bed: "bed-easy.mp3",    final: null,                correct: "correct-q1-4.mp3", wrong: "wrong-low.mp3",     suspenseMs: 650  },
    3:  { lights: null,              bed: "bed-easy.mp3",    final: null,                correct: "correct-q1-4.mp3", wrong: "wrong-low.mp3",     suspenseMs: 650  },
    4:  { lights: null,              bed: "bed-easy.mp3",    final: null,                correct: "correct-q1-4.mp3", wrong: "wrong-low.mp3",     suspenseMs: 650  },
    5:  { lights: null,              bed: "bed-easy.mp3",    final: "final-mid.mp3",     correct: "correct-low.mp3",  wrong: "wrong-low.mp3",     suspenseMs: 2350 },
    6:  { lights: "lights-q6.mp3",   bed: "bed-q6.mp3",      final: "final-q6.mp3",      correct: "correct-q6.mp3",   wrong: "wrong-q6.mp3",      suspenseMs: 3200 },
    7:  { lights: "lights-q7.mp3",   bed: "bed-q7.mp3",      final: "final-q7.mp3",      correct: "correct-q7.mp3",   wrong: "wrong-q7.mp3",      suspenseMs: 3250 },
    8:  { lights: "lights-q8.mp3",   bed: "bed-q8.mp3",      final: "final-q8.mp3",      correct: "correct-q8.mp3",   wrong: "wrong-q8.mp3",      suspenseMs: 3350 },
    9:  { lights: "lights-q9.mp3",   bed: "bed-mid.mp3",     final: "final-mid.mp3",     correct: "correct-mid.mp3",  wrong: "wrong-mid.mp3",     suspenseMs: 3400 },
    10: { lights: "lights-q10.mp3",  bed: "bed-q10.mp3",     final: "final-q10.mp3",     correct: "correct-q10.mp3",  wrong: "wrong-q10.mp3",     suspenseMs: 4100 },
    11: { lights: "lights-q11.mp3",  bed: "bed-q11.mp3",     final: "final-q11.mp3",     correct: "correct-q11.mp3",  wrong: "wrong-q11.mp3",     suspenseMs: 3800 },
    12: { lights: "lights-q12.mp3",  bed: "bed-high.mp3",    final: "final-q12.mp3",     correct: "correct-q12.mp3",  wrong: "wrong-q12.mp3",     suspenseMs: 3900 },
    13: { lights: "lights-q13.mp3",  bed: "bed-q13.mp3",     final: "final-high.mp3",    correct: "correct-high.mp3", wrong: "wrong-high.mp3",    suspenseMs: 4100 },
    14: { lights: "lights-q14.mp3",  bed: "bed-penult.mp3",  final: "final-q14.mp3",     correct: "correct-q14.mp3",  wrong: "wrong-q14.mp3",     suspenseMs: 4600 },
    15: { lights: "lights-down.mp3", bed: "bed-million.mp3", final: "final-million.mp3", correct: "win-million.mp3",  wrong: "wrong-million.mp3", suspenseMs: 4850 }
  };

  function getTierAudio(tier) {
    return TIER_AUDIO[Math.max(1, Math.min(15, tier || 1))];
  }

  // Real-time TV Studio Foley Synthesizer (Web Audio API — lifeline chimes, lozenge clicks, sweeps, phone ring, applause, heartbeat)
  const studioFoley = {
    ctx: null,
    noiseBuf: null,
    lastHoverMs: 0,

    getCtx() {
      if (sfx.muted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    },

    getNoiseBuffer(ctx) {
      if (this.noiseBuf && this.noiseBuf.sampleRate === ctx.sampleRate) return this.noiseBuf;
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          d[i] = (b0 + b1 + b2 + w * 0.18) * 0.55;
        }
      }
      this.noiseBuf = buf;
      return buf;
    },

    // Iconic crystalline Millionaire Lifeline Ping (3 ascending notes: D6 / F#6 / A6)
    playLifelinePing(idx = 0, delaySec = 0) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const freqs = [1174.66, 1479.98, 1760.0];
      const base = freqs[idx % freqs.length];
      const t = ctx.currentTime + delaySec;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.linearRampToValueAtTime(0.22, t + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
      master.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(base, t);
      osc1.connect(master);

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(base * 2, t);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.32, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc2.connect(g2);
      g2.connect(master);

      osc1.start(t); osc2.start(t);
      osc1.stop(t + 0.72); osc2.stop(t + 0.40);
    },

    // Ultra-subtle studio console hover tick across A-D options
    playHover() {
      const nowMs = performance.now();
      if (nowMs - this.lastHoverMs < 75) return;
      this.lastHoverMs = nowMs;
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1040, t);
      osc.frequency.exponentialRampToValueAtTime(1420, t + 0.032);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.042, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.05);
    },

    // Iconic Millionaire Orange Lozenge Select click + metallic chime
    playSelect(optIdx = 0) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const pitches = [587.33, 659.25, 739.99, 880.0];
      const f = pitches[Math.max(0, optIdx) % 4];

      // Tactile warm sub-thump
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(145, t);
      sub.frequency.exponentialRampToValueAtTime(62, t + 0.09);
      subG.gain.setValueAtTime(0.0001, t);
      subG.gain.linearRampToValueAtTime(0.18, t + 0.008);
      subG.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      sub.connect(subG); subG.connect(ctx.destination);
      sub.start(t); sub.stop(t + 0.12);

      // Glassy metallic broadcast chime
      const chime = ctx.createOscillator();
      const chimeG = ctx.createGain();
      chime.type = "triangle";
      chime.frequency.setValueAtTime(f, t);
      chime.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.06);
      chimeG.gain.setValueAtTime(0.0001, t);
      chimeG.gain.linearRampToValueAtTime(0.11, t + 0.008);
      chimeG.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      chime.connect(chimeG); chimeG.connect(ctx.destination);
      chime.start(t); chime.stop(t + 0.24);
    },

    // Gentle downward glass click when deselecting / changing choice
    playDeselect() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(360, t + 0.08);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.11);
    },

    // Crisp Q1-Q4 broadcast "Final Answer" lock-in pulse layered cleanly over continuous bed-easy
    playQuickLock() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(118, t);
      sub.frequency.exponentialRampToValueAtTime(48, t + 0.28);
      subG.gain.setValueAtTime(0.0001, t);
      subG.gain.linearRampToValueAtTime(0.26, t + 0.012);
      subG.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      sub.connect(subG); subG.connect(ctx.destination);
      sub.start(t); sub.stop(t + 0.36);

      // Metallic broadcast lock chord shimmer
      [440, 659.25, 880].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = i === 0 ? "triangle" : "sine";
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075 / (i + 1), t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.48);
      });
    },

    // Airy TV graphic lozenge sweep when a new question appears
    playQuestionSweep(tier = 1) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.setValueAtTime(2.6, t);
      bp.frequency.setValueAtTime(320, t);
      bp.frequency.exponentialRampToValueAtTime(tier >= 11 ? 2400 : 1700, t + 0.24);
      bp.frequency.exponentialRampToValueAtTime(520, t + 0.46);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.start(t); src.stop(t + 0.50);

      // Subtle crystal ping at sweep apex
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(tier >= 11 ? 1318.5 : 987.77, t + 0.08);
      og.gain.setValueAtTime(0.0001, t + 0.08);
      og.gain.linearRampToValueAtTime(0.055, t + 0.11);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.44);
      o.connect(og); og.connect(ctx.destination);
      o.start(t + 0.08); o.stop(t + 0.46);
    },

    // Prize ladder climb chime + shimmering Safe Haven chord on Q5 & Q10
    playLadderChime(tier = 1, isSafe = false) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      const notes = isSafe ? [587.33, 739.99, 880, 1174.66, 1479.98] : [783.99, 1046.5];
      notes.forEach((freq, i) => {
        const st = t + i * 0.055;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(isSafe ? 0.095 : 0.065, st + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, st + (isSafe ? 0.72 : 0.34));
        o.connect(g); g.connect(ctx.destination);
        o.start(st); o.stop(st + (isSafe ? 0.75 : 0.38));
      });
    },

    // Twin laser-blip accent layered right on the 50:50 elimination zap
    play5050Zap() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      [0, 0.08].forEach((d, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(i === 0 ? 1520 : 1240, t + d);
        o.frequency.exponentialRampToValueAtTime(220, t + d + 0.12);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2800, t + d);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.08, t + d + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.14);
        o.connect(lp); lp.connect(g); g.connect(ctx.destination);
        o.start(t + d); o.stop(t + d + 0.16);
      });
    },

    // Authentic UK/Broadcast twin-burst telephone ring layered softly over phone-intro.mp3
    playPhoneRingBurst() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime + 0.15;
      [[0, 0.38], [0.58, 0.38], [1.45, 0.38]].forEach(([off, dur]) => {
        const st = t + off;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.065, st + 0.02);
        g.gain.setValueAtTime(0.065, st + dur - 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        g.connect(ctx.destination);

        [400, 450].forEach((freq) => {
          const o = ctx.createOscillator();
          o.type = "sine";
          o.frequency.setValueAtTime(freq, st);
          o.connect(g);
          o.start(st);
          o.stop(st + dur + 0.02);
        });
      });
    },

    // Warm stereo TV studio audience applause swell (layered micro-claps + warm room body)
    playApplause(intensity = 0.55, durSec = 2.6) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime + 0.08;
      const vol = Math.max(0.15, Math.min(1, intensity));

      // Warm continuous studio crowd body
      const bodySrc = ctx.createBufferSource();
      bodySrc.buffer = this.getNoiseBuffer(ctx);
      bodySrc.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1250, t);
      bp.Q.setValueAtTime(0.75, t);
      const bodyG = ctx.createGain();
      bodyG.gain.setValueAtTime(0.0001, t);
      bodyG.gain.linearRampToValueAtTime(0.13 * vol, t + 0.28);
      bodyG.gain.setValueAtTime(0.11 * vol, t + durSec * 0.55);
      bodyG.gain.exponentialRampToValueAtTime(0.0001, t + durSec);
      bodySrc.connect(bp); bp.connect(bodyG); bodyG.connect(ctx.destination);
      bodySrc.start(t); bodySrc.stop(t + durSec + 0.08);

      // Individual overlapping stereo hand-clap impulses for realistic studio texture
      const clapCount = Math.round(28 + vol * 44);
      for (let i = 0; i < clapCount; i++) {
        const frac = i / clapCount;
        const ct = t + frac * (durSec * 0.86) + Math.random() * 0.14;
        const envScale = Math.sin(Math.min(1, frac / 0.88) * Math.PI);
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = this.getNoiseBuffer(ctx);
        const cBp = ctx.createBiquadFilter();
        cBp.type = "bandpass";
        cBp.frequency.setValueAtTime(950 + Math.random() * 1450, ct);
        cBp.Q.setValueAtTime(1.8 + Math.random() * 1.4, ct);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0001, ct);
        cg.gain.linearRampToValueAtTime((0.03 + Math.random() * 0.035) * vol * (0.4 + envScale * 0.8), ct + 0.004);
        cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.048 + Math.random() * 0.03);
        cSrc.connect(cBp); cBp.connect(cg); cg.connect(ctx.destination);
        cSrc.start(ct, Math.random() * 1.2, 0.09);
      }
    },

    // Subtle soft studio crowd "ooh..." sigh under Wrong Answer horn
    playAudienceGasp() {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime + 0.12;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const f1 = ctx.createBiquadFilter();
      f1.type = "bandpass";
      f1.frequency.setValueAtTime(620, t);
      f1.frequency.exponentialRampToValueAtTime(410, t + 1.15);
      f1.Q.setValueAtTime(3.2, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.095, t + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
      src.connect(f1); f1.connect(g); g.connect(ctx.destination);
      src.start(t); src.stop(t + 1.40);
    },

    // Deep subtle studio sub-bass heartbeat pulse on high-stakes Final Answer lock-ins (Q10-Q15)
    playHeartbeat(intensity = 0.55) {
      const ctx = this.getCtx();
      if (!ctx) return;
      const t = ctx.currentTime;
      [[0, 62, 0.22], [0.22, 52, 0.16]].forEach(([off, freq, peak]) => {
        const st = t + off;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(freq * 1.35, st);
        o.frequency.exponentialRampToValueAtTime(freq * 0.65, st + 0.14);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(peak * intensity, st + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.18);
        o.connect(g); g.connect(ctx.destination);
        o.start(st); o.stop(st + 0.20);
      });
    }
  };

  // Official Who Wants To Be A Millionaire Broadcast Soundboard (full 15-tier key-escalating UK/US stems)
  const sfx = {
    muted: false,
    bedAudio: null,
    suspenseAudio: null,
    stingAudio: null,
    curBedFile: "",
    bedFadeTimer: null,
    bedRestoreTimer: null,
    closingBedTimer: null,
    fadeTokens: new WeakMap(),
    cache: new Map(),

    getUrl(file) {
      return SFX_BASE + encodeURIComponent(file) + SFX_VER;
    },

    preloadFiles(list) {
      list.forEach((f) => {
        if (!f || this.cache.has(f)) return;
        const a = new Audio();
        a.preload = "auto";
        a.src = this.getUrl(f);
        this.cache.set(f, a);
      });
    },

    preloadCore() {
      this.preloadFiles([
        "lets-play.mp3", "lights-q1.mp3", "bed-easy.mp3",
        "correct-q1-4.mp3", "correct-low.mp3", "wrong-low.mp3",
        "final-mid.mp3", "lifeline-5050.mp3",
        "audience-intro.mp3", "lifeline-audience.mp3",
        "phone-intro.mp3", "lifeline-phone.mp3", "klaxon.mp3", "ending-bgm.mp3"
      ]);
    },

    preloadTier(tier) {
      const files = [];
      [tier, tier + 1].forEach((t) => {
        if (t < 1 || t > 15) return;
        const cfg = getTierAudio(t);
        if (cfg.lights) files.push(cfg.lights);
        if (cfg.bed) files.push(cfg.bed);
        if (cfg.final) files.push(cfg.final);
        if (cfg.correct) files.push(cfg.correct);
        if (cfg.wrong) files.push(cfg.wrong);
      });
      if (tier >= 13) files.push("ending-bgm.mp3", "final-winnings.mp3", "contestant-exit.mp3");
      this.preloadFiles(files);
    },

    ensureChannels() {
      if (!this.bedAudio) {
        this.bedAudio = new Audio();
        this.bedAudio.loop = true;
        this.bedAudio.preload = "auto";
      }
      if (!this.suspenseAudio) {
        this.suspenseAudio = new Audio();
        this.suspenseAudio.preload = "auto";
      }
      if (!this.stingAudio) {
        this.stingAudio = new Audio();
        this.stingAudio.preload = "auto";
      }
    },

    fadeVolume(audioEl, toVol, ms = 240, pauseOnEnd = false) {
      if (!audioEl) return;
      const tok = (this.fadeTokens.get(audioEl) || 0) + 1;
      this.fadeTokens.set(audioEl, tok);
      if (ms <= 0) {
        try { audioEl.volume = Math.max(0, Math.min(1, toVol)); } catch {}
        if (pauseOnEnd && toVol <= 0.001) {
          try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
        }
        return;
      }
      const fromVol = typeof audioEl.volume === "number" ? audioEl.volume : 0;
      const t0 = performance.now();
      const step = (now) => {
        if (this.fadeTokens.get(audioEl) !== tok) return;
        const p = Math.min(1, (now - t0) / ms);
        const v = fromVol + (toVol - fromVol) * p;
        try { audioEl.volume = Math.max(0, Math.min(1, v)); } catch {}
        if (p < 1) {
          requestAnimationFrame(step);
        } else if (pauseOnEnd && toVol <= 0.001) {
          try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
        }
      };
      requestAnimationFrame(step);
    },

    setMuted(m) {
      this.muted = !!m;
      [this.bedAudio, this.suspenseAudio, this.stingAudio].forEach((a) => {
        if (a) a.muted = this.muted;
      });
    },

    stopAll() {
      if (this.bedFadeTimer) { clearTimeout(this.bedFadeTimer); this.bedFadeTimer = null; }
      if (this.bedRestoreTimer) { clearTimeout(this.bedRestoreTimer); this.bedRestoreTimer = null; }
      if (this.closingBedTimer) { clearTimeout(this.closingBedTimer); this.closingBedTimer = null; }
      [this.bedAudio, this.suspenseAudio, this.stingAudio].forEach((a) => {
        if (!a) return;
        this.fadeTokens.set(a, (this.fadeTokens.get(a) || 0) + 1);
        try { a.pause(); a.currentTime = 0; } catch {}
      });
      this.curBedFile = "";
    },

    stopBed(fadeMs = 0) {
      if (this.bedFadeTimer) { clearTimeout(this.bedFadeTimer); this.bedFadeTimer = null; }
      if (this.bedRestoreTimer) { clearTimeout(this.bedRestoreTimer); this.bedRestoreTimer = null; }
      if (!this.bedAudio) return;
      if (fadeMs > 0 && !this.bedAudio.paused) {
        this.fadeVolume(this.bedAudio, 0, fadeMs, true);
      } else {
        this.fadeTokens.set(this.bedAudio, (this.fadeTokens.get(this.bedAudio) || 0) + 1);
        try { this.bedAudio.pause(); } catch {}
      }
    },

    stopSuspense(fadeMs = 0) {
      if (!this.suspenseAudio) return;
      if (fadeMs > 0 && !this.suspenseAudio.paused) {
        this.fadeVolume(this.suspenseAudio, 0, fadeMs, true);
      } else {
        this.fadeTokens.set(this.suspenseAudio, (this.fadeTokens.get(this.suspenseAudio) || 0) + 1);
        try { this.suspenseAudio.pause(); this.suspenseAudio.currentTime = 0; } catch {}
      }
    },

    stopSting(fadeMs = 0) {
      if (this.closingBedTimer) { clearTimeout(this.closingBedTimer); this.closingBedTimer = null; }
      if (!this.stingAudio) return;
      if (fadeMs > 0 && !this.stingAudio.paused) {
        this.fadeVolume(this.stingAudio, 0, fadeMs, true);
      } else {
        this.fadeTokens.set(this.stingAudio, (this.fadeTokens.get(this.stingAudio) || 0) + 1);
        try { this.stingAudio.pause(); this.stingAudio.currentTime = 0; } catch {}
      }
    },

    bedFileForTier(tier) {
      return getTierAudio(tier).bed;
    },

    startBed(tier = 1, delayMs = 0, fadeInMs = 260) {
      this.ensureChannels();
      if (this.bedFadeTimer) { clearTimeout(this.bedFadeTimer); this.bedFadeTimer = null; }
      if (this.bedRestoreTimer) { clearTimeout(this.bedRestoreTimer); this.bedRestoreTimer = null; }
      const file = this.bedFileForTier(tier);
      const launch = () => {
        if (!game || game.phase !== "play" || game.locked || game.modal === "audience" || game.modal === "phone") return;
        if (game.revealed && tier > 4) return;
        const url = this.getUrl(file);
        const sameTrackPlaying = (this.curBedFile === file) && !this.bedAudio.paused;
        if (this.curBedFile !== file) {
          this.curBedFile = file;
          this.bedAudio.src = url;
          this.bedAudio.currentTime = 0;
        }
        this.bedAudio.loop = true;
        this.bedAudio.muted = this.muted;
        if (sameTrackPlaying) {
          this.fadeVolume(this.bedAudio, 0.72, 220, false);
        } else {
          this.bedAudio.volume = fadeInMs > 0 ? 0.04 : 0.72;
          this.bedAudio.play().catch(() => {});
          if (fadeInMs > 0) this.fadeVolume(this.bedAudio, 0.72, fadeInMs, false);
        }
      };
      if (delayMs > 0) {
        this.stopBed(160);
        this.bedFadeTimer = setTimeout(launch, delayMs);
      } else {
        launch();
      }
    },

    resumeBed(tier = 1) {
      this.stopSuspense(180);
      this.startBed(tier, 0, 320);
    },

    playSting(file, vol = 0.92) {
      this.ensureChannels();
      this.stopSting(0);
      this.stingAudio.src = this.getUrl(file);
      this.stingAudio.currentTime = 0;
      this.stingAudio.volume = vol;
      this.stingAudio.muted = this.muted;
      this.stingAudio.play().catch(() => {});
      return this.stingAudio;
    },

    playLetsPlay() {
      return this.playSting("lets-play.mp3", 0.92);
    },

    playLightsDown(tier = 15) {
      const file = getTierAudio(tier).lights || "lights-down.mp3";
      return this.playSting(file, 0.88);
    },

    playSelect(optIdx = 0) {
      studioFoley.playSelect(optIdx);
    },

    playFinalLock(tier = 1) {
      // Q1-Q4 warm-up questions keep bed-easy.mp3 running continuously with tactile broadcast lock pulse
      if (tier <= 4) {
        studioFoley.playQuickLock();
        return;
      }
      this.ensureChannels();
      this.stopBed(120);
      this.stopSting(120);
      const file = getTierAudio(tier).final || "final-mid.mp3";
      this.suspenseAudio.loop = false;
      this.suspenseAudio.src = this.getUrl(file);
      this.suspenseAudio.currentTime = 0;
      this.suspenseAudio.volume = 0.94;
      this.suspenseAudio.muted = this.muted;
      this.suspenseAudio.play().catch(() => {});
    },

    playCorrect(tier = 1) {
      this.stopSuspense(0);
      const cfg = getTierAudio(tier);
      if (tier <= 4) {
        // Authentic TV show Q1-Q4: quick chime + warm applause plays OVER continuous bed-easy.mp3
        this.ensureChannels();
        if (this.bedRestoreTimer) { clearTimeout(this.bedRestoreTimer); this.bedRestoreTimer = null; }
        const bedFile = cfg.bed;
        if (this.curBedFile !== bedFile || this.bedAudio.paused) {
          this.curBedFile = bedFile;
          this.bedAudio.src = this.getUrl(bedFile);
          this.bedAudio.loop = true;
          this.bedAudio.muted = this.muted;
          this.bedAudio.volume = 0.24;
          this.bedAudio.play().catch(() => {});
        } else {
          this.fadeVolume(this.bedAudio, 0.24, 100, false);
        }
        this.playSting(cfg.correct, 0.95);
        studioFoley.playApplause(0.45, 2.2);
        this.bedRestoreTimer = setTimeout(() => {
          this.bedRestoreTimer = null;
          if (game && game.phase === "play" && !game.locked && this.bedAudio && !this.bedAudio.paused) {
            this.fadeVolume(this.bedAudio, 0.72, 320, false);
          }
        }, 1480);
        return;
      }
      this.stopBed(80);
      this.playSting(cfg.correct, 0.96);
      const isSafe = tier === 5 || tier === 10;
      if (tier >= 15) {
        studioFoley.playApplause(1.0, 5.2);
        studioFoley.playLadderChime(tier, true);
      } else if (isSafe) {
        studioFoley.playApplause(0.84, 3.8);
        studioFoley.playLadderChime(tier, true);
      } else if (tier >= 11) {
        studioFoley.playApplause(0.82, 3.6);
        studioFoley.playLadderChime(tier, false);
      } else {
        studioFoley.playApplause(0.65, 2.8);
        studioFoley.playLadderChime(tier, false);
      }
    },

    playWrong(tier = 1) {
      this.stopBed(60);
      this.stopSuspense(0);
      const file = getTierAudio(tier).wrong || "wrong-low.mp3";
      this.playSting(file, 0.96);
      studioFoley.playAudienceGasp();
    },

    play5050() {
      studioFoley.playLifelinePing(0);
      if (this.bedAudio && !this.bedAudio.paused) {
        this.fadeVolume(this.bedAudio, 0.20, 90, false);
        if (this.bedRestoreTimer) clearTimeout(this.bedRestoreTimer);
        this.bedRestoreTimer = setTimeout(() => {
          this.bedRestoreTimer = null;
          if (game && game.phase === "play" && !game.locked && !game.revealed && this.bedAudio && !this.bedAudio.paused) {
            this.fadeVolume(this.bedAudio, 0.72, 340, false);
          }
        }, 1350);
      }
      const a = new Audio(this.getUrl("lifeline-5050.mp3"));
      a.volume = 0.96;
      a.muted = this.muted;
      a.play().catch(() => {});
    },

    playAudienceIntro() {
      studioFoley.playLifelinePing(1);
      this.ensureChannels();
      this.stopBed(180);
      this.stopSting(120);
      this.suspenseAudio.loop = false;
      this.suspenseAudio.src = this.getUrl("audience-intro.mp3");
      this.suspenseAudio.currentTime = 0;
      this.suspenseAudio.volume = 0.90;
      this.suspenseAudio.muted = this.muted;
      this.suspenseAudio.play().catch(() => {});
      return this.suspenseAudio;
    },

    playAudience() {
      this.ensureChannels();
      this.stopBed(120);
      this.stopSting(120);
      this.suspenseAudio.loop = false;
      this.suspenseAudio.src = this.getUrl("lifeline-audience.mp3");
      this.suspenseAudio.currentTime = 0;
      this.suspenseAudio.volume = 0.92;
      this.suspenseAudio.muted = this.muted;
      this.suspenseAudio.play().catch(() => {});
      return this.suspenseAudio;
    },

    playPhoneIntro() {
      studioFoley.playLifelinePing(2);
      this.ensureChannels();
      this.stopBed(180);
      this.stopSting(120);
      this.suspenseAudio.loop = false;
      this.suspenseAudio.src = this.getUrl("phone-intro.mp3");
      this.suspenseAudio.currentTime = 0;
      this.suspenseAudio.volume = 0.88;
      this.suspenseAudio.muted = this.muted;
      this.suspenseAudio.play().catch(() => {});
      studioFoley.playPhoneRingBurst();
      return this.suspenseAudio;
    },

    playPhone() {
      this.ensureChannels();
      this.stopBed(120);
      this.stopSting(120);
      this.suspenseAudio.loop = false;
      this.suspenseAudio.src = this.getUrl("lifeline-phone.mp3");
      this.suspenseAudio.currentTime = 0;
      this.suspenseAudio.volume = 0.90;
      this.suspenseAudio.muted = this.muted;
      this.suspenseAudio.play().catch(() => {});
      return this.suspenseAudio;
    },

    playKlaxon() {
      const a = new Audio(this.getUrl("klaxon.mp3"));
      a.volume = 0.88;
      a.muted = this.muted;
      a.play().catch(() => {});
    },

    startClosingBed(delayMs = 0, shouldLoop = true) {
      this.ensureChannels();
      if (this.closingBedTimer) { clearTimeout(this.closingBedTimer); this.closingBedTimer = null; }
      const go = () => {
        if (!game || game.phase !== "victory") return;
        this.curBedFile = "ending-bgm.mp3";
        this.bedAudio.src = this.getUrl("ending-bgm.mp3");
        this.bedAudio.currentTime = 0;
        this.bedAudio.loop = !!shouldLoop;
        this.bedAudio.muted = this.muted;
        this.bedAudio.volume = 0.05;
        this.bedAudio.play().catch(() => {});
        this.fadeVolume(this.bedAudio, 0.78, 520, false);
      };
      if (delayMs > 0) this.closingBedTimer = setTimeout(go, delayMs);
      else go();
      return this.bedAudio;
    },

    playVictory(isBillionaire, isCashOut = false) {
      this.stopBed(140);
      this.stopSuspense(120);
      this.stopSting(140);
      studioFoley.playApplause(isBillionaire ? 1.0 : 0.78, isBillionaire ? 4.8 : 3.2);
      return this.startClosingBed(0, true);
    }
  };

  let mountEl = null;
  let canvasEl = null;
  let studioRaf = null;
  let introVid = null;
  let callbacks = {};
  let titleRaf = null;
  let suspenseTimer = null;
  let heartbeatTimers = [];
  let lifelineTimer = null;
  let lifelineRaf = null;
  let autoNextRaf = null;
  let victoryTimers = [];
  let victoryAudioEndHandler = null;

  let game = null;
  let studioMood = "normal"; // normal | lock | correct | wrong | win
  let studioStars = [];
  let studioBurst = [];

  function clearGameTimers() {
    if (titleRaf) { cancelAnimationFrame(titleRaf); titleRaf = null; }
    if (suspenseTimer) { clearTimeout(suspenseTimer); suspenseTimer = null; }
    if (lifelineTimer) { clearTimeout(lifelineTimer); lifelineTimer = null; }
    if (lifelineRaf) { cancelAnimationFrame(lifelineRaf); lifelineRaf = null; }
    if (autoNextRaf) { cancelAnimationFrame(autoNextRaf); autoNextRaf = null; }
    if (heartbeatTimers.length) {
      heartbeatTimers.forEach((id) => clearTimeout(id));
      heartbeatTimers = [];
    }
    if (victoryTimers.length) {
      victoryTimers.forEach((id) => clearTimeout(id));
      victoryTimers = [];
    }
    if (victoryAudioEndHandler && sfx.stingAudio) {
      sfx.stingAudio.removeEventListener("ended", victoryAudioEndHandler);
      victoryAudioEndHandler = null;
    }
  }

  function resetGameState() {
    clearGameTimers();
    game = {
      phase: "intro", // intro | title | play | victory
      qIdx: 0,
      selected: -1,
      locked: false,
      revealed: false,
      correctCount: 0,
      eliminated: new Set(),
      used5050: false,
      usedAudience: false,
      usedPhone: false,
      lastWrong: false,
      wonPrize: "₩0",
      safePrize: "₩0",      // Classic WWTBAM Safe Havens: ₩0 (Q1-Q5), ₩1,000,000 (after Q5), ₩32,000,000 (after Q10)
      safeTier: 0,          // 0 | 5 | 10
      prizeLocked: false,   // Flips true on first wrong answer -> official prize drops & locks to safePrize, player still answers remaining questions!
      firstWrongTier: 0,    // Tier number (1..15) of first wrong answer
      tierResults: [],      // Per-question outcome: "correct" | "wrong" | "bonus-correct" | "bonus-wrong"
      modal: null, // null | audience | phone | submission
      audiencePhase: "idle", // idle | intro | voting | revealed
      audienceRevealed: false,
      phonePhase: "idle", // idle | dialing | connected
      phoneSecLeft: 30,
      autoNextTotalMs: 0,
      autoNextRemMs: 0
    };
    studioMood = "normal";
  }

  function autoAdvanceDelayMs(tier, isWrong, isBonusRun = false) {
    if (isWrong) return 6800;
    if (tier >= 15) return isBonusRun ? 7500 : 21200; // True Billionaire Q15 plays entire win-million.mp3 (20.89s); Bonus Run Q15 advances smoothly in 7.5s
    if (tier >= 11) return 9000;
    if (tier === 5 || tier === 10) return 8500;
    if (tier >= 6) return 7200;
    return 3000; // Q1-Q4 correct: hold screen for exactly 3s then auto-advance!
  }

  function startAutoAdvance(durationMs) {
    if (autoNextRaf) { cancelAnimationFrame(autoNextRaf); autoNextRaf = null; }
    if (!game || game.phase !== "play" || !game.revealed) return;
    const myQIdx = game.qIdx;
    game.autoNextTotalMs = durationMs;
    game.autoNextRemMs = durationMs;
    let lastTs = performance.now();
    let lastShownSec = Math.ceil(durationMs / 1000);

    const tick = (now) => {
      if (!game || game.phase !== "play" || !game.revealed || game.qIdx !== myQIdx) {
        autoNextRaf = null;
        return;
      }
      const dtMs = Math.min(100, Math.max(0, now - lastTs));
      lastTs = now;
      // Pause countdown gracefully while viewing an original Flam Fam submission screenshot
      if (game.modal !== "submission") {
        game.autoNextRemMs = Math.max(0, game.autoNextRemMs - dtMs);
      }
      const frac = game.autoNextTotalMs > 0 ? game.autoNextRemMs / game.autoNextTotalMs : 0;
      const fillEl = mountEl ? mountEl.querySelector("#wwtAutoFill") : null;
      if (fillEl) fillEl.style.width = `${(frac * 100).toFixed(1)}%`;

      const sec = Math.max(1, Math.ceil(game.autoNextRemMs / 1000));
      if (sec !== lastShownSec) {
        lastShownSec = sec;
        const secEl = mountEl ? mountEl.querySelector("#wwtAutoSec") : null;
        if (secEl) secEl.textContent = `${sec}s`;
      }

      if (game.autoNextRemMs <= 0) {
        autoNextRaf = null;
        loadQuestion(myQIdx + 1);
        return;
      }
      autoNextRaf = requestAnimationFrame(tick);
    };
    autoNextRaf = requestAnimationFrame(tick);
  }

  function spawnStudioBurst(colorA, colorB, count = 42) {
    if (!canvasEl) return;
    const w = canvasEl.clientWidth || window.innerWidth;
    const h = canvasEl.clientHeight || window.innerHeight;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 6.0;
      studioBurst.push({
        x: w * (0.28 + Math.random() * 0.44),
        y: h * (0.3 + Math.random() * 0.35),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        r: 2 + Math.random() * 3.5,
        life: 1,
        decay: 0.012 + Math.random() * 0.012,
        col: i % 2 === 0 ? colorA : colorB
      });
    }
  }

  function startStudioCanvas() {
    stopStudioCanvas();
    if (!canvasEl) return;
    canvasEl.hidden = false;
    studioStars = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 3.2,
      vy: 0.00035 + Math.random() * 0.00075,
      vx: (Math.random() - 0.5) * 0.0003,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.025,
      gold: Math.random() < 0.55
    }));
    const tick = (nowMs) => {
      if (!game) return;
      const rect = canvasEl.parentElement.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (canvasEl.width !== cw || canvasEl.height !== ch) {
        canvasEl.width = cw;
        canvasEl.height = ch;
      }
      const ctx = canvasEl.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Deep royal Millionaire studio radial backdrop + mood tint
      const bgGrad = ctx.createRadialGradient(rect.width * 0.5, rect.height * 0.42, 40, rect.width * 0.5, rect.height * 0.5, Math.max(rect.width, rect.height) * 0.72);
      if (studioMood === "lock") {
        bgGrad.addColorStop(0, "rgba(180, 83, 9, 0.34)");
        bgGrad.addColorStop(0.55, "rgba(30, 27, 75, 0.88)");
        bgGrad.addColorStop(1, "#030512");
      } else if (studioMood === "correct" || studioMood === "win") {
        bgGrad.addColorStop(0, "rgba(16, 185, 129, 0.30)");
        bgGrad.addColorStop(0.5, "rgba(30, 58, 138, 0.85)");
        bgGrad.addColorStop(1, "#030512");
      } else if (studioMood === "wrong") {
        bgGrad.addColorStop(0, "rgba(220, 38, 38, 0.34)");
        bgGrad.addColorStop(0.55, "rgba(24, 16, 48, 0.90)");
        bgGrad.addColorStop(1, "#030512");
      } else {
        bgGrad.addColorStop(0, "rgba(37, 99, 235, 0.28)");
        bgGrad.addColorStop(0.48, "rgba(30, 27, 75, 0.84)");
        bgGrad.addColorStop(1, "#030514");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Iconic rotating Millionaire studio floor searchlights
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const beamCol = studioMood === "lock"
        ? "rgba(251, 191, 36, 0.12)"
        : (studioMood === "correct" || studioMood === "win"
          ? "rgba(52, 211, 153, 0.13)"
          : (studioMood === "wrong" ? "rgba(248, 113, 113, 0.12)" : "rgba(96, 165, 250, 0.11)"));

      [0.14, 0.34, 0.66, 0.86].forEach((bx, bi) => {
        const ang = Math.sin(nowMs * (0.00055 + bi * 0.00012) + bi * 1.7) * 0.42;
        const ox = rect.width * bx;
        const oy = rect.height * 1.06;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        const lg = ctx.createLinearGradient(0, 0, 0, -rect.height * 1.15);
        lg.addColorStop(0, beamCol);
        lg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(-92, -rect.height * 1.15);
        ctx.lineTo(92, -rect.height * 1.15);
        ctx.lineTo(18, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Subtle concentric electric Millionaire studio rings behind stage
      ctx.strokeStyle = "rgba(96, 165, 250, 0.09)";
      ctx.lineWidth = 1.4;
      [0.24, 0.37, 0.50].forEach((f, ri) => {
        const rad = Math.min(rect.width, rect.height) * f * (1 + 0.015 * Math.sin(nowMs * 0.0014 + ri));
        ctx.beginPath();
        ctx.arc(rect.width * 0.44, rect.height * 0.48, rad, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Falling Xmas golden stars & icy snowflakes (matching the UK Xmas Intro!)
      studioStars.forEach((s) => {
        s.y += s.vy;
        s.x += s.vx + Math.sin(nowMs * 0.001 + s.rot) * 0.00018;
        s.rot += s.vrot;
        if (s.y > 1.06) { s.y = -0.05; s.x = Math.random(); }
        if (s.x < -0.04) s.x = 1.04;
        if (s.x > 1.04) s.x = -0.04;
        const px = s.x * rect.width;
        const py = s.y * rect.height;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.gold ? "rgba(254, 240, 138, 0.55)" : "rgba(186, 230, 253, 0.42)";
        const arm = s.r * 2.1;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a1 = (Math.PI * 2 * k) / 6;
          const a2 = a1 + Math.PI / 6;
          if (k === 0) ctx.moveTo(Math.cos(a1) * arm, Math.sin(a1) * arm);
          else ctx.lineTo(Math.cos(a1) * arm, Math.sin(a1) * arm);
          ctx.lineTo(Math.cos(a2) * arm * 0.42, Math.sin(a2) * arm * 0.42);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Celebration bursts
      for (let i = studioBurst.length - 1; i >= 0; i--) {
        const b = studioBurst[i];
        b.x += b.vx; b.y += b.vy;
        b.vx *= 0.97; b.vy = b.vy * 0.97 + 0.08;
        b.life -= b.decay;
        if (b.life <= 0) { studioBurst.splice(i, 1); continue; }
        ctx.globalAlpha = b.life;
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      studioRaf = requestAnimationFrame(tick);
    };
    studioRaf = requestAnimationFrame(tick);
  }

  function stopStudioCanvas() {
    if (studioRaf) { cancelAnimationFrame(studioRaf); studioRaf = null; }
    studioBurst = [];
  }

  function cleanupIntroVideo() {
    if (introVid) {
      try {
        introVid.pause();
        introVid.removeAttribute("src");
        introVid.load();
      } catch {}
      introVid = null;
    }
  }

  function renderIntro() {
    clearGameTimers();
    cleanupIntroVideo();
    sfx.stopAll();
    studioMood = "normal";
    if (callbacks.onIntroState) callbacks.onIntroState(true);
    // Pure fullscreen trimmed Xmas TV intro ONLY — zero 2waytraffic logo, zero clutter
    mountEl.innerHTML = `
      <div class="wwt-intro-fullscreen">
        <video id="wwtIntroVideo" playsinline autoplay></video>
      </div>
    `;
    const v = mountEl.querySelector("#wwtIntroVideo");
    introVid = v;
    v.src = encodePath(INTRO_VIDEO);
    v.muted = sfx.muted;
    v.addEventListener("ended", () => {
      if (game && game.phase === "intro") renderTitleScreen();
    });
    v.play().catch(() => {});
  }

  function renderTitleScreen() {
    clearGameTimers();
    cleanupIntroVideo();
    sfx.stopAll();
    if (callbacks.onIntroState) callbacks.onIntroState(false);
    if (!game) return;
    game.phase = "title";
    studioMood = "normal";

    // Play the iconic "Let's Play!" fanfare (7.80s climax resolution) + 3 lifeline chime pings!
    const sting = sfx.playLetsPlay();
    studioFoley.playLifelinePing(0, 0.55);
    studioFoley.playLifelinePing(1, 0.82);
    studioFoley.playLifelinePing(2, 1.09);
    const TITLE_AUTO_SEC = 7.80;
    const startPerf = performance.now();

    mountEl.innerHTML = `
      <div class="wwt-title-screen">
        <div class="wwt-title-kicker">🎄 PART IX · INTERACTIVE GAME SHOW</div>
        <div class="wwt-title-crest" aria-hidden="true">
          <div class="wwt-crest-ring-outer"></div>
          <div class="wwt-crest-ring"></div>
          <div class="wwt-crest-ring-inner"></div>
          <div class="wwt-crest-core">
            <span class="wwt-crest-icon">🦩</span>
            <span class="wwt-crest-sub">₩1 BILLION</span>
          </div>
        </div>
        <h1 class="wwt-title-heading">Who Wants to Be a Millionaire?</h1>
        <div class="wwt-title-ko">누가 백만장자가 되고 싶은가 · 플라밍고 크리스마스 스페셜</div>
        <div class="wwt-title-specs">
          <span class="wwt-title-spec">💎 <strong>15</strong> Questions</span>
          <span class="wwt-title-spec">👑 <strong>₩1,000,000,000</strong> Grand Prize</span>
          <span class="wwt-title-spec">🦩 <strong>3</strong> Lifelines &amp; Flam Fam Rounds</span>
        </div>
        <div class="wwt-title-progress-wrap">
          <div class="wwt-title-progress-track">
            <div class="wwt-title-progress-fill" id="wwtTitleProgress"></div>
          </div>
          <div class="wwt-title-hint" id="wwtTitleHint">✨ LET'S PLAY WHO WANTS TO BE A MILLIONAIRE...</div>
        </div>
        <div class="wwt-confirm-row">
          <button class="wwt-cta-gold" id="wwtEnterHotSeatBtn" type="button">▶ Enter the Hot Seat</button>
          <button class="wwt-cta-ghost" id="wwtTitleReplayIntroBtn" type="button">📺 Replay TV Intro</button>
        </div>
      </div>
    `;

    const fillEl = mountEl.querySelector("#wwtTitleProgress");
    const enterBtn = mountEl.querySelector("#wwtEnterHotSeatBtn");
    const replayBtn = mountEl.querySelector("#wwtTitleReplayIntroBtn");
    if (enterBtn) {
      enterBtn.addEventListener("click", () => {
        sfx.stopSting(280);
        enterHotSeat();
      });
    }
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (!game) return;
        game.phase = "intro";
        renderIntro();
      });
    }

    const tickTitle = (now) => {
      if (!game || game.phase !== "title") return;
      const elapsedAudio = (sting && !sting.paused && sting.currentTime > 0.05) ? sting.currentTime : -1;
      const elapsed = elapsedAudio >= 0 ? elapsedAudio : (now - startPerf) / 1000;
      const pct = Math.max(0, Math.min(100, (elapsed / TITLE_AUTO_SEC) * 100));
      if (fillEl) fillEl.style.width = `${pct.toFixed(1)}%`;
      if (elapsed >= TITLE_AUTO_SEC) {
        titleRaf = null;
        // Let the tail of lets-play fade gently into bed-easy as Q1 opens on the exact resolution beat!
        sfx.stopSting(450);
        enterHotSeat();
        return;
      }
      titleRaf = requestAnimationFrame(tickTitle);
    };
    titleRaf = requestAnimationFrame(tickTitle);
  }

  function enterHotSeat() {
    clearGameTimers();
    cleanupIntroVideo();
    if (callbacks.onIntroState) callbacks.onIntroState(false);
    if (!game) return;
    game.phase = "play";
    game.qIdx = 0;
    loadQuestion(0, true);
  }

  function loadQuestion(idx, isFreshStart = false) {
    if (!game) return;
    const prevWasTrueBillionaire = (idx >= QUESTIONS.length) && game.revealed && !game.lastWrong && !game.prizeLocked;
    clearGameTimers();
    if (idx >= QUESTIONS.length) {
      showVictory(true, false, prevWasTrueBillionaire);
      return;
    }
    const q = QUESTIONS[idx];
    const tierCfg = getTierAudio(q.tier);
    sfx.preloadTier(q.tier);

    game.qIdx = idx;
    game.selected = -1;
    game.locked = false;
    game.revealed = false;
    game.lastWrong = false;
    game.eliminated = new Set();
    game.modal = null;
    game.audiencePhase = "idle";
    game.audienceRevealed = false;
    game.phonePhase = "idle";
    game.phoneSecLeft = 30;
    studioMood = "normal";
    sfx.stopSuspense(120);

    // Authentic broadcast Lights-To-Centre on Q1 opening & EVERY tier from Q6 to Q15 (each in its own escalating musical key!)
    if (isFreshStart && tierCfg.lights) {
      sfx.stopBed(120);
      sfx.stopSting(160);
      sfx.playLightsDown(q.tier);
      sfx.startBed(q.tier, 1750, 340);
    } else if (!isFreshStart && tierCfg.lights) {
      sfx.stopBed(120);
      sfx.stopSting(140);
      sfx.playLightsDown(q.tier);
      sfx.startBed(q.tier, 2050, 340);
    } else if (q.tier <= 5) {
      // Q2-Q5: keep bed-easy running continuously with zero jarring restart
      if (q.tier === 5 && sfx.stingAudio && !sfx.stingAudio.paused) {
        sfx.stopSting(220);
      }
      sfx.startBed(q.tier, 0, 260);
    } else {
      sfx.stopSting(240);
      sfx.startBed(q.tier, 180, 340);
    }
    studioFoley.playQuestionSweep(q.tier);
    renderArena();
  }

  function lockAnswer() {
    if (!game || game.locked || game.selected < 0) return;
    clearGameTimers();
    const q = QUESTIONS[game.qIdx];
    const tierCfg = getTierAudio(q.tier);
    game.locked = true;
    game.modal = null;
    studioMood = "lock";
    sfx.playFinalLock(q.tier);
    renderArena();

    const myQIdx = game.qIdx;
    const suspenseMs = tierCfg.suspenseMs || 3200;

    // Reinforce dramatic lock-in on high-stakes rounds (Q10-Q15) with subtle studio sub-bass heartbeat pulses
    if (q.tier >= 10) {
      const pulseIntensity = q.tier >= 15 ? 0.72 : (q.tier >= 11 ? 0.56 : 0.44);
      for (let tMs = 1950; tMs < suspenseMs - 450; tMs += 1000) {
        const hbId = setTimeout(() => {
          if (game && game.phase === "play" && game.locked && !game.revealed && game.qIdx === myQIdx) {
            studioFoley.playHeartbeat(pulseIntensity);
          }
        }, tMs);
        heartbeatTimers.push(hbId);
      }
    }

    suspenseTimer = setTimeout(() => {
      suspenseTimer = null;
      if (!game || game.phase !== "play" || game.qIdx !== myQIdx) return;
      game.revealed = true;
      const isRight = game.selected === q.answer;
      const wasAlreadyLocked = !!game.prizeLocked;
      if (isRight) {
        game.correctCount++;
        game.lastWrong = false;
        if (!wasAlreadyLocked) {
          game.wonPrize = q.prize;
          if (q.safe && q.tier < QUESTIONS.length) {
            game.safePrize = q.prize;
            game.safeTier = q.tier;
          }
          game.tierResults[myQIdx] = "correct";
          studioMood = q.tier === QUESTIONS.length ? "win" : "correct";
          sfx.playCorrect(q.tier);
          spawnStudioBurst("#fde047", "#34d399", q.tier === QUESTIONS.length ? 75 : 42);
        } else {
          // Bonus Run (remaining questions after a wrong answer): official prize stays locked at safePrize!
          game.tierResults[myQIdx] = "bonus-correct";
          studioMood = "correct";
          sfx.playCorrect(q.tier >= QUESTIONS.length ? 14 : q.tier);
          spawnStudioBurst("#7dd3fc", "#34d399", 40);
        }
      } else {
        game.lastWrong = true;
        studioMood = "wrong";
        sfx.playWrong(q.tier);
        if (!wasAlreadyLocked) {
          // Official TV show Safe Haven drop: Q1-Q5 -> ₩0, Q6-Q10 -> Q5 (₩1,000,000), Q11-Q15 -> Q10 (₩32,000,000)
          game.prizeLocked = true;
          game.firstWrongTier = q.tier;
          game.wonPrize = game.safePrize;
          game.tierResults[myQIdx] = "wrong";
        } else {
          game.tierResults[myQIdx] = "bonus-wrong";
        }
      }
      const holdMs = autoAdvanceDelayMs(q.tier, !isRight, wasAlreadyLocked);
      game.autoNextTotalMs = holdMs;
      game.autoNextRemMs = holdMs;
      renderArena();
      startAutoAdvance(holdMs);

      // True Q15 Billionaire win (zero misses): keep fireworks popping while full win-million.mp3 (20.89s) finishes!
      if (isRight && !wasAlreadyLocked && q.tier === QUESTIONS.length) {
        [4500, 9500, 14500, 18500].forEach((ms, bi) => {
          victoryTimers.push(setTimeout(() => {
            if (game && game.phase === "play" && game.qIdx === myQIdx && game.revealed && !game.lastWrong) {
              spawnStudioBurst(bi % 2 === 0 ? "#fde047" : "#f472b6", bi % 2 === 0 ? "#38bdf8" : "#34d399", 62);
            }
          }, ms));
        });
        if (sfx.stingAudio) {
          victoryAudioEndHandler = () => {
            if (game && game.phase === "play" && game.qIdx === myQIdx && game.revealed && !game.lastWrong && game.modal !== "submission") {
              loadQuestion(myQIdx + 1);
            }
          };
          sfx.stingAudio.addEventListener("ended", victoryAudioEndHandler, { once: true });
        }
      }
    }, suspenseMs);
  }

  function renderArena() {
    if (!game || game.phase !== "play") return;
    const q = QUESTIONS[game.qIdx];

    const ladderHtml = [...QUESTIONS].reverse().map((item, revIdx) => {
      const idx = QUESTIONS.length - 1 - revIdx;
      const isCur = idx === game.qIdx;
      const res = game.tierResults[idx];
      const isLockedHaven = game.prizeLocked && game.safeTier > 0 && item.tier === game.safeTier;
      const isDone = res === "correct";
      const isBonusDone = res === "bonus-correct";
      const isMissed = res === "wrong" || res === "bonus-wrong";
      const cls = [
        "wwt-tier",
        isCur ? "is-current" : "",
        isCur && game.prizeLocked ? "is-bonus-cur" : "",
        isLockedHaven ? "is-locked-haven" : "",
        isDone ? "is-done" : "",
        isBonusDone ? "is-bonus-done" : "",
        isMissed ? "is-missed" : "",
        item.safe ? "is-safe" : "",
        item.submittedBy ? "is-fam-sub" : ""
      ].filter(Boolean).join(" ");
      const dotIcon = isLockedHaven
        ? "🔒"
        : (isMissed ? "✕" : (isBonusDone ? "✓" : (item.safe ? "★" : (item.submittedBy ? "🦩" : "◆"))));
      return `
        <div class="${cls}">
          <span class="wwt-tier-num">${item.tier}</span>
          <span class="wwt-tier-dot">${dotIcon}</span>
          <span class="wwt-tier-prize">${item.prize}</span>
        </div>
      `;
    }).join("");

    const optsHtml = q.options.map((opt, oi) => {
      const isElim = game.eliminated.has(oi);
      const isSel = game.selected === oi;
      const isRightAns = oi === q.answer;
      let stateCls = "";
      if (isElim) stateCls = "is-eliminated";
      else if (game.revealed) {
        if (isRightAns) stateCls = "is-correct";
        else if (isSel && !isRightAns) stateCls = "is-wrong";
      } else if (isSel) {
        stateCls = game.locked ? "is-locked" : "is-selected";
      }
      return `
        <button class="wwt-opt-hex ${stateCls}" type="button" data-opt="${oi}" ${isElim || game.locked || game.revealed ? "disabled" : ""}>
          <span class="wwt-opt-key">${opt.k}:</span>
          <span class="wwt-opt-copy">
            <span class="wwt-opt-main">${opt.text}</span>
            <span class="wwt-opt-sub">${opt.sub}</span>
          </span>
        </button>
      `;
    }).join("");

    let actionBarHtml = "";
    if (!game.revealed) {
      if (game.locked) {
        actionBarHtml = `<div class="wwt-status-pill is-lock">🥁 FINAL ANSWER LOCKED... REVEALING!</div>`;
      } else if (game.selected >= 0) {
        const chosenKey = q.options[game.selected].k;
        actionBarHtml = `
          <div class="wwt-confirm-row">
            <button class="wwt-cta-gold" id="wwtLockBtn" type="button">🔒 Lock In Final Answer (${chosenKey})!</button>
            <button class="wwt-cta-ghost" id="wwtChangeBtn" type="button">Change Choice</button>
          </div>
        `;
      } else {
        actionBarHtml = `<div class="wwt-status-pill">👆 Pick an answer (A–D) or use a Lifeline above!</div>`;
      }
    } else {
      const isFirstDrop = game.lastWrong && game.firstWrongTier === q.tier;
      const safeLabel = game.safeTier > 0 ? `Q${game.safeTier} Safe Haven (${game.wonPrize})` : "₩0 (Before Q5 Safe Haven)";
      let resultBadge = "";
      let bonusNoteHtml = "";
      if (game.lastWrong) {
        if (isFirstDrop) {
          resultBadge = `<span class="wwt-res-tag is-wrong">❌ WRONG! Prize Drops to ${game.wonPrize} · Answer: ${q.options[q.answer].k}. ${q.options[q.answer].text}</span>`;
          if (game.qIdx < QUESTIONS.length - 1) {
            bonusNoteHtml = `<div class="wwt-bonus-note">🔒 Official Prize Locked at <strong>${safeLabel}</strong> — You can still answer the remaining ${QUESTIONS.length - 1 - game.qIdx} questions for fun!</div>`;
          }
        } else {
          resultBadge = `<span class="wwt-res-tag is-wrong">❌ WRONG (Bonus Run) · Answer: ${q.options[q.answer].k}. ${q.options[q.answer].text}</span>`;
        }
      } else if (game.prizeLocked) {
        resultBadge = `<span class="wwt-res-tag is-correct">✅ CORRECT! (Bonus Run · Official Prize Locked: ${game.wonPrize})</span>`;
      } else {
        const havenTag = (q.safe && q.tier < QUESTIONS.length) ? " · ★ SAFE HAVEN LOCKED!" : "";
        resultBadge = `<span class="wwt-res-tag is-correct">✅ CORRECT!! +${q.prize}${havenTag}</span>`;
      }
      const viewSubBtn = q.submissionImg
        ? `<button class="wwt-cta-ghost" id="wwtViewSubBtn" type="button">📸 View Original Flam Fam Message</button>`
        : "";
      const remSec = Math.max(1, Math.ceil((game.autoNextRemMs || autoAdvanceDelayMs(q.tier, game.lastWrong, game.prizeLocked)) / 1000));
      const remPct = game.autoNextTotalMs > 0 ? Math.max(0, Math.min(100, (game.autoNextRemMs / game.autoNextTotalMs) * 100)) : 100;
      let nextBtn = "";
      if (game.qIdx === QUESTIONS.length - 1) {
        const finalLabel = (!game.prizeLocked && !game.lastWrong)
          ? `🏆 Claim ₩1,000,000,000 Check (<span id="wwtAutoSec">${remSec}s</span>) ▶`
          : `🏆 See Final Check: ${game.wonPrize} (<span id="wwtAutoSec">${remSec}s</span>) ▶`;
        nextBtn = `<button class="wwt-cta-gold" id="wwtNextBtn" type="button">${finalLabel}</button>`;
      } else if (game.lastWrong) {
        nextBtn = `<button class="wwt-cta-gold" id="wwtNextBtn" type="button">▶ Keep Playing Q${game.qIdx + 2} (For Fun · <span id="wwtAutoSec">${remSec}s</span>)</button>
             <button class="wwt-cta-ghost" id="wwtCashOutBtn" type="button">💰 End Show &amp; Claim ${game.wonPrize}</button>`;
      } else if (game.prizeLocked) {
        nextBtn = `<button class="wwt-cta-gold" id="wwtNextBtn" type="button">▶ Next Bonus Question Q${game.qIdx + 2} (<span id="wwtAutoSec">${remSec}s</span>)</button>
             <button class="wwt-cta-ghost" id="wwtCashOutBtn" type="button">💰 End Show (${game.wonPrize})</button>`;
      } else {
        nextBtn = `<button class="wwt-cta-gold" id="wwtNextBtn" type="button">Next Question Q${game.qIdx + 2} (<span id="wwtAutoSec">${remSec}s</span>) ▶</button>`;
      }
      actionBarHtml = `
        <div class="wwt-reveal-box">
          <div class="wwt-reveal-top">${resultBadge}</div>
          ${bonusNoteHtml}
          <div class="wwt-fact-en">${q.factEn}</div>
          <div class="wwt-fact-ko">${q.factKo}</div>
          <div class="wwt-confirm-row">${nextBtn}${viewSubBtn}</div>
          <div class="wwt-auto-track" aria-hidden="true"><div class="wwt-auto-fill" id="wwtAutoFill" style="width:${remPct.toFixed(1)}%"></div></div>
        </div>
      `;
    }

    let modalHtml = "";
    if (game.modal === "audience") {
      const rawVotes = q.options.map((_, i) => (game.eliminated.has(i) ? 0 : q.chatVotes[i]));
      const voteSum = rawVotes.reduce((a, b) => a + b, 0) || 100;
      const normVotes = rawVotes.map((v) => (v > 0 ? Math.round((v / voteSum) * 100) : 0));
      const diff = 100 - normVotes.reduce((a, b) => a + b, 0);
      if (diff !== 0) {
        const bestIdx = normVotes.indexOf(Math.max(...normVotes));
        if (bestIdx >= 0) normVotes[bestIdx] += diff;
      }
      const isRevealed = !!game.audienceRevealed;
      const isIntro = game.audiencePhase === "intro";
      const bars = q.options.map((opt, i) => {
        const pct = isRevealed ? normVotes[i] : (game.eliminated.has(i) ? 0 : (isIntro ? 8 : 25));
        return `
          <div class="wwt-poll-col" data-poll-col="${i}">
            <span class="wwt-poll-pct">${isRevealed ? `${pct}%` : "…"}</span>
            <div class="wwt-poll-track"><div class="wwt-poll-fill" style="height:${pct}%"></div></div>
            <span class="wwt-poll-key">${opt.k}</span>
          </div>
        `;
      }).join("");
      const statusText = isIntro
        ? "📡 Connecting Team Flamingo studio keypads..."
        : "🗳️ Team Flamingo is voting... 10s";
      const chatHtml = isRevealed
        ? q.chatLines.map((l) => `<div class="wwt-poll-chat-line">💬 ${l}</div>`).join("")
        : `<div class="wwt-poll-status"><span id="wwtPollCountdown">${statusText}</span><button class="wwt-poll-skip-btn" id="wwtPollSkipBtn" type="button">⚡ Reveal Now</button></div>`;
      modalHtml = `
        <div class="wwt-overlay-card">
          <div class="wwt-overlay-head">
            <span>👥 ASK THE FLAM FAM AUDIENCE</span>
            <button class="wwt-close-x" id="wwtCloseModal" type="button">✕</button>
          </div>
          <div class="wwt-poll-chart">${bars}</div>
          <div class="wwt-poll-chat">${chatHtml}</div>
        </div>
      `;
    } else if (game.modal === "phone") {
      const fh = q.friendHint;
      const sec = Math.max(0, Math.ceil(game.phoneSecLeft ?? 5));
      const timerCls = sec <= 2 ? "is-urgent" : (sec <= 3 ? "is-warn" : "");
      const timerLabel = sec > 0 ? `⏱ ${String(sec).padStart(2, "0")}s` : "⏱ CALL ENDED";
      const callerSub = `${fh.caller} · On The Line (5s Quick Call)`;
      const quoteCopy = `"${fh.line}"`;
      modalHtml = `
        <div class="wwt-overlay-card">
          <div class="wwt-overlay-head">
            <span>📞 PHONE A FLAM FAM FRIEND</span>
            <span style="display:flex;align-items:center;gap:8px;">
              <span class="wwt-phone-timer ${timerCls}" id="wwtPhoneTimer">${timerLabel}</span>
              <button class="wwt-close-x" id="wwtCloseModal" type="button">✕</button>
            </span>
          </div>
          <div class="wwt-phone-body">
            <div class="wwt-phone-avatar">${fh.avatar}</div>
            <div>
              <div class="wwt-phone-caller">${callerSub}</div>
              <div class="wwt-phone-quote">${quoteCopy}</div>
            </div>
          </div>
        </div>
      `;
    } else if (game.modal === "submission" && q.submissionImg) {
      modalHtml = `
        <div class="wwt-overlay-card is-img-modal">
          <div class="wwt-overlay-head">
            <span>📸 ORIGINAL SUBMISSION BY ${q.submittedBy}</span>
            <button class="wwt-close-x" id="wwtCloseModal" type="button">✕</button>
          </div>
          <img class="wwt-sub-img" src="${encodePath(q.submissionImg)}" alt="Submitted question" />
        </div>
      `;
    }

    mountEl.innerHTML = `
      <div class="wwt-arena">
        <div class="wwt-main">
          <div class="wwt-top-bar">
            <div class="wwt-brand">
              <span class="wwt-brand-logo">🎄 MILLIONAIRE · FLAMINGO SPECIAL</span>
              <span class="wwt-q-pill ${game.prizeLocked ? "is-bonus" : ""}">${game.prizeLocked
                ? `QUESTION ${q.tier} / ${QUESTIONS.length} · 🎮 BONUS RUN · LOCKED: ${game.wonPrize}`
                : `QUESTION ${q.tier} / ${QUESTIONS.length} · ${q.prize}${game.safeTier > 0 ? ` · ★ SAFE: ${game.safePrize}` : ""}`}</span>
            </div>
            <div class="wwt-lifelines">
              <button class="wwt-life-btn ${game.used5050 ? "is-used" : ""}" id="wwtLife5050" type="button" ${game.used5050 || game.locked || game.revealed ? "disabled" : ""} title="Eliminate 2 wrong answers">50:50</button>
              <button class="wwt-life-btn ${game.usedAudience ? "is-used" : ""}" id="wwtLifeAud" type="button" ${game.usedAudience || game.locked || game.revealed ? "disabled" : ""} title="Ask Team Flamingo chat">👥 Ask Fam</button>
              <button class="wwt-life-btn ${game.usedPhone ? "is-used" : ""}" id="wwtLifePhone" type="button" ${game.usedPhone || game.locked || game.revealed ? "disabled" : ""} title="Phone a Flam Fam friend">📞 Phone</button>
              <button class="wwt-life-btn is-replay-intro" id="wwtReplayIntro" type="button" title="Replay Xmas TV Intro">📺 Intro</button>
            </div>
          </div>

          <div class="wwt-center-wrap">
            <div class="wwt-category-row">
              <span class="wwt-cat-chip">${q.category}</span>
              ${q.submittedBy ? `<span class="wwt-sub-chip">🦩 Submitted by ${q.submittedBy}</span>` : ""}
            </div>

            <div class="wwt-question-rail">
              <div class="wwt-question-hex">
                <div class="wwt-q-en">${q.qEn}</div>
                <div class="wwt-q-ko">${q.qKo}</div>
              </div>
            </div>

            <div class="wwt-options-grid">${optsHtml}</div>

            <div class="wwt-action-slot">${actionBarHtml}</div>
          </div>
          ${modalHtml}
        </div>

        <aside class="wwt-ladder">
          <div class="wwt-ladder-title">💎 PRIZE LADDER</div>
          <div class="wwt-ladder-list">${ladderHtml}</div>
          <div class="wwt-ladder-score">
            <span class="wwt-ladder-prize-pill ${game.prizeLocked ? "is-locked" : ""}">${game.prizeLocked ? `🔒 Locked: ${game.wonPrize}` : `💰 Bank: ${game.wonPrize}`}</span>
            <span>Score: ${game.correctCount} / ${QUESTIONS.length}</span>
          </div>
        </aside>
      </div>
    `;

    // Wire option buttons (with authentic broadcast hover ticks + orange lozenge select chimes!)
    mountEl.querySelectorAll(".wwt-opt-hex").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        if (game.locked || game.revealed || btn.disabled) return;
        studioFoley.playHover();
      });
      btn.addEventListener("click", () => {
        if (game.locked || game.revealed) return;
        const oi = Number(btn.getAttribute("data-opt"));
        if (game.eliminated.has(oi)) return;
        if (game.selected === oi) {
          lockAnswer();
        } else {
          game.selected = oi;
          sfx.playSelect(oi);
          renderArena();
        }
      });
    });

    const lockBtn = mountEl.querySelector("#wwtLockBtn");
    if (lockBtn) lockBtn.addEventListener("click", lockAnswer);
    const changeBtn = mountEl.querySelector("#wwtChangeBtn");
    if (changeBtn) changeBtn.addEventListener("click", () => {
      game.selected = -1;
      studioFoley.playDeselect();
      renderArena();
    });
    const nextBtn = mountEl.querySelector("#wwtNextBtn");
    if (nextBtn) nextBtn.addEventListener("click", () => loadQuestion(game.qIdx + 1));
    const cashBtn = mountEl.querySelector("#wwtCashOutBtn");
    if (cashBtn) cashBtn.addEventListener("click", () => showVictory(false, true));
    const viewSubBtn = mountEl.querySelector("#wwtViewSubBtn");
    if (viewSubBtn) viewSubBtn.addEventListener("click", () => {
      studioFoley.playSelect(2);
      game.modal = "submission";
      renderArena();
    });
    const closeModal = mountEl.querySelector("#wwtCloseModal");
    if (closeModal) closeModal.addEventListener("click", () => {
      if (lifelineTimer) { clearTimeout(lifelineTimer); lifelineTimer = null; }
      if (lifelineRaf) { cancelAnimationFrame(lifelineRaf); lifelineRaf = null; }
      const wasLifelineModal = game.modal === "audience" || game.modal === "phone";
      game.modal = null;
      game.audiencePhase = "idle";
      game.phonePhase = "idle";
      studioFoley.playDeselect();
      if (wasLifelineModal && !game.locked && !game.revealed) {
        sfx.resumeBed(q.tier);
      }
      renderArena();
    });

    const pollSkipBtn = mountEl.querySelector("#wwtPollSkipBtn");
    if (pollSkipBtn) pollSkipBtn.addEventListener("click", () => {
      if (!game || game.modal !== "audience" || game.audienceRevealed) return;
      if (lifelineTimer) { clearTimeout(lifelineTimer); lifelineTimer = null; }
      if (lifelineRaf) { cancelAnimationFrame(lifelineRaf); lifelineRaf = null; }
      game.audiencePhase = "revealed";
      game.audienceRevealed = true;
      // Jump straight to the iconic "BUM-BAM!" poll reveal sting at 9.98s
      const audAudio = sfx.playAudience();
      const seekHit = () => { try { audAudio.currentTime = 9.98; } catch {} };
      if (audAudio.readyState >= 1) seekHit();
      else audAudio.addEventListener("loadedmetadata", seekHit, { once: true });
      const onSkipEnd = () => {
        audAudio.removeEventListener("ended", onSkipEnd);
        if (game && game.phase === "play" && !game.locked && !game.revealed && game.modal === "audience") {
          sfx.startBed(q.tier, 150, 360);
        }
      };
      audAudio.addEventListener("ended", onSkipEnd);
      studioFoley.playApplause(0.42, 1.8);
      spawnStudioBurst("#fde047", "#38bdf8", 30);
      renderArena();
    });

    // Lifelines
    const b50 = mountEl.querySelector("#wwtLife5050");
    if (b50) b50.addEventListener("click", () => {
      if (game.used5050 || game.locked || game.revealed) return;
      game.used5050 = true;
      sfx.play5050();
      const wrongs = [0, 1, 2, 3].filter((i) => i !== q.answer);
      wrongs.sort(() => Math.random() - 0.5);
      // Eliminate the 2 wrong options right on the 60ms 50:50 zap peak + layered laser-blip accent!
      setTimeout(() => {
        if (!game || game.phase !== "play") return;
        studioFoley.play5050Zap();
        game.eliminated.add(wrongs[0]);
        game.eliminated.add(wrongs[1]);
        if (game.eliminated.has(game.selected)) game.selected = -1;
        renderArena();
      }, 60);
    });
    const bAud = mountEl.querySelector("#wwtLifeAud");
    if (bAud) bAud.addEventListener("click", () => {
      if (game.usedAudience || game.locked || game.revealed) return;
      if (lifelineTimer) { clearTimeout(lifelineTimer); lifelineTimer = null; }
      if (lifelineRaf) { cancelAnimationFrame(lifelineRaf); lifelineRaf = null; }
      game.usedAudience = true;
      game.audiencePhase = "intro";
      game.audienceRevealed = false;
      game.modal = "audience";
      // Authentic 2-stage Ask The Audience: audience-intro.mp3 (2.0s) -> lifeline-audience.mp3 voting -> 10.02s "BUM-BAM!" reveal!
      sfx.playAudienceIntro();
      renderArena();

      const myQIdx = game.qIdx;
      lifelineTimer = setTimeout(() => {
        lifelineTimer = null;
        if (!game || game.modal !== "audience" || game.audienceRevealed || game.qIdx !== myQIdx) return;
        game.audiencePhase = "voting";
        const audAudio = sfx.playAudience();
        renderArena();

        const audStart = performance.now();
        const REVEAL_SEC = 10.02;
        const onAudEnd = () => {
          audAudio.removeEventListener("ended", onAudEnd);
          if (game && game.phase === "play" && !game.locked && !game.revealed && game.modal === "audience") {
            sfx.startBed(q.tier, 150, 360);
          }
        };
        audAudio.addEventListener("ended", onAudEnd);

        const tickAud = (now) => {
          if (!game || game.modal !== "audience" || game.audienceRevealed) { lifelineRaf = null; return; }
          const t = (audAudio && !audAudio.paused && audAudio.currentTime > 0.05)
            ? audAudio.currentTime
            : (now - audStart) / 1000;
          if (t >= REVEAL_SEC) {
            lifelineRaf = null;
            game.audiencePhase = "revealed";
            game.audienceRevealed = true;
            studioFoley.playApplause(0.45, 2.0);
            spawnStudioBurst("#fde047", "#38bdf8", 30);
            renderArena();
            return;
          }
          const rem = Math.max(1, Math.ceil(REVEAL_SEC - t));
          const cdEl = mountEl.querySelector("#wwtPollCountdown");
          if (cdEl) cdEl.textContent = `🗳️ Team Flamingo is voting... ${rem}s`;
          mountEl.querySelectorAll(".wwt-poll-col").forEach((col, ci) => {
            const fill = col.querySelector(".wwt-poll-fill");
            if (!fill) return;
            if (game.eliminated.has(ci)) { fill.style.height = "0%"; return; }
            const wave = 24 + 34 * Math.abs(Math.sin(now * 0.0052 + ci * 1.45));
            fill.style.height = `${Math.round(wave)}%`;
          });
          lifelineRaf = requestAnimationFrame(tickAud);
        };
        lifelineRaf = requestAnimationFrame(tickAud);
      }, 2000);
    });
    const bPh = mountEl.querySelector("#wwtLifePhone");
    if (bPh) bPh.addEventListener("click", () => {
      if (game.usedPhone || game.locked || game.revealed) return;
      if (lifelineTimer) { clearTimeout(lifelineTimer); lifelineTimer = null; }
      if (lifelineRaf) { cancelAnimationFrame(lifelineRaf); lifelineRaf = null; }
      game.usedPhone = true;
      game.phonePhase = "connected";
      game.phoneSecLeft = 5;
      game.modal = "phone";
      // Quick 5-second Phone A Friend call: show hint immediately for 5s, then klaxon & auto-close!
      studioFoley.playLifelinePing(2);
      sfx.playPhone();
      renderArena();

      const myQIdx = game.qIdx;
      const PHONE_DUR_MS = 5000;
      const startPerf = performance.now();

      const tickPh = (now) => {
        if (!game || game.modal !== "phone" || game.qIdx !== myQIdx) { lifelineRaf = null; return; }
        const elapsedMs = now - startPerf;
        const secLeft = Math.max(0, Math.ceil((PHONE_DUR_MS - elapsedMs) / 1000));
        if (secLeft !== game.phoneSecLeft) {
          game.phoneSecLeft = secLeft;
          const tEl = mountEl.querySelector("#wwtPhoneTimer");
          if (tEl) {
            tEl.textContent = secLeft > 0 ? `⏱ ${String(secLeft).padStart(2, "0")}s` : "⏱ CALL ENDED";
            tEl.classList.toggle("is-warn", secLeft === 3);
            tEl.classList.toggle("is-urgent", secLeft <= 2);
          }
        }
        if (elapsedMs >= PHONE_DUR_MS) {
          lifelineRaf = null;
          sfx.playKlaxon();
          sfx.stopSuspense(160);
          game.modal = null;
          game.phonePhase = "idle";
          if (game.phase === "play" && !game.locked && !game.revealed) {
            sfx.resumeBed(q.tier);
          }
          renderArena();
          return;
        }
        lifelineRaf = requestAnimationFrame(tickPh);
      };
      lifelineRaf = requestAnimationFrame(tickPh);
    });
    const bReplay = mountEl.querySelector("#wwtReplayIntro");
    if (bReplay) bReplay.addEventListener("click", () => {
      game.phase = "intro";
      renderIntro();
    });
  }

  function showVictory(completedAll, isCashOut = false, autoFinale = false) {
    if (!game) return;
    clearGameTimers();
    game.phase = "victory";
    studioMood = "win";

    // Always play the full 33.02s Millionaire Closing Theme (ending-bgm.mp3) while show credits roll,
    // then smoothly fade to black and advance automatically to the next part (Grand Finale Credits)!
    const isBillionaireWin = completedAll && !game.prizeLocked && (autoFinale || game.wonPrize === "₩1,000,000,000");
    sfx.stopBed(120);
    sfx.stopSuspense(120);
    sfx.stopSting(160);
    const closingAudio = sfx.playSting("ending-bgm.mp3", 0.88);
    studioFoley.playApplause(isBillionaireWin ? 0.95 : 0.72, isBillionaireWin ? 4.0 : 2.8);

    spawnStudioBurst("#fde047", "#f472b6", 90);
    victoryTimers.push(setTimeout(() => spawnStudioBurst("#38bdf8", "#34d399", 70), 420));

    const displayAmount = game.wonPrize;
    let rankLabel = "🦩 HOT SEAT CONTESTANT";
    let statusDetail = "";
    if (isBillionaireWin) {
      rankLabel = "👑 ULTIMATE FLAMINGO BILLIONAIRE";
      statusDetail = `Perfect ${QUESTIONS.length}/${QUESTIONS.length} Sweep!`;
    } else if (game.prizeLocked) {
      if (game.safeTier === 10) {
        rankLabel = "🌟 Q10 SAFE HAVEN WINNER · FLAMINGO LEGEND";
        statusDetail = `Missed Q${game.firstWrongTier} → Locked Q10 Safe Haven (₩32,000,000)${completedAll ? " · Played All 15!" : ""}`;
      } else if (game.safeTier === 5) {
        rankLabel = "🦩 Q5 SAFE HAVEN WINNER · HOT SEAT CHAMPION";
        statusDetail = `Missed Q${game.firstWrongTier} → Locked Q5 Safe Haven (₩1,000,000)${completedAll ? " · Played All 15!" : ""}`;
      } else {
        rankLabel = "💀 DROPPED TO ₩0 (BEFORE Q5) · STILL OUR FAVORITE!";
        statusDetail = `Missed Q${game.firstWrongTier} (Before Q5 Safe Haven) → ₩0${completedAll ? " · Played All 15!" : ""}`;
      }
    } else {
      rankLabel = game.correctCount >= 11 ? "🌟 CERTIFIED TEAM FLAMINGO LEGEND" : "🦩 HONORARY HOT SEAT CHAMPION";
      statusDetail = completedAll ? `Completed All ${QUESTIONS.length} Rounds!` : "Walked Away Safely!";
    }

    mountEl.innerHTML = `
      <div class="wwt-victory-shell">
        <div class="wwt-check-card">
          <div class="wwt-check-header">
            <span>🏦 BANK OF TEAM FLAMINGO · CHRISTMAS SPECIAL 2026</span>
            <span class="wwt-check-no">NO. 2026-1225</span>
          </div>
          <div class="wwt-check-rank">${rankLabel}</div>
          <div class="wwt-check-payee">
            <span class="wwt-check-lbl">PAY TO THE ORDER OF</span>
            <span class="wwt-check-name">JOO YOUNGJAY (영제이)</span>
          </div>
          <div class="wwt-check-amount">${displayAmount}</div>
          <div class="wwt-check-stats">
            <span>✅ ${game.correctCount} / ${QUESTIONS.length} Correct</span>
            <span>·</span>
            <span>${statusDetail}</span>
          </div>
          <div class="wwt-check-memo">MEMO: 365 Days of Streams, Laughs &amp; Flamingo Family Love 🦩💜</div>
          <div class="wwt-victory-auto-note" id="wwtVictoryAutoNote">🎵 Closing Theme &amp; Show Credits Rolling — Next Part Up Soon...</div>
          <div class="wwt-confirm-row">
            <button class="wwt-cta-gold" id="wwtFinishBtn" type="button">🎬 Continue to Grand Finale Credits ▶</button>
            <button class="wwt-cta-ghost" id="wwtPlayAgainBtn" type="button">🔄 Play Again</button>
          </div>
        </div>

        <aside class="wwt-show-credits-panel" aria-label="Who Wants To Be A Millionaire Show Credits">
          <div class="wwt-show-credits-head">
            <span>📺 END CREDITS</span>
            <span class="wwt-show-credits-live">ON AIR</span>
          </div>
          <div class="wwt-show-credits-viewport">
            <div class="wwt-show-credits-track">
              <div>
                <div class="wwt-cr-title">Who Wants To Be A Millionaire?</div>
                <div class="wwt-cr-sub">Team Flamingo Christmas Special · 2026</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Hot Seat Contestant</div>
                <div class="wwt-cr-name">Joo YoungJay (영제이)</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Official Winnings</div>
                <div class="wwt-cr-name">${displayAmount}<br/>${game.correctCount} / ${QUESTIONS.length} Questions Answered</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Executive Producer &amp; Director</div>
                <div class="wwt-cr-name">Wonton (Won Moon)</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Co-Producer &amp; Studio Engineering</div>
                <div class="wwt-cr-name">Antigravity</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Flam Fam Question Writers</div>
                <div class="wwt-cr-name">Carlos S · Kendall · Josie<br/>Bran (MeowKurse) · Bluebird (철규)<br/>Emmanuel · Moon Sun (문썬) · Lexia</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Ask The Audience &amp; Phone-A-Friend</div>
                <div class="wwt-cr-name">Team Flamingo Live Studio Audience</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Bank of Team Flamingo Vault</div>
                <div class="wwt-cr-name">₩1,000,000,000 Grand Prize Treasury</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Lighting, Sound &amp; Broadcast Orchestra</div>
                <div class="wwt-cr-name">Flamingo Christmas Studio · 2026</div>
              </div>
              <div class="wwt-cr-block">
                <div class="wwt-cr-role">Special Thanks</div>
                <div class="wwt-cr-name">Every Tapper, Lurker &amp; Supporter<br/>of Team Flamingo 2026 🦩💜</div>
              </div>
              <div class="wwt-cr-copy">
                © 2026 TEAM FLAMINGO PRODUCTIONS<br/>
                THANK YOU FOR WATCHING!<br/>
                UP NEXT: GRAND FINALE CREDITS ✨
              </div>
            </div>
          </div>
        </aside>
      </div>
      <div class="wwt-victory-fade-curtain" id="wwtVictoryFadeCurtain" aria-hidden="true"></div>
    `;
    mountEl.querySelector("#wwtFinishBtn").addEventListener("click", () => {
      stop();
      if (callbacks.onFinish) callbacks.onFinish();
    });
    mountEl.querySelector("#wwtPlayAgainBtn").addEventListener("click", () => {
      resetGameState();
      renderTitleScreen();
    });

    // After the closing theme finishes, fade to black cleanly and move on to the next part!
    let fadeStarted = false;
    const beginFadeToNextPart = () => {
      if (fadeStarted || !game || game.phase !== "victory") return;
      fadeStarted = true;
      const noteEl = mountEl ? mountEl.querySelector("#wwtVictoryAutoNote") : null;
      if (noteEl) noteEl.textContent = "✨ Closing Theme Complete — Moving to Grand Finale Credits...";
      const curtainEl = mountEl ? mountEl.querySelector("#wwtVictoryFadeCurtain") : null;
      if (curtainEl) {
        void curtainEl.offsetWidth;
        curtainEl.classList.add("is-fading");
      }
      sfx.stopSting(2200);
      sfx.stopBed(2200);
      victoryTimers.push(setTimeout(() => {
        if (!game || game.phase !== "victory") return;
        stop();
        if (callbacks.onFinish) callbacks.onFinish();
      }, 2800));
    };

    // Celebratory sparkles while closing theme & credits roll!
    [4500, 10000, 16000, 22000, 28000].forEach((ms, i) => {
      victoryTimers.push(setTimeout(() => {
        if (!game || game.phase !== "victory" || fadeStarted) return;
        spawnStudioBurst(i % 2 === 0 ? "#fde047" : "#f472b6", i % 2 === 0 ? "#38bdf8" : "#34d399", 48);
      }, ms));
    });

    if (closingAudio) {
      victoryAudioEndHandler = () => {
        beginFadeToNextPart();
      };
      closingAudio.addEventListener("ended", victoryAudioEndHandler, { once: true });
      const remMs = Math.max(
        4000,
        (((Number.isFinite(closingAudio.duration) && closingAudio.duration > 0 ? closingAudio.duration : 33.02) - (closingAudio.currentTime || 0)) * 1000) + 300
      );
      victoryTimers.push(setTimeout(beginFadeToNextPart, remMs));
    } else {
      victoryTimers.push(setTimeout(beginFadeToNextPart, 33200));
    }
  }

  function start(opts = {}) {
    mountEl = opts.mountEl;
    canvasEl = opts.canvasEl;
    callbacks = opts;
    if (!mountEl) return;
    sfx.setMuted(opts.isMuted ? opts.isMuted() : false);
    sfx.preloadCore();
    resetGameState();
    mountEl.hidden = false;
    startStudioCanvas();
    if (opts.skipIntro) {
      renderTitleScreen();
    } else {
      renderIntro();
    }
  }

  function stop() {
    clearGameTimers();
    cleanupIntroVideo();
    sfx.stopAll();
    stopStudioCanvas();
    if (callbacks.onIntroState) callbacks.onIntroState(false);
    game = null;
    if (mountEl) {
      mountEl.innerHTML = "";
      mountEl.hidden = true;
    }
    if (canvasEl) {
      const ctx = canvasEl.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    }
  }

  function setMuted(m) {
    sfx.setMuted(m);
    if (introVid) introVid.muted = !!m;
  }

  function skipIntroNow() {
    if (game && game.phase === "intro") renderTitleScreen();
    else if (game && game.phase === "title") {
      sfx.stopSting(280);
      enterHotSeat();
    }
  }

  window.WWTBAM = { start, stop, setMuted, skipIntroNow, QUESTIONS };
})();
