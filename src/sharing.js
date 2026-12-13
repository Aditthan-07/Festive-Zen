(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FestiveSharing = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULT_SENDER = 'ADITTHAN';
  const MAX_NAME_LENGTH = 35;

  function sanitizeSenderName(rawName) {
    const trimmed = String(rawName ?? '').trim().slice(0, MAX_NAME_LENGTH);
    return trimmed || '';
  }

  function formatSenderName(rawName) {
    const clean = sanitizeSenderName(rawName);
    return clean ? clean.toUpperCase() : DEFAULT_SENDER;
  }

  function buildShareUrl(baseUrl, rawName) {
    const clean = sanitizeSenderName(rawName) || DEFAULT_SENDER;
    const base = String(baseUrl || '').split('?')[0];
    return `${base}?name=${encodeURIComponent(clean)}`;
  }

  function buildWhatsAppShareUrl(baseUrl, rawName) {
    const senderName = formatSenderName(rawName);
    const shareLink = buildShareUrl(baseUrl, rawName);
    const message =
      `🪔✨ *HAPPY DIWALI FROM ${senderName}* ✨🪔\n\n` +
      `*இனிய தீபாவளி நல்வாழ்த்துகள்!* 🪔✨\n` +
      `தீப ஒளியில் உங்கள் இல்லமும் உள்ளமும் இன்பத்தால் ஒளிரட்டும்.\n\n` +
      `May the light of Diyas illuminate your path with joy, prosperity, and endless blessings.\n` +
      `Wishing you and your family a dazzling Diwali! ✨\n\n` +
      `✨ Tap here to see your personalized celebration:\n${shareLink}`;

    return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  }

  return {
    DEFAULT_SENDER,
    MAX_NAME_LENGTH,
    sanitizeSenderName,
    formatSenderName,
    buildShareUrl,
    buildWhatsAppShareUrl,
  };
});
