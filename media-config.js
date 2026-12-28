/**
 * External Video CDN Configuration (Cloudflare R2 / S3-compatible host)
 * =====================================================================
 * - On localhost / 127.0.0.1 / file://, all .mp4 videos load straight from
 *   your local folder automatically (unless FORCE_VIDEO_CDN is true).
 * - On GitHub Pages (https://moona3.github.io/Project-Joo-Young-Jay-Tiktok-2026-recap/),
 *   set VIDEO_CDN_BASE below to your public Cloudflare R2 URL (no trailing slash),
 *   for example:
 *     VIDEO_CDN_BASE: "https://pub-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.r2.dev"
 *   then commit and push media-config.js!
 */
window.MEDIA_CONFIG = {
  VIDEO_CDN_BASE: "",
  FORCE_VIDEO_CDN: false
};

window.resolveMediaUrl = function resolveMediaUrl(rawPath) {
  const [base, qs] = String(rawPath || "").split("?");
  const encoded = base.split("/").map((seg) => encodeURIComponent(seg)).join("/");
  const cleanRel = qs ? `${encoded}?${qs}` : encoded;
  const isVideo = /\.(mp4|mov|webm)$/i.test(base);
  const cfg = window.MEDIA_CONFIG || {};
  const cdn = String(cfg.VIDEO_CDN_BASE || "").trim().replace(/\/+$/, "");
  const isLocal =
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname === "";
  if (isVideo && cdn && (cfg.FORCE_VIDEO_CDN || !isLocal)) {
    return `${cdn}/${cleanRel}`;
  }
  return cleanRel;
};
