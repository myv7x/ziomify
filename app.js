"use strict";

const STARTER_TRACKS = [
  {
    id: "yt-jfKfPfyJRdk",
    videoId: "jfKfPfyJRdk",
    title: "lofi hip hop radio - beats to relax/study to",
    artist: "Lofi Girl",
    album: "Lofi Girl Radio",
    durationSec: 0,
    coverUrl: "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg",
    source: "starter",
  },
  {
    id: "yt-4xDzrJKXOOY",
    videoId: "4xDzrJKXOOY",
    title: "synthwave radio - chill synth / retro beats",
    artist: "Lofi Girl Synthwave",
    album: "Synthwave Sessions",
    durationSec: 0,
    coverUrl: "https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg",
    source: "starter",
  },
  {
    id: "yt-36YnV9STBqc",
    videoId: "36YnV9STBqc",
    title: "The Good Life Radio • 24/7 Live Radio",
    artist: "Sensual Musique",
    album: "Deep & Tropical House",
    durationSec: 0,
    coverUrl: "https://i.ytimg.com/vi/36YnV9STBqc/hqdefault.jpg",
    source: "starter",
  },
  {
    id: "yt-DWcJFNfaw9c",
    videoId: "DWcJFNfaw9c",
    title: "Late Night Vibes — Ambient Chillstep",
    artist: "Lofi & Chill",
    album: "Midnight Glass",
    durationSec: 3600,
    coverUrl: "https://i.ytimg.com/vi/DWcJFNfaw9c/hqdefault.jpg",
    source: "starter",
  },
  {
    id: "yt-n61ULEU7CO0",
    videoId: "n61ULEU7CO0",
    title: "Best of Lofi Hip Hop 2021 — Study & Focus",
    artist: "Lofi Girl",
    album: "Yearbook Mix",
    durationSec: 3720,
    coverUrl: "https://i.ytimg.com/vi/n61ULEU7CO0/hqdefault.jpg",
    source: "starter",
  },
  {
    id: "yt-lTRiuFIWV54",
    videoId: "lTRiuFIWV54",
    title: "1 A.M Study Session",
    artist: "Lofi Girl",
    album: "1 A.M. Sessions",
    durationSec: 3660,
    coverUrl: "https://i.ytimg.com/vi/lTRiuFIWV54/hqdefault.jpg",
    source: "starter",
  },
];

const STARTER_PLAYLISTS = [
  {
    id: "pl-midnight-glass",
    name: "Midnight Glass Mix",
    description: "Ambient, chillstep, and late-night focus streams.",
    coverUrl: "https://i.ytimg.com/vi/lTRiuFIWV54/hqdefault.jpg",
    source: "local",
    tracks: STARTER_TRACKS.slice(0, 4),
    createdAt: 1,
  },
  {
    id: "pl-synth-focus",
    name: "Synth & Deep Focus",
    description: "Continuous full-length mixes for coding, design, and late-night sessions.",
    coverUrl: "https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg",
    source: "local",
    tracks: [STARTER_TRACKS[1], STARTER_TRACKS[2], STARTER_TRACKS[4], STARTER_TRACKS[5]],
    createdAt: 2,
  },
];

const STORAGE_KEY = "ziomify-static-v1";

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const saved = loadSaved();

const state = {
  playlists: Array.isArray(saved.playlists) ? saved.playlists : STARTER_PLAYLISTS,
  likedTracks: Array.isArray(saved.likedTracks) ? saved.likedTracks : [STARTER_TRACKS[0], STARTER_TRACKS[3]],
  recentTracks: Array.isArray(saved.recentTracks) ? saved.recentTracks : STARTER_TRACKS.slice(0, 6),
  queue: STARTER_TRACKS,
  currentIndex: 0,
  currentTrack: STARTER_TRACKS[0],
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: typeof saved.volume === "number" ? saved.volume : 85,
  shuffle: Boolean(saved.shuffle),
  repeat: saved.repeat || "off",
  activeView: "home",
  activePlaylistId: null,
  libraryFilter: "all",
  nowPlayingOpen: false,
  queueOpen: false,
  theme: saved.theme || "liquid-glass",
  displayName: saved.displayName || "Ziomify Listener",
  lyricOffsetSec: typeof saved.lyricOffsetSec === "number" ? saved.lyricOffsetSec : 0,
  ytApiKey: saved.ytApiKey || "",
  spotifyClientId: saved.spotifyClientId || "",
  spotifyToken: saved.spotifyToken || "",
  searchQuery: "",
  searchResults: STARTER_TRACKS,
  searchMode: "starter",
  searchError: "",
  importMsg: "",
  importErr: "",
  lyricsSynced: [],
  lyricsPlain: null,
  lyricsLoading: false,
  activeLineIdx: -1,
  lastLyricsTrackId: null,
};

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        playlists: state.playlists,
        likedTracks: state.likedTracks,
        recentTracks: state.recentTracks,
        volume: state.volume,
        shuffle: state.shuffle,
        repeat: state.repeat,
        theme: state.theme,
        displayName: state.displayName,
        lyricOffsetSec: state.lyricOffsetSec,
        ytApiKey: state.ytApiKey,
        spotifyClientId: state.spotifyClientId,
        spotifyToken: state.spotifyToken,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

const $ = (id) => document.getElementById(id);

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function extractYouTubeVideoId(input) {
  const trimmed = (input || "").trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "").slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const v = u.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  } catch {
    return null;
  }
  return null;
}

