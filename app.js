(() => {
  const STORAGE_KEY = "minimal_songs_edits_v1";
  const WEEKLY_STORAGE_KEY = "minimal_weekly_songs_v1";
  const LIBRARY_STORAGE_KEY = "minimal_library_songs_v1";
  const STATUS_STORAGE_KEY = "minimal_songs_status_v1";
  const ZOOM_STORAGE_KEY = "minimal_songs_zoom_v1";
  const TRANSPOSE_STORAGE_KEY = "minimal_songs_transpose_v1";
  const STATUS_OPTIONS = [
    { id: "not_practiced", icon: "○", label: "Not Practiced" },
    { id: "in_progress", icon: "●", label: "In Progress" },
    { id: "practiced", icon: "◐", label: "Practiced" },
    { id: "perfect", icon: "✓", label: "Perfect" }
  ];
  const SONG_CATEGORIES = [
    { id: "chorus", label: "Chorus" },
    { id: "bhajan", label: "Bhajan" },
    { id: "special", label: "Other / Special" },
    { id: "baal_chorus", label: "Baal Chorus" }
  ];
  const ZOOM_MIN = 0.7;
  const ZOOM_MAX = 1.8;
  const ZOOM_STEP = 0.1;

  const SHARP_SCALE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const FLAT_SCALE = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  const NOTE_TO_INDEX = {
    C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, "E#": 5, Fb: 4,
    F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10,
    B: 11, Cb: 11, "B#": 0
  };
  const FLAT_KEYS = new Set(); // Always prefer sharp spellings (C#, D#, F#, G#, A#) when transposing
  const FONT_STACK = `"Kohinoor Devanagari", "Noto Sans Devanagari", "Nirmala UI", "Mangal", system-ui, -apple-system, sans-serif`;
  const LYRIC_FONT_PX = 16.5;
  const CHORD_FONT_PX = 13.5;
  const EDITOR_FONT_PX = 16.5;

  const CHORD_TOKEN_RE =
    /^[A-G](#|b|♯|♭)?(maj|min|m|M|sus|dim|aug|add)?[0-9]{0,2}([#b♯♭+\-][0-9]{1,2})?(\/[A-G](#|b|♯|♭)?m?)?$/;
  const SEPARATOR_TOKEN_RE = /^([|\-–—•x×()]+|\([0-9]+x?\)|[0-9]+x|x[0-9]+)$/i;
  const SECTION_LABEL_RE =
    /^(intro|outro|chorus|pre-?chorus|verse(\s+\d+)?|bridge|refrain|interlude|music|ending|tag|hook|coda|solo|stanza(\s+\d+)?)\s*:?$/i;

  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");

  const appEl = document.getElementById("app");
  // All musicians (phones + laptop) can edit; any edit syncs live across every device
  const isViewOnly = false;
  const DB_URL = (
    (window.SYNC_CONFIG && window.SYNC_CONFIG.databaseURL) ||
    ""
  ).replace(/\/+$/, "");

  const NEPALI_SCHEDULE = [
    {
      monthNum: 9,
      yearBs: 2083,
      nameEn: "Push",
      nameNe: "पुस",
      rangeLabel: "Dec 16, 2026 – Jan 14, 2027",
      saturdays: [
        { key: "2083-09-04", bsDay: 4, bsDayNe: "४", adDate: "2026-12-19", adLabel: "Dec 19, 2026" },
        { key: "2083-09-11", bsDay: 11, bsDayNe: "११", adDate: "2026-12-26", adLabel: "Dec 26, 2026" },
        { key: "2083-09-17", bsDay: 17, bsDayNe: "१७", adDate: "2027-01-01", adLabel: "Jan 1, 2027", special: "New Year", dayName: "Friday" },
        { key: "2083-09-18", bsDay: 18, bsDayNe: "१८", adDate: "2027-01-02", adLabel: "Jan 2, 2027" },
        { key: "2083-09-25", bsDay: 25, bsDayNe: "२५", adDate: "2027-01-09", adLabel: "Jan 9, 2027" }
      ]
    },
    {
      monthNum: 10,
      yearBs: 2083,
      nameEn: "Magh",
      nameNe: "माघ",
      rangeLabel: "Jan 15 – Feb 12, 2027",
      saturdays: [
        { key: "2083-10-02", bsDay: 2, bsDayNe: "२", adDate: "2027-01-16", adLabel: "Jan 16, 2027" },
        { key: "2083-10-09", bsDay: 9, bsDayNe: "९", adDate: "2027-01-23", adLabel: "Jan 23, 2027" },
        { key: "2083-10-16", bsDay: 16, bsDayNe: "१६", adDate: "2027-01-30", adLabel: "Jan 30, 2027" },
        { key: "2083-10-23", bsDay: 23, bsDayNe: "२३", adDate: "2027-02-06", adLabel: "Feb 6, 2027" }
      ]
    },
    {
      monthNum: 11,
      yearBs: 2083,
      nameEn: "Falgun",
      nameNe: "फागुन",
      rangeLabel: "Feb 13 – Mar 14, 2027",
      saturdays: [
        { key: "2083-11-01", bsDay: 1, bsDayNe: "१", adDate: "2027-02-13", adLabel: "Feb 13, 2027" },
        { key: "2083-11-08", bsDay: 8, bsDayNe: "८", adDate: "2027-02-20", adLabel: "Feb 20, 2027" },
        { key: "2083-11-15", bsDay: 15, bsDayNe: "१५", adDate: "2027-02-27", adLabel: "Feb 27, 2027" },
        { key: "2083-11-22", bsDay: 22, bsDayNe: "२२", adDate: "2027-03-06", adLabel: "Mar 6, 2027" },
        { key: "2083-11-29", bsDay: 29, bsDayNe: "२९", adDate: "2027-03-13", adLabel: "Mar 13, 2027" }
      ]
    },
    {
      monthNum: 12,
      yearBs: 2083,
      nameEn: "Chait",
      nameNe: "चैत",
      rangeLabel: "Mar 15 – Apr 13, 2027",
      saturdays: [
        { key: "2083-12-06", bsDay: 6, bsDayNe: "६", adDate: "2027-03-20", adLabel: "Mar 20, 2027" },
        { key: "2083-12-13", bsDay: 13, bsDayNe: "१३", adDate: "2027-03-27", adLabel: "Mar 27, 2027" },
        { key: "2083-12-20", bsDay: 20, bsDayNe: "२०", adDate: "2027-04-03", adLabel: "Apr 3, 2027" },
        { key: "2083-12-27", bsDay: 27, bsDayNe: "२७", adDate: "2027-04-10", adLabel: "Apr 10, 2027" }
      ]
    }
  ];

  const USER_STORAGE_KEY = "anugraha_current_user_v1";
  function loadCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.name ? parsed : null;
    } catch {
      return null;
    }
  }
  function saveCurrentUser(user) {
    currentUser = user;
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {}
  }

  let currentUser = loadCurrentUser();
  let activeView = "home";
  let homeMonthIndex = 0;
  let activeMonthNum = null;
  let activeSaturdayKey = null;
  let activeWeeklySongRef = null; // { dateKey, songId }
  let activeLibraryCategory = "all";
  let librarySearchQuery = "";
  let activeLibrarySongRef = null; // { category, songId }
  let tesseractLoadPromise = null;
  let isAddingWeeklySong = false;
  let activeSongId = null;
  let isEditing = false;
  let savedEdits = loadEdits();
  let weeklySongs = loadWeeklySongs();
  let librarySongs = loadLibrarySongs();
  let songStatuses = loadStatuses();
  let openStatusMenuId = null;
  let saveTimer = null;
  let eventSource = null;
  let weeklyEventSource = null;
  let libraryEventSource = null;
  let statusEventSource = null;
  let zoomLevel = loadZoom();
  let transposeMap = loadTransposeMap();
  let countdownTimer = null;

  function parseSongNumber(numStr) {
    if (numStr === null || numStr === undefined) return null;
    const normalized = String(numStr)
      .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
      .trim();
    const m = normalized.match(/\d+/);
    if (!m) return null;
    const n = parseInt(m[0], 10);
    return Number.isFinite(n) ? n : null;
  }

  function compareSongsByNumber(a, b) {
    const na = parseSongNumber(a.songNumber);
    const nb = parseSongNumber(b.songNumber);
    if (na !== null && nb !== null) {
      if (na !== nb) return na - nb;
    } else if (na !== null) {
      return -1;
    } else if (nb !== null) {
      return 1;
    }
    return String(a.title || "").localeCompare(String(b.title || ""));
  }

  function loadLibrarySongs() {
    try {
      const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function persistLibrarySongs() {
    try {
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(librarySongs));
    } catch {
      // Ignore storage errors
    }
  }

  function allLibraryEndpoint(bustCache = false) {
    const base = `${DB_URL}/songs_edits/library.json`;
    return bustCache ? `${base}?_=${Date.now()}` : base;
  }

  function librarySongEndpoint(category, songId) {
    return `${DB_URL}/songs_edits/library/${encodeURIComponent(category)}/${encodeURIComponent(songId)}.json`;
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tesseractLoadPromise) return tesseractLoadPromise;
    tesseractLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      script.async = true;
      script.onload = () => {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error("OCR engine failed to initialize"));
      };
      script.onerror = () => {
        tesseractLoadPromise = null;
        reject(new Error("Could not load OCR scanner. Check internet connection."));
      };
      document.head.appendChild(script);
    });
    return tesseractLoadPromise;
  }

  function detectCategoryFromText(text) {
    const lower = String(text || "").toLowerCase();
    if (/baal\s*chorus|बाल\s*कोरस/.test(lower)) return "baal_chorus";
    if (/bhajan|भजन/.test(lower)) return "bhajan";
    if (/chorus|कोरस/.test(lower)) return "chorus";
    if (/other|special|विशेष|अन्य/.test(lower)) return "special";
    return null;
  }

  async function deleteLibrarySongFromCloud(category, songId) {
    if (librarySongs[category] && librarySongs[category][songId]) {
      delete librarySongs[category][songId];
      persistLibrarySongs();
    }
    if (!DB_URL) return;
    try {
      await fetch(librarySongEndpoint(category, songId), { method: "DELETE" });
    } catch {
      // Ignore offline delete error
    }
  }

  // Autosuggest previously saved artist names (only active in artist mode)
  let _artistDlSeq = 0;
  function attachArtistSuggestions(input) {
    const dl = document.createElement("datalist");
    dl.id = `artist-suggest-${++_artistDlSeq}`;
    input.setAttribute("list", dl.id);
    const refresh = () => {
      const isArtist = input.inputMode === "text" && input.closest(".is-artist");
      dl.innerHTML = "";
      if (!isArtist) return;
      const q = input.value.trim().toLowerCase();
      const seen = new Map();
      getAllLibrarySongs().forEach((s) => {
        const a = String(s.artist || "").trim();
        if (a && !seen.has(a.toLowerCase())) seen.set(a.toLowerCase(), a);
      });
      [...seen.values()]
        .filter((a) => !q || a.toLowerCase().startsWith(q) || a.toLowerCase().includes(q))
        .sort((a, b) => a.localeCompare(b))
        .slice(0, 20)
        .forEach((a) => {
          const o = document.createElement("option");
          o.value = a;
          dl.appendChild(o);
        });
    };
    input.addEventListener("focus", refresh);
    input.addEventListener("input", refresh);
    input.parentNode ? input.parentNode.appendChild(dl) : setTimeout(() => input.parentNode && input.parentNode.appendChild(dl));
    input._artistDl = dl;
    return dl;
  }

  // Make lyric/chord editors behave like a code editor:
  // - Tab inserts spaces (Shift+Tab still leaves the box)
  // - Space is inserted literally (stops macOS "double-space -> period" and autocorrect)
  // - No spellcheck / Grammarly interference
  function enableTabIndent(ta) {
    if (ta._hardened) return;
    ta._hardened = true;
    ta.spellcheck = false;
    ["autocomplete", "autocorrect", "autocapitalize"].forEach((a) => ta.setAttribute(a, "off"));
    ["data-gramm", "data-gramm_editor", "data-enable-grammarly", "data-lt-active"].forEach((a) => ta.setAttribute(a, "false"));
    const insert = (text) => {
      const sx = window.scrollX;
      const sy = window.scrollY;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      if (typeof ta.setRangeText === "function") {
        ta.setRangeText(text, start, end, "end");
      } else {
        ta.value = ta.value.slice(0, start) + text + ta.value.slice(end);
        ta.selectionStart = ta.selectionEnd = start + text.length;
      }
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      if (window.scrollX !== sx || window.scrollY !== sy) {
        window.scrollTo(sx, sy);
      }
    };
    ta.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        insert("    ");
      } else if (e.key === " ") {
        e.preventDefault();
        insert(" ");
      }
    });
  }

  function getAllLibrarySongs() {
    const all = [];
    SONG_CATEGORIES.forEach((cat) => {
      const list = getLibrarySongsForCategory(cat.id);
      list.forEach((s) => all.push({ ...s, category: s.category || cat.id }));
    });
    return all.sort(compareSongsByNumber);
  }

  function getLibrarySongsForCategory(category) {
    const bucket = librarySongs[category];
    if (!bucket || typeof bucket !== "object") return [];
    return Object.values(bucket)
      .filter((s) => s && typeof s === "object" && s.id)
      .sort(compareSongsByNumber);
  }

  function getLibrarySong(category, songId) {
    const bucket = librarySongs[category];
    if (!bucket || typeof bucket !== "object") return null;
    return bucket[songId] || null;
  }

  async function saveLibrarySongToCloud(category, song, skipWeeklySync = false) {
    if (!librarySongs[category] || typeof librarySongs[category] !== "object") {
      librarySongs[category] = {};
    }
    librarySongs[category][song.id] = song;
    persistLibrarySongs();

    const syncPromises = [];
    if (DB_URL) {
      syncPromises.push(
        fetch(librarySongEndpoint(category, song.id), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(song)
        }).then((r) => r.ok).catch(() => false)
      );
    }

    // Propagate edit to every Saturday/day that contains this song
    if (!skipWeeklySync && song && song.id) {
      let weeklyChanged = false;
      Object.keys(weeklySongs).forEach((dk) => {
        if (weeklySongs[dk] && weeklySongs[dk][song.id]) {
          weeklySongs[dk][song.id] = song;
          weeklyChanged = true;
          if (DB_URL) {
            syncPromises.push(
              fetch(weeklySongEndpoint(dk, song.id), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(song)
              }).then((r) => r.ok).catch(() => false)
            );
          }
        }
      });
      if (weeklyChanged) persistWeeklySongs();
    }

    if (!DB_URL) return true;
    const results = await Promise.all(syncPromises);
    return results.every(Boolean);
  }

  function applyLibrarySnapshot(data) {
    const next = data && typeof data === "object" ? data : {};
    if (JSON.stringify(next) === JSON.stringify(librarySongs)) return;
    librarySongs = next;
    persistLibrarySongs();
    if (
      activeView === "library" ||
      (activeView === "libsong" && !isEditing)
    ) {
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
    }
  }

  async function pullLibraryFromCloud() {
    if (!DB_URL) return;
    try {
      const res = await fetch(allLibraryEndpoint(true), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      applyLibrarySnapshot(data);
    } catch {
      // Offline: keep localStorage cache
    }
  }

  function connectLibraryLiveSync() {
    if (!DB_URL || typeof EventSource === "undefined") return;
    if (libraryEventSource) libraryEventSource.close();
    try {
      libraryEventSource = new EventSource(allLibraryEndpoint());
      const handle = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (!payload || !("path" in payload)) return;
          if (payload.path === "/" || !payload.path) {
            applyLibrarySnapshot(payload.data);
            return;
          }
          const m = payload.path.match(/^\/([^/]+)\/([^/]+)$/);
          if (m) {
            const [, category, songId] = m;
            if (!librarySongs[category] || typeof librarySongs[category] !== "object") {
              librarySongs[category] = {};
            }
            if (payload.data === null) {
              delete librarySongs[category][songId];
            } else if (typeof payload.data === "object") {
              librarySongs[category][songId] = payload.data;
            }
            persistLibrarySongs();
            if (
              activeView === "library" ||
              (activeView === "libsong" && !isEditing)
            ) {
              const y = window.scrollY;
              render();
              window.scrollTo(0, y);
            }
          } else {
            pullLibraryFromCloud();
          }
        } catch {
          // Ignore malformed event
        }
      };
      libraryEventSource.addEventListener("put", handle);
      libraryEventSource.addEventListener("patch", handle);
    } catch {
      // Fallback to polling
    }
  }

  function loadWeeklySongs() {
    try {
      const raw = localStorage.getItem(WEEKLY_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function persistWeeklySongs() {
    try {
      localStorage.setItem(WEEKLY_STORAGE_KEY, JSON.stringify(weeklySongs));
    } catch {
      // Ignore storage errors
    }
  }

  function allWeeklyEndpoint(bustCache = false) {
    const base = `${DB_URL}/songs_edits/weekly.json`;
    return bustCache ? `${base}?_=${Date.now()}` : base;
  }

  function weeklySongEndpoint(dateKey, songId) {
    return `${DB_URL}/songs_edits/weekly/${encodeURIComponent(dateKey)}/${encodeURIComponent(songId)}.json`;
  }

  function getWeeklySongsForDate(dateKey) {
    const bucket = weeklySongs[dateKey];
    if (!bucket || typeof bucket !== "object") return [];
    return Object.values(bucket)
      .filter((s) => s && typeof s === "object" && s.id)
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  }

  function getWeeklySong(dateKey, songId) {
    const bucket = weeklySongs[dateKey];
    if (!bucket || typeof bucket !== "object") return null;
    const weekly = bucket[songId];
    if (!weekly) return null;
    const catId = getCategoryMeta(weekly.category).id;
    const libCopy = (librarySongs[catId] && librarySongs[catId][songId]) || null;
    if (libCopy && Number(libCopy.updatedAt || 0) >= Number(weekly.updatedAt || 0)) {
      return libCopy;
    }
    return weekly;
  }

  async function deleteWeeklySongFromCloud(dateKey, songId) {
    if (weeklySongs[dateKey] && weeklySongs[dateKey][songId]) {
      delete weeklySongs[dateKey][songId];
      persistWeeklySongs();
    }
    if (!DB_URL) return true;
    try {
      const res = await fetch(weeklySongEndpoint(dateKey, songId), { method: "DELETE" });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function saveWeeklySongToCloud(dateKey, song) {
    if (!weeklySongs[dateKey] || typeof weeklySongs[dateKey] !== "object") {
      weeklySongs[dateKey] = {};
    }
    weeklySongs[dateKey][song.id] = song;

    const syncPromises = [];
    if (DB_URL) {
      syncPromises.push(
        fetch(weeklySongEndpoint(dateKey, song.id), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(song)
        }).then((r) => r.ok).catch(() => false)
      );
    }

    // Propagate edit to any other Saturday/day containing this song
    if (song && song.id) {
      Object.keys(weeklySongs).forEach((dk) => {
        if (dk !== dateKey && weeklySongs[dk] && weeklySongs[dk][song.id]) {
          weeklySongs[dk][song.id] = song;
          if (DB_URL) {
            syncPromises.push(
              fetch(weeklySongEndpoint(dk, song.id), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(song)
              }).then((r) => r.ok).catch(() => false)
            );
          }
        }
      });
    }
    persistWeeklySongs();

    // Also update the master Library copy so Library & all future days stay formatted
    if (song && song.id) {
      const catId = getCategoryMeta(song.category).id;
      syncPromises.push(saveLibrarySongToCloud(catId, song, true));
    }

    if (!DB_URL) return true;
    const results = await Promise.all(syncPromises);
    return results.every(Boolean);
  }

  function refreshWeeklyListInPlace() {
    const container = document.getElementById("weekly-song-list");
    if (!container || !activeSaturdayKey) return false;
    const info = findSaturdayByKey(activeSaturdayKey);
    if (!info) return false;
    renderWeeklySongListInto(container, info.sat);
    return true;
  }

  function applyWeeklySnapshot(data) {
    const next = data && typeof data === "object" ? data : {};
    if (JSON.stringify(next) === JSON.stringify(weeklySongs)) return;
    weeklySongs = next;
    persistWeeklySongs();
    if (activeView === "saturday") {
      if (!refreshWeeklyListInPlace() && !isAddingWeeklySong) {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
    } else if (activeView === "wsong" && !isEditing) {
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
    }
  }

  async function pullWeeklyFromCloud() {
    if (!DB_URL) return;
    try {
      const res = await fetch(allWeeklyEndpoint(true), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      applyWeeklySnapshot(data);
    } catch {
      // Offline: keep localStorage cache
    }
  }

  function connectWeeklyLiveSync() {
    if (!DB_URL || typeof EventSource === "undefined") return;
    if (weeklyEventSource) weeklyEventSource.close();
    try {
      weeklyEventSource = new EventSource(allWeeklyEndpoint());
      const handle = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (!payload || !("path" in payload)) return;
          if (payload.path === "/" || !payload.path) {
            applyWeeklySnapshot(payload.data);
            return;
          }
          const m = payload.path.match(/^\/([^/]+)\/([^/]+)$/);
          if (m) {
            const [, dateKey, songId] = m;
            if (!weeklySongs[dateKey] || typeof weeklySongs[dateKey] !== "object") {
              weeklySongs[dateKey] = {};
            }
            if (payload.data === null) {
              delete weeklySongs[dateKey][songId];
            } else if (typeof payload.data === "object") {
              weeklySongs[dateKey][songId] = payload.data;
            }
            persistWeeklySongs();
            if (activeView === "saturday") {
              if (!refreshWeeklyListInPlace() && !isAddingWeeklySong) {
                const y = window.scrollY;
                render();
                window.scrollTo(0, y);
              }
            } else if (activeView === "wsong" && !isEditing) {
              const y = window.scrollY;
              render();
              window.scrollTo(0, y);
            }
          } else {
            pullWeeklyFromCloud();
          }
        } catch {
          // Ignore malformed event
        }
      };
      weeklyEventSource.addEventListener("put", handle);
      weeklyEventSource.addEventListener("patch", handle);
    } catch {
      // Fallback to polling
    }
  }

  function loadStatuses() {
    try {
      const raw = localStorage.getItem(STATUS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function persistStatuses() {
    try {
      localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(songStatuses));
    } catch {
      // Ignore storage errors
    }
  }

  function getSongStatus(songId) {
    const val = songStatuses[songId];
    if (
      val === "in_progress" ||
      val === "practiced" ||
      val === "perfect" ||
      val === "not_practiced"
    ) {
      return val;
    }
    return "not_practiced";
  }

  function allStatusesEndpoint(bustCache = false) {
    const base = `${DB_URL}/songs_status.json`;
    return bustCache ? `${base}?_=${Date.now()}` : base;
  }

  function statusEndpoint(songId) {
    return `${DB_URL}/songs_status/${encodeURIComponent(songId)}.json`;
  }

  async function setSongStatus(songId, status) {
    if (status === "not_practiced") {
      delete songStatuses[songId];
    } else {
      songStatuses[songId] = status;
    }
    persistStatuses();
    openStatusMenuId = null;
    if (activeView === "christmas") renderList();

    if (!DB_URL) return;
    try {
      if (status === "not_practiced") {
        await fetch(statusEndpoint(songId), { method: "DELETE" });
      } else {
        await fetch(statusEndpoint(songId), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(status)
        });
      }
    } catch {
      // Kept locally in localStorage
    }
  }

  function applyStatusSnapshot(data) {
    const next = data && typeof data === "object" ? data : {};
    if (JSON.stringify(next) === JSON.stringify(songStatuses)) return;
    songStatuses = next;
    persistStatuses();
    if (activeView === "christmas" && openStatusMenuId === null) {
      const y = window.scrollY;
      renderList();
      window.scrollTo(0, y);
    }
  }

  async function pullStatusesFromCloud() {
    if (!DB_URL) return;
    try {
      const res = await fetch(allStatusesEndpoint(true), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      applyStatusSnapshot(data);
    } catch {
      // Offline: keep localStorage cache
    }
  }

  function connectStatusLiveSync() {
    if (!DB_URL || typeof EventSource === "undefined") return;
    if (statusEventSource) statusEventSource.close();
    try {
      statusEventSource = new EventSource(allStatusesEndpoint());
      const handle = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (!payload || !("path" in payload)) return;
          if (payload.path === "/" || !payload.path) {
            applyStatusSnapshot(payload.data);
            return;
          }
          const m = payload.path.match(/^\/(\d+)$/);
          if (m) {
            const id = m[1];
            if (payload.data === null) {
              delete songStatuses[id];
            } else if (typeof payload.data === "string") {
              songStatuses[id] = payload.data;
            }
            persistStatuses();
            if (activeView === "christmas" && openStatusMenuId === null) {
              const y = window.scrollY;
              renderList();
              window.scrollTo(0, y);
            }
          }
        } catch {
          // Ignore malformed event
        }
      };
      statusEventSource.addEventListener("put", handle);
      statusEventSource.addEventListener("patch", handle);
    } catch {
      // Fallback to polling
    }
  }

  function loadTransposeMap() {
    try {
      const raw = localStorage.getItem(TRANSPOSE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveTransposeMap() {
    try {
      localStorage.setItem(TRANSPOSE_STORAGE_KEY, JSON.stringify(transposeMap));
    } catch {
      // Ignore storage errors
    }
  }

  function getTranspose(songId) {
    const val = Number(transposeMap[songId] || 0);
    return Number.isFinite(val) ? ((val % 12) + 12) % 12 : 0;
  }

  function setTranspose(songId, semitones) {
    const wrapped = ((semitones % 12) + 12) % 12;
    if (wrapped === 0) {
      delete transposeMap[songId];
    } else {
      transposeMap[songId] = wrapped;
    }
    saveTransposeMap();
    render();
  }

  function extractChordRoot(chord) {
    const m = String(chord || "").trim().match(/^([A-G][#b♯♭]?)/);
    if (!m) return null;
    const norm = m[1].replace("♯", "#").replace("♭", "b");
    return NOTE_TO_INDEX[norm] !== undefined ? norm : null;
  }

  function detectBaseKey(song) {
    if (!song) return null;
    if (hasRawText(song)) {
      const lines = savedEdits[song.id].rawText.replace(/\r\n/g, "\n").split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || isSectionHeader(trimmed)) continue;
        if (isPureChordLine(line)) {
          const first = trimmed.split(/\s+/).find((t) => CHORD_TOKEN_RE.test(t));
          if (first) return extractChordRoot(first);
        }
        const split = splitLeadingChordsAndNote(line);
        if (split) {
          const first = split.chords.split(/\s+/).find((t) => CHORD_TOKEN_RE.test(t));
          if (first) return extractChordRoot(first);
        }
      }
    }
    if (song.intro) {
      const introText = getLegacyIntro(song);
      const first = introText.trim().split(/\s+/).find((t) => CHORD_TOKEN_RE.test(t));
      if (first) return extractChordRoot(first);
    }
    if (hasBaseContent(song)) {
      for (let sIdx = 0; sIdx < song.sections.length; sIdx += 1) {
        const sec = song.sections[sIdx];
        for (let lIdx = 0; lIdx < sec.lines.length; lIdx += 1) {
          const chords = getLegacyChords(song.id, sIdx, lIdx, sec.lines[lIdx].chords || []);
          if (chords.length > 0) {
            const root = extractChordRoot(chords[0].label);
            if (root) return root;
          }
        }
      }
    }
    return null;
  }

  function getTransposeContext(song) {
    const semitones = getTranspose(song.id);
    const baseRoot = detectBaseKey(song);
    const baseIdx = baseRoot !== null ? NOTE_TO_INDEX[baseRoot] : null;
    const targetIdx = baseIdx !== null ? (baseIdx + semitones) % 12 : null;
    const useFlats = targetIdx !== null ? FLAT_KEYS.has(targetIdx) : false;
    const currentKeyLabel =
      targetIdx !== null
        ? (useFlats ? FLAT_SCALE : SHARP_SCALE)[targetIdx]
        : semitones === 0
          ? "0"
          : `+${semitones}`;
    return { semitones, useFlats, currentKeyLabel, hasKey: baseIdx !== null };
  }

  function transposeNote(note, semitones, useFlats) {
    const norm = note.replace("♯", "#").replace("♭", "b");
    const idx = NOTE_TO_INDEX[norm];
    if (idx === undefined) return note;
    const target = (idx + semitones + 120) % 12;
    return (useFlats ? FLAT_SCALE : SHARP_SCALE)[target];
  }

  function transposeChord(chord, semitones, useFlats) {
    if (!semitones) return chord;
    return chord.replace(
      /^([A-G][#b♯♭]?)(.*?)(\/([A-G][#b♯♭]?)(.*))?$/,
      (_, root, qual, slashPart, bass, bassRest) => {
        const newRoot = transposeNote(root, semitones, useFlats);
        if (!slashPart) return `${newRoot}${qual}`;
        const newBass = transposeNote(bass, semitones, useFlats);
        return `${newRoot}${qual}/${newBass}${bassRest || ""}`;
      }
    );
  }

  function transposeChordLine(line, semitones, useFlats) {
    if (!semitones) return line;
    return line.replace(/\S+/g, (tok) =>
      CHORD_TOKEN_RE.test(tok) ? transposeChord(tok, semitones, useFlats) : tok
    );
  }

  function loadZoom() {
    try {
      const val = parseFloat(localStorage.getItem(ZOOM_STORAGE_KEY));
      if (!Number.isNaN(val)) {
        return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.round(val * 10) / 10));
      }
    } catch {
      // Ignore storage errors
    }
    return 1;
  }

  function applyZoom() {
    document.documentElement.style.setProperty("--zoom", String(zoomLevel));
    const outBtn = appEl.querySelector(".zoom-btn.out");
    const inBtn = appEl.querySelector(".zoom-btn.in");
    if (outBtn) outBtn.disabled = zoomLevel <= ZOOM_MIN;
    if (inBtn) inBtn.disabled = zoomLevel >= ZOOM_MAX;
    const editor = appEl.querySelector(".song-editor");
    if (editor) autoResize(editor);
  }

  function changeZoom(delta) {
    const next = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.round((zoomLevel + delta) * 10) / 10));
    if (next === zoomLevel) return;
    zoomLevel = next;
    try {
      localStorage.setItem(ZOOM_STORAGE_KEY, String(zoomLevel));
    } catch {
      // Ignore storage errors
    }
    applyZoom();
  }

  function loadEdits() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function persistEdits() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedEdits));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getSong(id) {
    return window.SONGS.find((s) => s.id === id);
  }

  function measureWidth(text, fontPx, weight = "400") {
    measureCtx.font = `${weight} ${fontPx}px ${FONT_STACK}`;
    return measureCtx.measureText(text).width;
  }

  function hasRawText(song) {
    const entry = song && savedEdits[song.id];
    return Boolean(entry && typeof entry.rawText === "string" && entry.rawText.trim().length > 0);
  }

  function hasBaseContent(song) {
    return Boolean(song && Array.isArray(song.sections) && song.sections.length > 0);
  }

  function hasContent(song) {
    return hasRawText(song) || hasBaseContent(song);
  }

  function getLegacyChords(songId, sectionIdx, lineIdx, fallbackChords) {
    const songEdits = savedEdits[songId];
    const lineKey = `${sectionIdx}:${lineIdx}`;
    if (songEdits && Array.isArray(songEdits[lineKey])) {
      return songEdits[lineKey];
    }
    return fallbackChords.map((c) => ({ label: c.label, x: c.x }));
  }

  function getLegacyIntro(song) {
    const songEdits = savedEdits[song.id];
    if (songEdits && typeof songEdits.intro === "string") {
      return songEdits.intro;
    }
    return (song.intro && song.intro.chords) || "";
  }

  function buildChordLineFromPct(lyric, chords) {
    const lyricPx = measureWidth(lyric, EDITOR_FONT_PX, "400");
    const spacePx = measureWidth(" ", EDITOR_FONT_PX, "400") || 4;
    const sorted = [...chords].sort((a, b) => a.x - b.x);
    let out = "";
    let curPx = 0;

    sorted.forEach((c, idx) => {
      const targetPx = (Math.max(0, c.x) / 100) * lyricPx;
      const needed = Math.round((targetPx - curPx) / spacePx);
      const spaces = idx === 0 ? Math.max(0, needed) : Math.max(1, needed);
      if (spaces > 0) {
        out += " ".repeat(spaces);
      }
      out += c.label;
      curPx = measureWidth(out, EDITOR_FONT_PX, "400");
    });

    return out;
  }

  function songToRawText(song) {
    const entry = savedEdits[song.id];
    if (entry && typeof entry.rawText === "string") {
      return entry.rawText;
    }

    const lines = [];

    if (song.intro) {
      if (song.intro.label) lines.push(song.intro.label);
      const chords = getLegacyIntro(song);
      const note = song.intro.note || "";
      const combo = [chords, note].filter(Boolean).join(" ");
      if (combo) lines.push(combo);
      lines.push("");
    }

    if (hasBaseContent(song)) {
      song.sections.forEach((sec, sIdx) => {
        if (sIdx > 0) lines.push("");
        if (sec.label) lines.push(sec.label);
        sec.lines.forEach((line, lIdx) => {
          const chords = getLegacyChords(song.id, sIdx, lIdx, line.chords || []);
          if (chords.length > 0) {
            lines.push(buildChordLineFromPct(line.lyric, chords));
          }
          lines.push(line.lyric);
        });
      });
    }

    return lines.join("\n");
  }

  function saveRawText(songId, rawText, immediate = false) {
    if (!savedEdits[songId]) savedEdits[songId] = {};
    savedEdits[songId].rawText = rawText;
    savedEdits[songId].updatedAt = Date.now();
    persistEdits();
    scheduleCloudPush(songId, immediate);
  }

  function songEndpoint(songId) {
    return `${DB_URL}/songs_edits/${encodeURIComponent(songId)}.json`;
  }

  function allEditsEndpoint(bustCache = false) {
    const base = `${DB_URL}/songs_edits.json`;
    return bustCache ? `${base}?_=${Date.now()}` : base;
  }

  function scheduleCloudPush(songId, immediate = false) {
    if (!DB_URL) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    const push = () => pushSongToCloud(songId);
    if (immediate) {
      push();
    } else {
      saveTimer = setTimeout(push, 450);
    }
  }

  async function pushSongToCloud(songId) {
    if (!DB_URL) return;
    const entry = savedEdits[songId];
    const hasText = entry && typeof entry.rawText === "string" && entry.rawText.trim().length > 0;
    try {
      if (!hasText) {
        await fetch(songEndpoint(songId), { method: "DELETE" });
      } else {
        await fetch(songEndpoint(songId), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rawText: entry.rawText,
            updatedAt: entry.updatedAt || Date.now()
          })
        });
      }
    } catch {
      // Keeps localStorage copy; retries on next save
    }
  }

  function applyCloudSnapshot(data, fromInitialPull = false) {
    if (data && typeof data === "object") {
      if ("weekly" in data) applyWeeklySnapshot(data.weekly);
      if ("library" in data) applyLibrarySnapshot(data.library);
    }

    const cloudHasData = data && typeof data === "object" && Object.keys(data).length > 0;
    const localHasData = savedEdits && typeof savedEdits === "object" && Object.keys(savedEdits).length > 0;

    if (!cloudHasData && localHasData && !isViewOnly) {
      if (fromInitialPull) {
        // Seed empty cloud database with existing laptop edits instead of wiping them
        Object.keys(savedEdits).forEach((id) => pushSongToCloud(id));
      }
      return;
    }

    const next = {};
    if (cloudHasData) {
      Object.keys(data).forEach((k) => {
        if (k !== "weekly" && k !== "library" && k !== "members") {
          next[k] = data[k];
        }
      });
    }
    const changed = JSON.stringify(next) !== JSON.stringify(savedEdits);
    if (!changed) return;

    savedEdits = next;
    persistEdits();
    if (!isEditing && (activeView === "christmas" || activeView === "song")) {
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
    }
  }

  function applyCloudPatch(path, data) {
    if (path === "/" || !path) {
      applyCloudSnapshot(data);
      return;
    }
    if (path === "/weekly") {
      applyWeeklySnapshot(data);
      return;
    }
    const weeklyMatch = path.match(/^\/weekly\/([^/]+)\/([^/]+)$/);
    if (weeklyMatch) {
      const [, dateKey, songId] = weeklyMatch;
      if (!weeklySongs[dateKey] || typeof weeklySongs[dateKey] !== "object") {
        weeklySongs[dateKey] = {};
      }
      if (data === null) {
        delete weeklySongs[dateKey][songId];
      } else if (typeof data === "object") {
        weeklySongs[dateKey][songId] = data;
      }
      persistWeeklySongs();
      if (activeView === "saturday") {
        if (!refreshWeeklyListInPlace() && !isAddingWeeklySong) {
          const y = window.scrollY;
          render();
          window.scrollTo(0, y);
        }
      } else if (activeView === "wsong" && !isEditing) {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
      return;
    }
    if (path === "/library") {
      applyLibrarySnapshot(data);
      return;
    }
    const libMatch = path.match(/^\/library\/([^/]+)\/([^/]+)$/);
    if (libMatch) {
      const [, category, songId] = libMatch;
      if (!librarySongs[category] || typeof librarySongs[category] !== "object") {
        librarySongs[category] = {};
      }
      if (data === null) {
        delete librarySongs[category][songId];
      } else if (typeof data === "object") {
        librarySongs[category][songId] = data;
      }
      persistLibrarySongs();
      if (activeView === "library" || (activeView === "libsong" && !isEditing)) {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
      return;
    }
    const match = path.match(/^\/(\d+)$/);
    if (match) {
      const id = match[1];
      if (data === null) {
        delete savedEdits[id];
      } else if (typeof data === "object") {
        savedEdits[id] = data;
      }
      persistEdits();
      if (!isEditing) {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
      return;
    }
    const fieldMatch = path.match(/^\/(\d+)\/(\w+)$/);
    if (fieldMatch) {
      const [, id, field] = fieldMatch;
      if (data === null) {
        if (savedEdits[id]) delete savedEdits[id][field];
      } else {
        if (!savedEdits[id]) savedEdits[id] = {};
        savedEdits[id][field] = data;
      }
      persistEdits();
      if (!isEditing) {
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      }
    }
  }

  async function pullFromCloud() {
    if (!DB_URL) return;
    try {
      const res = await fetch(allEditsEndpoint(true), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!isEditing) {
        applyCloudSnapshot(data, true);
      }
    } catch {
      // Offline: keep localStorage cache
    }
  }

  function connectLiveSync() {
    if (!DB_URL || typeof EventSource === "undefined") return;
    if (eventSource) eventSource.close();
    try {
      eventSource = new EventSource(allEditsEndpoint());
      const handle = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload && "path" in payload) {
            applyCloudPatch(payload.path, payload.data);
          }
        } catch {
          // Ignore malformed event
        }
      };
      eventSource.addEventListener("put", handle);
      eventSource.addEventListener("patch", handle);
    } catch {
      // Fallback gracefully to pullFromCloud
    }
  }

  function isPureChordLine(text) {
    const trimmed = text.trim();
    if (!trimmed) return false;
    const tokens = trimmed.split(/\s+/);
    let chordCount = 0;
    for (const tok of tokens) {
      if (CHORD_TOKEN_RE.test(tok)) {
        chordCount += 1;
      } else if (!SEPARATOR_TOKEN_RE.test(tok)) {
        return false;
      }
    }
    return chordCount > 0;
  }

  function splitLeadingChordsAndNote(text) {
    const trimmed = text.trim();
    if (!trimmed) return null;
    const match = trimmed.match(/^((?:[A-G](?:#|b|♯|♭)?(?:maj|min|m|M|sus|dim|aug|add)?[0-9]{0,2}(?:[#b♯♭+\-][0-9]{1,2})?(?:\/[A-G](?:#|b|♯|♭)?m?)?(?:\s+|$))+)(.*)$/);
    if (!match) return null;
    const chordsPart = match[1].trim();
    const notePart = match[2].trim();
    if (!chordsPart || !notePart) return null;
    if (!isPureChordLine(chordsPart)) return null;
    return { chords: chordsPart, note: notePart };
  }

  function isSectionHeader(text) {
    return SECTION_LABEL_RE.test(text.trim());
  }

  function isIntroHeader(text) {
    return /^(intro|outro|interlude|music)\s*:?$/i.test(text.trim());
  }

  function parseChordPositionsFromLine(chordLine, lyricLine) {
    const chords = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(chordLine)) !== null) {
      const prefix = chordLine.slice(0, m.index);
      const px = measureWidth(prefix, EDITOR_FONT_PX, "400");
      const em = Math.round((px / EDITOR_FONT_PX) * 1000) / 1000;
      chords.push({ label: m[0], em });
    }
    return chords;
  }

  function parseSongIdFromHash() {
    const match = window.location.hash.match(/^#song-(\d+)$/);
    if (!match) return null;
    const id = Number(match[1]);
    return getSong(id) ? id : null;
  }

  function stopCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function formatCountdownHtml(now) {
    const year = now.getFullYear();
    const isChristmasToday = now.getMonth() === 11 && now.getDate() === 25;
    if (isChristmasToday) {
      return `<span class="countdown-live">✦ Merry Christmas! ✦</span>`;
    }
    const targetYear =
      now.getMonth() === 11 && now.getDate() > 25 ? year + 1 : year;
    const target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
    const diffMs = Math.max(0, target.getTime() - now.getTime());
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");

    return `
      <span class="countdown-unit"><span class="countdown-val">${days}</span><span class="countdown-lbl">d</span></span>
      <span class="countdown-sep">·</span>
      <span class="countdown-unit"><span class="countdown-val">${pad(hours)}</span><span class="countdown-lbl">h</span></span>
      <span class="countdown-sep">·</span>
      <span class="countdown-unit"><span class="countdown-val">${pad(mins)}</span><span class="countdown-lbl">m</span></span>
      <span class="countdown-sep">·</span>
      <span class="countdown-unit"><span class="countdown-val">${pad(secs)}</span><span class="countdown-lbl">s</span></span>
      <span class="countdown-lbl">to Christmas</span>
    `;
  }

  function sectionKindFromLabel(label) {
    const clean = String(label || "").trim().toLowerCase().replace(/:$/, "");
    if (clean.startsWith("chorus") || clean.startsWith("refrain")) return "kind-chorus";
    if (clean.startsWith("intro")) return "kind-intro";
    if (clean.startsWith("music") || clean.startsWith("interlude") || clean.startsWith("outro")) return "kind-music";
    return "kind-verse";
  }

  function makeSongCard(kindClass) {
    const card = document.createElement("section");
    card.className = kindClass ? `song-card ${kindClass}` : "song-card kind-verse";
    return card;
  }

  function findMonthByNum(monthNum) {
    return NEPALI_SCHEDULE.find((m) => m.monthNum === monthNum) || null;
  }

  function findSaturdayByKey(key) {
    for (const month of NEPALI_SCHEDULE) {
      for (let i = 0; i < month.saturdays.length; i += 1) {
        if (month.saturdays[i].key === key) {
          return { month, sat: month.saturdays[i], weekNum: i + 1 };
        }
      }
    }
    return null;
  }

  function getTodayIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getNextSaturdayKey() {
    const today = getTodayIsoDate();
    for (const month of NEPALI_SCHEDULE) {
      for (const sat of month.saturdays) {
        if (sat.adDate >= today) return sat.key;
      }
    }
    return null;
  }

  function openNavDrawer() {
    if (!currentUser) return;
    let existing = document.getElementById("nav-drawer-overlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "nav-drawer-overlay";
    overlay.className = "nav-drawer-overlay";

    const drawer = document.createElement("aside");
    drawer.className = "nav-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-label", "Navigation menu");

    const u = currentUser || {};
    const initials = String(u.name || "A")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
    const avatarHtml = u.photoURL
      ? `<img class="drawer-avatar-img" src="${escapeHtml(u.photoURL)}" alt="" referrerpolicy="no-referrer" />`
      : `<span>${escapeHtml(initials)}</span>`;

    const navItems = [
      { id: "home", href: "#/", icon: "🏠", label: "Home", sub: "Calendar & Saturdays" },
      { id: "library", href: "#library", icon: "🎵", label: "Song Library", sub: "All songs & chords" },
      { id: "contribute", href: "#contribute", icon: "➕", label: "Contribute", sub: "Add or scan a song" },
      { id: "christmas", href: "#christmas", icon: "🎄", label: "Christmas", sub: "Christmas songbook" },
      { id: "members", href: "#members", icon: "👥", label: "Members", sub: "Choir directory" },
      { id: "profile", href: "#profile", icon: "👤", label: "Profile", sub: u.email || "Your account" },
    ];

    const isItemActive = (id) => {
      if (id === "home") return activeView === "home" || activeView === "month" || activeView === "saturday" || activeView === "wsong";
      if (id === "library") return activeView === "library" || activeView === "libsong";
      if (id === "christmas") return activeView === "christmas" || activeView === "song";
      return activeView === id;
    };

    drawer.innerHTML = `
      <div class="drawer-header">
        <div class="drawer-user">
          <div class="drawer-avatar">${avatarHtml}</div>
          <div class="drawer-user-info">
            <div class="drawer-user-name">${escapeHtml(u.name || "Choir Member")}</div>
            <div class="drawer-user-role">${escapeHtml(u.role || "Anugraha Choir")}</div>
          </div>
        </div>
        <button type="button" class="drawer-close-btn" aria-label="Close menu">×</button>
      </div>
      <nav class="drawer-nav">
        ${navItems
          .map(
            (item) => `
          <a class="drawer-link${isItemActive(item.id) ? " active" : ""}" href="${item.href}">
            <span class="drawer-link-icon" aria-hidden="true">${item.icon}</span>
            <span class="drawer-link-text">
              <span class="drawer-link-label">${item.label}</span>
              <span class="drawer-link-sub">${escapeHtml(item.sub)}</span>
            </span>
          </a>
        `
          )
          .join("")}
      </nav>
    `;

    const closeDrawer = () => {
      overlay.classList.remove("open");
      setTimeout(() => overlay.remove(), 180);
    };

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeDrawer();
    });
    drawer.querySelector(".drawer-close-btn").addEventListener("click", closeDrawer);
    drawer.querySelectorAll(".drawer-link").forEach((a) => {
      a.addEventListener("click", () => {
        closeDrawer();
      });
    });

    const onKey = (e) => {
      if (e.key === "Escape") {
        document.removeEventListener("keydown", onKey);
        closeDrawer();
      }
    };
    document.addEventListener("keydown", onKey);

    overlay.appendChild(drawer);
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("open"));
  }

  function buildHeroBanner(rightHtml) {
    const hero = document.createElement("section");
    hero.className = "hero-card";
    const menuBtnHtml = currentUser
      ? `<button type="button" class="hero-menu-btn" aria-label="Open navigation menu" title="Menu">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
             <line x1="3" y1="6" x2="21" y2="6"/>
             <line x1="3" y1="12" x2="21" y2="12"/>
             <line x1="3" y1="18" x2="21" y2="18"/>
           </svg>
         </button>`
      : "";
    hero.innerHTML = `
      <div class="hero-stars" aria-hidden="true">
        <span class="hero-star" style="top:18%;left:8%;"></span>
        <span class="hero-star sm" style="top:72%;left:15%;"></span>
        <span class="hero-star sm" style="top:22%;left:44%;"></span>
        <span class="hero-star" style="top:76%;left:54%;"></span>
        <span class="hero-star sm" style="top:18%;left:78%;"></span>
        <span class="hero-star" style="top:68%;left:93%;"></span>
      </div>
      <div class="hero-left-group">
        ${menuBtnHtml}
        <div class="hero-brand">
          <div class="hero-emblem" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M32 6L35.4 15.6L45 19L35.4 22.4L32 32L28.6 22.4L19 19L28.6 15.6L32 6Z" fill="#F8D477"/>
              <path d="M26 48.5V31.5L46 27V44.5" stroke="#FFF4D8" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M26 36.5L46 32" stroke="#FFF4D8" stroke-width="3.6" stroke-linecap="round"/>
              <ellipse cx="21.5" cy="49" rx="5.5" ry="4.4" transform="rotate(-18 21.5 49)" fill="#FFF4D8"/>
              <ellipse cx="41.5" cy="45" rx="5.5" ry="4.4" transform="rotate(-18 41.5 45)" fill="#FFF4D8"/>
            </svg>
          </div>
          <div class="hero-brand-text">
            <h1 class="hero-title">Anugraha</h1>
            <p class="hero-subtitle">Choir</p>
          </div>
        </div>
      </div>
      <div class="hero-right">${rightHtml}</div>
    `;
    const menuBtn = hero.querySelector(".hero-menu-btn");
    if (menuBtn) {
      menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openNavDrawer();
      });
    }
    const brand = hero.querySelector(".hero-brand");
    if (brand) {
      brand.style.cursor = "pointer";
      brand.setAttribute("role", "button");
      brand.setAttribute("tabindex", "0");
      brand.setAttribute("aria-label", "Go to Home");
      const goHome = () => {
        if (!currentUser) return;
        activeView = "home";
        activeMonthNum = null;
        if (window.location.hash) {
          window.location.hash = "";
        } else {
          render();
        }
      };
      brand.addEventListener("click", goHome);
      brand.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goHome();
        }
      });
    }
    return hero;
  }

  function renderHome() {
    stopCountdown();
    document.title = "Anugraha Choir — Home";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner("");
    appEl.appendChild(hero);

    const swiperWrap = document.createElement("section");
    swiperWrap.className = "month-swiper-wrap";

    const navRow = document.createElement("div");
    navRow.className = "month-swiper-nav";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "swiper-arrow";
    prevBtn.setAttribute("aria-label", "Previous month");
    prevBtn.textContent = "‹";

    const yearLabel = document.createElement("span");
    yearLabel.className = "home-kicker";
    yearLabel.textContent = "2083 BS · Swipe Month";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "swiper-arrow";
    nextBtn.setAttribute("aria-label", "Next month");
    nextBtn.textContent = "›";

    navRow.appendChild(prevBtn);
    navRow.appendChild(yearLabel);
    navRow.appendChild(nextBtn);
    swiperWrap.appendChild(navRow);

    const track = document.createElement("div");
    track.className = "month-swiper-track";

    NEPALI_SCHEDULE.forEach((month) => {
      const slide = document.createElement("div");
      slide.className = "month-slide";

      const card = document.createElement("a");
      card.href = `#month-${month.monthNum}`;
      card.className = "month-slide-card";
      card.innerHTML = `
        <span class="month-slide-ne">${month.nameNe}</span>
        <span class="month-slide-en">${month.nameEn}</span>
        <span class="month-slide-hint">Tap to view Saturdays ›</span>
      `;

      slide.appendChild(card);
      track.appendChild(slide);
    });

    swiperWrap.appendChild(track);

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "month-swiper-dots";
    const dots = NEPALI_SCHEDULE.map((month, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = idx === homeMonthIndex ? "swiper-dot active" : "swiper-dot";
      dot.setAttribute("aria-label", month.nameEn);
      dot.addEventListener("click", () => scrollToMonth(idx));
      dotsWrap.appendChild(dot);
      return dot;
    });
    swiperWrap.appendChild(dotsWrap);

    appEl.appendChild(swiperWrap);

    // Special Events section below the month swiper
    const SPECIAL_EVENTS = [
      {
        title: "New Year 2027",
        bsLabel: "Push 17 · १७",
        adLabel: "Jan 1, 2027",
        dateKey: "2083-09-17",
        targetIso: "2027-01-01T00:00:00+05:45",
      },
    ];

    const eventsWrap = document.createElement("section");
    eventsWrap.className = "home-events-wrap";

    const eventsHead = document.createElement("div");
    eventsHead.className = "home-events-head";
    eventsHead.innerHTML = `<span class="home-kicker">Special Events · ${SPECIAL_EVENTS.length}</span>`;
    eventsWrap.appendChild(eventsHead);

    const timerNodes = [];

    SPECIAL_EVENTS.forEach((ev) => {
      const songCount = getWeeklySongsForDate(ev.dateKey).length;
      const card = document.createElement("a");
      card.href = `#saturday-${ev.dateKey}`;
      card.className = "event-card";

      const top = document.createElement("div");
      top.className = "event-card-top";
      top.innerHTML = `
        <div>
          <div class="event-card-title">${escapeHtml(ev.title)}</div>
          <div class="event-card-date">${escapeHtml(ev.bsLabel)} · ${escapeHtml(ev.adLabel)}</div>
        </div>
        <span class="event-card-badge">${songCount} ${songCount === 1 ? "song" : "songs"} ›</span>
      `;

      const timerEl = document.createElement("div");
      timerEl.className = "event-timer";
      timerEl.innerHTML = `
        <div class="event-timer-unit"><span class="et-val" data-k="d">--</span><span class="et-lbl">Days</span></div>
        <div class="event-timer-unit"><span class="et-val" data-k="h">--</span><span class="et-lbl">Hrs</span></div>
        <div class="event-timer-unit"><span class="et-val" data-k="m">--</span><span class="et-lbl">Min</span></div>
        <div class="event-timer-unit"><span class="et-val" data-k="s">--</span><span class="et-lbl">Sec</span></div>
      `;

      card.appendChild(top);
      card.appendChild(timerEl);
      eventsWrap.appendChild(card);

      timerNodes.push({
        targetMs: new Date(ev.targetIso).getTime(),
        el: timerEl,
      });
    });

    appEl.appendChild(eventsWrap);

    const tickEventTimers = () => {
      const now = Date.now();
      timerNodes.forEach(({ targetMs, el }) => {
        const diff = targetMs - now;
        if (diff <= 0) {
          el.innerHTML = `<span class="event-timer-live">Happening Today!</span>`;
          return;
        }
        const totalSec = Math.floor(diff / 1000);
        const d = Math.floor(totalSec / 86400);
        const h = Math.floor((totalSec % 86400) / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        const setVal = (k, v) => {
          const n = el.querySelector(`[data-k="${k}"]`);
          if (n) n.textContent = String(v).padStart(2, "0");
        };
        setVal("d", d);
        setVal("h", h);
        setVal("m", m);
        setVal("s", s);
      });
    };
    tickEventTimers();
    countdownTimer = setInterval(tickEventTimers, 1000);

    const updateNav = () => {
      prevBtn.disabled = homeMonthIndex <= 0;
      nextBtn.disabled = homeMonthIndex >= NEPALI_SCHEDULE.length - 1;
      dots.forEach((d, i) => d.classList.toggle("active", i === homeMonthIndex));
    };

    const scrollToMonth = (idx) => {
      const clamped = Math.max(0, Math.min(NEPALI_SCHEDULE.length - 1, idx));
      homeMonthIndex = clamped;
      track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
      updateNav();
    };

    prevBtn.addEventListener("click", () => scrollToMonth(homeMonthIndex - 1));
    nextBtn.addEventListener("click", () => scrollToMonth(homeMonthIndex + 1));

    let scrollTimer = null;
    track.addEventListener("scroll", () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (!track.clientWidth) return;
        const idx = Math.round(track.scrollLeft / track.clientWidth);
        if (idx !== homeMonthIndex && idx >= 0 && idx < NEPALI_SCHEDULE.length) {
          homeMonthIndex = idx;
          updateNav();
        }
      }, 60);
    }, { passive: true });

    requestAnimationFrame(() => {
      if (homeMonthIndex > 0 && track.clientWidth) {
        track.scrollLeft = homeMonthIndex * track.clientWidth;
      }
      updateNav();
    });
  }

  function renderMonth(month) {
    stopCountdown();
    document.title = `${month.nameEn} 2083 — Anugraha Choir`;
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner(`
      <a class="hero-nav-pill" href="#/">← Home</a>
    `);
    appEl.appendChild(hero);

    const header = document.createElement("header");
    header.className = "month-card-header";
    header.innerHTML = `
      <h2 class="month-card-title"><span class="month-card-ne">${month.nameNe}</span> <span class="month-card-en">${month.nameEn} 2083 BS</span></h2>
    `;
    appEl.appendChild(header);

    const todayIso = getTodayIsoDate();
    const nextSatKey = getNextSaturdayKey();
    const WEEKDAY_NE = ["आइत", "सोम", "मंगल", "बुध", "बिहि", "शुक्र", "शनि"];
    const WEEKDAY_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    const satList = document.createElement("ul");
    satList.className = "saturday-list sat-cards-list";

    month.saturdays.forEach((sat) => {
      const isPast = sat.adDate < todayIso;
      const isNext = sat.key === nextSatKey;
      const dayIdx = new Date(`${sat.adDate}T00:00:00`).getDay();
      const wdNe = WEEKDAY_NE[dayIdx] || "शनि";
      const wdEn = WEEKDAY_EN[dayIdx] || "Saturday";

      const li = document.createElement("li");
      li.className = "saturday-item sat-card-item";

      const link = document.createElement("a");
      link.href = `#saturday-${sat.key}`;
      link.className = `sat-day-card${isNext ? " is-next" : ""}${isPast ? " is-past" : ""}`;

      const shortAd = sat.adLabel.replace(/,\s*\d{4}$/, "");
      const primaryTitle = sat.special || wdEn;
      const subDate = sat.special || isNext ? `${wdEn}, ${sat.adLabel}` : shortAd;
      const nextPill = isNext ? `<span class="sat-next-pill">Next</span>` : "";
      const timerTag = !isPast ? `<span class="sat-timer${isNext ? " is-next" : ""}" data-ad-date="${sat.adDate}"></span>` : "";

      link.innerHTML = `
        <div class="sat-date-box">
          <span class="sat-date-num">${sat.bsDayNe}</span>
          <span class="sat-date-wd">${wdNe}</span>
        </div>
        <div class="sat-card-body">
          <div class="sat-card-title">${escapeHtml(primaryTitle)}</div>
          <div class="sat-card-sub">${escapeHtml(subDate)}</div>
        </div>
        <div class="sat-card-right">
          ${timerTag}
          ${nextPill}
        </div>
      `;

      li.appendChild(link);
      satList.appendChild(li);
    });

    appEl.appendChild(satList);

    const timerEls = Array.from(satList.querySelectorAll(".sat-timer"));
    if (timerEls.length) {
      const tickMonthTimers = () => {
        const now = Date.now();
        const curIso = getTodayIsoDate();
        timerEls.forEach((el) => {
          const adDate = el.getAttribute("data-ad-date");
          if (!adDate) return;
          if (adDate === curIso) {
            el.textContent = "Today";
            return;
          }
          const target = new Date(`${adDate}T00:00:00`).getTime();
          const diff = Math.max(0, target - now);
          const totalSec = Math.floor(diff / 1000);
          const days = Math.floor(totalSec / 86400);
          const hrs = Math.floor((totalSec % 86400) / 3600);
          const mins = Math.floor((totalSec % 3600) / 60);
          const secs = totalSec % 60;
          const pad = (n) => String(n).padStart(2, "0");
          el.textContent = days > 0
            ? `${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`
            : `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
        });
      };
      tickMonthTimers();
      countdownTimer = setInterval(tickMonthTimers, 1000);
    }
  }

  function getCategoryFieldLabels(catId) {
    if (catId === "chorus") {
      return { isArtist: false, leftLabel: "Chorus Number", leftPh: "e.g. 79", rightLabel: "Chorus Title", rightPh: "Chorus title (English or नेपाली)" };
    }
    if (catId === "bhajan") {
      return { isArtist: false, leftLabel: "Bhajan Number", leftPh: "e.g. 40", rightLabel: "Bhajan Title", rightPh: "Bhajan title (English or नेपाली)" };
    }
    if (catId === "baal_chorus") {
      return { isArtist: false, leftLabel: "Baal Chorus No.", leftPh: "e.g. 12", rightLabel: "Baal Chorus Title", rightPh: "Baal Chorus title (English or नेपाली)" };
    }
    return { isArtist: true, leftLabel: "Artist Name", leftPh: "Artist / Singer name", rightLabel: "Song Name", rightPh: "Song name (English or नेपाली)" };
  }

  function getCategoryMeta(catId) {
    return SONG_CATEGORIES.find((c) => c.id === catId) || SONG_CATEGORIES[0];
  }

  function renderSaturday(info) {
    stopCountdown();
    const { month, sat, weekNum } = info;
    document.title = `${month.nameEn} ${sat.bsDay} — Anugraha Choir`;
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner(`
      <a class="hero-nav-pill" href="#month-${month.monthNum}">← ${month.nameEn}</a>
    `);
    appEl.appendChild(hero);

    const dayLabel = sat.special
      ? `${sat.dayName || "Special"} · ${sat.special} · ${sat.adLabel}`
      : `Saturday · Week ${weekNum} · ${sat.adLabel}`;

    const header = document.createElement("header");
    header.className = "home-header sat-header-row";
    header.innerHTML = `
      <div>
        <h2 class="month-page-title">${month.nameEn} ${sat.bsDay} <span class="month-heading-ne">${sat.bsDayNe}</span></h2>
        <span class="home-kicker">${dayLabel}</span>
      </div>
    `;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = isAddingWeeklySong ? "add-song-btn active" : "add-song-btn";
    addBtn.textContent = isAddingWeeklySong ? "Close" : "+ Add Song";
    addBtn.addEventListener("click", () => {
      isAddingWeeklySong = !isAddingWeeklySong;
      render();
    });
    header.appendChild(addBtn);
    appEl.appendChild(header);

    if (isAddingWeeklySong) {
      const panelWrap = document.createElement("div");
      panelWrap.className = "add-song-panel";

      const modeTabs = document.createElement("div");
      modeTabs.className = "add-mode-tabs";

      const pickTabBtn = document.createElement("button");
      pickTabBtn.type = "button";
      pickTabBtn.className = "add-mode-tab active";
      pickTabBtn.textContent = "Pick from Library";

      const newTabBtn = document.createElement("button");
      newTabBtn.type = "button";
      newTabBtn.className = "add-mode-tab";
      newTabBtn.textContent = "+ Write / Scan New";

      modeTabs.appendChild(pickTabBtn);
      modeTabs.appendChild(newTabBtn);
      panelWrap.appendChild(modeTabs);

      // --- Tab 1: Pick from Library ---
      const pickerBox = document.createElement("div");
      pickerBox.className = "add-song-form lib-picker-box";

      let pickerCat = "all";
      let pickerQuery = "";

      const pickerSearch = document.createElement("input");
      pickerSearch.type = "search";
      pickerSearch.className = "add-song-input";
      pickerSearch.placeholder = "Search number or title (e.g. 35, भजन, हल्लेलूयाह)...";
      pickerSearch.autocomplete = "off";
      pickerBox.appendChild(pickerSearch);

      const pickerCatRow = document.createElement("div");
      pickerCatRow.className = "cat-picker";

      const pickerCats = [{ id: "all", label: "All" }, ...SONG_CATEGORIES];
      const pickerCatBtns = pickerCats.map((cat) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `cat-pill${cat.id === "all" ? "" : ` cat-${cat.id}`}${cat.id === pickerCat ? " selected" : ""}`;
        b.textContent = cat.label;
        b.addEventListener("click", () => {
          pickerCat = cat.id;
          pickerCatBtns.forEach((btn, i) => btn.classList.toggle("selected", pickerCats[i].id === pickerCat));
          renderPickerResults();
        });
        pickerCatRow.appendChild(b);
        return b;
      });
      pickerBox.appendChild(pickerCatRow);

      const pickerResults = document.createElement("div");
      pickerResults.className = "lib-picker-results";
      pickerBox.appendChild(pickerResults);

      const renderPickerResults = () => {
        pickerResults.innerHTML = "";
        const base = pickerCat === "all" ? getAllLibrarySongs() : getLibrarySongsForCategory(pickerCat);
        const q = pickerQuery.trim().toLowerCase();
        const qNum = parseSongNumber(q);
        const matches = q
          ? base.filter((s) => {
              const tMatch = String(s.title || "").toLowerCase().includes(q);
              const aMatch = String(s.artist || "").toLowerCase().includes(q);
              const nMatch = qNum !== null && s.songNumber !== null && s.songNumber !== undefined && String(s.songNumber).includes(String(qNum));
              return tMatch || aMatch || nMatch;
            })
          : base;

        if (matches.length === 0) {
          const empty = document.createElement("div");
          empty.className = "lib-picker-empty";
          empty.textContent = q ? `No songs matching "${pickerQuery.trim()}".` : "No songs in library yet.";
          pickerResults.appendChild(empty);
          return;
        }

        const existingMap = weeklySongs[sat.key] || {};
        const LIMIT = 30;
        const slice = matches.slice(0, LIMIT);
        const frag = document.createDocumentFragment();

        slice.forEach((s) => {
          const cat = getCategoryMeta(s.category);
          const isAdded = Boolean(existingMap[s.id]);
          const row = document.createElement("button");
          row.type = "button";
          row.className = `lib-picker-row cat-${cat.id}${isAdded ? " added" : ""}`;
          const numTxt = s.songNumber !== null && s.songNumber !== undefined ? `#${s.songNumber}` : "•";
          row.innerHTML = `
            <span class="lib-picker-title"><span class="wsong-num">${escapeHtml(numTxt)}</span> ${escapeHtml(s.title)}</span>
            <span class="lib-picker-action">${isAdded ? "✓ Added" : "+ Add"}</span>
          `;
          row.addEventListener("click", async () => {
            const currentlyAdded = Boolean((weeklySongs[sat.key] || {})[s.id]);
            if (currentlyAdded) {
              await deleteWeeklySongFromCloud(sat.key, s.id);
            } else {
              await saveWeeklySongToCloud(sat.key, {
                ...s,
                updatedAt: Date.now()
              });
            }
            refreshWeeklyListInPlace();
            renderPickerResults();
          });
          frag.appendChild(row);
        });

        pickerResults.appendChild(frag);
        if (matches.length > LIMIT) {
          const hint = document.createElement("div");
          hint.className = "lib-picker-more";
          hint.textContent = `Showing first ${LIMIT} of ${matches.length} — type a number or title to narrow down`;
          pickerResults.appendChild(hint);
        }
      };

      pickerSearch.addEventListener("input", () => {
        pickerQuery = pickerSearch.value;
        renderPickerResults();
      });

      renderPickerResults();
      panelWrap.appendChild(pickerBox);

      // --- Tab 2: Write / Scan New ---
      const form = document.createElement("form");
      form.className = "add-song-form";
      form.style.display = "none";

      pickTabBtn.addEventListener("click", () => {
        pickTabBtn.classList.add("active");
        newTabBtn.classList.remove("active");
        pickerBox.style.display = "";
        form.style.display = "none";
        pickerSearch.focus();
      });
      newTabBtn.addEventListener("click", () => {
        newTabBtn.classList.add("active");
        pickTabBtn.classList.remove("active");
        pickerBox.style.display = "none";
        form.style.display = "";
        titleInput.focus();
      });

      let selectedCategory = SONG_CATEGORIES[0].id;
      const catRow = document.createElement("div");
      catRow.className = "cat-picker";
      catRow.setAttribute("role", "radiogroup");
      catRow.setAttribute("aria-label", "Song category");

      const catBtns = SONG_CATEGORIES.map((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cat-pill cat-${cat.id}${cat.id === selectedCategory ? " selected" : ""}`;
        btn.textContent = cat.label;
        btn.setAttribute("aria-pressed", String(cat.id === selectedCategory));
        btn.addEventListener("click", () => {
          selectedCategory = cat.id;
          catBtns.forEach((b, i) => {
            const active = SONG_CATEGORIES[i].id === selectedCategory;
            b.classList.toggle("selected", active);
            b.setAttribute("aria-pressed", String(active));
          });
          if (typeof syncAddLabels === "function") syncAddLabels(cat.id);
        });
        catRow.appendChild(btn);
        return btn;
      });

      const metaRow = document.createElement("div");
      metaRow.className = "add-song-meta-row";

      const leftGroup = document.createElement("label");
      leftGroup.className = "field-group field-left";
      const leftLabelEl = document.createElement("span");
      leftLabelEl.className = "field-label";
      const numInput = document.createElement("input");
      numInput.type = "text";
      numInput.className = "add-song-input";
      numInput.autocomplete = "off";
    attachArtistSuggestions(numInput);
      leftGroup.appendChild(leftLabelEl);
      leftGroup.appendChild(numInput);

      const rightGroup = document.createElement("label");
      rightGroup.className = "field-group field-right";
      const rightLabelEl = document.createElement("span");
      rightLabelEl.className = "field-label";
      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.className = "add-song-input";
      titleInput.required = true;
      titleInput.autocomplete = "off";
      rightGroup.appendChild(rightLabelEl);
      rightGroup.appendChild(titleInput);

      metaRow.appendChild(leftGroup);
      metaRow.appendChild(rightGroup);

      const syncAddLabels = (catId) => {
        const cfg = getCategoryFieldLabels(catId);
        leftLabelEl.textContent = cfg.leftLabel;
        numInput.placeholder = cfg.leftPh;
        numInput.inputMode = cfg.isArtist ? "text" : "numeric";
        leftGroup.classList.toggle("is-artist", cfg.isArtist);
        rightLabelEl.textContent = cfg.rightLabel;
        titleInput.placeholder = cfg.rightPh;
      };
      syncAddLabels(selectedCategory);

      const lyricsInput = document.createElement("textarea");
      lyricsInput.className = "add-song-textarea";
      lyricsInput.placeholder = "Write lyrics & chords in English or नेपाली...\n\nChorus\nG          D\nType lyrics here...";
      lyricsInput.rows = 8;
      lyricsInput.required = true;
    lyricsInput.spellcheck = false;
    lyricsInput.setAttribute("autocomplete", "off");
    lyricsInput.setAttribute("autocorrect", "off");
    lyricsInput.setAttribute("autocapitalize", "off");
    lyricsInput.setAttribute("data-gramm", "false");
    lyricsInput.setAttribute("data-gramm_editor", "false");
    lyricsInput.setAttribute("data-enable-grammarly", "false");
    lyricsInput.setAttribute("data-lt-active", "false");
    lyricsInput.wrap = "off";
    enableTabIndent(lyricsInput);

      const actionsRow = document.createElement("div");
      actionsRow.className = "add-song-actions";

      const statusMsg = document.createElement("span");
      statusMsg.className = "add-song-status";

      const saveBtn = document.createElement("button");
      saveBtn.type = "submit";
      saveBtn.className = "add-song-submit";
      saveBtn.textContent = "Save Song";

      actionsRow.appendChild(statusMsg);
      actionsRow.appendChild(saveBtn);

      const scanRow = document.createElement("div");
      scanRow.className = "scan-row";

      const scanInput = document.createElement("input");
      scanInput.type = "file";
      scanInput.accept = "image/*";
      scanInput.className = "scan-file-input";

      const scanBtn = document.createElement("button");
      scanBtn.type = "button";
      scanBtn.className = "scan-photo-btn";
      scanBtn.textContent = "📷 Scan Lyrics & Chords from Photo";

      const scanStatus = document.createElement("span");
      scanStatus.className = "scan-status";

      scanBtn.addEventListener("click", () => scanInput.click());

      const selectCategory = (catId) => {
        selectedCategory = catId;
        catBtns.forEach((b, i) => {
          const active = SONG_CATEGORIES[i].id === selectedCategory;
          b.classList.toggle("selected", active);
          b.setAttribute("aria-pressed", String(active));
        });
        syncAddLabels(catId);
      };

      scanInput.addEventListener("change", async () => {
        const file = scanInput.files && scanInput.files[0];
        if (!file) return;
        scanBtn.disabled = true;
        scanBtn.textContent = "Scanning...";
        scanStatus.textContent = "Loading Nepali + English scanner...";

        try {
          const Tesseract = await loadTesseract();
          const result = await Tesseract.recognize(file, "eng+nep", {
            logger: (m) => {
              if (m.status === "recognizing text" && typeof m.progress === "number") {
                scanStatus.textContent = `Reading photo... ${Math.round(m.progress * 100)}%`;
              } else if (m.status) {
                scanStatus.textContent = "Preparing scanner...";
              }
            }
          });
          const raw = String((result && result.data && result.data.text) || "")
            .replace(/\r\n/g, "\n")
            .trim();

          if (!raw) {
            scanStatus.textContent = "No text detected. Try a clearer photo.";
          } else {
            const lines = raw.split("\n").map((l) => l.trimEnd());
            const firstNonEmpty = lines.find((l) => l.trim().length > 0) || "";

            const detectedCat = detectCategoryFromText(firstNonEmpty);
            if (detectedCat) selectCategory(detectedCat);

            if (!numInput.value.trim()) {
              const foundNum = parseSongNumber(firstNonEmpty);
              if (foundNum !== null) numInput.value = String(foundNum);
            }
            if (!titleInput.value.trim() && firstNonEmpty) {
              titleInput.value = firstNonEmpty.slice(0, 80);
            }
            lyricsInput.value = lyricsInput.value.trim()
              ? `${lyricsInput.value.trim()}\n\n${raw}`
              : raw;
            scanStatus.textContent = "Scanned! Review & tap Save Song.";
          }
        } catch (err) {
          scanStatus.textContent = (err && err.message) || "Scan failed. Please try again.";
        } finally {
          scanBtn.disabled = false;
          scanBtn.textContent = "📷 Scan Lyrics & Chords from Photo";
          scanInput.value = "";
        }
      });

      titleInput.addEventListener("input", () => {
        const detected = detectCategoryFromText(titleInput.value);
        if (detected) selectCategory(detected);
      });

      scanRow.appendChild(scanInput);
      scanRow.appendChild(scanBtn);
      scanRow.appendChild(scanStatus);

      form.appendChild(catRow);
      form.appendChild(scanRow);
      form.appendChild(metaRow);
      form.appendChild(lyricsInput);
      form.appendChild(actionsRow);

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = titleInput.value.trim();
        const rawText = lyricsInput.value.replace(/\r\n/g, "\n").trim();
        const isArtistMode = selectedCategory === "special";
        const parsedNum = isArtistMode ? null : parseSongNumber(numInput.value);
        const artistName = isArtistMode ? numInput.value.trim() : "";
        if (!title || !rawText) return;

        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
        statusMsg.textContent = "";

        const now = Date.now();
        const song = {
          id: `w_${now}_${Math.random().toString(36).slice(2, 6)}`,
          title,
          category: selectedCategory,
          songNumber: parsedNum,
          artist: artistName || null,
          rawText,
          createdAt: now,
          updatedAt: now
        };

        const [okWeekly] = await Promise.all([
          saveWeeklySongToCloud(sat.key, song),
          saveLibrarySongToCloud(selectedCategory, song)
        ]);
        if (!okWeekly && DB_URL) {
          statusMsg.textContent = "Saved locally (offline — will sync when online)";
        }
        isAddingWeeklySong = false;
        render();
      });

      panelWrap.appendChild(form);
      appEl.appendChild(panelWrap);
      pickerSearch.focus();
    }

    const listWrap = document.createElement("div");
    listWrap.id = "weekly-song-list";
    appEl.appendChild(listWrap);
    renderWeeklySongListInto(listWrap, sat);
  }

  function renderWeeklySongListInto(container, sat) {
    container.innerHTML = "";
    const songs = getWeeklySongsForDate(sat.key);

    if (songs.length === 0) {
      if (!isAddingWeeklySong) {
        const empty = document.createElement("div");
        empty.className = "empty-song";
        empty.textContent = sat.special
          ? `No songs uploaded for ${sat.special} yet.`
          : "No songs uploaded for this Saturday yet.";
        container.appendChild(empty);
      }
      return;
    }

    const stripCategoryPrefix = (title) => {
      return String(title || "")
        .replace(/^(?:भजन|कोरस|बाल\s*कोरस|bhajan|chorus|baal\s*chorus)\s*[#०-९\d]*\s*[·:.\-–—]?\s*/i, "")
        .trim() || String(title || "");
    };

    SONG_CATEGORIES.forEach((cat) => {
      const groupSongs = songs
        .filter((s) => getCategoryMeta(s.category).id === cat.id)
        .sort((a, b) => {
          const an = a.songNumber !== null && a.songNumber !== undefined ? Number(a.songNumber) : Infinity;
          const bn = b.songNumber !== null && b.songNumber !== undefined ? Number(b.songNumber) : Infinity;
          if (an !== bn) return an - bn;
          return String(a.title || "").localeCompare(String(b.title || ""));
        });

      if (groupSongs.length === 0) return;

      const section = document.createElement("section");
      section.className = "cat-group-section";

      const heading = document.createElement("div");
      heading.className = `cat-group-heading cat-${cat.id}`;
      heading.innerHTML = `
        <span class="cat-dot" aria-hidden="true"></span>
        <span class="cat-group-name">${escapeHtml(cat.label)}</span>
        <span class="cat-group-count">${groupSongs.length}</span>
      `;
      section.appendChild(heading);

      const ul = document.createElement("ul");
      ul.className = "cat-group-card";

      groupSongs.forEach((song, idx) => {
        const numLabel = song.songNumber !== null && song.songNumber !== undefined
          ? String(song.songNumber)
          : String(idx + 1);
        const cleanTitle = stripCategoryPrefix(song.title);
        const artistSub = song.artist
          ? `<span class="wsong-artist">${escapeHtml(song.artist)}</span>`
          : "";
        const li = document.createElement("li");
        li.className = "cat-group-item";

        const link = document.createElement("a");
        link.href = `#wsong-${sat.key}/${song.id}`;
        link.className = `cat-group-link cat-${cat.id}`;
        link.innerHTML = `
          <span class="cat-num-pill cat-${cat.id}">${escapeHtml(numLabel)}</span>
          <span class="cat-song-title">${escapeHtml(cleanTitle)}${artistSub}</span>
          <span class="month-row-chevron" aria-hidden="true">›</span>
        `;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "wsong-remove-pill";
        removeBtn.textContent = "Remove";
        removeBtn.setAttribute("aria-label", `Remove ${cleanTitle}`);
        removeBtn.addEventListener("click", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          removeBtn.disabled = true;
          removeBtn.textContent = "Removing...";
          await deleteWeeklySongFromCloud(sat.key, song.id);
          refreshWeeklyListInPlace();
        });

        let holdTimer = null;
        let didLongPress = false;

        const clearHold = () => {
          if (holdTimer) {
            clearTimeout(holdTimer);
            holdTimer = null;
          }
        };

        const startHold = () => {
          didLongPress = false;
          clearHold();
          holdTimer = setTimeout(() => {
            didLongPress = true;
            container.querySelectorAll(".cat-group-item.show-remove").forEach((el) => {
              if (el !== li) el.classList.remove("show-remove");
            });
            li.classList.add("show-remove");
            if (navigator.vibrate) {
              try { navigator.vibrate(25); } catch {}
            }
          }, 500);
        };

        link.addEventListener("pointerdown", (e) => {
          if (e.button && e.button !== 0) return;
          startHold();
        });
        link.addEventListener("pointerup", clearHold);
        link.addEventListener("pointerleave", clearHold);
        link.addEventListener("pointercancel", clearHold);
        link.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          didLongPress = true;
          container.querySelectorAll(".cat-group-item.show-remove").forEach((el) => {
            if (el !== li) el.classList.remove("show-remove");
          });
          li.classList.add("show-remove");
        });
        link.addEventListener("click", (e) => {
          if (didLongPress || li.classList.contains("show-remove")) {
            e.preventDefault();
            if (!didLongPress) li.classList.remove("show-remove");
            didLongPress = false;
          }
        });

        li.appendChild(link);
        li.appendChild(removeBtn);
        ul.appendChild(li);
      });

      section.appendChild(ul);
      container.appendChild(section);
    });
  }

  function renderLibrary() {
    stopCountdown();
    document.title = "Song Library — Anugraha Choir";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner(`
      <a class="hero-nav-pill" href="#/">← Home</a>
    `);
    appEl.appendChild(hero);

    const header = document.createElement("header");
    header.className = "home-header";
    header.innerHTML = `
      <h2 class="month-page-title">Song Library</h2>
      <span class="home-kicker">Sorted by Number · Permanent Database</span>
    `;
    appEl.appendChild(header);

    const allCount = getAllLibrarySongs().length;
    const statsBar = document.createElement("div");
    statsBar.className = "library-stats-bar";

    const addStatCard = (label, count, catId) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lib-stat-card${catId ? ` cat-${catId}` : " cat-all"}${activeLibraryCategory === (catId || "all") ? " active" : ""}`;
      btn.innerHTML = `
        <span class="lib-stat-num">${count}</span>
        <span class="lib-stat-label">${escapeHtml(label)}</span>
      `;
      btn.addEventListener("click", () => {
        activeLibraryCategory = catId || "all";
        renderLibrary();
      });
      statsBar.appendChild(btn);
    };

    addStatCard("Total", allCount, "all");
    SONG_CATEGORIES.forEach((cat) => {
      addStatCard(cat.label, getLibrarySongsForCategory(cat.id).length, cat.id);
    });
    appEl.appendChild(statsBar);

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "add-song-input library-search";
    searchInput.placeholder = "Search by number or title (English or नेपाली)...";
    searchInput.value = librarySearchQuery;
    searchInput.addEventListener("input", () => {
      librarySearchQuery = searchInput.value;
      renderLibraryList();
    });
    appEl.appendChild(searchInput);

    const tabs = document.createElement("div");
    tabs.className = "cat-picker library-tabs";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `cat-pill cat-all${activeLibraryCategory === "all" ? " selected" : ""}`;
    allBtn.textContent = `All (${allCount})`;
    allBtn.addEventListener("click", () => {
      activeLibraryCategory = "all";
      renderLibrary();
    });
    tabs.appendChild(allBtn);

    SONG_CATEGORIES.forEach((cat) => {
      const count = getLibrarySongsForCategory(cat.id).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-pill cat-${cat.id}${cat.id === activeLibraryCategory ? " selected" : ""}`;
      btn.textContent = count > 0 ? `${cat.label} (${count})` : cat.label;
      btn.addEventListener("click", () => {
        activeLibraryCategory = cat.id;
        renderLibrary();
      });
      tabs.appendChild(btn);
    });
    appEl.appendChild(tabs);

    const listContainer = document.createElement("div");
    listContainer.className = "library-list-wrap";
    appEl.appendChild(listContainer);

    function renderLibraryList() {
      listContainer.innerHTML = "";
      const baseSongs =
        activeLibraryCategory === "all"
          ? getAllLibrarySongs()
          : getLibrarySongsForCategory(activeLibraryCategory);

      const q = librarySearchQuery.trim().toLowerCase();
      const qNum = parseSongNumber(q);
      const songs = q
        ? baseSongs.filter((s) => {
            const titleMatch = String(s.title || "").toLowerCase().includes(q);
            const artistMatch = String(s.artist || "").toLowerCase().includes(q);
            const numMatch =
              qNum !== null &&
              s.songNumber !== null &&
              s.songNumber !== undefined &&
              String(s.songNumber).includes(String(qNum));
            return titleMatch || artistMatch || numMatch;
          })
        : baseSongs;

      if (songs.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-song";
        if (q) {
          empty.textContent = `No songs matching "${librarySearchQuery.trim()}".`;
        } else if (activeLibraryCategory === "all") {
          empty.textContent = "No songs saved in the library yet.";
        } else {
          const cat = getCategoryMeta(activeLibraryCategory);
          empty.textContent = `No ${cat.label} songs saved yet.`;
        }
        listContainer.appendChild(empty);
        return;
      }

      const renderSongLi = (song) => {
        const cat = getCategoryMeta(song.category);
        const numLabel = song.songNumber !== null && song.songNumber !== undefined
          ? String(song.songNumber)
          : "•";
        const artistSub = song.artist
          ? `<span class="wsong-artist">${escapeHtml(song.artist)}</span>`
          : "";
        const li = document.createElement("li");
        li.className = "month-list-item";

        const link = document.createElement("a");
        link.href = `#libsong-${cat.id}/${song.id}`;
        link.className = `saturday-link wsong-row cat-${cat.id}`;
        link.innerHTML = `
          <span class="sat-bs lib-song-left"><span class="cat-num-pill cat-${cat.id}">${escapeHtml(numLabel)}</span><span class="lib-song-title">${escapeHtml(song.title)}${artistSub}</span></span>
          <span class="sat-right">
            <span class="cat-badge cat-${cat.id}">${cat.label}</span>
            <span class="month-row-chevron" aria-hidden="true">›</span>
          </span>
        `;
        li.appendChild(link);
        return li;
      };

      if (activeLibraryCategory === "special") {
        const groups = new Map();
        songs.forEach((s) => {
          const key = (s.artist || "").trim() || "Unknown Artist";
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(s);
        });
        const sortedArtists = [...groups.keys()].sort((a, b) => {
          if (a === "Unknown Artist") return 1;
          if (b === "Unknown Artist") return -1;
          return a.localeCompare(b, undefined, { sensitivity: "base" });
        });

        // If user selected a specific artist (and not searching across all), show that artist's songs A–Z
        if (!q && window._selectedLibraryArtist && groups.has(window._selectedLibraryArtist)) {
          const artist = window._selectedLibraryArtist;
          const artistSongs = [...groups.get(artist)].sort((a, b) =>
            String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" })
          );

          const backBar = document.createElement("div");
          backBar.className = "artist-detail-bar";

          const backBtn = document.createElement("button");
          backBtn.type = "button";
          backBtn.className = "artist-back-btn";
          backBtn.textContent = "← All Artists";
          backBtn.addEventListener("click", () => {
            window._selectedLibraryArtist = null;
            renderLibraryList();
          });

          const titleEl = document.createElement("span");
          titleEl.className = "artist-detail-title";
          titleEl.textContent = `${artist} (${artistSongs.length})`;

          backBar.appendChild(backBtn);
          backBar.appendChild(titleEl);
          listContainer.appendChild(backBar);

          const ul = document.createElement("ul");
          ul.className = "month-list artist-group-list";
          artistSongs.forEach((s) => ul.appendChild(renderSongLi(s)));
          listContainer.appendChild(ul);
          return;
        }

        // If searching, show matching songs grouped by artist alphabetically
        if (q) {
          sortedArtists.forEach((artist) => {
            const artistSongs = [...groups.get(artist)].sort((a, b) =>
              String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" })
            );
            const heading = document.createElement("h3");
            heading.className = "artist-group-heading";
            heading.textContent = `${artist} (${artistSongs.length})`;
            listContainer.appendChild(heading);

            const ul = document.createElement("ul");
            ul.className = "month-list artist-group-list";
            artistSongs.forEach((s) => ul.appendChild(renderSongLi(s)));
            listContainer.appendChild(ul);
          });
          return;
        }

        // Default: Alphabetical Artist Directory
        const dir = document.createElement("div");
        dir.className = "artist-dir-list";
        sortedArtists.forEach((artist) => {
          const count = groups.get(artist).length;
          const initials = artist
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0].toUpperCase())
            .join("");
          const card = document.createElement("button");
          card.type = "button";
          card.className = "artist-dir-card";
          card.innerHTML = `
            <span class="artist-dir-avatar">${escapeHtml(initials)}</span>
            <span class="artist-dir-info">
              <span class="artist-dir-name">${escapeHtml(artist)}</span>
              <span class="artist-dir-count">${count} ${count === 1 ? "song" : "songs"}</span>
            </span>
            <span class="month-row-chevron" aria-hidden="true">›</span>
          `;
          card.addEventListener("click", () => {
            window._selectedLibraryArtist = artist;
            renderLibraryList();
          });
          dir.appendChild(card);
        });
        listContainer.appendChild(dir);
        return;
      }

      const ul = document.createElement("ul");
      ul.className = "month-list";
      const PAGE_SIZE = 60;
      let shown = 0;

      const appendBatch = () => {
        const nextEnd = Math.min(shown + PAGE_SIZE, songs.length);
        const frag = document.createDocumentFragment();
        for (let i = shown; i < nextEnd; i++) {
          frag.appendChild(renderSongLi(songs[i]));
        }
        ul.appendChild(frag);
        shown = nextEnd;
      };

      appendBatch();
      listContainer.appendChild(ul);

      if (shown < songs.length) {
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "wsong-add-btn";
        moreBtn.style.marginTop = "14px";
        moreBtn.style.width = "100%";
        const updateLabel = () => {
          moreBtn.textContent = `Show more (${songs.length - shown} remaining)`;
        };
        updateLabel();
        moreBtn.addEventListener("click", () => {
          appendBatch();
          if (shown >= songs.length) {
            moreBtn.remove();
          } else {
            updateLabel();
          }
        });
        listContainer.appendChild(moreBtn);
      }
    }

    renderLibraryList();
  }

  function getUpcomingSaturdays() {
    const today = getTodayIsoDate();
    const list = [];
    NEPALI_SCHEDULE.forEach((month) => {
      month.saturdays.forEach((sat) => {
        if (sat.adDate >= today) {
          list.push({ month, sat });
        }
      });
    });
    return list;
  }

  function renderLibrarySong(category, song) {
    renderWeeklySong(null, song, {
      backHref: "#library",
      backLabel: "← Library",
      showAssignSaturday: true,
      onSave: (updated) => saveLibrarySongToCloud(category, updated)
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function detectBaseKeyFromRawText(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || isSectionHeader(trimmed)) continue;
      if (isPureChordLine(line)) {
        const first = trimmed.split(/\s+/).find((t) => CHORD_TOKEN_RE.test(t));
        if (first) return extractChordRoot(first);
      }
      const split = splitLeadingChordsAndNote(line);
      if (split) {
        const first = split.chords.split(/\s+/).find((t) => CHORD_TOKEN_RE.test(t));
        if (first) return extractChordRoot(first);
      }
    }
    return null;
  }

  function getTransposeContextForRaw(songId, rawText) {
    const semitones = getTranspose(songId);
    const baseRoot = detectBaseKeyFromRawText(rawText);
    const baseIdx = baseRoot !== null ? NOTE_TO_INDEX[baseRoot] : null;
    const targetIdx = baseIdx !== null ? (baseIdx + semitones + 120) % 12 : null;
    const targetKey = targetIdx !== null ? SHARP_SCALE[targetIdx] : null;
    const useFlats = targetKey !== null ? FLAT_KEYS.has(targetKey) : false;
    let currentKeyLabel;
    if (targetKey !== null) {
      currentKeyLabel = targetKey;
    } else if (semitones === 0) {
      currentKeyLabel = "Key";
    } else {
      const signed = semitones <= 6 ? semitones : semitones - 12;
      currentKeyLabel = signed > 0 ? `+${signed}` : String(signed);
    }
    return { semitones, useFlats, currentKeyLabel, hasKey: baseIdx !== null };
  }

  function renderWeeklySong(dateKey, song, opts = {}) {
    stopCountdown();
    const info = dateKey ? findSaturdayByKey(dateKey) : null;
    const backHref = opts.backHref || `#saturday-${dateKey}`;
    const backLabel = opts.backLabel || (info ? `← ${info.month.nameEn} ${info.sat.bsDay}` : "← Back");
    const onSave = opts.onSave || ((updated) => {
      saveWeeklySongToCloud(dateKey, updated);
      if (updated.category) saveLibrarySongToCloud(updated.category, updated);
    });

    document.title = `${song.title} — Anugraha Choir`;
    document.body.classList.add("song-mode");
    document.body.classList.toggle("editing", isEditing);
    appEl.innerHTML = "";

    const headerCard = document.createElement("header");
    headerCard.className = "song-topbar-card";

    const topbar = document.createElement("nav");
    topbar.className = "topbar";

    const back = document.createElement("a");
    back.className = "back-link";
    back.href = backHref;
    back.textContent = backLabel;
    topbar.appendChild(back);

    const actions = document.createElement("div");
    actions.className = "topbar-actions";

    const txCtx = getTransposeContextForRaw(song.id, song.rawText || "");
    if ((song.rawText || "").trim().length > 0 && !isEditing) {
      const txControl = document.createElement("div");
      txControl.className = "transpose-control";

      const txDown = document.createElement("button");
      txDown.type = "button";
      txDown.className = "transpose-btn";
      txDown.textContent = "♭";
      txDown.setAttribute("aria-label", "Transpose down");
      txDown.title = "Transpose down 1 semitone";
      txDown.addEventListener("click", () => setTranspose(song.id, txCtx.semitones - 1));

      const txKey = document.createElement("button");
      txKey.type = "button";
      txKey.className = txCtx.semitones !== 0 ? "transpose-key transposed" : "transpose-key";
      txKey.textContent = txCtx.currentKeyLabel;
      txKey.setAttribute("aria-label", `Key ${txCtx.currentKeyLabel} — click to reset`);
      txKey.title = txCtx.semitones !== 0 ? "Click to reset to original key" : "Original key";
      txKey.addEventListener("click", () => setTranspose(song.id, 0));

      const txUp = document.createElement("button");
      txUp.type = "button";
      txUp.className = "transpose-btn";
      txUp.textContent = "♯";
      txUp.setAttribute("aria-label", "Transpose up");
      txUp.title = "Transpose up 1 semitone";
      txUp.addEventListener("click", () => setTranspose(song.id, txCtx.semitones + 1));

      txControl.appendChild(txDown);
      txControl.appendChild(txKey);
      txControl.appendChild(txUp);
      actions.appendChild(txControl);
    }

    const zoomControl = document.createElement("div");
    zoomControl.className = "zoom-control";

    const zoomOutBtn = document.createElement("button");
    zoomOutBtn.type = "button";
    zoomOutBtn.className = "zoom-btn out";
    zoomOutBtn.textContent = "A−";
    zoomOutBtn.disabled = zoomLevel <= ZOOM_MIN;
    zoomOutBtn.addEventListener("click", () => changeZoom(-ZOOM_STEP));

    const zoomInBtn = document.createElement("button");
    zoomInBtn.type = "button";
    zoomInBtn.className = "zoom-btn in";
    zoomInBtn.textContent = "A+";
    zoomInBtn.disabled = zoomLevel >= ZOOM_MAX;
    zoomInBtn.addEventListener("click", () => changeZoom(ZOOM_STEP));

    zoomControl.appendChild(zoomOutBtn);
    zoomControl.appendChild(zoomInBtn);
    actions.appendChild(zoomControl);

    if (false && canFullscreen()) {
      const fsBtn = document.createElement("button");
      fsBtn.type = "button";
      fsBtn.className = "fullscreen-btn";
      const active = isBrowserFullscreen();
      fsBtn.textContent = active ? "✕ Exit" : "⛶ Fullscreen";
      fsBtn.setAttribute("aria-label", active ? "Exit fullscreen" : "Enter fullscreen");
      fsBtn.addEventListener("click", toggleFullscreen);
      actions.appendChild(fsBtn);
    }

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = isEditing ? "edit-btn active" : "edit-btn";
    editBtn.textContent = isEditing ? "Done" : "Edit";
    editBtn.addEventListener("click", () => {
      isEditing = !isEditing;
      render();
    });
    actions.appendChild(editBtn);

    let assignPanel = null;
    if (opts.showAssignSaturday && !isEditing) {
      const assignBtn = document.createElement("button");
      assignBtn.type = "button";
      assignBtn.className = "assign-sat-btn";
      assignBtn.textContent = "+ Saturday";
      assignBtn.title = "Add this song to an upcoming Saturday";
      assignBtn.addEventListener("click", () => {
        if (assignPanel) {
          assignPanel.classList.toggle("open");
        }
      });
      actions.appendChild(assignBtn);
    }

    topbar.appendChild(actions);
    headerCard.appendChild(topbar);

    const titleWrap = document.createElement("div");
    titleWrap.className = "song-header-compact";
    const cat = getCategoryMeta(song.category);
    const catBadge = document.createElement("span");
    catBadge.className = `cat-badge cat-${cat.id} song-view-cat`;
    catBadge.textContent = cat.label;
    titleWrap.appendChild(catBadge);

    const titleEl = document.createElement("h1");
    titleEl.className = "song-title";
    titleEl.textContent = song.title;
    titleWrap.appendChild(titleEl);
    headerCard.appendChild(titleWrap);
    appEl.appendChild(headerCard);

    if (opts.showAssignSaturday && !isEditing) {
      assignPanel = document.createElement("section");
      assignPanel.className = "assign-sat-panel";

      const panelTitle = document.createElement("div");
      panelTitle.className = "assign-sat-title";
      panelTitle.textContent = "Add to Upcoming Saturday";
      assignPanel.appendChild(panelTitle);

      const grid = document.createElement("div");
      grid.className = "assign-sat-grid";

      const upcoming = getUpcomingSaturdays();
      upcoming.forEach(({ month, sat }) => {
        let isAdded = Boolean(getWeeklySong(sat.key, song.id));
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `assign-sat-chip month-${month.monthNum}${isAdded ? " added" : ""}`;
        const shortAd = sat.adLabel.replace(/,\s*\d{4}$/, "");
        const tag = sat.special ? ` · ${sat.special}` : "";
        btn.innerHTML = `
          <span class="assign-chip-main">${month.nameEn} ${sat.bsDay}${tag}</span>
          <span class="assign-chip-sub">${isAdded ? "✓ Added" : shortAd}</span>
        `;
        btn.addEventListener("click", async () => {
          btn.disabled = true;
          const sub = btn.querySelector(".assign-chip-sub");
          if (isAdded) {
            if (sub) sub.textContent = "Removing...";
            await deleteWeeklySongFromCloud(sat.key, song.id);
            isAdded = false;
            btn.classList.remove("added");
            if (sub) sub.textContent = shortAd;
          } else {
            if (sub) sub.textContent = "Adding...";
            const copy = {
              ...song,
              updatedAt: Date.now()
            };
            await saveWeeklySongToCloud(sat.key, copy);
            isAdded = true;
            btn.classList.add("added");
            if (sub) sub.textContent = "✓ Added";
          }
          btn.disabled = false;
        });
        grid.appendChild(btn);
      });

      assignPanel.appendChild(grid);
      appEl.appendChild(assignPanel);
    }

    const article = document.createElement("article");
    article.className = "song-view";

    if (isEditing) {
      let currentCat = song.category || SONG_CATEGORIES[0].id;
      let editTimer = null;

      const scheduleSave = (prevCat = currentCat) => {
        song.updatedAt = Date.now();
        if (editTimer) clearTimeout(editTimer);
        editTimer = setTimeout(() => {
          if (prevCat && prevCat !== song.category) {
            deleteLibrarySongFromCloud(prevCat, song.id);
          }
          onSave(song);
        }, 400);
      };

      const editMeta = document.createElement("div");
      editMeta.className = "edit-song-meta";

      const catRow = document.createElement("div");
      catRow.className = "cat-picker";

      const catBtns = SONG_CATEGORIES.map((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cat-pill cat-${c.id}${c.id === currentCat ? " selected" : ""}`;
        btn.textContent = c.label;
        btn.addEventListener("click", () => {
          const prevCat = currentCat;
          currentCat = c.id;
          song.category = c.id;
          updateCategoryUI();
          scheduleSave(prevCat);
        });
        catRow.appendChild(btn);
        return btn;
      });

      const updateCategoryUI = () => {
        catBtns.forEach((b, i) => {
          b.classList.toggle("selected", SONG_CATEGORIES[i].id === currentCat);
        });
        const meta = getCategoryMeta(currentCat);
        catBadge.className = `cat-badge cat-${meta.id} song-view-cat`;
        catBadge.textContent = meta.label;
      };

      const metaRow = document.createElement("div");
      metaRow.className = "add-song-meta-row";

      const leftGroup = document.createElement("label");
      leftGroup.className = "field-group field-left";
      const leftLabelEl = document.createElement("span");
      leftLabelEl.className = "field-label";
      const numInput = document.createElement("input");
      numInput.type = "text";
      numInput.className = "add-song-input";
      leftGroup.appendChild(leftLabelEl);
      leftGroup.appendChild(numInput);

      const rightGroup = document.createElement("label");
      rightGroup.className = "field-group field-right";
      const rightLabelEl = document.createElement("span");
      rightLabelEl.className = "field-label";
      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.className = "add-song-input";
      titleInput.value = song.title || "";
      rightGroup.appendChild(rightLabelEl);
      rightGroup.appendChild(titleInput);

      const syncEditLabels = (catId) => {
        const cfg = getCategoryFieldLabels(catId);
        leftLabelEl.textContent = cfg.leftLabel;
        numInput.placeholder = cfg.leftPh;
        numInput.inputMode = cfg.isArtist ? "text" : "numeric";
        leftGroup.classList.toggle("is-artist", cfg.isArtist);
        numInput.value = cfg.isArtist
          ? (song.artist || "")
          : (song.songNumber !== null && song.songNumber !== undefined ? String(song.songNumber) : "");
        rightLabelEl.textContent = cfg.rightLabel;
        titleInput.placeholder = cfg.rightPh;
      };
      syncEditLabels(currentCat);

      const origUpdateCategoryUI = updateCategoryUI;
      const syncAllCategoryUI = () => {
        origUpdateCategoryUI();
        syncEditLabels(currentCat);
      };
      catBtns.forEach((btn, i) => {
        btn.onclick = () => {
          const prevCat = currentCat;
          currentCat = SONG_CATEGORIES[i].id;
          song.category = currentCat;
          syncAllCategoryUI();
          scheduleSave(prevCat);
        };
      });

      numInput.addEventListener("input", () => {
        if (currentCat === "special") {
          song.artist = numInput.value.trim() || null;
        } else {
          song.songNumber = parseSongNumber(numInput.value);
        }
        scheduleSave(currentCat);
      });

      titleInput.addEventListener("input", () => {
        const val = titleInput.value;
        song.title = val.trim() || "Untitled";
        titleEl.textContent = song.title;
        document.title = `${song.title} — Anugraha Choir`;
        const detected = detectCategoryFromText(val);
        if (detected && detected !== currentCat) {
          const prevCat = currentCat;
          currentCat = detected;
          song.category = detected;
          syncAllCategoryUI();
          scheduleSave(prevCat);
        } else {
          scheduleSave(currentCat);
        }
      });

      metaRow.appendChild(leftGroup);
      metaRow.appendChild(rightGroup);
      editMeta.appendChild(catRow);
      editMeta.appendChild(metaRow);
      article.appendChild(editMeta);

      const hint = document.createElement("p");
      hint.className = "edit-hint";
      hint.textContent = "Select lines to format as Intro / Music / Chorus / Verse 1–4 · Space to move chords · Esc done";
      article.appendChild(hint);

      const textarea = document.createElement("textarea");
      textarea.className = "song-editor";
      enableTabIndent(textarea);
      textarea.spellcheck = false;
      textarea.value = song.rawText || "";

      const selectionBar = createSelectionBar(textarea, (nextVal) => {
        song.rawText = nextVal;
        scheduleSave(currentCat);
      });
      article.appendChild(selectionBar);

      textarea.addEventListener("input", () => {
        song.rawText = textarea.value;
        autoResize(textarea);
        scheduleSave(currentCat);
      });

      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onSave(song);
          isEditing = false;
          render();
        }
      });

      article.appendChild(textarea);
      appEl.appendChild(article);
      autoResize(textarea);
      titleInput.focus();
      return;
    }

    renderRawTextSong(article, song.rawText || "", txCtx);
    appEl.appendChild(article);
    appEl.appendChild(buildBibleVerseSection(song.id));
    appEl.appendChild(buildResourcesSection(song.id));
  }

  function renderList() {
    stopCountdown();
    document.title = "Anugraha Choir — Christmas Songs";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = document.createElement("section");
    hero.className = "hero-card";
    hero.innerHTML = `
      <div class="hero-stars" aria-hidden="true">
        <span class="hero-star" style="top:18%;left:8%;"></span>
        <span class="hero-star sm" style="top:72%;left:15%;"></span>
        <span class="hero-star sm" style="top:22%;left:44%;"></span>
        <span class="hero-star" style="top:76%;left:54%;"></span>
        <span class="hero-star sm" style="top:18%;left:78%;"></span>
        <span class="hero-star" style="top:68%;left:93%;"></span>
      </div>
      <div class="hero-brand">
        <div class="hero-emblem" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 6L35.4 15.6L45 19L35.4 22.4L32 32L28.6 22.4L19 19L28.6 15.6L32 6Z" fill="#F8D477"/>
            <path d="M26 48.5V31.5L46 27V44.5" stroke="#FFF4D8" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M26 36.5L46 32" stroke="#FFF4D8" stroke-width="3.6" stroke-linecap="round"/>
            <ellipse cx="21.5" cy="49" rx="5.5" ry="4.4" transform="rotate(-18 21.5 49)" fill="#FFF4D8"/>
            <ellipse cx="41.5" cy="45" rx="5.5" ry="4.4" transform="rotate(-18 41.5 45)" fill="#FFF4D8"/>
          </svg>
        </div>
        <div class="hero-brand-text">
          <h1 class="hero-title">Anugraha</h1>
          <p class="hero-subtitle">Choir</p>
        </div>
      </div>
      <div class="hero-right">
        <div class="countdown" id="christmas-countdown" aria-live="polite"></div>
      </div>
    `;
    appEl.appendChild(hero);

    const countdownEl = hero.querySelector("#christmas-countdown");
    const tick = () => {
      countdownEl.innerHTML = formatCountdownHtml(new Date());
    };
    tick();
    countdownTimer = setInterval(tick, 1000);

    const header = document.createElement("header");
    header.className = "list-header";

    const h2 = document.createElement("h2");
    h2.className = "list-title";
    h2.textContent = "Christmas Songs";
    header.appendChild(h2);
    appEl.appendChild(header);

    const total = window.SONGS.length || 1;
    let perfectCount = 0;
    let practicedCount = 0;
    let progressCount = 0;
    window.SONGS.forEach((s) => {
      const st = getSongStatus(s.id);
      if (st === "perfect") perfectCount += 1;
      else if (st === "practiced") practicedCount += 1;
      else if (st === "in_progress") progressCount += 1;
    });

    const bar = document.createElement("div");
    bar.className = "progress-bar";
    bar.setAttribute(
      "aria-label",
      `${perfectCount} perfect, ${practicedCount} practiced, ${progressCount} in progress out of ${total}`
    );
    bar.title = `${perfectCount} Perfect · ${practicedCount} Practiced · ${progressCount} In Progress`;
    [
      ["perfect", perfectCount],
      ["practiced", practicedCount],
      ["in_progress", progressCount]
    ].forEach(([cls, count]) => {
      if (count > 0) {
        const seg = document.createElement("span");
        seg.className = `progress-seg ${cls}`;
        seg.style.width = `${(count / total) * 100}%`;
        bar.appendChild(seg);
      }
    });
    appEl.appendChild(bar);

    const ul = document.createElement("ul");
    ul.className = "song-list";

    window.SONGS.forEach((song, idx) => {
      const status = getSongStatus(song.id);
      const statusMeta = STATUS_OPTIONS.find((o) => o.id === status) || STATUS_OPTIONS[0];

      const li = document.createElement("li");
      li.className = `song-list-item status-${status}`;

      const a = document.createElement("a");
      a.className = hasContent(song) ? "song-link" : "song-link empty";
      a.href = `#song-${song.id}`;

      const num = document.createElement("span");
      num.className = "song-link-num";
      num.textContent = String(song.id);

      const title = document.createElement("span");
      title.className = "song-link-title";
      title.textContent = song.title;

      a.appendChild(num);
      a.appendChild(title);
      li.appendChild(a);

      const statusBtn = document.createElement("button");
      statusBtn.type = "button";
      statusBtn.className = `status-btn ${status}`;
      statusBtn.setAttribute("aria-label", `Practice status for song ${song.id}: ${statusMeta.label}`);
      statusBtn.setAttribute("aria-expanded", String(openStatusMenuId === song.id));
      statusBtn.innerHTML = `<span class="status-icon" aria-hidden="true">${statusMeta.icon}</span><span class="status-label-text">${statusMeta.label}</span><span class="status-label-short"></span>`;
      statusBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openStatusMenuId = openStatusMenuId === song.id ? null : song.id;
        renderList();
      });
      li.appendChild(statusBtn);

      if (openStatusMenuId === song.id) {
        const menu = document.createElement("div");
        menu.className = idx >= window.SONGS.length - 4 ? "status-menu open-up" : "status-menu";
        menu.setAttribute("role", "menu");

        STATUS_OPTIONS.forEach((opt) => {
          const optBtn = document.createElement("button");
          optBtn.type = "button";
          optBtn.className =
            opt.id === status
              ? `status-option ${opt.id} selected`
              : `status-option ${opt.id}`;
          optBtn.setAttribute("role", "menuitem");
          optBtn.innerHTML = `<span class="status-dot" aria-hidden="true">${opt.icon}</span><span>${opt.label}</span>`;
          optBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            setSongStatus(song.id, opt.id);
          });
          menu.appendChild(optBtn);
        });

        li.appendChild(menu);
      }

      ul.appendChild(li);
    });

    appEl.appendChild(ul);
  }

  function renderStructuredSong(article, song, txCtx) {
    const list = document.createElement("div");
    list.className = "song-cards";

    if (song.intro) {
      const card = makeSongCard("kind-intro");
      if (song.intro.label) {
        const lbl = document.createElement("p");
        lbl.className = "section-label";
        lbl.textContent = song.intro.label.replace(/:$/, "");
        card.appendChild(lbl);
      }

      const p = document.createElement("p");
      p.className = "intro-text";
      const introText = getLegacyIntro(song);
      if (introText) {
        const ch = document.createElement("span");
        ch.className = "inline-chord";
        ch.textContent = transposeChordLine(introText, txCtx.semitones, txCtx.useFlats);
        p.appendChild(ch);
      }
      if (song.intro.note) {
        p.appendChild(document.createTextNode(` ${song.intro.note}`));
      }
      card.appendChild(p);
      list.appendChild(card);
    }

    song.sections.forEach((sec) => {
      const card = makeSongCard(sectionKindFromLabel(sec.label));

      if (sec.label) {
        const lbl = document.createElement("p");
        lbl.className = "section-label";
        lbl.textContent = sec.label.replace(/:$/, "");
        card.appendChild(lbl);
      }

      sec.lines.forEach((line, lIdx) => {
        const pair = document.createElement("div");
        pair.className = "line-pair";

        const scroll = document.createElement("div");
        scroll.className = "line-scroll";

        const track = document.createElement("div");
        track.className = "line-track";

        const sIdx = song.sections.indexOf(sec);
        const chords = getLegacyChords(song.id, sIdx, lIdx, line.chords || []);
        if (chords.length > 0) {
          const chordRow = document.createElement("div");
          chordRow.className = "chord-row";
          chords.forEach((c) => {
            const span = document.createElement("span");
            span.className = "chord";
            span.textContent = transposeChord(c.label, txCtx.semitones, txCtx.useFlats);
            span.style.left = `${c.x}%`;
            chordRow.appendChild(span);
          });
          track.appendChild(chordRow);
        }

        const lyricRow = document.createElement("div");
        lyricRow.className = "lyric-row";
        lyricRow.textContent = line.lyric;
        track.appendChild(lyricRow);

        scroll.appendChild(track);
        pair.appendChild(scroll);
        card.appendChild(pair);
      });

      list.appendChild(card);
    });

    article.appendChild(list);
  }

  function buildBibleVerseSection(songKey) {
    const key = String(songKey || "").trim();
    const wrap = document.createElement("section");
    wrap.className = "bible-verse-wrap";
    if (!key) return wrap;

    const localKey = `anugraha_verse_${key}`;
    const normalizeVerses = (data) => {
      if (!data) return [];
      if (Array.isArray(data)) {
        return data.filter((v) => v && (v.reference || v.text));
      }
      if (typeof data === "object") {
        if (data.reference || data.text) {
          return [{ id: data.id || "v_legacy", ...data }];
        }
        return Object.values(data).filter((v) => v && (v.reference || v.text));
      }
      return [];
    };

    let verses = [];
    try {
      const raw = localStorage.getItem(localKey);
      if (raw) verses = normalizeVerses(JSON.parse(raw));
    } catch {}

    // null = not editing, -1 = adding new verse, >= 0 = editing index
    let editingIndex = null;

    const saveVersesToCloud = async (list) => {
      try {
        if (list.length) localStorage.setItem(localKey, JSON.stringify(list));
        else localStorage.removeItem(localKey);
      } catch {}
      if (!DB_URL) return true;
      try {
        const url = `${DB_URL}/songs_edits/verses/${encodeURIComponent(key)}.json`;
        const res = await fetch(url, {
          method: list.length ? "PUT" : "DELETE",
          headers: list.length ? { "Content-Type": "application/json" } : undefined,
          body: list.length ? JSON.stringify(list) : undefined,
        });
        return res.ok;
      } catch {
        return false;
      }
    };

    const renderVerseForm = (existingVerse, idx) => {
      const form = document.createElement("form");
      form.className = "bible-verse-form";
      form.innerHTML = `
        <div class="bible-verse-head">
          <span class="bible-verse-kicker">📖 ${existingVerse ? "Edit Bible Verse" : "Add Bible Verse"}</span>
        </div>
        <input type="text" class="add-song-input bible-ref-input" placeholder="Reference (e.g. Psalm 118:24 or भजनसंग्रह ११८:२४)" value="${escapeHtml((existingVerse && existingVerse.reference) || "")}" required />
        <textarea class="add-song-textarea bible-text-input" rows="3" placeholder="Type the Bible verse in English or नेपाली..." required>${escapeHtml((existingVerse && existingVerse.text) || "")}</textarea>
        <div class="bible-verse-actions">
          ${existingVerse ? `<button type="button" class="bible-remove-btn">Remove</button>` : `<span></span>`}
          <div class="bible-verse-actions-right">
            <button type="button" class="bible-cancel-btn">Cancel</button>
            <button type="submit" class="bible-save-btn">Save Verse</button>
          </div>
        </div>
      `;

      const refInput = form.querySelector(".bible-ref-input");
      const textInput = form.querySelector(".bible-text-input");
      const saveBtn = form.querySelector(".bible-save-btn");

      form.querySelector(".bible-cancel-btn").addEventListener("click", () => {
        editingIndex = null;
        renderVerseUI();
      });

      const removeBtn = form.querySelector(".bible-remove-btn");
      if (removeBtn) {
        removeBtn.addEventListener("click", async () => {
          removeBtn.disabled = true;
          const next = verses.filter((_, i) => i !== idx);
          await saveVersesToCloud(next);
          verses = next;
          editingIndex = null;
          renderVerseUI();
        });
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const reference = refInput.value.trim();
        const text = textInput.value.trim();
        if (!reference || !text) return;
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
        const verseObj = {
          id: (existingVerse && existingVerse.id) || `v_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          reference,
          text,
          addedBy: (currentUser && currentUser.name) || "Choir Member",
          updatedAt: Date.now(),
        };
        const next = existingVerse
          ? verses.map((v, i) => (i === idx ? verseObj : v))
          : [...verses, verseObj];
        await saveVersesToCloud(next);
        verses = next;
        editingIndex = null;
        renderVerseUI();
      });

      setTimeout(() => refInput.focus(), 0);
      return form;
    };

    const renderVerseUI = () => {
      wrap.innerHTML = "";

      verses.forEach((v, idx) => {
        if (editingIndex === idx) {
          wrap.appendChild(renderVerseForm(v, idx));
          return;
        }
        const card = document.createElement("div");
        card.className = "bible-verse-card";
        card.innerHTML = `
          <div class="bible-verse-card-top">
            <span class="bible-verse-kicker">📖 ${escapeHtml(v.reference || "Bible Verse")}</span>
            <button type="button" class="bible-edit-btn">Edit</button>
          </div>
          <p class="bible-verse-body">${escapeHtml(v.text || "")}</p>
          ${v.addedBy ? `<div class="bible-verse-by">Shared by ${escapeHtml(v.addedBy)}</div>` : ""}
        `;
        card.querySelector(".bible-edit-btn").addEventListener("click", () => {
          editingIndex = idx;
          renderVerseUI();
        });
        wrap.appendChild(card);
      });

      if (editingIndex === -1) {
        wrap.appendChild(renderVerseForm(null, -1));
      } else {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "bible-add-btn";
        addBtn.innerHTML = `<span>📖</span><span>+ Add Bible Verse</span>`;
        addBtn.addEventListener("click", () => {
          editingIndex = -1;
          renderVerseUI();
        });
        wrap.appendChild(addBtn);
      }
    };

    renderVerseUI();

    if (DB_URL) {
      fetch(`${DB_URL}/songs_edits/verses/${encodeURIComponent(key)}.json`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const next = normalizeVerses(data);
          if (JSON.stringify(next) !== JSON.stringify(verses)) {
            verses = next;
            try {
              if (next.length) localStorage.setItem(localKey, JSON.stringify(next));
              else localStorage.removeItem(localKey);
            } catch {}
            if (editingIndex === null) renderVerseUI();
          }
        })
        .catch(() => {});
    }

    return wrap;
  }

  function buildResourcesSection(songKey) {
    const key = String(songKey || "").trim();
    const wrap = document.createElement("section");
    wrap.className = "resources-wrap";
    if (!key) return wrap;

    const localKey = `anugraha_resources_${key}`;
    const normalizeResources = (data) => {
      if (!data) return [];
      if (Array.isArray(data)) return data.filter((r) => r && r.url);
      if (typeof data === "object") {
        if (data.url) return [{ id: data.id || "r_legacy", ...data }];
        return Object.values(data).filter((r) => r && r.url);
      }
      return [];
    };

    const normalizeUrl = (raw) => {
      const s = String(raw || "").trim();
      if (!s) return "";
      if (/^https?:\/\//i.test(s)) return s;
      return `https://${s}`;
    };

    let resources = [];
    try {
      const raw = localStorage.getItem(localKey);
      if (raw) resources = normalizeResources(JSON.parse(raw));
    } catch {}

    let editingIndex = null;

    const saveResourcesToCloud = async (list) => {
      try {
        if (list.length) localStorage.setItem(localKey, JSON.stringify(list));
        else localStorage.removeItem(localKey);
      } catch {}
      if (!DB_URL) return true;
      try {
        const url = `${DB_URL}/songs_edits/resources/${encodeURIComponent(key)}.json`;
        const res = await fetch(url, {
          method: list.length ? "PUT" : "DELETE",
          headers: list.length ? { "Content-Type": "application/json" } : undefined,
          body: list.length ? JSON.stringify(list) : undefined,
        });
        return res.ok;
      } catch {
        return false;
      }
    };

    const renderResourceForm = (existing, idx) => {
      const form = document.createElement("form");
      form.className = "bible-verse-form resource-form";
      form.innerHTML = `
        <div class="bible-verse-head">
          <span class="resource-kicker">▶ ${existing ? "Edit YouTube Link" : "Add YouTube Link"}</span>
        </div>
        <input type="url" class="add-song-input res-url-input" placeholder="Paste YouTube link (https://youtu.be/...)" value="${escapeHtml((existing && existing.url) || "")}" required />
        <div class="bible-verse-actions">
          ${existing ? `<button type="button" class="bible-remove-btn">Remove</button>` : `<span></span>`}
          <div class="bible-verse-actions-right">
            <button type="button" class="bible-cancel-btn">Cancel</button>
            <button type="submit" class="bible-save-btn">Save Link</button>
          </div>
        </div>
      `;

      const urlInput = form.querySelector(".res-url-input");
      const saveBtn = form.querySelector(".bible-save-btn");

      form.querySelector(".bible-cancel-btn").addEventListener("click", () => {
        editingIndex = null;
        renderResourcesUI();
      });

      const removeBtn = form.querySelector(".bible-remove-btn");
      if (removeBtn) {
        removeBtn.addEventListener("click", async () => {
          removeBtn.disabled = true;
          const next = resources.filter((_, i) => i !== idx);
          await saveResourcesToCloud(next);
          resources = next;
          editingIndex = null;
          renderResourcesUI();
        });
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const url = normalizeUrl(urlInput.value);
        if (!url) return;
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
        const item = {
          id: (existing && existing.id) || `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          url,
          addedBy: (currentUser && currentUser.name) || "Choir Member",
          updatedAt: Date.now(),
        };
        const next = existing
          ? resources.map((r, i) => (i === idx ? item : r))
          : [...resources, item];
        await saveResourcesToCloud(next);
        resources = next;
        editingIndex = null;
        renderResourcesUI();
      });

      setTimeout(() => urlInput.focus(), 0);
      return form;
    };

    const renderResourcesUI = () => {
      wrap.innerHTML = "";

      resources.forEach((r, idx) => {
        if (editingIndex === idx) {
          wrap.appendChild(renderResourceForm(r, idx));
          return;
        }
        const card = document.createElement("div");
        card.className = "resource-card";
        card.innerHTML = `
          <a class="resource-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
            <span class="resource-yt-badge" aria-hidden="true">▶</span>
            <span class="resource-info">
              <span class="resource-title">${escapeHtml(r.url)}</span>
              ${r.addedBy ? `<span class="resource-meta">Shared by ${escapeHtml(r.addedBy)}</span>` : ""}
            </span>
          </a>
          <button type="button" class="resource-edit-btn">Edit</button>
        `;
        card.querySelector(".resource-edit-btn").addEventListener("click", () => {
          editingIndex = idx;
          renderResourcesUI();
        });
        wrap.appendChild(card);
      });

      if (editingIndex === -1) {
        wrap.appendChild(renderResourceForm(null, -1));
      } else {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "resource-add-btn";
        addBtn.innerHTML = `<span class="resource-add-icon">▶</span><span>+ Add Resource (YouTube)</span>`;
        addBtn.addEventListener("click", () => {
          editingIndex = -1;
          renderResourcesUI();
        });
        wrap.appendChild(addBtn);
      }
    };

    renderResourcesUI();

    if (DB_URL) {
      fetch(`${DB_URL}/songs_edits/resources/${encodeURIComponent(key)}.json`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const next = normalizeResources(data);
          if (JSON.stringify(next) !== JSON.stringify(resources)) {
            resources = next;
            try {
              if (next.length) localStorage.setItem(localKey, JSON.stringify(next));
              else localStorage.removeItem(localKey);
            } catch {}
            if (editingIndex === null) renderResourcesUI();
          }
        })
        .catch(() => {});
    }

    return wrap;
  }

  function renderRawTextSong(article, rawText, txCtx) {
    const rawLines = rawText.replace(/\r\n/g, "\n").split("\n");
    const list = document.createElement("div");
    list.className = "song-cards";

    let i = 0;
    let afterIntroHeader = false;
    let currentCard = null;

    const ensureCard = (kindClass) => {
      if (!currentCard) {
        currentCard = makeSongCard(kindClass);
        list.appendChild(currentCard);
      }
      return currentCard;
    };

    while (i < rawLines.length) {
      const line = rawLines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        currentCard = null;
        afterIntroHeader = false;
        i += 1;
        continue;
      }

      if (isSectionHeader(trimmed)) {
        currentCard = makeSongCard(sectionKindFromLabel(trimmed));
        list.appendChild(currentCard);
        const lbl = document.createElement("p");
        lbl.className = "section-label";
        lbl.textContent = trimmed.replace(/:$/, "");
        currentCard.appendChild(lbl);
        afterIntroHeader = isIntroHeader(trimmed);
        i += 1;
        continue;
      }

      if (afterIntroHeader && !isPureChordLine(line)) {
        const split = splitLeadingChordsAndNote(line);
        if (split) {
          const card = ensureCard("kind-intro");
          const p = document.createElement("p");
          p.className = "intro-text";
          const ch = document.createElement("span");
          ch.className = "inline-chord";
          ch.textContent = transposeChordLine(split.chords, txCtx.semitones, txCtx.useFlats);
          p.appendChild(ch);
          p.appendChild(document.createTextNode(` ${split.note}`));
          card.appendChild(p);
          afterIntroHeader = false;
          i += 1;
          continue;
        }
      }

      if (isPureChordLine(line)) {
        const nextLine = i + 1 < rawLines.length ? rawLines[i + 1] : "";
        const nextTrimmed = nextLine.trim();
        const nextIsLyric =
          nextTrimmed.length > 0 &&
          !isSectionHeader(nextTrimmed) &&
          !isPureChordLine(nextLine);

        if (nextIsLyric) {
          const card = ensureCard("kind-verse");
          const pair = document.createElement("div");
          pair.className = "line-pair";

          const scroll = document.createElement("div");
          scroll.className = "line-scroll";

          const track = document.createElement("div");
          track.className = "line-track";

          const chordRow = document.createElement("div");
          chordRow.className = "chord-row";
          const chords = parseChordPositionsFromLine(line, nextLine);
          chords.forEach((c) => {
            const span = document.createElement("span");
            span.className = "chord";
            span.textContent = transposeChord(c.label, txCtx.semitones, txCtx.useFlats);
            const scaledEm = Math.round(((c.em * LYRIC_FONT_PX) / CHORD_FONT_PX) * 1000) / 1000;
            span.style.left = `${scaledEm}em`;
            chordRow.appendChild(span);
          });
          track.appendChild(chordRow);

          const lyricRow = document.createElement("div");
          lyricRow.className = "lyric-row";
          lyricRow.textContent = nextLine;
          track.appendChild(lyricRow);

          scroll.appendChild(track);
          pair.appendChild(scroll);
          card.appendChild(pair);
          afterIntroHeader = false;
          i += 2;
          continue;
        }

        const card = ensureCard(afterIntroHeader ? "kind-intro" : "kind-verse");
        const standalone = document.createElement("div");
        standalone.className = "standalone-chord-row";
        standalone.textContent = transposeChordLine(line, txCtx.semitones, txCtx.useFlats);
        card.appendChild(standalone);
        afterIntroHeader = false;
        i += 1;
        continue;
      }

      // Plain lyric / text line without chord line above
      const card = ensureCard("kind-verse");
      const pair = document.createElement("div");
      pair.className = "line-pair";
      const scroll = document.createElement("div");
      scroll.className = "line-scroll";
      const track = document.createElement("div");
      track.className = "line-track";
      const lyricRow = document.createElement("div");
      lyricRow.className = "lyric-row";
      lyricRow.textContent = line;
      track.appendChild(lyricRow);
      scroll.appendChild(track);
      pair.appendChild(scroll);
      card.appendChild(pair);
      afterIntroHeader = false;
      i += 1;
    }

    article.appendChild(list);
  }

  function formatSelectedSection(textarea, songIdOrCb, label) {
    const val = textarea.value;
    let selStart = textarea.selectionStart;
    let selEnd = textarea.selectionEnd;
    if (selStart === selEnd) return;

    // Expand selection to cover complete lines (don't pull in the next line if selection ends right on a newline)
    const effectiveEnd = selEnd > selStart && val[selEnd - 1] === "\n" ? selEnd - 1 : selEnd;
    const lineStart = val.lastIndexOf("\n", selStart - 1) + 1;
    const nextNewline = val.indexOf("\n", effectiveEnd);
    const lineEnd = nextNewline === -1 ? val.length : nextNewline;

    const rawBlock = val.slice(lineStart, lineEnd);
    const blockLines = rawBlock.split("\n");

    // Trim leading/trailing empty lines inside the selected block
    while (blockLines.length && !blockLines[0].trim()) blockLines.shift();
    while (blockLines.length && !blockLines[blockLines.length - 1].trim()) blockLines.pop();
    if (!blockLines.length) return;

    // Replace existing leading section label if the user is re-tagging
    if (isSectionHeader(blockLines[0].trim())) {
      blockLines.shift();
      while (blockLines.length && !blockLines[0].trim()) blockLines.shift();
    }

    // Collapse multiple consecutive blank lines inside the block to a single clean blank line
    const cleaned = [];
    let prevBlank = false;
    for (const line of blockLines) {
      const isBlank = !line.trim();
      if (isBlank) {
        if (!prevBlank) cleaned.push("");
        prevBlank = true;
      } else {
        cleaned.push(line);
        prevBlank = false;
      }
    }

    const header = label === "Intro" || label === "Music" || label === "Outro" ? `${label}:` : label;
    const formattedBody = [header, ...cleaned].join("\n");

    // Guarantee clear spacing before & after the formatted section
    const before = val.slice(0, lineStart).replace(/\n*$/, "");
    const after = val.slice(lineEnd).replace(/^\n*/, "");

    const prefix = before.length > 0 ? `${before}\n\n` : "";
    const suffix = after.length > 0 ? `\n\n${after}` : "";
    const nextVal = `${prefix}${formattedBody}${suffix}`;

    textarea.value = nextVal;
    const caretPos = prefix.length + formattedBody.length;
    textarea.focus();
    textarea.setSelectionRange(caretPos, caretPos);

    if (typeof songIdOrCb === "function") {
      songIdOrCb(nextVal);
    } else {
      saveRawText(songIdOrCb, nextVal, true);
    }
    autoResize(textarea);
  }

  function createSelectionBar(textarea, songId) {
    const bar = document.createElement("div");
    bar.className = "selection-bar";

    let showingVerses = false;

    const makeBtn = (text, cls, onPick) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = cls ? `sel-btn ${cls}` : "sel-btn";
      btn.textContent = text;
      btn.addEventListener("mousedown", (e) => {
        // Keep textarea selection intact when clicking a format option
        e.preventDefault();
      });
      btn.addEventListener("click", onPick);
      return btn;
    };

    function renderButtons() {
      bar.innerHTML = "";
      bar.appendChild(
        makeBtn("Intro", "tag-intro", () => {
          formatSelectedSection(textarea, songId, "Intro");
          showingVerses = false;
          bar.classList.remove("visible");
          renderButtons();
        })
      );
      bar.appendChild(
        makeBtn("Music", "tag-music", () => {
          formatSelectedSection(textarea, songId, "Music");
          showingVerses = false;
          bar.classList.remove("visible");
          renderButtons();
        })
      );
      bar.appendChild(
        makeBtn("Chorus", "tag-chorus", () => {
          formatSelectedSection(textarea, songId, "Chorus");
          showingVerses = false;
          bar.classList.remove("visible");
          renderButtons();
        })
      );
      bar.appendChild(
        makeBtn("Verse", showingVerses ? "tag-verse active" : "tag-verse", () => {
          showingVerses = !showingVerses;
          renderButtons();
        })
      );
      bar.appendChild(
        makeBtn("Outro", "tag-outro", () => {
          formatSelectedSection(textarea, songId, "Outro");
          showingVerses = false;
          bar.classList.remove("visible");
          renderButtons();
        })
      );

      if (showingVerses) {
        const div = document.createElement("span");
        div.className = "sel-divider";
        bar.appendChild(div);

        [1, 2, 3, 4].forEach((n) => {
          bar.appendChild(
            makeBtn(String(n), "num", () => {
              formatSelectedSection(textarea, songId, `Verse ${n}`);
              showingVerses = false;
              bar.classList.remove("visible");
              renderButtons();
            })
          );
        });
      }
    }

    function updateVisibility() {
      const hasSelection =
        textarea.selectionStart !== textarea.selectionEnd &&
        textarea.value.slice(textarea.selectionStart, textarea.selectionEnd).trim().length > 0;
      bar.classList.toggle("visible", hasSelection);
      if (!hasSelection && showingVerses) {
        showingVerses = false;
        renderButtons();
      }
    }

    ["select", "mouseup", "keyup", "touchend", "pointerup"].forEach((evt) => {
      textarea.addEventListener(evt, updateVisibility);
    });
    textarea.addEventListener("blur", () => {
      // Allow click handlers inside bar to complete before hiding
      setTimeout(() => {
        if (document.activeElement !== textarea && !bar.contains(document.activeElement)) {
          showingVerses = false;
          bar.classList.remove("visible");
          renderButtons();
        }
      }, 150);
    });

    renderButtons();
    return bar;
  }

  function autoResize(textarea) {
    const sx = window.scrollX;
    const sy = window.scrollY;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(420, textarea.scrollHeight + 24)}px`;
    if (window.scrollX !== sx || window.scrollY !== sy) {
      window.scrollTo(sx, sy);
    }
  }

  function canFullscreen() {
    const el = document.documentElement;
    return Boolean(
      document.fullscreenEnabled !== false &&
        (el.requestFullscreen || el.webkitRequestFullscreen)
    );
  }

  function isBrowserFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function toggleFullscreen() {
    const el = document.documentElement;
    if (isBrowserFullscreen()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) Promise.resolve(exit.call(document)).catch(() => {});
    } else {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) Promise.resolve(req.call(el)).catch(() => {});
    }
  }

  function syncFullscreenButton() {
    const btn = appEl.querySelector(".fullscreen-btn");
    if (!btn) return;
    const active = isBrowserFullscreen();
    btn.textContent = active ? "✕ Exit" : "⛶ Fullscreen";
    btn.setAttribute("aria-label", active ? "Exit fullscreen" : "Enter fullscreen");
  }

  function renderSong(song) {
    stopCountdown();
    const contentExists = hasContent(song);
    document.title = `${song.id}. ${song.title}`;
    document.body.classList.add("song-mode");
    document.body.classList.toggle("editing", isEditing);
    appEl.innerHTML = "";

    const headerCard = document.createElement("header");
    headerCard.className = "song-topbar-card";

    const topbar = document.createElement("nav");
    topbar.className = "topbar";

    const back = document.createElement("a");
    back.className = "back-link";
    back.href = "#christmas";
    back.textContent = "← Songs";
    topbar.appendChild(back);

    const actions = document.createElement("div");
    actions.className = "topbar-actions";

    const txCtx = getTransposeContext(song);
    if (contentExists && !isEditing) {
      const txControl = document.createElement("div");
      txControl.className = "transpose-control";

      const txDown = document.createElement("button");
      txDown.type = "button";
      txDown.className = "transpose-btn";
      txDown.textContent = "♭";
      txDown.setAttribute("aria-label", "Transpose down");
      txDown.title = "Transpose down 1 semitone";
      txDown.addEventListener("click", () => setTranspose(song.id, txCtx.semitones - 1));

      const txKey = document.createElement("button");
      txKey.type = "button";
      txKey.className = txCtx.semitones !== 0 ? "transpose-key transposed" : "transpose-key";
      txKey.textContent = txCtx.currentKeyLabel;
      txKey.setAttribute("aria-label", `Key ${txCtx.currentKeyLabel} — click to reset`);
      txKey.title = txCtx.semitones !== 0 ? "Click to reset to original key" : "Original key";
      txKey.addEventListener("click", () => setTranspose(song.id, 0));

      const txUp = document.createElement("button");
      txUp.type = "button";
      txUp.className = "transpose-btn";
      txUp.textContent = "♯";
      txUp.setAttribute("aria-label", "Transpose up");
      txUp.title = "Transpose up 1 semitone";
      txUp.addEventListener("click", () => setTranspose(song.id, txCtx.semitones + 1));

      txControl.appendChild(txDown);
      txControl.appendChild(txKey);
      txControl.appendChild(txUp);
      actions.appendChild(txControl);
    }

    const zoomControl = document.createElement("div");
    zoomControl.className = "zoom-control";

    const zoomOutBtn = document.createElement("button");
    zoomOutBtn.type = "button";
    zoomOutBtn.className = "zoom-btn out";
    zoomOutBtn.textContent = "A−";
    zoomOutBtn.setAttribute("aria-label", "Zoom out");
    zoomOutBtn.disabled = zoomLevel <= ZOOM_MIN;
    zoomOutBtn.addEventListener("click", () => changeZoom(-ZOOM_STEP));

    const zoomInBtn = document.createElement("button");
    zoomInBtn.type = "button";
    zoomInBtn.className = "zoom-btn in";
    zoomInBtn.textContent = "A+";
    zoomInBtn.setAttribute("aria-label", "Zoom in");
    zoomInBtn.disabled = zoomLevel >= ZOOM_MAX;
    zoomInBtn.addEventListener("click", () => changeZoom(ZOOM_STEP));

    zoomControl.appendChild(zoomOutBtn);
    zoomControl.appendChild(zoomInBtn);
    actions.appendChild(zoomControl);

    if (false && canFullscreen()) {
      const fsBtn = document.createElement("button");
      fsBtn.type = "button";
      fsBtn.className = "fullscreen-btn";
      const active = isBrowserFullscreen();
      fsBtn.textContent = active ? "✕ Exit" : "⛶ Fullscreen";
      fsBtn.setAttribute("aria-label", active ? "Exit fullscreen" : "Enter fullscreen");
      fsBtn.addEventListener("click", toggleFullscreen);
      actions.appendChild(fsBtn);
    }

    if (!isViewOnly) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = isEditing ? "edit-btn active" : "edit-btn";
      editBtn.textContent = isEditing ? "Done" : "Edit";
      editBtn.addEventListener("click", () => {
        if (isEditing) {
          scheduleCloudPush(song.id, true);
          isEditing = false;
          render();
        } else {
          // Pull latest cloud edits right before entering Edit mode so nobody edits a stale copy
          const openEditor = () => {
            isEditing = true;
            render();
          };
          if (DB_URL) {
            Promise.race([
              pullFromCloud(),
              new Promise((resolve) => setTimeout(resolve, 900))
            ]).finally(openEditor);
          } else {
            openEditor();
          }
        }
      });
      actions.appendChild(editBtn);
    }

    topbar.appendChild(actions);

    headerCard.appendChild(topbar);

    const titleWrap = document.createElement("div");
    titleWrap.className = "song-header-compact";
    const titleParts = song.title.split(/\s+—\s+/);
    if (titleParts.length > 1) {
      const eyebrow = document.createElement("span");
      eyebrow.className = "song-eyebrow";
      eyebrow.textContent = `${song.id} · ${titleParts[0]}`;
      titleWrap.appendChild(eyebrow);

      const title = document.createElement("h1");
      title.className = "song-title";
      title.textContent = titleParts.slice(1).join(" — ");
      titleWrap.appendChild(title);
    } else {
      const title = document.createElement("h1");
      title.className = "song-title";
      title.textContent = `${song.id}. ${song.title}`;
      titleWrap.appendChild(title);
    }
    headerCard.appendChild(titleWrap);
    appEl.appendChild(headerCard);

    const article = document.createElement("article");
    article.className = "song-view";

    if (isEditing) {
      const hint = document.createElement("p");
      hint.className = "edit-hint";
      hint.textContent = "Select lines to format as Intro / Music / Chorus / Verse 1–4 · Space to move chords · Enter for spacing · Esc done";
      article.appendChild(hint);

      const textarea = document.createElement("textarea");
      textarea.className = "song-editor";
      enableTabIndent(textarea);
      textarea.spellcheck = false;
      textarea.value = songToRawText(song);
      textarea.placeholder = "Intro:\nE  B  A  E\n\nChorus\nE          B\nType lyrics here...";

      const selectionBar = createSelectionBar(textarea, song.id);
      article.appendChild(selectionBar);

      textarea.addEventListener("input", () => {
        saveRawText(song.id, textarea.value);
        autoResize(textarea);
      });

      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          scheduleCloudPush(song.id, true);
          isEditing = false;
          render();
        }
      });

      article.appendChild(textarea);
      appEl.appendChild(article);
      autoResize(textarea);
      textarea.focus();
      return;
    }

    if (!contentExists) {
      const empty = document.createElement("div");
      empty.className = "empty-song";
      empty.textContent = "No lyrics yet — click Edit to add lyrics and chords.";
      article.appendChild(empty);
      appEl.appendChild(article);
      return;
    }

    if (hasRawText(song)) {
      renderRawTextSong(article, savedEdits[song.id].rawText, txCtx);
    } else {
      renderStructuredSong(article, song, txCtx);
    }

    appEl.appendChild(article);
    appEl.appendChild(buildBibleVerseSection(`christmas_${song.id}`));
    appEl.appendChild(buildResourcesSection(`christmas_${song.id}`));
  }

  const CHOIR_MEMBERS = [
    {
      group: "Musicians",
      accent: "musician",
      members: [
        { name: "Suraj BK", role: "Acoustic Guitar" },
        { name: "Karan Luhar", role: "Drummer" },
        { name: "Rahel Machkoti", role: "Keyboard" },
        { name: "John Limbu", role: "Electric Guitarist" },
      ],
    },
    {
      group: "Vocals",
      accent: "vocal",
      members: [
        { name: "Angel Rai", role: "Vocals" },
        { name: "Ganga", role: "Vocals" },
        { name: "Glory", role: "Vocals" },
        { name: "Kriti Shrestha", role: "Vocals" },
        { name: "Sadikshya Rai", role: "Vocals" },
        { name: "Sapana Magar", role: "Vocals" },
        { name: "Sisam Shankhar", role: "Vocals" },
      ],
    },
  ];

  function renderMembers() {
    stopCountdown();
    document.title = "Members — Anugraha Choir";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner(`
      <a class="hero-nav-pill" href="#/">← Home</a>
    `);
    appEl.appendChild(hero);

    const header = document.createElement("header");
    header.className = "month-page-header";
    const totalCount = CHOIR_MEMBERS.reduce((sum, g) => sum + g.members.length, 0);
    header.innerHTML = `
      <h1 class="month-page-title">Choir Members</h1>
      <p class="home-kicker">Anugraha Choir · ${totalCount} Members</p>
    `;
    if (currentUser) {
      const userBar = document.createElement("div");
      userBar.className = "signed-in-bar";
      userBar.innerHTML = `
        <span>Signed in as <strong>${escapeHtml(currentUser.name)}</strong> (${escapeHtml(currentUser.role)})</span>
      `;
      const switchBtn = document.createElement("button");
      switchBtn.type = "button";
      switchBtn.className = "switch-user-btn";
      switchBtn.textContent = "Switch";
      switchBtn.addEventListener("click", () => {
        saveCurrentUser(null);
        render();
      });
      userBar.appendChild(switchBtn);
      header.appendChild(userBar);
    }
    appEl.appendChild(header);

    CHOIR_MEMBERS.forEach((section) => {
      const wrap = document.createElement("section");
      wrap.className = "members-section";

      const heading = document.createElement("h2");
      heading.className = "artist-group-heading";
      heading.textContent = `${section.group} (${section.members.length})`;
      wrap.appendChild(heading);

      const grid = document.createElement("div");
      grid.className = "members-grid";

      section.members.forEach((m) => {
        const initials = m.name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join("");
        const card = document.createElement("div");
        card.className = `member-card member-${section.accent}`;
        card.innerHTML = `
          <div class="member-avatar">${escapeHtml(initials)}</div>
          <div class="member-info">
            <div class="member-name">${escapeHtml(m.name)}</div>
            <div class="member-role">${escapeHtml(m.role)}</div>
          </div>
        `;
        grid.appendChild(card);
      });

      wrap.appendChild(grid);
      appEl.appendChild(wrap);
    });
  }

  function memberSlug(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
  }

  function detectNepalCarrier(digits) {
    if (/^(984|985|986|974|975|976)/.test(digits)) return "NTC";
    if (/^(980|981|982|970)/.test(digits)) return "Ncell";
    return "";
  }

  function normalizeNepalPhone(raw) {
    let d = String(raw || "").replace(/\D/g, "");
    if (d.startsWith("977") && d.length === 13) d = d.slice(3);
    return d;
  }

  async function fetchMemberAccounts() {
    if (!DB_URL) return {};
    try {
      const res = await fetch(`${DB_URL}/songs_edits/members.json`, { cache: "no-store" });
      if (!res.ok) return {};
      const data = await res.json();
      return data && typeof data === "object" ? data : {};
    } catch {
      return {};
    }
  }

  async function saveMemberAccount(slug, account) {
    if (!DB_URL) return false;
    try {
      const res = await fetch(`${DB_URL}/songs_edits/members/${encodeURIComponent(slug)}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(account),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  const PENDING_MEMBER_KEY = "anugraha_pending_member_v1";

  async function completeGoogleMemberSignIn(gUser, member, setStatus) {
    if (!gUser) return false;
    const email = (gUser.email || "").toLowerCase();
    const accounts = await fetchMemberAccounts();
    let targetMember = member;
    if (!targetMember) {
      const matched = Object.values(accounts).find(
        (acc) => acc && ((acc.uid && acc.uid === gUser.uid) || (acc.email && acc.email.toLowerCase() === email))
      );
      if (matched) {
        targetMember = { name: matched.name, role: matched.role, group: matched.group };
      } else {
        targetMember = {
          name: gUser.displayName || email.split("@")[0],
          role: "Choir Member",
          group: "Anugraha Choir",
        };
      }
    }
    const slug = memberSlug(targetMember.name);
    const existing = accounts[slug];
    if (existing && existing.email && existing.email.toLowerCase() !== email) {
      if (setStatus) setStatus(`${targetMember.name} is already linked to another Google account.`);
      return false;
    }
    const account = {
      slug,
      uid: gUser.uid,
      name: targetMember.name,
      role: targetMember.role,
      group: targetMember.group,
      email,
      photoURL: gUser.photoURL || (existing && existing.photoURL) || "",
      createdAt: (existing && existing.createdAt) || Date.now(),
      updatedAt: Date.now(),
    };
    await saveMemberAccount(slug, account);
    saveCurrentUser({
      slug: account.slug,
      uid: account.uid,
      name: account.name,
      role: account.role,
      group: account.group,
      email: account.email,
      photoURL: account.photoURL,
    });
    try { localStorage.removeItem(PENDING_MEMBER_KEY); } catch {}
    render();
    return true;
  }

  function renderLogin() {
    stopCountdown();
    document.title = "Sign In — Anugraha Choir";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner("");
    appEl.appendChild(hero);

    let selectedMember = null;

    const container = document.createElement("div");
    appEl.appendChild(container);

    function renderStep() {
      container.innerHTML = "";

      if (!selectedMember) {
        // Step 1: Show all choir members to pick from
        const header = document.createElement("header");
        header.className = "month-page-header";
        header.innerHTML = `
          <h1 class="month-page-title">Who are you?</h1>
          <p class="home-kicker">Select your name to continue with Google</p>
        `;
        container.appendChild(header);

        CHOIR_MEMBERS.forEach((section) => {
          const wrap = document.createElement("section");
          wrap.className = "members-section";

          const heading = document.createElement("h2");
          heading.className = "artist-group-heading";
          heading.textContent = `${section.group} (${section.members.length})`;
          wrap.appendChild(heading);

          const grid = document.createElement("div");
          grid.className = "members-grid";

          section.members.forEach((m) => {
            const initials = m.name
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0].toUpperCase())
              .join("");
            const card = document.createElement("button");
            card.type = "button";
            card.className = `member-card member-card-pick member-${section.accent}`;
            card.innerHTML = `
              <div class="member-avatar">${escapeHtml(initials)}</div>
              <div class="member-info">
                <div class="member-name">${escapeHtml(m.name)}</div>
                <div class="member-role">${escapeHtml(m.role)}</div>
              </div>
            `;
            card.addEventListener("click", () => {
              selectedMember = { ...m, group: section.group, accent: section.accent };
              renderStep();
            });
            grid.appendChild(card);
          });

          wrap.appendChild(grid);
          container.appendChild(wrap);
        });
        return;
      }

      // Step 2: Google Sign-In for the selected member
      const wrap = document.createElement("section");
      wrap.className = "login-wrap";
      wrap.innerHTML = `
        <div class="login-head">
          <h1 class="login-title">${escapeHtml(selectedMember.name)}</h1>
          <p class="login-sub">${escapeHtml(selectedMember.role)} · ${escapeHtml(selectedMember.group)}</p>
        </div>
      `;

      const card = document.createElement("div");
      card.className = "login-card";

      const googleBtn = document.createElement("button");
      googleBtn.type = "button";
      googleBtn.className = "google-signin-btn";
      googleBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
        </svg>
        <span>Continue with Google</span>
      `;
      card.appendChild(googleBtn);

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "login-back-btn";
      backBtn.textContent = "← Choose a different member";
      backBtn.addEventListener("click", () => {
        selectedMember = null;
        renderStep();
      });
      card.appendChild(backBtn);

      const statusEl = document.createElement("div");
      statusEl.className = "login-status";
      card.appendChild(statusEl);
      wrap.appendChild(card);
      container.appendChild(wrap);

      const setStatus = (msg, isError = true) => {
        statusEl.textContent = msg;
        statusEl.className = isError ? "login-status error" : "login-status ok";
      };

      googleBtn.addEventListener("click", async () => {
        if (typeof firebase === "undefined" || !window.SYNC_CONFIG?.firebaseConfig) {
          setStatus("Google Sign-In is still loading — please try again.");
          return;
        }
        try {
          if (!firebase.apps.length) {
            firebase.initializeApp(window.SYNC_CONFIG.firebaseConfig);
          }
          const provider = new firebase.auth.GoogleAuthProvider();
          const isStandalone =
            (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
            window.navigator.standalone === true;
          const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");

          if (isMobile || isStandalone) {
            setStatus("Redirecting to Google Sign-In...", false);
            try {
              localStorage.setItem(PENDING_MEMBER_KEY, JSON.stringify(selectedMember));
            } catch {}
            await firebase.auth().signInWithRedirect(provider);
            return;
          }

          setStatus("Opening Google Sign-In...", false);
          const result = await firebase.auth().signInWithPopup(provider);
          await completeGoogleMemberSignIn(result.user, selectedMember, setStatus);
        } catch (err) {
          const code = err && err.code ? err.code : "";
          if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
            setStatus("Redirecting to Google Sign-In...", false);
            try {
              localStorage.setItem(PENDING_MEMBER_KEY, JSON.stringify(selectedMember));
              const provider = new firebase.auth.GoogleAuthProvider();
              await firebase.auth().signInWithRedirect(provider);
            } catch (e2) {
              setStatus(e2?.message || "Google Sign-In failed. Please try again.");
            }
          } else if (code === "auth/operation-not-allowed") {
            setStatus("Enable Google Sign-In in Firebase Console → Authentication → Sign-in method first.");
          } else if (code === "auth/popup-closed-by-user") {
            setStatus("");
          } else {
            setStatus(err?.message || "Google Sign-In failed. Please try again.");
          }
        }
      });
    }

    renderStep();
  }

  function renderContribute() {
    stopCountdown();
    document.title = "Contribute — Anugraha Choir";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner(`
      <a class="hero-nav-pill" href="#library">Library</a>
      <a class="hero-nav-pill" href="#/">← Home</a>
    `);
    appEl.appendChild(hero);

    const who = currentUser && currentUser.name ? currentUser.name : "Choir Member";
    const header = document.createElement("header");
    header.className = "home-header";
    header.innerHTML = `
      <h2 class="month-page-title">Contribute a Song</h2>
      <span class="home-kicker">Saved to Other / Special Database · by ${escapeHtml(who)}</span>
    `;
    appEl.appendChild(header);

    const panelWrap = document.createElement("div");
    panelWrap.className = "add-song-panel";

    const form = document.createElement("form");
    form.className = "add-song-form";

    let selectedCategory = "special";
    const catRow = document.createElement("div");
    catRow.className = "cat-picker";
    catRow.setAttribute("role", "radiogroup");
    catRow.setAttribute("aria-label", "Song category");

    const catBtns = SONG_CATEGORIES.map((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-pill cat-${cat.id}${cat.id === selectedCategory ? " selected" : ""}`;
      btn.textContent = cat.label;
      btn.setAttribute("aria-pressed", String(cat.id === selectedCategory));
      btn.addEventListener("click", () => {
        selectCategory(cat.id);
      });
      catRow.appendChild(btn);
      return btn;
    });

    const metaRow = document.createElement("div");
    metaRow.className = "add-song-meta-row";

    const leftGroup = document.createElement("label");
    leftGroup.className = "field-group field-left";
    const leftLabelEl = document.createElement("span");
    leftLabelEl.className = "field-label";
    const numInput = document.createElement("input");
    numInput.type = "text";
    numInput.className = "add-song-input";
    numInput.autocomplete = "off";
    attachArtistSuggestions(numInput);
    leftGroup.appendChild(leftLabelEl);
    leftGroup.appendChild(numInput);

    const rightGroup = document.createElement("label");
    rightGroup.className = "field-group field-right";
    const rightLabelEl = document.createElement("span");
    rightLabelEl.className = "field-label";
    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.className = "add-song-input";
    titleInput.required = true;
    titleInput.autocomplete = "off";
    rightGroup.appendChild(rightLabelEl);
    rightGroup.appendChild(titleInput);

    metaRow.appendChild(leftGroup);
    metaRow.appendChild(rightGroup);

    const syncAddLabels = (catId) => {
      const cfg = getCategoryFieldLabels(catId);
      leftLabelEl.textContent = cfg.leftLabel;
      numInput.placeholder = cfg.leftPh;
      numInput.inputMode = cfg.isArtist ? "text" : "numeric";
      leftGroup.classList.toggle("is-artist", cfg.isArtist);
      rightLabelEl.textContent = cfg.rightLabel;
      titleInput.placeholder = cfg.rightPh;
    };

    const selectCategory = (catId) => {
      selectedCategory = catId;
      catBtns.forEach((b, i) => {
        const active = SONG_CATEGORIES[i].id === selectedCategory;
        b.classList.toggle("selected", active);
        b.setAttribute("aria-pressed", String(active));
      });
      syncAddLabels(catId);
    };
    syncAddLabels(selectedCategory);

    const scanRow = document.createElement("div");
    scanRow.className = "scan-row";

    const scanInput = document.createElement("input");
    scanInput.type = "file";
    scanInput.accept = "image/*";
    scanInput.className = "scan-file-input";

    const scanBtn = document.createElement("button");
    scanBtn.type = "button";
    scanBtn.className = "scan-photo-btn";
    scanBtn.textContent = "📷 Scan Lyrics & Chords from Photo";

    const scanStatus = document.createElement("span");
    scanStatus.className = "scan-status";

    scanBtn.addEventListener("click", () => scanInput.click());

    scanInput.addEventListener("change", async () => {
      const file = scanInput.files && scanInput.files[0];
      if (!file) return;
      scanBtn.disabled = true;
      scanBtn.textContent = "Scanning...";
      scanStatus.textContent = "Loading Nepali + English scanner...";

      try {
        const Tesseract = await loadTesseract();
        const result = await Tesseract.recognize(file, "eng+nep", {
          logger: (m) => {
            if (m.status === "recognizing text" && typeof m.progress === "number") {
              scanStatus.textContent = `Reading photo... ${Math.round(m.progress * 100)}%`;
            } else if (m.status) {
              scanStatus.textContent = "Preparing scanner...";
            }
          }
        });
        const raw = String((result && result.data && result.data.text) || "")
          .replace(/\r\n/g, "\n")
          .trim();

        if (!raw) {
          scanStatus.textContent = "No text detected. Try a clearer photo.";
        } else {
          const lines = raw.split("\n").map((l) => l.trimEnd());
          const firstNonEmpty = lines.find((l) => l.trim().length > 0) || "";
          if (!titleInput.value.trim() && firstNonEmpty) {
            titleInput.value = firstNonEmpty.slice(0, 80);
          }
          lyricsInput.value = lyricsInput.value.trim()
            ? `${lyricsInput.value.trim()}\n\n${raw}`
            : raw;
          scanStatus.textContent = "Scanned! Review chords & lyrics, then tap Save Song.";
        }
      } catch (err) {
        scanStatus.textContent = (err && err.message) || "Scan failed. Please try again.";
      } finally {
        scanBtn.disabled = false;
        scanBtn.textContent = "📷 Scan Lyrics & Chords from Photo";
        scanInput.value = "";
      }
    });

    scanRow.appendChild(scanInput);
    scanRow.appendChild(scanBtn);
    scanRow.appendChild(scanStatus);

    const lyricsInput = document.createElement("textarea");
    lyricsInput.className = "add-song-textarea";
    lyricsInput.placeholder = "Write lyrics & chords in English or नेपाली...\n\nVerse 1\nG          D\nType lyrics here...\n\nChorus\nC          G\nType chorus here...";
    lyricsInput.rows = 10;
    lyricsInput.required = true;
    lyricsInput.spellcheck = false;
    lyricsInput.setAttribute("autocomplete", "off");
    lyricsInput.setAttribute("autocorrect", "off");
    lyricsInput.setAttribute("autocapitalize", "off");
    lyricsInput.setAttribute("data-gramm", "false");
    lyricsInput.setAttribute("data-gramm_editor", "false");
    lyricsInput.setAttribute("data-enable-grammarly", "false");
    lyricsInput.setAttribute("data-lt-active", "false");
    lyricsInput.wrap = "off";
    enableTabIndent(lyricsInput);

    const tagRow = document.createElement("div");
    tagRow.className = "add-song-tags";
    tagRow.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin:8px 0";
    ["Intro", "Verse 1", "Verse 2", "Pre-Chorus", "Chorus", "Bridge", "Interlude", "Outro"].forEach((name) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cat-pill";
      b.textContent = `+ ${name}`;
      b.addEventListener("click", () => {
        const v = lyricsInput.value;
        const pos = lyricsInput.selectionStart == null ? v.length : lyricsInput.selectionStart;
        const before = v.slice(0, pos);
        const lead = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
        const ins = `${lead}${name}\n`;
        lyricsInput.value = before + ins + v.slice(pos);
        const np = before.length + ins.length;
        lyricsInput.focus();
        lyricsInput.setSelectionRange(np, np);
      });
      tagRow.appendChild(b);
    });

    const actionsRow = document.createElement("div");
    actionsRow.className = "add-song-actions";

    const statusMsg = document.createElement("span");
    statusMsg.className = "add-song-status";

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "add-song-submit";
    saveBtn.textContent = "Save to Database";

    actionsRow.appendChild(statusMsg);
    actionsRow.appendChild(saveBtn);

    form.appendChild(catRow);
    form.appendChild(scanRow);
    form.appendChild(metaRow);
    form.appendChild(tagRow);
    form.appendChild(lyricsInput);
    form.appendChild(actionsRow);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      const rawText = lyricsInput.value.replace(/\r\n/g, "\n").trim();
      const isArtistMode = selectedCategory === "special";
      const parsedNum = isArtistMode ? null : parseSongNumber(numInput.value);
      const artistName = isArtistMode ? numInput.value.trim() : "";
      if (!title || !rawText) return;

      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";
      statusMsg.textContent = "";

      const songId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const song = {
        id: songId,
        category: selectedCategory,
        songNumber: parsedNum,
        artist: artistName || undefined,
        title,
        rawText,
        contributedBy: who,
        contributedEmail: (currentUser && currentUser.email) || undefined,
        updatedAt: Date.now()
      };

      const ok = await saveLibrarySongToCloud(selectedCategory, song);
      if (!ok && DB_URL) {
        statusMsg.textContent = "Saved locally (offline — will sync when online)";
      }
      activeLibraryCategory = selectedCategory;
      window.location.hash = `#libsong-${selectedCategory}/${song.id}`;
    });

    panelWrap.appendChild(form);
    appEl.appendChild(panelWrap);
    titleInput.focus();
  }

  function renderProfile() {
    stopCountdown();
    document.title = "Profile — Anugraha Choir";
    document.body.classList.remove("editing", "song-mode");
    appEl.innerHTML = "";

    const hero = buildHeroBanner(`
      <a class="hero-nav-pill" href="#/">← Home</a>
    `);
    appEl.appendChild(hero);

    const header = document.createElement("header");
    header.className = "month-page-header";
    header.innerHTML = `
      <h1 class="month-page-title">My Profile</h1>
      <p class="home-kicker">Anugraha Choir · Account</p>
    `;
    appEl.appendChild(header);

    const u = currentUser || {};
    const initials = String(u.name || "A")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");

    const card = document.createElement("section");
    card.className = "profile-card";

    const avatarHtml = u.photoURL
      ? `<img class="profile-avatar-img" src="${escapeHtml(u.photoURL)}" alt="${escapeHtml(u.name || "Profile")}" referrerpolicy="no-referrer" />`
      : `<div class="profile-avatar-fallback">${escapeHtml(initials)}</div>`;

    card.innerHTML = `
      <div class="profile-top">
        <div class="profile-avatar">${avatarHtml}</div>
        <div class="profile-identity">
          <h2 class="profile-name">${escapeHtml(u.name || "Choir Member")}</h2>
          ${u.email ? `<p class="profile-email">${escapeHtml(u.email)}</p>` : ""}
          <div class="profile-badges">
            <span class="profile-badge">${escapeHtml(u.role || "Choir Member")}</span>
            <span class="profile-badge secondary">${escapeHtml(u.group || "Anugraha Choir")}</span>
          </div>
        </div>
      </div>
      <div class="profile-details">
        <div class="profile-row">
          <span class="profile-label">Account Type</span>
          <span class="profile-value">Google Account</span>
        </div>
        ${
          u.email
            ? `<div class="profile-row">
                <span class="profile-label">Email</span>
                <span class="profile-value">${escapeHtml(u.email)}</span>
              </div>`
            : ""
        }
      </div>
    `;

    const actions = document.createElement("div");
    actions.className = "profile-actions";
    const signOutBtn = document.createElement("button");
    signOutBtn.type = "button";
    signOutBtn.className = "profile-signout-btn";
    signOutBtn.textContent = "Sign Out";
    signOutBtn.addEventListener("click", async () => {
      try {
        if (typeof firebase !== "undefined" && firebase.apps && firebase.apps.length) {
          await firebase.auth().signOut();
        }
      } catch {}
      saveCurrentUser(null);
      if (window.location.hash) window.location.hash = "";
      render();
    });
    actions.appendChild(signOutBtn);
    card.appendChild(actions);

    appEl.appendChild(card);
  }

  function render() {
    if (!currentUser) {
      renderLogin();
      return;
    }
    if (activeView === "home") {
      renderHome();
    } else if (activeView === "members") {
      renderMembers();
    } else if (activeView === "profile") {
      renderProfile();
    } else if (activeView === "contribute") {
      renderContribute();
    } else if (activeView === "month") {
      const month = findMonthByNum(activeMonthNum);
      if (month) {
        renderMonth(month);
      } else {
        activeView = "home";
        activeMonthNum = null;
        renderHome();
      }
    } else if (activeView === "saturday") {
      const info = findSaturdayByKey(activeSaturdayKey);
      if (info) {
        renderSaturday(info);
      } else {
        activeView = "home";
        activeSaturdayKey = null;
        renderHome();
      }
    } else if (activeView === "wsong" && activeWeeklySongRef) {
      const song = getWeeklySong(activeWeeklySongRef.dateKey, activeWeeklySongRef.songId);
      if (song) {
        renderWeeklySong(activeWeeklySongRef.dateKey, song);
      } else {
        activeView = "saturday";
        activeSaturdayKey = activeWeeklySongRef.dateKey;
        activeWeeklySongRef = null;
        render();
      }
    } else if (activeView === "library") {
      renderLibrary();
    } else if (activeView === "libsong" && activeLibrarySongRef) {
      const song = getLibrarySong(activeLibrarySongRef.category, activeLibrarySongRef.songId);
      if (song) {
        renderLibrarySong(activeLibrarySongRef.category, song);
      } else {
        activeView = "library";
        activeLibrarySongRef = null;
        renderLibrary();
      }
    } else if (activeView === "christmas") {
      renderList();
    } else if (activeView === "song" && activeSongId !== null) {
      const song = getSong(activeSongId);
      if (song) {
        renderSong(song);
      } else {
        activeView = "christmas";
        activeSongId = null;
        renderList();
      }
    } else {
      activeView = "home";
      renderHome();
    }
  }

  function syncFromHash() {
    const hash = window.location.hash || "";
    const songId = parseSongIdFromHash();
    const monthMatch = hash.match(/^#month-(\d+)$/);
    const satMatch = hash.match(/^#saturday-(\d{4}-\d{2}-\d{2})$/);
    const wsongMatch = hash.match(/^#wsong-(\d{4}-\d{2}-\d{2})\/([^/]+)$/);
    const libSongMatch = hash.match(/^#libsong-([^/]+)\/([^/]+)$/);

    let nextView = "home";
    let nextMonthNum = null;
    let nextSongId = null;
    let nextSatKey = null;
    let nextWeeklyRef = null;
    let nextLibRef = null;

    if (songId !== null) {
      nextView = "song";
      nextSongId = songId;
    } else if (wsongMatch && findSaturdayByKey(wsongMatch[1])) {
      nextView = "wsong";
      nextSatKey = wsongMatch[1];
      nextWeeklyRef = { dateKey: wsongMatch[1], songId: wsongMatch[2] };
    } else if (libSongMatch) {
      nextView = "libsong";
      nextLibRef = { category: libSongMatch[1], songId: libSongMatch[2] };
      activeLibraryCategory = libSongMatch[1];
    } else if (hash === "#members") {
      nextView = "members";
    } else if (hash === "#profile") {
      nextView = "profile";
    } else if (hash === "#contribute") {
      nextView = "contribute";
    } else if (hash === "#library") {
      nextView = "library";
    } else if (satMatch && findSaturdayByKey(satMatch[1])) {
      nextView = "saturday";
      nextSatKey = satMatch[1];
    } else if (monthMatch && findMonthByNum(Number(monthMatch[1]))) {
      nextView = "month";
      nextMonthNum = Number(monthMatch[1]);
    } else if (hash === "#christmas") {
      nextView = "christmas";
    }

    const prevWeeklyKey = activeWeeklySongRef
      ? `${activeWeeklySongRef.dateKey}/${activeWeeklySongRef.songId}`
      : "";
    const nextWeeklyKey = nextWeeklyRef
      ? `${nextWeeklyRef.dateKey}/${nextWeeklyRef.songId}`
      : "";
    const prevLibKey = activeLibrarySongRef
      ? `${activeLibrarySongRef.category}/${activeLibrarySongRef.songId}`
      : "";
    const nextLibKey = nextLibRef
      ? `${nextLibRef.category}/${nextLibRef.songId}`
      : "";

    if (
      nextView !== activeView ||
      nextMonthNum !== activeMonthNum ||
      nextSongId !== activeSongId ||
      nextSatKey !== activeSaturdayKey ||
      nextWeeklyKey !== prevWeeklyKey ||
      nextLibKey !== prevLibKey
    ) {
      activeView = nextView;
      activeMonthNum = nextMonthNum;
      activeSongId = nextSongId;
      activeSaturdayKey = nextSatKey;
      activeWeeklySongRef = nextWeeklyRef;
      activeLibrarySongRef = nextLibRef;
      isAddingWeeklySong = false;
      isEditing = false;
      openStatusMenuId = null;
      window.scrollTo(0, 0);
    }
    render();
  }

  window.addEventListener("hashchange", syncFromHash);
  document.addEventListener("click", () => {
    if (openStatusMenuId !== null) {
      openStatusMenuId = null;
      if (activeView === "christmas") renderList();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openStatusMenuId !== null) {
      openStatusMenuId = null;
      if (activeView === "christmas") renderList();
    }
  });
  document.addEventListener("fullscreenchange", syncFullscreenButton);
  document.addEventListener("webkitfullscreenchange", syncFullscreenButton);
  const refreshSync = () => {
    if (!DB_URL || document.hidden || isEditing) return;
    pullFromCloud();
    pullStatusesFromCloud();
    if (!eventSource || eventSource.readyState === EventSource.CLOSED) {
      connectLiveSync();
    }
    if (!statusEventSource || statusEventSource.readyState === EventSource.CLOSED) {
      connectStatusLiveSync();
    }
  };

  document.addEventListener("visibilitychange", refreshSync);
  window.addEventListener("focus", refreshSync);
  window.addEventListener("online", refreshSync);
  applyZoom();
  syncFromHash();

  // Complete mobile/PWA Google Sign-In redirect if returning from Google
  if (typeof firebase !== "undefined" && window.SYNC_CONFIG?.firebaseConfig) {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.SYNC_CONFIG.firebaseConfig);
      }
      firebase
        .auth()
        .getRedirectResult()
        .then(async (result) => {
          if (result && result.user) {
            let pending = null;
            try {
              const raw = localStorage.getItem(PENDING_MEMBER_KEY);
              if (raw) pending = JSON.parse(raw);
            } catch {}
            await completeGoogleMemberSignIn(result.user, pending, null);
          }
        })
        .catch(() => {});
    } catch {}
  }
  if (DB_URL) {
    pullFromCloud().finally(() => connectLiveSync());
    pullStatusesFromCloud().finally(() => connectStatusLiveSync());
    // Polling fallback for mobile networks/tabs where SSE quietly drops
    setInterval(refreshSync, 8000);
  }
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
})();
