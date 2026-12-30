import { LANGUAGE_OPTIONS, RTL_LANGS, STRINGS } from "./i18n.js";
const STORAGE_KEY = "consolecheat-psn-free-v1";
const API_ENDPOINT = "/api/free-items";

const SUPPORTED = new Set(LANGUAGE_OPTIONS.map((item) => item.id));

function detectLang(tags) {
  for (const tag of tags) {
    const lower = String(tag || "").toLowerCase();
    if (lower === "zh-tw" || lower === "zh-hk" || lower === "zh-hant" || lower.startsWith("zh-hant")) return "zh-Hant";
    if (lower.startsWith("zh")) return "zh";
    if (lower === "nb" || lower === "nn" || lower.startsWith("no")) return "no";
    const base = lower.split("-")[0] || "";
    if (SUPPORTED.has(base)) return base;
  }
  return "en";
}

function initialLang() {
  const current = document.documentElement.lang;
  if (SUPPORTED.has(current)) return current;
  const tags = navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language || "en"];
  return detectLang(tags);
}

let state = {
  lang: initialLang(),
  theme: ["dark", "light", "blue"].includes(document.documentElement.dataset.theme) ? document.documentElement.dataset.theme : "dark",
  lastResult: null,
};

function t(key, vars = {}) {
  let str = (STRINGS[state.lang] && STRINGS[state.lang][key]) || STRINGS.en[key] || key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function savePrefs() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lang: state.lang, theme: state.theme })
    );
  } catch {
    // Ignore storage errors when private browsing blocks localStorage
  }
}

const THEME_META = {
  dark: { label: "themeDark", swatch: "#121826", color: "#07090e" },
  light: { label: "themeLight", swatch: "#f4f1eb", color: "#f4f1eb" },
  blue: { label: "themeBlue", swatch: "#3ee0ff", color: "#050a14" },
};

function swatch(theme) {
  const s = document.createElement("span");
  s.className = "size-3.5 shrink-0 rounded-full border border-line";
  s.style.background = THEME_META[theme].swatch;
  return s;
}

function setThemeMenu(open) {
  const menu = document.getElementById("theme-menu");
  const btn = document.getElementById("theme-toggle");
  if (menu) menu.hidden = !open;
  if (btn) btn.setAttribute("aria-expanded", String(open));
}

function applyTheme(theme) {
  if (!THEME_META[theme]) theme = "dark";
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === "light" ? "light" : "dark";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_META[theme].color);
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.replaceChildren(swatch(theme), document.createTextNode(t(THEME_META[theme].label)));
  const menu = document.getElementById("theme-menu");
  if (menu) {
    menu.replaceChildren();
    const order = [theme, ...["dark", "light", "blue"].filter((item) => item !== theme)];
    for (const item of order) {
      const option = document.createElement("button");
      option.type = "button";
      option.setAttribute("role", "menuitemradio");
      option.setAttribute("aria-checked", String(item === theme));
      option.className =
        "flex h-10 w-full items-center gap-2 rounded-lg px-3 text-start text-sm " +
        (item === theme ? "bg-raised text-fg" : "text-muted");
      option.append(swatch(item), document.createTextNode(t(THEME_META[item].label)));
      option.addEventListener("click", () => {
        applyTheme(item);
        savePrefs();
        setThemeMenu(false);
        btn?.focus();
      });
      menu.appendChild(option);
    }
  }
}

function applyLanguage(lang) {
  if (!SUPPORTED.has(lang)) lang = "en";
  state.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
  document.title = t("pageTitle");

  const htmlKeys = new Set([
    "warnLogin",
    "warnTos",
    "warnThrowaway",
    "warnTransient",
    "npssoHint",
    "step1",
    "tokenNote",
    "cartNote",
  ]);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    if (htmlKeys.has(key)) {
      el.innerHTML = t(key);
    } else {
      el.textContent = t(key);
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.setAttribute("placeholder", t(key));
  });

  const langSelect = document.getElementById("lang");
  if (langSelect) langSelect.value = lang;
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });
  applyTheme(state.theme);

  const visBtn = document.getElementById("toggle-visibility");
  const input = document.getElementById("npsso-input");
  if (visBtn && input) {
    visBtn.textContent = input.type === "text" ? t("hideToken") : t("showToken");
  }

  if (state.lastResult) renderResults(state.lastResult);
}

function setStatus(elId, text, kind = "") {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = kind ? `status ${kind}` : "status";
}

function groupLabel(type) {
  if (type === "avatar") return t("groupAvatar");
  if (type === "theme") return t("groupTheme");
  if (type === "game") return t("groupGame");
  return t("groupOther");
}