function parseIsoDuration(iso) {
  if (!iso) return 0;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

// YouTube IFrame Audio Engine
let ytPlayer = null;
let ytReady = false;
let lastLoadedVideoId = null;

window.onYouTubeIframeAPIReady = function () {
  const initId = state.currentTrack?.videoId || "jfKfPfyJRdk";
  lastLoadedVideoId = initId;
  ytPlayer = new window.YT.Player("yt-player-mount", {
    width: 200,
    height: 200,
    videoId: initId,
    playerVars: { autoplay: 0, controls: 0, rel: 0, playsinline: 1 },
    events: {
      onReady: (e) => {
        ytReady = true;
        e.target.setVolume(state.volume);
        if (state.isPlaying) e.target.playVideo();
      },
      onStateChange: (e) => {
        if (e.data === 1) {
          state.isPlaying = true;
          updatePlayerBars();
        } else if (e.data === 2) {
          state.isPlaying = false;
          updatePlayerBars();
        } else if (e.data === 0) {
          playNext();
        }
      },
      onError: () => playNext(),
    },
  });
};

(function loadYTApi() {
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.body.appendChild(s);
})();

setInterval(() => {
  if (!ytReady || !ytPlayer) return;
  const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
  const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
  state.currentTime = cur || 0;
  state.duration = dur || 0;
  updateProgressUI();
  updateActiveLyricLine();
}, 200);

function syncPlayerPlayback() {
  if (!ytReady || !ytPlayer || !state.currentTrack?.videoId) return;
  if (lastLoadedVideoId !== state.currentTrack.videoId) {
    lastLoadedVideoId = state.currentTrack.videoId;
    if (state.isPlaying) ytPlayer.loadVideoById(state.currentTrack.videoId);
    else ytPlayer.cueVideoById(state.currentTrack.videoId);
  } else {
    if (state.isPlaying) ytPlayer.playVideo();
    else ytPlayer.pauseVideo();
  }
}

function playTrack(track, list) {
  if (Array.isArray(list) && list.length > 0) state.queue = list;
  else if (!state.queue.some((t) => t.id === track.id)) state.queue = [track, ...state.queue];

  const idx = state.queue.findIndex((t) => t.id === track.id);
  state.currentIndex = idx >= 0 ? idx : 0;
  state.currentTrack = track;
  state.isPlaying = true;
  state.currentTime = 0;
  state.recentTracks = [track, ...state.recentTracks.filter((t) => t.id !== track.id)].slice(0, 12);
  saveState();
  syncPlayerPlayback();
  updatePlayerBars();
  if (state.nowPlayingOpen) loadLyricsForCurrent();
  renderMain();
}

function togglePlay() {
  state.isPlaying = !state.isPlaying;
  syncPlayerPlayback();
  updatePlayerBars();
}

function playNext() {
  if (!state.queue.length) return;
  if (state.repeat === "one") {
    if (ytReady && ytPlayer) ytPlayer.seekTo(0, true);
    state.currentTime = 0;
    state.isPlaying = true;
    syncPlayerPlayback();
    return;
  }
  let nextIdx = state.currentIndex + 1;
  if (state.shuffle && state.queue.length > 1) {
    do {
      nextIdx = Math.floor(Math.random() * state.queue.length);
    } while (nextIdx === state.currentIndex);
  } else if (nextIdx >= state.queue.length) {
    if (state.repeat === "all") nextIdx = 0;
    else {
      state.isPlaying = false;
      syncPlayerPlayback();
      updatePlayerBars();
      return;
    }
  }
  playTrack(state.queue[nextIdx], state.queue);
}

function playPrev() {
  if (!state.queue.length) return;
  if (state.currentTime > 3 && ytReady && ytPlayer) {
    ytPlayer.seekTo(0, true);
    state.currentTime = 0;
    return;
  }
  const prevIdx = state.currentIndex > 0 ? state.currentIndex - 1 : state.queue.length - 1;
  playTrack(state.queue[prevIdx], state.queue);
}

function toggleLike(track) {
  const exists = state.likedTracks.some((t) => t.id === track.id);
  state.likedTracks = exists
    ? state.likedTracks.filter((t) => t.id !== track.id)
    : [track, ...state.likedTracks];
  saveState();
  updatePlayerBars();
  renderNav();
  renderMain();
}

function seekTo(sec) {
  state.currentTime = sec;
  if (ytReady && ytPlayer) ytPlayer.seekTo(sec, true);
  updateProgressUI();
  updateActiveLyricLine();
}

// Search & Services
async function searchMusic(q) {
  const query = q.trim();
  state.searchQuery = q;
  state.searchError = "";
  if (!query) {
    state.searchResults = STARTER_TRACKS;
    state.searchMode = "starter";
    renderMain();
    return;
  }

  const directId = extractYouTubeVideoId(query);
  if (directId) {
    try {
      const r = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${directId}`)}`);
      const d = r.ok ? await r.json() : {};
      state.searchResults = [{
        id: `yt-${directId}`,
        videoId: directId,
        title: d.title || `Track (${directId})`,
        artist: d.author_name || "YouTube Music",
        album: "YouTube",
        durationSec: 0,
        coverUrl: `https://i.ytimg.com/vi/${directId}/hqdefault.jpg`,
        source: "youtube",
      }];
      state.searchMode = "oembed";
      renderMain();
      return;
    } catch {
      // ignore
    }
  }

  if (!state.ytApiKey.trim()) {
    const low = query.toLowerCase();
    state.searchResults = STARTER_TRACKS.filter(
      (t) => t.title.toLowerCase().includes(low) || t.artist.toLowerCase().includes(low)
    );
    state.searchMode = "no-key";
    renderMain();
    return;
  }

  try {
    const sUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    sUrl.searchParams.set("part", "snippet");
    sUrl.searchParams.set("type", "video");
    sUrl.searchParams.set("videoCategoryId", "10");
    sUrl.searchParams.set("videoEmbeddable", "true");
    sUrl.searchParams.set("maxResults", "15");
    sUrl.searchParams.set("q", query);
    sUrl.searchParams.set("key", state.ytApiKey.trim());

    const sRes = await fetch(sUrl.toString());
    if (!sRes.ok) {
      state.searchError = `YouTube API error (${sRes.status}). Check your key in Profile.`;
      renderMain();
      return;
    }
    const sJson = await sRes.json();
    const ids = (sJson.items || []).map((i) => i.id?.videoId).filter(Boolean);
    if (!ids.length) {
      state.searchResults = [];
      state.searchMode = "youtube-api";
      renderMain();
      return;
    }

    const vUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    vUrl.searchParams.set("part", "snippet,contentDetails,status");
    vUrl.searchParams.set("id", ids.join(","));
    vUrl.searchParams.set("key", state.ytApiKey.trim());
    const vRes = await fetch(vUrl.toString());
    const vJson = vRes.ok ? await vRes.json() : { items: [] };

    state.searchResults = (vJson.items || [])
      .filter((v) => v.status?.embeddable !== false)
      .map((v) => ({
        id: `yt-${v.id}`,
        videoId: v.id,
        title: v.snippet?.title || "Untitled",
        artist: (v.snippet?.channelTitle || "YouTube Music").replace(/ - Topic$/, ""),
        album: "YouTube Music",
        durationSec: parseIsoDuration(v.contentDetails?.duration),
        coverUrl: v.snippet?.thumbnails?.high?.url || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
        source: "youtube",
      }));
    state.searchMode = "youtube-api";
  } catch {
    state.searchError = "Network error while searching music.";
  }
  renderMain();
}

