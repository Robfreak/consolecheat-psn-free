const STORAGE_KEY = "consolecheat-psn-free-v1";
const API_ENDPOINT = "/api/free-items";

const TOOL_LINKS = [
  { href: "https://robfreak.github.io/consolecheat-ex1/", de: "Title-ID-Finder", en: "Title-ID-Finder" },
  { href: "https://robfreak.github.io/consolecheat-ex2/", de: "PS-Plus-Archiv", en: "PS Plus archive" },
  { href: "https://robfreak.github.io/consolecheat-ex3/", de: "Controller-Tester", en: "Controller tester" },
  { href: "https://robfreak.github.io/consolecheat-ex4/", de: "Save-Info-Leser", en: "Save info reader" },
  { href: "https://robfreak.github.io/consolecheat-ex5/", de: "Fehlercode-Nachschlager", en: "Error code lookup" },
  { href: "https://robfreak.github.io/consolecheat-ex6/", de: "Spiele-Merkliste", en: "Spiele-Merkliste" },
  { href: "https://robfreak.github.io/consolecheat-ex7/", de: "Bildschirm-Test", en: "Screen test" },
  { href: "https://robfreak.github.io/consolecheat-ex8/", de: "Download-Zeit-Rechner", en: "Download time calculator" },
  { href: "https://robfreak.github.io/consolecheat-ex9/", de: "Tastenbelegung", en: "Button layout" },
  { href: "https://robfreak.github.io/consolecheat-ex10/", de: "HDR/Helligkeit", en: "HDR / brightness" },
  { href: "https://robfreak.github.io/consolecheat-ex11/", de: "Audio-Kanal-Test", en: "Audio channel test" },
  { href: "https://robfreak.github.io/consolecheat-ex12/", de: "USB-Stick-Checkliste", en: "USB stick checklist" },
  { href: "https://robfreak.github.io/consolecheat-ex13/", de: "Combo-Trainer", en: "Combo trainer" },
  { href: "https://robfreak.github.io/consolecheat-ex14/", de: "Sprite-Animator", en: "Sprite animator" },
  { href: "https://robfreak.github.io/consolecheat-ex15/", de: "Chiptune-Sequencer", en: "Chiptune sequencer" },
  { href: "https://robfreak.github.io/consolecheat-ex16/", de: "Retro-Sound-Effekt-Generator", en: "Retro sound effect generator" },
  { href: "https://robfreak.github.io/consolecheat-ex17/", de: "Button-Mash-Battle", en: "Button mash battle" },
  { href: "https://robfreak.github.io/consolecheat-ex18/", de: "Gaming-Bingo", en: "Gaming bingo" },
  { href: "https://robfreak.github.io/consolecheat-ex19/", de: "Retro-Banner-Generator", en: "Retro banner generator" },
  { href: "https://robfreak.github.io/consolecheat-ex20/", de: "Backlog-Roulette", en: "Backlog roulette" },
  { href: "https://robfreak.github.io/consolecheat-ex21/", de: "Input-Overlay für Streams", en: "Input overlay for streams" },
  { href: "https://robfreak.github.io/consolecheat-ex22/", de: "Pixel-Rätsel (Nonogramm)", en: "Pixel puzzle (nonogram)" },
  { href: "https://robfreak.github.io/consolecheat-ex23/", de: "Spieleabend-Würfel & Teams", en: "Game night dice & teams" },
  { href: "https://robfreak.github.io/consolecheat-ex24/", de: "Mini-Level-Editor", en: "Mini level editor" },
  { href: "https://robfreak.github.io/consolecheat-ex25/", de: "Trophäen-Datenbank", en: "Trophy database" },
  { href: "https://robfreak.github.io/consolecheat-ex26/", de: "Rumble-Studio", en: "Rumble studio" },
  { href: "https://robfreak.github.io/consolecheat-ex27/", de: "Retro-Fotobox", en: "Retro photo booth" },
  { href: "https://robfreak.github.io/consolecheat-ex28/", de: "Couch-Quizshow", en: "Couch quiz show" },
  { href: "https://robfreak.github.io/consolecheat-ex29/", de: "Pixel-Snake-Arena", en: "Pixel snake arena" },
  { href: "https://robfreak.github.io/consolecheat-ex30/", de: "Spiele-Tagebuch", en: "Gaming diary" },
  { href: "https://robfreak.github.io/consolecheat-ex31/", de: "Speedrun-Split-Timer", en: "Speedrun split timer" },
  { href: "https://robfreak.github.io/consolecheat-ex32/", de: "Tier-List-Maker", en: "Tier list maker" },
  { href: "https://robfreak.github.io/consolecheat-ex33/", de: "Couch-Turnier-Bracket", en: "Couch tournament bracket" },
];