function renderResults(data) {
  const section = document.getElementById("results-section");
  const meta = document.getElementById("results-meta");
  const container = document.getElementById("results-groups");
  const copyBtn = document.getElementById("copy-all-btn");
  if (!section || !meta || !container || !copyBtn) return;

  section.hidden = false;
  meta.textContent = t("metaLine", {
    onlineId: data.onlineId || "—",
    region: data.region || "—",
    locale: data.locale || "—",
    count: data.count ?? 0,
  });

  container.textContent = "";
  const items = Array.isArray(data.items) ? data.items : [];
  copyBtn.disabled = items.length === 0;
  const cartBtn = document.getElementById("cart-all-btn");
  if (cartBtn) cartBtn.disabled = items.length === 0;

  if (items.length === 0) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t("statusAllOwned");
    container.appendChild(p);
    return;
  }

  const groups = new Map();
  for (const item of items) {
    const key = item.type || "other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }

  const order = ["avatar", "theme", "game"];
  const sortedKeys = [...groups.keys()].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 9 : ia) - (ib === -1 ? 9 : ib);
  });

  for (const key of sortedKeys) {
    const list = groups.get(key);
    const card = document.createElement("div");
    card.className = "group-card";

    const head = document.createElement("div");
    head.className = "group-title";
    const h3 = document.createElement("h3");
    h3.style.margin = "0";
    h3.textContent = groupLabel(key);
    const badge = document.createElement("span");
    badge.className = "group-count";
    badge.textContent = String(list.length);
    head.append(h3, badge);

    const ul = document.createElement("ul");
    ul.className = "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

    for (const item of list) {
      const li = document.createElement("li");
      li.className = "tool-card opt panel flex h-full w-full flex-col items-start gap-3 rounded-xl p-4 text-left item-row";

      const name = document.createElement("span");
      name.className = "item-name font-display text-lg font-semibold tracking-tight";
      name.textContent = item.name;

      const pid = document.createElement("span");
      pid.className = "item-id text-sm leading-snug text-muted";
      pid.textContent = item.productId;

      const link = document.createElement("a");
      link.className = "item-link text-steel underline-offset-4 hover:underline";
      link.href = item.storeUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = t("openStore");

      li.append(name, pid, link);
      ul.appendChild(li);
    }

    card.append(head, ul);
    container.appendChild(card);
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  const input = document.getElementById("npsso-input");
  const submitBtn = document.getElementById("submit-btn");
  if (!input || !submitBtn) return;

  const npsso = input.value.trim();
  if (!npsso) {
    setStatus("status-line", t("statusEmpty"), "warn");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = t("loadingBtn");
  setStatus("status-line", t("statusLoading"));
  setStatus("copy-status", "");

  try {
    const res = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ npsso }),
    });

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await res.json().catch(() => null) : null;

    if (!isJson && (res.status === 404 || res.status === 405)) {
      setStatus("status-line", t("statusPreviewNoApi"), "warn");
      return;
    }

    if (!res.ok) {
      const code = data?.error;
      if (res.status === 401 || code === "INVALID_NPSSO") {
        setStatus("status-line", t("statusInvalidNpsso"), "bad");
      } else if (res.status === 429 || code === "RATE_LIMITED") {
        setStatus("status-line", t("statusRateLimit"), "warn");
      } else if (res.status === 404 && code === "NO_FREE_ITEMS") {
        setStatus("status-line", t("statusNoRegionItems"), "warn");
      } else {
        setStatus(
          "status-line",
          t("statusGenericError", { detail: data?.message || `HTTP ${res.status}` }),
          "bad"
        );
      }
      return;
    }

    state.lastResult = data;
    renderResults(data);
    setStatus(
      "status-line",
      data.count > 0 ? t("statusDone", { count: data.count }) : t("statusAllOwned"),
      "ok"
    );
  } catch {
    setStatus("status-line", t("statusPreviewNoApi"), "warn");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t("submitBtn");
  }
}


const HANDOFF_PREFIX = "cc-psfree=";
const HANDOFF_CHUNK_LIMIT = 6000;
const INSTALL_URL = "https://raw.githubusercontent.com/Robfreak/psn-free-checkout/main/psn-free-checkout.user.js";