// Synced Lyrics (LRCLib)
function parseLrc(lrc) {
  const out = [];
  for (const raw of lrc.split(/\r?\n/)) {
    const tags = [...raw.matchAll(/\[(\d{1,2}):(\d{2}(?:\.\d+)?)\]/g)];
    if (!tags.length) continue;
    const text = raw.replace(/\[(\d{1,2}):(\d{2}(?:\.\d+)?)\]/g, "").trim();
    if (!text) continue;
    for (const m of tags) {
      out.push({ timeSec: Number(m[1]) * 60 + Number(m[2]), text });
    }
  }
  return out.sort((a, b) => a.timeSec - b.timeSec);
}

function cleanTrackMeta(rawTitle, rawArtist) {
  let title = (rawTitle || "")
    .replace(/\((official\s*(music\s*)?(video|audio|lyric\s*video|visualizer)|lyrics?|audio|hd|hq|4k)\)/gi, "")
    .replace(/\[(official\s*(music\s*)?(video|audio|lyric\s*video|visualizer)|lyrics?|audio|hd|hq|4k)\]/gi, "")
    .replace(/\b(official\s*(music\s*)?(video|audio)|lyric\s*video)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  let artist = (rawArtist || "").replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").trim();
  if (title.includes(" - ")) {
    const [left, ...rest] = title.split(" - ");
    const right = rest.join(" - ").trim();
    if (left.trim() && right && (!artist || artist.toLowerCase() === "youtube music" || artist.toLowerCase().includes(left.trim().toLowerCase()))) {
      artist = left.trim();
      title = right;
    }
  }
  title = title.replace(/\s*\((feat\.|ft\.|with)\s+[^)]+\)/gi, "").trim();
  return { title, artist };
}

async function loadLyricsForCurrent() {
  const t = state.currentTrack;
  if (!t) return;
  if (state.lastLyricsTrackId === t.id && (state.lyricsSynced.length || state.lyricsPlain)) {
    renderNowPlayingRight();
    return;
  }
  state.lastLyricsTrackId = t.id;
  state.lyricsLoading = true;
  state.lyricsSynced = [];
  state.lyricsPlain = null;
  state.activeLineIdx = -1;
  renderNowPlayingRight();

  const { title, artist } = cleanTrackMeta(t.title, t.artist);
  try {
    const u = new URL("https://lrclib.net/api/get");
    u.searchParams.set("track_name", title);
    if (artist) u.searchParams.set("artist_name", artist);
    let r = await fetch(u.toString());
    let data = r.ok ? await r.json() : null;
    if (!data || (!data.syncedLyrics && !data.plainLyrics)) {
      const su = new URL("https://lrclib.net/api/search");
      su.searchParams.set("q", `${title} ${artist}`.trim());
      r = await fetch(su.toString());
      const arr = r.ok ? await r.json() : [];
      data = Array.isArray(arr) ? arr.find((x) => x.syncedLyrics) || arr[0] : null;
    }
    if (data) {
      state.lyricsSynced = data.syncedLyrics ? parseLrc(data.syncedLyrics) : [];
      state.lyricsPlain = data.plainLyrics || null;
    }
  } catch {
    // ignore
  }
  state.lyricsLoading = false;
  renderNowPlayingRight();
}

