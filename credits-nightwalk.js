/* ============================================================
   GRAND FINALE CREDITS: NIGHT WALK — RETRO ARCADE LYRIC GAME
   100% Whisper-synced word bounces, spaced-out 11-rider squad,
   interactive rhythm HUD (SCORE / COMBO / PARTY / COINS),
   and full Flamingo Café STAGE CLEAR finale!
   ============================================================ */
(function () {
  "use strict";

  const AUDIO_SRC = "credits-nightwalk.mp3";
  const DURATION_FALLBACK = 122.79;
  const T0 = 13.735;           // Exact beat 0 downbeat (linear fit across all 183 strong beats)
  const BEAT_SEC = 0.5405;     // Exact verified 111.008 BPM studio click track (4-beat bar = 2.162s)
  const AUDIO_SYNC_LEAD = 0.00;// Exact 0ms lock to verified Whisper + acoustic vocal onsets (no artificial early shift!)
  const START_LAND_T = T0;     // Exact balloon drop onto Beat 0 ("START!")
  const bTime = (b) => +(T0 + b * BEAT_SEC).toFixed(3);
  const RHYTHM_END_T = bTime(160);     // Beat 160 ("generation") — exact end of Play-Along Rhythm Deck
  const PARADE_START_T = 103.55;       // Exact 3.00s after final lyric ("generation ♪" @ 100.55s) ends!
  const PARADE_FORMED_T = 104.25;      // All 16 riders lined up cleanly in 16 horizontal lanes on left
  const PARADE_LAUNCH_T = 104.30;      // One-by-one fly forward + unveil personal message begins!
  const PARADE_LAUNCH_STEP = 0.21;     // Stagger between each character flying forward (16 riders -> done @ 107.81s)
  const PARADE_FLY_MSG_DUR = 0.36;     // Smooth forward glide duration to end of message
  const PARADE_CAFE_START_T = 108.70;  // One-by-one slow glide from message end into Flamingo Café!
  const PARADE_CAFE_STEP = 0.195;      // Stagger between each character flying to the Café (16 riders)
  const PARADE_CAFE_FLY_DUR = 1.65;    // Dreamy curved flight straight into Café doorway (all inside by 113.28s on final hit!)
  const CAFE_DOOR_T = +(PARADE_CAFE_START_T + PARADE_CAFE_FLY_DUR).toFixed(3); // 110.35s (YoungJay arrives!)
  const EPILOGUE_START_T = 114.60;     // Cut to black right as final boom decays into 114.6s-116.85s musical silence!
  const EPILOGUE_REVEAL_T = 116.85;    // Rainbow epilogue card pops in dead-on with the 1:57.0 (117.0s) fanfare!

  const BALLOON_COLORS = [
    { fill: "#3b82f6", hi: "#93c5fd", popT: 10.45 },
    { fill: "#22d3ee", hi: "#a5f3fc", popT: 10.95 },
    { fill: "#22c55e", hi: "#86efac", popT: 11.45 },
    { fill: "#e879f9", hi: "#f5d0fe", popT: 11.95 },
    { fill: "#ef4444", hi: "#fca5a5", popT: 12.45 },
    { fill: "#facc15", hi: "#fef08a", popT: 12.95 }
  ];

  // All 16 Team Flamingo Pixel Riders — exact custom order (#1 YoungJay -> #15 Hoya -> #16 Cas)!
  const SQUAD_DEFS = [
    { src: "ikuk-flamingo-rider.png?v=4", joinT: T0,         lagSec: 0.00, name: "YoungJay",   fx: "flamingo",  accent: "#f472b6", accent2: "#67e8f9", glow: "rgba(255, 114, 182, 0.72)", scale: 1.04, msg: "Thank you Team Flamingo — let's make 2027 unforgettable! 🦩" },
    { src: "fam-rider-bluebird.png",     joinT: bTime(16),  lagSec: 0.33, name: "Bluebird",   fx: "bluebird",  accent: "#38bdf8", accent2: "#bae6fd", glow: "rgba(56, 189, 248, 0.72)",  scale: 0.96, msg: "영제이 Love You! 2027년도 플라밍고 패밀리 포에버! 💙" },
    { src: "fam-rider-princess.png?v=2", joinT: bTime(24),  lagSec: 0.66, name: "Josie",      fx: "princess",  accent: "#fda4af", accent2: "#fde047", glow: "rgba(253, 186, 116, 0.78)", scale: 0.97, msg: "Save up for my $1,000 Texas date! Love, Josie! 👑💌" },
    { src: "fam-rider-dragon.png",       joinT: bTime(36),  lagSec: 0.99, name: "Carlos",     fx: "dragon",    accent: "#4ade80", accent2: "#fde047", glow: "rgba(74, 222, 128, 0.82)",  scale: 0.95, msg: "Truly loved & admired — wishing endless joy in 2027! 🐉✨" },
    { src: "fam-rider-hobbit.png",       joinT: bTime(48),  lagSec: 1.32, name: "Norihobbit", fx: "hobbit",    accent: "#22c55e", accent2: "#facc15", glow: "rgba(34, 197, 94, 0.74)",   scale: 0.96, msg: "Always at your best being you — love you to the moon! 🌿🌙" },
    { src: "fam-rider-shepherd.png",     joinT: bTime(60),  lagSec: 1.65, name: "Emmanuel",   fx: "shepherd",  accent: "#f43f5e", accent2: "#fde68a", glow: "rgba(244, 63, 94, 0.74)",   scale: 0.96, msg: "Wishing health, success & higher odds for dinner dates! 🎮🐶" },
    { src: "fam-rider-moon.png?v=2",     joinT: bTime(72),  lagSec: 1.98, name: "Wonton",     fx: "moon",      accent: "#fde047", accent2: "#38bdf8", glow: "rgba(250, 204, 21, 0.80)",  scale: 0.99, msg: "Your #1 villain & 2026 recap director — see you in 2027! 🌙😈" },
    { src: "fam-rider-dog.png",          joinT: bTime(84),  lagSec: 2.31, name: "Kendall",    fx: "dog",       accent: "#fbbf24", accent2: "#fef08a", glow: "rgba(251, 191, 36, 0.72)",  scale: 0.96, msg: "Full of love forever — your friend, Kendall! 💜" },
    { src: "fam-rider-cat.png",          joinT: bTime(94),  lagSec: 2.64, name: "Bran",       fx: "cat",       accent: "#c084fc", accent2: "#f472b6", glow: "rgba(192, 132, 252, 0.72)", scale: 0.96, msg: "Silently supporting & loudly commenting — Merry Xmas YJ! 🐈‍⬛" },
    { src: "fam-rider-tiger.png",        joinT: bTime(104), lagSec: 2.97, name: "Haley",      fx: "tiger",     accent: "#fb923c", accent2: "#4ade80", glow: "rgba(251, 146, 60, 0.80)",  scale: 0.98, msg: "Thanks for keeping me company every morning — love you YJ! 🐯💚" },
    { src: "fam-rider-butterfly.png",    joinT: bTime(114), lagSec: 3.30, name: "Forest",     fx: "butterfly", accent: "#e879f9", accent2: "#a855f7", glow: "rgba(217, 70, 239, 0.74)",  scale: 0.93, msg: "Overwhelmed with joy spending 2026 with Team Flamingo! 🌲🦋" },
    { src: "fam-rider-sparkle.png",      joinT: bTime(124), lagSec: 3.63, name: "TP",         fx: "sparkle",   accent: "#facc15", accent2: "#fb7185", glow: "rgba(250, 204, 21, 0.82)",  scale: 0.97, msg: "Thank you for creating a safe space & endless laughs! ✨🐶" },
    { src: "fam-rider-sloth.png",        joinT: bTime(132), lagSec: 3.96, name: "Lexia",      fx: "sloth",     accent: "#fb7185", accent2: "#7dd3fc", glow: "rgba(251, 113, 133, 0.80)", scale: 0.97, msg: "365 days in Flam Fam — cheering to Lv. 50! Love you! 🦥❄️" },
    { src: "fam-rider-redpanda.png",     joinT: bTime(138), lagSec: 4.29, name: "Moon Sun",   fx: "redpanda",  accent: "#f97316", accent2: "#fef08a", glow: "rgba(249, 115, 22, 0.82)",  scale: 0.98, msg: "사랑스러운 막내 — Coming back even cooler in 2027! 빠잉! 🐼🎄" },
    { src: "fam-rider-hoya.png?v=2",     joinT: bTime(144), lagSec: 4.62, name: "Hoya",       fx: "wolf",      accent: "#cbd5e1", accent2: "#38bdf8", glow: "rgba(148, 163, 184, 0.84)", scale: 0.98, msg: "7년 구독자이자 친한 형 — 변함없이 네 편에서 응원할게! 🐺✨" },
    { src: "fam-rider-cas.png",          joinT: bTime(150), lagSec: 4.95, name: "Cas",        fx: "violin",    accent: "#60a5fa", accent2: "#f472b6", glow: "rgba(96, 165, 250, 0.84)",  scale: 0.98, msg: "얼른 박사 되고 형처럼 멋진 사람 될게요 — 항상 응원할게요! 🎻🦩" }
  ];

  // Exact ear-verified Korean translation phrase windows (100% locked to LYRIC_PHRASES below!)
  const KO_PHRASES = [
    { start: 31.48, end: 35.10, en: "You and I've been through a lot together",         ko: "우리 둘은 참 많은 일을 함께 겪어왔지" },
    { start: 35.88, end: 39.20, en: "That's just the way the story goes",               ko: "인생의 이야기는 원래 그렇게 흘러가는 법이야" },
    { start: 39.88, end: 41.65, en: "Even though your heart breaks",                    ko: "비록 마음이 무너져 내리고" },
    { start: 41.92, end: 43.72, en: "And you're down on your knees",                    ko: "무릎 꿇고 주저앉아도" },
    { start: 43.80, end: 47.25, en: "Anyway you'll laugh again someday",                ko: "언젠가는 분명 다시 웃게 될 거야" },
    { start: 48.80, end: 51.85, en: "And if you're down, you'll get up again",          ko: "넘어지더라도 넌 다시 일어설 수 있어" },
    { start: 52.92, end: 56.25, en: "Dust off a bit and go along your way",             ko: "툴툴 털어내고 네 길을 향해 걸어가 봐" },
    { start: 56.60, end: 61.15, en: "But don't you know you might find before too long", ko: "혹시 모르잖아, 머지않아 깨닫게 될지도" },
    { start: 61.28, end: 65.50, en: "You're on your knees once again",                  ko: "또다시 힘겨운 순간이 찾아온대도" },
    { start: 68.16, end: 70.06, en: "Let's spread our wings now",                       ko: "자, 이제 우리 날개를 활짝 펼쳐 봐" },
    { start: 70.14, end: 72.30, en: "Do anything now",                                  ko: "무엇이든 할 수 있어, 바로 지금" },
    { start: 72.40, end: 75.80, en: "Somehow we came this far",                         ko: "어떻게든 우리 여기까지 왔잖아" },
    { start: 76.84, end: 78.90, en: "I've got a choice now",                            ko: "이제 내겐 선택할 힘이 있어" },
    { start: 79.02, end: 81.10, en: "I hear your voice now",                            ko: "네 목소리가 들려와, 바로 지금" },
    { start: 81.24, end: 84.35, en: "Singing inside my heart",                          ko: "내 마음속에서 노래하고 있어" },
    { start: 85.48, end: 87.60, en: "Let's spread our wings now",                       ko: "자, 이제 우리 날개를 활짝 펼쳐 봐" },
    { start: 87.72, end: 89.65, en: "Into the sky now",                                 ko: "저 드높은 하늘을 향해 지금 날아올라" },
    { start: 89.76, end: 93.10, en: "Let's reach up to the sun",                        ko: "저 눈부신 태양까지 손을 뻗어 봐" },
    { start: 94.10, end: 96.05, en: "Soon we will see we're",                           ko: "곧 알게 될 거야, 우리가 바로" },
    { start: 96.12, end: 100.55, en: "Living the dreams of our generation",             ko: "우리 세대의 꿈을 살아가고 있다는 걸" }
  ];

  // Exact ear-verified Hype Vocalist Callout Badges (timed to exact shout milliseconds!)
  const HYPE_CALLOUTS = [
    { t: 16.10, endT: 16.95, text: "YEAH!" },
    { t: 18.25, endT: 19.00, text: "UH!" },
    { t: 24.75, endT: 25.55, text: "YEAH!" },
    { t: 26.90, endT: 27.65, text: "UH!" },
    { t: 30.85, endT: 31.46, text: "COME ON!" },
    { t: 35.06, endT: 35.80, text: "YES!" },
    { t: 39.15, endT: 39.85, text: "THAT'S RIGHT!" },
    { t: 41.55, endT: 41.90, text: "UH!" },
    { t: 48.05, endT: 48.75, text: "LET'S GO!" },
    { t: 52.15, endT: 52.85, text: "UH! UH!" },
    { t: 66.30, endT: 66.92, text: "THAT'S RIGHT!" },
    { t: 66.95, endT: 68.10, text: "WE GOTTA GO!" },
    { t: 70.00, endT: 70.40, text: "YEAH!" },
    { t: 75.95, endT: 76.78, text: "OKAY!" },
    { t: 78.75, endT: 79.15, text: "YEAH!" },
    { t: 84.70, endT: 85.42, text: "COME ON!" },
    { t: 87.35, endT: 87.75, text: "YEAH!" },
    { t: 93.22, endT: 94.02, text: "OKAY!" },
    { t: 95.95, endT: 96.35, text: "YEAH!" }
  ];

  // 100% EAR-VERIFIED SYLLABLE-LOCKED CENTER-STAGE KARAOKE PHRASES!
  // Every word's [t, endT] was ear-verified directly against credits-nightwalk.mp3 onset clicks (0ms drift!).
  function buildLyricData() {
    const phraseSpecs = [
      // Intro Groove (exact 111.008 BPM downbeats)
      {
        kind: "intro", start: bTime(0), end: bTime(15.2),
        words: [
          [bTime(0),  bTime(2),    "START!",     true,  true ],
          [bTime(2),  bTime(6),    "DREAMS",     false, true ],
          [bTime(6),  bTime(10),   "OF",         false, false],
          [bTime(10), bTime(12),   "OUR",        false, false],
          [bTime(12), bTime(15.2), "GENERATION", true,  true ]
        ]
      },
      {
        kind: "intro", start: bTime(16), end: bTime(23.5),
        words: [
          [bTime(16), bTime(18),   "TEAM",       false, true ],
          [bTime(18), bTime(20),   "FLAMINGO",   true,  true ],
          [bTime(20), bTime(23.5), "2026",       true,  true ]
        ]
      },
      {
        kind: "intro", start: bTime(24), end: 31.32,
        words: [
          [bTime(24), bTime(26),   "THANK",      false, true ],
          [bTime(26), bTime(28),   "YOU",        false, true ],
          [bTime(28), bTime(30),   "FLAM",       true,  true ],
          [bTime(30), 31.32,       "FAM!",       true,  true ]
        ]
      },

      // Verse 1 (31.48s – 47.25s)
      {
        kind: "verse", start: 31.48, end: 35.10,
        words: [
          [31.48, 31.76, "You",      false, false],
          [31.76, 32.04, "and",      false, false],
          [32.04, 32.34, "I've",     false, false],
          [32.34, 32.58, "been",     false, false],
          [32.58, 32.92, "through",  false, false],
          [32.92, 33.14, "a",        false, false],
          [33.14, 33.42, "lot",      false, false],
          [33.42, 34.85, "together", true,  true ]
        ]
      },
      {
        kind: "verse", start: 35.88, end: 39.20,
        words: [
          [35.88, 36.22, "That's",   false, false],
          [36.22, 36.54, "just",     false, false],
          [36.54, 36.86, "the",      false, false],
          [36.86, 37.14, "way",      false, false],
          [37.14, 37.40, "the",      false, false],
          [37.40, 37.92, "story",    false, false],
          [37.92, 39.05, "goes",     true,  true ]
        ]
      },
      {
        kind: "verse", start: 39.88, end: 41.65,
        words: [
          [39.88, 40.14, "Even",     false, false],
          [40.14, 40.42, "though",   false, false],
          [40.42, 40.66, "your",     false, false],
          [40.66, 41.04, "heart",    false, false],
          [41.04, 41.58, "breaks",   true,  true ]
        ]
      },
      {
        kind: "verse", start: 41.92, end: 43.72,
        words: [
          [41.92, 42.18, "And",      false, false],
          [42.18, 42.42, "you're",   false, false],
          [42.42, 42.66, "down",     false, false],
          [42.66, 42.90, "on",       false, false],
          [42.90, 43.12, "your",     false, false],
          [43.12, 43.68, "knees",    false, true ]
        ]
      },
      {
        kind: "verse", start: 43.80, end: 47.25,
        words: [
          [43.80, 44.30, "Anyway",   false, false],
          [44.30, 44.62, "you'll",   false, false],
          [44.62, 45.06, "laugh",    true,  false],
          [45.06, 45.78, "again",    false, false],
          [45.78, 47.05, "someday",  true,  true ]
        ]
      },

      // Verse 2 (48.80s – 56.25s)
      {
        kind: "verse", start: 48.80, end: 51.85,
        words: [
          [48.80, 49.06, "And",      false, false],
          [49.06, 49.28, "if",       false, false],
          [49.28, 49.54, "you're",   false, false],
          [49.54, 49.84, "down,",    false, false],
          [49.84, 50.18, "you'll",   false, false],
          [50.18, 50.44, "get",      false, false],
          [50.44, 50.80, "up",       false, false],
          [50.80, 51.75, "again",    true,  true ]
        ]
      },
      {
        kind: "verse", start: 52.92, end: 56.25,
        words: [
          [52.92, 53.30, "Dust",     false, false],
          [53.30, 53.58, "off",      false, false],
          [53.58, 53.72, "a",        false, false],
          [53.72, 53.96, "bit",      false, false],
          [53.96, 54.18, "and",      false, false],
          [54.18, 54.48, "go",       false, false],
          [54.48, 55.00, "along",    false, false],
          [55.00, 55.28, "your",     false, false],
          [55.28, 56.15, "way",      true,  true ]
        ]
      },

      // Pre-Chorus (56.60s – 65.50s)
      {
        kind: "verse", start: 56.60, end: 61.15,
        words: [
          [56.60, 56.86, "But",      false, false],
          [56.86, 57.10, "don't",    false, false],
          [57.10, 57.28, "you",      false, false],
          [57.28, 57.62, "know",     false, false],
          [57.62, 58.02, "you",      false, false],
          [58.02, 58.38, "might",    false, false],
          [58.38, 58.92, "find",     false, true ],
          [58.92, 59.72, "before",   false, true ],
          [59.72, 60.34, "too",      false, true ],
          [60.34, 61.12, "long",     true,  true ]
        ]
      },
      {
        kind: "verse", start: 61.28, end: 65.50,
        words: [
          [61.28, 61.72, "You're",   false, false],
          [61.72, 62.18, "on",       false, false],
          [62.18, 62.62, "your",     false, false],
          [62.62, 63.28, "knees",    false, true ],
          [63.28, 63.68, "once",     false, false],
          [63.68, 65.35, "again",    true,  true ]
        ]
      },

      // Chorus 1 (68.16s – 84.35s)
      {
        kind: "chorus", start: 68.16, end: 70.06,
        words: [
          [68.16, 68.56, "Let's",    false, false],
          [68.56, 68.96, "spread",   false, false],
          [68.96, 69.30, "our",      false, false],
          [69.30, 69.64, "wings",    true,  false],
          [69.64, 70.06, "now",      false, true ]
        ]
      },
      {
        kind: "chorus", start: 70.14, end: 72.30,
        words: [
          [70.14, 70.72, "Do",       false, true ],
          [70.72, 71.48, "anything", true,  true ],
          [71.48, 72.25, "now",      false, true ]
        ]
      },
      {
        kind: "chorus", start: 72.40, end: 75.80,
        words: [
          [72.40, 73.06, "Somehow",  false, true ],
          [73.06, 73.54, "we",       false, false],
          [73.54, 73.98, "came",     false, false],
          [73.98, 74.52, "this",     false, true ],
          [74.52, 75.70, "far",      true,  true ]
        ]
      },
      {
        kind: "chorus", start: 76.84, end: 78.90,
        words: [
          [76.84, 77.26, "I've",     false, false],
          [77.26, 77.58, "got",      false, false],
          [77.58, 77.88, "a",        false, false],
          [77.88, 78.30, "choice",   true,  false],
          [78.30, 78.85, "now",      false, true ]
        ]
      },
      {
        kind: "chorus", start: 79.02, end: 81.10,
        words: [
          [79.02, 79.32, "I",        false, false],
          [79.32, 79.74, "hear",     false, false],
          [79.74, 80.10, "your",     false, false],
          [80.10, 80.50, "voice",    true,  false],
          [80.50, 81.05, "now",      false, true ]
        ]
      },
      {
        kind: "chorus", start: 81.24, end: 84.35,
        words: [
          [81.24, 81.72, "Singing",  false, false],
          [81.72, 82.48, "inside",   false, true ],
          [82.48, 83.00, "my",       false, false],
          [83.00, 84.25, "heart",    true,  true ]
        ]
      },

      // Chorus 2 — Sunny Rainbow Daybreak (85.48s – 100.55s)
      {
        kind: "chorus", start: 85.48, end: 87.60,
        words: [
          [85.48, 85.88, "Let's",    false, false],
          [85.88, 86.26, "spread",   false, false],
          [86.26, 86.60, "our",      false, false],
          [86.60, 86.96, "wings",    true,  false],
          [86.96, 87.55, "now",      false, true ]
        ]
      },
      {
        kind: "chorus", start: 87.72, end: 89.65,
        words: [
          [87.72, 88.14, "Into",     false, false],
          [88.14, 88.62, "the",      false, false],
          [88.62, 89.06, "sky",      true,  false],
          [89.06, 89.62, "now",      false, true ]
        ]
      },
      {
        kind: "chorus", start: 89.76, end: 93.10,
        words: [
          [89.76, 90.20, "Let's",    false, false],
          [90.20, 90.60, "reach",    false, false],
          [90.60, 90.88, "up",       false, false],
          [90.88, 91.26, "to",       false, false],
          [91.26, 91.82, "the",      false, true ],
          [91.82, 93.02, "sun",      true,  true ]
        ]
      },
      {
        kind: "chorus", start: 94.10, end: 96.05,
        words: [
          [94.10, 94.46, "Soon",     false, false],
          [94.46, 94.84, "we",       false, false],
          [94.84, 95.16, "will",     false, false],
          [95.16, 95.52, "see",      false, false],
          [95.52, 96.02, "we're",    false, true ]
        ]
      },
      {
        kind: "chorus", start: 96.12, end: 100.55,
        words: [
          [96.12, 96.80, "Living",     false, true ],
          [96.80, 97.32, "the",        false, false],
          [97.32, 97.82, "dreams",     true,  false],
          [97.82, 98.22, "of",         false, false],
          [98.22, 98.80, "our",        false, true ],
          [98.80, 100.48,"generation", true,  true ]
        ]
      }
    ];

    const introKo = [
      "우리 세대의 꿈 — 2026 리캡 피날레",
      "팀 플라밍고 2026 스페셜 크레딧",
      "함께해 줘서 고마워, 플램팸!"
    ];
    const nodes = [];
    const phrases = phraseSpecs.map((ps, pIdx) => {
      const pWords = ps.words.map(([t, endT, text, spin, coinAfter]) => {
        const node = {
          id: nodes.length,
          phraseIdx: pIdx,
          t,
          endT,
          text,
          kind: ps.kind,
          elev: ps.kind === "chorus" ? 12 : 2,
          spin: !!spin,
          coinAfter: !!coinAfter,
          coinCollected: false,
          sung: false,
          hitAge: 99,
          hitColor: "#67e8f9",
          lastHitter: -1,
          worldX: 0,
          tw: 80,
          halfW: 40,
          fSize: 32
        };
        nodes.push(node);
        return node;
      });
      const koMatch = pIdx < 3
        ? introKo[pIdx]
        : ((KO_PHRASES[pIdx - 3] && KO_PHRASES[pIdx - 3].ko) || "");
      return {
        idx: pIdx,
        kind: ps.kind,
        start: ps.start,
        end: ps.end,
        ko: koMatch,
        fullText: pWords.map((w) => w.text).join(" "),
        words: pWords
      };
    });
    return { phrases, nodes };
  }

  let { phrases: LYRIC_PHRASES, nodes: LYRIC_NODES } = buildLyricData();

  // Play-Along Rhythm Game Chart (111.008 BPM exact beat highway with musical HOLD NOTES up through final sung line!)
  function buildRhythmNotes() {
    // 15 sustained musical Hold Notes aligned to the song's real sustained vocals!
    const HOLD_MAP = {
      12: 2.0,  // Intro "GENERATION"
      28: 2.0,  // Intro "DAYS -> LIVE"
      36: 2.5,  // "lot together~~~"
      44: 2.5,  // "story gooooes~~~"
      58: 2.5,  // "again somedaaay~~~"
      68: 2.0,  // "get up agaaain~~~"
      76: 2.0,  // "along your waaay~~~"
      86: 2.0,  // "before too loooong~~~"
      92: 2.5,  // "once agaaain~~~"
      106: 2.0, // "anything nooow~~~"
      113: 2.0, // "came this faaar~~~"
      128: 2.5, // "inside my heaaart~~~"
      139: 1.5, // "into the skyy now~~~"
      144: 2.0, // "up to the suuun~~~"
      157: 3.0  // Grand Finale "our generatiooon~~~"
    };
    const notes = [];
    let holdCoverUntil = -1;
    for (let b = 0; b <= 160; b++) {
      if (b <= holdCoverUntil) continue;
      const holdDur = HOLD_MAP[b];
      if (holdDur) {
        notes.push({
          id: notes.length,
          t: bTime(b),
          endT: bTime(b + holdDur),
          beat: b,
          durBeats: holdDur,
          isHold: true,
          kind: b === 157 ? "finale" : "hold",
          state: "pending", // 'pending' | 'holding' | 'hit' | 'missed'
          hitAge: 99,
          holdStartT: 0,
          lastTickT: 0
        });
        holdCoverUntil = b + holdDur;
        continue;
      }
      const isDownbeat = (b % 4 === 0);
      const isChorus = (b >= 100 && b <= 160);
      const isFinal = (b === 160);
      notes.push({
        id: notes.length,
        t: bTime(b),
        endT: bTime(b),
        beat: b,
        durBeats: 0,
        isHold: false,
        kind: isFinal ? "finale" : (isDownbeat ? "star" : (isChorus && b % 2 === 0 ? "accent" : "beat")),
        state: "pending", // 'pending' | 'hit' | 'missed'
        hitAge: 99,
        holdStartT: 0,
        lastTickT: 0
      });
      // Fun syncopated off-beat star taps during Chorus 1 & Chorus 2 climax (only when clear of holds)!
      if ((b === 102 || b === 110 || b === 122 || b === 134 || b === 142 || b === 150 || b === 155) && !HOLD_MAP[b + 1]) {
        notes.push({
          id: notes.length,
          t: bTime(b + 0.5),
          endT: bTime(b + 0.5),
          beat: b + 0.5,
          durBeats: 0,
          isHold: false,
          kind: "accent",
          state: "pending",
          hitAge: 99,
          holdStartT: 0,
          lastTickT: 0
        });
      }
    }
    return notes;
  }

  let RHYTHM_NOTES = buildRhythmNotes();

  // Real 2026 YoungJay memory photos floating as retro-framed polaroids in the parallax sky
  const PHOTO_BASE = "photos-web/";
  const MEMORY_POLAROIDS = [
    { file: "Screenshot_20260101_215949_TikTok.jpg", label: "JAN '26", tStart: 15.5, yFrac: 0.28, rot: -0.07 },
    { file: "Screenshot_20260217_215614_TikTok.jpg", label: "FEB '26", tStart: 23.0, yFrac: 0.30, rot:  0.06 },
    { file: "Screenshot_20260311_220227_TikTok.jpg", label: "MAR '26", tStart: 31.0, yFrac: 0.29, rot: -0.05 },
    { file: "Screenshot_20260418_230455_TikTok.jpg", label: "APR '26", tStart: 39.5, yFrac: 0.30, rot:  0.07 },
    { file: "Screenshot_20260514_000815_TikTok.jpg", label: "MAY '26", tStart: 48.0, yFrac: 0.28, rot: -0.06 },
    { file: "Screenshot_20260621_001952_TikTok.jpg", label: "JUN '26", tStart: 56.5, yFrac: 0.27, rot:  0.05 },
    { file: "Screenshot_20260731_030341_TikTok.jpg", label: "JUL '26", tStart: 65.5, yFrac: 0.29, rot: -0.07 },
    { file: "Screenshot_20260926_220002_TikTok.jpg", label: "SEP '26", tStart: 74.5, yFrac: 0.29, rot:  0.06 },
    { file: "Screenshot_20261002_230846_TikTok.jpg", label: "OCT '26", tStart: 87.0, yFrac: 0.29, rot: -0.05 },
    { file: "Screenshot_20261110_002308_TikTok.jpg", label: "NOV '26", tStart: 95.5, yFrac: 0.28, rot:  0.06 },
    { file: "Screenshot_20261212_145636_TikTok.jpg", label: "DEC '26", tStart: 103.5,yFrac: 0.30, rot: -0.06 }
  ];

  // Scenic sky ambiance layers
  const STARS = Array.from({ length: 165 }, (_, i) => ({
    x: ((i + 1) * 0.7548776662466927) % 1,
    y: ((i + 1) * 0.5698402909980532) % 1,
    r: 0.8 + (i % 5) * 0.55,
    twinkle: (i * 1.7) % (Math.PI * 2),
    color: i % 9 === 0 ? "#67e8f9" : (i % 7 === 0 ? "#fde68a" : (i % 11 === 0 ? "#f9a8d4" : "#ffffff")),
    cross: i % 13 === 0
  }));

  const LANTERNS = Array.from({ length: 14 }, (_, i) => ({
    x: ((i + 1) * 0.7548776662) % 1,
    yBase: ((i + 1) * 0.5698402909) % 1,
    speedY: 0.018 + (i % 4) * 0.006,
    sway: i * 1.4,
    scale: 0.72 + (i % 4) * 0.16,
    color: i % 3 === 0 ? "#fde047" : (i % 3 === 1 ? "#fb923c" : "#f472b6")
  }));

  const FIREFLIES = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 0.413) % 1),
    y: 0.46 + ((i * 0.271) % 0.32),
    phase: i * 1.15,
    r: 1.8 + (i % 3) * 0.9,
    color: i % 2 === 0 ? "#67e8f9" : "#fef08a"
  }));

  const DAY_BALLOONS = Array.from({ length: 12 }, (_, i) => ({
    x: 0.06 + ((i * 0.317) % 0.88),
    phase: i * 2.1,
    speedY: 0.042 + (i % 4) * 0.011,
    color: BALLOON_COLORS[i % BALLOON_COLORS.length].fill,
    hi: BALLOON_COLORS[i % BALLOON_COLORS.length].hi,
    r: 11 + (i % 3) * 3
  }));

  const SKY_BIRDS = Array.from({ length: 7 }, (_, i) => ({
    x: (i * 0.17) % 1,
    y: 0.14 + (i % 4) * 0.075,
    speed: 0.055 + (i % 3) * 0.015,
    phase: i * 1.6,
    scale: 0.75 + (i % 3) * 0.2
  }));

  const CLOUDS = Array.from({ length: 12 }, (_, i) => ({
    x: (i / 12) + (i % 3) * 0.04,
    y: 0.12 + (i % 4) * 0.14,
    scale: 0.75 + (i % 4) * 0.28,
    speed: 0.008 + (i % 3) * 0.004
  }));

  const SUNFLOWERS = Array.from({ length: 10 }, (_, i) => ({
    x: (i * 0.135) % 1.25,
    scale: 0.78 + (i % 3) * 0.16,
    phase: i * 0.9
  }));

  const FLOWERS = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 0.097) % 1.4,
    yOff: 12 + (i * 19) % 72,
    color: i % 3 === 0 ? "#ffffff" : (i % 3 === 1 ? "#fef08a" : "#f9a8d4"),
    r: 3 + (i % 3) * 1.2
  }));

  const FLAMINGO_BIRDS = Array.from({ length: 16 }, (_, i) => ({
    spawnT: 67.2 + i * 1.08,
    yFrac: 0.18 + ((i * 0.29) % 0.40),
    speed: 0.24 + (i % 4) * 0.045,
    bobPhase: i * 1.3,
    scale: 0.82 + (i % 3) * 0.18,
    hasLegKick: i % 2 === 0
  }));

  const SWARM_CRITTERS = Array.from({ length: 135 }, (_, i) => ({
    kind: i % 2 === 0 ? "flamingo" : "jelly",
    offX: (((i + 1) * 0.7548776662) % 1) * 0.30 - 0.15,
    yFrac: (((i + 1) * 0.5698402909) % 1) * 0.96 + 0.02,
    scale: 0.78 + (i % 5) * 0.16,
    phase: i * 0.9
  }));

  // Rolling Team Flamingo Credits Cards (positioned cleanly right-of-HUD in upper sky!)
  const CREDIT_CARDS = [
    {
      start: 20.4, end: 28.6, align: "center", isTitle: true,
      heading: "Team Flamingo · 2026 Recap Credits",
      lines: ["2026 영제이 틱톡 리캡 스태프 크레딧 🦩"]
    },
    {
      start: 31.0, end: 35.4, align: "right",
      heading: "STARRING",
      lines: ["Joo YoungJay (영제이)", "Team Flamingo's #1 Host", "Our Unforgettable 2026 LIVEs"]
    },
    {
      start: 35.8, end: 40.3, align: "right",
      heading: "PART I · PHOTO MONTAGE",
      lines: ["442+ Beat-Synced 2026 Memories", "The One That Got Away", "12 Pixel Riders Edition"]
    },
    {
      start: 40.7, end: 45.2, align: "right",
      heading: "PART II & III · MILESTONES & GIFTS",
      lines: ["200th Day · 1st Anniversary · 500th Day", "Interstellar · Valkyrie · LIVE Fest '26", "Team Lv. 36 & Lv. 50 Milestones"]
    },
    {
      start: 45.7, end: 50.8, align: "right",
      heading: "PART IV · THE BIG MATCHES",
      lines: ["341K Teletubbies Knockout", "Swan Showdown vs. Ace (219K)", "377K Clash vs. P.O (34-Win Streak)"]
    },
    {
      start: 51.3, end: 56.6, align: "right",
      heading: "PART V & VI · CHAOS & VILLAIN ARC",
      lines: ["Iconic Chair Dance (Brave Girls · Rollin')", "50× Sleep Cam & Ghost Prank", "Wonton the Streak-Sniping Villain 😈"]
    },
    {
      start: 57.1, end: 62.2, align: "right",
      heading: "PART VII · FLAM FAM GAME NIGHTS",
      lines: ["Match on This! · Bluebird = RICH!!", "Debate Court: Expired Food Specimens", "Just Dance Zumba · Level Up & Boys"]
    },
    {
      start: 62.7, end: 67.2, align: "right",
      heading: "PART VIII & IX · GRAND FINALE",
      lines: ["Flying Voice Letters Across the Miles", "Who Wants To Be A Millionaire", "Team Flamingo Christmas Special"]
    },
    {
      start: 67.7, end: 73.5, align: "right", cols: [
        ["Wonton (Won Moon)", "Josie Amaretto", "Kendall", "Bran (MeowKurse)", "Bluebird (철규)"],
        ["Forest", "TP", "Lexia", "Emmanuel", "Norihobbit"],
        ["Haley", "Hoya", "Jose", "Carlos", "Moon Sun", "Cas (카스)"]
      ],
      heading: "FLAMINGO FAMILY CAST"
    },
    {
      start: 74.0, end: 79.0, align: "right", twoCol: true,
      heading: "LIVE FRIENDS & SPECIAL GUESTS",
      left:  ["Roen", "Yumi", "MinJun", "Ullim"],
      right: ["Essoo", "Chess", "Redbird", "Seungwoo-jjing"]
    },
    {
      start: 79.5, end: 84.4, align: "right",
      heading: "PIXEL RIDERS SQUAD (ALL 16)",
      lines: ["YoungJay · Bluebird · Josie · Carlos · Norihobbit", "Emmanuel · Wonton · Kendall · Bran · Haley", "Forest · TP · Lexia · Moon Sun · Hoya · Cas 🦩✨"]
    },
    {
      start: 86.2, end: 90.8, align: "right",
      heading: "VOICE LETTERS & QUIZ CREATORS",
      lines: ["Emmanuel · Norihobbit · Haley · Carlos · Hoya · Cas", "Bran · Josie · Kendall · Bluebird · TP · Forest · Moon Sun · Lexia · Wonton 💌"]
    },
    {
      start: 91.2, end: 95.8, align: "right", twoCol: true,
      heading: "SPECIAL THANKS",
      left:  ["Every Late-Night Tapper", "Every Chat Comedian", "Every Battle Carrier"],
      right: ["Every Lurker & Supporter", "All of Team Flamingo", "And Most of All... You 🦩"]
    },
    {
      start: 96.2, end: 103.35, align: "right",
      heading: "DIRECTED & PRODUCED FOR",
      lines: ["Directed by Wonton (Won Moon) & Antigravity", "Executive Producer: Joo YoungJay (영제이)", "Team Flamingo · 2026 Edition 🦩"]
    }
  ];

  // Crisp subtle 8-bit Web Audio arcade SFX for interactive beat-taps (muted cleanly when site is muted)
  const gameSfx = {
    ctx: null,
    getCtx() {
      if (muted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    playCoin(pitchBoost = 0) {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(987.77 + pitchBoost * 40, t);
      o.frequency.setValueAtTime(1318.51 + pitchBoost * 50, t + 0.055);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.24);
    },
    playPerfect() {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      [783.99, 1046.5, 1567.98].forEach((f, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, t + i * 0.035);
        g.gain.setValueAtTime(0.0001, t + i * 0.035);
        g.gain.linearRampToValueAtTime(0.08, t + i * 0.035 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.035 + 0.28);
        o.connect(g); g.connect(c.destination);
        o.start(t + i * 0.035); o.stop(t + i * 0.035 + 0.30);
      });
    },
    playMiss() {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(240, t);
      o.frequency.exponentialRampToValueAtTime(115, t + 0.16);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.20);
    },
    playCookieChime() {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "sine";
        const st = t + idx * 0.11;
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.065, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.55);
        o.connect(g); g.connect(c.destination);
        o.start(st); o.stop(st + 0.58);
      });
    },
    playCookieFanfare() {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "triangle";
        const st = t + idx * 0.08;
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.06, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.42);
        o.connect(g); g.connect(c.destination);
        o.start(st); o.stop(st + 0.45);
      });
    },
    playRecordScratch() {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(760, t);
      o.frequency.exponentialRampToValueAtTime(140, t + 0.14);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.24);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.36);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.40);
    },
    playCookiePop(pitch = 0) {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      const base = 520 + Math.min(540, pitch * 28);
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 1.48, t + 0.08);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.12);
    },
    playCookieSlam(low = false) {
      const c = this.getCtx();
      if (!c) return;
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(low ? 150 : 240, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.22);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.26);
    }
  };

  // Real full-year chronological cumulative tap milestones (134 LIVE Leaderboards, May 31 – Dec 28, 2026)
  const COOKIE_RACE_RACERS = [
    { id: "wonton",   name: "Wonton (Won Moon)", colA: "#fde047", colB: "#f59e0b", glow: "rgba(250, 204, 21, 0.85)", spriteIdx: 6 },
    { id: "tp",       name: "TP AUJ",            colA: "#f472b6", colB: "#ec4899", glow: "rgba(244, 114, 182, 0.85)", spriteIdx: 11 },
    { id: "bluebird", name: "Bluebird (블루버드)", colA: "#38bdf8", colB: "#2563eb", glow: "rgba(56, 189, 248, 0.85)", spriteIdx: 1 },
    { id: "realme",   name: "The real me",       colA: "#fb923c", colB: "#ef4444", glow: "rgba(251, 146, 60, 0.85)", spriteIdx: -1, emoji: "🔥" },
    { id: "aj",       name: "ajguz15 삼촌 (AJ)", colA: "#4ade80", colB: "#10b981", glow: "rgba(74, 222, 128, 0.85)", spriteIdx: -1, emoji: "⭐" },
    { id: "josie",    name: "josie_amaretto",    colA: "#c084fc", colB: "#8b5cf6", glow: "rgba(192, 132, 252, 0.85)", spriteIdx: 2 }
  ];
  const COOKIE_RACE_KEYS = [
    { u: 0.00, label: "JUN 3 · EARLY SPARK",           total: 330961,  vals: [88084,   30076,   63025,  0,      13435,  35967] },
    { u: 0.16, label: "JUN 21 · 👑 101K ANNIV NIGHT!", total: 1618540, vals: [446567,  257415,  324110, 0,      81832,  148362], burst: true },
    { u: 0.34, label: "JUL 31 · TP OVERTAKES #2!",     total: 4255589, vals: [1452025, 946846,  750755, 0,      227043, 225664] },
    { u: 0.50, label: "AUG 26 · THE REAL ME JOINS!",   total: 5331415, vals: [1951284, 1204153, 782314, 18716,  301411, 257532] },
    { u: 0.65, label: "SEP 30 · 2.3M+ MILESTONE!",     total: 6244391, vals: [2318333, 1405527, 782314, 162011, 371292, 290544] },
    { u: 0.78, label: "OCT 30 · FALL FINALE",          total: 7243107, vals: [2727112, 1604570, 793531, 380311, 414584, 330705] },
    { u: 0.90, label: "NOV 29 · ⚡ 161K NIGHT!",       total: 8888293, vals: [3600007, 2058476, 793531, 564189, 414584, 399439] },
    { u: 1.00, label: "DEC 28 · 4M+ FINAL TALLY 🏆",   total: 9579302, vals: [4016360, 2216208, 793531, 564189, 419779, 432268] }
  ];
  const COOKIE_GRAND_BASE = 9579302;

  // Secret Post-Credits Cookie Dataset: Full-Year Audit across all 820 photos (134 LIVE Tap Leaderboards, May 31 – Dec 28, 2026)
  const COOKIE_TAP_STATS = [
    { name: "Wonton (Won Moon)", taps: "4,016,360+", raw: 4016360, streams: 115, wins: 102, peak: "101,452 (Jun 21)", share: 41.93, sprite: "fam-rider-moon.png?v=2" },
    { name: "TP AUJ", taps: "2,216,208", raw: 2216208, streams: 127, wins: 10, peak: "62,757 (Nov 29)", share: 23.14, sprite: "fam-rider-sparkle.png" },
    { name: "Bluebird (블루버드)", taps: "793,531", raw: 793531, streams: 47, wins: 9, peak: "43,477 (Jul 20)", share: 8.28, sprite: "fam-rider-bluebird.png" },
    { name: "The real me", taps: "564,189", raw: 564189, streams: 41, wins: 1, peak: "42,301 (Nov 1)", share: 5.89 },
    { name: "josie_amaretto", taps: "432,268+", raw: 432268, streams: 72, wins: 2, peak: "28,130 (Jun 20)", share: 4.51, sprite: "fam-rider-princess.png?v=2" },
    { name: "ajguz15 삼촌 (AJ)", taps: "419,779", raw: 419779, streams: 71, wins: 0, peak: "14,691 (Sep 11)", share: 4.38 },
    { name: "호야 (Hoya)", taps: "185,149", raw: 185149, streams: 25, wins: 0, peak: "23,906 (Jul 3)", share: 1.93, sprite: "fam-rider-hoya.png?v=2" },
    { name: "Foresttheartist", taps: "149,542", raw: 149542, streams: 19, wins: 1, peak: "23,833 (Jun 2)", share: 1.56, sprite: "fam-rider-butterfly.png" },
    { name: "Kendall", taps: "135,080", raw: 135080, streams: 15, wins: 3, peak: "57,126 (Jun 20)", share: 1.41, sprite: "fam-rider-dog.png" },
    { name: "YWM", taps: "99,298", raw: 99298, streams: 3, wins: 1, peak: "71,457 (Aug 1)", share: 1.04 },
    { name: "storm", taps: "82,076", raw: 82076, streams: 5, wins: 0, peak: "47,030 (Jul 31)", share: 0.86 },
    { name: "forma", taps: "54,532", raw: 54532, streams: 6, wins: 0, peak: "19,026 (Jun 30)", share: 0.57 },
    { name: "MDlilyCA", taps: "49,916", raw: 49916, streams: 5, wins: 0, peak: "23,052 (Jun 2)", share: 0.52 },
    { name: "Carlos", taps: "43,288", raw: 43288, streams: 8, wins: 0, peak: "11,461 (Jun 11)", share: 0.45, sprite: "fam-rider-dragon.png" },
    { name: "Nadin", taps: "40,387", raw: 40387, streams: 2, wins: 0, peak: "22,588 (Jun 5)", share: 0.42 },
    { name: "Pedro Gm", taps: "27,552", raw: 27552, streams: 1, wins: 1, peak: "27,552 (Jun 27)", share: 0.29 },
    { name: "TR 💜💜💜", taps: "~24,684", raw: 24684, streams: 8, wins: 0, peak: "8,607 (Dec 28)", share: 0.26 },
    { name: "kat", taps: "24,676", raw: 24676, streams: 2, wins: 0, peak: "18,104 (Jun 8)", share: 0.26 },
    { name: "Norihobbit", taps: "23,183", raw: 23183, streams: 5, wins: 0, peak: "11,246 (Jul 13)", share: 0.24, sprite: "fam-rider-hobbit.png" },
    { name: "Moon 🌙", taps: "~21,xxx", raw: 21500, streams: 1, wins: 0, peak: "21,xxx (Jun 21)", share: 0.22 },
    { name: "ales", taps: "20,757", raw: 20757, streams: 3, wins: 0, peak: "12,103 (Jul 3)", share: 0.22 },
    { name: "Bran (Meowkus)", taps: "17,221+", raw: 17221, streams: 5, wins: 0, peak: "6,459 (Jun 18)", share: 0.18, sprite: "fam-rider-cat.png" },
    { name: "snack", taps: "16,039", raw: 16039, streams: 2, wins: 0, peak: "9,098 (Jul 21)", share: 0.17 },
    { name: "Queenie", taps: "14,208", raw: 14208, streams: 1, wins: 0, peak: "14,208 (Jun 5)", share: 0.15 },
    { name: "Haley Anastasia", taps: "10,598", raw: 10598, streams: 5, wins: 0, peak: "5,218 (Jun 11)", share: 0.11, sprite: "fam-rider-tiger.png" },
    { name: "Anel02", taps: "10,105", raw: 10105, streams: 1, wins: 0, peak: "10,105 (Jun 4)", share: 0.11 },
    { name: "Emmanuel", taps: "8,896", raw: 8896, streams: 6, wins: 1, peak: "2,738 (Jun 30)", share: 0.09, sprite: "fam-rider-shepherd.png" },
    { name: "Berthe a", taps: "8,160", raw: 8160, streams: 1, wins: 0, peak: "8,160 (Jun 4)", share: 0.09 },
    { name: "TWISTED", taps: "8,118", raw: 8118, streams: 1, wins: 1, peak: "8,118 (Oct 19)", share: 0.08 },
    { name: "Vợ đy", taps: "7,704", raw: 7704, streams: 2, wins: 0, peak: "5,550 (Aug 4)", share: 0.08 },
    { name: "슬픈울림", taps: "7,454", raw: 7454, streams: 2, wins: 0, peak: "6,042 (Aug 26)", share: 0.08 },
    { name: "현이", taps: "6,820", raw: 6820, streams: 1, wins: 0, peak: "6,820 (Nov 4)", share: 0.07 },
    { name: "Andrés Bernal", taps: "6,511", raw: 6511, streams: 2, wins: 0, peak: "4,146 (Dec 24)", share: 0.07 },
    { name: "MAIMA", taps: "5,675", raw: 5675, streams: 1, wins: 0, peak: "5,675 (Aug 1)", share: 0.06 },
    { name: "parr00", taps: "5,257", raw: 5257, streams: 1, wins: 0, peak: "5,257 (Dec 24)", share: 0.05 },
    { name: "Cas", taps: "4,534", raw: 4534, streams: 3, wins: 0, peak: "2,434 (Dec 9)", share: 0.05, sprite: "fam-rider-cas.png" },
    { name: "유비 유리", taps: "~4,065", raw: 4065, streams: 3, wins: 0, peak: "1,60x (Nov 16)", share: 0.04 },
    { name: "JW.", taps: "4,027", raw: 4027, streams: 1, wins: 0, peak: "4,027 (Aug 13)", share: 0.04 },
    { name: "stórii", taps: "~3,585", raw: 3585, streams: 1, wins: 0, peak: "3,58x (Nov 7)", share: 0.04 },
    { name: "DavidSortones", taps: "3,274", raw: 3274, streams: 1, wins: 0, peak: "3,274 (Dec 19)", share: 0.03 },
    { name: "juju아줌마", taps: "2,988", raw: 2988, streams: 1, wins: 0, peak: "2,988 (Aug 7)", share: 0.03 },
    { name: "Luna", taps: "2,835", raw: 2835, streams: 2, wins: 0, peak: "1,506 (Nov 11)", share: 0.03 },
    { name: "Riri", taps: "2,663", raw: 2663, streams: 1, wins: 0, peak: "2,663 (Dec 28)", share: 0.03 },
    { name: "Jashua Castillo", taps: "2,484", raw: 2484, streams: 1, wins: 0, peak: "2,484 (Nov 11)", share: 0.03 },
    { name: "LadyRow", taps: "2,311", raw: 2311, streams: 1, wins: 0, peak: "2,311 (Nov 23)", share: 0.02 },
    { name: "zantyxu", taps: "2,222", raw: 2222, streams: 1, wins: 1, peak: "2,222 (Aug 6)", share: 0.02 },
    { name: "Pink Cowboy (José)", taps: "1,932", raw: 1932, streams: 2, wins: 0, peak: "1,065 (Oct 21)", share: 0.02 },
    { name: "Gold… (Golden Boy)", taps: "~1,425", raw: 1425, streams: 1, wins: 0, peak: "1,42x (Dec 23)", share: 0.01 },
    { name: "shadin", taps: "1,282", raw: 1282, streams: 1, wins: 0, peak: "1,282 (Jun 4)", share: 0.01 },
    { name: "JJ", taps: "1,214", raw: 1214, streams: 1, wins: 0, peak: "1,214 (Oct 30)", share: 0.01 },
    { name: "Blackprincess", taps: "~1,025", raw: 1025, streams: 1, wins: 0, peak: "1,02x (Dec 9)", share: 0.01 },
    { name: "MIKE (차민철)", taps: "~825", raw: 825, streams: 1, wins: 0, peak: "82x (Dec 11)", share: 0.01 },
    { name: "✨oa_✨", taps: "~765", raw: 765, streams: 1, wins: 0, peak: "76x (Nov 19)", share: 0.01 },
    { name: "Valéria Freitas", taps: "~625", raw: 625, streams: 1, wins: 0, peak: "62x (Dec 19)", share: 0.01 }
  ];
  let cookieStartTimer = null;
  let cookieRevealTimer = null;
  let cookieCountRaf = null;
  let cookieAnimRaf = null;
  let cookieActive = false;
  let cookieClock = 0;
  let cookieBoardShown = false;
  let cookieUserTaps = 0;
  let cookieStageEvents = new Set();
  let cookieParticles = [];
  let cookiePopups = [];
  let cookieShake = 0;
  let cookieShockwave = 0;
  let cookieRacerY = [0, 1, 2, 3, 4, 5];
  let cookieCanvas = null;
  let cookieCtx = null;
  let cookieStars = null;
  const COOKIE_AUDIO_SRC = "cookie-superstar.mp3";
  const COOKIE_GROOVE_T0 = 13.00;        // Exact Bar 1 downbeat of Mario Party 9 Result Screen groove
  const COOKIE_GROOVE_BEAT = 0.4829;     // Exact verified 124.25 BPM (32 beats = 15.45s loop period!)
  const COOKIE_BOARD_T = 22.66;          // Exact Bar 6 downbeat -> Interactive Mario Party Result Screen!
  const COOKIE_FADE_START_T = 42.66;     // Final leaderboard runs for 20.0s (22.66 -> 42.66), then fades out to black!
  const COOKIE_FADE_DUR = 2.40;          // Smooth 2.4s cinematic fade-out (picture + music) to black
  const COOKIE_DURATION = COOKIE_FADE_START_T + COOKIE_FADE_DUR; // 45.06s total
  let cookieAudio = null;
  let cookiePaused = false;
  let cookieEnded = false;
  let cookieLoopOffset = 0;
  let cookieLastBarNotify = 0;
  let cookieBgFanfare = null;
  let cookieBgParty = null;
  let cookieBgW = 0;
  let cookieBgH = 0;
  let cookieSpriteAtlas = null;

  // Pre-cache credits-nightwalk.mp3 into RAM Blob URL for instant zero-lag rewinding/seeking!
  let cachedAudioBlobUrl = null;
  let audioBlobPromise = null;
  function warmAudioBlobCache() {
    if (cachedAudioBlobUrl || audioBlobPromise || typeof fetch !== "function") return;
    audioBlobPromise = fetch(AUDIO_SRC)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob && blob.size > 100000) {
          cachedAudioBlobUrl = URL.createObjectURL(blob);
        }
      })
      .catch(() => {});
  }
  warmAudioBlobCache();

  // Compact arcade formatter so exponential +50% combo scores stay crisp & never overflow HUD!
  const NUM_SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td", "Qad", "Qid"];
  function formatCompact(n, padDigits = 0) {
    if (!Number.isFinite(n) || n <= 0) return padDigits ? "0".repeat(padDigits) : "0";
    if (n < 1e7) {
      const rounded = Math.round(n);
      if (padDigits > 0) return String(rounded).padStart(padDigits, "0");
      return rounded.toLocaleString("en-US");
    }
    const tier = Math.floor(Math.log10(n) / 3);
    if (tier < NUM_SUFFIXES.length) {
      const scaled = n / Math.pow(10, tier * 3);
      const dec = scaled >= 100 ? 1 : 2;
      return `${scaled.toFixed(dec)}${NUM_SUFFIXES[tier]}`;
    }
    return n.toExponential(2);
  }
  function formatMult(m) {
    if (!Number.isFinite(m) || m <= 1.001) return "×1.0";
    if (m < 10) return `×${m.toFixed(2)}`;
    if (m < 1000) return `×${m.toFixed(1)}`;
    return `×${formatCompact(m, 0)}`;
  }
  // Exact Rhythm Combo Multiplier: base 500 for PERFECT, +10% score boost every 10 combo!
  function getRhythmTier(combo) {
    return Math.floor(Math.max(0, combo) / 10);
  }
  function getRhythmMult(combo) {
    return Math.pow(1.10, getRhythmTier(combo));
  }

  let mountEl = null;
  let canvas = null;
  let ctx = null;
  let audio = null;
  let rafId = null;
  let active = false;
  let muted = false;
  let callbacks = {};
  let sprites = [];
  let memoryImgs = [];
  let lyricDockEl = null;
  let lyricEnEl = null;
  let lyricKoEl = null;
  let lastLyricIdx = -2;
  let cafeConfettiFired = false;
  let keydownHandler = null;
  let keyupHandler = null;
  let pointerupHandler = null;
  let blurHandler = null;

  let hearts = [];
  let fireworks = [];
  let sparks = [];
  let charFx = [];
  let wordRipples = [];
  let scorePopups = [];
  let joinToast = null;
  let riderTrails = [];
  let chimneyPuffs = [];
  let lastChimneySpawn = 0;
  let lastRiderNodeIdx = [];
  let joinedTriggered = new Set();
  let cafeEnteredSet = new Set();
  let paradeLaunchedSet = new Set();
  let paradeArrivedMsgSet = new Set();
  let paradeCafeLaunchSet = new Set();
  let paradeFireworkSet = new Set();
  let cafeBounceAge = 99;
  let poppedSet = new Set();
  let epilogueActionsShown = false;

  // Festive fluttering confetti & sunlit sky sparkles for the Grand Finale Parade
  const PARADE_CONFETTI = Array.from({ length: 44 }, (_, i) => ({
    x: ((i * 0.6180339887) % 1),
    y: ((i * 0.3819660113) % 1),
    vx: -0.022 - (i % 5) * 0.008,
    vy: 0.045 + (i % 4) * 0.016,
    w: 7 + (i % 4) * 2.5,
    h: 4 + (i % 3) * 1.8,
    rot: i * 0.9,
    rotSpd: 3.4 + (i % 5) * 1.1,
    phase: i * 1.37,
    color: ["#f472b6", "#fde047", "#38bdf8", "#4ade80", "#c084fc", "#fb923c", "#ffffff"][i % 7]
  }));

  const PARADE_SKY_SPARKLES = Array.from({ length: 22 }, (_, i) => ({
    x: 0.38 + ((i * 0.417) % 0.56),
    y: 0.08 + ((i * 0.293) % 0.72),
    r: 5 + (i % 4) * 2.6,
    phase: i * 1.25,
    speed: 2.6 + (i % 4) * 0.7,
    color: ["#fef08a", "#ffffff", "#f9a8d4", "#67e8f9"][i % 4]
  }));

  // Arcade Game & Play-Along Rhythm Deck State!
  let gameScore = 0;
  let gameCombo = 0;
  let comboPopAge = 99;
  let coinsCollected = 0;
  let userHasTapped = false;
  let rhythmHits = 0;
  let rhythmPerfects = 0;
  let rhythmCombo = 0;
  let rhythmMaxCombo = 0;
  let rhythmMisses = 0;
  let rhythmAutoPlay = false;
  let rhythmComboPopAge = 99;
  let rhythmMissFlash = 0;
  let rhythmTapPulse = 0;
  let rhythmDeckFeedback = null; // { text, color, age, maxAge }
  let rhythmDeckShockwaves = [];
  let rhythmBursts = []; // High-visibility screen firework + shockwave + sparkle bursts on every rhythm hit!
  let activeHoldNote = null;
  let isPointerDown = false;
  let heldKeys = new Set();
  let deckHover = false;

  function isRhythmInputHeld() {
    return isPointerDown || heldKeys.size > 0;
  }

  // Dynamic Zero-Overlap Lyric World Layout Cache, Sky Gradient Cache & Zero-Lag Seek Guard
  let layoutCachedW = 0;
  let layoutBasePxPerSec = 310;
  let cafeDoorWorldX = 32000;
  let prevCamWorldX = 0;
  let camWorldXSmooth = 0;
  let pendingSeekTarget = null;
  let pendingSeekAt = 0;

  let cachedCanvasW = 1280;
  let cachedCanvasH = 720;
  let cachedCanvasDpr = 1;
  let resizeObserver = null;
  let resizeHandler = null;
  let lastTimeUpdateNotify = 0;
  let skyCacheKey = "";
  let cachedNightBg = null;
  let cachedDayBg = null;
  let cachedSunRayGrad = null;
  let cachedAurora0 = null;
  let cachedAurora1 = null;
  let paradeLayoutKey = "";
  let cachedParadeLayouts = null;

  let smoothT = 0;
  let camElevSmooth = 0;
  let camInitialized = false;
  let ambientAcc = 0;

  function resetFxState() {
    LYRIC_NODES.forEach((n) => {
      n.sung = false;
      n.coinCollected = false;
      n.hitAge = 99;
      n.hitColor = "#67e8f9";
      n.lastHitter = -1;
    });
    RHYTHM_NOTES.forEach((rn) => {
      rn.state = "pending";
      rn.hitAge = 99;
      rn.holdStartT = 0;
      rn.lastTickT = 0;
    });
    hearts = [];
    fireworks = [];
    sparks = [];
    charFx = [];
    wordRipples = [];
    scorePopups = [];
    rhythmBursts = [];
    activeHoldNote = null;
    isPointerDown = false;
    heldKeys.clear();
    joinToast = null;
    riderTrails = SQUAD_DEFS.map(() => []);
    chimneyPuffs = [];
    lastChimneySpawn = 0;
    lastRiderNodeIdx = SQUAD_DEFS.map(() => -1);
    joinedTriggered.clear();
    cafeEnteredSet.clear();
    paradeLaunchedSet.clear();
    paradeArrivedMsgSet.clear();
    paradeCafeLaunchSet.clear();
    paradeFireworkSet.clear();
    cafeBounceAge = 99;
    cafeConfettiFired = false;
    lastLyricIdx = -2;
    poppedSet.clear();
    gameScore = 0;
    gameCombo = 0;
    comboPopAge = 99;
    coinsCollected = 0;
    userHasTapped = false;
    rhythmHits = 0;
    rhythmPerfects = 0;
    rhythmCombo = 0;
    rhythmMaxCombo = 0;
    rhythmMisses = 0;
    rhythmAutoPlay = false;
    rhythmComboPopAge = 99;
    rhythmMissFlash = 0;
    rhythmTapPulse = 0;
    rhythmDeckFeedback = null;
    rhythmDeckShockwaves = [];
    camInitialized = false;
    prevCamWorldX = 0;
    camWorldXSmooth = 0;
    ambientAcc = 0;
  }

  // 100% CONSTANT-SPEED + EXACT LEFT-EDGE VOCAL-ONSET LYRIC LAYOUT:
  // Every word's LEFT EDGE (first letter) hits the spotlight beam above YoungJay at the EXACT millisecond of node.t!
  // Characters & track move at 100% constant speed; tight consecutive words auto-fit font size so ZERO overlap occurs!
  function layoutLyricWorld(c, W) {
    if (layoutCachedW === W && LYRIC_NODES.length && LYRIC_NODES[LYRIC_NODES.length - 1].worldX > 0) return;
    layoutCachedW = W;
    const baseSize = Math.round(Math.min(31, Math.max(21, W * 0.0215)));
    layoutBasePxPerSec = Math.round(Math.max(350, Math.min(435, W * 0.30)));
    const minWordGap = 14;

    const measureNode = (node) => {
      const isHype = node.kind === "hype";
      c.font = `${isHype ? "900 italic" : "800"} ${node.fSize}px 'Plus Jakarta Sans', sans-serif`;
      node.tw = c.measureText(node.text).width;
      node.halfW = node.tw * 0.5 + (isHype ? 10 : 3);
      node.startWorldX = (node.t - START_LAND_T) * layoutBasePxPerSec;
      // Align LEFT EDGE (start of word) to exact vocal onset node.t!
      node.worldX = node.startWorldX + node.tw * 0.5;
    };

    c.save();
    for (let i = 0; i < LYRIC_NODES.length; i++) {
      const node = LYRIC_NODES[i];
      const isHype = node.kind === "hype";
      const isChorus = node.kind === "chorus";
      const isNote = node.kind === "note";
      const isOutro = node.kind === "outro";

      let fSize = baseSize;
      if (isHype) fSize = Math.round(baseSize * 1.12);
      else if (isChorus) fSize = Math.round(baseSize * 1.06);
      else if (isNote) fSize = Math.round(baseSize * 1.18);
      else if (isOutro) fSize = Math.round(baseSize * 1.04);
      if (node.text.length >= 9) fSize = Math.round(fSize * 0.88);

      node.fSize = fSize;
      measureNode(node);
    }

    // Strict non-overlap font-fit pass at 100% locked left-edge vocal-onset positions!
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < LYRIC_NODES.length; i++) {
        const prev = LYRIC_NODES[i - 1];
        const cur = LYRIC_NODES[i];
        const availW = (cur.startWorldX - prev.startWorldX) - minWordGap;
        const prevW = prev.tw + (prev.kind === "hype" ? 14 : 4);
        if (prevW > availW && availW > 20) {
          const ratio = Math.max(0.58, availW / Math.max(1, prevW));
          prev.fSize = Math.max(15, Math.floor(prev.fSize * ratio));
          measureNode(prev);
        }
      }
    }
    c.restore();

    cafeDoorWorldX = (CAFE_DOOR_T - START_LAND_T) * layoutBasePxPerSec;
  }

  function worldXAtTime(rt) {
    return (rt - START_LAND_T) * layoutBasePxPerSec;
  }

  function getHudMetrics(W) {
    const sc = Math.max(1.0, Math.min(1.20, W / 1380));
    const px = 22, py = 18;
    const panelW = Math.round(454 * sc);
    const panelH = Math.round(130 * sc);
    return { sc, px, py, panelW, panelH, right: px + panelW };
  }

  function getRhythmDeckRect(W, H) {
    const w = Math.round(Math.min(545, Math.max(430, W * 0.335)));
    const h = 100;
    const guideH = 26;
    const x = 22;
    const y = H - 64 - h;
    return {
      x, y, w, h,
      guideH,
      guideY: y - guideH + 2,
      right: x + w,
      hitX: x + 66,
      laneY: y + 65,
      highwayRight: x + w - 18
    };
  }

  function easeInOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(x) {
    const t = Math.max(0, Math.min(1, x));
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function findNodeIdx(rt) {
    if (rt < LYRIC_NODES[0].t) return -1;
    let lo = 0, hi = LYRIC_NODES.length - 1, ans = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (LYRIC_NODES[mid].t <= rt) { ans = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    return ans;
  }

  function smoothElevAtTime(rt) {
    if (rt <= LYRIC_NODES[0].t) return LYRIC_NODES[0].elev;
    const last = LYRIC_NODES[LYRIC_NODES.length - 1];
    if (rt >= last.t) return last.elev;
    const idx = findNodeIdx(rt);
    const cur = LYRIC_NODES[idx];
    const nxt = LYRIC_NODES[Math.min(LYRIC_NODES.length - 1, idx + 1)];
    const span = Math.max(0.05, nxt.t - cur.t);
    return cur.elev + (nxt.elev - cur.elev) * easeInOutCubic((rt - cur.t) / span);
  }

  // Straight-line Credits layout: all 14 ENLARGED riders spaced generously across full width at 100% FIXED constant speed!
  function getStraightRunMetrics(W, H) {
    const deck = getRhythmDeckRect(W, H);
    const spriteBaseH = Math.round(Math.min(108, Math.max(74, H * 0.114)));
    const runLineY = Math.round(Math.min(H * 0.715, deck.guideY - 18));
    const lyricsY = Math.round(runLineY - spriteBaseH - Math.max(84, H * 0.114));
    // Full-width runway from ~3.8% left edge to ~94.8% right edge so all 14 characters have clean breathing room!
    const leftMargin = Math.max(44, Math.round(W * 0.038));
    const leaderX = Math.round(W * 0.948);
    const riderGap = Math.min(134, Math.max(62, (leaderX - leftMargin) / Math.max(1, SQUAD_DEFS.length - 1)));
    return { spriteBaseH, runLineY, lyricsY, leaderX, riderGap };
  }

  function getRunnerSlotX(si, W, H) {
    const { leaderX, riderGap } = getStraightRunMetrics(W, H);
    return leaderX - si * riderGap;
  }

  // Crisp, lively beat-synced running gait on a single straight horizontal line for ALL 12 characters!
  function runnerPoseAtTime(t, si) {
    const stridePhase = ((t - START_LAND_T) / BEAT_SEC) * 2.0 + si * 0.37;
    const sinVal = Math.sin(stridePhase * Math.PI);
    const lift = Math.pow(Math.abs(sinVal), 0.78);
    const bobPx = lift * 7.5;
    const lean = 0.045 + Math.cos(stridePhase * Math.PI * 2) * 0.030;
    const contact = 1 - lift;
    const scaleX = 1 + contact * 0.055;
    const scaleY = 1 - contact * 0.045;
    return { bobPx, lean, scaleX, scaleY, lift };
  }

  function drawStraightRunTrack(c, W, runLineY, camWorldX, t, isDay, alphaMult = 1) {
    if (alphaMult <= 0.01) return;
    const beatFrac = t >= START_LAND_T ? ((((t - START_LAND_T) / BEAT_SEC) % 1) + 1) % 1 : 0;
    const beatPulse = t >= START_LAND_T ? Math.pow(1 - beatFrac, 2.8) : 0;
    const dashStep = 64;
    const dashShift = ((camWorldX % dashStep) + dashStep) % dashStep;

    c.save();
    c.globalAlpha = alphaMult;

    // 1. Soft runway glow strip directly beneath the straight running line
    const bandH = 12;
    if (isDay) {
      const bg = c.createLinearGradient(0, runLineY - 2, 0, runLineY + bandH + 6);
      bg.addColorStop(0, "rgba(255, 255, 255, 0.88)");
      bg.addColorStop(0.55, "rgba(254, 240, 138, 0.62)");
      bg.addColorStop(1, "rgba(74, 222, 128, 0)");
      c.fillStyle = bg;
      c.fillRect(0, runLineY - 2, W, bandH + 8);
    } else {
      const bg = c.createLinearGradient(0, runLineY - 3, 0, runLineY + bandH + 10);
      bg.addColorStop(0, "rgba(56, 189, 248, 0.24)");
      bg.addColorStop(0.45, "rgba(15, 23, 42, 0.56)");
      bg.addColorStop(1, "rgba(15, 23, 42, 0)");
      c.fillStyle = bg;
      c.fillRect(0, runLineY - 3, W, bandH + 13);
    }

    // 2. Main crisp horizontal rainbow/neon running rail
    const railGrad = c.createLinearGradient(0, runLineY, W, runLineY);
    if (isDay) {
      railGrad.addColorStop(0, "#38bdf8");
      railGrad.addColorStop(0.28, "#f472b6");
      railGrad.addColorStop(0.56, "#facc15");
      railGrad.addColorStop(0.82, "#4ade80");
      railGrad.addColorStop(1, "#38bdf8");
    } else {
      railGrad.addColorStop(0, "#38bdf8");
      railGrad.addColorStop(0.35, "#67e8f9");
      railGrad.addColorStop(0.68, "#f472b6");
      railGrad.addColorStop(1, "#fde047");
    }
    c.strokeStyle = railGrad;
    c.lineWidth = 3.2 + beatPulse * 1.0;
    c.beginPath();
    c.moveTo(0, runLineY + 1);
    c.lineTo(W, runLineY + 1);
    c.stroke();

    // Subtle secondary lower rail for crisp arcade track depth
    c.strokeStyle = isDay ? "rgba(255, 255, 255, 0.65)" : "rgba(103, 232, 249, 0.24)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, runLineY + 9);
    c.lineTo(W, runLineY + 9);
    c.stroke();

    // 3. Smoothly scrolling speed dashes along the straight track (conveys constant forward sprint!)
    c.fillStyle = isDay ? "rgba(255, 255, 255, 0.85)" : "rgba(224, 242, 254, 0.52)";
    for (let x = -dashShift; x < W + dashStep; x += dashStep) {
      c.beginPath();
      c.roundRect(x, runLineY + 3.6, 22, 2.8, 1.4);
      c.fill();
    }

    c.restore();
  }

  function loadSprites() {
    if (sprites.length !== SQUAD_DEFS.length) {
      sprites = SQUAD_DEFS.map((def) => {
        const img = new Image();
        img.src = def.src;
        return { ...def, img };
      });
    }
    if (memoryImgs.length !== MEMORY_POLAROIDS.length) {
      memoryImgs = MEMORY_POLAROIDS.map((m) => {
        const entry = { ...m, img: new Image(), thumb: null };
        entry.img.onload = () => {
          const tw = 160, th = 180;
          const oc = document.createElement("canvas");
          oc.width = tw; oc.height = th;
          const octx = oc.getContext("2d");
          const srcAspect = entry.img.naturalWidth / Math.max(1, entry.img.naturalHeight);
          const dstAspect = tw / th;
          let sx = 0, sy = 0, sw = entry.img.naturalWidth, sh = entry.img.naturalHeight;
          if (srcAspect > dstAspect) {
            sw = sh * dstAspect;
            sx = (entry.img.naturalWidth - sw) * 0.5;
          } else {
            sh = sw / dstAspect;
            sy = (entry.img.naturalHeight - sh) * 0.35;
          }
          octx.drawImage(entry.img, sx, sy, sw, sh, 0, 0, tw, th);
          entry.thumb = oc;
        };
        entry.img.src = PHOTO_BASE + m.file;
        return entry;
      });
    }
  }

  function spawnScorePopup(x, y, text, color = "#fde047", big = false) {
    if (scorePopups.length > 48) scorePopups.shift();
    scorePopups.push({
      x, y, text, color, big,
      vy: big ? -76 : -58,
      age: 0,
      maxAge: big ? 1.05 : 0.78
    });
  }

  function spawnHeart(x, y, hueShift = 0, customColor = null) {
    hearts.push({
      x, y,
      vy: -42 - Math.random() * 24,
      vx: -34 - Math.random() * 18,
      age: 0, maxAge: 1.08,
      scale: 0.84 + Math.random() * 0.26,
      ring: true,
      color: customColor || (hueShift ? "#c084fc" : "#f472b6")
    });
  }

  function spawnFirework(x, y, big = false, colors = null) {
    fireworks.push({
      x, y,
      age: 0,
      maxAge: big ? 1.15 : 0.78,
      maxR: big ? 116 : 68,
      petals: big ? 16 : 12,
      cOuter: (colors && colors[0]) || "#67e8f9",
      cMid:   (colors && colors[1]) || "#fde047",
      cCore:  (colors && colors[2]) || "#f472b6"
    });
  }

  function spawnWordRipple(x, y, color = "#67e8f9", maxR = 54) {
    wordRipples.push({ x, y, color, age: 0, maxAge: 0.54, maxR });
  }

  function spawnStepSparks(x, y, count = 6, color = "#67e8f9") {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI + Math.random() * Math.PI;
      const spd = 48 + Math.random() * 115;
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd - 38,
        vy: Math.sin(ang) * spd - 24,
        age: 0,
        maxAge: 0.42 + Math.random() * 0.24,
        r: 2.2 + Math.random() * 2.4,
        color
      });
    }
  }

  function spawnRiderWordFx(sp, rx, ry, isBig, isEntrance = false) {
    const burst = isEntrance ? 2.1 : (isBig ? 1.5 : 1);
    spawnWordRipple(rx, ry, sp.accent, isEntrance ? 78 : (isBig ? 58 : 42));
    spawnStepSparks(rx, ry - 4, isEntrance ? 14 : (isBig ? 8 : 4), sp.accent);

    if (isEntrance) {
      spawnFirework(rx, ry - 72, false, [sp.accent, sp.accent2, "#ffffff"]);
      spawnScorePopup(rx, ry - 92, `★ +1UP ${sp.name.toUpperCase()}!`, sp.accent, true);
    } else if (isBig && sp.fx === "flamingo") {
      spawnFirework(rx + 28, ry - 115, true, [sp.accent, sp.accent2, "#ffffff"]);
    }

    const pushFx = (item) => {
      if (charFx.length > 340) charFx.shift();
      charFx.push({ age: 0, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 3.8, phase: Math.random() * 6.28, ...item });
    };

    if (sp.fx === "flamingo") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "feather" : (i % 3 === 1 ? "miniheart" : "star4");
        pushFx({
          kind: k,
          x: rx + (Math.random() - 0.5) * 30, y: ry - 40 - Math.random() * 34,
          vx: -54 - Math.random() * 42, vy: -34 - Math.random() * 44 * burst,
          maxAge: 1.15 + Math.random() * 0.36, scale: 0.88 + Math.random() * 0.34,
          color: k === "star4" ? (i % 2 === 0 ? "#fde047" : "#67e8f9") : (i % 2 === 0 ? "#f472b6" : "#fb7185"),
          color2: k === "star4" ? "#ffffff" : "#fff1f2"
        });
      }
      if (isBig || Math.random() < 0.35) spawnHeart(rx - 6, ry - 74, Math.random() < 0.35);
    } else if (sp.fx === "bluebird") {
      const n = isEntrance ? 6 : (isBig ? 4 : 2);
      for (let i = 0; i < n; i++) {
        pushFx({ kind: i % 2 === 0 ? "note" : "feather", x: rx + (Math.random() - 0.5) * 26, y: ry - 44 - Math.random() * 28, vx: -48 - Math.random() * 38, vy: -42 - Math.random() * 42 * burst, maxAge: 1.15, scale: 0.9, color: i % 2 === 0 ? "#38bdf8" : "#7dd3fc", color2: "#e0f2fe" });
      }
    } else if (sp.fx === "cat") {
      const n = isEntrance ? 6 : (isBig ? 4 : 2);
      for (let i = 0; i < n; i++) {
        pushFx({ kind: i % 2 === 0 ? "paw" : "star4", x: rx + (Math.random() - 0.5) * 26, y: ry - 40 - Math.random() * 28, vx: -42 - Math.random() * 34, vy: -36 - Math.random() * 38 * burst, maxAge: 1.15, scale: 0.88, color: i % 2 === 0 ? "#c084fc" : "#f472b6", color2: "#fae8ff" });
      }
    } else if (sp.fx === "dog") {
      const n = isEntrance ? 6 : (isBig ? 4 : 2);
      for (let i = 0; i < n; i++) {
        pushFx({ kind: i === 0 ? "star4" : "puff", x: rx + (Math.random() - 0.5) * 24, y: i === 0 ? (ry - 48 - Math.random() * 24) : (ry - 8), vx: -46 - Math.random() * 36, vy: i === 0 ? (-46 - Math.random() * 36 * burst) : (-16 - Math.random() * 18), maxAge: 0.95, scale: 0.88, color: "#fbbf24", color2: "#fef9c3" });
      }
    } else if (sp.fx === "butterfly") {
      const n = isEntrance ? 6 : (isBig ? 4 : 2);
      for (let i = 0; i < n; i++) {
        pushFx({ kind: i === 0 || isEntrance ? "minibutterfly" : "star4", x: rx + (Math.random() - 0.5) * 28, y: ry - 42 - Math.random() * 32, vx: -38 - Math.random() * 44, vy: -34 - Math.random() * 46 * burst, maxAge: 1.35, scale: 0.86, color: i % 2 === 0 ? "#e879f9" : "#a855f7", color2: "#f5d0fe" });
      }
    } else if (sp.fx === "princess") {
      const n = isEntrance ? 7 : (isBig ? 5 : 2);
      for (let i = 0; i < n; i++) {
        const k = i === 0 ? "crown" : (i % 2 === 1 ? "petal" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 28, y: ry - 48 - Math.random() * 30, vx: -42 - Math.random() * 36, vy: -36 - Math.random() * 40 * burst, maxAge: 1.2, scale: 0.88, color: k === "petal" ? "#fb7185" : "#facc15", color2: "#fef08a" });
      }
    } else if (sp.fx === "shepherd") {
      const n = isEntrance ? 7 : (isBig ? 5 : 2);
      for (let i = 0; i < n; i++) {
        const k = i === 0 ? "umbrella" : (i % 2 === 1 ? "paw" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 28, y: ry - 46 - Math.random() * 28, vx: -48 - Math.random() * 38, vy: -36 - Math.random() * 40 * burst, maxAge: 1.18, scale: 0.88, color: k === "paw" ? "#f59e0b" : "#f43f5e", color2: "#ffffff" });
      }
    } else if (sp.fx === "hobbit") {
      const n = isEntrance ? 7 : (isBig ? 5 : 2);
      for (let i = 0; i < n; i++) {
        const k = i === 0 ? "ring" : (i % 2 === 1 ? "leaf" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 28, y: ry - 46 - Math.random() * 28, vx: -46 - Math.random() * 36, vy: -34 - Math.random() * 40 * burst, maxAge: 1.22, scale: 0.9, color: k === "leaf" ? "#22c55e" : "#facc15", color2: k === "leaf" ? "#bbf7d0" : "#fef9c3" });
      }
    } else if (sp.fx === "moon") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 2 === 0 ? "crescent" : "star4";
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -50 - Math.random() * 38, vy: -36 - Math.random() * 42 * burst, maxAge: 1.24, scale: 0.9, color: k === "crescent" ? "#fde047" : "#38bdf8", color2: "#fef9c3" });
      }
    } else if (sp.fx === "sparkle") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "diamond" : (i % 3 === 1 ? "star4" : "paw");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 46 - Math.random() * 30, vx: -48 - Math.random() * 36, vy: -38 - Math.random() * 42 * burst, maxAge: 1.2, scale: 0.9, color: k === "diamond" ? "#facc15" : (k === "star4" ? "#fb7185" : "#fde047"), color2: "#fffbeb" });
      }
    } else if (sp.fx === "tiger") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 2 === 0 ? "paw" : "star4";
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -52 - Math.random() * 40, vy: -36 - Math.random() * 44 * burst, maxAge: 1.2, scale: 0.9, color: k === "paw" ? "#f97316" : (i % 4 === 1 ? "#4ade80" : "#fde047"), color2: "#fff7ed" });
      }
    } else if (sp.fx === "redpanda") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "paw" : (i % 3 === 1 ? "leaf" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -52 - Math.random() * 40, vy: -36 - Math.random() * 44 * burst, maxAge: 1.22, scale: 0.92, color: k === "paw" ? "#f97316" : (k === "leaf" ? "#22c55e" : "#ef4444"), color2: "#fef08a" });
      }
    } else if (sp.fx === "sloth") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "diamond" : (i % 3 === 1 ? "leaf" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -48 - Math.random() * 36, vy: -36 - Math.random() * 42 * burst, maxAge: 1.24, scale: 0.90, color: k === "diamond" ? "#fb7185" : (k === "leaf" ? "#4ade80" : "#7dd3fc"), color2: "#fef9c3" });
      }
    } else if (sp.fx === "dragon") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "star4" : (i % 3 === 1 ? "diamond" : "leaf");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -50 - Math.random() * 38, vy: -38 - Math.random() * 42 * burst, maxAge: 1.22, scale: 0.92, color: k === "star4" ? "#fde047" : (k === "diamond" ? "#4ade80" : "#86efac"), color2: "#fef9c3" });
      }
    } else if (sp.fx === "wolf") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "paw" : (i % 3 === 1 ? "diamond" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -50 - Math.random() * 38, vy: -38 - Math.random() * 42 * burst, maxAge: 1.22, scale: 0.92, color: k === "paw" ? "#e2e8f0" : (k === "diamond" ? "#38bdf8" : "#ffffff"), color2: "#bae6fd" });
      }
    } else if (sp.fx === "violin") {
      const n = isEntrance ? 8 : (isBig ? 6 : 3);
      for (let i = 0; i < n; i++) {
        const k = i % 3 === 0 ? "note" : (i % 3 === 1 ? "feather" : "star4");
        pushFx({ kind: k, x: rx + (Math.random() - 0.5) * 30, y: ry - 44 - Math.random() * 30, vx: -50 - Math.random() * 38, vy: -38 - Math.random() * 42 * burst, maxAge: 1.22, scale: 0.92, color: k === "note" ? "#60a5fa" : (k === "feather" ? "#f472b6" : "#fde047"), color2: "#ffffff" });
      }
    }
  }

  function drawStar(c, x, y, r, color, cross) {
    c.fillStyle = color;
    if (cross) {
      c.fillRect(x - r * 2.1, y - 0.8, r * 4.2, 1.6);
      c.fillRect(x - 0.8, y - r * 2.1, 1.6, r * 4.2);
    }
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // Spinning Retro 8-Bit Arcade Gold Coin collectible hovering between lyric jumps!
  function drawArcadeCoin(c, x, y, t, phase) {
    const spin = Math.cos(t * 5.8 + phase);
    const w = Math.max(2.6, Math.abs(spin) * 10.5);
    const bob = Math.sin(t * 4.2 + phase) * 4;
    c.save();
    c.translate(x, y + bob);
    // Soft golden aura
    c.globalAlpha = 0.28;
    c.fillStyle = "#fde047";
    c.beginPath(); c.arc(0, 0, 15, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
    // Outer gold coin rim
    c.fillStyle = "#facc15";
    c.strokeStyle = "#78350f";
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(0, 0, w, 11, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Inner gleam slot
    if (w > 4.2) {
      c.fillStyle = "#fef9c3";
      c.fillRect(-w * 0.22, -5.5, w * 0.44, 11);
    }
    c.restore();
  }

  function drawBalloon(c, x, y, r, fill, hi, stringEndX, stringEndY) {
    c.save();
    c.strokeStyle = "rgba(255,255,255,0.75)";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y + r * 1.08);
    c.quadraticCurveTo((x + stringEndX) * 0.5 + 4, (y + r + stringEndY) * 0.5, stringEndX, stringEndY);
    c.stroke();

    c.fillStyle = fill; c.strokeStyle = "#111827"; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(x, y, r * 0.92, r * 1.08, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 3, y + r * 1.06); c.lineTo(x + 3, y + r * 1.06); c.lineTo(x, y + r * 1.22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = hi;
    c.beginPath(); c.ellipse(x - r * 0.30, y - r * 0.34, r * 0.22, r * 0.36, -0.35, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawPinkFlamingoBird(c, x, y, scale, phase, kickLegs) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const swing = Math.sin(phase) * 0.32;
    const flap = Math.sin(phase * 2.2) * 0.55;
    c.strokeStyle = "#111827"; c.lineWidth = 3.2; c.lineCap = "round";
    const legA = kickLegs ? Math.sin(phase * 1.5) * 14 : 4;
    const legB = kickLegs ? -Math.sin(phase * 1.5) * 14 : -5;
    c.beginPath();
    c.moveTo(-5, 11); c.lineTo(-9 + legA, 48); c.lineTo(-16 + legA, 50);
    c.moveTo(5, 11);  c.lineTo(9 + legB, 48);  c.lineTo(2 + legB, 50);
    c.stroke();
    c.fillStyle = "#f472b6"; c.strokeStyle = "#111827"; c.lineWidth = 3;
    c.beginPath(); c.ellipse(0, 0, 17, 14, swing * 0.25, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#fde047";
    c.beginPath(); c.moveTo(12, -3); c.lineTo(26, 2); c.lineTo(13, 7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#111827"; c.beginPath(); c.arc(8, -4, 2.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fda4af"; c.beginPath(); c.arc(3, 1, 3.2, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(-4, 1); c.rotate(flap - 0.3);
    c.fillStyle = "#ec4899"; c.beginPath(); c.ellipse(-5, 0, 9, 5, -0.2, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore(); c.restore();
  }

  function drawJellyfish(c, x, y, scale, phase) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const pulse = 1 + Math.sin(phase * 2) * 0.08;
    c.strokeStyle = "rgba(244, 114, 182, 0.85)"; c.lineWidth = 2.6;
    for (let k = -2; k <= 2; k++) {
      c.beginPath(); c.moveTo(k * 6, 4);
      const w1 = Math.sin(phase * 2.4 + k) * 6, w2 = Math.cos(phase * 2.1 + k) * 8;
      c.bezierCurveTo(k * 6 + w1, 16, k * 6 - w2, 26, k * 5 + w1, 38); c.stroke();
    }
    const g = c.createRadialGradient(-4, -8, 2, 0, 0, 22);
    g.addColorStop(0, "rgba(254, 240, 138, 0.92)");
    g.addColorStop(0.45, "rgba(232, 121, 249, 0.84)");
    g.addColorStop(1, "rgba(99, 102, 241, 0.82)");
    c.fillStyle = g; c.strokeStyle = "#38bdf8"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(0, 4, 19 * pulse, Math.PI, 0, false); c.quadraticCurveTo(0, 10, -19 * pulse, 4); c.closePath();
    c.fill(); c.stroke(); c.restore();
  }

  function drawWhiteDog(c, x, y, phase, scale = 1) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const bounce = Math.abs(Math.sin(phase * 2.2)) * 7;
    const legSwing = Math.sin(phase * 4.4) * 7;
    c.translate(0, -bounce);
    c.strokeStyle = "#111827"; c.lineWidth = 2.8; c.lineCap = "round";
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(-20, -13 + Math.sin(phase * 6) * 2.5, 6, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(-12, -4); c.lineTo(-14 - legSwing, 4); c.moveTo(-4, -4); c.lineTo(-2 + legSwing, 4);
    c.moveTo(8, -4);   c.lineTo(10 - legSwing, 4);  c.moveTo(15, -4); c.lineTo(17 + legSwing, 4);
    c.stroke();
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, -10, 18, 11, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = "#ef4444"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(9, -18); c.lineTo(13, -7); c.stroke();
    c.fillStyle = "#ffffff"; c.strokeStyle = "#111827"; c.lineWidth = 2.8;
    c.beginPath(); c.arc(17, -17, 10.5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#334155"; c.beginPath(); c.ellipse(11, -18, 4.5, 7, 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#111827"; c.beginPath(); c.arc(21, -19, 1.9, 0, Math.PI * 2); c.arc(27, -16, 2.2, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawFlamingoCafe(c, x, groundY, scale = 1, t = 0) {
    c.save();
    c.translate(x, groundY);
    c.scale(scale, scale);

    // Floating rocky cliff island
    c.fillStyle = "#d97706"; c.strokeStyle = "#111827"; c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-20, 0); c.lineTo(295, 0); c.lineTo(285, 95); c.lineTo(230, 128);
    c.lineTo(145, 138); c.lineTo(52, 122); c.lineTo(-10, 75); c.closePath();
    c.fill(); c.stroke();

    c.fillStyle = "#f59e0b";
    c.beginPath(); c.moveTo(-8, 22); c.lineTo(280, 22); c.lineTo(272, 54); c.lineTo(6, 54); c.closePath(); c.fill();

    // Lush green grassy cap
    c.fillStyle = "#4ade80";
    c.beginPath();
    c.moveTo(-26, 2); c.quadraticCurveTo(-24, -14, 0, -14); c.lineTo(290, -14);
    c.quadraticCurveTo(310, -14, 304, 6); c.quadraticCurveTo(260, 24, 210, 10);
    c.quadraticCurveTo(150, 28, 95, 12); c.quadraticCurveTo(35, 28, -26, 2);
    c.closePath(); c.fill(); c.stroke();

    // Chimney
    c.fillStyle = "#f97316";
    c.fillRect(198, -168, 28, 56); c.strokeRect(198, -168, 28, 56);

    // Cozy warm-yellow Café walls
    c.fillStyle = "#fef08a";
    c.fillRect(36, -108, 206, 98); c.strokeRect(36, -108, 206, 98);

    // Red tiled pitched roof
    c.fillStyle = "#ef4444";
    c.beginPath(); c.moveTo(16, -96); c.lineTo(139, -176); c.lineTo(262, -96); c.closePath(); c.fill(); c.stroke();

    c.fillStyle = "#fde047";
    c.beginPath(); c.moveTo(42, -96); c.lineTo(139, -158); c.lineTo(236, -96); c.closePath(); c.fill(); c.stroke();

    // Glowing Café Sign Plaque
    c.fillStyle = "#fffbeb";
    c.beginPath(); c.roundRect(74, -130, 130, 28, 8); c.fill(); c.stroke();
    c.fillStyle = "#be185d";
    c.font = "900 14px 'Plus Jakarta Sans', sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("FLAMINGO CAFÉ", 139, -115);

    // Open warm glowing doorway (goal gate!)
    c.fillStyle = "#1e1b4b";
    c.beginPath(); c.roundRect(62, -74, 48, 64, [20, 20, 0, 0]); c.fill(); c.stroke();
    const dg = c.createLinearGradient(62, -74, 110, -10);
    dg.addColorStop(0, "rgba(253, 224, 71, 0.35)");
    dg.addColorStop(1, "rgba(251, 146, 60, 0.70)");
    c.fillStyle = dg;
    c.beginPath(); c.roundRect(66, -70, 40, 60, [16, 16, 0, 0]); c.fill();

    // Warm Café window
    c.fillStyle = "#fde68a";
    c.beginPath(); c.roundRect(148, -74, 66, 44, 8); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(181, -74); c.lineTo(181, -30); c.moveTo(148, -52); c.lineTo(214, -52); c.stroke();

    c.fillStyle = "#22c55e";
    c.beginPath(); c.arc(28, -14, 18, 0, Math.PI * 2); c.arc(246, -14, 16, 0, Math.PI * 2); c.fill(); c.stroke();

    // Flamingo chalkboard easel
    c.fillStyle = "#fff1f2";
    c.fillRect(118, -42, 20, 24); c.strokeRect(118, -42, 20, 24);
    c.fillStyle = "#ec4899"; c.font = "13px sans-serif"; c.fillText("🦩", 128, -29);

    // Twinkling festive fairy lights along roof eaves!
    const bulbCols = ["#fef08a", "#f472b6", "#38bdf8", "#4ade80", "#fb923c"];
    c.strokeStyle = "#334155"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(22, -96); c.quadraticCurveTo(139, -86, 256, -96); c.stroke();
    for (let bi = 0; bi <= 8; bi++) {
      const u = bi / 8;
      const bx = 26 + u * 226;
      const by = -96 + Math.sin(u * Math.PI) * 5.5;
      const blink = 0.65 + 0.35 * Math.sin(t * 7 + bi * 1.1);
      c.save(); c.globalAlpha = blink;
      c.fillStyle = bulbCols[bi % bulbCols.length];
      c.beginPath(); c.arc(bx, by + 3, 4.0, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    // Pink flamingo weathervane atop roof peak
    c.strokeStyle = "#111827"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(139, -176); c.lineTo(139, -198); c.moveTo(126, -189); c.lineTo(152, -189); c.stroke();
    c.fillStyle = "#f472b6"; c.beginPath(); c.arc(139, -202, 7.5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#fde047"; c.beginPath(); c.moveTo(145, -203); c.lineTo(152, -200); c.lineTo(145, -198); c.closePath(); c.fill();

    // Mario-style Goal Flagpole on the left lawn!
    c.strokeStyle = "#e2e8f0"; c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(-2, -12); c.lineTo(-2, -88); c.stroke();
    c.fillStyle = "#facc15"; c.strokeStyle = "#111827"; c.lineWidth = 2;
    c.beginPath(); c.arc(-2, -91, 6, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#f43f5e";
    c.beginPath(); c.moveTo(-2, -84); c.lineTo(36, -74 + Math.sin(t * 7) * 3); c.lineTo(-2, -62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#ffffff"; c.font = "900 8px 'Plus Jakarta Sans', sans-serif"; c.fillText("GOAL", 12, -73);

    c.restore();
  }

  function drawFloatingPolaroids(c, W, H, t, isDay) {
    if (t >= PARADE_START_T + 0.6) return;
    const pGlobalFade = t >= PARADE_START_T ? Math.max(0, 1 - (t - PARADE_START_T) / 0.6) : 1;
    memoryImgs.forEach((m) => {
      const age = t - m.tStart;
      if (age < 0 || age > 10.5 || !m.thumb) return;
      const p = age / 10.5;
      const x = W * (1.10 - p * 1.24);
      const y = H * m.yFrac + Math.sin(t * 1.4 + m.tStart) * 14;
      const fade = (p < 0.14 ? p / 0.14 : (p > 0.84 ? (1 - p) / 0.16 : 1)) * pGlobalFade;
      const cardW = Math.round(Math.min(86, W * 0.060));
      const cardH = Math.round(cardW * 1.28);

      c.save();
      c.globalAlpha = fade * (isDay ? 0.48 : 0.40);
      c.translate(x, y);
      c.rotate(m.rot + Math.sin(t * 0.9 + m.tStart) * 0.03);

      c.fillStyle = isDay ? "rgba(255,255,255,0.92)" : "rgba(248,250,252,0.88)";
      c.strokeStyle = isDay ? "rgba(14,165,233,0.55)" : "rgba(103,232,249,0.55)";
      c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 7); c.fill(); c.stroke();

      const pad = 5;
      c.drawImage(m.thumb, -cardW * 0.5 + pad, -cardH * 0.5 + pad, cardW - pad * 2, cardH - pad * 2 - 15);
      c.fillStyle = "#1e293b";
      c.font = "800 9.5px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(m.label, 0, cardH * 0.5 - 9);
      c.restore();
    });
  }

  // =========================================================================
  // CENTER-STAGE KARAOKE LYRICS + COMIC HYPE BADGES + RUNWAY GOLD COINS
  // Crystal-clear centered English sing-along stage right ABOVE the 13 big
  // running characters, with millisecond-locked per-word karaoke sweep,
  // elastic word bounce, next-line preview, and popping hype shout badges!
  // =========================================================================
  function drawBouncingLyricsWorld(c, W, H, t, dt, camWorldX, baseLeaderX, lyricsY, runLineY, spriteBaseH, isDay, alphaMult = 1) {
    if (alphaMult <= 0.01) return;
    const xForWorld = (wx) => baseLeaderX + (wx - camWorldX);

    for (let i = 0; i < LYRIC_NODES.length; i++) {
      if (LYRIC_NODES[i].hitAge < 5) LYRIC_NODES[i].hitAge += dt;
    }

    c.save();
    c.globalAlpha = alphaMult;

    // 1. Collectible 8-bit Gold Coins gliding smoothly along the straight running rail ahead of YoungJay!
    for (let i = 0; i < LYRIC_NODES.length - 1; i++) {
      const cur = LYRIC_NODES[i];
      if (!cur.coinAfter || cur.coinCollected) continue;
      const nxt = LYRIC_NODES[i + 1];
      const coinT = (cur.t + nxt.t) * 0.5;
      const coinX = xForWorld((coinT - START_LAND_T) * layoutBasePxPerSec);
      if (coinX > baseLeaderX - 10 && coinX < W + 40) {
        drawArcadeCoin(c, coinX, runLineY - spriteBaseH * 0.48, t, i * 1.1);
      }
    }

    // 2. Persistent Unified Bilingual Karaoke Box (English + Korean in ONE box, continuously visible from start until end of song!)
    if (t < START_LAND_T - 0.35 || t > PARADE_START_T + 0.85) {
      c.restore();
      return;
    }

    // ALWAYS select a phrase so the lyrics box NEVER blinks or disappears between lines!
    // Switch cleanly to the next phrase 0.36s before its first word (or halfway through a gap if >= 0.9s after previous line ended).
    let activeIdx = 0;
    for (let i = 0; i < LYRIC_PHRASES.length; i++) {
      const p = LYRIC_PHRASES[i];
      const prev = i > 0 ? LYRIC_PHRASES[i - 1] : null;
      const switchAt = prev
        ? Math.min(p.start - 0.36, prev.end + Math.min(0.65, Math.max(0.08, (p.start - prev.end) * 0.45)))
        : (START_LAND_T - 0.35);
      if (t >= switchAt) activeIdx = i;
    }

    const centerX = W * 0.50;
    const stageY = lyricsY;
    const phrase = LYRIC_PHRASES[activeIdx];
    const nextPhrase = activeIdx + 1 < LYRIC_PHRASES.length ? LYRIC_PHRASES[activeIdx + 1] : null;
    const isChorus = phrase.kind === "chorus";
    const isIntro = phrase.kind === "intro";

    // Box fades in ONCE at song start and stays 100% solid until the end of the song (only dissolving with alphaMult at Parade)!
    const boxIntroFade = Math.min(1, Math.max(0, (t - (START_LAND_T - 0.35)) / 0.30));
    const stageAlpha = boxIntroFade * alphaMult;

    // Auto-fit generous, bold, ultra-legible font size for the complete centered English phrase + Korean line!
    let mainFontPx = Math.round(Math.min(38, Math.max(24, W * (isChorus ? 0.0285 : 0.0255))));
    const koFontPx = Math.round(Math.min(22, Math.max(16, W * 0.0156)));
    const previewFontPx = Math.round(Math.min(14.5, Math.max(11.5, W * 0.0105)));
    const maxLineW = Math.min(960, W * 0.84);
    const wordGap = Math.round(mainFontPx * 0.33);

    const measurePhrase = (fp) => {
      c.font = `${isChorus || isIntro ? "900" : "800"} ${fp}px 'Plus Jakarta Sans', sans-serif`;
      const widths = phrase.words.map((w) => c.measureText(w.text).width);
      const total = widths.reduce((a, b) => a + b, 0) + wordGap * Math.max(0, widths.length - 1);
      return { widths, total };
    };

    let { widths: wordWidths, total: totalLineW } = measurePhrase(mainFontPx);
    if (totalLineW > maxLineW) {
      mainFontPx = Math.max(19, Math.floor(mainFontPx * (maxLineW / totalLineW)));
      ({ widths: wordWidths, total: totalLineW } = measurePhrase(mainFontPx));
    }

    const koLabel = phrase.ko ? `♪  ${phrase.ko}  ♪` : "";
    c.font = `800 ${koFontPx}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
    const koW = koLabel ? c.measureText(koLabel).width : 0;

    const showNextPreview = !!nextPhrase;
    const nextText = showNextPreview ? `NEXT  ▸  ${nextPhrase.fullText}` : "";
    c.font = `700 ${previewFontPx}px 'Plus Jakarta Sans', sans-serif`;
    const nextW = nextText ? c.measureText(nextText).width : 0;

    const pillPadX = 38;
    const contentW = Math.max(totalLineW, koW, nextW);
    const pillW = Math.min(W - 44, Math.max(460, Math.round(contentW + pillPadX * 2)));
    const pillH = Math.round(mainFontPx * 1.48 + koFontPx * 1.55 + (showNextPreview ? 32 : 16));
    const pillTop = Math.round(stageY - pillH * 0.5);
    const mainTextY = Math.round(pillTop + mainFontPx * 0.78 + 8);
    const koTextY = Math.round(mainTextY + mainFontPx * 0.62 + koFontPx * 0.62);
    const progBarY = Math.round(koTextY + koFontPx * 0.64);
    const nextTextY = Math.round(pillTop + pillH - 13);

    c.save();
    c.globalAlpha = stageAlpha;

    // Unified frosted luminous karaoke stage backdrop pill (100% readable against BOTH Night Sky & Rainbow Day Sky!)
    c.strokeStyle = isDay
      ? (isChorus ? "rgba(236, 72, 153, 0.24)" : "rgba(14, 165, 233, 0.22)")
      : (isChorus ? "rgba(244, 114, 182, 0.28)" : "rgba(56, 189, 248, 0.24)");
    c.lineWidth = 7;
    c.beginPath(); c.roundRect(centerX - pillW * 0.5, pillTop, pillW, pillH, 24); c.stroke();

    const bgGrad = c.createLinearGradient(centerX - pillW * 0.5, pillTop, centerX + pillW * 0.5, pillTop + pillH);
    if (isDay) {
      bgGrad.addColorStop(0, "rgba(255, 255, 255, 0.90)");
      bgGrad.addColorStop(0.5, isChorus ? "rgba(253, 242, 248, 0.93)" : "rgba(240, 249, 255, 0.91)");
      bgGrad.addColorStop(1, "rgba(255, 255, 255, 0.90)");
    } else {
      bgGrad.addColorStop(0, "rgba(8, 15, 42, 0.82)");
      bgGrad.addColorStop(0.5, isChorus ? "rgba(38, 14, 62, 0.86)" : "rgba(12, 24, 58, 0.82)");
      bgGrad.addColorStop(1, "rgba(8, 15, 42, 0.82)");
    }
    c.fillStyle = bgGrad;
    c.strokeStyle = isDay
      ? (isChorus ? "rgba(236, 72, 153, 0.76)" : "rgba(14, 165, 233, 0.72)")
      : (isChorus ? "rgba(244, 114, 182, 0.72)" : "rgba(103, 232, 249, 0.66)");
    c.lineWidth = 2.3;
    c.beginPath(); c.roundRect(centerX - pillW * 0.5, pillTop, pillW, pillH, 24); c.fill(); c.stroke();

    // Row 1: English words with EXACT real-time left-to-right karaoke sweep + bounce!
    let cursorX = centerX - totalLineW * 0.5;
    c.font = `${isChorus || isIntro ? "900" : "800"} ${mainFontPx}px 'Plus Jakarta Sans', sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";

    for (let wi = 0; wi < phrase.words.length; wi++) {
      const wNode = phrase.words[wi];
      const wWidth = wordWidths[wi];
      const wx = cursorX + wWidth * 0.5;
      cursorX += wWidth + wordGap;

      const dur = Math.max(0.14, wNode.endT - wNode.t);
      const sweepP = Math.max(0, Math.min(1, (t - wNode.t) / dur));
      const isActive = t >= wNode.t && t <= wNode.endT;
      const isSung = t > wNode.endT;
      const elapsed = t - wNode.t;
      const popLift = (elapsed >= 0 && elapsed < 0.55) ? Math.exp(-elapsed * 6.5) * Math.sin(elapsed * 18) * 8.5 : 0;
      const activeScale = isActive ? (1.06 + Math.sin(sweepP * Math.PI) * 0.07) : (isSung ? 1.01 : 0.98);

      c.save();
      c.translate(wx, mainTextY - Math.max(0, popLift));
      c.scale(activeScale, activeScale);

      if (isActive) {
        c.save();
        c.globalAlpha = 0.34;
        c.fillStyle = isChorus ? "#f472b6" : "#38bdf8";
        c.beginPath(); c.ellipse(0, 2, wWidth * 0.58 + 10, mainFontPx * 0.60, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      c.strokeStyle = isDay ? "rgba(255, 255, 255, 0.96)" : "rgba(2, 6, 23, 0.96)";
      c.lineWidth = isDay ? 5.8 : 5.4;
      c.strokeText(wNode.text, 0, 0);

      const unsungCol = isDay ? "rgba(30, 58, 138, 0.62)" : "rgba(241, 245, 249, 0.86)";
      const sungCol = isIntro
        ? (isDay ? "#d97706" : "#fde047")
        : (isDay ? (isChorus ? "#db2777" : "#0284c7") : (isChorus ? "#f9a8d4" : "#67e8f9"));
      const activePeakCol = isDay ? (isChorus ? "#e11d48" : "#0369a1") : "#fde047";

      if (isSung) {
        c.fillStyle = sungCol;
        c.fillText(wNode.text, 0, 0);
      } else if (isActive) {
        c.fillStyle = unsungCol;
        c.fillText(wNode.text, 0, 0);
        c.save();
        c.beginPath();
        c.rect(-wWidth * 0.56, -mainFontPx, (wWidth * 1.12) * sweepP, mainFontPx * 2);
        c.clip();
        c.fillStyle = activePeakCol;
        c.fillText(wNode.text, 0, 0);
        c.restore();
      } else {
        c.fillStyle = unsungCol;
        c.fillText(wNode.text, 0, 0);
      }

      if (isActive || isSung) {
        c.fillStyle = isActive ? activePeakCol : (isDay ? "rgba(236, 72, 153, 0.48)" : "rgba(103, 232, 249, 0.48)");
        const barW = wWidth * (isSung ? 0.92 : Math.max(0.18, sweepP * 0.96));
        c.beginPath();
        c.roundRect(-wWidth * 0.46, mainFontPx * 0.50, barW, 3.4, 2);
        c.fill();
      }
      c.restore();
    }

    // Row 2: Merged Korean Translation right inside the SAME box!
    if (koLabel) {
      c.save();
      c.font = `800 ${koFontPx}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      if (!isDay) {
        c.strokeStyle = "rgba(2, 6, 23, 0.85)";
        c.lineWidth = 3.6;
        c.strokeText(koLabel, centerX, koTextY);
      }
      c.fillStyle = isDay ? "#0369a1" : "#e0f2fe";
      c.fillText(koLabel, centerX, koTextY);
      c.restore();
    }

    // Sleek phrase progress rail between Korean line & Next preview
    const phraseProg = Math.max(0, Math.min(1, (t - phrase.start) / Math.max(0.25, phrase.end - phrase.start)));
    const railW = Math.max(160, pillW - 76);
    const railX = centerX - railW * 0.5;
    c.fillStyle = isDay ? "rgba(14, 165, 233, 0.16)" : "rgba(255, 255, 255, 0.12)";
    c.beginPath(); c.roundRect(railX, progBarY, railW, 3.5, 2); c.fill();
    const pg = c.createLinearGradient(railX, 0, railX + railW, 0);
    pg.addColorStop(0, isDay ? "#0284c7" : "#38bdf8");
    pg.addColorStop(0.55, "#f472b6");
    pg.addColorStop(1, "#facc15");
    c.fillStyle = pg;
    c.beginPath(); c.roundRect(railX, progBarY, Math.max(4, railW * phraseProg), 3.5, 2); c.fill();

    // Row 3: Soft Next-Line Preview inside bottom of the unified box
    if (showNextPreview) {
      c.save();
      c.globalAlpha = stageAlpha * 0.78;
      c.font = `700 ${previewFontPx}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = isDay ? "rgba(3, 105, 161, 0.80)" : "rgba(186, 230, 253, 0.80)";
      c.fillText(nextText, centerX, nextTextY);
      c.restore();
    }

    c.restore();

    // 3. Popping Comic Hype Callout Badge ("COME ON!", "YES!", "THAT'S RIGHT!", "LET'S GO!", "WE GOTTA GO!", "OKAY!")
    const activeHype = HYPE_CALLOUTS.find((h) => t >= h.t - 0.04 && t <= h.endT + 0.16);
    if (activeHype) {
      const hAge = Math.max(0, t - activeHype.t);
      const hPop = hAge < 0.16 ? easeOutBack(hAge / 0.16) : 1;
      const hFade = t > activeHype.endT ? Math.max(0, 1 - (t - activeHype.endT) / 0.16) : Math.min(1, (t - (activeHype.t - 0.04)) / 0.08);
      const hx = Math.min(W - 110, centerX + pillW * 0.46 + 44);
      const hy = pillTop - 14 - Math.min(8, hAge * 12);
      const hfSize = Math.round(Math.min(26, Math.max(19, W * 0.019)));

      c.save();
      c.globalAlpha = hFade * alphaMult;
      c.translate(hx, hy);
      c.rotate(-0.07 + Math.sin(hAge * 14) * 0.03);
      c.scale(hPop, hPop);
      c.font = `900 italic ${hfSize}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const htw = c.measureText(activeHype.text).width;

      // Starburst comic badge backing
      c.fillStyle = isDay ? "#ec4899" : "#facc15";
      c.strokeStyle = "#ffffff";
      c.lineWidth = 2.6;
      c.beginPath();
      c.roundRect(-htw * 0.5 - 16, -hfSize * 0.72, htw + 32, hfSize * 1.44, 999);
      c.fill();
      c.stroke();

      c.fillStyle = isDay ? "#ffffff" : "#0f172a";
      c.fillText(activeHype.text, 0, 1);
      c.restore();
    }

    c.restore();
  }

  // =========================================================================
  // ENLARGED RETRO ARCADE RHYTHM GAME HUD (SCORE / COMBO / WORLD / PARTY / JOIN TOAST)
  // =========================================================================
  function drawArcadeGameHUD(c, W, H, t, isDay) {
    if (t < 13.4 || t >= PARADE_START_T + 0.90) return;
    const hudFade = t >= PARADE_START_T ? Math.max(0, 1 - (t - PARADE_START_T) / 0.85) : 1;
    const activeSquadCount = SQUAD_DEFS.filter((sp) => t >= sp.joinT).length;
    const worldLabel = t >= PARADE_START_T
      ? "FINAL GOAL · FLAMINGO CAFÉ"
      : (isDay ? "WORLD 2026-2 · RAINBOW SKY" : "WORLD 2026-1 · STARLIGHT");
    const fever = gameCombo >= 40;

    const { sc, px, py, panelW, panelH } = getHudMetrics(W);

    c.save();
    c.globalAlpha = hudFade;
    // Fast luminous outer halo stroke (zero Gaussian blur cost!)
    c.strokeStyle = fever ? "rgba(250, 204, 21, 0.26)" : "rgba(56, 189, 248, 0.22)";
    c.lineWidth = 7;
    c.beginPath(); c.roundRect(px, py, panelW, panelH, 16); c.stroke();

    c.fillStyle = isDay ? "rgba(15, 23, 42, 0.86)" : "rgba(6, 12, 34, 0.86)";
    c.strokeStyle = fever ? "#fde047" : (isDay ? "#38bdf8" : "#67e8f9");
    c.lineWidth = 2.6;
    c.beginPath(); c.roundRect(px, py, panelW, panelH, 16); c.fill(); c.stroke();

    // Inner retro accent header bar
    const headerH = Math.round(31 * sc);
    c.fillStyle = fever ? "rgba(250, 204, 21, 0.18)" : "rgba(56, 189, 248, 0.15)";
    c.beginPath(); c.roundRect(px + 2, py + 2, panelW - 4, headerH, [14, 14, 0, 0]); c.fill();

    // Row 1: World + Coin Count
    c.font = `900 ${Math.round(13.5 * sc)}px 'Plus Jakarta Sans', monospace`;
    c.textAlign = "left"; c.textBaseline = "middle";
    c.fillStyle = "#fde047";
    c.fillText(`★ ${worldLabel}`, px + Math.round(16 * sc), py + headerH * 0.5 + 1);
    c.textAlign = "right";
    c.fillStyle = "#f9a8d4";
    c.font = `900 ${Math.round(14 * sc)}px 'Plus Jakarta Sans', monospace`;
    c.fillText(`🪙 ×${coinsCollected}`, px + panelW - Math.round(16 * sc), py + headerH * 0.5 + 1);

    // Row 2: Enlarged SCORE + Bouncing COMBO counter!
    c.textAlign = "left";
    c.fillStyle = "#94a3b8";
    c.font = `800 ${Math.round(12 * sc)}px 'Plus Jakarta Sans', monospace`;
    c.fillText("SCORE", px + Math.round(16 * sc), py + Math.round(49 * sc));

    c.fillStyle = "#ffffff";
    const scoreStr = formatCompact(gameScore, 7);
    const scoreFontPx = scoreStr.length > 9 ? Math.round(23 * sc) : Math.round(29 * sc);
    c.font = `900 ${scoreFontPx}px 'Plus Jakarta Sans', monospace`;
    c.fillText(scoreStr, px + Math.round(16 * sc), py + Math.round(74 * sc));

    // Animated elastic COMBO counter on the right side of the HUD box
    const cPop = comboPopAge < 0.25 ? (1 + (1 - comboPopAge / 0.25) * 0.22) : 1;
    c.save();
    c.translate(px + panelW - Math.round(18 * sc), py + Math.round(64 * sc));
    c.scale(cPop, cPop);
    c.textAlign = "right";
    c.fillStyle = fever ? "#fde047" : "#67e8f9";
    c.font = `900 italic ${Math.round(24 * sc)}px 'Plus Jakarta Sans', sans-serif`;
    c.fillText(`${gameCombo}× COMBO`, 0, 0);
    c.fillStyle = fever ? "#f472b6" : "#bae6fd";
    c.font = `900 ${Math.round(12.5 * sc)}px 'Plus Jakarta Sans', sans-serif`;
    c.fillText(fever ? "🔥 FEVER MODE!" : "♪ ON BEAT!", 0, Math.round(21 * sc));
    c.restore();

    // Row 3: Enlarged Party Roster Pips (all glowing rider slots showing who joined!)
    const row3Y = py + panelH - Math.round(19 * sc);
    c.textAlign = "left";
    c.fillStyle = "#bae6fd";
    c.font = `900 ${Math.round(13 * sc)}px 'Plus Jakarta Sans', monospace`;
    c.fillText(`PARTY ${activeSquadCount}/${SQUAD_DEFS.length}`, px + Math.round(16 * sc), row3Y);
    const pipStartX = px + Math.round(126 * sc);
    const pipStep = Math.min(Math.round(24 * sc), (panelW - Math.round(148 * sc)) / Math.max(1, SQUAD_DEFS.length - 1));
    for (let i = 0; i < SQUAD_DEFS.length; i++) {
      const joined = t >= SQUAD_DEFS[i].joinT;
      const sx = pipStartX + i * pipStep;
      if (joined) {
        c.fillStyle = SQUAD_DEFS[i].glow;
        c.beginPath(); c.arc(sx, row3Y, 10.2 * sc, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = joined ? SQUAD_DEFS[i].accent : "rgba(148, 163, 184, 0.24)";
      c.strokeStyle = joined ? "#ffffff" : "rgba(148, 163, 184, 0.36)";
      c.lineWidth = joined ? 1.8 : 1.4;
      c.beginPath(); c.arc(sx, row3Y, joined ? 6.8 * sc : 4.6 * sc, 0, Math.PI * 2); c.fill(); c.stroke();
    }

    // Enlarged "NEW CHALLENGER JOINED!" arcade toast banner right under the HUD!
    if (joinToast && joinToast.age < joinToast.maxAge) {
      const p = joinToast.age / joinToast.maxAge;
      const pop = p < 0.16 ? easeOutBack(p / 0.16) : (p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1);
      const toastW = Math.round(408 * sc);
      const toastH = Math.round(42 * sc);
      c.save();
      c.globalAlpha = Math.min(1, pop);
      c.translate(px + toastW * 0.5, py + panelH + 12 + toastH * 0.5);
      c.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
      c.strokeStyle = joinToast.color;
      c.globalAlpha = Math.min(1, pop) * 0.26;
      c.lineWidth = 8;
      c.beginPath(); c.roundRect(-toastW * 0.5, -toastH * 0.5, toastW, toastH, 999); c.stroke();
      c.globalAlpha = Math.min(1, pop);
      c.fillStyle = "rgba(12, 20, 44, 0.92)";
      c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(-toastW * 0.5, -toastH * 0.5, toastW, toastH, 999); c.fill(); c.stroke();
      c.fillStyle = "#ffffff";
      c.font = `900 ${Math.round(15 * sc)}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(`★ +1UP · ${joinToast.name.toUpperCase()} JOINED THE PARTY!`, 0, 1);
      c.restore();
    }

    c.restore();
  }

  // =========================================================================
  // DEDICATED PLAY-ALONG RHYTHM GAME DECK
  // (500 PERFECT · +10% EVERY 10 COMBO · >3 MISSES -> AUTO-PLAY · STUCK TOP GUIDE)
  // =========================================================================
  function activateRhythmAutoPlay(W, H) {
    if (rhythmAutoPlay) return;
    rhythmAutoPlay = true;
    rhythmMissFlash = 0;
    rhythmDeckFeedback = { text: "🤖 AUTO-PLAY ON! (>3 MISSES)", color: "#4ade80", age: 0, maxAge: 1.55 };
    rhythmDeckShockwaves.push({ color: "#4ade80", age: 0, maxAge: 0.45 });
    spawnScorePopup(W * 0.5, H * 0.28, "🤖 RHYTHM AUTO-PLAY ACTIVATED!", "#4ade80", true);
  }

  function spawnRhythmScreenBurst(x, y, style = "perfect", palette = null, label = "", labelColor = "#fde047") {
    const pal = palette || BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];
    const isBig = style === "perfect" || style === "holdClear" || style === "tierUp";
    const isTick = style === "holdTick";
    const sparkCount = isBig ? 14 : (isTick ? 6 : 10);
    const rays = [];
    for (let i = 0; i < sparkCount; i++) {
      const ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25;
      const spd = (isBig ? 125 : (isTick ? 72 : 95)) + Math.random() * (isBig ? 95 : 55);
      rays.push({
        ang,
        spd,
        size: (isBig ? 6.5 : (isTick ? 4.2 : 5.2)) + Math.random() * 2.5,
        color: pal[i % pal.length],
        star: i % 2 === 0
      });
    }
    if (rhythmBursts.length > 26) rhythmBursts.shift();
    rhythmBursts.push({
      x, y,
      style,
      isBig,
      isTick,
      pal,
      rays,
      label,
      labelColor,
      age: 0,
      maxAge: isBig ? 0.92 : (isTick ? 0.52 : 0.72),
      maxR: isBig ? 96 : (isTick ? 44 : 68)
    });
  }

  function drawRhythmScreenBursts(c, dt, isDay) {
    for (let i = rhythmBursts.length - 1; i >= 0; i--) {
      const b = rhythmBursts[i];
      b.age += dt;
      if (b.age >= b.maxAge) { rhythmBursts.splice(i, 1); continue; }
      const p = b.age / b.maxAge;
      const ease = 1 - Math.pow(1 - p, 3);
      const alpha = p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38);

      c.save();
      c.translate(b.x, b.y);

      // 1. Bright core flash pop during first 28% of burst
      if (p < 0.28) {
        const fp = 1 - p / 0.28;
        c.globalAlpha = fp * 0.85;
        c.fillStyle = "#ffffff";
        c.beginPath(); c.arc(0, 0, (b.isBig ? 34 : 22) * fp, 0, Math.PI * 2); c.fill();
      }

      // 2. Dual expanding high-contrast neon shockwave rings (crisp dark rim on bright Day Sky!)
      const rOuter = 12 + b.maxR * ease;
      const rInner = 6 + b.maxR * 0.64 * ease;
      if (isDay) {
        c.globalAlpha = alpha * 0.55;
        c.strokeStyle = "#0f172a";
        c.lineWidth = Math.max(2, (b.isBig ? 7.2 : 5.2) * (1 - p * 0.55));
        c.beginPath(); c.arc(0, 0, rOuter, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = alpha * 0.92;
      c.strokeStyle = b.pal[0];
      c.lineWidth = Math.max(1.6, (b.isBig ? 4.8 : 3.4) * (1 - p * 0.55));
      c.beginPath(); c.arc(0, 0, rOuter, 0, Math.PI * 2); c.stroke();

      c.globalAlpha = alpha * 0.78;
      c.strokeStyle = b.pal[1] || "#ffffff";
      c.lineWidth = Math.max(1.2, (b.isBig ? 3.2 : 2.2) * (1 - p * 0.6));
      c.beginPath(); c.arc(0, 0, rInner, 0, Math.PI * 2); c.stroke();

      // 3. Bursting outlined starburst rays & spinning 4-point sparkles!
      for (let k = 0; k < b.rays.length; k++) {
        const ry = b.rays[k];
        const dist = ry.spd * (b.age * (1 - p * 0.42));
        const px = Math.cos(ry.ang) * dist;
        const py = Math.sin(ry.ang) * dist;
        const sz = ry.size * (1 - p * 0.48);

        // Luminous streak tail
        const tailDist = Math.max(0, dist - (b.isBig ? 18 : 11) * (1 - p * 0.5));
        c.globalAlpha = alpha * 0.80;
        c.strokeStyle = ry.color;
        c.lineWidth = Math.max(1.4, sz * 0.48);
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(Math.cos(ry.ang) * tailDist, Math.sin(ry.ang) * tailDist);
        c.lineTo(px, py);
        c.stroke();

        if (ry.star) {
          if (isDay) drawStar4Sparkle(c, px, py, sz * 1.35, "#0f172a", b.age * 5 + k, alpha * 0.58);
          drawStar4Sparkle(c, px, py, sz * 1.15, ry.color, b.age * 5 + k, alpha);
        } else {
          c.globalAlpha = alpha;
          c.fillStyle = ry.color;
          c.strokeStyle = isDay ? "#0f172a" : "#ffffff";
          c.lineWidth = 1.4;
          c.beginPath(); c.arc(px, py, Math.max(1.8, sz * 0.52), 0, Math.PI * 2); c.fill(); c.stroke();
        }
      }

      // 4. Crisp bold floating judgment & score label right at the burst center!
      if (b.label) {
        const pop = p < 0.18 ? easeOutBack(p / 0.18) : 1;
        c.save();
        c.globalAlpha = alpha;
        c.translate(0, -14 - p * 26);
        c.scale(pop, pop);
        c.font = `${b.isBig ? "900 italic 19px" : "900 15px"} 'Plus Jakarta Sans', monospace`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.lineJoin = "round";
        c.lineWidth = 5.2;
        c.strokeStyle = "rgba(2, 6, 23, 0.96)";
        c.strokeText(b.label, 0, 0);
        c.fillStyle = b.labelColor;
        c.fillText(b.label, 0, 0);
        c.restore();
      }

      c.restore();
    }
  }

  function startHoldNote(note, absErr, isAuto, W, H, t) {
    note.state = "holding";
    note.hitAge = 0;
    note.holdStartT = t;
    note.lastTickT = t;
    activeHoldNote = note;
    rhythmHits += 1;
    rhythmCombo += 1;
    rhythmMaxCombo = Math.max(rhythmMaxCombo, rhythmCombo);
    rhythmComboPopAge = 0;
    gameCombo += 1;
    comboPopAge = 0;
    rhythmTapPulse = 1.0;

    const mult = getRhythmMult(rhythmCombo);
    const isPerfect = isAuto || absErr <= 0.125;
    const basePts = isPerfect ? 500 : 250;
    const pts = Math.round(basePts * mult);
    gameScore += pts;
    if (isPerfect) rhythmPerfects += 1;
    if (!isAuto) gameSfx.playPerfect();

    const ptsLabel = formatCompact(pts, 0);
    const { x: skyX, y: skyY } = pickRandomScreenBurst(W, H);
    const palette = BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];
    rhythmDeckFeedback = {
      text: isAuto ? `🤖 AUTO HOLD! +${ptsLabel}` : `⚡ HOLD IT! +${ptsLabel}`,
      color: isAuto ? "#4ade80" : "#e879f9",
      age: 0,
      maxAge: 0.95
    };
    rhythmDeckShockwaves.push({ color: "#e879f9", age: 0, maxAge: 0.44 });
    spawnRhythmScreenBurst(skyX, skyY, "perfect", palette, `⚡ HOLD! +${ptsLabel}`, "#f5d0fe");
  }

  function finishHoldNote(note, outcome, isAuto, W, H) {
    if (!note) return;
    if (activeHoldNote === note) activeHoldNote = null;
    const mult = getRhythmMult(rhythmCombo + 1);
    const { x: skyX, y: skyY } = pickRandomScreenBurst(W, H);
    const palette = BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];

    if (outcome === "clear") {
      note.state = "hit";
      note.hitAge = 0;
      rhythmHits += 1;
      rhythmPerfects += 1;
      rhythmCombo += 1;
      rhythmMaxCombo = Math.max(rhythmMaxCombo, rhythmCombo);
      rhythmComboPopAge = 0;
      gameCombo += 1;
      comboPopAge = 0;
      rhythmTapPulse = 1.0;
      const pts = Math.round(750 * mult);
      gameScore += pts;
      const ptsLabel = formatCompact(pts, 0);
      if (!isAuto) gameSfx.playPerfect();
      rhythmDeckFeedback = {
        text: isAuto ? `🤖 HOLD CLEAR! +${ptsLabel}` : `★ HOLD CLEAR! +${ptsLabel}`,
        color: "#fde047",
        age: 0,
        maxAge: 1.05
      };
      rhythmDeckShockwaves.push({ color: "#fde047", age: 0, maxAge: 0.50 });
      spawnRhythmScreenBurst(skyX, skyY, "holdClear", palette, `★ HOLD CLEAR! +${ptsLabel}`, "#fde047");
    } else if (outcome === "partial") {
      note.state = "hit";
      note.hitAge = 0;
      rhythmHits += 1;
      rhythmCombo += 1;
      rhythmMaxCombo = Math.max(rhythmMaxCombo, rhythmCombo);
      rhythmComboPopAge = 0;
      const pts = Math.round(300 * mult);
      gameScore += pts;
      const ptsLabel = formatCompact(pts, 0);
      if (!isAuto) gameSfx.playCoin(2);
      rhythmDeckFeedback = { text: `GOOD HOLD! +${ptsLabel}`, color: "#67e8f9", age: 0, maxAge: 0.85 };
      rhythmDeckShockwaves.push({ color: "#67e8f9", age: 0, maxAge: 0.38 });
      spawnRhythmScreenBurst(skyX, skyY, "great", palette, `GOOD HOLD +${ptsLabel}`, "#67e8f9");
    } else {
      note.state = "missed";
      if (!rhythmAutoPlay) {
        rhythmMisses += 1;
        if (rhythmMisses > 3) {
          activateRhythmAutoPlay(W, H);
        } else {
          rhythmMissFlash = 1.0;
          gameSfx.playMiss();
          rhythmCombo = 0;
          rhythmDeckFeedback = { text: `💔 RELEASED EARLY (${rhythmMisses}/3)`, color: "#fb7185", age: 0, maxAge: 0.90 };
          rhythmDeckShockwaves.push({ color: "#fb7185", age: 0, maxAge: 0.36 });
        }
      }
    }
  }

  function executeRhythmHit(note, absErr, isAuto, W, H) {
    note.state = "hit";
    note.hitAge = 0;
    rhythmHits += 1;
    rhythmCombo += 1;
    rhythmMaxCombo = Math.max(rhythmMaxCombo, rhythmCombo);
    rhythmComboPopAge = 0;
    gameCombo += 1;
    comboPopAge = 0;
    rhythmTapPulse = isAuto ? 0.85 : 1.0;

    // 500 for PERFECT (250 GREAT, 100 GOOD), +10% score boost every 10 combo!
    const mult = getRhythmMult(rhythmCombo);
    const isPerfect = isAuto || absErr <= 0.115;
    const isGreat = !isPerfect && absErr <= 0.21;
    const basePts = isPerfect ? 500 : (isGreat ? 250 : 100);
    const pts = Math.round(basePts * mult);
    gameScore += pts;

    const tierUp = rhythmCombo > 0 && rhythmCombo % 25 === 0;
    const ptsLabel = formatCompact(pts, 0);
    const comboSuffix = rhythmCombo >= 2 ? ` · ${rhythmCombo}× (${formatMult(mult)})` : "";
    const { x: skyX, y: skyY } = pickRandomScreenBurst(W, H);
    const palette = BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];

    if (isAuto) {
      rhythmPerfects += 1;
      if (tierUp) {
        rhythmDeckFeedback = { text: `⚡ ${rhythmCombo}× TIER UP! +10% (${formatMult(mult)})`, color: "#fde047", age: 0, maxAge: 1.25 };
        rhythmDeckShockwaves.push({ color: "#fde047", age: 0, maxAge: 0.46 });
        spawnRhythmScreenBurst(skyX, skyY, "tierUp", palette, `⚡ ${rhythmCombo}× TIER UP! +${ptsLabel}`, "#fde047");
      } else {
        rhythmDeckFeedback = { text: `🤖 AUTO PERFECT! +${ptsLabel}${comboSuffix}`, color: "#4ade80", age: 0, maxAge: 0.72 };
        rhythmDeckShockwaves.push({ color: "#4ade80", age: 0, maxAge: 0.34 });
        const bigAuto = note.kind === "star" || note.kind === "accent" || note.kind === "finale";
        spawnRhythmScreenBurst(
          skyX, skyY,
          bigAuto ? "perfect" : "great",
          palette,
          bigAuto ? `★ +${ptsLabel}` : `+${ptsLabel}`,
          bigAuto ? "#fde047" : "#4ade80"
        );
      }
      return;
    }

    if (tierUp) {
      rhythmPerfects += isPerfect ? 1 : 0;
      gameSfx.playPerfect();
      rhythmDeckFeedback = { text: `⚡ ${rhythmCombo}× TIER UP! +10% (+${ptsLabel})`, color: "#fde047", age: 0, maxAge: 1.20 };
      rhythmDeckShockwaves.push({ color: "#fde047", age: 0, maxAge: 0.48 });
      spawnRhythmScreenBurst(skyX, skyY, "tierUp", palette, `⚡ ${rhythmCombo}× TIER UP! +${ptsLabel}`, "#fde047");
    } else if (isPerfect) {
      rhythmPerfects += 1;
      gameSfx.playPerfect();
      rhythmDeckFeedback = { text: `★ PERFECT! +${ptsLabel}${comboSuffix}`, color: "#fde047", age: 0, maxAge: 0.85 };
      rhythmDeckShockwaves.push({ color: "#fde047", age: 0, maxAge: 0.40 });
      spawnRhythmScreenBurst(skyX, skyY, "perfect", palette, `★ PERFECT! +${ptsLabel}`, "#fde047");
    } else if (isGreat) {
      gameSfx.playCoin(2);
      rhythmDeckFeedback = { text: `GREAT! +${ptsLabel}${comboSuffix}`, color: "#67e8f9", age: 0, maxAge: 0.78 };
      rhythmDeckShockwaves.push({ color: "#67e8f9", age: 0, maxAge: 0.36 });
      spawnRhythmScreenBurst(skyX, skyY, "great", palette, `GREAT! +${ptsLabel}`, "#67e8f9");
    } else {
      gameSfx.playCoin(0);
      rhythmDeckFeedback = { text: `GOOD +${ptsLabel}${comboSuffix}`, color: "#f9a8d4", age: 0, maxAge: 0.70 };
      rhythmDeckShockwaves.push({ color: "#f472b6", age: 0, maxAge: 0.32 });
      spawnRhythmScreenBurst(skyX, skyY, "good", palette, `GOOD +${ptsLabel}`, "#f9a8d4");
    }
  }

  function drawRhythmGameDeck(c, W, H, t, dt, isDay) {
    if (t < 12.2 || t >= PARADE_START_T + 0.95) return;
    const deck = getRhythmDeckRect(W, H);
    const { x, y, w, h, guideH, guideY, hitX, laneY, highwayRight } = deck;
    const highwayW = highwayRight - hitX;
    const lookAhead = BEAT_SEC * 4.0; // Exact 1 full 4-beat measure visible!
    const fever = rhythmCombo >= 25 || gameCombo >= 40;
    const fadeIn = Math.min(1, Math.max(0, (t - 12.2) / 0.65));
    const fadeOut = t >= PARADE_START_T ? Math.max(0, 1 - (t - PARADE_START_T) / 0.90) : 1;

    if (rhythmTapPulse > 0) rhythmTapPulse = Math.max(0, rhythmTapPulse - dt * 5.2);
    if (rhythmMissFlash > 0) rhythmMissFlash = Math.max(0, rhythmMissFlash - dt * 3.0);
    if (rhythmComboPopAge < 5) rhythmComboPopAge += dt;
    if (rhythmDeckFeedback) {
      rhythmDeckFeedback.age += dt;
      if (rhythmDeckFeedback.age >= rhythmDeckFeedback.maxAge) rhythmDeckFeedback = null;
    }
    for (let i = rhythmDeckShockwaves.length - 1; i >= 0; i--) {
      rhythmDeckShockwaves[i].age += dt;
      if (rhythmDeckShockwaves[i].age >= rhythmDeckShockwaves[i].maxAge) rhythmDeckShockwaves.splice(i, 1);
    }

    // 1. AUTO-PLAY ENGINE (nails every approaching tap & hold note dead-on beat once >3 notes missed!)
    if (rhythmAutoPlay && pendingSeekTarget === null && t <= RHYTHM_END_T + 0.30) {
      for (let i = 0; i < RHYTHM_NOTES.length; i++) {
        const rn = RHYTHM_NOTES[i];
        if (rn.state !== "pending") continue;
        if (rn.t <= t + 0.015 && t - rn.t <= 0.24) {
          if (rn.isHold) startHoldNote(rn, 0, true, W, H, t);
          else executeRhythmHit(rn, 0, true, W, H);
        } else if (rn.t > t + 0.05) {
          break;
        }
      }
    }

    // 1b. ACTIVE HOLD NOTE TRACKER (manual press-and-hold OR Auto-Play sustained hold!)
    if (activeHoldNote && activeHoldNote.state === "holding" && pendingSeekTarget === null) {
      const hn = activeHoldNote;
      const isHeldNow = rhythmAutoPlay || isRhythmInputHeld();
      if (t >= hn.endT - 0.03) {
        finishHoldNote(hn, "clear", rhythmAutoPlay, W, H);
      } else if (!isHeldNow) {
        const span = Math.max(0.15, hn.endT - hn.t);
        const pct = (t - hn.t) / span;
        if (pct >= 0.72 || (hn.endT - t) <= 0.22) finishHoldNote(hn, "clear", false, W, H);
        else if (pct >= 0.35) finishHoldNote(hn, "partial", false, W, H);
        else finishHoldNote(hn, "early", false, W, H);
      } else {
        rhythmTapPulse = Math.max(rhythmTapPulse, 0.78);
        if (t - hn.lastTickT >= 0.20) {
          hn.lastTickT = t;
          rhythmCombo += 1;
          rhythmMaxCombo = Math.max(rhythmMaxCombo, rhythmCombo);
          rhythmComboPopAge = 0;
          gameCombo += 1;
          comboPopAge = 0;
          const tickPts = Math.round(100 * getRhythmMult(rhythmCombo));
          gameScore += tickPts;
          if (!rhythmAutoPlay) gameSfx.playCoin(3);
          const { x: skyX, y: skyY } = pickRandomScreenBurst(W, H);
          const palette = BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];
          rhythmDeckShockwaves.push({ color: "#e879f9", age: 0, maxAge: 0.28 });
          spawnRhythmScreenBurst(skyX, skyY, "holdTick", palette, `+${formatCompact(tickPts, 0)}`, "#f5d0fe");
        }
      }
    }

    // 2. MISS TRACKER: count every note that passes unhit; if missed > 3 notes, turn on AUTO-PLAY!
    for (let i = 0; i < RHYTHM_NOTES.length; i++) {
      const rn = RHYTHM_NOTES[i];
      if (rn.state === "pending" && t - rn.t > 0.24) {
        rn.state = "missed";
        if (t <= RHYTHM_END_T + 0.45 && pendingSeekTarget === null && !rhythmAutoPlay) {
          rhythmMisses += 1;
          if (rhythmMisses > 3) {
            activateRhythmAutoPlay(W, H);
          } else {
            rhythmMissFlash = userHasTapped ? 1.0 : 0.45;
            if (rhythmCombo > 0) {
              rhythmCombo = 0;
              if (userHasTapped) gameSfx.playMiss();
              rhythmDeckFeedback = { text: `💔 MISS (${rhythmMisses}/3) · COMBO RESET`, color: "#fb7185", age: 0, maxAge: 0.90 };
              rhythmDeckShockwaves.push({ color: "#fb7185", age: 0, maxAge: 0.36 });
            } else if (userHasTapped) {
              gameSfx.playMiss();
              rhythmDeckFeedback = { text: `MISS (${rhythmMisses}/3)`, color: "#fda4af", age: 0, maxAge: 0.65 };
            }
          }
        }
      }
      if (rn.state === "hit" && rn.hitAge < 2) rn.hitAge += dt;
    }

    // Current beat pulse [0..1]
    const beatFrac = t >= T0 ? ((((t - T0) / BEAT_SEC) % 1) + 1) % 1 : 0;
    const beatPulse = t >= T0 && t <= RHYTHM_END_T + 0.5 ? Math.pow(1 - beatFrac, 3.0) : 0;
    const curMult = getRhythmMult(rhythmCombo);
    const curTier = getRhythmTier(rhythmCombo);

    c.save();
    c.globalAlpha = fadeIn * fadeOut;

    // 0. PERMANENT GUIDE MARQUEE STUCK DIRECTLY ON TOP OF THE GAMEPLAY DECK!
    c.save();
    const gGrad = c.createLinearGradient(x, guideY, x + w, guideY);
    gGrad.addColorStop(0, "rgba(15, 23, 42, 0.94)");
    gGrad.addColorStop(0.5, rhythmAutoPlay ? "rgba(6, 78, 59, 0.94)" : "rgba(49, 16, 78, 0.94)");
    gGrad.addColorStop(1, "rgba(15, 23, 42, 0.94)");
    c.fillStyle = gGrad;
    c.strokeStyle = rhythmAutoPlay ? "#4ade80" : (rhythmMissFlash > 0.2 ? "#fb7185" : (curTier >= 1 ? "#fde047" : "#f472b6"));
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect(x + 8, guideY, w - 16, guideH, [10, 10, 0, 0]);
    c.fill();
    c.stroke();

    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = rhythmAutoPlay ? "#86efac" : "#fef08a";
    c.font = `900 ${w >= 480 ? 11.0 : 10.0}px 'Plus Jakarta Sans', monospace`;
    const guideText = rhythmAutoPlay
      ? "🤖 AUTO-PLAY ON (>3 MISSES)  ·  +10% EVERY 10 COMBO  ·  ENJOY!"
      : "🎮 TAP & HOLD PAD / Z / X / ENTER  ·  +10% / 10 COMBO  ·  >3 MISS = AUTO";
    c.fillText(guideText, x + w * 0.5, guideY + guideH * 0.5);
    c.restore();

    // 1. Sleek Glowing Arcade Deck Cabinet (fast layered halo stroke — zero Gaussian blur lag!)
    c.strokeStyle = rhythmAutoPlay
      ? "rgba(74, 222, 128, 0.28)"
      : (rhythmMissFlash > 0.2
        ? "rgba(251, 113, 133, 0.34)"
        : (rhythmTapPulse > 0.2 ? "rgba(250, 204, 21, 0.30)" : "rgba(56, 189, 248, 0.20)"));
    c.lineWidth = 7.5;
    c.beginPath(); c.roundRect(x, y, w, h, 16); c.stroke();

    const bgGrad = c.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, isDay ? "rgba(15, 23, 42, 0.90)" : "rgba(7, 14, 38, 0.90)");
    bgGrad.addColorStop(1, isDay ? "rgba(30, 27, 75, 0.88)" : "rgba(24, 14, 54, 0.88)");
    c.fillStyle = bgGrad;
    c.strokeStyle = rhythmAutoPlay ? "#4ade80" : (rhythmMissFlash > 0.2 ? "#fb7185" : (rhythmTapPulse > 0.25 ? "#fde047" : (fever ? "#f472b6" : "#38bdf8")));
    c.lineWidth = deckHover || rhythmTapPulse > 0.25 || rhythmMissFlash > 0.2 || rhythmAutoPlay ? 2.8 : 2.2;
    c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill(); c.stroke();

    // 2. Top Header Strip inside Rhythm Deck (PLAY-ALONG/AUTO + LIVE +10%/10 COMBO + HITS/MISSES)
    c.fillStyle = rhythmAutoPlay
      ? "rgba(34, 197, 94, 0.22)"
      : (rhythmMissFlash > 0.2
        ? "rgba(244, 63, 94, 0.24)"
        : (fever ? "rgba(244, 114, 182, 0.18)" : "rgba(56, 189, 248, 0.14)"));
    c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, 28, [14, 14, 0, 0]); c.fill();

    // Pulsing live tempo LED dot
    c.fillStyle = rhythmAutoPlay ? "#4ade80" : (rhythmMissFlash > 0.2 ? "#fb7185" : (beatPulse > 0.45 ? "#fde047" : "#f472b6"));
    c.beginPath(); c.arc(x + 17, y + 16, 4.2 + beatPulse * 1.8, 0, Math.PI * 2); c.fill();

    c.textAlign = "left"; c.textBaseline = "middle";
    c.fillStyle = rhythmAutoPlay ? "#86efac" : "#fef08a";
    c.font = "900 11.5px 'Plus Jakarta Sans', monospace";
    c.fillText(rhythmAutoPlay ? "🤖 AUTO-PLAY" : "PLAY-ALONG", x + 28, y + 16);

    // Center: Live Play-Along Combo & +10% per 25-combo Tier Multiplier!
    const rcPop = rhythmComboPopAge < 0.25 ? (1 + (1 - rhythmComboPopAge / 0.25) * 0.22) : 1;
    c.save();
    c.translate(x + w * 0.51, y + 16);
    c.scale(rcPop, rcPop);
    c.textAlign = "center"; c.textBaseline = "middle";
    if (rhythmCombo > 0) {
      c.fillStyle = curTier >= 1 ? "#fde047" : (rhythmAutoPlay ? "#86efac" : "#67e8f9");
      c.font = "900 italic 12.8px 'Plus Jakarta Sans', monospace";
      const tierIcon = rhythmAutoPlay ? "🤖" : (curTier >= 1 ? "⚡" : "🔥");
      c.fillText(`${tierIcon} ${rhythmCombo}× COMBO (${formatMult(curMult)})`, 0, 0);
    } else if (rhythmMisses > 0) {
      c.fillStyle = "#fda4af";
      c.font = "900 11.5px 'Plus Jakarta Sans', monospace";
      c.fillText(`0× COMBO · ×1.0`, 0, 0);
    } else {
      c.fillStyle = "#bae6fd";
      c.font = "800 11.5px 'Plus Jakarta Sans', monospace";
      c.fillText("0× COMBO · ×1.0", 0, 0);
    }
    c.restore();

    // Right: HITS + Auto/Miss indicator!
    c.textAlign = "right"; c.textBaseline = "middle";
    if (rhythmAutoPlay) {
      c.fillStyle = "#4ade80";
      c.font = "900 11.5px 'Plus Jakarta Sans', monospace";
      c.fillText(`AUTO · ★ ${rhythmHits}`, x + w - 14, y + 16);
    } else if (rhythmHits > 0 && rhythmMisses === 0) {
      c.fillStyle = "#4ade80";
      c.font = "900 11.5px 'Plus Jakarta Sans', monospace";
      c.fillText(`★ ${rhythmHits} · NO MISS`, x + w - 14, y + 16);
    } else {
      c.fillStyle = rhythmMisses >= 2 ? "#fda4af" : "#67e8f9";
      c.font = "900 11.5px 'Plus Jakarta Sans', monospace";
      c.fillText(`HITS ${rhythmHits} · MISS ${rhythmMisses}/3`, x + w - 14, y + 16);
    }

    // 3. Highway Track Groove Rail (clipped cleanly inside the deck!)
    c.save();
    c.beginPath(); c.roundRect(x + 8, y + 32, w - 16, h - 39, 11); c.clip();

    // Inner recessed dark lane
    c.fillStyle = "rgba(2, 6, 23, 0.58)";
    c.fillRect(x + 8, y + 32, w - 16, h - 39);

    // Dual neon guide rails
    c.strokeStyle = rhythmAutoPlay ? "rgba(74, 222, 128, 0.30)" : "rgba(103, 232, 249, 0.25)";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(hitX, laneY - 16); c.lineTo(highwayRight + 6, laneY - 16);
    c.moveTo(hitX, laneY + 16); c.lineTo(highwayRight + 6, laneY + 16);
    c.stroke();

    // Center rhythm rail
    c.strokeStyle = rhythmAutoPlay ? "rgba(250, 204, 21, 0.28)" : "rgba(244, 114, 182, 0.26)";
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(hitX, laneY); c.lineTo(highwayRight + 6, laneY); c.stroke();

    if (t <= RHYTHM_END_T + 0.55) {
      // Scrolling 111.008 BPM beat measure ticks!
      const startBeat = Math.max(0, Math.floor((t - T0) / BEAT_SEC));
      for (let b = startBeat; b <= Math.min(160, startBeat + 5); b++) {
        const bt = bTime(b);
        const dtB = bt - t;
        if (dtB < -0.15 || dtB > lookAhead) continue;
        const bx = hitX + (dtB / lookAhead) * highwayW;
        const isBar = (b % 4 === 0);
        c.strokeStyle = isBar ? "rgba(253, 224, 71, 0.36)" : "rgba(148, 163, 184, 0.16)";
        c.lineWidth = isBar ? 2 : 1.2;
        c.beginPath(); c.moveTo(bx, y + 35); c.lineTo(bx, y + h - 9); c.stroke();
      }

      // Target Hit Circle Pad (left side of highway!)
      const padR = 23 + beatPulse * 2.8 + rhythmTapPulse * 5.0;
      const padGrad = c.createRadialGradient(hitX, laneY, 2, hitX, laneY, padR + 8);
      padGrad.addColorStop(0, rhythmAutoPlay ? "rgba(74, 222, 128, 0.55)" : (rhythmMissFlash > 0.2 ? "rgba(251, 113, 133, 0.65)" : (rhythmTapPulse > 0.15 ? "rgba(253, 224, 71, 0.65)" : "rgba(244, 114, 182, 0.36)")));
      padGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.18)");
      padGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      c.fillStyle = padGrad;
      c.beginPath(); c.arc(hitX, laneY, padR + 8, 0, Math.PI * 2); c.fill();

      c.fillStyle = rhythmAutoPlay ? "rgba(22, 101, 52, 0.45)" : (rhythmMissFlash > 0.2 ? "rgba(244, 63, 94, 0.32)" : (rhythmTapPulse > 0.2 ? "rgba(250, 204, 21, 0.28)" : "rgba(15, 23, 42, 0.88)"));
      c.strokeStyle = rhythmAutoPlay ? "#4ade80" : (rhythmMissFlash > 0.2 ? "#fb7185" : (rhythmTapPulse > 0.2 ? "#fde047" : (beatPulse > 0.5 ? "#f472b6" : "#67e8f9")));
      c.lineWidth = 3.2;
      c.beginPath(); c.arc(hitX, laneY, padR, 0, Math.PI * 2); c.fill(); c.stroke();

      // Inner sweet-spot ring
      c.strokeStyle = "rgba(255, 255, 255, 0.50)";
      c.lineWidth = 1.4;
      c.beginPath(); c.arc(hitX, laneY, 15, 0, Math.PI * 2); c.stroke();

      const isHoldingNow = !!(activeHoldNote && activeHoldNote.state === "holding");
      c.fillStyle = isHoldingNow ? "#fde047" : "#ffffff";
      c.font = `900 ${isHoldingNow ? 9.8 : 10.5}px 'Plus Jakarta Sans', sans-serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(isHoldingNow ? "HOLD!" : (rhythmAutoPlay ? "AUTO" : "HIT"), hitX, laneY + 1);

      // Approaching Rhythm Notes (Tap Notes + Neon Sustained HOLD NOTES!) gliding right -> left!
      for (let i = 0; i < RHYTHM_NOTES.length; i++) {
        const rn = RHYTHM_NOTES[i];
        if (rn.state === "hit") continue;

        if (rn.isHold) {
          const dtStart = rn.t - t;
          const dtEnd = rn.endT - t;
          if (dtEnd < -0.14 || dtStart > lookAhead) continue;

          const isHolding = rn.state === "holding";
          const rawHeadX = hitX + (dtStart / lookAhead) * highwayW;
          const headX = isHolding ? hitX : Math.max(hitX - 18, rawHeadX);
          const tailX = hitX + (dtEnd / lookAhead) * highwayW;
          const enterFade = dtStart > lookAhead - 0.25 ? Math.max(0, (lookAhead - dtStart) / 0.25) : 1;
          const pastFade = (!isHolding && dtStart < 0) ? Math.max(0.20, 1 + dtStart / 0.26) : 1;
          const inSweetSpot = isHolding || Math.abs(dtStart) <= 0.125;

          c.save();
          c.globalAlpha = enterFade * pastFade;

          // 1. Glowing Sustained Hold Ribbon Bar spanning [headX .. tailX]
          const barW = Math.max(6, tailX - headX);
          const barH = isHolding ? 23 : 20;
          const barGrad = c.createLinearGradient(headX, laneY, tailX, laneY);
          if (isHolding) {
            barGrad.addColorStop(0, "#fde047");
            barGrad.addColorStop(0.5, "#f472b6");
            barGrad.addColorStop(1, "#a855f7");
          } else {
            barGrad.addColorStop(0, "rgba(232, 121, 249, 0.92)");
            barGrad.addColorStop(0.55, "rgba(168, 85, 247, 0.86)");
            barGrad.addColorStop(1, "rgba(250, 204, 21, 0.92)");
          }
          // Outer neon halo stroke
          c.strokeStyle = isHolding ? "rgba(253, 224, 71, 0.45)" : "rgba(232, 121, 249, 0.30)";
          c.lineWidth = isHolding ? 8 : 5;
          c.beginPath(); c.roundRect(headX, laneY - barH * 0.5, barW, barH, barH * 0.5); c.stroke();

          c.fillStyle = barGrad;
          c.strokeStyle = isHolding ? "#ffffff" : "#fae8ff";
          c.lineWidth = isHolding ? 2.6 : 2.0;
          c.beginPath(); c.roundRect(headX, laneY - barH * 0.5, barW, barH, barH * 0.5); c.fill(); c.stroke();

          // Animated flowing directional chevrons (« « «) inside the Hold Ribbon!
          if (barW > 28) {
            c.save();
            c.beginPath(); c.roundRect(headX + 2, laneY - barH * 0.5 + 2, barW - 4, barH - 4, barH * 0.5); c.clip();
            c.strokeStyle = "rgba(255, 255, 255, 0.78)";
            c.lineWidth = 2.0;
            c.lineCap = "round";
            c.lineJoin = "round";
            const chevStep = 18;
            const shift = ((t * 58) % chevStep);
            for (let cx = headX + 14 - shift; cx < tailX - 10; cx += chevStep) {
              c.beginPath();
              c.moveTo(cx + 4, laneY - 4.5);
              c.lineTo(cx, laneY);
              c.lineTo(cx + 4, laneY + 4.5);
              c.stroke();
            }
            c.restore();
          }

          // 2. Glowing Tail End Cap (◆ diamond) at tailX
          c.fillStyle = "#fde047";
          c.strokeStyle = "#ffffff";
          c.lineWidth = 2.0;
          c.beginPath(); c.arc(tailX, laneY, 10.5, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = "#78350f";
          c.font = "900 10px 'Plus Jakarta Sans', sans-serif";
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText("◆", tailX, laneY + 0.5);

          // 3. Head Hold Orb at headX (blazing electric pulse while being held!)
          const orbR = (isHolding ? 17.5 + Math.sin(t * 28) * 1.8 : 15.8) * (inSweetSpot ? 1.08 : 1);
          c.fillStyle = isHolding ? "rgba(253, 224, 71, 0.38)" : "rgba(232, 121, 249, 0.34)";
          c.beginPath(); c.arc(headX, laneY, orbR + 6, 0, Math.PI * 2); c.fill();

          c.fillStyle = isHolding ? "#fde047" : "#e879f9";
          c.strokeStyle = "#ffffff";
          c.lineWidth = 2.6;
          c.beginPath(); c.arc(headX, laneY, orbR, 0, Math.PI * 2); c.fill(); c.stroke();

          c.fillStyle = isHolding ? "#78350f" : "#1e1b4b";
          c.font = "900 11px 'Plus Jakarta Sans', sans-serif";
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(isHolding ? "⚡" : "HOLD", headX, laneY + 0.5);

          c.restore();
          continue;
        }

        const dtN = rn.t - t;
        if (dtN < -0.24 || dtN > lookAhead) continue;

        const nx = hitX + (dtN / lookAhead) * highwayW;
        const enterFade = dtN > lookAhead - 0.25 ? Math.max(0, (lookAhead - dtN) / 0.25) : 1;
        const pastFade = dtN < 0 ? Math.max(0.12, 1 + dtN / 0.24) : 1;
        const inSweetSpot = Math.abs(dtN) <= 0.115;
        const isStar = rn.kind === "star" || rn.kind === "finale";
        const isAccent = rn.kind === "accent";
        const orbR = (isStar ? 16.5 : (isAccent ? 14 : 12.5)) * (inSweetSpot ? 1.14 : 1);

        c.save();
        c.globalAlpha = enterFade * pastFade;
        if (inSweetSpot || isStar) {
          c.fillStyle = isStar ? "rgba(253, 224, 71, 0.28)" : (isAccent ? "rgba(244, 114, 182, 0.28)" : "rgba(56, 189, 248, 0.26)");
          c.beginPath(); c.arc(nx, laneY, orbR + (inSweetSpot ? 6.5 : 4.2), 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = isStar ? "#facc15" : (isAccent ? "#f472b6" : "#38bdf8");
        c.strokeStyle = "#ffffff";
        c.lineWidth = inSweetSpot ? 2.8 : 2.1;
        c.beginPath(); c.arc(nx, laneY, orbR, 0, Math.PI * 2); c.fill(); c.stroke();

        c.fillStyle = isStar ? "#78350f" : "#0f172a";
        c.font = `900 ${isStar ? 15 : 13}px 'Plus Jakarta Sans', sans-serif`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(isStar ? "★" : (isAccent ? "♪" : "●"), nx, laneY + 0.5);
        c.restore();
      }

      // Expanding hit shockwaves on the Target Hit Circle
      rhythmDeckShockwaves.forEach((sw) => {
        const p = sw.age / sw.maxAge;
        c.save();
        c.globalAlpha = (1 - p) * 0.9;
        c.strokeStyle = sw.color;
        c.lineWidth = 3.5 * (1 - p);
        c.beginPath(); c.arc(hitX, laneY, 22 + p * 34, 0, Math.PI * 2); c.stroke();
        c.restore();
      });
    } else {
      // Rhythm clear summary right as Finale Parade begins!
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = rhythmAutoPlay ? "#4ade80" : "#fde047";
      c.font = "900 italic 15px 'Plus Jakarta Sans', sans-serif";
      c.fillText(`★ RHYTHM CLEAR! ${rhythmHits} HITS · MAX ${rhythmMaxCombo}× ★`, x + w * 0.5, laneY);
    }
    c.restore();

    // 4. Bouncy Judgment Callout floating cleanly ABOVE the stuck top guide bar!
    if (rhythmDeckFeedback) {
      const p = rhythmDeckFeedback.age / rhythmDeckFeedback.maxAge;
      const pop = p < 0.18 ? easeOutBack(p / 0.18) : 1;
      const alpha = p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38);
      c.save();
      c.globalAlpha = alpha;
      c.translate(x + w * 0.38, guideY - 16 - p * 18);
      c.scale(pop, pop);
      c.font = "900 italic 18px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 5; c.strokeStyle = "rgba(2, 6, 23, 0.94)";
      c.strokeText(rhythmDeckFeedback.text, 0, 0);
      c.fillStyle = rhythmDeckFeedback.color;
      c.fillText(rhythmDeckFeedback.text, 0, 0);
      c.restore();
    }

    c.restore();
  }

  function drawKoreanSubtitleRibbon(c, W, H, t, isDay) {
    if (t < 31.2 || t >= PARADE_START_T + 0.75) return;
    const idx = KO_PHRASES.findIndex((q) => t >= q.start - 0.12 && t <= q.end + 0.16);
    if (idx < 0) return;
    const cue = KO_PHRASES[idx];
    const fadeIn = Math.min(1, Math.max(0, (t - (cue.start - 0.12)) / 0.18));
    const fadeOut = Math.min(1, Math.max(0, ((cue.end + 0.16) - t) / 0.18));
    const paradeFade = t >= PARADE_START_T ? Math.max(0, 1 - (t - PARADE_START_T) / 0.75) : 1;
    const alpha = Math.min(fadeIn, fadeOut) * paradeFade;
    if (alpha <= 0.01) return;

    const prog = Math.max(0, Math.min(1, (t - cue.start) / Math.max(0.25, cue.end - cue.start)));
    const koSize = Math.round(Math.min(26, Math.max(20, W * 0.0172)));
    const deck = getRhythmDeckRect(W, H);

    c.save();
    c.globalAlpha = alpha;
    c.font = `800 ${koSize}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
    const koW = c.measureText(`♪  ${cue.ko}  ♪`).width;
    const maxAvailW = Math.max(360, W - deck.right - 56);
    const boxW = Math.min(maxAvailW, Math.max(380, koW + 84));
    const boxH = Math.round(koSize * 2.38);

    // Position cleanly to the right of the Play-Along Rhythm Deck with >= 32px guaranteed gap!
    const idealCenterX = W * 0.62;
    const minCenterX = deck.right + 32 + boxW * 0.5;
    const maxCenterX = W - 24 - boxW * 0.5;
    const centerX = Math.min(maxCenterX, Math.max(minCenterX, idealCenterX));
    const bx = Math.round(centerX - boxW * 0.5);
    const by = H - 66 - boxH + Math.round((1 - fadeIn) * 8);

    c.strokeStyle = isDay ? "rgba(14, 165, 233, 0.22)" : "rgba(56, 189, 248, 0.22)";
    c.lineWidth = 7;
    c.beginPath(); c.roundRect(bx, by, boxW, boxH, 999); c.stroke();

    const bg = c.createLinearGradient(bx, by, bx + boxW, by + boxH);
    if (isDay) {
      bg.addColorStop(0, "rgba(255, 255, 255, 0.94)");
      bg.addColorStop(1, "rgba(224, 242, 254, 0.92)");
    } else {
      bg.addColorStop(0, "rgba(6, 14, 40, 0.88)");
      bg.addColorStop(1, "rgba(26, 14, 58, 0.86)");
    }
    c.fillStyle = bg;
    c.strokeStyle = isDay ? "rgba(14, 165, 233, 0.78)" : "rgba(103, 232, 249, 0.68)";
    c.lineWidth = 2.4;
    c.beginPath(); c.roundRect(bx, by, boxW, boxH, 999); c.fill(); c.stroke();

    // Vibrant 4px karaoke progress bar along bottom inside pill
    const railPad = 32;
    const railW = boxW - railPad * 2;
    c.fillStyle = isDay ? "rgba(14, 165, 233, 0.16)" : "rgba(255, 255, 255, 0.12)";
    c.beginPath(); c.roundRect(bx + railPad, by + boxH - 8, railW, 4, 2); c.fill();

    const pg = c.createLinearGradient(bx + railPad, 0, bx + railPad + railW, 0);
    pg.addColorStop(0, isDay ? "#0284c7" : "#38bdf8");
    pg.addColorStop(0.55, "#f472b6");
    pg.addColorStop(1, "#facc15");
    c.fillStyle = pg;
    c.beginPath(); c.roundRect(bx + railPad, by + boxH - 8, Math.max(4, railW * prog), 4, 2); c.fill();

    c.textAlign = "center"; c.textBaseline = "middle";
    if (!isDay) {
      c.fillStyle = "rgba(2, 6, 23, 0.78)";
      c.fillText(`♪  ${cue.ko}  ♪`, centerX, by + boxH * 0.45 + 2);
    }
    c.fillStyle = isDay ? "#0369a1" : "#f0f9ff";
    c.fillText(`♪  ${cue.ko}  ♪`, centerX, by + boxH * 0.45);
    c.restore();
  }

  function drawBeatEqualizer(c, W, H, curBeat, isDay) {
    if (curBeat < 0.5 || curBeat > 240) return;
    const bars = 28;
    const frac = ((curBeat % 1) + 1) % 1;
    const pulse = Math.pow(1 - frac, 2.2);
    const barW = W / bars;
    c.save();
    for (let i = 0; i < bars; i++) {
      const wave = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.62 + curBeat * 1.15));
      const h = 10 + 28 * wave * (0.45 + 0.55 * pulse);
      c.fillStyle = isDay
        ? (i % 2 === 0 ? "rgba(255, 255, 255, 0.22)" : "rgba(254, 240, 138, 0.24)")
        : (i % 2 === 0 ? "rgba(34, 211, 238, 0.13)" : "rgba(244, 114, 182, 0.13)");
      c.fillRect(i * barW + 4, H - h - 54, barW - 8, h);
    }
    c.restore();
  }

  function drawCharFxParticle(c, p, prog) {
    const fadeIn = Math.min(1, prog / 0.14);
    const fadeOut = prog < 0.62 ? 1 : Math.max(0, 1 - (prog - 0.62) / 0.38);
    const alpha = fadeIn * fadeOut;
    if (alpha <= 0.01) return;

    c.save();
    c.globalAlpha = alpha;
    c.translate(p.x, p.y);
    const sc = p.scale * (0.72 + Math.sin(Math.min(1, prog * 3) * Math.PI * 0.5) * 0.32);
    c.scale(sc, sc);

    if (p.kind === "feather") {
      c.rotate(p.rot + Math.sin(p.age * 7 + p.phase) * 0.45);
      c.fillStyle = p.color; c.strokeStyle = "#111827"; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = p.color2; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.stroke();
    } else if (p.kind === "miniheart") {
      c.rotate(Math.sin(p.age * 5 + p.phase) * 0.24);
      c.fillStyle = p.color; c.strokeStyle = "#831843"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-10, -2, -9, -11, 0, -5); c.bezierCurveTo(9, -11, 10, -2, 0, 6); c.closePath(); c.fill(); c.stroke();
    } else if (p.kind === "note") {
      c.rotate(Math.sin(p.age * 5 + p.phase) * 0.18);
      c.fillStyle = p.color; c.strokeStyle = "#111827"; c.lineWidth = 2;
      c.beginPath(); c.ellipse(-3, 5, 5.5, 4, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = p.color; c.lineWidth = 2.6; c.beginPath(); c.moveTo(1.5, 4); c.lineTo(1.5, -11); c.quadraticCurveTo(9, -10, 9, -3); c.stroke();
    } else if (p.kind === "paw") {
      c.rotate(Math.sin(p.age * 3.5 + p.phase) * 0.22);
      c.fillStyle = p.color; c.strokeStyle = "#1e1b4b"; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 3, 6.2, 4.8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      [[-6, -4], [-2.2, -7.2], [2.2, -7.2], [6, -4]].forEach(([tx, ty]) => {
        c.beginPath(); c.arc(tx, ty, 2.5, 0, Math.PI * 2); c.fill(); c.stroke();
      });
    } else if (p.kind === "star4") {
      c.rotate(p.rot * 0.5);
      const r = 8.5 * (0.85 + Math.sin(p.age * 12 + p.phase) * 0.2);
      c.fillStyle = p.color;
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (Math.PI * k) / 4;
        const rad = k % 2 === 0 ? r : r * 0.34;
        if (k === 0) c.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      c.closePath(); c.fill();
    } else if (p.kind === "puff") {
      const puffScale = 0.6 + prog * 0.9;
      c.scale(puffScale, puffScale);
      c.fillStyle = p.color2;
      c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.arc(-5, 2, 4.8, 0, Math.PI * 2); c.arc(5, 1.5, 5, 0, Math.PI * 2); c.fill();
    } else if (p.kind === "minibutterfly") {
      const flap = Math.abs(Math.cos(p.age * 17 + p.phase));
      const wingW = 3.2 + flap * 7.8;
      c.rotate(Math.sin(p.age * 5 + p.phase) * 0.28);
      c.fillStyle = p.color; c.strokeStyle = "#1e1b4b"; c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(-wingW * 0.65, -2.5, wingW * 0.65, 5.2, -0.3, 0, Math.PI * 2);
      c.ellipse(wingW * 0.65, -2.5, wingW * 0.65, 5.2, 0.3, 0, Math.PI * 2);
      c.fill(); c.stroke();
      c.fillStyle = "#1e1b4b"; c.fillRect(-1.1, -5, 2.2, 10);
    } else if (p.kind === "crown") {
      c.rotate(Math.sin(p.age * 4 + p.phase) * 0.2);
      c.fillStyle = p.color; c.strokeStyle = "#78350f"; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-8, 5); c.lineTo(-9, -4); c.lineTo(-3.5, 0); c.lineTo(0, -7); c.lineTo(3.5, 0); c.lineTo(9, -4); c.lineTo(8, 5); c.closePath(); c.fill(); c.stroke();
    } else if (p.kind === "petal") {
      c.rotate(p.rot + Math.sin(p.age * 6 + p.phase) * 0.6);
      c.fillStyle = p.color;
      c.beginPath(); c.moveTo(0, -7); c.bezierCurveTo(7, -5, 7, 5, 0, 7); c.bezierCurveTo(-5, 4, -5, -4, 0, -7); c.closePath(); c.fill();
    } else if (p.kind === "umbrella") {
      c.rotate(p.rot * 0.6);
      for (let s = 0; s < 8; s++) {
        c.fillStyle = s % 2 === 0 ? "#ef4444" : "#ffffff";
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 7.5, (s * Math.PI) / 4, ((s + 1) * Math.PI) / 4); c.closePath(); c.fill();
      }
      c.strokeStyle = "#111827"; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, 7.5, 0, Math.PI * 2); c.stroke();
    } else if (p.kind === "leaf") {
      c.rotate(p.rot + Math.sin(p.age * 6 + p.phase) * 0.5);
      c.fillStyle = p.color; c.strokeStyle = "#14532d"; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -7.5, 9, 0); c.quadraticCurveTo(0, 7.5, -9, 0); c.closePath(); c.fill(); c.stroke();
    } else if (p.kind === "ring") {
      c.rotate(Math.sin(p.age * 4 + p.phase) * 0.28);
      c.strokeStyle = "#facc15"; c.lineWidth = 3.2; c.beginPath(); c.arc(0, 0, 6.5, 0, Math.PI * 2); c.stroke();
    } else if (p.kind === "crescent") {
      c.rotate(Math.sin(p.age * 4 + p.phase) * 0.32 - 0.3);
      c.fillStyle = p.color; c.strokeStyle = "#78350f"; c.lineWidth = 1.4;
      c.beginPath(); c.arc(0, 0, 7.6, 0.35, Math.PI * 1.65, false); c.quadraticCurveTo(-2.5, 0, Math.cos(0.35) * 7.6, Math.sin(0.35) * 7.6); c.closePath(); c.fill(); c.stroke();
    } else if (p.kind === "diamond") {
      c.rotate(p.rot * 0.5);
      c.fillStyle = p.color; c.strokeStyle = "#92400e"; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(0, -8); c.lineTo(6, 0); c.lineTo(0, 8); c.lineTo(-6, 0); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawHeartsAndFireworks(c, dt) {
    for (let i = wordRipples.length - 1; i >= 0; i--) {
      const r = wordRipples[i];
      r.age += dt;
      if (r.age >= r.maxAge) { wordRipples.splice(i, 1); continue; }
      const p = r.age / r.maxAge;
      const ease = 1 - Math.pow(1 - p, 3);
      c.save();
      c.globalAlpha = (1 - p) * 0.85;
      c.strokeStyle = r.color; c.lineWidth = Math.max(1.2, 3.4 * (1 - p));
      c.beginPath(); c.ellipse(r.x, r.y, 12 + ease * r.maxR, 4 + ease * (r.maxR * 0.28), 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }

    for (let i = chimneyPuffs.length - 1; i >= 0; i--) {
      const cp = chimneyPuffs[i];
      cp.age += dt;
      if (cp.age >= cp.maxAge) { chimneyPuffs.splice(i, 1); continue; }
      const p = cp.age / cp.maxAge;
      cp.x += cp.vx * dt; cp.y += cp.vy * dt;
      c.save(); c.globalAlpha = (1 - p) * 0.72; c.fillStyle = "#ffffff";
      c.beginPath(); c.arc(cp.x, cp.y, cp.r * (0.7 + p * 1.15), 0, Math.PI * 2); c.fill(); c.restore();
    }

    for (let i = charFx.length - 1; i >= 0; i--) {
      const fx = charFx[i];
      fx.age += dt;
      if (fx.age >= fx.maxAge) { charFx.splice(i, 1); continue; }
      const prog = fx.age / fx.maxAge;
      fx.x += (fx.vx + Math.sin(fx.age * 6 + fx.phase) * 18) * dt;
      fx.y += fx.vy * dt;
      fx.vy += (fx.kind === "feather" || fx.kind === "petal" || fx.kind === "minibutterfly" ? 18 : 34) * dt;
      fx.rot += fx.vrot * dt;
      drawCharFxParticle(c, fx, prog);
    }

    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.age += dt;
      if (h.age >= h.maxAge) { hearts.splice(i, 1); continue; }
      const p = h.age / h.maxAge;
      h.x += h.vx * dt; h.y += h.vy * dt;
      const alpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      c.save(); c.globalAlpha = Math.max(0, alpha); c.translate(h.x, h.y);
      if (h.ring && p < 0.55) {
        const rp = p / 0.55, rad = 14 + rp * 34;
        c.fillStyle = "rgba(255, 255, 255, 0.9)";
        for (let k = 0; k < 12; k++) {
          const a = (Math.PI * 2 * k) / 12;
          c.beginPath(); c.arc(Math.cos(a) * rad, Math.sin(a) * rad, 2.3 * (1 - rp * 0.5), 0, Math.PI * 2); c.fill();
        }
      }
      const sc = h.scale * (0.7 + Math.sin(Math.min(1, p * 3) * Math.PI * 0.5) * 0.35);
      c.scale(sc, sc); c.fillStyle = h.color;
      c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-16, -4, -14, -18, 0, -9); c.bezierCurveTo(14, -18, 16, -4, 0, 8); c.closePath(); c.fill();
      c.restore();
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.age += dt;
      if (f.age >= f.maxAge) { fireworks.splice(i, 1); continue; }
      const p = f.age / f.maxAge, ease = 1 - Math.pow(1 - p, 3);
      const alpha = p < 0.65 ? 1 : (1 - (p - 0.65) / 0.35);
      c.save(); c.globalAlpha = Math.max(0, alpha); c.translate(f.x, f.y);
      const rOuter = f.maxR * ease, rMid = rOuter * 0.62;
      for (let k = 0; k < f.petals; k++) {
        c.save(); c.rotate((Math.PI * 2 * k) / f.petals);
        c.fillStyle = f.cOuter || "#67e8f9"; c.beginPath(); c.ellipse(rOuter, 0, 10 * (1 - p * 0.4), 4.2, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = f.cMid || "#fde047"; c.beginPath(); c.ellipse(rMid, 0, 8 * (1 - p * 0.3), 3.6, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      c.fillStyle = f.cCore || "#f472b6"; c.beginPath(); c.arc(0, 0, Math.max(2, rOuter * 0.24 * (1 - p * 0.45)), 0, Math.PI * 2); c.fill();
      c.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.maxAge) { sparks.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt;
      c.save(); c.globalAlpha = 1 - s.age / s.maxAge; c.fillStyle = s.color;
      c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill(); c.restore();
    }

    // Floating Retro Arcade Score Popups ("+100", "+250", "PERFECT! +500", "★ +1UP!")
    for (let i = scorePopups.length - 1; i >= 0; i--) {
      const sp = scorePopups[i];
      sp.age += dt;
      if (sp.age >= sp.maxAge) { scorePopups.splice(i, 1); continue; }
      const p = sp.age / sp.maxAge;
      sp.y += sp.vy * dt * (1 - p * 0.55);
      const pop = p < 0.16 ? easeOutBack(p / 0.16) : 1;
      const alpha = p < 0.65 ? 1 : Math.max(0, 1 - (p - 0.65) / 0.35);
      c.save();
      c.globalAlpha = alpha;
      c.translate(sp.x, sp.y);
      c.scale(pop, pop);
      c.font = `${sp.big ? "900 italic 17px" : "900 13px"} 'Plus Jakarta Sans', monospace`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 4; c.strokeStyle = "rgba(2, 6, 23, 0.92)";
      c.strokeText(sp.text, 0, 0);
      c.fillStyle = sp.color;
      c.fillText(sp.text, 0, 0);
      c.restore();
    }
  }

  function ensureSkyCaches(c, W, H) {
    const key = `${W}x${H}`;
    if (skyCacheKey === key) return;
    skyCacheKey = key;
    cachedNightBg = c.createLinearGradient(0, 0, 0, H);
    cachedNightBg.addColorStop(0, "#020617");
    cachedNightBg.addColorStop(0.45, "#0b1a44");
    cachedNightBg.addColorStop(1, "#0f275c");

    cachedAurora0 = c.createLinearGradient(0, H * 0.08, W, H * 0.28);
    cachedAurora0.addColorStop(0, "rgba(0,0,0,0)");
    cachedAurora0.addColorStop(0.28, "rgba(56, 189, 248, 0.11)");
    cachedAurora0.addColorStop(0.62, "rgba(52, 211, 153, 0.12)");
    cachedAurora0.addColorStop(1, "rgba(0,0,0,0)");

    cachedAurora1 = c.createLinearGradient(0, H * 0.20, W, H * 0.38);
    cachedAurora1.addColorStop(0, "rgba(0,0,0,0)");
    cachedAurora1.addColorStop(0.28, "rgba(232, 121, 249, 0.10)");
    cachedAurora1.addColorStop(0.62, "rgba(129, 140, 248, 0.11)");
    cachedAurora1.addColorStop(1, "rgba(0,0,0,0)");

    cachedDayBg = c.createLinearGradient(0, 0, 0, H);
    cachedDayBg.addColorStop(0, "#38bdf8");
    cachedDayBg.addColorStop(0.55, "#7dd3fc");
    cachedDayBg.addColorStop(1, "#e0f2fe");

    const rayLen = Math.max(W, H) * 0.8;
    cachedSunRayGrad = c.createLinearGradient(0, 0, 0, rayLen);
    cachedSunRayGrad.addColorStop(0, "rgba(255, 255, 255, 0.34)");
    cachedSunRayGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.07)");
    cachedSunRayGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
  }

  function drawNightSky(c, W, H, t) {
    ensureSkyCaches(c, W, H);
    c.fillStyle = cachedNightBg; c.fillRect(0, 0, W, H);

    // Aurora ribbons (cached gradients — zero per-frame allocation)
    c.save();
    for (let a = 0; a < 2; a++) {
      c.fillStyle = a === 0 ? cachedAurora0 : cachedAurora1;
      c.beginPath(); c.moveTo(0, H * (0.16 + a * 0.10));
      for (let x = 0; x <= W; x += 64) c.lineTo(x, H * (0.15 + a * 0.11) + Math.sin(x * 0.004 + t * (0.55 + a * 0.25) + a * 2) * 28);
      for (let x = W; x >= 0; x -= 64) c.lineTo(x, H * (0.24 + a * 0.11) + Math.sin(x * 0.004 + t * (0.55 + a * 0.25) + a * 2 + 0.7) * 24);
      c.closePath(); c.fill();
    }
    c.restore();

    if (t >= 7.5) {
      const mx = W * 0.41, my = H * 0.16;
      const mg = c.createRadialGradient(mx, my, 12, mx, my, 70);
      mg.addColorStop(0, "rgba(254, 249, 195, 0.30)"); mg.addColorStop(1, "rgba(254, 249, 195, 0)");
      c.fillStyle = mg; c.beginPath(); c.arc(mx, my, 70, 0, Math.PI * 2); c.fill();
      c.save();
      c.fillStyle = "#fef08a"; c.beginPath(); c.arc(mx, my, 24, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#061130"; c.beginPath(); c.arc(mx + 10, my - 5, 20, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    STARS.forEach((s) => {
      const sx = ((s.x - t * 0.004 * (0.6 + s.r * 0.3)) % 1 + 1) % 1 * W;
      c.globalAlpha = 0.42 + 0.58 * Math.abs(Math.sin(t * 2.1 + s.twinkle));
      drawStar(c, sx, s.y * H, s.r, s.color, s.cross);
    });
    c.globalAlpha = 1;

    if (t >= 8.5) {
      const cycle = 5.4, local = t % cycle;
      if (local < 0.85) {
        const sp = local / 0.85, idx = Math.floor(t / cycle);
        const startX = W * (0.28 + ((idx * 0.37) % 0.62)), startY = H * (0.06 + ((idx * 0.23) % 0.22));
        const cx = startX - sp * 290, cy = startY + sp * 135;
        c.save(); c.globalAlpha = Math.sin(sp * Math.PI) * 0.9;
        const lg = c.createLinearGradient(cx, cy, cx + 95, cy - 44);
        lg.addColorStop(0, "#ffffff"); lg.addColorStop(0.4, "#67e8f9"); lg.addColorStop(1, "rgba(103,232,249,0)");
        c.strokeStyle = lg; c.lineWidth = 2.6; c.lineCap = "round";
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 95, cy - 44); c.stroke();
        c.fillStyle = "#ffffff"; c.beginPath(); c.arc(cx, cy, 3.2, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }

    if (t >= 30.0) {
      const lAlpha = Math.min(1, (t - 30.0) / 4.0) * 0.50;
      LANTERNS.forEach((lt) => {
        const ly = (((lt.yBase - t * lt.speedY) % 1.15) + 1.15) % 1.15 * H - H * 0.08;
        const lx = lt.x * W + Math.sin(t * 0.9 + lt.sway) * 16;
        c.save(); c.translate(lx, ly); c.scale(lt.scale, lt.scale);
        c.globalAlpha = lAlpha * 0.28; c.fillStyle = lt.color; c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.fill();
        c.globalAlpha = lAlpha; c.fillStyle = lt.color; c.beginPath(); c.roundRect(-6, -8, 12, 16, 4); c.fill();
        c.fillStyle = "#fffbeb"; c.beginPath(); c.arc(0, 2, 3.2, 0, Math.PI * 2); c.fill();
        c.restore();
      });
    }

    if (t >= 14.0) {
      FIREFLIES.forEach((ff) => {
        const fx = (((ff.x - t * 0.015) % 1) + 1) % 1 * W;
        const fy = ff.y * H + Math.sin(t * 2.2 + ff.phase) * 14;
        c.save(); c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * 3.1 + ff.phase));
        c.fillStyle = ff.color; c.beginPath(); c.arc(fx, fy, ff.r, 0, Math.PI * 2); c.fill(); c.restore();
      });
    }

    if (t >= 15.0) drawFloatingPolaroids(c, W, H, t, false);
  }

  function drawDaySky(c, W, H, t) {
    ensureSkyCaches(c, W, H);
    c.fillStyle = cachedDayBg; c.fillRect(0, 0, W, H);

    c.save(); c.globalAlpha = 0.28;
    const rbBands = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#a855f7"];
    const baseR = Math.min(W * 0.56, H * 0.78);
    rbBands.forEach((col, bi) => {
      const r = baseR - bi * 9.5;
      if (r <= 1) return;
      c.strokeStyle = col; c.lineWidth = 10;
      c.beginPath(); c.arc(W * 0.48, H * 0.86, r, Math.PI * 1.06, Math.PI * 1.94); c.stroke();
    });
    c.restore();

    const sunX = W * 0.77, sunY = H * 0.19;
    const rayLen = Math.max(W, H) * 0.8;
    c.save(); c.translate(sunX, sunY); c.rotate(t * 0.16);
    c.fillStyle = cachedSunRayGrad;
    for (let i = 0; i < 14; i++) {
      c.rotate((Math.PI * 2) / 14);
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(-42, rayLen); c.lineTo(42, rayLen); c.lineTo(10, 0); c.closePath(); c.fill();
    }
    c.restore();

    const sg = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 110);
    sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.35, "rgba(254, 249, 195, 0.92)"); sg.addColorStop(1, "rgba(254, 249, 195, 0)");
    c.fillStyle = sg; c.beginPath(); c.arc(sunX, sunY, 110, 0, Math.PI * 2); c.fill();

    DAY_BALLOONS.forEach((db) => {
      const by = (((0.95 - (t - 84) * db.speedY + db.phase * 0.13) % 1.2) + 1.2) % 1.2 * H - H * 0.1;
      const bx = db.x * W + Math.sin(t * 1.4 + db.phase) * 14;
      c.save(); c.globalAlpha = 0.56;
      drawBalloon(c, bx, by, db.r, db.color, db.hi, bx + 2, by + db.r * 2.5);
      c.restore();
    });

    c.save(); c.strokeStyle = "rgba(255, 255, 255, 0.85)"; c.lineWidth = 2.2; c.lineCap = "round";
    SKY_BIRDS.forEach((sb) => {
      const bx = (((sb.x + t * sb.speed) % 1.15) + 1.15) % 1.15 * W - W * 0.08;
      const by = sb.y * H + Math.sin(t * 2.5 + sb.phase) * 8;
      const wing = Math.sin(t * 7 + sb.phase) * 5 * sb.scale, w = 10 * sb.scale;
      c.beginPath(); c.moveTo(bx - w, by - wing); c.quadraticCurveTo(bx - w * 0.4, by - 5, bx, by); c.quadraticCurveTo(bx + w * 0.4, by - 5, bx + w, by - wing); c.stroke();
    });
    c.restore();

    CLOUDS.forEach((cl) => {
      const cx = (((cl.x - t * cl.speed) % 1.25) + 1.25) % 1.25 * W - W * 0.12;
      const cy = cl.y * H, s = cl.scale;
      c.fillStyle = "rgba(255, 255, 255, 0.92)";
      c.beginPath();
      c.arc(cx, cy, 34 * s, 0, Math.PI * 2); c.arc(cx - 28 * s, cy + 10 * s, 26 * s, 0, Math.PI * 2);
      c.arc(cx + 30 * s, cy + 8 * s, 28 * s, 0, Math.PI * 2); c.arc(cx + 6 * s, cy + 14 * s, 26 * s, 0, Math.PI * 2);
      c.fill();
    });

    drawFloatingPolaroids(c, W, H, t, true);

    const hillBaseY = H * 0.77;
    c.fillStyle = "#86efac";
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 40; x += 40) c.lineTo(x, hillBaseY - 36 - Math.sin((x + t * 55) * 0.0045) * 24);
    c.lineTo(W, H); c.closePath(); c.fill();

    c.fillStyle = "#4ade80";
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 40; x += 40) c.lineTo(x, hillBaseY + Math.sin((x + t * 115) * 0.0055) * 16);
    c.lineTo(W, H); c.closePath(); c.fill();

    SUNFLOWERS.forEach((sf) => {
      const sx = (((sf.x - t * 0.085) % 1.25) + 1.25) % 1.25 * W - W * 0.1;
      const sy = hillBaseY + 12 + Math.sin((sx + t * 115) * 0.0055) * 10;
      const sway = Math.sin(t * 4.2 + sf.phase) * 0.16;
      c.save(); c.translate(sx, sy); c.scale(sf.scale, sf.scale);
      c.strokeStyle = "#15803d"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(sway * 18, 6, sway * 24, -10); c.stroke();
      c.translate(sway * 24, -12); c.fillStyle = "#facc15";
      for (let p = 0; p < 8; p++) {
        const a = (Math.PI * 2 * p) / 8 + t * 0.6;
        c.beginPath(); c.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 4.5, 2.5, a, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = "#78350f"; c.beginPath(); c.arc(0, 0, 5.2, 0, Math.PI * 2); c.fill();
      c.restore();
    });

    FLOWERS.forEach((fl) => {
      const fx = (((fl.x - t * 0.11) % 1.2) + 1.2) % 1.2 * W - W * 0.1;
      const fy = hillBaseY + 16 + fl.yOff;
      c.fillStyle = fl.color; c.beginPath(); c.arc(fx, fy, fl.r, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#facc15"; c.beginPath(); c.arc(fx, fy, fl.r * 0.42, 0, Math.PI * 2); c.fill();
    });
  }

  function drawCreditOverlay(c, W, H, t, isDay) {
    if (t >= 9.6 && t <= 13.75) {
      const fadeIn = Math.min(1, (t - 9.6) / 0.45);
      const fadeOut = t > 13.25 ? Math.max(0, 1 - (t - 13.25) / 0.5) : 1;
      c.save(); c.globalAlpha = fadeIn * fadeOut;
      const barY = H * 0.81;
      c.fillStyle = "rgba(4, 7, 18, 0.86)";
      c.beginPath(); c.moveTo(0, barY); c.lineTo(W * 0.64, barY); c.lineTo(W * 0.60, barY + 38); c.lineTo(0, barY + 38); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(W * 0.34, barY + 42); c.lineTo(W, barY + 42); c.lineTo(W, barY + 78); c.lineTo(W * 0.30, barY + 78); c.closePath(); c.fill();
      c.fillStyle = "#f8fafc"; c.font = "700 22px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "right"; c.textBaseline = "middle";
      c.fillText("♪ Dreams of Our Generation", W * 0.57, barY + 19);
      c.fillStyle = "#bae6fd"; c.font = "600 19px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "left";
      c.fillText("2026 Team Flamingo Recap Finale", W * 0.37, barY + 60);
      c.restore();
      return;
    }

    // HIGH-CONTRAST ARCADE "STAGE CLEAR! · FLAMINGO CAFÉ" CREST ABOVE THE CAFÉ ROOF (111.25s – 116.2s)
    // Ultra-legible solid obsidian-navy card with gold header ribbon, bold text & glowing emerald stat pill!
    if (t >= CAFE_DOOR_T && t <= EPILOGUE_START_T) {
      const pop = easeOutBack(Math.min(1, (t - CAFE_DOOR_T) / 0.36));
      const fadeOut = t > EPILOGUE_START_T - 0.42 ? Math.max(0, 1 - (t - (EPILOGUE_START_T - 0.42)) / 0.42) : 1;
      const cafeScale = Math.max(0.78, Math.min(1.04, W / 1380));
      const cafeLeftX = W - 306 * cafeScale - 26;
      const cafeGroundY = H * 0.735;
      const bw = Math.min(468, Math.max(362, 446 * cafeScale));
      const bh = 152;
      const cx = Math.min(W - bw * 0.5 - 16, Math.max(bw * 0.5 + 16, cafeLeftX + 139 * cafeScale));
      const cy = Math.max(122, cafeGroundY - 332 * cafeScale);

      c.save();
      c.globalAlpha = fadeOut;
      c.translate(cx, cy);
      c.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);

      // Deep crisp drop shadow + luminous gold outer aura so white clouds NEVER wash out the card
      c.fillStyle = "rgba(2, 6, 23, 0.52)";
      c.beginPath(); c.roundRect(-bw * 0.5 + 4, -bh * 0.5 + 8, bw, bh, 18); c.fill();

      c.strokeStyle = "rgba(250, 204, 21, 0.42)";
      c.lineWidth = 9;
      c.beginPath(); c.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 18); c.stroke();

      // Solid opaque rich midnight-navy card body
      const cardGrad = c.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
      cardGrad.addColorStop(0, "#0b122e");
      cardGrad.addColorStop(0.55, "#070c22");
      cardGrad.addColorStop(1, "#120c2e");
      c.fillStyle = cardGrad;
      c.strokeStyle = "#fde047";
      c.lineWidth = 3.2;
      c.beginPath(); c.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 18); c.fill(); c.stroke();

      // Vibrant gold-to-pink header ribbon across the top of the card
      const hdrH = 40;
      const hdrGrad = c.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
      hdrGrad.addColorStop(0, "rgba(250, 204, 21, 0.28)");
      hdrGrad.addColorStop(0.5, "rgba(244, 114, 182, 0.30)");
      hdrGrad.addColorStop(1, "rgba(250, 204, 21, 0.28)");
      c.fillStyle = hdrGrad;
      c.beginPath(); c.roundRect(-bw * 0.5 + 2, -bh * 0.5 + 2, bw - 4, hdrH, [15, 15, 0, 0]); c.fill();

      c.strokeStyle = "rgba(253, 224, 71, 0.55)";
      c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-bw * 0.5 + 4, -bh * 0.5 + hdrH + 2); c.lineTo(bw * 0.5 - 4, -bh * 0.5 + hdrH + 2); c.stroke();

      c.textAlign = "center"; c.textBaseline = "middle";
      c.lineJoin = "round";

      // Title
      c.font = `900 italic ${Math.round(Math.min(20, bw * 0.046))}px 'Plus Jakarta Sans', sans-serif`;
      c.lineWidth = 4; c.strokeStyle = "#020617";
      c.strokeText("★ STAGE CLEAR! · FLAMINGO CAFÉ ★", 0, -bh * 0.5 + 23);
      c.fillStyle = "#fef08a";
      c.fillText("★ STAGE CLEAR! · FLAMINGO CAFÉ ★", 0, -bh * 0.5 + 23);

      // Main English thank-you line
      c.font = `900 ${Math.round(Math.min(18.5, bw * 0.043))}px 'Plus Jakarta Sans', sans-serif`;
      c.strokeText("Thank you for an unforgettable 2026!", 0, -8);
      c.fillStyle = "#ffffff";
      c.fillText("Thank you for an unforgettable 2026!", 0, -8);

      // Crisp Korean thank-you line
      c.font = `800 ${Math.round(Math.min(15.5, bw * 0.037))}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
      c.strokeText("2026년 함께해 줘서 고마워요, 영제이! 🦩", 0, 20);
      c.fillStyle = "#7dd3fc";
      c.fillText("2026년 함께해 줘서 고마워요, 영제이! 🦩", 0, 20);

      // High-contrast emerald stat badge pill along the bottom
      const statW = bw - 34;
      const statH = 28;
      const statY = bh * 0.5 - 23;
      c.fillStyle = "rgba(16, 185, 129, 0.20)";
      c.strokeStyle = "#4ade80";
      c.lineWidth = 1.8;
      c.beginPath(); c.roundRect(-statW * 0.5, statY - statH * 0.5, statW, statH, 999); c.fill(); c.stroke();

      c.fillStyle = "#86efac";
      c.font = `900 ${Math.round(Math.min(14, bw * 0.033))}px 'Plus Jakarta Sans', monospace`;
      c.fillText(`SCORE ${formatCompact(gameScore, 7)}  ·  ${SQUAD_DEFS.length}/${SQUAD_DEFS.length}  ·  RANK S+`, 0, statY + 1);
      c.restore();
      return;
    }

    const card = CREDIT_CARDS.find((cd) => t >= cd.start && t <= cd.end);
    if (!card) return;
    const alpha = Math.max(0, Math.min(Math.min(1, (t - card.start) / 0.38), Math.min(1, (card.end - t) / 0.38)));

    c.save();
    c.globalAlpha = alpha;
    const headCol = "#fde047";
    const subCol = "#7dd3fc";
    const textCol = "#ffffff";
    c.lineJoin = "round";
    const drawCrispText = (txt, tx, ty, fillCol) => {
      c.strokeStyle = "rgba(2, 6, 23, 0.94)";
      c.lineWidth = 3.6;
      c.strokeText(txt, tx, ty);
      c.fillStyle = fillCol;
      c.fillText(txt, tx, ty);
    };

    // Frosted high-contrast dark arcade marquee panel behind every credit card so text ALWAYS pops on Night & Rainbow sky!
    const drawCreditPanel = (px, py, pw, ph) => {
      c.save();
      // Deep drop shadow
      c.fillStyle = "rgba(2, 6, 23, 0.56)";
      c.beginPath(); c.roundRect(px + 3, py + 6, pw, ph, 16); c.fill();
      // Opaque dark navy-indigo glass card
      const bg = c.createLinearGradient(px, py, px, py + ph);
      bg.addColorStop(0, isDay ? "rgba(8, 15, 38, 0.92)" : "rgba(7, 11, 28, 0.88)");
      bg.addColorStop(1, isDay ? "rgba(15, 23, 52, 0.90)" : "rgba(14, 15, 40, 0.86)");
      c.fillStyle = bg;
      const borderGrad = c.createLinearGradient(px, py, px + pw, py + ph);
      borderGrad.addColorStop(0, "rgba(103, 232, 249, 0.88)");
      borderGrad.addColorStop(0.5, "rgba(253, 224, 71, 0.82)");
      borderGrad.addColorStop(1, "rgba(244, 114, 182, 0.85)");
      c.strokeStyle = borderGrad;
      c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(px, py, pw, ph, 16); c.fill(); c.stroke();
      // Subtle top inner highlight
      c.strokeStyle = "rgba(255, 255, 255, 0.16)";
      c.lineWidth = 1;
      c.beginPath(); c.roundRect(px + 2, py + 2, pw - 4, ph - 4, 14); c.stroke();
      c.restore();
    };

    const hud = getHudMetrics(W);
    const hudRight = hud.right;
    const isNarrow = W < hudRight + 280;
    const baseFont = Math.round(Math.min(23, Math.max(15.5, W * 0.0165)));
    const headFont = Math.round(Math.min(16.5, Math.max(12.5, W * 0.012)));
    const lineGap = Math.round(baseFont * 1.42);
    const topSafeY = Math.max(60, Math.round(H * 0.082));
    const padX = 22;
    const padY = 14;
    const hdrBandH = Math.round(headFont * 1.55);

    if (card.isTitle) {
      c.font = `800 ${Math.round(baseFont * 1.32)}px 'Plus Jakarta Sans', sans-serif`;
      const w1 = c.measureText(card.heading).width;
      c.font = `700 ${Math.round(baseFont * 0.94)}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
      const w2 = c.measureText(card.lines[0]).width;
      const pw = Math.min(W - 36, Math.max(w1, w2) + padX * 2 + 16);
      const ph = Math.round(baseFont * 3.15) + padY * 2;
      const cx = isNarrow ? W * 0.5 : Math.min(W - pw * 0.5 - 24, Math.max(hudRight + 32 + pw * 0.5, W * 0.67));
      const py = isNarrow ? (hud.py + hud.panelH + 14) : topSafeY;
      drawCreditPanel(cx - pw * 0.5, py, pw, ph);
      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `800 ${Math.round(baseFont * 1.32)}px 'Plus Jakarta Sans', sans-serif`;
      drawCrispText(card.heading, cx, py + padY + baseFont * 0.78, "#ffffff");
      c.font = `700 ${Math.round(baseFont * 0.94)}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
      drawCrispText(card.lines[0], cx, py + padY + baseFont * 2.28, subCol);
    } else if (Array.isArray(card.cols) || card.twoCol) {
      const cols = Array.isArray(card.cols) ? card.cols : [card.left, card.right];
      const maxRows = Math.max(...cols.map((col) => col.length));
      const colFont = maxRows >= 5 ? Math.round(baseFont * 0.88) : Math.round(baseFont * 0.96);
      const colGap = Math.round(colFont * 1.36);
      c.textAlign = "left"; c.textBaseline = "top";
      c.font = `700 ${colFont}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
      const colWidths = cols.map((col) => Math.max(...col.map((ln) => c.measureText(ln).width)));
      const gutter = Math.max(26, Math.round(W * 0.024));
      c.font = `900 ${headFont}px 'Plus Jakarta Sans', sans-serif`;
      const headW = c.measureText(`★ ${card.heading}`).width;
      const contentW = Math.max(headW, colWidths.reduce((a, b) => a + b, 0) + gutter * (cols.length - 1));
      const pw = Math.min(W - (isNarrow ? 28 : hudRight + 40), contentW + padX * 2);
      const ph = padY * 2 + hdrBandH + 8 + maxRows * colGap - Math.round(colGap * 0.22);
      const px = isNarrow
        ? Math.max(14, Math.round((W - pw) * 0.5))
        : Math.max(hudRight + 24, Math.min(W - pw - 22, Math.round(hudRight + (W - hudRight - pw) * 0.52)));
      const py = isNarrow ? (hud.py + hud.panelH + 14) : topSafeY;
      drawCreditPanel(px, py, pw, ph);

      // Header + luminous divider line
      c.font = `900 ${headFont}px 'Plus Jakarta Sans', sans-serif`;
      drawCrispText(`★ ${card.heading}`, px + padX, py + padY, headCol);
      c.strokeStyle = "rgba(125, 211, 252, 0.34)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(px + padX, py + padY + hdrBandH);
      c.lineTo(px + pw - padX, py + padY + hdrBandH);
      c.stroke();

      // Columns (auto-fit horizontally if viewport is narrow)
      const availW = pw - padX * 2;
      const rawW = colWidths.reduce((a, b) => a + b, 0) + gutter * (cols.length - 1);
      const scaleX = rawW > availW ? (availW / rawW) : 1;
      const drawFont = Math.max(12.5, Math.round(colFont * scaleX));
      c.font = `700 ${drawFont}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
      let curX = px + padX;
      cols.forEach((col, cIdx) => {
        col.forEach((ln, rIdx) => {
          drawCrispText(ln, curX, py + padY + hdrBandH + 9 + rIdx * colGap, textCol);
        });
        curX += (colWidths[cIdx] + gutter) * scaleX;
      });
    } else {
      const lineFont = Math.round(baseFont * 0.94);
      const rowGap = Math.round(lineFont * 1.40);
      c.font = `900 ${headFont}px 'Plus Jakarta Sans', sans-serif`;
      const headW = c.measureText(`★ ${card.heading}`).width;
      c.font = `700 ${lineFont}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
      const maxLineW = Math.max(headW, ...card.lines.map((ln) => c.measureText(ln).width));
      const maxAvailW = W - (isNarrow ? 28 : hudRight + 44);
      const fitScale = maxLineW + padX * 2 > maxAvailW ? ((maxAvailW - padX * 2) / maxLineW) : 1;
      const drawFont = Math.max(13, Math.round(lineFont * fitScale));
      const pw = Math.min(maxAvailW, Math.round(maxLineW * fitScale) + padX * 2 + 8);
      const ph = padY * 2 + hdrBandH + 8 + card.lines.length * rowGap - Math.round(rowGap * 0.22);
      const px = isNarrow
        ? Math.max(14, Math.round((W - pw) * 0.5))
        : Math.max(hudRight + 24, Math.min(W - pw - 22, Math.round(hudRight + (W - hudRight - pw) * 0.52)));
      const py = isNarrow ? (hud.py + hud.panelH + 14) : topSafeY;
      drawCreditPanel(px, py, pw, ph);

      c.textAlign = "left"; c.textBaseline = "top";
      c.font = `900 ${headFont}px 'Plus Jakarta Sans', sans-serif`;
      drawCrispText(`★ ${card.heading}`, px + padX, py + padY, headCol);
      c.strokeStyle = "rgba(125, 211, 252, 0.34)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(px + padX, py + padY + hdrBandH);
      c.lineTo(px + pw - padX, py + padY + hdrBandH);
      c.stroke();

      c.font = `700 ${drawFont}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
      card.lines.forEach((ln, idx) => drawCrispText(ln, px + padX, py + padY + hdrBandH + 9 + idx * rowGap, textCol));
    }
    c.restore();
  }

  function drawTitleIntro(c, W, H, t) {
    drawNightSky(c, W, H, t);
    const barH = Math.round(H * 0.11);
    c.fillStyle = "#000000";
    c.fillRect(0, 0, W, barH);
    c.fillRect(0, H - barH, W, barH);

    const heroX = W * 0.22, heroY = H * 0.56 + Math.sin(t * 2.6) * 14;
    const bOffsets = [[-34, -84], [32, -80], [0, -102], [-20, -64], [18, -62], [2, -78]];
    BALLOON_COLORS.forEach((bc, idx) => {
      const [ox, oy] = bOffsets[idx];
      drawBalloon(c, heroX + ox + Math.sin(t * 2.2 + idx) * 3, heroY + oy + Math.cos(t * 2.0 + idx) * 3, 22, bc.fill, bc.hi, heroX + 18, heroY - 26);
    });

    const lead = sprites[0];
    if (lead && lead.img.complete && lead.img.naturalWidth > 0) {
      const drawH = Math.round(Math.min(108, H * 0.13));
      const drawW = Math.round(drawH * (lead.img.naturalWidth / lead.img.naturalHeight));
      c.save(); c.imageSmoothingEnabled = false; c.shadowColor = lead.glow; c.shadowBlur = 18;
      c.drawImage(lead.img, heroX - drawW * 0.5, heroY - drawH * 0.5, drawW, drawH);
      c.restore();
    }

    if (t >= 1.75) {
      const pop = Math.min(1, (t - 1.75) / 0.45);
      const pillW = Math.min(450, W * 0.38), pillH = Math.min(94, H * 0.115);
      c.save(); c.globalAlpha = pop; c.translate(W * 0.58, H * 0.50); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop);
      c.shadowColor = "#22d3ee"; c.shadowBlur = 24;
      c.strokeStyle = "#38bdf8"; c.lineWidth = 4.5;
      c.beginPath(); c.roundRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5); c.stroke();
      c.strokeStyle = "#e0f2fe"; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = "#e0f2fe";
      c.font = `italic 800 ${Math.round(pillH * 0.50)}px 'Georgia', 'Plus Jakarta Sans', serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("Night Walk", 0, -2);
      c.shadowBlur = 10; c.fillStyle = "#fde047";
      c.font = `900 ${Math.round(pillH * 0.17)}px 'Plus Jakarta Sans', monospace`;
      c.fillText("★ STAGE 2026 · TEAM FLAMINGO CREDITS ★", 0, pillH * 0.70);
      c.restore();
    }

    if (t > 6.25) {
      c.fillStyle = `rgba(0,0,0,${Math.min(1, (t - 6.25) / 1.15).toFixed(3)})`;
      c.fillRect(0, 0, W, H);
    }
  }

  function drawRainbowEpilogue(c, W, H, t) {
    c.fillStyle = "#000000"; c.fillRect(0, 0, W, H);
    if (t < EPILOGUE_REVEAL_T) return;

    const pop = Math.min(1, (t - EPILOGUE_REVEAL_T) / 0.28);
    const cardW = Math.min(540, W * 0.44), cardH = Math.round(cardW * 0.62);
    const cx = W * 0.5, cy = H * 0.39;

    c.save(); c.globalAlpha = pop;
    c.save();
    c.beginPath(); c.roundRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 10); c.clip();

    const sky = c.createLinearGradient(0, cy - cardH * 0.5, 0, cy + cardH * 0.5);
    sky.addColorStop(0, "#0ea5e9"); sky.addColorStop(0.65, "#38bdf8"); sky.addColorStop(1, "#bae6fd");
    c.fillStyle = sky; c.fillRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH);

    const bands = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#a855f7"];
    bands.forEach((col, bi) => {
      c.strokeStyle = col; c.lineWidth = Math.max(7, cardH * 0.042);
      c.beginPath(); c.arc(cx + cardW * 0.52, cy + cardH * 0.92, cardW * 0.88 - bi * (cardH * 0.039), Math.PI, Math.PI * 1.65); c.stroke();
    });

    const floatY = Math.sin((t - 117) * 2.2) * 8;
    const hx = cx - cardW * 0.05, hy = cy + cardH * 0.12 + floatY;
    const bouquet = [
      [-46, -98, "#ef4444"], [-22, -110, "#3b82f6"], [4, -114, "#facc15"], [30, -106, "#22c55e"], [50, -92, "#ec4899"],
      [-36, -78, "#22d3ee"], [-12, -88, "#a855f7"], [14, -90, "#f97316"], [38, -78, "#38bdf8"],
      [-24, -64, "#f43f5e"], [0, -70, "#4ade80"], [24, -64, "#fde047"]
    ];
    bouquet.forEach(([ox, oy, fill]) => drawBalloon(c, hx + ox, hy + oy, 15, fill, "rgba(255,255,255,0.65)", hx + 10, hy - 14));

    const lead = sprites[0];
    if (lead && lead.img.complete && lead.img.naturalWidth > 0) {
      const dh = Math.round(cardH * 0.34);
      const dw = Math.round(dh * (lead.img.naturalWidth / lead.img.naturalHeight));
      c.imageSmoothingEnabled = false;
      c.drawImage(lead.img, hx - dw * 0.5, hy - dh * 0.45, dw, dh);
    }

    c.fillStyle = "rgba(255,255,255,0.92)";
    c.beginPath();
    c.arc(cx - cardW * 0.38, cy + cardH * 0.44, 34, 0, Math.PI * 2);
    c.arc(cx - cardW * 0.25, cy + cardH * 0.48, 28, 0, Math.PI * 2);
    c.arc(cx + cardW * 0.36, cy + cardH * 0.46, 36, 0, Math.PI * 2);
    c.fill();
    c.restore();

    c.strokeStyle = "#fde047"; c.lineWidth = 3.2;
    c.beginPath(); c.roundRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 10); c.stroke();

    c.textAlign = "center"; c.textBaseline = "top";
    c.fillStyle = "#fde047";
    c.font = "900 14px 'Plus Jakarta Sans', monospace";
    c.fillText(`★ THANK YOU FOR PLAYING · FINAL SCORE ${formatCompact(gameScore, 7)} · RANK S+ ★`, cx, cy + cardH * 0.5 + 18);

    c.fillStyle = "#ffffff";
    c.font = `800 ${Math.round(Math.min(32, Math.max(21, W * 0.024)))}px 'Plus Jakarta Sans', sans-serif`;
    c.fillText("Let's see what's over the rainbow in 2027! 🌈", cx, cy + cardH * 0.5 + 46);

    c.fillStyle = "#bae6fd";
    c.font = `600 ${Math.round(Math.min(20, Math.max(15, W * 0.015)))}px 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif`;
    c.fillText("2027년 무지개 너머에서 또 만나요, 영제이 & 팀 플라밍고! 🦩✨", cx, cy + cardH * 0.5 + 88);
    c.restore();
  }

  // =========================================================================
  // GRAND FINALE HORIZONTAL-LINE MESSAGE PARADE -> STAND AT END -> SLOW FLY TO CAFÉ
  // Phase A (100.60–101.85): All 11 characters form 11 horizontal lines (1 line each)
  // Phase B (102.00–107.34): One by one fly forward, unfurl personal message, stand at end
  // Hold    (107.34–109.10): All 11 messages & standing characters shine together
  // Phase C (109.10–115.65): One by one fly slowly along curved arc into Flamingo Café!
  // =========================================================================
  function getParadePhase(t) {
    if (t < PARADE_START_T) return "lyrics";
    if (t < PARADE_FORMED_T) return "formation";
    if (t < PARADE_CAFE_START_T) return "messages";
    if (t < EPILOGUE_START_T) return "cafe-fly";
    return "epilogue";
  }

  function drawStar4Sparkle(c, x, y, r, color, rot = 0, alpha = 1) {
    if (alpha <= 0.01 || r <= 0.5) return;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(rot);
    c.fillStyle = color;
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI * k) / 4;
      const rad = k % 2 === 0 ? r : r * 0.28;
      if (k === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawStarCloudPad(c, x, y, w, accent, accent2, t, scale = 1, alpha = 1) {
    if (alpha <= 0.01 || scale <= 0.02) return;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.scale(scale, scale);

    // Soft glowing undercarriage aura
    const g = c.createRadialGradient(0, 2, 2, 0, 2, w * 0.65);
    g.addColorStop(0, accent);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.save();
    c.globalAlpha = alpha * 0.42;
    c.fillStyle = g;
    c.beginPath(); c.ellipse(0, 3, w * 0.64, 14, 0, 0, Math.PI * 2); c.fill();
    c.restore();

    // Cute fluffy pixel-arcade Star-Cloud stepping pad!
    const pg = c.createLinearGradient(0, -8, 0, 10);
    pg.addColorStop(0, "#ffffff");
    pg.addColorStop(0.65, accent2);
    pg.addColorStop(1, accent);
    c.fillStyle = pg;
    c.strokeStyle = "#0f172a";
    c.lineWidth = 2.0;
    c.beginPath();
    c.arc(-w * 0.26, 2, 7.5, Math.PI * 0.5, Math.PI * 1.65);
    c.arc(-w * 0.06, -2.5, 9.5, Math.PI * 1.05, Math.PI * 1.92);
    c.arc(w * 0.16, -1.0, 8.5, Math.PI * 1.15, Math.PI * 2.05);
    c.arc(w * 0.28, 2.5, 6.8, Math.PI * 1.45, Math.PI * 0.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Tiny golden twinkle star pinned to front of cloud pad
    const tw = 0.7 + 0.3 * Math.sin(t * 7.5 + x * 0.04);
    drawStar4Sparkle(c, 0, 2.5, 4.8 * tw, "#fde047", t * 1.8, alpha);
    c.restore();
  }

  function drawCometRibbon(c, pts, accent, accent2, maxWidth, alpha = 1) {
    if (!pts || pts.length < 2 || alpha <= 0.01) return;
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    for (let k = 1; k < pts.length; k++) {
      const f = k / (pts.length - 1); // 0 = tail, 1 = rider head
      const p0 = pts[k - 1];
      const p1 = pts[k];
      // Wide luminous outer ribbon
      c.globalAlpha = alpha * f * f * 0.42;
      c.strokeStyle = accent;
      c.lineWidth = Math.max(2, f * maxWidth * 1.45);
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();

      // Vibrant inner gradient stream
      c.globalAlpha = alpha * f * 0.72;
      c.strokeStyle = accent2;
      c.lineWidth = Math.max(1.4, f * maxWidth * 0.68);
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();

      // Crisp bright white starlight core
      c.globalAlpha = alpha * f * 0.85;
      c.strokeStyle = "#ffffff";
      c.lineWidth = Math.max(0.9, f * maxWidth * 0.24);
      c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
    }
    // Sprinkle mini stardust sparkles along the comet tail
    for (let k = 2; k < pts.length - 1; k += 3) {
      const f = k / (pts.length - 1);
      const off = (k % 2 === 0 ? 1 : -1) * (4 + (1 - f) * 7);
      drawStar4Sparkle(c, pts[k].x, pts[k].y + off, 3.6 + f * 3.0, k % 6 === 2 ? "#fef08a" : "#ffffff", k * 0.7, alpha * f * 0.85);
    }
    c.restore();
  }

  function calcCafeFlightPos(i, u, standX, ly, cafeDoorX, cafeDoorY) {
    const cu = Math.max(0, Math.min(1, u));
    const e = easeInOutCubic(cu);
    const inv = 1 - e;
    const dx = cafeDoorX - standX;
    // Sweeping Star-Road coaster flight through the Twin Sky Star-Gates into the Flamingo Café!
    const laneNorm = (i / Math.max(1, SQUAD_DEFS.length - 1)) - 0.5;
    const p1x = standX + dx * 0.34;
    const p1y = Math.max(66, Math.min(cafeDoorY - 90, ly * 0.48 + (cafeDoorY - 220) * 0.52 - 72 + laneNorm * 64));
    const p2x = standX + dx * 0.70;
    const p2y = Math.max(92, Math.min(cafeDoorY - 38, cafeDoorY - 145 + (i % 2 === 0 ? -42 : 34)));
    let x = inv * inv * inv * standX
      + 3 * inv * inv * e * p1x
      + 3 * inv * e * e * p2x
      + e * e * e * cafeDoorX;
    let y = inv * inv * inv * ly
      + 3 * inv * inv * e * p1y
      + 3 * inv * e * e * p2y
      + e * e * e * (cafeDoorY + 2);

    // Every other rider performs a joyful mid-sky spiral corkscrew; others surf a silky rainbow star-wave!
    if (i % 2 === 0) {
      const loopStart = 0.28, loopEnd = 0.60;
      if (cu >= loopStart && cu <= loopEnd) {
        const lu = (cu - loopStart) / (loopEnd - loopStart);
        const ang = lu * Math.PI * 2;
        const env = Math.sin(lu * Math.PI);
        const rad = 46 * env;
        x += Math.sin(ang) * rad;
        y -= (1 - Math.cos(ang)) * rad * 0.88;
      }
    } else {
      y += Math.sin(cu * Math.PI * 5 + i * 0.9) * 16 * Math.sin(cu * Math.PI);
    }
    return { x, y };
  }

  function drawHotAirBalloon(c, x, y, r, bodyCol, stripeCol, basketCol, t, phase, alpha) {
    if (alpha <= 0.01) return;
    const bob = Math.sin(t * 1.45 + phase) * 8;
    const sway = Math.sin(t * 0.95 + phase) * 0.055;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y + bob);
    c.rotate(sway);

    // Soft pastel glow behind balloon
    const g = c.createRadialGradient(0, -r * 0.2, r * 0.1, 0, -r * 0.2, r * 1.55);
    g.addColorStop(0, "rgba(255, 255, 255, 0.34)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(0, -r * 0.2, r * 1.55, 0, Math.PI * 2); c.fill();

    // Ropes + woven basket
    c.strokeStyle = "rgba(120, 53, 15, 0.72)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-r * 0.24, r * 0.78); c.lineTo(-r * 0.18, r * 1.18);
    c.moveTo(r * 0.24, r * 0.78); c.lineTo(r * 0.18, r * 1.18);
    c.stroke();

    c.fillStyle = basketCol;
    c.strokeStyle = "#451a03";
    c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(-r * 0.24, r * 1.15, r * 0.48, r * 0.34, 4); c.fill(); c.stroke();

    // Balloon envelope
    c.fillStyle = bodyCol;
    c.strokeStyle = "rgba(255, 255, 255, 0.85)";
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(0, -r * 1.05);
    c.bezierCurveTo(r * 1.08, -r * 1.05, r * 0.96, r * 0.35, r * 0.28, r * 0.82);
    c.lineTo(-r * 0.28, r * 0.82);
    c.bezierCurveTo(-r * 0.96, r * 0.35, -r * 1.08, -r * 1.05, 0, -r * 1.05);
    c.closePath();
    c.fill();

    // Center curved festival stripe
    c.fillStyle = stripeCol;
    c.beginPath();
    c.moveTo(0, -r * 1.03);
    c.bezierCurveTo(r * 0.46, -r * 0.72, r * 0.40, r * 0.35, r * 0.12, r * 0.80);
    c.lineTo(-r * 0.12, r * 0.80);
    c.bezierCurveTo(-r * 0.40, r * 0.35, -r * 0.46, -r * 0.72, 0, -r * 1.03);
    c.closePath();
    c.fill();

    // Crisp rim outline + tiny specular highlight
    c.stroke();
    c.fillStyle = "rgba(255, 255, 255, 0.45)";
    c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.14, r * 0.30, -0.35, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawFinaleStarGate(c, x, y, r, t, flashAge, alpha, phase = 0) {
    if (alpha <= 0.01) return;
    const pop = flashAge < 0.48 ? 1 + Math.sin((flashAge / 0.48) * Math.PI) * 0.30 : 1;
    c.save();
    c.translate(x, y);
    c.scale(pop, pop);

    // Radiant prismatic aura halo
    const g = c.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.65);
    g.addColorStop(0, "rgba(254, 240, 138, 0.34)");
    g.addColorStop(0.5, "rgba(244, 114, 182, 0.26)");
    g.addColorStop(0.82, "rgba(56, 189, 248, 0.18)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    c.globalAlpha = alpha * (flashAge < 0.48 ? 1.0 : 0.82);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, r * 1.65, 0, Math.PI * 2); c.fill();

    // Outer dashed orbital ring (rotating counter-clockwise)
    c.save();
    c.rotate(-t * 1.35 + phase);
    c.globalAlpha = alpha * 0.78;
    c.strokeStyle = "#67e8f9";
    c.lineWidth = 2.4;
    c.setLineDash([10, 8]);
    c.beginPath(); c.arc(0, 0, r * 1.18, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();

    // Spinning 5-point crystalline Golden Star Portal!
    c.save();
    c.rotate(t * 1.05 + phase);
    c.globalAlpha = alpha * 0.94;
    drawStarPath(c, 0, 0, r * 1.02, r * 0.56, 5);
    c.strokeStyle = "#fde047";
    c.lineWidth = 4.0;
    c.stroke();

    drawStarPath(c, 0, 0, r * 0.78, r * 0.43, 5);
    c.strokeStyle = "#f472b6";
    c.lineWidth = 2.2;
    c.stroke();
    c.restore();

    // 5 orbiting sparkle gems around the star tips
    for (let k = 0; k < 5; k++) {
      const a = t * 2.1 + phase + (k * Math.PI * 2) / 5;
      drawStar4Sparkle(c, Math.cos(a) * r * 1.14, Math.sin(a) * r * 1.14, k % 2 === 0 ? 7.2 : 5.2, k % 2 === 0 ? "#ffffff" : "#fde047", t * 4 + k, alpha);
    }

    // Starburst shockwave whenever a hero dashes through!
    if (flashAge < 0.48) {
      const fp = flashAge / 0.48;
      c.globalAlpha = alpha * (1 - fp) * 0.90;
      c.strokeStyle = "#ffffff";
      c.lineWidth = 4.5 * (1 - fp);
      drawStarPath(c, 0, 0, r * (1.05 + fp * 1.25), r * (0.58 + fp * 0.70), 5);
      c.stroke();
    }
    c.restore();
  }

  function drawFinaleFestivalSky(c, W, H, t, cafeLeftX, cafeGroundY, cafeScale, skyMagicFade, portalStrength) {
    if (skyMagicFade <= 0.01) return;
    const midX = W * 0.61;

    // 1. Charming Pastel Festival Hot-Air Balloons drifting gracefully across the sunlit sky!
    drawHotAirBalloon(c, W * 0.50, H * 0.24, 24 * cafeScale, "#f472b6", "#fde047", "#d97706", t, 0.4, skyMagicFade * 0.88);
    drawHotAirBalloon(c, W * 0.72, H * 0.20, 18 * cafeScale, "#38bdf8", "#fef08a", "#b45309", t, 2.2, skyMagicFade * 0.78);
    drawHotAirBalloon(c, W * 0.84, H * 0.30, 15 * cafeScale, "#c084fc", "#f9a8d4", "#92400e", t, 4.1, skyMagicFade * 0.70);

    // 2. Shimmering Rainbow Star-Road Skyway with Animated Speed-Chevrons arcing straight to Flamingo Café!
    if (portalStrength > 0.01) {
      const sx0 = W * 0.35, sy0 = H * 0.52;
      const c1x = W * 0.52, c1y = H * 0.14;
      const c2x = W * 0.70, c2y = H * 0.34;
      const sx1 = cafeLeftX + 86 * cafeScale, sy1 = cafeGroundY - 22 * cafeScale;
      const roadColors = [
        "rgba(244, 114, 182, 0.30)",
        "rgba(251, 191, 36, 0.30)",
        "rgba(74, 222, 128, 0.26)",
        "rgba(56, 189, 248, 0.30)",
        "rgba(192, 132, 252, 0.28)"
      ];
      c.save();
      c.globalAlpha = portalStrength * 0.96;
      c.lineCap = "round";
      roadColors.forEach((col, bi) => {
        const off = (bi - 2) * 11.5;
        c.strokeStyle = col;
        c.lineWidth = 10.5;
        c.beginPath();
        c.moveTo(sx0, sy0 + off + Math.sin(t * 2.4 + bi) * 5);
        c.bezierCurveTo(
          c1x, c1y + off + Math.sin(t * 2.9 + bi) * 8,
          c2x, c2y + off + Math.cos(t * 2.5 + bi) * 8,
          sx1, sy1 + off * 0.38
        );
        c.stroke();
      });

      // Flowing glowing golden speed-chevrons (» » ») racing along the Rainbow Star-Road!
      const chevCount = 9;
      for (let k = 0; k < chevCount; k++) {
        const u = ((k / chevCount) + t * 0.42) % 1;
        const inv = 1 - u;
        const px = inv*inv*inv*sx0 + 3*inv*inv*u*c1x + 3*inv*u*u*c2x + u*u*u*sx1;
        const py = inv*inv*inv*sy0 + 3*inv*inv*u*c1y + 3*inv*u*u*c2y + u*u*u*sy1;
        const tx = 3*inv*inv*(c1x - sx0) + 6*inv*u*(c2x - c1x) + 3*u*u*(sx1 - c2x);
        const ty = 3*inv*inv*(c1y - sy0) + 6*inv*u*(c2y - c1y) + 3*u*u*(sy1 - c2y);
        const ang = Math.atan2(ty, tx);
        const fade = Math.sin(u * Math.PI);
        c.save();
        c.translate(px, py);
        c.rotate(ang);
        c.globalAlpha = portalStrength * fade * 0.85;
        c.strokeStyle = k % 2 === 0 ? "#fef08a" : "#ffffff";
        c.lineWidth = 3.0;
        c.beginPath();
        c.moveTo(-7, -10); c.lineTo(5, 0); c.lineTo(-7, 10);
        c.stroke();
        c.restore();
      }
      c.restore();
    }

    // 3. Drifting Pastel Soap Bubbles & Glowing Musical Notes rising across the sunlit sky!
    c.save();
    for (let k = 0; k < 12; k++) {
      const cycle = ((t * (0.14 + (k % 3) * 0.03) + k * 0.17) % 1);
      const bx = W * (0.40 + (k * 0.046) + Math.sin(t * 1.9 + k * 1.3) * 0.024);
      const by = H * (0.92 - cycle * 0.70);
      const bAlpha = Math.sin(cycle * Math.PI) * skyMagicFade * 0.80;
      if (bAlpha <= 0.02) continue;
      c.globalAlpha = bAlpha;
      if (k % 2 === 0) {
        const r = 9 + (k % 3) * 4;
        c.fillStyle = k % 4 === 0 ? "rgba(244, 114, 182, 0.28)" : "rgba(103, 232, 249, 0.28)";
        c.strokeStyle = "rgba(255, 255, 255, 0.78)";
        c.lineWidth = 1.4;
        c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = "rgba(255,255,255,0.88)";
        c.beginPath(); c.arc(bx - r * 0.32, by - r * 0.32, r * 0.22, 0, Math.PI * 2); c.fill();
      } else {
        c.fillStyle = k % 3 === 0 ? "#fde047" : "#f472b6";
        c.font = `900 ${16 + (k % 3) * 4}px 'Plus Jakarta Sans', sans-serif`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(k % 3 === 0 ? "♪" : "♫", bx, by);
      }
    }
    c.restore();

    // 4. Center-Sky Celebratory Star-Stage Finale Banner (with sparkling side stars!)
    const emblemAlpha = Math.min(1, Math.max(0, (t - PARADE_LAUNCH_T) / 1.0)) * skyMagicFade;
    if (emblemAlpha > 0.02) {
      const bobY = Math.sin(t * 3.0) * 4;
      const ex = midX, ey = H * 0.115 + bobY;
      c.save();
      c.globalAlpha = emblemAlpha * 0.96;
      const bg = c.createLinearGradient(ex - 165, ey - 19, ex + 165, ey + 19);
      bg.addColorStop(0, "rgba(30, 27, 75, 0.88)");
      bg.addColorStop(0.5, "rgba(88, 28, 135, 0.86)");
      bg.addColorStop(1, "rgba(30, 27, 75, 0.88)");
      c.fillStyle = bg;
      c.strokeStyle = "#fde047";
      c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(ex - 168, ey - 19, 336, 38, 19); c.fill(); c.stroke();
      drawStar4Sparkle(c, ex - 154, ey, 7.5, "#fde047", t * 2.4, emblemAlpha);
      drawStar4Sparkle(c, ex + 154, ey, 7.5, "#f472b6", -t * 2.4, emblemAlpha);
      c.fillStyle = "#fef08a";
      c.font = "900 13.5px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      const arrived = cafeEnteredSet.size;
      const label = arrived >= sprites.length
        ? `👑 ALL ${sprites.length} FLAMINGO RIDERS HOME! 🦩✨`
        : (arrived > 0
          ? `✨ FLAMINGO CAFÉ FINALE · ${arrived} / ${sprites.length} HOME 🦩`
          : "✨ TEAM FLAMINGO · 2026 STARLIGHT FINALE 🦩");
      c.fillText(label, ex, ey + 0.5);
      c.restore();
    }
  }

  function drawFinaleParade(c, W, H, t, dt, stepPx, baseScreenY) {
    if (cafeBounceAge < 4) cafeBounceAge += dt;

    const cafeScale = Math.max(0.76, Math.min(1.02, W / 1380));
    const cafeEnterP = easeOutCubic(Math.min(1, Math.max(0, (t - PARADE_START_T) / 1.35)));
    const cafeTargetLeftX = W - 306 * cafeScale - 26;
    const cafeLeftX = (W + 52) + (cafeTargetLeftX - (W + 52)) * cafeEnterP;
    const cafeGroundY = H * 0.735;
    const cafeDoorX = cafeLeftX + 86 * cafeScale;
    const cafeDoorY = cafeGroundY - 22 * cafeScale;
    const sceneFadeOut = t > EPILOGUE_START_T - 0.48 ? Math.max(0, (EPILOGUE_START_T - t) / 0.48) : 1;
    const beatFrac = ((((t - T0) / BEAT_SEC) % 1) + 1) % 1;
    const beatHop = Math.pow(Math.sin(beatFrac * Math.PI), 1.4);

    // 0. Open-Sky Festival Rainbow Highway, Bunting, Floating Notes/Bubbles, Bokeh Sparkles & Confetti!
    const skyMagicFade = Math.min(1, Math.max(0, (t - PARADE_START_T - 0.35) / 1.25)) * sceneFadeOut;
    const portalStrength = t >= PARADE_CAFE_START_T - 0.5
      ? Math.min(1, (t - (PARADE_CAFE_START_T - 0.5)) / 0.85) * sceneFadeOut
      : 0;
    drawFinaleFestivalSky(c, W, H, t, cafeLeftX, cafeGroundY, cafeScale, skyMagicFade, portalStrength);

    if (skyMagicFade > 0.01) {
      PARADE_SKY_SPARKLES.forEach((sk) => {
        const pulse = 0.25 + 0.75 * Math.pow(Math.abs(Math.sin(t * sk.speed + sk.phase)), 1.8);
        drawStar4Sparkle(c, sk.x * W, sk.y * H, sk.r * (0.7 + 0.5 * pulse), sk.color, t * 0.8 + sk.phase, skyMagicFade * pulse * 0.85);
      });

      const confettiIntensity = t < PARADE_CAFE_START_T
        ? Math.min(0.68, Math.max(0, (t - PARADE_LAUNCH_T) / 3.8) * 0.68)
        : 0.96;
      if (confettiIntensity > 0.02) {
        c.save();
        PARADE_CONFETTI.forEach((cf) => {
          const dtC = Math.max(0, t - PARADE_LAUNCH_T);
          const cx = (((cf.x + cf.vx * dtC + Math.sin(t * 2.1 + cf.phase) * 0.018) % 1.08) + 1.08) % 1.08 * W - W * 0.04;
          const cy = (((cf.y + cf.vy * dtC) % 1.08) + 1.08) % 1.08 * H - H * 0.04;
          const flip = Math.cos(t * cf.rotSpd + cf.phase);
          c.save();
          c.globalAlpha = confettiIntensity * sceneFadeOut * (0.58 + 0.42 * Math.abs(flip));
          c.translate(cx, cy);
          c.rotate(cf.rot + t * 2.6);
          c.scale(1, Math.max(0.22, Math.abs(flip)));
          c.fillStyle = cf.color;
          c.beginPath();
          c.roundRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h, 2);
          c.fill();
          c.restore();
        });
        c.restore();
      }
    }

    // 0b. Grand Finale Fireworks Show synchronized to the musical outro & 113.2s final boom!
    const fwSchedule = [
      { at: 104.20, x: 0.60, y: 0.26, big: false, cols: ["#f472b6", "#fde047", "#67e8f9"] },
      { at: 105.80, x: 0.68, y: 0.22, big: true,  cols: ["#fde047", "#4ade80", "#f472b6"] },
      { at: 107.40, x: 0.56, y: 0.30, big: false, cols: ["#38bdf8", "#c084fc", "#fef08a"] },
      { at: 108.90, x: 0.64, y: 0.24, big: true,  cols: ["#fb923c", "#f472b6", "#fde047"] },
      { at: 110.10, x: 0.54, y: 0.22, big: true,  cols: ["#67e8f9", "#4ade80", "#ffffff"] },
      { at: 111.10, x: 0.72, y: 0.28, big: true,  cols: ["#fde047", "#e879f9", "#38bdf8"] },
      { at: 112.00, x: 0.58, y: 0.26, big: true,  cols: ["#f472b6", "#fde047", "#4ade80"] },
      { at: 112.75, x: 0.66, y: 0.20, big: true,  cols: ["#38bdf8", "#fb923c", "#fef08a"] },
      { at: 113.25, x: 0.62, y: 0.24, big: true,  cols: ["#fde047", "#f472b6", "#67e8f9"] }
    ];
    fwSchedule.forEach((fw, idx) => {
      if (t >= fw.at && t <= fw.at + 0.65 && !paradeFireworkSet.has(idx)) {
        paradeFireworkSet.add(idx);
        spawnFirework(W * fw.x, H * fw.y, fw.big, fw.cols);
      }
    });

    // 0c. Twin Rotating Crystalline 5-Point Star-Gate Checkpoints along the Rainbow Star-Road!
    const gate1X = W * 0.55;
    const gate1Y = H * 0.34 + Math.sin(t * 2.4) * 7;
    const gate2X = W * 0.70;
    const gate2Y = H * 0.48 + Math.cos(t * 2.6) * 7;
    let gate1Flash = 9, gate2Flash = 9;
    for (let bi = 0; bi < sprites.length; bi++) {
      const tG1 = PARADE_CAFE_START_T + bi * PARADE_CAFE_STEP + PARADE_CAFE_FLY_DUR * 0.36;
      const tG2 = PARADE_CAFE_START_T + bi * PARADE_CAFE_STEP + PARADE_CAFE_FLY_DUR * 0.68;
      if (t >= tG1 && t - tG1 < gate1Flash) gate1Flash = t - tG1;
      if (t >= tG2 && t - tG2 < gate2Flash) gate2Flash = t - tG2;
    }
    if (portalStrength > 0.02) {
      drawFinaleStarGate(c, gate1X, gate1Y, 34 * cafeScale, t, gate1Flash, portalStrength, 0);
      drawFinaleStarGate(c, gate2X, gate2Y, 28 * cafeScale, t, gate2Flash, portalStrength, 1.4);
    }

    // 1. Flamingo Café Warm Golden Welcome Beam + Squash-Hop Bouncing Café + 14-Star Party Arch!
    if (portalStrength > 0.02) {
      c.save();
      c.globalAlpha = portalStrength * (0.28 + 0.12 * Math.sin(t * 5.2));
      const beamGrad = c.createRadialGradient(cafeDoorX, cafeDoorY, 6, cafeDoorX - 180 * cafeScale, cafeDoorY - 50 * cafeScale, 360 * cafeScale);
      beamGrad.addColorStop(0, "rgba(254, 240, 138, 0.92)");
      beamGrad.addColorStop(0.45, "rgba(244, 114, 182, 0.32)");
      beamGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
      c.fillStyle = beamGrad;
      c.beginPath();
      c.moveTo(cafeDoorX, cafeDoorY - 26 * cafeScale);
      c.lineTo(cafeDoorX - 340 * cafeScale, cafeDoorY - 195 * cafeScale);
      c.lineTo(cafeDoorX - 340 * cafeScale, cafeDoorY + 75 * cafeScale);
      c.lineTo(cafeDoorX, cafeDoorY + 14 * cafeScale);
      c.closePath();
      c.fill();
      c.restore();
    }

    // Cute Nintendo squash-and-stretch welcome hop on the Flamingo Café whenever a rider enters!
    const bVal = cafeBounceAge < 0.55 ? Math.exp(-cafeBounceAge * 6.5) * Math.sin(cafeBounceAge * 26) : 0;
    const cafeSx = 1 + bVal * 0.065;
    const cafeSy = 1 - bVal * 0.060;
    c.save();
    c.globalAlpha = sceneFadeOut;
    c.translate(cafeLeftX + 139 * cafeScale, cafeGroundY);
    c.scale(cafeSx, cafeSy);
    drawFlamingoCafe(c, -139 * cafeScale, 0, cafeScale, t);
    c.restore();

    // Pulsing Golden Welcome Portal Ring right over the open Café doorway during Phase C!
    if (portalStrength > 0.02) {
      for (let r = 0; r < 2; r++) {
        const rp = ((t * 1.15 + r * 0.5) % 1);
        c.save();
        c.globalAlpha = portalStrength * (1 - rp) * 0.72;
        c.strokeStyle = r === 0 ? "#fde047" : "#f472b6";
        c.lineWidth = 3.2 * (1 - rp * 0.5);
        c.beginPath();
        c.ellipse(cafeDoorX, cafeDoorY - 12 * cafeScale, (16 + rp * 34) * cafeScale, (22 + rp * 44) * cafeScale, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }

    // 11-Star Party Constellation Arch over the Flamingo Café roof (lights up 1..11 as each member enters!)
    if (cafeEnterP > 0.7) {
      const archCenterX = cafeLeftX + 139 * cafeScale;
      const archCenterY = cafeGroundY - 124 * cafeScale;
      const archRx = 148 * cafeScale;
      const archRy = 114 * cafeScale;
      const archFade = Math.min(1, (cafeEnterP - 0.7) / 0.3) * sceneFadeOut;
      c.save();
      // Subtle dashed golden constellation curve connecting the 11 stars
      c.globalAlpha = archFade * 0.34;
      c.strokeStyle = "#fef08a";
      c.lineWidth = 1.6;
      c.setLineDash([4, 6]);
      c.beginPath();
      c.ellipse(archCenterX, archCenterY, archRx, archRy, 0, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
      c.setLineDash([]);

      for (let si = 0; si < sprites.length; si++) {
        const ang = Math.PI * (1.08 + (si / Math.max(1, sprites.length - 1)) * 0.84);
        const sx = archCenterX + Math.cos(ang) * archRx;
        const sy = archCenterY + Math.sin(ang) * archRy;
        const lit = cafeEnteredSet.has(si);
        const sp = sprites[si];
        if (lit) {
          const pulse = 1 + 0.18 * Math.sin(t * 7 + si);
          c.save();
          c.globalAlpha = archFade * 0.50;
          c.fillStyle = sp.accent;
          c.beginPath(); c.arc(sx, sy, 13 * cafeScale * pulse, 0, Math.PI * 2); c.fill();
          c.restore();
          drawStar4Sparkle(c, sx, sy, 11.5 * cafeScale * pulse, sp.accent, t * 1.4 + si, archFade);
          drawStar4Sparkle(c, sx, sy, 6.2 * cafeScale * pulse, "#ffffff", -t * 2.0 + si, archFade);
        } else {
          drawStar4Sparkle(c, sx, sy, 6.2 * cafeScale, "rgba(255, 255, 255, 0.58)", 0, archFade * 0.65);
        }
      }
      c.restore();
    }

    // Gentle chimney smoke puffs (shifted cleanly to new EPILOGUE_START_T!)
    if (t - lastChimneySpawn > 0.28 && t < EPILOGUE_START_T - 0.4) {
      lastChimneySpawn = t;
      chimneyPuffs.push({
        x: cafeLeftX + 212 * cafeScale,
        y: cafeGroundY - 174 * cafeScale,
        vx: -14 - Math.random() * 14, vy: -32 - Math.random() * 16,
        r: 7 + Math.random() * 5, age: 0, maxAge: 1.85
      });
    }

    // Cute white puppy welcomes everyone at the Café doorway right as the parade starts!
    const dogStart = PARADE_START_T + 0.45, dogEnd = PARADE_START_T + 3.15;
    if (t >= dogStart && t <= dogEnd) {
      const dp = Math.min(1, (t - dogStart) / (dogEnd - dogStart));
      const dogX = (cafeLeftX - 110) + (cafeDoorX - (cafeLeftX - 110)) * easeOutCubic(dp);
      const dogFade = dp > 0.85 ? Math.max(0, (1 - dp) / 0.15) : 1;
      c.save();
      c.globalAlpha = dogFade;
      drawWhiteDog(c, dogX, cafeGroundY - 4 * cafeScale, t * 2.2, 0.96 * cafeScale);
      c.restore();
    }

    // 2. Compute 12 graceful flowing horizontal lanes (1 dedicated horizontal row per character + subtle wave cascade!)
    const laneCount = Math.max(2, sprites.length);
    const topY = Math.max(46, H * 0.060);
    const bottomY = H - 86;
    const laneStep = (bottomY - topY) / (laneCount - 1);
    const laneYFor = (i) => topY + i * laneStep;
    const paradeSpriteH = Math.round(Math.min(70, Math.max(48, laneStep * 1.06)));
    const basePillLeft = Math.max(22, W * 0.018);
    const maxWaveShift = Math.round(Math.min(68, W * 0.048));
    const maxPillRight = Math.max(basePillLeft + 310, cafeTargetLeftX - 96);
    const pillH = Math.round(Math.min(36, Math.max(26, laneStep * 0.56)));
    const baseMsgFont = Math.round(Math.min(14.6, Math.max(11.2, laneStep * 0.224)));

    // Deterministic straight-line start positions at t = PARADE_START_T so Phase A lift-off is 100% seamless!
    const { spriteBaseH: runSpriteH, runLineY: paradeOrigRunY } = getStraightRunMetrics(W, H, PARADE_START_T);

    // Pre-measure every row's holographic sky-ribbon banner ONCE per (W, H) — ZERO measureText per frame!
    const pKey = `${W}x${H}x${sprites.length}`;
    if (paradeLayoutKey !== pKey || !cachedParadeLayouts) {
      paradeLayoutKey = pKey;
      cachedParadeLayouts = sprites.map((sp, i) => {
        const waveX = Math.round(Math.sin((i / (laneCount - 1)) * Math.PI) * maxWaveShift);
        const pillLeft = basePillLeft + waveX;
        const laneStartX = pillLeft + 22;
        const maxPillW = Math.max(240, maxPillRight - pillLeft);

        let fontPx = baseMsgFont;
        const badgeFontPx = Math.max(10.5, fontPx - 1);
        c.font = `900 ${badgeFontPx}px 'Plus Jakarta Sans', sans-serif`;
        const nameTextW = c.measureText(sp.name).width;
        const badgeW = Math.round(Math.max(88, nameTextW + 34));

        c.font = `700 ${fontPx}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
        let msgW = c.measureText(sp.msg).width;
        let pillW = badgeW + 14 + msgW + 24;
        if (pillW > maxPillW) {
          const shrink = Math.max(0.75, (maxPillW - badgeW - 38) / Math.max(1, msgW));
          fontPx = Math.max(10.5, +(fontPx * shrink).toFixed(1));
          c.font = `700 ${fontPx}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
          msgW = c.measureText(sp.msg).width;
          pillW = Math.min(maxPillW, Math.round(badgeW + 14 + msgW + 24));
        } else {
          pillW = Math.round(pillW);
        }

        const ly = laneYFor(i);
        const standX = pillLeft + pillW + 38;

        // Pre-bake the full static holographic banner + swallowtail + 3D name badge + text ONCE onto an offscreen canvas!
        // Cuts Finale Parade frame rendering work by ~85% for locked 60-144fps buttery smoothness!
        const padL = 16, padR = 14, padY = 8;
        const bcW = pillW + padL + padR;
        const bcH = pillH + padY * 2;
        const cardCanvas = document.createElement("canvas");
        cardCanvas.width = Math.ceil(bcW * cachedCanvasDpr);
        cardCanvas.height = Math.ceil(bcH * cachedCanvasDpr);
        const bc = cardCanvas.getContext("2d");
        bc.setTransform(cachedCanvasDpr, 0, 0, cachedCanvasDpr, 0, 0);

        const ox = padL, oy = padY, midY = oy + pillH * 0.5;
        // Left swallowtail pennant ribbon tab
        bc.fillStyle = sp.accent;
        bc.beginPath();
        bc.moveTo(ox + 10, oy + 5);
        bc.lineTo(ox - 11, oy + 5);
        bc.lineTo(ox - 4, midY);
        bc.lineTo(ox - 11, oy + pillH - 5);
        bc.lineTo(ox + 10, oy + pillH - 5);
        bc.closePath();
        bc.fill();

        // Outer neon halo stroke + rich glass gradient body + dual-color neon border
        bc.strokeStyle = sp.glow;
        bc.lineWidth = 6.0;
        bc.beginPath(); bc.roundRect(ox, oy, pillW, pillH, 12); bc.stroke();

        const pBg = bc.createLinearGradient(ox, oy, ox + pillW, oy + pillH);
        pBg.addColorStop(0, "rgba(11, 18, 48, 0.92)");
        pBg.addColorStop(0.55, "rgba(28, 20, 70, 0.89)");
        pBg.addColorStop(1, "rgba(12, 24, 58, 0.90)");
        const borderGrad = bc.createLinearGradient(ox, oy, ox + pillW, oy);
        borderGrad.addColorStop(0, sp.accent);
        borderGrad.addColorStop(0.5, sp.accent2);
        borderGrad.addColorStop(0.85, "#ffffff");
        borderGrad.addColorStop(1, sp.accent);

        bc.fillStyle = pBg;
        bc.strokeStyle = borderGrad;
        bc.lineWidth = 2.2;
        bc.beginPath(); bc.roundRect(ox, oy, pillW, pillH, 12); bc.fill(); bc.stroke();

        // Inner top glass specular rim
        bc.save();
        bc.beginPath(); bc.roundRect(ox + 1.5, oy + 1.5, pillW - 3, pillH - 3, 10.5); bc.clip();
        const topSheen = bc.createLinearGradient(0, oy, 0, oy + pillH * 0.52);
        topSheen.addColorStop(0, "rgba(255, 255, 255, 0.20)");
        topSheen.addColorStop(1, "rgba(255, 255, 255, 0)");
        bc.fillStyle = topSheen;
        bc.fillRect(ox, oy, pillW, pillH * 0.52);
        bc.restore();

        // 3D-beveled colored Name Crest Badge
        const badgePad = 4;
        const badgeH = pillH - badgePad * 2;
        const badgeGrad = bc.createLinearGradient(ox + badgePad, oy + badgePad, ox + badgePad, oy + badgePad + badgeH);
        badgeGrad.addColorStop(0, sp.accent2);
        badgeGrad.addColorStop(0.35, sp.accent);
        badgeGrad.addColorStop(1, sp.accent);
        bc.fillStyle = badgeGrad;
        bc.beginPath(); bc.roundRect(ox + badgePad, oy + badgePad, badgeW, badgeH, 8.5); bc.fill();

        const starCol = sp.accent === "#f43f5e" ? "#fef08a" : "#ffffff";
        drawStar4Sparkle(bc, ox + badgePad + 11, midY, 4.4, starCol, 0.3, 0.95);

        bc.fillStyle = sp.accent === "#f43f5e" ? "#ffffff" : "#0b1224";
        bc.font = `900 ${badgeFontPx}px 'Plus Jakarta Sans', sans-serif`;
        bc.textAlign = "center"; bc.textBaseline = "middle";
        bc.fillText(sp.name, ox + badgePad + 8 + (badgeW - 8) * 0.5, midY + 0.5);

        // Heartfelt personal 2026 message text
        bc.fillStyle = "#f8fafc";
        bc.font = `700 ${fontPx}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
        bc.textAlign = "left"; bc.textBaseline = "middle";
        bc.fillText(sp.msg, ox + badgePad + badgeW + 12, midY + 0.5);

        return { i, sp, ly, pillLeft, laneStartX, fontPx, badgeFontPx, badgeW, pillW, standX, cardCanvas, bcW, bcH, padL, padY };
      });
    }
    const rowLayouts = cachedParadeLayouts;

    // Luminous star-stream horizontal flight lanes before each rider launches!
    rowLayouts.forEach(({ i, sp, ly, laneStartX, standX }) => {
      const tLaunch = PARADE_LAUNCH_T + i * PARADE_LAUNCH_STEP;
      const laneAlpha = t < tLaunch
        ? Math.min(1, (t - PARADE_START_T) / 0.75) * 0.44
        : Math.max(0, 1 - (t - tLaunch) / 0.55) * 0.44;
      if (laneAlpha <= 0.01) return;

      c.save();
      c.globalAlpha = laneAlpha * sceneFadeOut;
      const lg = c.createLinearGradient(laneStartX, ly, standX, ly);
      lg.addColorStop(0, sp.accent);
      lg.addColorStop(0.65, sp.accent2);
      lg.addColorStop(1, "rgba(255, 255, 255, 0)");
      c.strokeStyle = lg;
      c.lineWidth = 3.0;
      c.beginPath();
      c.moveTo(laneStartX, ly);
      c.lineTo(standX, ly);
      c.stroke();

      // Gliding starlight motes streaming along each waiting horizontal lane
      for (let m = 0; m < 4; m++) {
        const mf = (((t * 0.85 + m * 0.25 + i * 0.13) % 1) + 1) % 1;
        const mx = laneStartX + (standX - laneStartX) * mf;
        drawStar4Sparkle(c, mx, ly, 4.2 * (1 - mf * 0.5), "#ffffff", t * 3 + m, laneAlpha * sceneFadeOut * (1 - mf));
      }

      // Charging golden launch halo pulsing right before this rider's turn!
      const timeToLaunch = tLaunch - t;
      if (timeToLaunch > 0 && timeToLaunch < 0.75) {
        const ch = 1 - timeToLaunch / 0.75;
        c.strokeStyle = "#fde047";
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(laneStartX, ly, 16 + (1 - ch) * 20, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    });

    // Ambient particle throttle for flying & dancing characters
    ambientAcc += dt;
    const emitParadeFx = ambientAcc >= 0.085;
    if (emitParadeFx) ambientAcc = 0;

    const kMap = {
      flamingo: "miniheart", bluebird: "note", cat: "paw", dog: "star4",
      butterfly: "minibutterfly", princess: "crown", shepherd: "umbrella",
      hobbit: "leaf", moon: "crescent", sparkle: "diamond", tiger: "paw", redpanda: "paw", sloth: "diamond", dragon: "star4", wolf: "paw"
    };

    const drawRidersLater = [];

    // 3. Draw every row's shimmering holographic arcade ribbon banner & compute animated character poses!
    rowLayouts.forEach((row) => {
      const { i, sp, ly, pillLeft, laneStartX, fontPx, badgeFontPx, badgeW, pillW, standX } = row;
      const tLaunch = PARADE_LAUNCH_T + i * PARADE_LAUNCH_STEP;
      const tArriveMsg = tLaunch + PARADE_FLY_MSG_DUR;
      const tCafeStart = PARADE_CAFE_START_T + i * PARADE_CAFE_STEP;
      const tCafeEnd = tCafeStart + PARADE_CAFE_FLY_DUR;

      let rx = laneStartX;
      let ry = ly;
      let lean = 0;
      let spin = 0;
      let scaleX = 1, scaleY = 1;
      let charAlpha = 1;
      let isVisibleChar = true;
      let revealRightX = pillLeft - 10;
      let pillAlpha = 0;
      let bannerPopScaleY = 1;
      let showSkywriterFlare = false;
      let showPointer = false;
      let padScale = 0;
      let padAlpha = 0;
      let cometPts = null;
      let ghostClones = null;

      if (t < PARADE_FORMED_T) {
        // PHASE A: Spinning barrel-roll swoop with comet trail from straight running track into horizontal lane i!
        const u = easeInOutCubic((t - PARADE_START_T) / (PARADE_FORMED_T - PARADE_START_T));
        const origX = getRunnerSlotX(i, W, H, PARADE_START_T);
        const origY = paradeOrigRunY - Math.round(runSpriteH * sp.scale * 0.52);
        rx = origX + (laneStartX - origX) * u;
        ry = origY + (ly - origY) * u - Math.sin(u * Math.PI) * 34;
        spin = u * Math.PI * 2;
        // Sample graceful formation comet trail
        cometPts = [];
        for (let s = 10; s >= 0; s--) {
          const su = easeInOutCubic(Math.max(0, (t - s * 0.032 - PARADE_START_T) / (PARADE_FORMED_T - PARADE_START_T)));
          cometPts.push({
            x: origX + (laneStartX - origX) * su,
            y: origY + (ly - origY) * su - Math.sin(su * Math.PI) * 34
          });
        }
      } else if (t < tLaunch) {
        // Hovering eagerly in 12-row wave formation, pulsing on beat before takeoff!
        const timeToLaunch = tLaunch - t;
        const crouch = timeToLaunch < 0.22 ? Math.sin((1 - timeToLaunch / 0.22) * Math.PI) : 0;
        rx = laneStartX - crouch * 6;
        ry = ly - beatHop * 4 + Math.sin(t * 4.4 + i * 0.7) * 2.2;
        scaleX = 1 + crouch * 0.14;
        scaleY = 1 - crouch * 0.12;
      } else if (t < tArriveMsg) {
        // PHASE B: Supersonic Comet-Dash Unfurl — paints the glowing message banner behind them!
        const u = (t - tLaunch) / PARADE_FLY_MSG_DUR;
        const e = easeOutCubic(u);
        rx = laneStartX + (standX - laneStartX) * e;
        ry = ly - Math.sin(u * Math.PI) * 14;
        lean = 0.18 * Math.sin(u * Math.PI);
        scaleX = 1 + 0.14 * Math.sin(u * Math.PI);
        scaleY = 1 - 0.10 * Math.sin(u * Math.PI);
        revealRightX = Math.min(pillLeft + pillW, rx - 14);
        pillAlpha = Math.min(1, u * 4.0);
        showSkywriterFlare = u < 0.96;

        // Tapered horizontal speed comet trail + 2 glowing afterimage clones!
        cometPts = [];
        for (let s = 10; s >= 0; s--) {
          const su = Math.max(0, u - s * 0.045);
          const se = easeOutCubic(su);
          cometPts.push({
            x: laneStartX + (standX - laneStartX) * se,
            y: ly - Math.sin(su * Math.PI) * 14
          });
        }
        ghostClones = [0.06, 0.12].map((lag, gi) => {
          const gu = Math.max(0, u - lag);
          const ge = easeOutCubic(gu);
          return {
            x: laneStartX + (standX - laneStartX) * ge,
            y: ly - Math.sin(gu * Math.PI) * 14,
            alpha: gi === 0 ? 0.34 : 0.18
          };
        });

        if (!paradeLaunchedSet.has(i)) {
          paradeLaunchedSet.add(i);
          spawnWordRipple(laneStartX, ly, sp.accent, 48);
          spawnRiderWordFx(sp, laneStartX, ly + 22, true, false);
        }
        if (emitParadeFx && charFx.length < 340) {
          charFx.push({
            kind: kMap[sp.fx] || "star4",
            x: rx - 18, y: ry + (Math.random() - 0.5) * 16,
            vx: -62 - Math.random() * 34, vy: (Math.random() - 0.5) * 32,
            age: 0, maxAge: 0.72, scale: 0.74,
            rot: Math.random() * 6.28, vrot: 3.4, phase: Math.random() * 6.28,
            color: sp.accent, color2: sp.accent2
          });
        }
      } else if (t < tCafeStart) {
        // STANDING PROUDLY ON A GLOWING STAR-CLOUD PAD AT THE END OF THEIR MESSAGE — DANCING ON BEAT!
        const settleAge = t - tArriveMsg;
        if (!paradeArrivedMsgSet.has(i)) {
          paradeArrivedMsgSet.add(i);
          spawnWordRipple(standX, ly + 14, sp.accent2, 54);
          spawnStepSparks(standX, ly + 8, 12, sp.accent);
        }

        // Celebratory 360° victory landing flip during first 0.28s, then lively beat-synced dance on their Star-Cloud pad!
        if (settleAge < 0.28) {
          const fu = settleAge / 0.28;
          spin = fu * Math.PI * 2;
          rx = standX;
          ry = ly - Math.sin(fu * Math.PI) * 20;
          bannerPopScaleY = 1 + Math.sin(fu * Math.PI) * 0.14;
        } else {
          const hop = beatHop * 6.5;
          rx = standX;
          ry = ly - hop;
          scaleX = 1 - beatHop * 0.055;
          scaleY = 1 + beatHop * 0.065;
          lean = Math.sin(t * 5.2 + i * 1.1) * 0.055;
        }
        revealRightX = pillLeft + pillW + 4;
        pillAlpha = 1;
        showPointer = true;
        padScale = settleAge < 0.32 ? easeOutBack(settleAge / 0.32) : 1;
        padAlpha = 1;

        // Gentle orbiting signature sparkle around standing heroes
        if (emitParadeFx && charFx.length < 340 && Math.random() < 0.22) {
          charFx.push({
            kind: kMap[sp.fx] || "star4",
            x: rx + (Math.random() - 0.5) * 26, y: ry - 10 + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 20, vy: -24 - Math.random() * 18,
            age: 0, maxAge: 0.72, scale: 0.58,
            rot: Math.random() * 6.28, vrot: 2.2, phase: Math.random() * 6.28,
            color: sp.accent, color2: sp.accent2
          });
        }
      } else if (t < tCafeEnd) {
        // PHASE C: One by one, soaring SLOWLY along dramatic rainbow S-curves with lush comet trails & mid-air twirl!
        const u = (t - tCafeStart) / PARADE_CAFE_FLY_DUR;
        const pos = calcCafeFlightPos(i, u, standX, ly, cafeDoorX, cafeDoorY);
        rx = pos.x;
        ry = pos.y;

        if (!paradeCafeLaunchSet.has(i)) {
          paradeCafeLaunchSet.add(i);
          spawnWordRipple(standX, ly + 10, "#fde047", 56);
          spawnRiderWordFx(sp, standX, ly + 16, true, false);
        }

        // Fade out the Star-Cloud pad gracefully on takeoff
        if (u < 0.16) {
          padScale = 1 + u * 2.2;
          padAlpha = Math.max(0, 1 - u / 0.16);
        }

        // Dreamy celebratory 360° mid-flight twirl + dynamic Hero Camera Zoom across the open center sky!
        const heroZoom = 1 + Math.sin(u * Math.PI) * 0.24;
        if (u >= 0.34 && u <= 0.66) {
          const tu = (u - 0.34) / 0.32;
          spin = easeInOutCubic(tu) * Math.PI * 2;
        } else {
          lean = 0.16 * Math.sin(u * Math.PI);
        }
        scaleX = heroZoom;
        scaleY = heroZoom;

        // Sample 22 points backward along exact flight curve -> lush prismatic comet ribbon!
        cometPts = [];
        for (let s = 22; s >= 0; s--) {
          const su = Math.max(0, u - s * 0.015);
          cometPts.push(calcCafeFlightPos(i, su, standX, ly, cafeDoorX, cafeDoorY));
        }

        // 3 vibrant afterimage shimmers trailing behind
        ghostClones = [0.025, 0.052, 0.082].map((lag, gi) => {
          const gp = calcCafeFlightPos(i, Math.max(0, u - lag), standX, ly, cafeDoorX, cafeDoorY);
          return { x: gp.x, y: gp.y, alpha: gi === 0 ? 0.34 : (gi === 1 ? 0.20 : 0.10) };
        });

        // Smooth shrink & warm glow absorption entering the Café doorway
        if (u > 0.84) {
          const df = Math.max(0, (1 - u) / 0.16);
          charAlpha = df;
          scaleX = (0.55 + 0.45 * df) * heroZoom;
          scaleY = (0.55 + 0.45 * df) * heroZoom;
        }
        revealRightX = pillLeft + pillW + 4;
        pillAlpha = 0.78 + 0.22 * Math.max(0, 1 - u * 1.3);

        if (emitParadeFx && charFx.length < 360 && u < 0.88) {
          charFx.push({
            kind: kMap[sp.fx] || "star4",
            x: rx - 10, y: ry + (Math.random() - 0.5) * 14,
            vx: -28 - Math.random() * 22, vy: -10 - Math.random() * 20,
            age: 0, maxAge: 0.88, scale: 0.72,
            rot: Math.random() * 6.28, vrot: 2.8, phase: Math.random() * 6.28,
            color: sp.accent, color2: sp.accent2
          });
        }
      } else {
        // Warmly arrived inside the Flamingo Café!
        isVisibleChar = false;
        revealRightX = pillLeft + pillW + 4;
        pillAlpha = 0.74;

        if (!cafeEnteredSet.has(i)) {
          cafeEnteredSet.add(i);
          cafeBounceAge = 0;
          gameScore += 1000;
          const roofX = cafeLeftX + 92 * cafeScale;
          const roofY = cafeGroundY - 110 * cafeScale;
          spawnWordRipple(cafeDoorX, cafeDoorY - 8 * cafeScale, sp.accent, 66);
          spawnHeart(roofX + (i - 5) * 12, roofY, 0, sp.accent);
          spawnStepSparks(cafeDoorX, cafeDoorY - 12 * cafeScale, 14, sp.accent2);
          spawnScorePopup(roofX + ((i % 3) - 1) * 28, roofY - 18, `♥ ${sp.name}! +1000`, sp.accent, false);
          if (i % 2 === 1) {
            spawnFirework(roofX + ((i % 5) - 2) * 32 * cafeScale, roofY - 58 * cafeScale, false, [sp.accent, sp.accent2, "#fef08a"]);
          }
        }
        if (i === 0 && !cafeConfettiFired) {
          cafeConfettiFired = true;
          gameScore += 5000;
          spawnFirework(cafeLeftX + 26 * cafeScale, cafeGroundY - 210 * cafeScale, true, ["#f472b6", "#fde047", "#38bdf8"]);
          spawnFirework(cafeLeftX + 245 * cafeScale, cafeGroundY - 205 * cafeScale, true, ["#4ade80", "#facc15", "#e879f9"]);
          spawnScorePopup(cafeLeftX + 139 * cafeScale, cafeGroundY - 178 * cafeScale, "★ STAGE CLEAR! +5000 ★", "#fde047", true);
        }
        if (cafeEnteredSet.size === sprites.length && i === sprites.length - 1) {
          spawnFirework(cafeLeftX + 139 * cafeScale, cafeGroundY - 220 * cafeScale, true, ["#fde047", "#f472b6", "#67e8f9"]);
        }
      }

      // Draw Pre-Baked Holographic Arcade Sky-Ribbon Message Banner (blazing-fast single drawImage + animated shimmer!)
      if (pillAlpha > 0.01 && revealRightX > pillLeft + 4) {
        const py = ly - pillH * 0.5;
        const clipW = Math.max(0, revealRightX - (pillLeft - 14));
        c.save();
        c.globalAlpha = pillAlpha * sceneFadeOut;
        if (bannerPopScaleY !== 1) {
          c.translate(0, ly);
          c.scale(1, bannerPopScaleY);
          c.translate(0, -ly);
        }

        c.save();
        c.beginPath();
        c.rect(pillLeft - 16, py - 10, clipW + 26, pillH + 20);
        c.clip();

        c.drawImage(row.cardCanvas, pillLeft - row.padL, py - row.padY, row.bcW, row.bcH);

        // Lightweight animated diagonal holographic light-sweep gliding across the pre-baked ribbon!
        const shimmerSpan = pillW + 220;
        const shimmerX = pillLeft - 90 + (((t * 135 + i * 68) % shimmerSpan) + shimmerSpan) % shimmerSpan;
        if (shimmerX > pillLeft - 50 && shimmerX < pillLeft + pillW + 50) {
          c.save();
          c.beginPath();
          c.roundRect(pillLeft + 2, py + 2, pillW - 4, pillH - 4, 10);
          c.clip();
          c.fillStyle = "rgba(255, 255, 255, 0.14)";
          c.beginPath();
          c.moveTo(shimmerX - 18, py);
          c.lineTo(shimmerX + 16, py);
          c.lineTo(shimmerX - 6, py + pillH);
          c.lineTo(shimmerX - 40, py + pillH);
          c.closePath();
          c.fill();
          c.restore();
        }

        // Pointer jewel chevron aiming right toward the standing/hovering character!
        if (showPointer) {
          c.fillStyle = sp.accent2;
          c.strokeStyle = sp.accent;
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(pillLeft + pillW - 1, ly - 6.5);
          c.lineTo(pillLeft + pillW + 10, ly);
          c.lineTo(pillLeft + pillW - 1, ly + 6.5);
          c.closePath();
          c.fill();
          c.stroke();
        }

        c.restore();

        // Blazing Magic Skywriter Star-Flare at the unfolding cursor during Phase B!
        if (showSkywriterFlare) {
          drawStar4Sparkle(c, revealRightX, ly, 15, sp.accent2, t * 7 + i, 0.92);
          drawStar4Sparkle(c, revealRightX, ly, 9, "#ffffff", -t * 9 + i, 1.0);
        }

        c.restore();
      }

      // Glowing Star-Cloud stepping pad underneath the standing character at the end of their message!
      if (padAlpha > 0.01 && padScale > 0.02) {
        const padY = ly + Math.round(paradeSpriteH * sp.scale * 0.42);
        drawStarCloudPad(c, standX, padY, 44, sp.accent, sp.accent2, t, padScale, padAlpha * sceneFadeOut);
      }

      if (isVisibleChar && charAlpha > 0.01) {
        drawRidersLater.push({
          i, sp, rx, ry, lean, spin, scaleX, scaleY,
          charAlpha: charAlpha * sceneFadeOut,
          cometPts, ghostClones,
          isFlyingCafe: t >= tCafeStart
        });
      }
    });

    // 4. Render comet trails, afterimage shimmers, and all active characters cleanly ON TOP!
    drawRidersLater.sort((a, b) => (a.isFlyingCafe === b.isFlyingCafe ? a.i - b.i : (a.isFlyingCafe ? 1 : -1)));
    drawRidersLater.forEach(({ sp, rx, ry, lean, spin, scaleX, scaleY, charAlpha, cometPts, ghostClones, isFlyingCafe }) => {
      if (!sp.img || !sp.img.complete || sp.img.naturalWidth <= 0) return;
      const dh = Math.round(paradeSpriteH * sp.scale);
      const dw = Math.round(dh * (sp.img.naturalWidth / sp.img.naturalHeight));

      // Lush multi-layer prismatic comet ribbon + twinkling star beads behind every moving character!
      if (cometPts && cometPts.length >= 2) {
        drawCometRibbon(c, cometPts, sp.accent, sp.accent2, isFlyingCafe ? 17.5 : 10.5, charAlpha);
        if (isFlyingCafe) {
          for (let si = 2; si < cometPts.length - 1; si += 4) {
            const pt = cometPts[si];
            const sf = si / cometPts.length;
            drawStar4Sparkle(c, pt.x, pt.y, 4.5 + sf * 4.5, si % 8 === 2 ? "#ffffff" : "#fde047", t * 5 + si, charAlpha * sf * 0.92);
          }
        }
      }

      // Translucent motion afterimage clones!
      if (ghostClones) {
        ghostClones.forEach((gc) => {
          c.save();
          c.globalAlpha = gc.alpha * charAlpha;
          c.translate(gc.x, gc.y);
          c.imageSmoothingEnabled = false;
          c.drawImage(sp.img, -dw * 0.5, -dh * 0.52, dw, dh);
          c.restore();
        });
      }

      // Radiant signature aura glow
      const auraR = dh * 0.68;
      const auraGrad = c.createRadialGradient(rx, ry, 3, rx, ry, auraR);
      auraGrad.addColorStop(0, sp.glow);
      auraGrad.addColorStop(1, "rgba(0,0,0,0)");
      c.save();
      c.globalAlpha = 0.44 * charAlpha;
      c.fillStyle = auraGrad;
      c.beginPath();
      c.arc(rx, ry, auraR, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.save();
      c.globalAlpha = charAlpha;
      c.translate(rx, ry);
      if (spin !== 0) c.rotate(spin);
      else if (lean !== 0) c.rotate(lean);
      c.scale(scaleX, scaleY);
      c.imageSmoothingEnabled = false;
      c.drawImage(sp.img, -dw * 0.5, -dh * 0.52, dw, dh);
      c.restore();

      // Orbiting golden star twinkling around Wonton's flying crescent moon!
      if (sp.fx === "moon") {
        const ox = rx + Math.cos(t * 3.4) * (dw * 0.52);
        const oy = ry + Math.sin(t * 3.4) * (dh * 0.34);
        drawStar4Sparkle(c, ox, oy, 6.2, "#fef08a", t * 3.2, charAlpha * 0.95);
      }
    });
  }

  function syncCanvasSize() {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(rect.width));
    const H = Math.max(1, Math.round(rect.height));
    cachedCanvasW = W;
    cachedCanvasH = H;
    cachedCanvasDpr = dpr;
    const pw = Math.round(W * dpr);
    const ph = Math.round(H * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
  }

  function renderFrame(rawTime, dt) {
    if (!canvas || !ctx) return;
    const W = cachedCanvasW;
    const H = cachedCanvasH;
    const dpr = cachedCanvasDpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Apply 80ms rhythm-game visual sync lead during active gameplay so landings hit dead-on vocal transients!
    const t = rawTime >= START_LAND_T - 0.5 && rawTime < EPILOGUE_START_T ? rawTime + AUDIO_SYNC_LEAD : rawTime;

    if (t < 7.45) { drawTitleIntro(ctx, W, H, t); return; }
    if (t >= EPILOGUE_START_T) { drawRainbowEpilogue(ctx, W, H, t); return; }

    layoutLyricWorld(ctx, W);

    comboPopAge += dt;
    if (joinToast) {
      joinToast.age += dt;
      if (joinToast.age >= joinToast.maxAge) joinToast = null;
    }

    const curBeat = (t - START_LAND_T) / BEAT_SEC;
    const inFinaleParade = t >= PARADE_START_T;
    const { spriteBaseH, runLineY, lyricsY, leaderX: baseLeaderX } = getStraightRunMetrics(W, H);

    // 100% pure constant linear scroll speed (no acceleration, no slowdown!)
    const camWorldX = worldXAtTime(Math.min(t, PARADE_START_T + 1.0));
    const scrollDx = layoutBasePxPerSec * dt;
    prevCamWorldX = camWorldX;
    camWorldXSmooth = camWorldX;
    camInitialized = true;

    // Exact Sunrise Curtain Wipe aligned straight onto Chorus 2 downbeat ("Let's spread our wings now" at 85.62s)!
    const wipeStart = 84.50, wipeEnd = 85.58;
    const isFullDay = t >= wipeEnd;
    const isWiping = t >= wipeStart && t < wipeEnd;
    const wipeProgress = isWiping ? (t - wipeStart) / (wipeEnd - wipeStart) : (isFullDay ? 1 : 0);
    const wipeSeamX = W * (1.18 - wipeProgress * 1.36);

    // 1. Sky Backdrop
    if (!isFullDay && !isWiping) {
      drawNightSky(ctx, W, H, t);
    } else if (isFullDay) {
      drawDaySky(ctx, W, H, t);
    } else {
      drawNightSky(ctx, W, H, t);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, H);
      for (let sy = H; sy >= 0; sy -= 24) ctx.lineTo(wipeSeamX + Math.sin(sy * 0.018 + t * 8) * 34, sy);
      ctx.closePath(); ctx.clip();
      drawDaySky(ctx, W, H, t);
      ctx.restore();
    }

    if (t >= 10.45 && t <= 13.4) {
      BALLOON_COLORS.forEach((bc, idx) => {
        if (t >= bc.popT && !poppedSet.has(idx)) {
          poppedSet.add(idx);
          spawnStepSparks(baseLeaderX + ((idx % 3) - 1) * 26, H * 0.36 - 78 + (idx % 2) * 14, 10, bc.fill);
        }
      });
    }

    if (!inFinaleParade) drawBeatEqualizer(ctx, W, H, curBeat, isFullDay);

    // 2. Flying Pink Flamingos & Jellyfish in Chorus 1 Night Sky
    if (t >= 66.2 && t <= 85.2) {
      if (t <= 71.8) {
        for (let j = 0; j < 3; j++) {
          const jt = t - (66.4 + j * 0.65);
          if (jt > 0 && jt < 4.5) drawJellyfish(ctx, W * (1.06 - jt * 0.28), H * (0.24 + j * 0.12) + Math.sin(t * 3 + j) * 14, 0.92, t + j);
        }
      }
      FLAMINGO_BIRDS.forEach((fb) => {
        const age = t - fb.spawnT;
        if (age < 0 || age > 5.5) return;
        drawPinkFlamingoBird(ctx, W * (1.08 - age * fb.speed), H * fb.yFrac + Math.sin(t * 5.2 + fb.bobPhase) * 18, fb.scale, t * 4 + fb.bobPhase, fb.hasLegKick);
      });
    }

    // 3. EITHER Straight-Line Squad Run with Lyrics on Top (< 100.60s) OR Grand Finale Horizontal-Line Message Parade (>= 100.60s)!
    if (inFinaleParade) {
      // Smoothly fade out straight track & remaining trailing lyric words during the first 0.85s of Phase A
      const trailingLyricAlpha = Math.max(0, 1 - (t - PARADE_START_T) / 0.85);
      if (trailingLyricAlpha > 0.01) {
        drawStraightRunTrack(ctx, W, runLineY, camWorldX, t, isFullDay, trailingLyricAlpha);
        drawBouncingLyricsWorld(ctx, W, H, t, dt, camWorldX, baseLeaderX, lyricsY, runLineY, spriteBaseH, isFullDay, trailingLyricAlpha);
      }
      drawFinaleParade(ctx, W, H, t, dt, 0, runLineY);
    } else {
      const riderDrawQueue = [];

      // Straight glowing horizontal running track across the full width!
      drawStraightRunTrack(ctx, W, runLineY, camWorldX, t, isFullDay, 1);

      // Straight-line top lyrics skyline + runway collectible coins!
      drawBouncingLyricsWorld(ctx, W, H, t, dt, camWorldX, baseLeaderX, lyricsY, runLineY, spriteBaseH, isFullDay, 1);

      if (t >= START_LAND_T) {
        ambientAcc += dt;
        const emitAmbient = ambientAcc >= 0.12;
        if (emitAmbient) ambientAcc = 0;

        for (let si = 0; si < sprites.length; si++) {
          const sp = sprites[si];
          if (t < sp.joinT) continue;

          const rx = getRunnerSlotX(si, W, H);
          const pose = runnerPoseAtTime(t, si);
          const joinAge = t - sp.joinT;
          // Joining teammates drop straight vertically onto their exact slot (zero horizontal speed change!)
          const enterDropY = (si > 0 && joinAge < 0.55) ? (1 - easeOutCubic(Math.max(0, joinAge / 0.55))) * 74 : 0;
          const ry = runLineY - pose.bobPx - enterDropY;

          // Coin collection straight along the running track by leader YoungJay!
          const rt = t - sp.lagSec;
          const nIdx = findNodeIdx(si === 0 ? t : rt);
          if (si === 0 && nIdx >= 0 && nIdx < LYRIC_NODES.length - 1) {
            const curN = LYRIC_NODES[nIdx];
            const nxtN = LYRIC_NODES[nIdx + 1];
            const frac = (t - curN.t) / Math.max(0.12, nxtN.t - curN.t);
            if (frac >= 0.44 && curN.coinAfter && !curN.coinCollected) {
              curN.coinCollected = true;
              coinsCollected += 1;
              gameScore += 250;
              spawnStepSparks(rx, runLineY - spriteBaseH * 0.45, 8, "#fde047");
              spawnScorePopup(rx, runLineY - spriteBaseH - 12, "🪙 +250", "#fde047", false);
            }
          }

          // New Challenger entrance toast + fireworks right on the straight running line!
          if (si > 0 && !joinedTriggered.has(si) && (t - sp.joinT) < 1.2) {
            joinedTriggered.add(si);
            gameScore += 1000;
            joinToast = { name: sp.name, color: sp.accent, age: 0, maxAge: 2.3 };
            spawnRiderWordFx(sp, rx, runLineY, true, true);
          }

          // Exact Beat-Synced Lyric Hit & Squad Ripple!
          if (nIdx >= 0 && nIdx !== lastRiderNodeIdx[si]) {
            if (lastRiderNodeIdx[si] < 0 || (nIdx - lastRiderNodeIdx[si] <= 3 && nIdx > lastRiderNodeIdx[si])) {
              const node = LYRIC_NODES[nIdx];
              if (si === 0) {
                node.hitAge = 0;
                node.hitColor = sp.accent;
                node.lastHitter = 0;
                node.sung = true;
                gameCombo += 1;
                comboPopAge = 0;
                const pts = node.kind === "hype" ? 300 : (node.spin ? 200 : 100);
                gameScore += pts;
                if (node.kind === "hype" || node.spin) {
                  spawnScorePopup(baseLeaderX, runLineY - spriteBaseH - 22, node.kind === "hype" ? `PERFECT! +${pts}` : `★ +${pts}`, "#fde047", node.kind === "hype");
                } else if (gameCombo % 4 === 0) {
                  spawnScorePopup(baseLeaderX, runLineY - spriteBaseH - 18, `+${pts}`, "#67e8f9", false);
                }
                spawnRiderWordFx(sp, rx, runLineY, !!node.spin || node.kind === "hype", false);
              } else {
                gameScore += 25;
                if (node.kind === "hype" || node.spin) {
                  spawnRiderWordFx(sp, rx, runLineY, false, false);
                }
              }
            }
            lastRiderNodeIdx[si] = nIdx;
          }

          if (emitAmbient && charFx.length < 300 && Math.random() < 0.60) {
            const kMap = {
              flamingo: Math.random() < 0.4 ? "miniheart" : "feather",
              bluebird: "note", cat: "paw", dog: "star4",
              butterfly: Math.random() < 0.45 ? "minibutterfly" : "star4",
              princess: Math.random() < 0.45 ? "petal" : "crown",
              shepherd: Math.random() < 0.4 ? "umbrella" : "star4",
              hobbit: Math.random() < 0.5 ? "leaf" : "ring",
              moon: Math.random() < 0.5 ? "crescent" : "star4",
              sparkle: Math.random() < 0.5 ? "diamond" : "star4",
              tiger: Math.random() < 0.45 ? "paw" : "star4",
              redpanda: Math.random() < 0.5 ? "paw" : "leaf",
              sloth: Math.random() < 0.5 ? "diamond" : "star4",
              dragon: Math.random() < 0.55 ? "star4" : "diamond",
              wolf: Math.random() < 0.5 ? "paw" : "star4"
            };
            charFx.push({
              kind: kMap[sp.fx] || "star4",
              x: rx - 14 + (Math.random() - 0.5) * 14, y: ry - 26 - Math.random() * 24,
              vx: -72 - Math.random() * 32, vy: -12 - Math.random() * 18,
              age: 0, maxAge: 0.72, scale: 0.64,
              rot: Math.random() * 6.28, vrot: 2.5, phase: Math.random() * 6.28,
              color: sp.accent, color2: sp.accent2
            });
          }

          riderDrawQueue.push({ si, sp, rx, ry, pose });
        }
      }

      // Balloon Drop OR All 12 Characters Running at 100% Constant Speed on One Straight Line!
      if (t < START_LAND_T) {
        const lead = sprites[0];
        const heroX = baseLeaderX;
        let hy = H * 0.36 + Math.sin(t * 3) * 10;
        if (t >= 12.95) {
          const fp = Math.min(1, (t - 12.95) / Math.max(0.4, START_LAND_T - 12.95));
          hy = H * 0.36 + (runLineY - H * 0.36) * (fp * fp);
        }
        const bOffsets = [[-32, -88], [30, -84], [0, -106], [-18, -66], [18, -64], [0, -82]];
        BALLOON_COLORS.forEach((bc, idx) => {
          if (t >= bc.popT) return;
          const [ox, oy] = bOffsets[idx];
          drawBalloon(ctx, heroX + ox + Math.sin(t * 2.5 + idx) * 3, hy - spriteBaseH * 0.5 + oy, 20, bc.fill, bc.hi, heroX + 14, hy - spriteBaseH * 0.72);
        });
        if (lead && lead.img.complete && lead.img.naturalWidth > 0) {
          const dh = Math.round(spriteBaseH * lead.scale);
          const dw = Math.round(dh * (lead.img.naturalWidth / lead.img.naturalHeight));
          ctx.save(); ctx.imageSmoothingEnabled = false;
          ctx.drawImage(lead.img, heroX - dw * 0.5, hy - dh, dw, dh);
          ctx.restore();
        }
      } else {
        for (let qi = riderDrawQueue.length - 1; qi >= 0; qi--) {
          const { si, sp, rx, ry, pose } = riderDrawQueue[qi];

          const trail = riderTrails[si];
          if (trail) {
            for (let ti = 0; ti < trail.length; ti++) trail[ti].x -= scrollDx;
            trail.push({ x: rx - 8, y: runLineY - spriteBaseH * 0.32 });
            if (trail.length > 9) trail.shift();
            if (trail.length >= 3) {
              ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
              for (let ti = 1; ti < trail.length; ti++) {
                const fracT = ti / trail.length;
                ctx.strokeStyle = sp.accent;
                ctx.globalAlpha = fracT * (isFullDay ? 0.28 : 0.40);
                ctx.lineWidth = Math.max(1.5, fracT * 7.5);
                ctx.beginPath(); ctx.moveTo(trail[ti - 1].x, trail[ti - 1].y); ctx.lineTo(trail[ti].x, trail[ti].y); ctx.stroke();
              }
              ctx.restore();
            }
          }

          const joinAge = t - sp.joinT;
          const joinScale = joinAge < 0.65 ? easeOutBack(joinAge / 0.65) : 1;

          if (sp.img && sp.img.complete && sp.img.naturalWidth > 0) {
            const dh = Math.round(spriteBaseH * sp.scale);
            const dw = Math.round(dh * (sp.img.naturalWidth / sp.img.naturalHeight));

            // Crisp contact oval shadow right on the straight running track!
            ctx.save();
            ctx.globalAlpha = Math.max(0.14, 0.34 - pose.bobPx * 0.015);
            ctx.fillStyle = isFullDay ? "#0369a1" : sp.accent;
            ctx.beginPath();
            ctx.ellipse(rx, runLineY + 1, Math.max(10, dw * 0.34 - pose.bobPx * 0.25), 3.4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Soft signature aura halo (fast zero-blur glow)
            ctx.save();
            ctx.globalAlpha = isFullDay ? 0.16 : 0.25;
            ctx.fillStyle = sp.accent;
            ctx.beginPath(); ctx.arc(rx, ry - dh * 0.5, dh * 0.48, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.translate(rx, ry);
            ctx.translate(0, -dh * 0.22);
            ctx.rotate(pose.lean);
            ctx.translate(0, dh * 0.22);
            ctx.scale(pose.scaleX * joinScale, pose.scaleY * joinScale);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sp.img, -dw * 0.5, -dh, dw, dh);
            ctx.restore();
          }
        }
      }
    }

    // 8. Particles, Fireworks & Score Popups
    drawHeartsAndFireworks(ctx, dt);

    // 9. Rolling Team Flamingo Credits + STAGE CLEAR Banner
    drawCreditOverlay(ctx, W, H, t, isFullDay);

    // 10. Enlarged Retro Arcade Rhythm Game HUD (Score, Combo, World, Party 11/11)
    drawArcadeGameHUD(ctx, W, H, t, isFullDay);

    // 11. Dedicated Play-Along Rhythm Game Deck (Bottom-Left Note Highway + Hold Notes!)
    drawRhythmGameDeck(ctx, W, H, t, dt, isFullDay);

    // 11b. High-Visibility Rhythm Hit Screen Bursts (rendered ON TOP of sky & credits so every hit POPS!)
    drawRhythmScreenBursts(ctx, dt, isFullDay);

    // 12. Korean lyrics are now merged directly into the Center-Stage Unified Bilingual Karaoke Box!

    // 13. Sunrise Flamingo + Jellyfish Curtain Wipe
    if (isWiping) {
      SWARM_CRITTERS.forEach((cr) => {
        const cx = wipeSeamX + cr.offX * W;
        const cy = cr.yFrac * H + Math.sin(t * 9 + cr.phase) * 14;
        if (cr.kind === "flamingo") drawPinkFlamingoBird(ctx, cx, cy, cr.scale * 1.15, t * 7 + cr.phase, true);
        else drawJellyfish(ctx, cx, cy, cr.scale * 1.2, t * 5 + cr.phase);
      });
    }

    if (t < 8.6) {
      ctx.fillStyle = `rgba(0,0,0,${Math.max(0, 1 - (t - 7.45) / 1.15).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  let lastBurstX = -1;
  let lastBurstY = -1;
  const BURST_PALETTES = [
    ["#fde047", "#f472b6", "#38bdf8"],
    ["#67e8f9", "#a855f7", "#fef08a"],
    ["#4ade80", "#facc15", "#f472b6"],
    ["#fb923c", "#f43f5e", "#67e8f9"],
    ["#c084fc", "#38bdf8", "#ffffff"]
  ];

  function pickRandomScreenBurst(W, H) {
    const minX = Math.max(84, W * 0.12);
    const maxX = Math.max(minX + 20, W - Math.max(84, W * 0.12));
    const minY = Math.max(100, H * 0.16);
    const maxY = Math.max(minY + 20, H - Math.max(210, H * 0.26));
    let x = minX + Math.random() * (maxX - minX);
    let y = minY + Math.random() * (maxY - minY);
    // Avoid repeating the exact same spot twice in a row
    for (let tries = 0; tries < 5 && lastBurstX >= 0; tries++) {
      if (Math.hypot(x - lastBurstX, y - lastBurstY) >= Math.min(W, H) * 0.22) break;
      x = minX + Math.random() * (maxX - minX);
      y = minY + Math.random() * (maxY - minY);
    }
    lastBurstX = x;
    lastBurstY = y;
    return { x, y };
  }

  function triggerRhythmTap(clientX, clientY) {
    if (!active || !audio || !canvas) return;
    const rawT = pendingSeekTarget != null ? pendingSeekTarget : smoothT;
    if (rawT < START_LAND_T - 0.5 || rawT >= PARADE_START_T) return;
    userHasTapped = true;
    rhythmTapPulse = 1.0;

    const r = canvas.getBoundingClientRect();

    // If Auto-Play is already active, let the player enjoy vivid random screen bursts without miss penalties!
    if (rhythmAutoPlay) {
      const { x: skyX, y: skyY } = pickRandomScreenBurst(r.width, r.height);
      const palette = BURST_PALETTES[Math.floor(Math.random() * BURST_PALETTES.length)];
      spawnRhythmScreenBurst(skyX, skyY, "perfect", palette, "★ NICE!", "#4ade80");
      rhythmDeckShockwaves.push({ color: "#4ade80", age: 0, maxAge: 0.34 });
      return;
    }

    // Evaluate against the closest pending note on the Play-Along Rhythm Deck!
    const t = rawT + AUDIO_SYNC_LEAD;
    let bestNote = null;
    let bestErr = 99;
    for (let i = 0; i < RHYTHM_NOTES.length; i++) {
      const rn = RHYTHM_NOTES[i];
      if (rn.state !== "pending") continue;
      const err = Math.abs(rn.t - t);
      if (err < bestErr) { bestErr = err; bestNote = rn; }
      if (rn.t > t + 0.35) break;
    }

    if (bestNote && bestErr <= 0.30) {
      if (bestNote.isHold) startHoldNote(bestNote, bestErr, false, r.width, r.height, t);
      else executeRhythmHit(bestNote, bestErr, false, r.width, r.height);
    } else {
      // Off-beat tap with no note in range -> counts as a miss; >3 misses activates Auto-Play!
      rhythmMisses += 1;
      if (rhythmMisses > 3) {
        activateRhythmAutoPlay(r.width, r.height);
      } else {
        rhythmMissFlash = 1.0;
        gameSfx.playMiss();
        if (rhythmCombo > 0) {
          rhythmCombo = 0;
          rhythmDeckFeedback = { text: `💔 MISS (${rhythmMisses}/3) · COMBO RESET`, color: "#fb7185", age: 0, maxAge: 0.85 };
        } else {
          rhythmDeckFeedback = { text: `MISS (${rhythmMisses}/3) · WAIT FOR NOTE`, color: "#fda4af", age: 0, maxAge: 0.65 };
        }
        rhythmDeckShockwaves.push({ color: "#fb7185", age: 0, maxAge: 0.32 });
      }
    }
  }

  function updateLyricDock(t) {
    if (!lyricDockEl || !lyricEnEl || !lyricKoEl) return;
    if (t < 31.2 || t >= 102.2) {
      if (lastLyricIdx !== -1) { lastLyricIdx = -1; lyricDockEl.classList.add("is-idle"); }
      return;
    }
    const idx = KO_PHRASES.findIndex((c) => t >= c.start - 0.10 && t <= c.end + 0.18);
    if (idx !== lastLyricIdx) {
      lastLyricIdx = idx;
      if (idx < 0) lyricDockEl.classList.add("is-idle");
      else {
        lyricDockEl.classList.remove("is-idle");
        lyricDockEl.classList.toggle("is-day", t >= 85.4);
        lyricEnEl.textContent = KO_PHRASES[idx].en;
        lyricKoEl.textContent = KO_PHRASES[idx].ko;
      }
    }
  }

  function clearCookieTimers() {
    if (cookieStartTimer) { clearTimeout(cookieStartTimer); cookieStartTimer = null; }
    if (cookieRevealTimer) { clearTimeout(cookieRevealTimer); cookieRevealTimer = null; }
    if (cookieCountRaf) { cancelAnimationFrame(cookieCountRaf); cookieCountRaf = null; }
    if (cookieAnimRaf) { cancelAnimationFrame(cookieAnimRaf); cookieAnimRaf = null; }
  }

  function ensureCookieAtlas() {
    if (cookieSpriteAtlas) return cookieSpriteAtlas;
    const mkEmoji = (ch, sz) => {
      const cv = document.createElement("canvas");
      cv.width = sz; cv.height = sz;
      const g = cv.getContext("2d");
      g.font = `${Math.round(sz * 0.76)}px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(ch, sz * 0.5, sz * 0.54);
      return cv;
    };
    cookieSpriteAtlas = {
      star: mkEmoji("⭐", 34),
      heart: mkEmoji("❤️", 32),
      cookie: mkEmoji("🍪", 32),
      giantCookie: mkEmoji("🍪", 128),
      fire: mkEmoji("🔥", 64),
      crown: mkEmoji("👑", 56),
      note: mkEmoji("🎵", 30)
    };
    return cookieSpriteAtlas;
  }

  function drawStarPath(c, cx, cy, outerR, innerR, pts = 5, rot = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot + (i * Math.PI) / pts;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
  }

  function ensureCookieBgs(W, H) {
    if (cookieBgFanfare && cookieBgParty && cookieBgW === W && cookieBgH === H) {
      return { fanfare: cookieBgFanfare, party: cookieBgParty };
    }
    cookieBgW = W; cookieBgH = H;

    // 1) Act 1 "You are the Superstar!" vibrant royal-magenta & golden velvet theatre stage
    const f = document.createElement("canvas");
    f.width = W; f.height = H;
    const fg = f.getContext("2d", { alpha: false });
    const fGrad = fg.createRadialGradient(W * 0.5, H * 0.38, 30, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    fGrad.addColorStop(0, "#4c1d95");
    fGrad.addColorStop(0.42, "#2e1065");
    fGrad.addColorStop(0.80, "#170b3b");
    fGrad.addColorStop(1, "#09061f");
    fg.fillStyle = fGrad;
    fg.fillRect(0, 0, W, H);
    // Warm golden stage floor horizon glow
    const floorG = fg.createLinearGradient(0, H * 0.70, 0, H);
    floorG.addColorStop(0, "rgba(250, 204, 21, 0)");
    floorG.addColorStop(0.55, "rgba(244, 114, 182, 0.14)");
    floorG.addColorStop(1, "rgba(250, 204, 21, 0.22)");
    fg.fillStyle = floorG;
    fg.fillRect(0, H * 0.70, W, H * 0.30);
    // Golden glitter specks
    for (let i = 0; i < 72; i++) {
      const x = (((i * 73.13) % 100) / 100) * W;
      const y = (((i * 39.71) % 100) / 100) * H;
      const r = 1.1 + (i % 3) * 0.9;
      fg.fillStyle = i % 3 === 0 ? "rgba(254, 240, 138, 0.55)" : (i % 3 === 1 ? "rgba(249, 168, 212, 0.45)" : "rgba(186, 230, 253, 0.45)");
      fg.beginPath(); fg.arc(x, y, r, 0, Math.PI * 2); fg.fill();
    }

    // 2) Act 2 & 3 Mario Party 9 bright electric royal-blue & magenta party carnival stage!
    const p = document.createElement("canvas");
    p.width = W; p.height = H;
    const pg = p.getContext("2d", { alpha: false });
    const pGrad = pg.createLinearGradient(0, 0, W, H);
    pGrad.addColorStop(0, "#1d4ed8");
    pGrad.addColorStop(0.42, "#312e81");
    pGrad.addColorStop(0.78, "#581c87");
    pGrad.addColorStop(1, "#831843");
    pg.fillStyle = pGrad;
    pg.fillRect(0, 0, W, H);
    // Crisp celebratory diagonal candy stripes baked right into background (0ms per-frame cost!)
    pg.save();
    pg.fillStyle = "rgba(255, 255, 255, 0.045)";
    const stripeW = 54;
    for (let sx = -H; sx < W + H; sx += stripeW * 2) {
      pg.beginPath();
      pg.moveTo(sx, 0);
      pg.lineTo(sx + stripeW, 0);
      pg.lineTo(sx + stripeW - H * 0.65, H);
      pg.lineTo(sx - H * 0.65, H);
      pg.closePath();
      pg.fill();
    }
    pg.restore();
    // Bright radial spotlight center highlight
    const pSpot = pg.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.65);
    pSpot.addColorStop(0, "rgba(253, 224, 71, 0.14)");
    pSpot.addColorStop(0.6, "rgba(56, 189, 248, 0.05)");
    pSpot.addColorStop(1, "rgba(10, 8, 30, 0.35)");
    pg.fillStyle = pSpot;
    pg.fillRect(0, 0, W, H);
    // Pre-baked glowing party stars
    for (let i = 0; i < 60; i++) {
      const x = (((i * 61.7) % 100) / 100) * W;
      const y = (((i * 43.3) % 100) / 100) * H;
      const r = 1.4 + (i % 3) * 1.1;
      pg.fillStyle = i % 2 === 0 ? "rgba(254, 240, 138, 0.50)" : "rgba(255, 255, 255, 0.38)";
      pg.beginPath(); pg.arc(x, y, r, 0, Math.PI * 2); pg.fill();
    }

    cookieBgFanfare = f;
    cookieBgParty = p;
    return { fanfare: f, party: p };
  }

  function stopCookieAudio() {
    if (cookieAudio) {
      try { cookieAudio.pause(); cookieAudio.currentTime = 0; } catch {}
    }
  }

  function spawnCookieBurst(cx, cy, count, palette, withStars = true) {
    const capped = Math.min(count, 36);
    for (let i = 0; i < capped; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 75 + Math.random() * 310;
      const roll = Math.random();
      const kind = withStars && roll < 0.28 ? "star"
        : (withStars && roll < 0.46 ? "heart" : (roll < 0.78 ? "confetti" : "dot"));
      cookieParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (110 + Math.random() * 145),
        g: 420 + Math.random() * 210,
        size: kind === "star" || kind === "heart" ? (15 + Math.random() * 12) : (5 + Math.random() * 5),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        col: palette[i % palette.length],
        kind,
        life: 1,
        decay: 0.55 + Math.random() * 0.55
      });
    }
    if (cookieParticles.length > 56) {
      cookieParticles.splice(0, cookieParticles.length - 56);
    }
  }

  function spawnCookiePopup(x, y, text, col = "#fef08a", size = 18) {
    cookiePopups.push({ x, y, vy: -52 - Math.random() * 32, text, col, size, life: 1, decay: 0.95 });
  }

  function hideSecretCookie() {
    const wasOpen = cookieActive;
    clearCookieTimers();
    stopCookieAudio();
    cookieActive = false;
    cookiePaused = false;
    cookieEnded = false;
    cookieBoardShown = false;
    cookieClock = 0;
    cookieLoopOffset = 0;
    cookieParticles = [];
    cookiePopups = [];
    cookieStageEvents.clear();
    if (canvas) canvas.style.visibility = "";
    const ov = mountEl ? mountEl.querySelector("#nwCookieOverlay") : null;
    if (ov) {
      ov.classList.remove("is-open");
      const board = ov.querySelector("#nwCookieBoard");
      const skipBtn = ov.querySelector("#nwCookieSkipBtn");
      const fadeEl = ov.querySelector("#nwCookieFadeout");
      if (board) { board.hidden = true; board.classList.remove("is-bars-live"); }
      if (skipBtn) skipBtn.hidden = true;
      if (fadeEl) { fadeEl.style.opacity = "0"; fadeEl.style.pointerEvents = "none"; }
    }
    if (wasOpen && callbacks.onCookieModeChange) callbacks.onCookieModeChange(false);
  }

  function revealCookieBoard() {
    if (!mountEl || !active || cookieBoardShown) return;
    cookieBoardShown = true;
    const ov = mountEl.querySelector("#nwCookieOverlay");
    if (!ov) return;
    const board = ov.querySelector("#nwCookieBoard");
    const skipBtn = ov.querySelector("#nwCookieSkipBtn");
    if (skipBtn) skipBtn.hidden = true;
    if (board) {
      board.hidden = false;
      board.classList.remove("is-bars-live");
      requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add("is-bars-live")));
    }
    const W = cookieCanvas ? (cookieCanvas.clientWidth || window.innerWidth) : window.innerWidth;
    const H = cookieCanvas ? (cookieCanvas.clientHeight || window.innerHeight) : window.innerHeight;
    spawnCookieBurst(W * 0.2, H * 0.35, 36, ["#fde047", "#f472b6", "#38bdf8", "#4ade80"], true);
    spawnCookieBurst(W * 0.8, H * 0.35, 36, ["#fde047", "#f472b6", "#38bdf8", "#c084fc"], true);

    const numEl = ov.querySelector("#nwCkGrandNum");
    if (numEl) {
      const target = COOKIE_GRAND_BASE + cookieUserTaps;
      const t0 = performance.now();
      const dur = 1150;
      const step = (now) => {
        if (!active || !cookieActive) { cookieCountRaf = null; return; }
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        numEl.textContent = p >= 1
          ? (COOKIE_GRAND_BASE + cookieUserTaps).toLocaleString() + "+"
          : val.toLocaleString();
        if (p < 1) cookieCountRaf = requestAnimationFrame(step);
        else cookieCountRaf = null;
      };
      if (cookieCountRaf) cancelAnimationFrame(cookieCountRaf);
      cookieCountRaf = requestAnimationFrame(step);
    }
  }

  function interpRaceAt(u) {
    const clamped = Math.max(0, Math.min(1, u));
    let k = 0;
    while (k < COOKIE_RACE_KEYS.length - 2 && clamped > COOKIE_RACE_KEYS[k + 1].u) k++;
    const a = COOKIE_RACE_KEYS[k];
    const b = COOKIE_RACE_KEYS[k + 1];
    const span = Math.max(0.0001, b.u - a.u);
    const local = Math.max(0, Math.min(1, (clamped - a.u) / span));
    const ease = local < 0.5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;
    const vals = a.vals.map((v, idx) => Math.round(v + (b.vals[idx] - v) * ease));
    const total = Math.round(a.total + (b.total - a.total) * ease);
    const label = local > 0.65 ? b.label : a.label;
    return { vals, total, label, isRecord: clamped >= 0.12 && clamped <= 0.27 };
  }

  function drawCookieFrame(c, W, H, ct, dt) {
    const atlas = ensureCookieAtlas();
    const bgs = ensureCookieBgs(Math.max(1, Math.round(W)), Math.max(1, Math.round(H)));

    // Beat pulse locked to Mario Party 9 Result Screen groove (124.25 BPM from 13.00s!)
    const inParty = ct >= 12.40;
    const rawBeat = inParty ? ((ct - COOKIE_GROOVE_T0) / COOKIE_GROOVE_BEAT) : 0;
    const beatFrac = inParty ? (((rawBeat % 1) + 1) % 1) : 0;
    const beatPulse = inParty ? Math.pow(1 - beatFrac, 3.0) : 0;
    const beatBounce = inParty ? Math.abs(Math.sin(Math.max(0, rawBeat) * Math.PI)) : 0;

    // Smooth camera shake & shockwave decay
    cookieShake = Math.max(0, cookieShake - dt * 28);
    cookieShockwave = Math.max(0, cookieShockwave - dt * 1.7);
    const sx = cookieShake > 0.15 ? (Math.random() - 0.5) * cookieShake : 0;
    const sy = cookieShake > 0.15 ? (Math.random() - 0.5) * cookieShake : 0;

    c.save();
    // Single-blit pre-baked vibrant backdrop (Act 1 Fanfare Stage vs Act 2/3 Party Carnival!)
    c.drawImage(inParty ? bgs.party : bgs.fanfare, 0, 0, W, H);
    if (sx || sy) c.translate(sx, sy);

    // Festive Mario Party Carnival Bunting Flags along the very top edge (ultra-cheap vector triangles!)
    const drawBunting = (alpha = 1) => {
      c.save();
      c.globalAlpha = alpha;
      const flagColors = ["#fde047", "#f472b6", "#38bdf8", "#4ade80", "#fb923c", "#c084fc"];
      const fw = 42;
      const count = Math.ceil(W / fw) + 1;
      for (let i = 0; i < count; i++) {
        const fx = i * fw;
        const sway = Math.sin(ct * 3.2 + i * 0.7) * 2.5;
        c.fillStyle = flagColors[i % flagColors.length];
        c.beginPath();
        c.moveTo(fx, 0);
        c.lineTo(fx + fw - 4, 0);
        c.lineTo(fx + (fw - 4) * 0.5 + sway, 20 + (inParty ? beatPulse * 4 : 0));
        c.closePath();
        c.fill();
      }
      c.restore();
    };

    // Expanding golden shockwave ring on big brass blasts!
    if (cookieShockwave > 0.01) {
      const p = 1 - cookieShockwave;
      c.strokeStyle = `rgba(254, 240, 138, ${(cookieShockwave * 0.82).toFixed(3)})`;
      c.lineWidth = 3.5 + cookieShockwave * 9;
      c.beginPath();
      c.arc(W * 0.5, H * 0.44, 42 + p * Math.max(W, H) * 0.62, 0, Math.PI * 2);
      c.stroke();
    }

    // Zero-shadowBlur fast sprite helper
    const drawSpriteByIdx = (spIdx, cx, cy, hPx, wobble = 0, flip = false) => {
      const sp = sprites[spIdx];
      if (!sp || !sp.img || !sp.img.complete || !sp.img.naturalWidth) return;
      const wPx = hPx * (sp.img.naturalWidth / sp.img.naturalHeight);
      c.save();
      c.translate(cx, cy);
      if (flip) c.scale(-1, 1);
      if (wobble) c.rotate(wobble);
      c.imageSmoothingEnabled = false;
      c.drawImage(sp.img, -wPx * 0.5, -hPx * 0.5, wPx, hPx);
      c.restore();
    };

    // Ultra-fast particle loop (pre-rendered bitmaps + rects, ZERO fillText, ZERO shadowBlur!)
    for (let i = cookieParticles.length - 1; i >= 0; i--) {
      const p = cookieParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.rot += p.vrot * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0 || p.y > H + 50) { cookieParticles.splice(i, 1); continue; }
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, p.life * 0.94));
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      if (p.kind === "star" || p.kind === "heart" || p.kind === "note") {
        const img = p.kind === "star" ? atlas.star : (p.kind === "heart" ? atlas.heart : atlas.note);
        const s = p.size;
        c.drawImage(img, -s * 0.5, -s * 0.5, s, s);
      } else if (p.kind === "confetti") {
        c.fillStyle = p.col;
        c.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        c.fillStyle = p.col;
        c.beginPath(); c.arc(0, 0, p.size * 0.48, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    // ==================== ACT 1 (0.00s – 12.40s): "YOU ARE THE SUPERSTAR!" GRAND GOLDEN CEREMONY ====================
    if (ct < 12.40) {
      drawBunting(ct >= 1.18 ? 0.92 : 0.35);

      // Exact millisecond brass-hit cue triggers synced to Mario Party 9 fanfare!
      if (ct >= 1.18 && !cookieStageEvents.has("mp_open")) {
        cookieStageEvents.add("mp_open");
        cookieShake = 11;
        cookieShockwave = 0.85;
        spawnCookieBurst(W * 0.5, H * 0.22, 34, ["#fde047", "#f472b6", "#38bdf8", "#ffffff"], true);
      }
      if (ct >= 2.95 && !cookieStageEvents.has("mp_cymbal")) {
        cookieStageEvents.add("mp_cymbal");
        cookieShake = 7;
        spawnCookieBurst(W * 0.25, H * 0.28, 18, ["#fde047", "#38bdf8", "#ffffff"], true);
        spawnCookieBurst(W * 0.75, H * 0.28, 18, ["#fde047", "#f472b6", "#ffffff"], true);
      }
      if (ct >= 3.55 && !cookieStageEvents.has("mp_p3")) {
        cookieStageEvents.add("mp_p3");
        cookieShake = 8;
        spawnCookieBurst(W * 0.77, H * 0.55, 28, ["#fb923c", "#fde68a", "#ffffff"], true);
      }
      if (ct >= 5.15 && !cookieStageEvents.has("mp_p2")) {
        cookieStageEvents.add("mp_p2");
        cookieShake = 9;
        spawnCookieBurst(W * 0.23, H * 0.50, 30, ["#38bdf8", "#bae6fd", "#fde047"], true);
      }
      if (ct >= 7.55 && !cookieStageEvents.has("mp_p1")) {
        cookieStageEvents.add("mp_p1");
        cookieShake = 18;
        cookieShockwave = 1.0;
        spawnCookieBurst(W * 0.5, H * 0.38, 36, ["#fde047", "#f472b6", "#38bdf8", "#4ade80", "#ffffff"], true);
        spawnCookieBurst(W * 0.16, H * 0.65, 16, ["#fde047", "#f472b6", "#ffffff"], true);
        spawnCookieBurst(W * 0.84, H * 0.65, 16, ["#fde047", "#38bdf8", "#ffffff"], true);
      }
      if (ct >= 8.55 && !cookieStageEvents.has("mp_quote")) {
        cookieStageEvents.add("mp_quote");
        cookieShake = 7;
        spawnCookieBurst(W * 0.5, H * 0.24, 24, ["#fde047", "#f472b6", "#ffffff"], true);
      }
      if (ct >= 7.8 && ct < 10.45 && Math.random() < 0.055) {
        spawnCookieBurst(W * (0.14 + Math.random() * 0.72), H * (0.16 + Math.random() * 0.28), 12, ["#fde047", "#f472b6", "#38bdf8", "#4ade80"], true);
      }

      // Rotating Mario Party golden sunburst behind center stage (ignites right on 1.18s trumpet blast!)
      if (ct >= 1.18 && ct < 11.45) {
        const sunAlpha = ct >= 7.55 ? 0.15 : 0.09;
        c.save();
        c.translate(W * 0.5, H * 0.44);
        c.rotate(ct * (ct >= 7.55 ? 0.42 : 0.22));
        c.fillStyle = `rgba(253, 224, 71, ${sunAlpha})`;
        const rayLen = Math.max(W, H) * 0.75;
        for (let r = 0; r < 14; r++) {
          c.rotate((Math.PI * 2) / 14);
          c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(54, -rayLen); c.lineTo(-54, -rayLen); c.closePath(); c.fill();
        }
        c.restore();

        // Sweeping stage spotlights from top corners
        const drawBeam = (ox, tx, col) => {
          c.fillStyle = col;
          c.beginPath(); c.moveTo(ox - 20, 0); c.lineTo(ox + 20, 0); c.lineTo(tx + 120, H * 0.92); c.lineTo(tx - 120, H * 0.92); c.closePath(); c.fill();
        };
        drawBeam(W * 0.14, W * (0.32 + Math.sin(ct * 1.9) * 0.16), "rgba(56, 189, 248, 0.09)");
        drawBeam(W * 0.86, W * (0.68 + Math.cos(ct * 1.7) * 0.16), "rgba(244, 114, 182, 0.09)");
        if (ct >= 7.55) drawBeam(W * 0.5, W * 0.5, "rgba(253, 224, 71, 0.14)");
      }

      // Pre-fanfare suspense tease (0.00s .. 1.18s)
      if (ct < 1.18) {
        const pulse = 1 + Math.sin(ct * 12) * 0.08;
        const cSz = Math.round(Math.min(108, W * 0.09));
        c.save();
        c.translate(W * 0.5, H * 0.38);
        c.scale(pulse, pulse);
        c.fillStyle = "rgba(250, 204, 21, 0.22)";
        c.beginPath(); c.arc(0, 0, cSz * 0.62, 0, Math.PI * 2); c.fill();
        c.drawImage(atlas.giantCookie, -cSz * 0.5, -cSz * 0.5, cSz, cSz);
        c.restore();

        c.save();
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = "#fde047";
        c.font = `900 ${Math.round(Math.min(18, W * 0.015))}px 'Plus Jakarta Sans', sans-serif`;
        c.fillText("🚨 SECRET POST-CREDITS BONUS · 비밀 쿠키영상 🚨", W * 0.5, H * 0.56);
        c.fillStyle = "#ffffff";
        c.font = `900 ${Math.round(Math.min(40, W * 0.034))}px 'Plus Jakarta Sans', sans-serif`;
        c.fillText("WHO IS THE 2026 TAP SUPERSTAR?!", W * 0.5, H * 0.63);
        c.restore();
      }

      // Main Superstar Ceremony Stage (1.18s .. 11.45s)
      if (ct >= 1.18 && ct < 11.45) {
        // Chunky Gold Mario Party Stage Header Ribbon!
        const ribPop = easeOutBack(Math.min(1, (ct - 1.18) / 0.35));
        const isSup = ct >= 7.55;
        const ribText = isSup
          ? "★ WONTON IS THE 2026 TAP SUPERSTAR!! ★"
          : (ct >= 6.55 ? "★ AND YOUR 2026 SUPERSTAR IS… ★" : "★ 2026 TEAM FLAMINGO SUPERSTAR AWARDS ★");
        c.save();
        c.translate(W * 0.5, Math.max(76, H * 0.115));
        c.scale(0.8 + 0.2 * ribPop, 0.8 + 0.2 * ribPop);
        c.font = `900 ${Math.round(Math.min(isSup ? 28 : 25, W * 0.023))}px 'Plus Jakarta Sans', sans-serif`;
        const rw = Math.min(W * 0.84, Math.max(460, c.measureText(ribText).width + 64));
        const rh = 52;
        // 3D beveled arcade ribbon shadow + golden gradient pill
        c.fillStyle = isSup ? "#9d174d" : "#1e1b4b";
        c.beginPath(); c.roundRect(-rw * 0.5, -rh * 0.5 + 5, rw, rh, 999); c.fill();
        const rGrad = c.createLinearGradient(-rw * 0.5, 0, rw * 0.5, 0);
        if (isSup) {
          rGrad.addColorStop(0, "#f59e0b"); rGrad.addColorStop(0.5, "#ec4899"); rGrad.addColorStop(1, "#f59e0b");
        } else {
          rGrad.addColorStop(0, "#2563eb"); rGrad.addColorStop(0.5, "#7c3aed"); rGrad.addColorStop(1, "#2563eb");
        }
        c.fillStyle = rGrad;
        c.strokeStyle = "#fef08a";
        c.lineWidth = 3;
        c.beginPath(); c.roundRect(-rw * 0.5, -rh * 0.5, rw, rh, 999); c.fill(); c.stroke();
        c.textAlign = "center"; c.textBaseline = "middle";
        c.lineWidth = 4; c.strokeStyle = "rgba(15, 23, 42, 0.85)";
        c.strokeText(ribText, 0, 1);
        c.fillStyle = isSup ? "#fef08a" : "#ffffff";
        c.fillText(ribText, 0, 1);
        c.restore();

        // Subtitle pill after cymbal crash (2.95s)
        if (ct >= 2.95 && ct < 7.55) {
          c.save();
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillStyle = "#fde68a";
          c.font = `800 ${Math.round(Math.min(15, W * 0.013))}px 'Plus Jakarta Sans', sans-serif`;
          c.fillText("🔍 820 PHOTOS AUDITED · 134 LIVE LEADERBOARDS · 9,579,302+ TOTAL TAPS!", W * 0.5, Math.max(118, H * 0.175));
          c.restore();
        }

        // Superstar Stage Pedestals!
        const floorY = H * 0.79;
        const drawStagePedestal = (cx, pw, ph, riseU, colTop, colBot, rimCol, rankTxt, nameTxt, tapsTxt, subTxt, spIdx, isChamp) => {
          if (riseU <= 0) return;
          const e = easeOutBack(Math.min(1, riseU));
          const curH = ph * e;
          const topY = floorY - curH;
          c.save();
          // Soft outer rim glow for champion (zero shadowBlur!)
          if (isChamp) {
            c.strokeStyle = "rgba(253, 224, 71, 0.28)";
            c.lineWidth = 12;
            c.beginPath(); c.roundRect(cx - pw * 0.5, topY, pw, curH, [20, 20, 6, 6]); c.stroke();
          }
          const pg = c.createLinearGradient(cx, topY, cx, floorY);
          pg.addColorStop(0, colTop); pg.addColorStop(1, colBot);
          c.fillStyle = pg;
          c.strokeStyle = rimCol;
          c.lineWidth = isChamp ? 3.8 : 2.5;
          c.beginPath(); c.roundRect(cx - pw * 0.5, topY, pw, curH, [20, 20, 6, 6]); c.fill(); c.stroke();
          // Shiny top rim cap
          c.fillStyle = "rgba(255, 255, 255, 0.22)";
          c.beginPath(); c.roundRect(cx - pw * 0.5 + 6, topY + 5, pw - 12, 10, 999); c.fill();

          // Character bouncing joyfully on top of pedestal!
          const bob = Math.abs(Math.sin(ct * (isChamp ? 8.2 : 6.0) + cx)) * (isChamp ? 15 : 9);
          const charY = topY - (isChamp ? 64 : 50) - bob;
          if (isChamp) {
            c.save();
            c.translate(cx, charY);
            c.rotate(ct * 1.5);
            c.strokeStyle = "rgba(254, 240, 138, 0.85)";
            c.lineWidth = 3.2;
            c.setLineDash([12, 8]);
            c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.stroke();
            c.restore();
          }
          if (spIdx >= 0) {
            drawSpriteByIdx(spIdx, cx, charY, isChamp ? 116 : 90, Math.sin(ct * 6 + cx) * 0.08);
          } else {
            c.drawImage(atlas.fire, cx - 32, charY - 32, 64, 64);
          }

          // Falling Golden Superstar Crown landing on Wonton's head!
          if (isChamp) {
            const crownU = Math.min(1, Math.max(0, (ct - 7.62) / 0.42));
            const crownY = (charY - 190) + 126 * (1 - Math.pow(1 - crownU, 3));
            c.drawImage(atlas.crown, cx - 28, crownY - 28, 56, 56);
          }

          // Pedestal stats text
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillStyle = rimCol;
          c.font = `900 ${isChamp ? 16 : 13.5}px 'Plus Jakarta Sans', sans-serif`;
          c.fillText(rankTxt, cx, topY + 29);
          c.fillStyle = "#ffffff";
          c.font = `900 ${isChamp ? 23 : 18.5}px 'Plus Jakarta Sans', sans-serif`;
          c.fillText(nameTxt, cx, topY + 56);
          c.fillStyle = "#fef08a";
          c.font = `900 ${isChamp ? 34 : 25}px 'Plus Jakarta Sans', monospace`;
          c.fillText(tapsTxt, cx, topY + 90);
          c.fillStyle = "#e0e7ff";
          c.font = `700 ${isChamp ? 13.5 : 12}px 'Plus Jakarta Sans', sans-serif`;
          c.fillText(subTxt, cx, topY + 119);
          c.restore();
        };

        const pw = Math.min(252, W * 0.235);
        // 3rd Place pops on 3.55s brass hit! (Bluebird with his pixel bird sprite!)
        drawStagePedestal(W * 0.775, pw, Math.min(168, H * 0.25), (ct - 3.55) / 0.45,
          "rgba(56, 189, 248, 0.42)", "rgba(30, 58, 138, 0.94)", "#7dd3fc",
          "🥉 3RD PLACE", "Bluebird (블루버드)", "793,531", "8.28% · 47 streams · 9× #1", 1, false);
        // 2nd Place pops on 5.15s brass hit!
        drawStagePedestal(W * 0.225, pw, Math.min(212, H * 0.31), (ct - 5.15) / 0.45,
          "rgba(244, 114, 182, 0.44)", "rgba(80, 7, 68, 0.94)", "#fbcfe8",
          "🥈 2ND PLACE", "TP AUJ", "2,216,208", "23.14% · 127 streams · 10× #1", 11, false);

        // Giant Spinning Mystery Superstar Star during 6.55s .. 7.55s crescendo!
        if (ct >= 6.55 && ct < 7.55) {
          const buildU = (ct - 6.55) / 1.0;
          const sc = 0.65 + buildU * 0.75 + Math.sin(ct * 26) * 0.08;
          c.save();
          c.translate(W * 0.5, H * 0.48);
          c.rotate(ct * 5.2);
          c.scale(sc, sc);
          drawStarPath(c, 0, 0, 74, 34, 5);
          c.fillStyle = "#fde047";
          c.strokeStyle = "#ffffff";
          c.lineWidth = 5;
          c.fill(); c.stroke();
          c.restore();
          c.save();
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillStyle = "#7c2d12";
          c.font = "900 44px 'Plus Jakarta Sans', sans-serif";
          c.fillText("?", W * 0.5, H * 0.485);
          c.restore();
        }

        // #1 SUPERSTAR launches on 7.55s MASSIVE GRAND CHORD!
        drawStagePedestal(W * 0.5, Math.min(315, W * 0.295), Math.min(278, H * 0.40), (ct - 7.55) / 0.48,
          "rgba(250, 204, 21, 0.52)", "rgba(88, 28, 135, 0.96)", "#fef08a",
          "👑 #1 TAP SUPERSTAR", "Wonton (Won Moon)", "4,016,360+", "41.93% · 102× #1!! · Peak 101,452", 6, true);

        // Secondary brass hit (8.55s): Cheeky Wonton quote speech bubble + red/gold Steel Finger seal!
        if (ct >= 8.55) {
          const qp = easeOutBack(Math.min(1, (ct - 8.55) / 0.30));
          // Speech bubble neatly tucked top-right of Wonton (above #3 podium, zero overlap!)
          const qTxt = "“I got bored of chatting, so I just tap.” 🌙";
          c.save();
          c.translate(W * 0.775, Math.max(146, H * 0.22));
          c.scale(qp, qp);
          c.font = `800 ${Math.round(Math.min(14, W * 0.012))}px 'Plus Jakarta Sans', sans-serif`;
          const qw = Math.min(W * 0.36, c.measureText(qTxt).width + 30);
          c.fillStyle = "rgba(18, 14, 52, 0.94)";
          c.strokeStyle = "#f472b6";
          c.lineWidth = 2.4;
          c.beginPath(); c.roundRect(-qw * 0.5, -20, qw, 40, 14); c.fill(); c.stroke();
          c.fillStyle = "#ffe4e6";
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(qTxt, 0, 1);
          c.restore();

          // Red/Gold Steel Finger comic seal at bottom of #1 pedestal!
          const stampTxt = "🏆 강철 손가락 인증 · 102× #1 · 4M+ TAPS · PEAK 101,452!";
          c.save();
          c.translate(W * 0.5, floorY - 30);
          c.rotate(-0.032);
          c.scale(1.45 - 0.45 * Math.min(1, qp), 1.45 - 0.45 * Math.min(1, qp));
          c.font = `900 ${Math.round(Math.min(14.5, W * 0.0124))}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
          const stW = Math.max(390, c.measureText(stampTxt).width + 42);
          c.fillStyle = "#e11d48";
          c.strokeStyle = "#fef08a";
          c.lineWidth = 2.6;
          c.beginPath(); c.roundRect(-stW * 0.5, -19, stW, 38, 10); c.fill(); c.stroke();
          c.fillStyle = "#ffffff";
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(stampTxt, 0, 1);
          c.restore();
        }

        // ALL 14 Flamingo Family pixel riders cheering & hopping along the bottom front-row audience rail!!
        const crowdSpriteH = Math.round(Math.max(58, Math.min(76, W * 0.048)));
        const crowdY = Math.min(H - 94, floorY + 46);
        const crowdStep = (W * 0.91) / Math.max(1, SQUAD_DEFS.length - 1);
        const cheerAmp = ct >= 7.55 ? 16 : 7;
        const cheerFreq = ct >= 7.55 ? 10.5 : 6.2;
        for (let si = 0; si < SQUAD_DEFS.length; si++) {
          const cx = W * 0.045 + si * crowdStep;
          const hop = Math.abs(Math.sin(ct * cheerFreq + si * 0.65)) * cheerAmp;
          drawSpriteByIdx(si, cx, crowdY - hop, crowdSpriteH, Math.sin(ct * 5 + si) * 0.06, si >= 7);
        }

        // Brief bright celebratory gold flash right on the 7.55s Superstar hit!
        if (ct >= 7.55 && ct < 7.82) {
          c.fillStyle = `rgba(254, 249, 195, ${(0.55 * (1 - (ct - 7.55) / 0.27)).toFixed(3)})`;
          c.fillRect(0, 0, W, H);
        }
      }

      // Iconic Mario Party 5-Point GOLDEN STAR WIPE during silence gap (10.55s .. 12.40s)!
      if (ct >= 10.55) {
        const wipeU = Math.min(1, (ct - 10.55) / 0.78);
        const maxR = Math.hypot(W, H) * 1.15;
        const curR = maxR * (wipeU * wipeU);
        c.save();
        c.translate(W * 0.5, H * 0.5);
        c.rotate(wipeU * Math.PI * 0.65);
        drawStarPath(c, 0, 0, curR, curR * 0.45, 5);
        c.fillStyle = "#facc15";
        c.strokeStyle = "#ffffff";
        c.lineWidth = 8;
        c.fill(); c.stroke();
        c.restore();

        if (ct >= 11.35) {
          const tp = easeOutBack(Math.min(1, (ct - 11.35) / 0.30));
          c.save();
          c.translate(W * 0.5, H * 0.48);
          c.scale(tp, tp);
          c.textAlign = "center"; c.textBaseline = "middle";
          c.font = `900 ${Math.round(Math.min(46, W * 0.04))}px 'Plus Jakarta Sans', sans-serif`;
          c.lineWidth = 8; c.strokeStyle = "#1e1b4b";
          c.strokeText("★ BONUS STARS & TAP RESULTS! ★", 0, 0);
          c.fillStyle = "#ffffff";
          c.fillText("★ BONUS STARS & TAP RESULTS! ★", 0, 0);
          c.font = `900 ${Math.round(Math.min(20, W * 0.017))}px 'Plus Jakarta Sans', 'Noto Sans KR', sans-serif`;
          c.fillStyle = "#581c87";
          c.fillText("2026 TEAM FLAMINGO · 좋아요 누적 랭킹 결과 발표!", 0, 44);
          c.restore();
        }
      }
    }

    // ==================== ACT 2 (12.40s – 22.66s): BEAT-SYNCED MARIO PARTY LINE GRAPH & BONUS STARS! ====================
    else if (ct < COOKIE_BOARD_T) {
      drawBunting(0.95);

      // Exact 16-beat (4-bar) sweep locked to Mario Party 9 Result Screen groove: 13.00s -> 20.73s!
      const raceU = Math.max(0, Math.min(1, (ct - COOKIE_GROOVE_T0) / (COOKIE_GROOVE_BEAT * 16)));
      const { vals, total, label, isRecord } = interpRaceAt(raceU);

      if (!cookieStageEvents.has("a2_groove")) {
        cookieStageEvents.add("a2_groove");
        cookiePopups = [];
        cookieShockwave = 0.80;
        spawnCookieBurst(W * 0.5, H * 0.5, 30, ["#fde047", "#f472b6", "#38bdf8", "#4ade80"], true);
      }
      if (isRecord && !cookieStageEvents.has("a2_nov29")) {
        cookieStageEvents.add("a2_nov29");
        cookieShake = 9;
        cookieShockwave = 0.90;
        spawnCookieBurst(W * 0.52, H * 0.34, 28, ["#fde047", "#f472b6", "#38bdf8", "#ffffff"], true);
      }
      if (raceU >= 0.995 && !cookieStageEvents.has("a2_finish")) {
        cookieStageEvents.add("a2_finish");
        cookieShockwave = 0.85;
        spawnCookieBurst(W * 0.68, H * 0.28, 32, ["#fde047", "#f472b6", "#38bdf8", "#4ade80"], true);
      }

      // Compute dynamic live rank order for the right-side Standings Panel
      const order = COOKIE_RACE_RACERS.map((r, idx) => ({ idx, val: vals[idx] }))
        .sort((a, b) => b.val - a.val || a.idx - b.idx);
      const targetSlot = new Array(COOKIE_RACE_RACERS.length).fill(0);
      order.forEach((o, rankIdx) => { targetSlot[o.idx] = rankIdx; });
      for (let i = 0; i < COOKIE_RACE_RACERS.length; i++) {
        cookieRacerY[i] += (targetSlot[i] - cookieRacerY[i]) * Math.min(1, dt * 12);
      }

      // Header bar cleanly below top bunting & Skip/Episodes buttons!
      const hdrY = Math.max(88, H * 0.122);
      c.save();
      c.textAlign = "left"; c.textBaseline = "middle";
      c.fillStyle = "#fde047";
      c.font = `900 ${Math.round(Math.min(14.5, W * 0.0125))}px 'Plus Jakarta Sans', sans-serif`;
      c.fillText("⭐ 2026 TAP TRAJECTORY · 좋아요 누적 추이 그래프", W * 0.055, hdrY - 14);
      c.fillStyle = isRecord ? "#fef08a" : "#ffffff";
      c.font = `900 ${Math.round(Math.min(28, W * 0.024))}px 'Plus Jakarta Sans', sans-serif`;
      c.fillText(label, W * 0.055, hdrY + 17);

      // Right-aligned bouncy live Superstar Scoreboard counter
      const totW = Math.min(272, W * 0.26), totH = 56;
      const totX = W * 0.945 - totW, totY = hdrY - 25;
      c.save();
      c.translate(totX + totW * 0.5, totY + totH * 0.5);
      const scB = 1 + beatPulse * 0.028;
      c.scale(scB, scB);
      c.fillStyle = "rgba(18, 22, 68, 0.92)";
      c.strokeStyle = "#fde047";
      c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(-totW * 0.5, -totH * 0.5, totW, totH, 14); c.fill(); c.stroke();
      c.textAlign = "right";
      c.fillStyle = "#fde68a";
      c.font = "900 10.5px 'Plus Jakarta Sans', sans-serif";
      c.fillText("⭐ FULL-YEAR AUDITED TAPS", totW * 0.5 - 14, -12);
      c.fillStyle = "#ffffff";
      c.font = `900 ${Math.round(Math.min(25, W * 0.021))}px 'Plus Jakarta Sans', monospace`;
      c.fillText(total.toLocaleString(), totW * 0.5 - 14, 12);
      c.restore();
      c.restore();

      // Main Gold-Trimmed Mario Party Arcade Line Graph (left 60%) + Live Rankings (right 26%)
      const gx = W * 0.095;
      const gw = W * 0.595;
      const gx2 = gx + gw;
      const gy = Math.max(170, H * 0.242);
      const gh = Math.min(358, H - gy - 156);
      const gy2 = gy + gh;

      // Dedicated Jun 21 1st-Anniversary 101K Record Night pill above chart!
      if (isRecord) {
        const recTxt = "👑 JUN 21 1ST ANNIV: WONTON HITS 101,452 TAPS IN ONE NIGHT!! 👑";
        c.save();
        c.font = `900 ${Math.round(Math.min(14, W * 0.012))}px 'Plus Jakarta Sans', sans-serif`;
        const rw = Math.min(W * 0.84, c.measureText(recTxt).width + 34);
        const ry = gy - 23;
        c.fillStyle = "rgba(250, 204, 21, 0.24)";
        c.strokeStyle = "#fef08a";
        c.lineWidth = 2;
        c.beginPath(); c.roundRect(gx + gw * 0.5 - rw * 0.5, ry - 13, rw, 26, 999); c.fill(); c.stroke();
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = "#fef08a";
        c.fillText(recTxt, gx + gw * 0.5, ry + 0.5);
        c.restore();
      }

      const Y_MAX = 4200000;
      const valToY = (v) => gy2 - Math.pow(Math.max(0, Math.min(Y_MAX, v)) / Y_MAX, 0.62) * (gh - 18) - 6;
      const uToX = (u) => gx + Math.max(0, Math.min(1, u)) * gw;

      // Gold-bordered Mario Party chart container
      c.save();
      c.fillStyle = "rgba(12, 16, 52, 0.88)";
      c.strokeStyle = "#fde047";
      c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(gx - 8, gy - 8, gw + 16, gh + 16, 18); c.fill(); c.stroke();

      // Jun 21 (101K Night!) golden spotlight band
      if (raceU >= 0.12) {
        const jx = uToX(0.16);
        c.fillStyle = isRecord ? "rgba(250, 204, 21, 0.18)" : "rgba(250, 204, 21, 0.07)";
        c.fillRect(jx - 14, gy - 4, 28, gh + 8);
      }

      // Y-axis gridlines (Full-year 0 -> 4M scale!)
      const yTicks = [
        { v: 0, lbl: "0" }, { v: 250000, lbl: "250K" }, { v: 500000, lbl: "500K" },
        { v: 1000000, lbl: "1M" }, { v: 2000000, lbl: "2M" }, { v: 3000000, lbl: "3M" }, { v: 4000000, lbl: "4M" }
      ];
      c.font = "800 11px 'Plus Jakarta Sans', monospace";
      c.textAlign = "right"; c.textBaseline = "middle";
      yTicks.forEach((tk) => {
        const y = valToY(tk.v);
        const hi = tk.v === 1000000 || tk.v === 4000000;
        c.strokeStyle = hi ? "rgba(253, 224, 71, 0.28)" : "rgba(199, 210, 254, 0.14)";
        c.lineWidth = hi ? 1.5 : 1;
        c.beginPath(); c.moveTo(gx, y); c.lineTo(gx2, y); c.stroke();
        c.fillStyle = hi ? "#fde047" : "#e0e7ff";
        c.fillText(tk.lbl, gx - 14, y);
      });

      // X-axis 7-month date markers (Jun 3 -> Dec 28)
      const dateLabels = ["Jun 3", "Jun 21 👑", "Jul 31", "Aug 26", "Sep 30", "Oct 30", "Nov 29", "Dec 28"];
      c.textAlign = "center"; c.textBaseline = "top";
      COOKIE_RACE_KEYS.forEach((k, i) => {
        const x = uToX(k.u);
        c.strokeStyle = i === 1 ? "rgba(253, 224, 71, 0.26)" : "rgba(199, 210, 254, 0.10)";
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy2); c.stroke();
        c.fillStyle = i === 1 ? "#fde047" : (raceU >= k.u - 0.02 ? "#ffffff" : "rgba(199, 210, 254, 0.62)");
        c.font = `${i === 1 ? "900" : "700"} 11px 'Plus Jakarta Sans', sans-serif`;
        c.fillText(dateLabels[i], x, gy2 + 12);
      });

      // Live vertical playhead sweep line
      const curX = uToX(raceU);
      c.strokeStyle = "rgba(254, 240, 138, 0.45)";
      c.lineWidth = 1.8;
      c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(curX, gy); c.lineTo(curX, gy2); c.stroke();
      c.setLineDash([]);

      // Draw all 6 curves back-to-front (ZERO shadowBlur!)
      [5, 4, 3, 2, 1, 0].forEach((idx) => {
        const r = COOKIE_RACE_RACERS[idx];
        const pts = [];
        for (let k = 0; k < COOKIE_RACE_KEYS.length; k++) {
          const kk = COOKIE_RACE_KEYS[k];
          if (kk.u < raceU) pts.push({ x: uToX(kk.u), y: valToY(kk.vals[idx]) });
          else break;
        }
        pts.push({ x: curX, y: valToY(vals[idx]) });
        if (pts.length < 2) return;

        if (idx === 0) {
          const areaG = c.createLinearGradient(0, gy, 0, gy2);
          areaG.addColorStop(0, "rgba(250, 204, 21, 0.22)");
          areaG.addColorStop(1, "rgba(244, 114, 182, 0.02)");
          c.fillStyle = areaG;
          c.beginPath();
          c.moveTo(pts[0].x, gy2);
          pts.forEach((pt) => c.lineTo(pt.x, pt.y));
          c.lineTo(pts[pts.length - 1].x, gy2);
          c.closePath();
          c.fill();
        }

        c.lineCap = "round"; c.lineJoin = "round";
        c.strokeStyle = r.colA;
        c.globalAlpha = idx <= 1 ? 0.28 : 0.18;
        c.lineWidth = idx === 0 ? 10 : 7;
        c.beginPath();
        pts.forEach((pt, pi) => (pi === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y)));
        c.stroke();

        c.globalAlpha = 1;
        c.strokeStyle = r.colA;
        c.lineWidth = idx === 0 ? 4.0 : (idx <= 2 ? 3.1 : 2.4);
        c.beginPath();
        pts.forEach((pt, pi) => (pi === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y)));
        c.stroke();

        const tip = pts[pts.length - 1];
        c.fillStyle = "#ffffff";
        c.strokeStyle = r.colA;
        c.lineWidth = 2.6;
        c.beginPath(); c.arc(tip.x, tip.y, idx === 0 ? 6 + beatPulse * 2 : 4.5, 0, Math.PI * 2); c.fill(); c.stroke();

        // Pixel riders hopping in sync with the 124.25 BPM Mario Party beat!
        if (vals[idx] > 0 && idx <= 3) {
          const hop = beatBounce * (idx === 0 ? 6 : 4);
          if (r.spriteIdx >= 0) {
            const sprH = idx === 0 ? 48 : (idx === 3 ? 30 : 36);
            const sprOff = idx === 3 ? 16 : 24;
            drawSpriteByIdx(r.spriteIdx, tip.x + 2, tip.y - sprOff - hop, sprH, Math.sin(rawBeat * Math.PI + idx) * 0.06);
          } else {
            c.drawImage(atlas.fire, tip.x - 13, tip.y - 30 - hop, 26, 26);
          }
        }
      });

      // Milestone Callout Pins right on the graph
      const drawPin = (px, py, txt, col, above = true) => {
        c.save();
        c.font = "900 11px 'Plus Jakarta Sans', sans-serif";
        const tw = c.measureText(txt).width + 18;
        const bx = Math.max(gx + 6, Math.min(gx2 - tw - 6, px - tw * 0.5));
        const by = above ? Math.max(gy + 8, py - 32) : Math.min(gy2 - 26, py + 12);
        c.fillStyle = "rgba(15, 20, 62, 0.95)";
        c.strokeStyle = col;
        c.lineWidth = 1.8;
        c.beginPath(); c.roundRect(bx, by, tw, 22, 999); c.fill(); c.stroke();
        c.fillStyle = col;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(txt, bx + tw * 0.5, by + 11.5);
        c.restore();
      };
      if (raceU >= 0.16) drawPin(uToX(0.16), valToY(446567), "👑 101,452 Record!", "#fde047", true);
      if (raceU >= 0.34) drawPin(uToX(0.34), valToY(946846), "🚀 TP passes #2!", "#f9a8d4", true);
      if (raceU >= 0.88) drawPin(uToX(0.90), valToY(3600007), "🔥 3.6M+ & 161K!", "#7dd3fc", false);
      c.restore();

      // Right-hand LIVE SUPERSTAR RANKINGS panel
      const sideX = gx2 + 24;
      const sideW = W * 0.945 - sideX;
      const rowStep = Math.min(56, (gh - 22) / 6);
      const rowH = Math.min(48, rowStep - 6);
      c.save();
      c.fillStyle = "rgba(12, 16, 52, 0.88)";
      c.strokeStyle = "#fde047";
      c.lineWidth = 2.2;
      c.beginPath(); c.roundRect(sideX, gy - 8, sideW, gh + 16, 18); c.fill(); c.stroke();

      c.fillStyle = "#fde047";
      c.font = "900 11px 'Plus Jakarta Sans', sans-serif";
      c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText("★ LIVE RANKINGS", sideX + 14, gy + 10);

      COOKIE_RACE_RACERS.forEach((r, idx) => {
        const ry = gy + 24 + cookieRacerY[idx] * rowStep;
        const rankNum = targetSlot[idx] + 1;
        const val = vals[idx];

        c.fillStyle = rankNum === 1 ? "rgba(250, 204, 21, 0.22)" : "rgba(255, 255, 255, 0.06)";
        c.strokeStyle = rankNum === 1 ? "#fde047" : "rgba(147, 197, 253, 0.26)";
        c.lineWidth = rankNum === 1 ? 1.8 : 1.2;
        c.beginPath(); c.roundRect(sideX + 10, ry, sideW - 20, rowH, 11); c.fill(); c.stroke();

        c.fillStyle = r.colA;
        c.beginPath(); c.roundRect(sideX + 10, ry + 5, 4.5, rowH - 10, 4); c.fill();

        if (r.spriteIdx >= 0) {
          drawSpriteByIdx(r.spriteIdx, sideX + 34, ry + rowH * 0.5, rowH * 0.82);
        } else {
          c.drawImage(r.emoji === "⭐" ? atlas.star : atlas.fire, sideX + 21, ry + rowH * 0.5 - 13, 26, 26);
        }

        c.textAlign = "left"; c.textBaseline = "middle";
        c.fillStyle = rankNum === 1 ? "#fef08a" : "#ffffff";
        c.font = `800 ${Math.round(Math.min(12.5, sideW * 0.055))}px 'Plus Jakarta Sans', sans-serif`;
        c.fillText(`${rankNum === 1 ? "👑 " : `#${rankNum} `}${r.name}`, sideX + 54, ry + rowH * 0.34);

        c.fillStyle = r.colA;
        c.font = `900 ${Math.round(Math.min(16, sideW * 0.070))}px 'Plus Jakarta Sans', monospace`;
        c.fillText(val.toLocaleString(), sideX + 54, ry + rowH * 0.72);
      });
      c.restore();

      // 3 MARIO PARTY "BONUS STAR" TROPHY CARDS unlocking cleanly along the bottom strip!
      const bonusY = gy2 + 40;
      const bonusCards = [
        { u: 0.16, title: "⭐ 100K RECORD STAR",     val: "Wonton · 101,452 (Jun 21!)",  col: "#fde047" },
        { u: 0.45, title: "⭐ IRON ATTENDANCE STAR", val: "TP AUJ · 127/134 Streams!",   col: "#f472b6" },
        { u: 0.82, title: "⭐ 102× #1 CROWN STAR",   val: "Wonton · 102× #1 (4.01M+!)",  col: "#7dd3fc" }
      ];
      const totalSpanW = (W * 0.945) - (gx - 8);
      const cardGap = 14;
      const cardW = (totalSpanW - cardGap * 2) / 3;
      const cardH = 48;
      bonusCards.forEach((bc, bi) => {
        const bx = (gx - 8) + bi * (cardW + cardGap);
        const unlocked = raceU >= bc.u;
        const pop = unlocked ? easeOutBack(Math.min(1, (raceU - bc.u) / 0.08)) : 0;
        c.save();
        c.translate(bx + cardW * 0.5, bonusY + cardH * 0.5);
        const sc = unlocked ? (0.85 + 0.15 * pop + beatPulse * 0.025) : 1;
        c.scale(sc, sc);
        c.fillStyle = unlocked ? "rgba(22, 28, 86, 0.92)" : "rgba(12, 16, 48, 0.52)";
        c.strokeStyle = unlocked ? bc.col : "rgba(148, 163, 184, 0.24)";
        c.lineWidth = unlocked ? 2.2 : 1.2;
        c.beginPath(); c.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 13); c.fill(); c.stroke();
        c.textAlign = "center"; c.textBaseline = "middle";
        if (unlocked) {
          c.fillStyle = bc.col;
          c.font = "900 11.5px 'Plus Jakarta Sans', sans-serif";
          c.fillText(bc.title, 0, -9);
          c.fillStyle = "#ffffff";
          c.font = "800 13px 'Plus Jakarta Sans', sans-serif";
          c.fillText(bc.val, 0, 10);
        } else {
          c.fillStyle = "rgba(199, 210, 254, 0.55)";
          c.font = "800 12px 'Plus Jakarta Sans', sans-serif";
          c.fillText("⭐ BONUS STAR LOCKED…", 0, 1);
        }
        c.restore();
      });

      // Opening star iris fade-out during 12.40s .. 12.78s (smooth Mario Party cut-in!)
      if (ct < 12.78) {
        const fAlpha = Math.max(0, 1 - (ct - 12.40) / 0.38);
        c.fillStyle = `rgba(250, 204, 21, ${(fAlpha * 0.85).toFixed(3)})`;
        c.fillRect(0, 0, W, H);
      }
    }

    // ==================== ACT 3 (22.66s – 42.66s): LIVE BEAT-SYNCED MARIO PARTY 9 RESULT SCREEN (20s THEN STOP) ====================
    else {
      drawBunting(0.88);
      if (!cookieBoardShown) revealCookieBoard();

      const liveGroove = !cookieEnded && !cookiePaused;
      // Gentle ambient party star bursts on the margins while active (stops cleanly after 20s!)
      if (liveGroove && Math.random() < 0.025) {
        const sideX = Math.random() < 0.5 ? W * (0.04 + Math.random() * 0.08) : W * (0.88 + Math.random() * 0.08);
        spawnCookieBurst(sideX, H * (0.16 + Math.random() * 0.56), 12, ["#fde047", "#f472b6", "#38bdf8", "#4ade80"], true);
      }

      // 6 Flamingo Family pixel riders hopping on the exact 124.25 BPM beat (settle calmly once the 20s leaderboard finishes!)
      const bA = liveGroove ? beatBounce * 13 : 0;
      const bB = liveGroove ? Math.abs(Math.sin((Math.max(0, rawBeat) + 0.5) * Math.PI)) * 13 : 0;
      const tilt = liveGroove ? Math.sin(rawBeat * Math.PI) * 0.09 : 0;
      drawSpriteByIdx(6,  W * 0.048, H * 0.28 - bA, 62, tilt);
      drawSpriteByIdx(2,  W * 0.048, H * 0.52 - bB, 56, -tilt);
      drawSpriteByIdx(7,  W * 0.048, H * 0.75 - bA, 56, tilt);

      drawSpriteByIdx(11, W * 0.952, H * 0.28 - bB, 60, -tilt, true);
      drawSpriteByIdx(0,  W * 0.952, H * 0.52 - bA, 62, tilt, true);
      drawSpriteByIdx(10, W * 0.952, H * 0.75 - bB, 56, -tilt, true);
    }

    // Floating comic popups (foreground layer)
    for (let i = cookiePopups.length - 1; i >= 0; i--) {
      const pp = cookiePopups[i];
      pp.y += pp.vy * dt;
      pp.life -= pp.decay * dt;
      if (pp.life <= 0) { cookiePopups.splice(i, 1); continue; }
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, pp.life * 1.4));
      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `900 ${pp.size}px 'Plus Jakarta Sans', sans-serif`;
      c.lineWidth = 4; c.strokeStyle = "#1e1b4b";
      c.strokeText(pp.text, pp.x, pp.y);
      c.fillStyle = pp.col;
      c.fillText(pp.text, pp.x, pp.y);
      c.restore();
    }

    c.restore();
  }

  function getCookieBarTime() {
    return Math.max(0, Math.min(COOKIE_DURATION, cookieClock));
  }

  function notifyCookieTimeBar(force = false) {
    if (!callbacks.onTimeUpdate || !cookieActive) return;
    const now = performance.now();
    if (!force && now - cookieLastBarNotify < 65) return;
    cookieLastBarNotify = now;
    callbacks.onTimeUpdate(getCookieBarTime(), COOKIE_DURATION, !cookiePaused && !cookieEnded);
  }

  function syncCookieFadeout(t) {
    const fadeEl = mountEl ? mountEl.querySelector("#nwCookieFadeout") : null;
    if (!fadeEl) return;
    const raw = (t - COOKIE_FADE_START_T) / COOKIE_FADE_DUR;
    const p = Math.max(0, Math.min(1, raw));
    const eased = p * p * (3 - 2 * p);
    fadeEl.style.opacity = eased.toFixed(4);
    fadeEl.style.pointerEvents = eased > 0.6 ? "auto" : "none";
  }

  function startCookieLoop() {
    if (cookieAnimRaf) cancelAnimationFrame(cookieAnimRaf);
    let prevTs = performance.now();
    const step = (now) => {
      if (!active || !cookieActive || !cookieCanvas || !cookieCtx) { cookieAnimRaf = null; return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      // Sync cookieClock to Mario Party 9 audio: 20s on the final leaderboard (22.66 -> 42.66), then 2.4s fade-out to black!
      if (!cookiePaused && !cookieEnded) {
        if (cookieAudio && !cookieAudio.paused && !cookieAudio.ended) {
          const targetT = cookieAudio.currentTime;
          cookieClock += dt;
          const drift = targetT - cookieClock;
          if (Math.abs(drift) > 0.16) cookieClock = targetT;
          else if (Math.abs(drift) > 0.01) cookieClock += drift * Math.min(1, dt * 12);
        } else {
          cookieClock += dt;
        }
        // Smooth 2.4s audio fade-out matching the visual fade-out to black
        if (cookieAudio) {
          const rem = COOKIE_DURATION - cookieClock;
          cookieAudio.volume = rem < COOKIE_FADE_DUR ? Math.max(0, 0.90 * (rem / COOKIE_FADE_DUR)) : 0.90;
        }
        if (cookieClock >= COOKIE_DURATION) {
          cookieClock = COOKIE_DURATION;
          cookieEnded = true;
          cookiePaused = true;
          if (cookieAudio) {
            try { cookieAudio.pause(); cookieAudio.volume = 0.90; } catch {}
          }
          notifyCookieTimeBar(true);
        }
      }

      syncCookieFadeout(cookieClock);

      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      const cw = cookieCanvas.clientWidth || window.innerWidth;
      const ch = cookieCanvas.clientHeight || window.innerHeight;
      const tw = Math.max(1, Math.round(cw * dpr));
      const th = Math.max(1, Math.round(ch * dpr));
      if (cookieCanvas.width !== tw || cookieCanvas.height !== th) {
        cookieCanvas.width = tw; cookieCanvas.height = th;
      }
      cookieCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawCookieFrame(cookieCtx, cw, ch, cookieClock, (cookiePaused && cookieParticles.length === 0 && cookiePopups.length === 0) ? 0 : dt);
      notifyCookieTimeBar(false);
      cookieAnimRaf = requestAnimationFrame(step);
    };
    cookieAnimRaf = requestAnimationFrame(step);
  }

  function openSecretCookie(skipToBoard = false) {
    if (!mountEl || !active) return;
    clearCookieTimers();
    if (audio && !audio.paused) {
      try { audio.pause(); } catch {}
    }
    cookieActive = true;
    cookiePaused = false;
    cookieEnded = false;
    cookieBoardShown = false;
    cookieLoopOffset = 0;
    cookieClock = skipToBoard ? (COOKIE_BOARD_T + 0.1) : 0;
    cookieParticles = [];
    cookiePopups = [];
    cookieStageEvents.clear();
    cookieShake = 0;
    cookieShockwave = 0;
    cookieRacerY = [0, 1, 2, 3, 4, 5];
    if (window.__setFxActive) window.__setFxActive(false);
    if (canvas) canvas.style.visibility = "hidden";

    // Start Mario Party 9 Superstar & Result Screen soundtrack!
    if (!cookieAudio) {
      cookieAudio = new Audio(COOKIE_AUDIO_SRC);
      cookieAudio.preload = "auto";
    }
    cookieAudio.volume = 0.90;
    cookieAudio.muted = muted;
    try {
      cookieAudio.currentTime = skipToBoard ? COOKIE_BOARD_T : 0;
      cookieAudio.play().catch(() => {});
    } catch {}

    const actionsEl = mountEl.querySelector("#nwEpilogueActions");
    if (actionsEl) {
      epilogueActionsShown = false;
      actionsEl.classList.remove("is-visible");
    }
    const ov = mountEl.querySelector("#nwCookieOverlay");
    if (!ov) return;
    cookieCanvas = ov.querySelector("#nwCookieCanvas");
    cookieCtx = cookieCanvas ? cookieCanvas.getContext("2d", { alpha: false }) : null;
    const board = ov.querySelector("#nwCookieBoard");
    const skipBtn = ov.querySelector("#nwCookieSkipBtn");
    if (board) { board.hidden = true; board.classList.remove("is-bars-live"); }
    if (skipBtn) skipBtn.hidden = !!skipToBoard;
    ov.classList.add("is-open");
    if (skipToBoard) revealCookieBoard();
    syncCookieFadeout(cookieClock);
    if (callbacks.onCookieModeChange) callbacks.onCookieModeChange(true);
    notifyCookieTimeBar(true);
    startCookieLoop();
  }

  function seekCookieTo(sec, shouldPlay = true) {
    if (!cookieActive) openSecretCookie(false);
    cookieClock = Math.max(0, Math.min(COOKIE_DURATION, Number(sec) || 0));
    cookieEnded = cookieClock >= COOKIE_DURATION;
    if (!cookieEnded && shouldPlay) cookiePaused = false;
    cookieLoopOffset = 0;
    cookiePopups = [];
    cookieParticles = [];
    cookieStageEvents.clear();
    cookieShake = 0;
    cookieShockwave = 0;
    if (cookieAudio) {
      try {
        cookieAudio.volume = 0.90;
        cookieAudio.currentTime = cookieClock;
        if (cookieEnded) {
          cookieAudio.pause();
        } else if (shouldPlay && !cookiePaused && cookieAudio.paused) {
          cookieAudio.play().catch(() => {});
        }
      } catch {}
    }
    if (cookieClock >= COOKIE_BOARD_T) {
      revealCookieBoard();
    } else {
      cookieBoardShown = false;
      const ov = mountEl ? mountEl.querySelector("#nwCookieOverlay") : null;
      if (ov) {
        const b = ov.querySelector("#nwCookieBoard");
        const sb = ov.querySelector("#nwCookieSkipBtn");
        if (b) b.hidden = true;
        if (sb) sb.hidden = false;
      }
    }
    // Render one immediate crisp frame for instant visual response
    if (cookieCanvas && cookieCtx) {
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      const cw = cookieCanvas.clientWidth || window.innerWidth;
      const ch = cookieCanvas.clientHeight || window.innerHeight;
      cookieCanvas.width = Math.max(1, Math.round(cw * dpr));
      cookieCanvas.height = Math.max(1, Math.round(ch * dpr));
      cookieCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawCookieFrame(cookieCtx, cw, ch, cookieClock, 0.016);
    }
    syncCookieFadeout(cookieClock);
    notifyCookieTimeBar(true);
  }

  function triggerCookieUserTap() {
    if (!cookieActive || !cookieBoardShown || !mountEl) return;
    cookieUserTaps += 1;
    gameSfx.playCookiePop(cookieUserTaps % 16);
    const btn = mountEl.querySelector("#nwCkTapBtn");
    const sub = mountEl.querySelector("#nwCkTapSub");
    const grand = mountEl.querySelector("#nwCkGrandNum");
    if (btn) {
      btn.classList.remove("is-pop");
      void btn.offsetWidth;
      btn.classList.add("is-pop");
      setTimeout(() => btn.classList.remove("is-pop"), 110);
    }
    if (sub) sub.textContent = `+${cookieUserTaps.toLocaleString()} YOUR TAPS!`;
    if (grand) grand.textContent = (COOKIE_GRAND_BASE + cookieUserTaps).toLocaleString() + "+";
    const W = cookieCanvas ? (cookieCanvas.clientWidth || window.innerWidth) : window.innerWidth;
    const H = cookieCanvas ? (cookieCanvas.clientHeight || window.innerHeight) : window.innerHeight;
    const sideX = cookieUserTaps % 2 === 0 ? W * 0.07 : W * 0.93;
    spawnCookieBurst(sideX, H * 0.35, 14, ["#fde047", "#f472b6", "#38bdf8", "#ffffff"], true);
    spawnCookiePopup(sideX, H * 0.25, cookieUserTaps % 10 === 0 ? `⭐ ${cookieUserTaps} TAPS!!` : "⭐ +1 TAP!", "#fef08a", 20);
  }

  function updateEpilogueUI(t, ended) {
    updateLyricDock(t);
    const actionsEl = mountEl ? mountEl.querySelector("#nwEpilogueActions") : null;
    const skipBtn = mountEl ? mountEl.querySelector("#nwSkipBtn") : null;
    // Keep epilogue buttons tucked away once the secret cookie activates (they live inside the cookie footer!)
    const showActions = !cookieActive && !cookieStartTimer && (ended || t >= 120.8);
    if (actionsEl && showActions !== epilogueActionsShown) {
      epilogueActionsShown = showActions;
      actionsEl.classList.toggle("is-visible", showActions);
    }
    if (skipBtn) skipBtn.hidden = t >= EPILOGUE_REVEAL_T - 0.1 || cookieActive;
  }

  function start(opts = {}) {
    stop();
    mountEl = opts.mountEl;
    callbacks = opts;
    if (!mountEl) return;
    muted = opts.isMuted ? !!opts.isMuted() : false;
    loadSprites();

    const rowsHtml = COOKIE_TAP_STATS.map((st, idx) => {
      const rk = idx + 1;
      const rkCls = rk === 1 ? "r1" : (rk === 2 ? "r2" : (rk === 3 ? "r3" : ""));
      const crown = rk === 1 ? "👑" : (rk === 2 ? "🥈" : (rk === 3 ? "🥉" : `#${rk}`));
      const barW = Math.max(2, Math.min(100, (st.raw / COOKIE_TAP_STATS[0].raw) * 100)).toFixed(1);
      const spr = st.sprite ? `<img class="nw-ck-mini-spr" src="${st.sprite}" alt="" />` : "";
      const winTxt = st.wins > 0 ? `👑 ${st.wins}` : "—";
      const rowDelay = (Math.min(12, idx) * 0.04).toFixed(2);
      return `<tr style="--rd:${rowDelay}s">
        <td class="nw-ck-rk ${rkCls}">${crown}</td>
        <td><div class="nw-ck-person">${spr}<span>${st.name}</span></div></td>
        <td class="num nw-ck-taps-cell">${st.taps}</td>
        <td class="nw-ck-bar-cell"><div class="nw-ck-bar-track"><div class="nw-ck-bar-fill" style="--w:${barW}%"></div></div></td>
        <td class="num">${st.streams}</td>
        <td class="num">${winTxt}</td>
        <td class="num">${st.peak}</td>
        <td class="num">${st.share.toFixed(2)}%</td>
      </tr>`;
    }).join("");

    mountEl.innerHTML = `
      <div class="nw-shell">
        <canvas class="nw-canvas" id="nwCanvas"></canvas>
        <div class="nw-top-controls">
          <button class="nw-pill-btn" id="nwSkipBtn" type="button" title="Jump to Rainbow Epilogue">⏭ Skip to Finale</button>
        </div>
        <div class="nw-lyric-dock is-idle" id="nwLyricDock" aria-live="polite">
          <div class="nw-lyric-top">
            <span class="nw-lyric-eq" aria-hidden="true"><span></span><span></span><span></span></span>
            <div class="nw-lyric-en" id="nwLyricEn"></div>
            <span class="nw-lyric-eq" aria-hidden="true"><span></span><span></span><span></span></span>
          </div>
          <div class="nw-lyric-ko" id="nwLyricKo"></div>
        </div>
        <div class="nw-epilogue-actions" id="nwEpilogueActions">
          <button class="nf-btn-play" id="nwReplayCreditsBtn" type="button">↺&nbsp; Play Again</button>
          <button class="nf-btn-secondary" id="nwReplayMovieBtn" type="button">🎬&nbsp; Replay 2026 Recap</button>
          <button class="nf-btn-secondary" id="nwBackEpisodesBtn" type="button">☰&nbsp; Episodes</button>
        </div>

        <div class="nw-cookie-overlay" id="nwCookieOverlay" aria-live="polite">
          <canvas class="nw-cookie-canvas" id="nwCookieCanvas"></canvas>
          <button class="nw-cookie-skip-btn" id="nwCookieSkipBtn" type="button" hidden>⏭ Skip to Results</button>

          <div class="nw-cookie-board" id="nwCookieBoard" hidden>
            <div class="nw-ck-head">
              <div class="nw-ck-title-group">
                <div class="nw-cookie-pill">★ SECRET BONUS · 2026 SUPERSTAR RESULTS ★</div>
                <h2>🏆 Team Flamingo Tap Results · 좋아요 총결산</h2>
                <p>134 LIVE Leaderboards (May 31 – Dec 28, 2026) · 820 Photos Audited · 54 Ranked Tappers</p>
              </div>
              <div class="nw-ck-head-right">
                <button class="nw-ck-tap-btn" id="nwCkTapBtn" type="button" title="Tap for Bonus Stars!">
                  <span class="nw-ck-tap-btn-main">⭐ TAP FOR BONUS!</span>
                  <span class="nw-ck-tap-btn-sub" id="nwCkTapSub">JOIN THE PARTY</span>
                </button>
                <div class="nw-ck-grand">
                  <div class="nw-ck-grand-num" id="nwCkGrandNum">9,579,302+</div>
                  <div class="nw-ck-grand-lbl">⭐ Full-Year Audited Taps</div>
                </div>
              </div>
            </div>

            <div class="nw-ck-podium">
              <div class="nw-ck-pod is-2" style="--d:0.08s">
                <div class="nw-ck-pod-top">
                  <img class="nw-ck-pod-sprite" src="fam-rider-sparkle.png" alt="TP AUJ" />
                  <div>
                    <div class="nw-ck-pod-rank">🥈 2ND PLACE</div>
                    <div class="nw-ck-pod-name">TP AUJ</div>
                  </div>
                </div>
                <div class="nw-ck-pod-taps">2,216,208</div>
                <div class="nw-ck-pod-meta">23.14% · 127 streams · 10× #1 · Peak 62,757</div>
              </div>

              <div class="nw-ck-pod is-1" style="--d:0.00s">
                <div class="nw-ck-pod-top">
                  <img class="nw-ck-pod-sprite" src="fam-rider-moon.png?v=2" alt="Wonton" />
                  <div>
                    <div class="nw-ck-pod-rank">👑 #1 SUPERSTAR</div>
                    <div class="nw-ck-pod-name">Wonton (Won Moon)</div>
                  </div>
                </div>
                <div class="nw-ck-pod-taps">4,016,360+</div>
                <div class="nw-ck-pod-meta">41.93% · 115 streams · <strong>102× #1!!</strong> · Peak 101,452 (Jun 21)</div>
              </div>

              <div class="nw-ck-pod is-3" style="--d:0.16s">
                <div class="nw-ck-pod-top">
                  <img class="nw-ck-pod-sprite" src="fam-rider-bluebird.png" alt="Bluebird" />
                  <div>
                    <div class="nw-ck-pod-rank">🥉 3RD PLACE</div>
                    <div class="nw-ck-pod-name">Bluebird (블루버드)</div>
                  </div>
                </div>
                <div class="nw-ck-pod-taps">793,531</div>
                <div class="nw-ck-pod-meta">8.28% · 47 streams · 9× #1 · Peak 43,477 (Jul 20)</div>
              </div>
            </div>

            <div class="nw-ck-facts">
              <span class="nw-ck-fact" style="--d:0.16s">👑 Best Single Night: <strong>Wonton — 101,452</strong> (Jun 21 1st Anniv · 299.1K stream!)</span>
              <span class="nw-ck-fact" style="--d:0.22s">⭐ Iron Duo: <strong>Wonton + TP = 65.06%</strong> (6,232,568+ taps!)</span>
              <span class="nw-ck-fact" style="--d:0.28s">🔥 Biggest Group Night: <strong>Aug 1 (186K)</strong> &amp; <strong>Jun 20 (181.5K)</strong></span>
            </div>

            <div class="nw-ck-table-wrap">
              <table class="nw-ck-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Tapper</th>
                    <th class="num">Total Taps</th>
                    <th class="nw-ck-bar-cell">Share Bar</th>
                    <th class="num">Streams</th>
                    <th class="num">#1s</th>
                    <th class="num">Best Night</th>
                    <th class="num">Share</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>

            <div class="nw-ck-foot">
              <span class="nw-ck-note">Audited all 134 LIVE Tap Leaderboards (May–Oct Top-5/10 + Nov–Dec Top-4) · + marks banner/brace-covered nights not guessed</span>
              <div class="nw-ck-actions">
                <button class="nf-btn-secondary" id="nwCkReplayCookieBtn" type="button">⭐&nbsp; Replay Awards</button>
                <button class="nf-btn-play" id="nwCkReplayCreditsBtn" type="button">↺&nbsp; Replay Credits</button>
                <button class="nf-btn-secondary" id="nwCkReplayMovieBtn" type="button">🎬&nbsp; Replay 2026 Recap</button>
                <button class="nf-btn-secondary" id="nwCkBackEpisodesBtn" type="button">☰&nbsp; Episodes</button>
              </div>
            </div>
          </div>
          <div class="nw-cookie-fadeout" id="nwCookieFadeout" aria-hidden="true"></div>
        </div>
      </div>
    `;
    mountEl.hidden = false;
    canvas = mountEl.querySelector("#nwCanvas");
    ctx = canvas.getContext("2d", { alpha: false });
    lyricDockEl = mountEl.querySelector("#nwLyricDock");
    lyricEnEl = mountEl.querySelector("#nwLyricEn");
    lyricKoEl = mountEl.querySelector("#nwLyricKo");

    syncCanvasSize();
    if (typeof ResizeObserver === "function" && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => syncCanvasSize());
      resizeObserver.observe(canvas.parentElement);
    }
    resizeHandler = () => syncCanvasSize();
    window.addEventListener("resize", resizeHandler);

    canvas.addEventListener("pointerdown", (ev) => {
      isPointerDown = true;
      triggerRhythmTap(ev.clientX, ev.clientY);
    });
    pointerupHandler = () => { isPointerDown = false; };
    window.addEventListener("pointerup", pointerupHandler);
    window.addEventListener("pointercancel", pointerupHandler);
    canvas.addEventListener("pointermove", (ev) => {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      const deck = getRhythmDeckRect(r.width, r.height);
      const lx = ev.clientX - r.left, ly = ev.clientY - r.top;
      deckHover = lx >= deck.x && lx <= deck.right && ly >= deck.guideY && ly <= deck.y + deck.h;
      canvas.style.cursor = deckHover ? "pointer" : "default";
    });
    const RHYTHM_KEYS = new Set(["KeyZ", "KeyX", "KeyJ", "KeyK", "Enter"]);
    keydownHandler = (e) => {
      if (!active || e.repeat) return;
      if (RHYTHM_KEYS.has(e.code)) {
        if (e.code === "Enter") e.preventDefault(); // Prevent accidentally clicking focused toolbar buttons!
        heldKeys.add(e.code);
        triggerRhythmTap(null, null);
      }
    };
    keyupHandler = (e) => {
      if (RHYTHM_KEYS.has(e.code)) heldKeys.delete(e.code);
    };
    blurHandler = () => {
      isPointerDown = false;
      heldKeys.clear();
    };
    window.addEventListener("keydown", keydownHandler);
    window.addEventListener("keyup", keyupHandler);
    window.addEventListener("blur", blurHandler);

    const skipBtnEl = mountEl.querySelector("#nwSkipBtn");
    skipBtnEl.addEventListener("click", () => {
      skipBtnEl.blur();
      seekTo(116.80);
      if (audio && audio.paused) audio.play().catch(() => {});
    });
    const replayCreditsNow = () => {
      if (!audio) return;
      hideSecretCookie();
      resetFxState();
      pendingSeekTarget = 0;
      pendingSeekAt = performance.now();
      smoothT = 0;
      epilogueActionsShown = false;
      const aEl = mountEl.querySelector("#nwEpilogueActions");
      if (aEl) aEl.classList.remove("is-visible");
      audio.currentTime = 0;
      audio.play().catch(() => {});
    };
    const replayCredBtn = mountEl.querySelector("#nwReplayCreditsBtn");
    replayCredBtn.addEventListener("click", () => { replayCredBtn.blur(); replayCreditsNow(); });
    mountEl.querySelector("#nwReplayMovieBtn").addEventListener("click", () => {
      if (callbacks.onReplayMovie) callbacks.onReplayMovie();
    });
    mountEl.querySelector("#nwBackEpisodesBtn").addEventListener("click", () => {
      if (callbacks.onBackEpisodes) callbacks.onBackEpisodes();
    });

    const ckSkipBtn = mountEl.querySelector("#nwCookieSkipBtn");
    if (ckSkipBtn) ckSkipBtn.addEventListener("click", () => { ckSkipBtn.blur(); seekCookieTo(COOKIE_BOARD_T + 0.05); });
    const ckTapBtn = mountEl.querySelector("#nwCkTapBtn");
    if (ckTapBtn) ckTapBtn.addEventListener("click", () => triggerCookieUserTap());
    const ckReplayCk = mountEl.querySelector("#nwCkReplayCookieBtn");
    if (ckReplayCk) ckReplayCk.addEventListener("click", () => { ckReplayCk.blur(); openSecretCookie(false); });
    const ckReplayCred = mountEl.querySelector("#nwCkReplayCreditsBtn");
    if (ckReplayCred) ckReplayCred.addEventListener("click", () => { ckReplayCred.blur(); replayCreditsNow(); });
    const ckReplayMov = mountEl.querySelector("#nwCkReplayMovieBtn");
    if (ckReplayMov) ckReplayMov.addEventListener("click", () => { if (callbacks.onReplayMovie) callbacks.onReplayMovie(); });
    const ckBackEp = mountEl.querySelector("#nwCkBackEpisodesBtn");
    if (ckBackEp) ckBackEp.addEventListener("click", () => { if (callbacks.onBackEpisodes) callbacks.onBackEpisodes(); });

    resetFxState();
    hideSecretCookie();
    pendingSeekTarget = null;
    smoothT = 0;
    epilogueActionsShown = false;

    warmAudioBlobCache();
    audio = new Audio(cachedAudioBlobUrl || AUDIO_SRC);
    audio.preload = "auto";
    audio.muted = muted;
    audio.volume = 0.95;
    audio.addEventListener("seeked", () => {
      if (!audio) return;
      if (pendingSeekTarget != null) {
        smoothT = audio.currentTime;
        pendingSeekTarget = null;
      }
    });
    audio.addEventListener("ended", () => {
      pendingSeekTarget = null;
      smoothT = DURATION_FALLBACK;
      if (callbacks.onTimeUpdate) callbacks.onTimeUpdate(DURATION_FALLBACK, DURATION_FALLBACK, false);
      // After 1.6s quiet hold on the Rainbow Epilogue, surprise the viewer with the Secret Post-Credits Cookie!
      clearCookieTimers();
      cookieStartTimer = setTimeout(() => {
        cookieStartTimer = null;
        openSecretCookie(false);
      }, 1600);
      updateEpilogueUI(DURATION_FALLBACK, true);
    });
    if (!opts.startInCookie) {
      audio.play().catch(() => {});
    }

    active = true;
    if (opts.startInCookie) {
      openSecretCookie(false);
    }
    let lastTs = performance.now();
    const tick = (now) => {
      if (!active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const rawT = audio ? (audio.currentTime || 0) : 0;
      const isSeekingNow = !!(audio && audio.seeking);
      const isPlaying = !!(audio && !audio.paused && !audio.ended);

      // Zero-lag rewind guard: never let stale audio.currentTime snap backwards/forwards while seeking!
      if (pendingSeekTarget != null) {
        if (!isSeekingNow && (Math.abs(rawT - pendingSeekTarget) < 0.35 || (now - pendingSeekAt) > 450)) {
          smoothT = isPlaying ? rawT : pendingSeekTarget;
          pendingSeekTarget = null;
        } else {
          smoothT = pendingSeekTarget;
        }
      } else if (isSeekingNow) {
        // Hold smoothT steady during browser seek frame flush
      } else if (isPlaying) {
        smoothT += dt;
        const drift = rawT - smoothT;
        if (Math.abs(drift) > 0.12) smoothT = rawT;
        else if (Math.abs(drift) > 0.008) smoothT += drift * Math.min(1, dt * 14);
      } else {
        smoothT = rawT;
      }

      const dur = (audio && Number.isFinite(audio.duration) && audio.duration > 0) ? audio.duration : DURATION_FALLBACK;
      // Pause background credits canvas & bar notifications while full-screen secret cookie drives its own time bar!
      if (!cookieActive) {
        renderFrame(smoothT, dt);
        updateEpilogueUI(smoothT, !!(audio && audio.ended));
        if (callbacks.onTimeUpdate && (now - lastTimeUpdateNotify >= 65 || pendingSeekTarget != null || !isPlaying)) {
          lastTimeUpdateNotify = now;
          callbacks.onTimeUpdate(smoothT, dur, isPlaying);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    active = false;
    clearCookieTimers();
    stopCookieAudio();
    if (cookieAudio) {
      try { cookieAudio.removeAttribute("src"); cookieAudio.load(); } catch {}
      cookieAudio = null;
    }
    cookieActive = false;
    pendingSeekTarget = null;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (keydownHandler) { window.removeEventListener("keydown", keydownHandler); keydownHandler = null; }
    if (keyupHandler) { window.removeEventListener("keyup", keyupHandler); keyupHandler = null; }
    if (pointerupHandler) {
      window.removeEventListener("pointerup", pointerupHandler);
      window.removeEventListener("pointercancel", pointerupHandler);
      pointerupHandler = null;
    }
    if (blurHandler) { window.removeEventListener("blur", blurHandler); blurHandler = null; }
    if (resizeObserver) { try { resizeObserver.disconnect(); } catch {} resizeObserver = null; }
    if (resizeHandler) { window.removeEventListener("resize", resizeHandler); resizeHandler = null; }
    if (audio) {
      try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch {}
      audio = null;
    }
    resetFxState();
    smoothT = 0;
    if (mountEl) { mountEl.innerHTML = ""; mountEl.hidden = true; }
    canvas = null; ctx = null; lyricDockEl = null; lyricEnEl = null; lyricKoEl = null;
  }

  function setMuted(m) {
    muted = !!m;
    if (audio) audio.muted = muted;
    if (cookieAudio) cookieAudio.muted = muted;
  }

  function syncWorldStateToTime(clamped) {
    resetFxState();
    const tLead = clamped >= START_LAND_T - 0.5 ? clamped + AUDIO_SYNC_LEAD : clamped;
    let passedCount = 0;
    LYRIC_NODES.forEach((n) => {
      if (n.t <= tLead) {
        n.sung = true;
        passedCount++;
        if (n.coinAfter && n.t + 0.35 <= tLead) {
          n.coinCollected = true;
          coinsCollected++;
        }
      }
    });
    RHYTHM_NOTES.forEach((rn) => {
      const cutoff = rn.isHold ? rn.endT : rn.t;
      if (cutoff < tLead - 0.24) rn.state = "missed";
    });
    gameCombo = passedCount;
    gameScore = passedCount * 140 + coinsCollected * 250 + SQUAD_DEFS.filter((sp, i) => i > 0 && tLead >= sp.joinT).length * 1000;
    if (tLead >= CAFE_DOOR_T) {
      cafeConfettiFired = true;
      gameScore += 5000;
    }
    SQUAD_DEFS.forEach((sp, si) => {
      const rt = tLead - sp.lagSec;
      lastRiderNodeIdx[si] = findNodeIdx(rt);
      if (si > 0 && tLead >= sp.joinT + 0.8) joinedTriggered.add(si);
      const tLaunch = PARADE_LAUNCH_T + si * PARADE_LAUNCH_STEP;
      const tArriveMsg = tLaunch + PARADE_FLY_MSG_DUR;
      const tCafeStart = PARADE_CAFE_START_T + si * PARADE_CAFE_STEP;
      const tCafeEnd = tCafeStart + PARADE_CAFE_FLY_DUR;
      if (tLead >= tLaunch + 0.15) paradeLaunchedSet.add(si);
      if (tLead >= tArriveMsg + 0.15) paradeArrivedMsgSet.add(si);
      if (tLead >= tCafeStart + 0.15) paradeCafeLaunchSet.add(si);
      if (tLead >= tCafeEnd) cafeEnteredSet.add(si);
    });
    BALLOON_COLORS.forEach((bc, idx) => { if (clamped >= bc.popT) poppedSet.add(idx); });
    const dur = (audio && Number.isFinite(audio.duration) && audio.duration > 0) ? audio.duration : DURATION_FALLBACK;
    updateEpilogueUI(clamped, clamped >= dur - 0.1);
  }

  // Smooth 60fps drag-preview without hammering audio.currentTime or synchronous canvas repaints!
  function previewSeek(sec) {
    if (cookieActive) {
      seekCookieTo(sec, false);
      return;
    }
    if (!audio) return;
    hideSecretCookie();
    const dur = (Number.isFinite(audio.duration) && audio.duration > 0) ? audio.duration : DURATION_FALLBACK;
    const clamped = Math.max(0, Math.min(dur, sec));
    pendingSeekTarget = clamped;
    pendingSeekAt = performance.now();
    smoothT = clamped;
    syncWorldStateToTime(clamped);
  }

  function seekTo(sec) {
    if (cookieActive) {
      seekCookieTo(sec, !cookiePaused);
      return;
    }
    if (!audio) return;
    hideSecretCookie();
    const dur = (Number.isFinite(audio.duration) && audio.duration > 0) ? audio.duration : DURATION_FALLBACK;
    const clamped = Math.max(0, Math.min(dur, sec));
    pendingSeekTarget = clamped;
    pendingSeekAt = performance.now();
    smoothT = clamped;
    syncWorldStateToTime(clamped);
    try { audio.currentTime = clamped; } catch {}
  }

  function seekBy(deltaSec) {
    if (cookieActive) {
      seekCookieTo(getCookieBarTime() + deltaSec, !cookiePaused);
      return;
    }
    const base = pendingSeekTarget != null ? pendingSeekTarget : smoothT;
    seekTo(base + deltaSec);
  }

  function togglePlay() {
    if (cookieActive) {
      if (cookieEnded) {
        openSecretCookie(false);
        return true;
      }
      cookiePaused = !cookiePaused;
      if (cookieAudio) {
        if (cookiePaused) {
          try { cookieAudio.pause(); } catch {}
        } else {
          cookieAudio.play().catch(() => {});
        }
      }
      notifyCookieTimeBar(true);
      return !cookiePaused;
    }
    if (!audio) return false;
    if (audio.ended) { seekTo(0); audio.play().catch(() => {}); return true; }
    if (audio.paused) { audio.play().catch(() => {}); return true; }
    audio.pause();
    return false;
  }

  function getAudio() { return cookieActive ? cookieAudio : audio; }

  function getState() {
    const t = smoothT >= START_LAND_T - 0.5 && smoothT < EPILOGUE_START_T ? smoothT + AUDIO_SYNC_LEAD : smoothT;
    return {
      smoothT,
      gameScore,
      gameCombo,
      rhythmHits,
      rhythmPerfects,
      rhythmCombo,
      rhythmMaxCombo,
      rhythmMisses,
      rhythmAutoPlay,
      rhythmMult: getRhythmMult(rhythmCombo),
      squadNames: SQUAD_DEFS.map((s) => s.name),
      paradePhase: getParadePhase(t),
      cafeEnteredCount: cafeEnteredSet.size,
      cookieActive,
      cookieClock,
      cookieBoardShown,
      cookieUserTaps
    };
  }

  window.NIGHTWALK_CREDITS = { start, stop, setMuted, previewSeek, seekTo, seekBy, togglePlay, getAudio, getState, openSecretCookie, hideSecretCookie, seekCookieTo };
})();