function base64UrlEncode(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function storeLocale(data) {
  const locale = String(data?.locale || "").trim().replace("_", "-").toLowerCase();
  return /^[a-z]{2}-[a-z]{2}$/.test(locale) ? locale : "en-us";
}

function buildHandoffUrl(data) {
  const locale = storeLocale(data);
  const items = (Array.isArray(data?.items) ? data.items : [])
    .filter((item) => item && typeof item.productId === "string" && item.productId.trim())
    .map((item) => ({
      productId: item.productId.trim(),
      name: typeof item.name === "string" ? item.name.slice(0, 120) : "",
      storeUrl: typeof item.storeUrl === "string" ? item.storeUrl : "",
    }));
  const payload = {
    v: 1,
    locale,
    region: typeof data?.region === "string" ? data.region : "",
    items,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const base = `https://store.playstation.com/${locale}/pages/latest`;
  if (encoded.length <= HANDOFF_CHUNK_LIMIT) {
    return { url: `${base}#${HANDOFF_PREFIX}${encoded}`, count: items.length, chunks: 1 };
  }
  const id = Math.random().toString(36).slice(2, 10);
  const size = HANDOFF_CHUNK_LIMIT;
  const total = Math.ceil(encoded.length / size);
  const parts = [];
  for (let i = 0; i < total; i++) {
    parts.push(`${HANDOFF_PREFIX}${id}.${i + 1}.${total}.${encoded.slice(i * size, (i + 1) * size)}`);
  }
  return { url: `${base}#${parts.join("&")}`, count: items.length, chunks: total };
}

function publishHandoff(url) {
  try {
    const hash = new URL(url).hash.replace(/^#/, "");
    if (!hash) return;
    document.documentElement.setAttribute("data-cc-psfree", hash);
    document.dispatchEvent(new CustomEvent("cc-psfree-handoff", { detail: hash }));
    window.dispatchEvent(new CustomEvent("cc-psfree-handoff", { detail: hash }));
  } catch {
    /* fragment handoff remains the fallback */
  }
}

function handleCartAll() {
  const data = state.lastResult;
  const items = data?.items || [];
  if (!items.length) return;
  const handoff = buildHandoffUrl(data);
  publishHandoff(handoff.url);
  window.open(handoff.url, "_blank", "noopener,noreferrer");
  setStatus("copy-status", t("cartOpened", { count: handoff.count }), "ok");
}

async function handleCopyAll() {
  const items = state.lastResult?.items || [];
  if (items.length === 0) return;
  const text = items.map((i) => i.storeUrl).join("\n");
  try {
    await navigator.clipboard.writeText(text);
    setStatus("copy-status", t("statusCopied", { count: items.length }), "ok");
  } catch {
    setStatus("copy-status", t("statusCopyFail"), "bad");
  }
}

function init() {
  applyTheme(state.theme);
  applyLanguage(state.lang);

  document.getElementById("lang")?.addEventListener("change", (e) => {
    const next = e.currentTarget.value;
    if (!SUPPORTED.has(next)) return;
    applyLanguage(next);
    savePrefs();
  });

  const themeRoot = document.getElementById("theme-root");
  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const open = document.getElementById("theme-menu").hidden;
    setThemeMenu(open);
    if (open) document.querySelector('#theme-menu [aria-checked="true"]')?.focus();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!themeRoot?.contains(e.target)) setThemeMenu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!themeRoot?.contains(e.target)) setThemeMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    const menu = document.getElementById("theme-menu");
    if (!menu || menu.hidden) return;
    if (e.key === "Escape") {
      setThemeMenu(false);
      document.getElementById("theme-toggle")?.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const options = [...menu.querySelectorAll("button")];
      const i = options.indexOf(document.activeElement);
      const next = (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      options[next]?.focus();
    }
  });

  const glows = ["glow-bloom", "glow-sweep", "glow-ring", "glow-spark", "glow-twin", "glow-jewel", "glow-rise", "glow-trace", "glow-heart", "glow-dust"];
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest?.(".opt");
    if (!el || el.contains(e.relatedTarget)) return;
    el.style.setProperty("--glow", glows[Math.floor(Math.random() * glows.length)]);
    el.classList.remove("lit");
    void el.offsetWidth;
    el.classList.add("lit");
  });

  document.getElementById("toggle-visibility")?.addEventListener("click", (e) => {
    const input = document.getElementById("npsso-input");
    const btn = e.currentTarget;
    if (!input || !btn) return;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.setAttribute("aria-pressed", String(show));
    btn.textContent = show ? t("hideToken") : t("showToken");
  });

  document.getElementById("clear-btn")?.addEventListener("click", () => {
    const input = document.getElementById("npsso-input");
    if (input) input.value = "";
    setStatus("status-line", "");
  });

  document.getElementById("lookup-form")?.addEventListener("submit", handleSubmit);
  document.getElementById("copy-all-btn")?.addEventListener("click", handleCopyAll);
  document.getElementById("cart-all-btn")?.addEventListener("click", handleCartAll);

  document.getElementById("reset-prefs-btn")?.addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    applyTheme("dark");
    const tags = navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language || "en"];
    applyLanguage(detectLang(tags));
    setStatus("prefs-status", t("statusResetOk"), "ok");
  });

}

init();