function updateActiveLyricLine() {
  if (!state.nowPlayingOpen || state.queueOpen || !state.lyricsSynced.length) return;
  const eff = state.currentTime + state.lyricOffsetSec;
  let nextIdx = -1;
  for (let i = 0; i < state.lyricsSynced.length; i++) {
    if (state.lyricsSynced[i].timeSec <= eff + 0.35) nextIdx = i;
  }
  if (nextIdx === state.activeLineIdx) return;
  state.activeLineIdx = nextIdx;
  const nodes = document.querySelectorAll(".lyric-line");
  nodes.forEach((el, i) => {
    el.classList.toggle("active", i === nextIdx);
    el.classList.toggle("past", i < nextIdx);
    if (i === nextIdx) el.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

// Spotify CSV & PKCE Import
function parseSpotifyCsv(csv) {
  const lines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const splitRow = (row) => {
    const out = [];
    let cur = "", q = false;
    for (let i = 0; i < row.length; i++) {
      const c = row[i];
      if (c === '"') q = !q;
      else if (c === "," && !q) { out.push(cur.trim()); cur = ""; }
      else cur += c;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());
  const ti = headers.findIndex((h) => h.includes("track name") || h === "title" || h === "name");
  const ai = headers.findIndex((h) => h.includes("artist"));
  const ali = headers.findIndex((h) => h.includes("album"));
  const di = headers.findIndex((h) => h.includes("duration"));
  if (ti < 0) return [];
  return lines.slice(1).map((line, i) => {
    const cols = splitRow(line);
    const rawDur = di >= 0 ? Number(cols[di]) : 0;
    return {
      id: `sp-csv-${Date.now()}-${i}`,
      title: cols[ti] || `Track ${i + 1}`,
      artist: ai >= 0 ? cols[ai] || "Unknown Artist" : "Unknown Artist",
      album: ali >= 0 ? cols[ali] || "Spotify Import" : "Spotify Import",
      durationSec: rawDur > 1000 ? Math.round(rawDur / 1000) : rawDur || 0,
      coverUrl: "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg",
      source: "spotify-import",
    };
  });
}

function base64Url(buf) {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function startSpotifyLogin() {
  if (!state.spotifyClientId.trim()) return;
  const rand = crypto.getRandomValues(new Uint8Array(64));
  const verifier = base64Url(rand.buffer);
  sessionStorage.setItem("ziomify_pkce", verifier);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const challenge = base64Url(digest);
  const redirectUri = `${window.location.origin}${window.location.pathname}`;
  const u = new URL("https://accounts.spotify.com/authorize");
  u.searchParams.set("client_id", state.spotifyClientId.trim());
  u.searchParams.set("response_type", "code");
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("code_challenge_method", "S256");
  u.searchParams.set("code_challenge", challenge);
  u.searchParams.set("scope", "playlist-read-private playlist-read-collaborative user-library-read");
  window.location.href = u.toString();
}

(async function checkSpotifyCallback() {
  const code = new URLSearchParams(window.location.search).get("code");
  const verifier = sessionStorage.getItem("ziomify_pkce");
  if (!code || !verifier || !state.spotifyClientId) return;
  const body = new URLSearchParams({
    client_id: state.spotifyClientId.trim(),
    grant_type: "authorization_code",
    code,
    redirect_uri: `${window.location.origin}${window.location.pathname}`,
    code_verifier: verifier,
  });
  try {
    const r = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const d = await r.json();
    if (d.access_token) {
      state.spotifyToken = d.access_token;
      state.importMsg = "Connected to Spotify! Paste any playlist link below.";
      state.activeView = "import";
      saveState();
      renderAll();
    }
  } finally {
    sessionStorage.removeItem("ziomify_pkce");
    window.history.replaceState({}, document.title, window.location.pathname);
  }
})();

// UI Rendering
function setView(view, plId = null) {
  state.activeView = view;
  state.activePlaylistId = plId;
  renderNav();
  renderMain();
}

function renderNav() {
  const items = [
    ["home", "Home"],
    ["search", "Search"],
    ["library", "Your Library"],
    ["import", "Import Spotify"],
    ["liked", `Liked Songs (${state.likedTracks.length})`],
  ];
  $("desktop-nav").innerHTML = items
    .map(
      ([v, label]) =>
        `<button class="nav-btn ${state.activeView === v ? "active" : ""}" data-view="${v}">${esc(label)}</button>`
    )
    .join("");
  $("desktop-nav").querySelectorAll("button").forEach((b) => {
    b.onclick = () => setView(b.dataset.view);
  });

  $("sidebar-playlists").innerHTML = state.playlists
    .map(
      (pl) =>
        `<button class="nav-btn ${
          state.activeView === "playlist" && state.activePlaylistId === pl.id ? "active" : ""
        }" data-pl="${esc(pl.id)}">${esc(pl.name)}</button>`
    )
    .join("");
  $("sidebar-playlists").querySelectorAll("button").forEach((b) => {
    b.onclick = () => setView("playlist", b.dataset.pl);
  });

  const mobileItems = [
    ["home", "Home"],
    ["search", "Search"],
    ["import", "Import"],
    ["library", "Library"],
  ];
  $("mobile-nav").innerHTML = mobileItems
    .map(([v, label]) => {
      const act =
        v === "library"
          ? ["library", "liked", "playlist"].includes(state.activeView)
          : state.activeView === v;
      return `<button class="mobile-tab ${act ? "active" : ""}" data-view="${v}">${label}</button>`;
    })
    .join("");
  $("mobile-nav").querySelectorAll("button").forEach((b) => {
    b.onclick = () => setView(b.dataset.view);
  });

  const initial = (state.displayName || "Z").trim().charAt(0).toUpperCase();
  $("sidebar-avatar").textContent = initial;
  $("topbar-avatar").textContent = initial;
  $("sidebar-profile-name").textContent = state.displayName || "Ziomify Listener";
  $("topbar-profile-name").textContent = state.displayName || "Ziomify Listener";
  $("sidebar-profile-btn").classList.toggle("active", state.activeView === "profile");
}

function renderTrackTable(tracks, listKey) {
  if (!tracks.length) return `<div class="glass-panel" style="padding:28px;border-radius:20px;text-align:center;color:var(--muted);font-size:13px;">No tracks here yet.</div>`;
  window.__trackLists = window.__trackLists || {};
  window.__trackLists[listKey] = tracks;

  return `
    <div class="glass-panel track-table">
      <div class="track-head">
        <span>#</span><span>Title</span><span class="tr-album">Album</span><span style="text-align:right">Time</span>
      </div>
      ${tracks
        .map((t, i) => {
          const active = state.currentTrack?.id === t.id;
          const liked = state.likedTracks.some((x) => x.id === t.id);
          return `
            <div class="track-row ${active ? "active" : ""}" data-list="${listKey}" data-idx="${i}">
              <div class="tr-num">${i + 1}</div>
              <div class="tr-main">
                <img src="${esc(t.coverUrl)}" alt="" />
                <div class="tr-text">
                  <div class="tr-title">${esc(t.title)}</div>
                  <div class="tr-artist">${esc(t.artist)}${!t.videoId ? " · Needs YT match" : ""}</div>
                </div>
              </div>
              <div class="tr-album">${esc(t.album)}</div>
              <div class="tr-actions">
                <button class="icon-btn like-row-btn ${liked ? "liked" : ""}" data-id="${esc(t.id)}" title="Like">♥</button>
                <button class="icon-btn add-row-btn" data-list="${listKey}" data-idx="${i}" title="Add to playlist">+</button>
                <span class="tr-dur">${t.durationSec > 0 ? formatTime(t.durationSec) : "LIVE"}</span>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function bindTrackTableEvents(container) {
  container.querySelectorAll(".track-row").forEach((row) => {
    row.onclick = async () => {
      const list = window.__trackLists[row.dataset.list] || [];
      const t = list[Number(row.dataset.idx)];
      if (!t) return;
      if (!t.videoId) {
        if (state.ytApiKey.trim()) {
          const u = new URL("https://www.googleapis.com/youtube/v3/search");
          u.searchParams.set("part", "snippet");
          u.searchParams.set("type", "video");
          u.searchParams.set("videoCategoryId", "10");
          u.searchParams.set("maxResults", "1");
          u.searchParams.set("q", `${t.title} ${t.artist} audio`);
          u.searchParams.set("key", state.ytApiKey.trim());
          const r = await fetch(u.toString());
          const d = r.ok ? await r.json() : {};
          const vid = d.items?.[0]?.id?.videoId;
          if (vid) {
            t.videoId = vid;
            t.coverUrl = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
            saveState();
          }
        }
        if (!t.videoId) {
          const pasted = window.prompt(`Add your YouTube API key in Profile to auto-match, or paste a YouTube link/ID for "${t.title}":`);
          const id = extractYouTubeVideoId(pasted);
          if (!id) return;
          t.videoId = id;
          t.coverUrl = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
          saveState();
        }
      }
      playTrack(t, list);
    };
  });

  container.querySelectorAll(".like-row-btn").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const row = btn.closest(".track-row");
      const list = window.__trackLists[row.dataset.list] || [];
      const t = list[Number(row.dataset.idx)];
      if (t) toggleLike(t);
    };
  });

  container.querySelectorAll(".add-row-btn").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      document.querySelectorAll(".pl-menu").forEach((m) => m.remove());
      const list = window.__trackLists[btn.dataset.list] || [];
      const t = list[Number(btn.dataset.idx)];
      const menu = document.createElement("div");
      menu.className = "pl-menu";
      menu.innerHTML = state.playlists
        .map((pl) => `<button data-pl="${esc(pl.id)}">${esc(pl.name)}</button>`)
        .join("");
      menu.onclick = (ev) => {
        ev.stopPropagation();
        const pid = ev.target.dataset?.pl;
        if (pid) {
          const pl = state.playlists.find((p) => p.id === pid);
          if (pl && !pl.tracks.some((x) => x.id === t.id)) {
            pl.tracks.push(t);
            saveState();
          }
        }
        menu.remove();
      };
      btn.parentElement.appendChild(menu);
    };
  });
}

