/**
 * GitHub Releases Video Hosting Configuration
 * ===========================================
 * - On localhost / 127.0.0.1 / file://, all .mp4 videos load directly from
 *   your local folder automatically (unless FORCE_REMOTE_VIDEOS is true).
 * - On GitHub Pages (https://moona3.github.io/Project-Joo-Young-Jay-Tiktok-2026-recap/),
 *   all 96 .mp4 videos automatically stream from this repository's GitHub Release
 *   (tag: videos-v1) — 100% hosted on GitHub with no external service needed.
 */
window.MEDIA_CONFIG = {
  GITHUB_RELEASE_BASE: "https://github.com/MoonA3/Project-Joo-Young-Jay-Tiktok-2026-recap/releases/download/videos-v1",
  FORCE_REMOTE_VIDEOS: false
};

window.VIDEO_RELEASE_MAP = {
  "fam-clips/fam-01-bomb-record.mp4": "v001-fam-01-bomb-record.mp4",
  "fam-clips/fam-02-grammar-panic.mp4": "v002-fam-02-grammar-panic.mp4",
  "fam-clips/fam-03-nuclear-face.mp4": "v003-fam-03-nuclear-face.mp4",
  "fam-clips/fam-04-bomb-boom.mp4": "v004-fam-04-bomb-boom.mp4",
  "fam-clips/fam-05-tied-up.mp4": "v005-fam-05-tied-up.mp4",
  "fam-clips/fam-06-motivational-marry.mp4": "v006-fam-06-motivational-marry.mp4",
  "fam-clips/fam-07-trash-panda.mp4": "v007-fam-07-trash-panda.mp4",
  "fam-clips/fam-08-jd-amaretto.mp4": "v008-fam-08-jd-amaretto.mp4",
  "fam-clips/fam-09-jd-levelup.mp4": "v009-fam-09-jd-levelup.mp4",
  "fam-clips/fam-10-jd-gnarly.mp4": "v010-fam-10-jd-gnarly.mp4",
  "fam-clips/fam-11-jd-boys.mp4": "v011-fam-11-jd-boys.mp4",
  "fam-clips/fam-12-expired-food.mp4": "v012-fam-12-expired-food.mp4",
  "fam-clips/fam-13-haircut-jam.mp4": "v013-fam-13-haircut-jam.mp4",
  "fam-clips/fam-14-bluebird-rich.mp4": "v014-fam-14-bluebird-rich.mp4",
  "fam-clips/fam-15-mr-clean-panic.mp4": "v015-fam-15-mr-clean-panic.mp4",
  "fam-clips/fam-16-ghost-reject.mp4": "v016-fam-16-ghost-reject.mp4",
  "fam-clips/fam-17-alien-button.mp4": "v017-fam-17-alien-button.mp4",
  "fam-clips/fam-18-jd-fancy-sing.mp4": "v018-fam-18-jd-fancy-sing.mp4",
  "Netflix Intro Remake  4K - VJYO - FX (1080p, h264).mp4": "v019-Netflix-Intro-Remake-4K-VJYO-FX-1080p-h264.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/2026_08_18_15_55_02.mp4": "v020-2026_08_18_15_55_02.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/2026_11_05_23_54_27.mp4": "v021-2026_11_05_23_54_27.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/2026_11_06_01_18_28.mp4": "v022-2026_11_06_01_18_28.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/2026_11_06_01_38_05.mp4": "v023-2026_11_06_01_38_05.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/2026_11_09_21_01_07.mp4": "v024-2026_11_09_21_01_07.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/2026_11_23_21_46_54.mp4": "v025-2026_11_23_21_46_54.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/23360-compressed.mp4": "v026-23360-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/23361-compressed.mp4": "v027-23361-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/23364-compressed.mp4": "v028-23364-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/23417-compressed.mp4": "v029-23417-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/evil/24077-compressed.mp4": "v030-24077-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2025_12_29_20_56_18.mp4": "v031-2025_12_29_20_56_18.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_01_20_22_46_06.mp4": "v032-2026_01_20_22_46_06.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_03_13_01_46_54.mp4": "v033-2026_03_13_01_46_54.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_04_06_10_51_47.mp4": "v034-2026_04_06_10_51_47.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_07_23_48_49.mp4": "v035-2026_07_07_23_48_49.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_08_00_20_04_001.mp4": "v036-2026_07_08_00_20_04_001.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_08_23_48_02.mp4": "v037-2026_07_08_23_48_02.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_08_23_55_24.mp4": "v038-2026_07_08_23_55_24.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_12_22_52_27.mp4": "v039-2026_07_12_22_52_27.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_19_18_01_1.mp4": "v040-2026_07_19_18_01_1.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_30_04_32_05.mp4": "v041-2026_07_30_04_32_05.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_31_01_52_52.mp4": "v042-2026_07_31_01_52_52.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_07_31_14_19_54.mp4": "v043-2026_07_31_14_19_54.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_08_01_14_20_11.mp4": "v044-2026_08_01_14_20_11.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_08_05_03_02_30.mp4": "v045-2026_08_05_03_02_30.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_08_06_14_54_12.mp4": "v046-2026_08_06_14_54_12.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_08_25 01_35.mp4": "v047-2026_08_25-01_35.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_11_06_00_29_39.mp4": "v048-2026_11_06_00_29_39.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_11_12_13_43_20.mp4": "v049-2026_11_12_13_43_20.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/2026_11_27_22_06_59.mp4": "v050-2026_11_27_22_06_59.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/20260308_221501.mp4": "v051-20260308_221501.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/22659-compressed.mp4": "v052-22659-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/22850-compressed.mp4": "v053-22850-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/23363-compressed.mp4": "v054-23363-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/Screen_Recording_20260521_235412_TikTok.mp4": "v055-Screen_Recording_20260521_235412_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/Screen_Recording_20260522_000149_TikTok.mp4": "v056-Screen_Recording_20260522_000149_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/Screen_Recording_20260522_000242_TikTok.mp4": "v057-Screen_Recording_20260522_000242_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/Screen_Recording_20260620_044208_TikTok.mp4": "v058-Screen_Recording_20260620_044208_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/funny/YJ Power Up (1).mp4": "v059-YJ-Power-Up-1.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_02_01_23_32_18.mp4": "v060-2026_02_01_23_32_18.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_07_06_20_30_15.mp4": "v061-2026_07_06_20_30_15.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_09_02_21_29_01_001.mp4": "v062-2026_09_02_21_29_01_001.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_09_02_21_29_01_002.mp4": "v063-2026_09_02_21_29_01_002.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_10_21_21_17_40.mp4": "v064-2026_10_21_21_17_40.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_10_31_21_59_20.mp4": "v065-2026_10_31_21_59_20.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_12_10_20_29_35.mp4": "v066-2026_12_10_20_29_35.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_12_11 00_08 (5).mp4": "v067-2026_12_11-00_08-5.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/2026_12_11 00_08 (6).mp4": "v068-2026_12_11-00_08-6.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/22265-compressed.mp4": "v069-22265-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/23367-compressed.mp4": "v070-23367-compressed.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Interstellar for YJ ajjushi.mp4": "v071-Interstellar-for-YJ-ajjushi.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/KakaoTalk_20261220_001924062.mp4": "v072-KakaoTalk_20261220_001924062.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/KakaoTalk_20261220_001931104.mp4": "v073-KakaoTalk_20261220_001931104.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/lv_0_20260809011137~2.mp4": "v074-lv_0_20260809011137-2.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/lv_36.mp4": "v075-lv_36.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20260622_085700_TikTok.mp4": "v076-Screen_Recording_20260622_085700_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20260821_085222_TikTok.mp4": "v077-Screen_Recording_20260821_085222_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20260911_095650_TikTok.mp4": "v078-Screen_Recording_20260911_095650_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20261031_125018_TikTok.mp4": "v079-Screen_Recording_20261031_125018_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20261113_095037_TikTok.mp4": "v080-Screen_Recording_20261113_095037_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20261119_075457_TikTok.mp4": "v081-Screen_Recording_20261119_075457_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20261127_085053_TikTok.mp4": "v082-Screen_Recording_20261127_085053_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/Screen_Recording_20261211_083234_TikTok.mp4": "v083-Screen_Recording_20261211_083234_TikTok.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/gifts/vault glove stage 1.mp4": "v084-vault-glove-stage-1.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/match/Big match with Ace (17_5_2026).mp4": "v085-Big-match-with-Ace-17_5_2026.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/match/YJ match with P.O (19_8_2026).mp4": "v086-YJ-match-with-P-O-19_8_2026.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/match/YJ penalty match (2R+3R) 19_10_2026.mp4": "v087-YJ-penalty-match-2R-3R-19_10_2026.mp4",
  "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/videos/match/YJ Teletubies match 21_8_2025.mp4": "v088-YJ-Teletubies-match-21_8_2025.mp4",
  "reframed-interstellar-tribute.mp4": "v089-reframed-interstellar-tribute.mp4",
  "sleep-cam-fast.mp4": "v090-sleep-cam-fast.mp4",
  "special-1st-anniversary.mp4": "v091-special-1st-anniversary.mp4",
  "special-200th-day.mp4": "v092-special-200th-day.mp4",
  "special-500th-day.mp4": "v093-special-500th-day.mp4",
  "special-livefest-unboxing.mp4": "v094-special-livefest-unboxing.mp4",
  "The One That Got Away Extended Version - Katy Perry - Jaime Eduardo (480p, h264).mp4": "v095-The-One-That-Got-Away-Extended-Version-Katy-Perr.mp4",
  "wwtbam-intro-clean.mp4": "v096-wwtbam-intro-clean.mp4",
  "match-clips/match-01-teletubbies.mp4": "v097-match-01-teletubbies.mp4",
  "match-clips/match-02-ace.mp4": "v098-match-02-ace.mp4",
  "match-clips/match-03-po.mp4": "v099-match-03-po.mp4",
  "trimmed-clips/match-01-tele-4x.mp4": "v100-match-01-tele-4x.mp4",
  "trimmed-clips/match-02-ace-4x.mp4": "v101-match-02-ace-4x.mp4",
  "trimmed-clips/match-03-po-4x.mp4": "v102-match-03-po-4x.mp4",
  "trimmed-clips/trim-g18-valkyrie.mp4": "v103-trim-g18-valkyrie.mp4",
  "trimmed-clips/trim-g10-lv36.mp4": "v104-trim-g10-lv36.mp4",
  "trimmed-clips/trim-g09-interstellar.mp4": "v105-trim-g09-interstellar.mp4",
  "trimmed-clips/trim-g14-flylove.mp4": "v106-trim-g14-flylove.mp4",
  "trimmed-clips/trim-g08-queen.mp4": "v107-trim-g08-queen.mp4",
  "trimmed-clips/trim-g12-munch.mp4": "v108-trim-g12-munch.mp4",
  "trimmed-clips/trim-g16-hallasan.mp4": "v109-trim-g16-hallasan.mp4",
  "trimmed-clips/trim-e09-lostmeaning.mp4": "v110-trim-e09-lostmeaning.mp4",
  "trimmed-clips/trim-e04-6winstreak.mp4": "v111-trim-e04-6winstreak.mp4",
  "trimmed-clips/trim-f03-matchonthis.mp4": "v112-trim-f03-matchonthis.mp4",
  "trimmed-clips/trim-f15-levelup.mp4": "v113-trim-f15-levelup.mp4",
  "trimmed-clips/trim-f18-boys.mp4": "v114-trim-f18-boys.mp4"
};

