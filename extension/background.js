// Service worker — routes messages between popup and content scripts

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "FETCH_COUPONS") {
    fetchCoupons(msg.query, msg.url)
      .then((data) => sendResponse({ ok: true, data }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true; // keep channel open for async response
  }
});

async function fetchCoupons(query, url) {
  const API = "http://localhost:8000/api/search";
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, url }),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