function renderMain() {
  const root = $("main-content");
  const v = state.activeView;

  if (v === "home") {
    root.innerHTML = `
      <div class="section">
        <h1 class="h1">Good evening</h1>
        <p class="sub">Your personal Ziomify music space.</p>
        <div class="quick-grid">
          ${state.recentTracks
            .slice(0, 6)
            .map(
              (t, idx) => `
            <button class="glass-card quick-card" data-idx="${idx}">
              <img src="${esc(t.coverUrl)}" alt="" />
              <div class="quick-meta">
                <div class="quick-title">${esc(t.title)}</div>
                <div class="quick-sub">${esc(t.artist)}</div>
              </div>
              <span class="play-badge">▶</span>
            </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="section">
        <div class="row-between">
          <h2 class="h2">Your Playlists</h2>
          <button id="home-open-lib" class="link-accent">Open Library</button>
        </div>
        <div class="pl-grid">
          ${state.playlists
            .map(
              (pl) => `
            <button class="glass-card pl-card" data-pl="${esc(pl.id)}">
              <div class="pl-cover-wrap">
                <img src="${esc(pl.coverUrl)}" alt="" />
                <span class="play-badge">▶</span>
              </div>
              <div class="pl-name">${esc(pl.name)}</div>
              <div class="pl-meta">${pl.tracks.length} tracks · ${pl.source === "spotify-import" ? "Spotify" : "Personal"}</div>
            </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="section">
        <h2 class="h2" style="margin-bottom:12px;">Quick Play Mixes</h2>
        ${renderTrackTable(STARTER_TRACKS, "starter")}
      </div>
    `;
    root.querySelectorAll(".quick-card").forEach((c) => {
      c.onclick = () => playTrack(state.recentTracks[Number(c.dataset.idx)], state.recentTracks);
    });
    root.querySelectorAll(".pl-card").forEach((c) => {
      c.onclick = () => setView("playlist", c.dataset.pl);
    });
    $("home-open-lib").onclick = () => setView("library");
    bindTrackTableEvents(root);
    return;
  }

  if (v === "search") {
    root.innerHTML = `
      <h1 class="h1">Search</h1>
      <p class="sub">Find songs, artists, albums, or mixes to play.</p>
      <form id="search-form" class="search-form">
        <div class="glass-panel search-box">
          <input id="search-input" type="text" value="${esc(state.searchQuery)}" placeholder="What do you want to listen to?" />
        </div>
        <button type="submit" class="btn-primary">Search</button>
      </form>
      ${
        state.searchMode === "no-key"
          ? `<div class="glass-panel banner-warn">
              <span>Add your YouTube API key in Profile to search the full catalog.</span>
              <button id="go-profile-warn" class="btn-primary" style="padding:6px 12px;font-size:11px;">Open Profile</button>
            </div>`
          : ""
      }
      ${state.searchError ? `<div class="banner-err">${esc(state.searchError)}</div>` : ""}
      ${renderTrackTable(state.searchResults, "search")}
    `;
    $("search-form").onsubmit = (e) => {
      e.preventDefault();
      searchMusic($("search-input").value);
    };
    const gp = $("go-profile-warn");
    if (gp) gp.onclick = () => setView("profile");
    bindTrackTableEvents(root);
    return;
  }

  if (v === "library") {
    const spCount = state.playlists.filter((p) => p.source === "spotify-import").length;
    const filtered =
      state.libraryFilter === "spotify"
        ? state.playlists.filter((p) => p.source === "spotify-import")
        : state.libraryFilter === "local"
          ? state.playlists.filter((p) => p.source !== "spotify-import")
          : state.playlists;

    root.innerHTML = `
      <div class="row-between">
        <h1 class="h1">Your Library</h1>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="lib-new-btn" class="glass-pill" style="padding:8px 14px;border-radius:999px;font-size:12px;font-weight:600;">+ Create Playlist</button>
          <button id="lib-imp-btn" class="btn-accent" style="padding:8px 14px;font-size:12px;">Import Spotify</button>
        </div>
      </div>
      <div class="filter-row">
        <button class="glass-pill filter-pill ${state.libraryFilter === "all" ? "active" : ""}" data-f="all">All (${state.playlists.length})</button>
        <button class="glass-pill filter-pill ${state.libraryFilter === "spotify" ? "active" : ""}" data-f="spotify">Spotify Imports (${spCount})</button>
        <button class="glass-pill filter-pill ${state.libraryFilter === "local" ? "active" : ""}" data-f="local">Personal (${state.playlists.length - spCount})</button>
      </div>
      <div class="lib-grid">
        <button id="lib-liked-card" class="glass-card lib-card">
          <div class="liked-tile">♥</div>
          <div style="min-width:0;flex:1;">
            <span class="tag tag-liked">Collection</span>
            <div class="pl-name" style="margin-top:2px;">Liked Songs</div>
            <div class="pl-meta">${state.likedTracks.length} tracks</div>
          </div>
        </button>
        ${filtered
          .map(
            (pl) => `
          <button class="glass-card lib-card" data-pl="${esc(pl.id)}">
            <img src="${esc(pl.coverUrl)}" alt="" />
            <div style="min-width:0;flex:1;">
              <span class="tag ${pl.source === "spotify-import" ? "tag-spotify" : "tag-local"}">${
                pl.source === "spotify-import" ? "Spotify Saved" : "Personal"
              }</span>
              <div class="pl-name" style="margin-top:2px;">${esc(pl.name)}</div>
              <div class="pl-meta">${pl.tracks.length} tracks</div>
            </div>
          </button>`
          )
          .join("")}
      </div>
    `;
    $("lib-new-btn").onclick = () => {
      const name = window.prompt("New playlist name:");
      if (!name || !name.trim()) return;
      const pl = {
        id: `pl-${Date.now()}`,
        name: name.trim(),
        description: "Personal playlist",
        coverUrl: "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg",
        source: "local",
        tracks: [],
        createdAt: Date.now(),
      };
      state.playlists.unshift(pl);
      saveState();
      setView("playlist", pl.id);
    };
    $("lib-imp-btn").onclick = () => setView("import");
    $("lib-liked-card").onclick = () => setView("liked");
    root.querySelectorAll(".filter-pill").forEach((b) => {
      b.onclick = () => { state.libraryFilter = b.dataset.f; renderMain(); };
    });
    root.querySelectorAll("[data-pl]").forEach((c) => {
      c.onclick = () => setView("playlist", c.dataset.pl);
    });
    return;
  }

  if (v === "import") {
    root.innerHTML = `
      <div style="max-width:680px;margin:0 auto;">
        <h1 class="h1">Import Spotify Playlist</h1>
        <p class="sub" style="margin-bottom:18px;">Saved Spotify playlists appear automatically inside Your Library.</p>
        <form id="import-form" class="glass-panel card-form">
          <div class="row-between" style="margin-bottom:0;">
            <label class="field-label" style="margin:0;">Option 1: Exportify CSV (Instant)</label>
            <label class="glass-pill" style="padding:5px 12px;border-radius:999px;font-size:12px;cursor:pointer;color:#6ee7b7;">
              Choose .csv File
              <input id="csv-file-input" type="file" accept=".csv,text/csv" class="hidden" />
            </label>
          </div>
          <textarea id="csv-textarea" rows="3" class="input-dark" placeholder="Paste CSV from exportify.net or choose a .csv file above..."></textarea>

          <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:14px;">
            <div class="row-between" style="margin-bottom:6px;">
              <label class="field-label" style="margin:0;">Option 2: Spotify Playlist Link (PKCE)</label>
              ${
                state.spotifyClientId
                  ? `<button type="button" id="sp-connect-btn" class="glass-pill" style="padding:5px 12px;border-radius:999px;font-size:12px;color:#6ee7b7;">${
                      state.spotifyToken ? "Reconnect Spotify" : "Connect Spotify"
                    }</button>`
                  : `<button type="button" id="sp-profile-btn" class="link-accent">Add Spotify Client ID in Profile</button>`
              }
            </div>
            <input id="sp-url-input" type="text" class="input-dark" placeholder="Paste Spotify playlist link..." />
          </div>

          ${state.importErr ? `<div class="banner-err">${esc(state.importErr)}</div>` : ""}
          ${state.importMsg ? `<div class="banner-ok">${esc(state.importMsg)}</div>` : ""}

          <button type="submit" class="btn-accent" style="width:100%;">Save to Your Library</button>
        </form>
      </div>
    `;
    $("csv-file-input").onchange = async (e) => {
      const f = e.target.files?.[0];
      if (f) $("csv-textarea").value = await f.text();
    };
    if ($("sp-connect-btn")) $("sp-connect-btn").onclick = startSpotifyLogin;
    if ($("sp-profile-btn")) $("sp-profile-btn").onclick = () => setView("profile");

    $("import-form").onsubmit = async (e) => {
      e.preventDefault();
      state.importErr = "";
      state.importMsg = "";
      const csv = $("csv-textarea").value.trim();
      const url = $("sp-url-input").value.trim();
      if (csv) {
        const tracks = parseSpotifyCsv(csv);
        if (!tracks.length) {
          state.importErr = "Could not find Track Name / Artist columns in CSV.";
          renderMain();
          return;
        }
        const pl = {
          id: `pl-${Date.now()}`,
          name: "Imported Spotify Playlist",
          description: `Imported ${tracks.length} tracks from CSV`,
          coverUrl: tracks[0].coverUrl,
          source: "spotify-import",
          tracks,
          createdAt: Date.now(),
        };
        state.playlists.unshift(pl);
        saveState();
        setView("playlist", pl.id);
        return;
      }
      const m = url.match(/playlist\/([a-zA-Z0-9]+)/);
      if (!m) {
        state.importErr = "Paste a valid Spotify playlist link or Exportify CSV.";
        renderMain();
        return;
      }
      if (!state.spotifyToken) {
        state.importErr = "Connect Spotify in Profile first, or upload an Exportify CSV above.";
        renderMain();
        return;
      }
      try {
        const res = await fetch(`https://api.spotify.com/v1/playlists/${m[1]}`, {
          headers: { Authorization: `Bearer ${state.spotifyToken}` },
        });
        if (!res.ok) throw new Error(`Spotify API returned ${res.status}`);
        const d = await res.json();
        const cover = d.images?.[0]?.url || "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg";
        const tracks = (d.tracks?.items || [])
          .filter((x) => x.track?.name)
          .slice(0, 50)
          .map((x, idx) => ({
            id: `sp-${m[1]}-${idx}`,
            title: x.track.name,
            artist: x.track.artists?.map((a) => a.name).join(", ") || "Unknown",
            album: x.track.album?.name || d.name || "Spotify Import",
            durationSec: Math.round((x.track.duration_ms || 0) / 1000),
            coverUrl: x.track.album?.images?.[0]?.url || cover,
            source: "spotify-import",
          }));
        const pl = {
          id: `pl-${Date.now()}`,
          name: d.name || "Spotify Playlist",
          description: `Imported ${tracks.length} tracks from Spotify`,
          coverUrl: cover,
          source: "spotify-import",
          tracks,
          createdAt: Date.now(),
        };
        state.playlists.unshift(pl);
        saveState();
        setView("playlist", pl.id);
      } catch (err) {
        state.importErr = err.message || "Failed to import playlist.";
        renderMain();
      }
    };
    return;
  }

  if (v === "profile") {
    const initial = (state.displayName || "Z").trim().charAt(0).toUpperCase();
    const spCount = state.playlists.filter((p) => p.source === "spotify-import").length;
    const redirectUri = `${window.location.origin}${window.location.pathname}`;
    root.innerHTML = `
      <div style="max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:18px;">
        <div class="glass-panel" style="padding:22px;border-radius:26px;display:flex;align-items:center;gap:18px;">
          <div class="avatar-badge" style="width:72px;height:72px;font-size:26px;">${esc(initial)}</div>
          <div style="min-width:0;">
            <div class="field-label" style="margin-bottom:2px;">Personal Profile</div>
            <h1 class="h1" style="font-size:24px;">${esc(state.displayName || "Ziomify Listener")}</h1>
            <p class="sub">${state.playlists.length} playlists (${spCount} Spotify imports) · ${state.likedTracks.length} liked</p>
          </div>
        </div>

        <div class="glass-panel card-form" style="max-width:none;width:100%;">
          <div>
            <label class="field-label">Display Name</label>
            <input id="prof-name" type="text" class="input-dark" value="${esc(state.displayName)}" />
          </div>

          <div>
            <label class="field-label">Appearance Theme</label>
            <div class="theme-grid">
              <button class="theme-opt ${state.theme === "liquid-glass" ? "active" : ""}" data-theme="liquid-glass">
                <div style="font-weight:700;font-size:13px;">iOS / macOS Liquid Glass</div>
                <div style="font-size:11px;color:var(--muted);margin-top:2px;">Frosted translucent glass &amp; glow</div>
              </button>
              <button class="theme-opt ${state.theme === "spotify-obsidian" ? "active" : ""}" data-theme="spotify-obsidian">
                <div style="font-weight:700;font-size:13px;">Spotify Obsidian</div>
                <div style="font-size:11px;color:var(--muted);margin-top:2px;">Deep charcoal &amp; emerald</div>
              </button>
            </div>
          </div>

          <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:14px;">
            <label class="field-label">YouTube Data API v3 Key</label>
            <p class="field-hint">Saved only in your browser. Enables full YouTube Music search and auto-matching Spotify imports.</p>
            <input id="prof-yt-key" type="password" class="input-dark" value="${esc(state.ytApiKey)}" placeholder="Paste your YouTube Data API v3 key" />
          </div>

          <div>
            <label class="field-label">Spotify Client ID (Optional PKCE)</label>
            <p class="field-hint">Redirect URI for Spotify Dashboard: <span style="font-family:monospace;color:#e4e4e7;">${esc(redirectUri)}</span></p>
            <input id="prof-sp-id" type="text" class="input-dark" value="${esc(state.spotifyClientId)}" placeholder="32-char Spotify Client ID" />
          </div>
        </div>
      </div>
    `;
    $("prof-name").oninput = (e) => { state.displayName = e.target.value; saveState(); renderNav(); };
    $("prof-yt-key").oninput = (e) => { state.ytApiKey = e.target.value.trim(); saveState(); };
    $("prof-sp-id").oninput = (e) => { state.spotifyClientId = e.target.value.trim(); saveState(); };
    root.querySelectorAll(".theme-opt").forEach((b) => {
      b.onclick = () => {
        state.theme = b.dataset.theme;
        $("app").setAttribute("data-theme", state.theme);
        saveState();
        renderMain();
      };
    });
    return;
  }

  if (v === "liked") {
    root.innerHTML = `
      <div class="glass-panel hero-header">
        <div class="hero-art hero-liked">♥</div>
        <div>
          <div class="field-label">Personal Collection</div>
          <h1 class="h1">Liked Songs</h1>
          <p class="sub">${state.likedTracks.length} saved tracks</p>
          ${state.likedTracks.length ? `<div class="hero-actions"><button id="play-liked-btn" class="btn-accent">▶ Play All</button></div>` : ""}
        </div>
      </div>
      ${renderTrackTable(state.likedTracks, "liked")}
    `;
    if ($("play-liked-btn")) $("play-liked-btn").onclick = () => playTrack(state.likedTracks[0], state.likedTracks);
    bindTrackTableEvents(root);
    return;
  }

  if (v === "playlist") {
    const pl = state.playlists.find((p) => p.id === state.activePlaylistId);
    if (!pl) { setView("library"); return; }
    root.innerHTML = `
      <div class="glass-panel hero-header">
        <img class="hero-art" src="${esc(pl.coverUrl)}" alt="" />
        <div style="min-width:0;">
          <div class="field-label">${pl.source === "spotify-import" ? "Saved Spotify Playlist" : "Playlist"}</div>
          <h1 class="h1">${esc(pl.name)}</h1>
          <p class="sub">${esc(pl.description)}</p>
          <div class="hero-actions">
            ${pl.tracks.length ? `<button id="play-pl-btn" class="btn-accent">▶ Play</button>` : ""}
            <button id="del-pl-btn" class="btn-danger">Delete Playlist</button>
          </div>
        </div>
      </div>
      ${renderTrackTable(pl.tracks, `pl-${pl.id}`)}
    `;
    if ($("play-pl-btn")) $("play-pl-btn").onclick = () => playTrack(pl.tracks[0], pl.tracks);
    $("del-pl-btn").onclick = () => {
      state.playlists = state.playlists.filter((x) => x.id !== pl.id);
      saveState();
      setView("library");
    };
    bindTrackTableEvents(root);
  }
}

function updatePlayerBars() {
  const t = state.currentTrack;
  const liked = t ? state.likedTracks.some((x) => x.id === t.id) : false;

  if (t) {
    $("backdrop-img").style.backgroundImage = `url(${t.coverUrl})`;
    $("np-bg-blur").style.backgroundImage = `url(${t.coverUrl})`;
    $("dp-cover").src = t.coverUrl;
    $("mobile-cover").src = t.coverUrl;
    $("np-cover").src = t.coverUrl;
    $("dp-title").textContent = t.title;
    $("dp-artist").textContent = t.artist;
    $("mobile-title").textContent = t.title;
    $("mobile-artist").textContent = t.artist;
    $("np-title").textContent = t.title;
    $("np-artist").textContent = t.artist;
  }

  const playSym = state.isPlaying ? "❚❚" : "▶";
  $("dp-play-btn").textContent = playSym;
  $("mobile-play-btn").textContent = playSym;
  $("np-play-btn").textContent = playSym;

  ["dp-like-btn", "mobile-like-btn", "np-like-btn"].forEach((id) => {
    $(id).classList.toggle("liked", liked);
  });
  ["dp-shuffle-btn", "np-shuffle-btn"].forEach((id) => {
    $(id).classList.toggle("on", state.shuffle);
  });
  ["dp-repeat-btn", "np-repeat-btn"].forEach((id) => {
    $(id).classList.toggle("on", state.repeat !== "off");
    $(id).textContent = state.repeat === "one" ? "↻1" : "↻";
  });
  $("dp-vol").value = state.volume;
}

function updateProgressUI() {
  const max = state.duration > 0 ? state.duration : state.currentTrack?.durationSec || 0;
  const cur = Math.min(state.currentTime, max > 0 ? max : 100);
  const pct = max > 0 ? Math.min(100, (state.currentTime / max) * 100) : 0;

  $("dp-seek").max = max > 0 ? max : 100;
  $("dp-seek").value = cur;
  $("np-seek").max = max > 0 ? max : 100;
  $("np-seek").value = cur;
  $("mobile-progress-fill").style.width = `${pct}%`;

  const curText = formatTime(state.currentTime);
  const durText = max > 0 ? formatTime(max) : "LIVE";
  $("dp-time-cur").textContent = curText;
  $("dp-time-dur").textContent = durText;
  $("np-time-cur").textContent = curText;
  $("np-time-dur").textContent = durText;
}

function renderNowPlayingRight() {
  const scroll = $("np-right-scroll");
  $("np-tab-lyrics").classList.toggle("active", !state.queueOpen);
  $("np-tab-queue").classList.toggle("active", state.queueOpen);
  $("np-tab-queue").textContent = `Up Next (${state.queue.length})`;

  if (state.queueOpen) {
    $("lyrics-sync-bar").classList.add("hidden");
    scroll.innerHTML = state.queue
      .map((t, i) => {
        const act = state.currentTrack?.id === t.id;
        return `
          <button class="track-row ${act ? "active" : ""}" style="width:100%;grid-template-columns:1fr 50px;display:grid;" data-q="${i}">
            <div class="tr-main">
              <img src="${esc(t.coverUrl)}" alt="" />
              <div class="tr-text">
                <div class="tr-title">${esc(t.title)}</div>
                <div class="tr-artist">${esc(t.artist)}</div>
              </div>
            </div>
            <div class="tr-dur">${t.durationSec > 0 ? formatTime(t.durationSec) : ""}</div>
          </button>`;
      })
      .join("");
    scroll.querySelectorAll("[data-q]").forEach((b) => {
      b.onclick = () => playTrack(state.queue[Number(b.dataset.q)], state.queue);
    });
    return;
  }

  if (state.lyricsSynced.length > 0) {
    $("lyrics-sync-bar").classList.remove("hidden");
    $("sync-val").textContent = state.lyricOffsetSec > 0 ? `+${state.lyricOffsetSec}s` : `${state.lyricOffsetSec}s`;
    scroll.innerHTML = `<div class="lyrics-list">${state.lyricsSynced
      .map(
        (l, i) =>
          `<button class="lyric-line ${i === state.activeLineIdx ? "active" : i < state.activeLineIdx ? "past" : ""}" data-t="${l.timeSec}">${esc(l.text)}</button>`
      )
      .join("")}</div>`;
    scroll.querySelectorAll(".lyric-line").forEach((b) => {
      b.onclick = () => seekTo(Math.max(0, Number(b.dataset.t) - state.lyricOffsetSec));
    });
    updateActiveLyricLine();
    return;
  }

  $("lyrics-sync-bar").classList.add("hidden");
  if (state.lyricsLoading) {
    scroll.innerHTML = `<p style="text-align:center;color:var(--muted);padding:48px 0;font-size:13px;">Finding synced lyrics...</p>`;
  } else if (state.lyricsPlain) {
    scroll.innerHTML = `<pre style="white-space:pre-wrap;font-family:inherit;line-height:1.65;font-size:15px;color:#e4e4e7;">${esc(state.lyricsPlain)}</pre>`;
  } else {
    scroll.innerHTML = `<div style="text-align:center;color:var(--muted);padding:48px 12px;font-size:13px;">No synced lyrics found for this track.</div>`;
  }
}

function openNowPlaying(queueTab = false) {
  state.nowPlayingOpen = true;
  state.queueOpen = queueTab;
  $("now-playing-overlay").classList.remove("hidden");
  if (!queueTab) loadLyricsForCurrent();
  renderNowPlayingRight();
}

function closeNowPlaying() {
  state.nowPlayingOpen = false;
  $("now-playing-overlay").classList.add("hidden");
}

function bindGlobalControls() {
  $("sidebar-profile-btn").onclick = () => setView("profile");
  $("topbar-profile-btn").onclick = () => setView("profile");
  $("sidebar-new-pl-btn").onclick = () => {
    $("sidebar-new-pl-form").classList.toggle("hidden");
    $("sidebar-new-pl-input").focus();
  };
  $("sidebar-new-pl-form").onsubmit = (e) => {
    e.preventDefault();
    const val = $("sidebar-new-pl-input").value.trim();
    if (!val) return;
    const pl = {
      id: `pl-${Date.now()}`,
      name: val,
      description: "Personal playlist",
      coverUrl: "https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg",
      source: "local",
      tracks: [],
      createdAt: Date.now(),
    };
    state.playlists.unshift(pl);
    $("sidebar-new-pl-input").value = "";
    $("sidebar-new-pl-form").classList.add("hidden");
    saveState();
    setView("playlist", pl.id);
  };

  $("dp-play-btn").onclick = togglePlay;
  $("mobile-play-btn").onclick = togglePlay;
  $("np-play-btn").onclick = togglePlay;
  $("dp-next-btn").onclick = playNext;
  $("mobile-next-btn").onclick = playNext;
  $("np-next-btn").onclick = playNext;
  $("dp-prev-btn").onclick = playPrev;
  $("np-prev-btn").onclick = playPrev;

  ["dp-shuffle-btn", "np-shuffle-btn"].forEach((id) => {
    $(id).onclick = () => { state.shuffle = !state.shuffle; saveState(); updatePlayerBars(); };
  });
  ["dp-repeat-btn", "np-repeat-btn"].forEach((id) => {
    $(id).onclick = () => {
      state.repeat = state.repeat === "off" ? "all" : state.repeat === "all" ? "one" : "off";
      saveState();
      updatePlayerBars();
    };
  });
  ["dp-like-btn", "mobile-like-btn", "np-like-btn"].forEach((id) => {
    $(id).onclick = () => { if (state.currentTrack) toggleLike(state.currentTrack); };
  });

  $("dp-seek").oninput = (e) => seekTo(Number(e.target.value));
  $("np-seek").oninput = (e) => seekTo(Number(e.target.value));
  $("dp-vol").oninput = (e) => {
    state.volume = Number(e.target.value);
    if (ytReady && ytPlayer) ytPlayer.setVolume(state.volume);
    saveState();
  };

  $("dp-cover-btn").onclick = () => (state.nowPlayingOpen ? closeNowPlaying() : openNowPlaying(false));
  $("mobile-mini-open").onclick = () => openNowPlaying(false);
  $("dp-lyrics-btn").onclick = () => openNowPlaying(false);
  $("dp-queue-btn").onclick = () => openNowPlaying(true);
  $("np-close-btn").onclick = closeNowPlaying;
  $("np-tab-lyrics").onclick = () => { state.queueOpen = false; loadLyricsForCurrent(); renderNowPlayingRight(); };
  $("np-tab-queue").onclick = () => { state.queueOpen = true; renderNowPlayingRight(); };

  $("sync-minus").onclick = () => {
    state.lyricOffsetSec = Number((state.lyricOffsetSec - 0.5).toFixed(1));
    saveState();
    renderNowPlayingRight();
  };
  $("sync-plus").onclick = () => {
    state.lyricOffsetSec = Number((state.lyricOffsetSec + 0.5).toFixed(1));
    saveState();
    renderNowPlayingRight();
  };

  document.addEventListener("click", () => {
    document.querySelectorAll(".pl-menu").forEach((m) => m.remove());
  });
}

function renderAll() {
  $("app").setAttribute("data-theme", state.theme);
  renderNav();
  renderMain();
  updatePlayerBars();
  updateProgressUI();
}

bindGlobalControls();
renderAll();