window.resolveMediaUrl = function resolveMediaUrl(rawPath) {
  let [base, qs] = String(rawPath || "").split("?");
  // Route heavy root screenshots (677 MB raw -> 84 MB crisp progressive JPEGs) through photos-web/ for 8x faster loading!
  const rawPhotoPrefix = "Project JYJ Tiktok 2026 Recap-20261130T191419Z-1-001/photos/";
  if (base.startsWith(rawPhotoPrefix)) {
    const rest = base.slice(rawPhotoPrefix.length);
    if (rest && !rest.includes("/") && /\.(jpg|jpeg|png)$/i.test(rest)) {
      base = "photos-web/" + rest;
    }
  }
  const encoded = base.split("/").map((seg) => encodeURIComponent(seg)).join("/");
  const cleanRel = qs ? `${encoded}?${qs}` : encoded;
  const isVideo = /\.(mp4|mov|webm)$/i.test(base);
  const cfg = window.MEDIA_CONFIG || {};
  const relBase = String(cfg.GITHUB_RELEASE_BASE || "").trim().replace(/\/+$/, "");
  const isLocal =
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname === "";
  if (isVideo && relBase && (cfg.FORCE_REMOTE_VIDEOS || !isLocal)) {
    const assetName = (window.VIDEO_RELEASE_MAP || {})[base];
    if (assetName) {
      return qs ? `${relBase}/${assetName}?${qs}` : `${relBase}/${assetName}`;
    }
  }
  return cleanRel;
};