const STRINGS = {
  de: {
    pageTitle: "PSN Gratis-Artikel-Finder — consolecheat",
    eyebrow: "Werkzeug · PlayStation Store · Vorschau",
    title: "PSN Gratis-Artikel-Finder",
    lede: "Listet alle kostenlosen Avatare, Designs und Gratis-Spiele deiner PlayStation-Region auf, die dein Account noch nicht besitzt — bereit für den automatischen Warenkorb-Abschluss per Browser-Script.",
    pillFree: "100 % kostenlos",
    pillNoStore: "Kein Token-Speicher",
    pillUnofficial: "Inoffiziell · Nicht von Sony",
    warnTitle: "Wichtiger Sicherheitshinweis vor der Nutzung",
    warnLogin: "<strong>NPSSO ist ein Account-Login-Token:</strong> Er verhält sich wie ein Passwort für deinen PlayStation-Account. Teile ihn niemals öffentlich.",
    warnTos: "<strong>Sperr-Risiko (Sony-Nutzungsbedingungen):</strong> Automatisiertes Abfragen oder Claimen von Store-Artikeln kann gegen Sonys Nutzungsbedingungen verstoßen und zu einer Account-Sperre führen.",
    warnThrowaway: "<strong>Empfehlung:</strong> Nutze nach Möglichkeit einen Zweit- oder Wegwerf-Account.",
    warnTransient: "<strong>Keine Speicherung:</strong> Dein NPSSO wird einmalig per HTTPS an unser Backend (<code>/api/free-items</code>) gesendet, sofort im Arbeitsspeicher für diese eine Abfrage genutzt und danach verworfen — keine Datenbank, keine Logs.",
    formTitle: "NPSSO eingeben",
    getNpssoLink: "NPSSO bei Sony abrufen ↗",
    npssoHint: 'Auf playstation.com einloggen, dann den Link oben öffnen und die 64 Zeichen zwischen den Anführungszeichen hinter <code>"npsso":</code> kopieren.',
    npssoLabel: "NPSSO-Token",
    npssoPlaceholder: "64-stelligen NPSSO-Token einfügen…",
    showToken: "Anzeigen",
    hideToken: "Verbergen",
    submitBtn: "Gratis-Artikel finden",
    loadingBtn: "Suche läuft…",
    clearBtn: "Leeren",
    resultsTitle: "Fehlende Gratis-Artikel",
    copyAllBtn: "Alle Store-Links kopieren",
    stepsTitle: "Nächster Schritt: Abschluss in 10er-Paketen",
    stepsIntro: "Der PlayStation Store erlaubt höchstens 10 Artikel gleichzeitig im Warenkorb und blockiert reine Server-Checkouts. Deshalb läuft der Abschluss direkt in deinem Browser:",
    step1: 'Installiere das Userscript <strong>psn-free-checkout</strong> in Tampermonkey: <a href="https://github.com/Robfreak/psn-free-checkout" target="_blank" rel="noopener noreferrer">Robfreak/psn-free-checkout ↗</a>',
    step2: "Öffne die gefundenen Store-Links (oder kopiere sie mit „Alle Store-Links kopieren“) und lege bis zu 10 kostenlose Artikel in den Warenkorb.",
    step3: "Das Userscript prüft, dass jeder Artikel 0,00 € kostet, bestätigt den Hinweis und schließt den Warenkorb automatisch ab — danach geht es mit den nächsten 10 weiter.",
    privacyTitle: "Datenschutzerklärung",
    privacyLead: "Diese Seite verarbeitet Daten nur so weit, wie es für die von dir gestartete Abfrage und den technischen Betrieb nötig ist.",
    privacyNpssoTitle: "1. Vorübergehende Verarbeitung des NPSSO-Tokens",
    privacyNpssoBody: "Wenn du einen NPSSO-Token eingibst und „Gratis-Artikel finden“ klickst, wird der Token per HTTPS an unseren Endpunkt <code>/api/free-items</code> übermittelt. Das Backend tauscht ihn im Arbeitsspeicher gegen ein kurzlebiges PlayStation-Zugriffstoken, ermittelt Region, Online-ID sowie bereits besessene Inhalte über Sonys Schnittstellen und liefert die Liste fehlender Gratis-Artikel zurück. Weder der NPSSO-Token noch Zugangs- oder Accountdaten werden gespeichert, geloggt oder in einer Datenbank abgelegt. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der technischen Bereitstellung der von dir angeforderten Abfrage).",
    privacyStorageTitle: "2. Lokaler Speicher (localStorage)",
    privacyStorageBody: "Dieses Werkzeug speichert ausschließlich deine Sprach- und Design-Auswahl (Deutsch/Englisch, Hell/Dunkel) im Browser unter dem Schlüssel <code>consolecheat-psn-free-v1</code>. Der NPSSO-Token wird niemals im localStorage abgelegt.",
    resetPrefsBtn: "Einstellungen zurücksetzen",
    privacyHostTitle: "3. Hosting & Server-Logs",
    privacyHostBody: "Beim Aufruf der statischen Vorschau (GitHub Pages) bzw. der API-Funktion (Vercel) verarbeitet der jeweilige Hoster technisch notwendige Verbindungsdaten (z. B. IP-Adresse, Zeitpunkt, Statuscode) zur Auslieferung und Absicherung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Diese Seite lädt keine externen Schriftarten, Tracker oder Werbeskripte von Drittanbietern.",
    privacyRightsTitle: "4. Deine Rechte",
    privacyRightsBody: "Dir stehen die Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch sowie Beschwerde bei einer Datenschutz-Aufsichtsbehörde zu. Solange das Impressum nur Platzhalter enthält, ist hier noch kein produktiver Verantwortlicher benannt.",
    toolsHeading: "Weitere Werkzeuge",
    footerNote: "100 % kostenlos · Inoffizielles Werkzeug · Nicht von Sony Interactive Entertainment.",
    privacyLink: "Datenschutz",
    imprintLink: "Impressum",
    imprintTitle: "Impressum (Platzhalter)",
    imprintNote: "Vorschau-Version — vor dem öffentlichen Start auf consolecheat.com bitte mit den echten Betreiberdaten ausfüllen:",
    closeBtn: "Schließen",
    themeToLight: "Hell",
    themeToDark: "Dunkel",
    langOther: "EN",
    groupAvatar: "Avatare",
    groupTheme: "Designs",
    groupGame: "Gratis-Spiele",
    groupOther: "Weitere",
    openStore: "Im PlayStation Store öffnen ↗",
    statusEmpty: "Bitte zuerst einen NPSSO-Token einfügen.",
    statusLoading: "Frage PlayStation Store und Account-Inhalte ab… (dauert ca. 10–15 Sekunden)",
    statusDone: "Fertig: {count} fehlende Gratis-Artikel gefunden.",
    statusAllOwned: "Dein Account besitzt bereits alle gefundenen Gratis-Artikel dieser Region.",
    statusPreviewNoApi: "Vorschau-Modus: Der API-Endpunkt /api/free-items ist hier (GitHub Pages) noch nicht aktiv. Bitte zuerst über Vercel deployen (siehe README).",
    statusInvalidNpsso: "NPSSO ungültig oder abgelaufen. Bitte auf playstation.com neu einloggen und einen frischen NPSSO abrufen.",
    statusRateLimit: "PlayStation-API-Limit (HTTP 429) erreicht. Bitte kurz warten und erneut versuchen.",
    statusNoRegionItems: "Für diese Region wurden im Katalog keine Gratis-Artikel gefunden.",
    statusGenericError: "Abfrage fehlgeschlagen ({detail}).",
    statusCopied: "{count} Store-Links in die Zwischenablage kopiert.",
    statusCopyFail: "Kopieren fehlgeschlagen — bitte manuell markieren.",
    statusResetOk: "Einstellungen (consolecheat-psn-free-v1) wurden aus diesem Browser entfernt.",
    metaLine: "Account: {onlineId} · Region: {region} ({locale}) · {count} fehlende Gratis-Artikel",
  },
  en: {
    pageTitle: "PSN Free-Item Finder — consolecheat",
    eyebrow: "Tool · PlayStation Store · Preview",
    title: "PSN Free-Item Finder",
    lede: "Lists all free avatars, themes, and free games in your PlayStation region that your account does not own yet — ready for automated cart checkout via userscript.",
    pillFree: "100% free",
    pillNoStore: "No token storage",
    pillUnofficial: "Unofficial · Not affiliated with Sony",
    warnTitle: "Important safety warning before use",
    warnLogin: "<strong>NPSSO is an account login token:</strong> It acts like a password for your PlayStation account. Never share it publicly.",
    warnTos: "<strong>Account ban risk (Sony ToS):</strong> Automated querying or claiming of store items may violate Sony's Terms of Service and risk an account ban.",
    warnThrowaway: "<strong>Recommendation:</strong> Use a secondary or throwaway account whenever possible.",
    warnTransient: "<strong>No storage:</strong> Your NPSSO is sent once over HTTPS to our backend (<code>/api/free-items</code>), used immediately in memory for this single lookup, and discarded — no database, no logs.",
    formTitle: "Enter NPSSO",
    getNpssoLink: "Get NPSSO from Sony ↗",
    npssoHint: 'Sign in on playstation.com, open the link above, and copy the 64 characters inside quotes after <code>"npsso":</code>.',
    npssoLabel: "NPSSO token",
    npssoPlaceholder: "Paste 64-character NPSSO token…",
    showToken: "Show",
    hideToken: "Hide",
    submitBtn: "Find free items",
    loadingBtn: "Searching…",
    clearBtn: "Clear",
    resultsTitle: "Unowned free items",
    copyAllBtn: "Copy all store links",
    stepsTitle: "Next step: check out in batches of 10",
    stepsIntro: "PlayStation Store allows at most 10 items in the cart at once and blocks server-only checkouts. Complete the checkout directly in your browser:",
    step1: 'Install the <strong>psn-free-checkout</strong> userscript in Tampermonkey: <a href="https://github.com/Robfreak/psn-free-checkout" target="_blank" rel="noopener noreferrer">Robfreak/psn-free-checkout ↗</a>',
    step2: 'Open the store links below (or copy them with "Copy all store links") and add up to 10 free items to your cart.',
    step3: "The userscript verifies every item costs 0.00, confirms the consent checkbox, and completes checkout automatically — then repeat for the next 10.",
    privacyTitle: "Privacy Policy",
    privacyLead: "This page processes data only as needed for the lookup you trigger and for basic technical operation.",
    privacyNpssoTitle: "1. Transient processing of the NPSSO token",
    privacyNpssoBody: "When you enter an NPSSO token and click Find free items, the token is sent over HTTPS to our endpoint <code>/api/free-items</code>. The backend exchanges it in memory for a short-lived PlayStation access token, reads your region, online ID, and owned items from Sony's APIs, and returns the list of unowned free items. Neither the NPSSO nor any account tokens are stored, logged, or written to a database. Legal basis: Art. 6(1)(f) GDPR (legitimate interest in technically delivering the requested lookup).",
    privacyStorageTitle: "2. Local storage (localStorage)",
    privacyStorageBody: "This tool stores only your language and theme preference (DE/EN, light/dark) in your browser under the key <code>consolecheat-psn-free-v1</code>. Your NPSSO token is never written to localStorage.",
    resetPrefsBtn: "Reset preferences",
    privacyHostTitle: "3. Hosting & server logs",
    privacyHostBody: "When loading the static preview (GitHub Pages) or the API function (Vercel), the respective host processes technically required connection metadata (e.g. IP address, timestamp, status code) to deliver and secure the service under Art. 6(1)(f) GDPR. This page makes zero third-party font, tracker, or ad requests.",
    privacyRightsTitle: "4. Your rights",
    privacyRightsBody: "You have the right of access, rectification, erasure, restriction of processing, objection, and the right to lodge a complaint with a supervisory authority. While the Impressum contains placeholders only, no production controller is named here yet.",
    toolsHeading: "More tools",
    footerNote: "100% free · Unofficial tool · Not affiliated with Sony Interactive Entertainment.",
    privacyLink: "Privacy",
    imprintLink: "Imprint",
    imprintTitle: "Imprint (Placeholder)",
    imprintNote: "Preview build — fill in real operator details before launching publicly on consolecheat.com:",
    closeBtn: "Close",
    themeToLight: "Light",
    themeToDark: "Dark",
    langOther: "DE",
    groupAvatar: "Avatars",
    groupTheme: "Themes",
    groupGame: "Free Games",
    groupOther: "Other",
    openStore: "Open in PlayStation Store ↗",
    statusEmpty: "Please paste an NPSSO token first.",
    statusLoading: "Querying PlayStation Store and owned items… (takes ~10–15 seconds)",
    statusDone: "Done: found {count} unowned free items.",
    statusAllOwned: "Your account already owns all discovered free items in this region.",
    statusPreviewNoApi: "Preview mode: /api/free-items is not active on GitHub Pages. Deploy this repo to Vercel to enable live lookups (see README).",
    statusInvalidNpsso: "Invalid or expired NPSSO token. Sign in on playstation.com and fetch a fresh NPSSO.",
    statusRateLimit: "PlayStation API rate limit (HTTP 429) reached. Please wait a moment and try again.",
    statusNoRegionItems: "No free items were found in the PlayStation Store catalog for this region.",
    statusGenericError: "Lookup failed ({detail}).",
    statusCopied: "Copied {count} store links to clipboard.",
    statusCopyFail: "Copy failed — please copy manually.",
    statusResetOk: "Preferences (consolecheat-psn-free-v1) were removed from this browser.",
    metaLine: "Account: {onlineId} · Region: {region} ({locale}) · {count} unowned free items",
  },
};

