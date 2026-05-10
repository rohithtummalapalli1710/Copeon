// Runs on every page.
// Responsibilities:
//   1. Extract the store name from the current URL
//   2. Scan visible page text for coupon/promo codes
//   3. Respond to popup's request for this data

const COUPON_CODE_RE = /\b([A-Z]{2,}[0-9]{0,4}|[A-Z0-9]{6,18})\b/g;
const PROMO_CONTEXT_RE = /coupon|promo|code|discount|offer|deal|save/i;

function getStoreName() {
  try {
    const host = new URL(location.href).hostname;
    return host.replace(/^www\./, "").split(".")[0];
  } catch {
    return document.title;
  }
}

function scanPageForCodes() {
  const results = [];
  const seen = new Set();

  // Walk text nodes looking for codes near coupon-related words
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent || "";
    if (!PROMO_CONTEXT_RE.test(text)) continue;

    const matches = [...text.matchAll(COUPON_CODE_RE)];
    for (const m of matches) {
      const code = m[1];
      if (code.length < 4 || code.length > 20) continue;
      if (seen.has(code)) continue;
      // Skip generic words
      if (/^(HTTP|HTML|FREE|SALE|DEAL|SHOP|SAVE|CODE|PROMO|COPY)$/.test(code)) continue;
      seen.add(code);
      // Get surrounding snippet for context
      const start = Math.max(0, m.index - 40);
      const snippet = text.slice(start, m.index + code.length + 40).trim();
      results.push({ code, snippet });
    }
  }

  // Also check meta tags and data attributes for hidden codes
  document.querySelectorAll("[data-code],[data-coupon],[data-promo]").forEach((el) => {
    const code =
      el.dataset.code || el.dataset.coupon || el.dataset.promo || "";
    if (code && !seen.has(code)) {
      seen.add(code);
      results.push({ code, snippet: el.textContent?.trim() || "" });
    }
  });

  return results.slice(0, 10);
}

function detectCheckoutField() {
  const selectors = [
    'input[name*="coupon"]',
    'input[name*="promo"]',
    'input[name*="discount"]',
    'input[id*="coupon"]',
    'input[id*="promo"]',
    'input[placeholder*="coupon" i]',
    'input[placeholder*="promo" i]',
    'input[placeholder*="code" i]',
  ];
  return !!document.querySelector(selectors.join(","));
}

// Listen for popup asking for page data
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "GET_PAGE_DATA") {
    sendResponse({
      store: getStoreName(),
      url: location.href,
      codes: scanPageForCodes(),
      hasCheckoutField: detectCheckoutField(),
    });
  }
  return false;
});
