const storeLabel = document.getElementById("store-label");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const refreshBtn = document.getElementById("refresh-btn");
const statusMsg = document.getElementById("status-msg");
const couponsList = document.getElementById("coupons-list");
const pageCodesSection = document.getElementById("page-codes-section");
const pageCodesList = document.getElementById("page-codes-list");

let currentStore = "";
let currentUrl = "";

// On open: ask content script for page data, then fetch coupons
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_DATA" }, (resp) => {
    if (chrome.runtime.lastError || !resp) {
      // Content script not injected yet (e.g. chrome:// page)
      storeLabel.textContent = "No store detected";
      setStatus("Open a store page to find coupons.");
      return;
    }

    currentStore = resp.store || tab.title || "unknown";
    currentUrl = resp.url || tab.url || "";
    storeLabel.textContent = currentStore;

    // Show codes found on the page
    if (resp.codes && resp.codes.length > 0) {
      pageCodesSection.classList.remove("hidden");
      resp.codes.forEach(({ code, snippet }) => {
        pageCodesList.appendChild(buildCodeChip(code, snippet));
      });
    }

    // Auto-fetch from backend
    fetchCoupons(currentStore);
  });
});

searchBtn.addEventListener("click", () => {
  const q = searchInput.value.trim() || currentStore;
  if (q) fetchCoupons(q);
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

refreshBtn.addEventListener("click", () => fetchCoupons(searchInput.value.trim() || currentStore));

function fetchCoupons(query) {
  setStatus("Searching coupon sites…");
  couponsList.innerHTML = "";

  chrome.runtime.sendMessage(
    { type: "FETCH_COUPONS", query, url: currentUrl },
    (resp) => {
      if (!resp || !resp.ok) {
        setStatus("Could not reach backend. Is it running on port 8000?");
        return;
      }
      const { coupons, total } = resp.data;
      setStatus(total === 0 ? `No coupons found for "${query}".` : "");
      coupons.forEach((c) => couponsList.appendChild(buildCard(c)));
    }
  );
}

function buildCard(c) {
  const card = document.createElement("div");
  card.className = "coupon-card";

  const color = c.confidence >= 70 ? "#10b981" : c.confidence >= 40 ? "#f59e0b" : "#ef4444";

  card.innerHTML = `
    <div class="coupon-discount">${esc(c.discount)}</div>
    <div class="coupon-meta">
      via <a href="${esc(c.source_url)}" target="_blank">${esc(c.source)}</a>
      ${c.expiry_date ? `· Expires ${esc(c.expiry_date)}` : ""}
      ${c.is_site_wide ? '<span class="badge">Site-wide</span>' : ""}
    </div>
    ${
      c.code
        ? `<div class="code-row">
            <div class="code-box">${esc(c.code)}</div>
            <button class="copy-btn" data-code="${esc(c.code)}">Copy</button>
           </div>`
        : `<div style="font-size:11px;color:#6b7280;margin-top:4px;">No code needed</div>`
    }
    <div class="confidence-row">
      <div class="confidence-bar-wrap">
        <div class="confidence-bar-fill" style="width:${c.confidence}%;background:${color}"></div>
      </div>
      <span class="confidence-label" style="color:${color}">${c.confidence}%</span>
    </div>
  `;

  card.querySelector(".copy-btn")?.addEventListener("click", function () {
    navigator.clipboard.writeText(this.dataset.code);
    this.textContent = "Copied!";
    this.classList.add("copied");
    setTimeout(() => {
      this.textContent = "Copy";
      this.classList.remove("copied");
    }, 2000);
  });

  return card;
}

function buildCodeChip(code, snippet) {
  const wrap = document.createElement("div");
  wrap.className = "coupon-card";
  wrap.innerHTML = `
    <div class="coupon-discount">
      ${esc(code)}
      <span class="badge badge-page">On this page</span>
    </div>
    <div class="coupon-meta" style="margin-bottom:4px">${esc(snippet.slice(0, 80))}</div>
    <div class="code-row">
      <div class="code-box">${esc(code)}</div>
      <button class="copy-btn" data-code="${esc(code)}">Copy</button>
    </div>
  `;
  wrap.querySelector(".copy-btn").addEventListener("click", function () {
    navigator.clipboard.writeText(this.dataset.code);
    this.textContent = "Copied!";
    this.classList.add("copied");
    setTimeout(() => { this.textContent = "Copy"; this.classList.remove("copied"); }, 2000);
  });
  return wrap;
}

function setStatus(msg) {
  statusMsg.textContent = msg;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