let state = {
  lang: document.documentElement.lang === "en" ? "en" : "de",
  theme: document.documentElement.dataset.theme === "light" ? "light" : "dark",
  lastResult: null,
};

function t(key, vars = {}) {
  let str = STRINGS[state.lang][key] || STRINGS.de[key] || key;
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

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#f7f4ee" : "#07090e");
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = theme === "light" ? t("themeToDark") : t("themeToLight");
}

function renderToolsFooter() {
  const nav = document.getElementById("tools-nav");
  if (!nav) return;
  nav.textContent = "";
  for (const tool of TOOL_LINKS) {
    const a = document.createElement("a");
    a.href = tool.href;
    a.textContent = tool[state.lang];
    nav.appendChild(a);
  }
}

function applyLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  document.title = t("pageTitle");

  const htmlKeys = new Set([
    "warnLogin",
    "warnTos",
    "warnThrowaway",
    "warnTransient",
    "npssoHint",
    "step1",
    "privacyNpssoBody",
    "privacyStorageBody",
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

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) langBtn.textContent = t("langOther");

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.textContent = state.theme === "light" ? t("themeToDark") : t("themeToLight");
  }

  const visBtn = document.getElementById("toggle-visibility");
  const input = document.getElementById("npsso-input");
  if (visBtn && input) {
    visBtn.textContent = input.type === "text" ? t("hideToken") : t("showToken");
  }

  renderToolsFooter();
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
    ul.className = "item-list";

    for (const item of list) {
      const li = document.createElement("li");
      li.className = "item-row";

      const name = document.createElement("span");
      name.className = "item-name";
      name.textContent = item.name;

      const pid = document.createElement("span");
      pid.className = "item-id";
      pid.textContent = item.productId;

      const link = document.createElement("a");
      link.className = "item-link";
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

  document.getElementById("lang-toggle")?.addEventListener("click", () => {
    applyLanguage(state.lang === "de" ? "en" : "de");
    savePrefs();
  });

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
    savePrefs();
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

  document.getElementById("reset-prefs-btn")?.addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    applyTheme(
      window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
    );
    applyLanguage("de");
    setStatus("prefs-status", t("statusResetOk"), "ok");
  });

  const backdrop = document.getElementById("imprint-backdrop");
  document.getElementById("imprint-btn")?.addEventListener("click", () => {
    if (backdrop) backdrop.hidden = false;
  });
  document.getElementById("imprint-close")?.addEventListener("click", () => {
    if (backdrop) backdrop.hidden = true;
  });
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop && !backdrop.hidden) {
      backdrop.hidden = true;
    }
  });
}

init();
