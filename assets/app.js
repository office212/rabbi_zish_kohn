const API_KEY = "AIzaSyCTwayKPsc9hlF-ewhl_23DB8fbG7N3k4I", PLAYLIST_ID = "PL5_QJLfJsSyaMFbbQVSWX5TY6nL0Snm3q";
const CONTACT_EMAIL = "mekorchaimsi@gmail.com";
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

const $ = id => document.getElementById(id);
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const lang = () => lsGet('mc_lang') || 'en';
const t = (k, vars) => { let s = (I18N[lang()] && I18N[lang()][k]) || I18N.en[k] || k; if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]); return s; };
const ic = (n, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '"><use href="#i-' + n + '"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const readJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const dayStr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayStr = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return dayStr(d); };
const fmtTime = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + ss : m + ':' + ss; };
const thumb = id => 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/mqdefault.jpg';
const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const buzz = (ms = 8) => { try { if (navigator.vibrate && window.matchMedia && matchMedia('(pointer: coarse)').matches) navigator.vibrate(ms); } catch (e) {} };
// Search text: case, Hebrew vowel points and punctuation are ignored.
const norm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7]/g, '').replace(/[\u05f3\u05f4"'`\u2018\u2019\u201c\u201d\-\u2013\u2014_.,:;!?()\[\]|/]/g, ' ').replace(/\s+/g, ' ').trim();
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function hl(text, terms) {   // escaped text with the search terms marked
  if (!terms || !terms.length) return esc(text);
  const re = new RegExp('(' + terms.map(reEsc).join('|') + ')', 'gi');
  return String(text).split(re).map((part, i) => i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part)).join('');
}
function snippet(text, terms) {
  text = String(text || '').replace(/\s+/g, ' '); const low = text.toLowerCase(); let at = -1;
  terms.forEach(x => { const i = low.indexOf(x); if (i >= 0 && (at < 0 || i < at)) at = i; });
  if (at < 0) return '';
  const a = Math.max(0, at - 34), b = Math.min(text.length, at + 86);
  return (a ? '…' : '') + hl(text.slice(a, b), terms) + (b < text.length ? '…' : '');
}
const strHash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h >>> 0); };

// ---------- Dates ----------
function fmtDate(iso, l = lang()) { try { return new Intl.DateTimeFormat(l === 'he' ? 'he-IL' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(iso)); } catch (e) { return ''; } }
function gematria(n) {
  n = n % 1000; const H = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'], T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], O = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const r = n % 100, s = H[Math.floor(n / 100)] + (r === 15 ? 'טו' : r === 16 ? 'טז' : T[Math.floor(r / 10)] + O[r % 10]);
  return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
}
function hebParts(d) { const parts = {}; new Intl.DateTimeFormat('he-u-ca-hebrew-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(d).forEach(p => { parts[p.type] = p.value; }); return parts; }
function hebDate(iso, l = lang()) {
  try {
    const d = new Date(iso);
    if (l !== 'he') return new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
    const parts = hebParts(d), day = parseInt(parts.day), year = parseInt(parts.year);
    if (!day || !year || !parts.month) return '';
    return gematria(day) + ' ' + (parts.month.startsWith('ב') && parts.month.length > 4 ? '' : 'ב') + parts.month + ' ' + gematria(year);
  } catch (e) { return ''; }
}
function monthLabel(iso) {
  try {
    const d = new Date(iso);
    if (lang() === 'he') { const p = hebParts(d); return p.month + ' ' + gematria(parseInt(p.year)); }
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d);
  } catch (e) { return ''; }
}
function shiurNo(id) { const i = appState.allData.findIndex(d => d.id === id); return i < 0 ? 0 : appState.allData.length - i; }
function eyebrowFor(item, short) { const h = hebDate(item.pubDate), he = lang() === 'he'; return (short ? (he ? 'מס׳ ' : '№ ') : (he ? t('shiurNo') + ' ' : t('shiurNo') + ' № ')) + shiurNo(item.id) + (h ? ' · ' + h : ''); }

// ---------- State ----------
const appState = {
  allData: readJSON('mc_all_data', []),
  currentId: null, playerReady: false, playing: false, isNoteEditMode: true, filter: 'all', topic: '', pendingTime: null, tab: 'notes', chapters: [],
  sortOld: lsGet('mc_sort') === 'old', cueAt: 0, pendingPlay: false, loadFailed: false,
  goal: lsGet('mc_goal') == null ? 60 : (parseInt(lsGet('mc_goal')) || 0),
  autoPlay: lsGet('mc_autoplay') === 'true',
  speed: parseFloat(lsGet('mc_speed')) || 1,
  favorites: new Set(readJSON('mc_favorites', [])),
  progress: readJSON('mc_progress', {}),
  notes: readJSON('mc_notes', {}),
  durations: readJSON('mc_durations', {}),
  stats: Object.assign({ totalSeconds: 0, streak: 0, best: 0, lastVisit: "", dailySeconds: 0, days: {} }, readJSON('mc_stats', {})),
  completed: new Set(readJSON('mc_completed', [])),
  save() {
    lsSet('mc_favorites', JSON.stringify([...this.favorites]));
    lsSet('mc_progress', JSON.stringify(this.progress));
    lsSet('mc_notes', JSON.stringify(this.notes));
    lsSet('mc_durations', JSON.stringify(this.durations));
    lsSet('mc_stats', JSON.stringify(this.stats));
    lsSet('mc_completed', JSON.stringify([...this.completed]));
    lsSet('mc_autoplay', this.autoPlay);
    lsSet('mc_speed', this.speed);
    lsSet('mc_all_data', JSON.stringify(this.allData));
  }
};
if (!appState.stats.days || typeof appState.stats.days !== 'object') appState.stats.days = {};
if (!SPEEDS.includes(appState.speed)) appState.speed = 1;
const currentItem = () => appState.allData.find(d => d.id === appState.currentId);

// ---------- Language, text size, theme ----------
function applyLang(l) {
  lsSet('mc_lang', l);
  document.documentElement.lang = l === 'he' ? 'he' : 'en';
  document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr';
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); el.title = t(el.dataset.i18nLabel); });
  $('lang-he').classList.toggle('active', l === 'he');
  $('lang-en').classList.toggle('active', l !== 'he');
  try { $('today-heb').textContent = hebDate(new Date()); } catch (e) {}
  updateSettingsUI(); updateNoteBtnUI(); renderPlayerMeta(); renderStudy(); renderList(); renderQuoteStyles(); renderSleep(); renderContinue(); renderAudioNote();
  renderMyWeek(); renderSite(); renderKeys(); updateTimeline(); if (!$('poster').hidden) showPoster(true); if (!$('upnext').hidden) showUpNext(true);
  updateNotesDisplay($('notes-input').value);
  if ($('quote-overlay').classList.contains('active')) drawQuote();
  if ($('stats-overlay').classList.contains('active')) openStats();
  if ($('lib-overlay').classList.contains('active')) renderNotesLib();
  if ($('tour-overlay').classList.contains('active')) renderTour();
}
function setLang(l) { applyLang(l); }
function setFontSize(n) { lsSet('mc_fs', n); document.documentElement.classList.remove('fs-1', 'fs-2'); if (n) document.documentElement.classList.add('fs-' + n); updateSettingsUI(); }
function themeMode() { const s = lsGet('theme'); return s === 'dark' || s === 'light' ? s : 'auto'; }
let lastPointer = { x: innerWidth / 2, y: 0 };
document.addEventListener('pointerdown', e => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);
function setTheme(mode, animate = true) {
  try { mode === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', mode); } catch (e) {}
  const dark = mode === 'dark' || (mode === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  const apply = () => { document.body.classList.toggle('dark-mode', dark); updateSettingsUI(); };
  if (!animate || dark === document.body.classList.contains('dark-mode') || !document.startViewTransition || reduceMotion()) { apply(); return; }
  const root = document.documentElement; root.classList.add('vt-theme');
  const vt = document.startViewTransition(apply), { x, y } = lastPointer, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  vt.finished.finally(() => root.classList.remove('vt-theme'));
}
function markSeg(id, val) { document.querySelectorAll('#' + id + ' button').forEach(b => b.classList.toggle('active', b.dataset.v === String(val))); }
function updateSettingsUI() {
  markSeg('set-lang', lang()); markSeg('set-fs', lsGet('mc_fs') || 0); markSeg('set-theme', themeMode());
  $('set-autoplay').setAttribute('aria-checked', appState.autoPlay);
}

// ---------- YouTube player ----------
let player = null, tickTimer = null, tickCount = 0;
(function loadYouTubeAPI() {
  const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);
})();
function onYouTubeIframeAPIReady() {
  player = new YT.Player('player-placeholder', {
    height: '100%', width: '100%', videoId: '',
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: window.location.origin },
    events: { onReady: onPlayerReady, onStateChange: onPlayerStateChange }
  });
}
function onPlayerReady() {
  appState.playerReady = true;
  nameFrame();
  if (appState.currentId) { loadIntoPlayer(appState.currentId, appState.pendingTime, appState.pendingPlay); appState.pendingPlay = false; } else maybeStart();
}
function startTimeFor(id, time) {
  if (time != null && !isNaN(time)) return time;
  const p = appState.progress[id] || 0, d = appState.durations[id] || 0;
  return (d && p > d - 15) ? 0 : p;   // finished shiurim start over
}
function loadIntoPlayer(id, time, autoplay) {
  if (!appState.playerReady) { appState.pendingTime = time; return; }
  if (aud.on) autoplay = false;   // the audio element is doing the playing
  const opts = { videoId: id, startSeconds: startTimeFor(id, time) };
  try { autoplay ? player.loadVideoById(opts) : player.cueVideoById(opts); } catch (e) {}
}
const ytState = () => { try { return player && player.getPlayerState ? player.getPlayerState() : -1; } catch (e) { return -1; } };
// Before a cued video starts, YouTube reports 0 — show the point it will start from instead.
const curTime = () => { if (aud.on) return aEl.currentTime || aud.at || 0; const st = ytState(); return (appState.playerReady && st !== -1 && st !== 5 && player.getCurrentTime) ? (player.getCurrentTime() || 0) : (appState.cueAt || 0); };
const curDur = () => aud.on ? (aEl.duration || appState.durations[appState.currentId] || 0) : (player && player.getDuration && appState.playerReady && player.getDuration()) || appState.durations[appState.currentId] || 0;

function maybeStart() {
  if (appState.currentId || !appState.allData.length) return;
  const params = new URLSearchParams(window.location.search), v = params.get('v'), tt = parseInt(params.get('t'));
  const last = lsGet('lastWatched'), wantResume = params.get('action') === 'resume' && last && appState.allData.some(d => d.id === last);
  const id = (v && appState.allData.some(d => d.id === v)) ? v : wantResume ? last : appState.allData[0].id;
  openShiur(id, { autoplay: false, time: isNaN(tt) ? null : tt });
}

function openShiur(id, { scroll = false, time = null, autoplay = true } = {}) {
  const item = appState.allData.find(d => d.id === id);
  if (!item) return;
  if (appState.currentId && appState.currentId !== id) persist();
  const first = !appState.currentId;
  appState.currentId = id; appState.playing = false; appState.cueAt = startTimeFor(id, time);
  lsSet('mc_viewed_' + id, 'true');
  appState.chapters = parseChapters(item.desc);
  appState.tab = appState.chapters.length ? 'topics' : 'notes';
  hideUpNext();
  const render = () => {
    $('notes-input').value = appState.notes[id] || "";
    updateNotesDisplay(appState.notes[id] || "");
    showUI(); renderPlayerMeta(); renderStudy(); renderList(); updateAudioUI(); renderContinue(); updateMini(); renderAudioNote();
    $('tl-marks').dataset.dur = ''; updateTimeline(); showPoster(!autoplay);
  };
  // A soft cross-fade between shiurim, where the browser supports it.
  if (!first && document.startViewTransition && !reduceMotion() && document.visibilityState === 'visible') {
    const root = document.documentElement; root.classList.add('vt-shiur');
    const vt = document.startViewTransition(render); vt.finished.finally(() => root.classList.remove('vt-shiur'));
  } else render();
  if (aud.on) { if (audioMap[id]) startAudio(id, appState.cueAt, autoplay); else stopAudio(false); }
  loadIntoPlayer(id, time, autoplay);
  if (scroll) goHome();
}

function onPlayerStateChange(e) {
  if (aud.on) { if (e.data === YT.PlayerState.PLAYING) player.pauseVideo(); return; }
  if (e.data === YT.PlayerState.PLAYING || e.data === 3) { showPoster(false); hideUpNext(); }
  const playing = e.data === YT.PlayerState.PLAYING;
  if (playing && player.getPlaybackRate && player.getPlaybackRate() !== appState.speed) player.setPlaybackRate(appState.speed);
  setPlaying(playing);
  if (e.data === YT.PlayerState.ENDED) onEnded();
}
function setPlaying(playing) {
  appState.playing = playing;
  clearInterval(tickTimer);
  if (playing) { lsSet('lastWatched', appState.currentId); tickTimer = setInterval(tick, 1000); showPoster(false); } else appState.save();
  startUiTimer(playing); updateTimeline();
  try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (e) {}
  renderPlayState(); updateAudioUI(); updateMini();
}
function onEnded() {
  markCompleted(appState.currentId);
  if (sleep.mode === 'end') { clearSleep(); showToast(t('sleepDone'), 5000); return; }
  if ($('driving-mode').classList.contains('active')) {   // no screen to show a countdown on
    const nx = appState.autoPlay && upNextFor(appState.currentId); if (nx) openShiur(nx.id); return;
  }
  showUpNext();
}

// ---------- Audio-only playback (keeps going with the screen off) ----------
// audio.json maps a YouTube video id to an audio file: { "VIDEO_ID": "https://…/shiur.mp3" }
let audioMap = {};
const aEl = new Audio(); aEl.preload = 'none';
const aud = { on: false };
fetch('audio.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(m => { if (m && typeof m === 'object') { audioMap = m; renderAudioNote(); } }).catch(() => {});
function startAudio(id, at, play) {
  const item = appState.allData.find(d => d.id === id);
  aud.on = true; aud.at = at || 0;
  aEl.src = audioMap[id]; aEl.load();
  aEl.playbackRate = appState.speed;
  if (play) aEl.play().catch(() => {});
  try {
    if ('mediaSession' in navigator && item) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: item.title, artist: lang() === 'he' ? 'הרב זיש כהן' : 'Rabbi Zish Kohn', album: t('appName'), artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] });
      const h = (a, fn) => { try { navigator.mediaSession.setActionHandler(a, fn); } catch (e) {} };
      h('play', () => aEl.play()); h('pause', () => aEl.pause());
      h('seekbackward', () => seek(-30)); h('seekforward', () => seek(30));
      h('seekto', d => { if (d && d.seekTime != null) setPos(d.seekTime); });
      h('previoustrack', () => stepShiur(1)); h('nexttrack', () => stepShiur(-1));
    }
  } catch (e) {}
}
function stopAudio(resumeVideo) {
  if (!aud.on) return;
  const at = aEl.currentTime || aud.at || 0, was = !aEl.paused;
  aud.on = false; aEl.pause(); aEl.removeAttribute('src'); aEl.load(); setPlaying(false);
  if (resumeVideo && player && player.seekTo && appState.playerReady) { player.seekTo(at, true); if (was) player.playVideo(); else player.pauseVideo(); }
}
aEl.addEventListener('loadedmetadata', () => { if (aud.on && aud.at) { try { aEl.currentTime = aud.at; } catch (e) {} } aEl.playbackRate = appState.speed; updateAudioUI(); });
aEl.addEventListener('play', () => { if (aud.on) setPlaying(true); });
aEl.addEventListener('pause', () => { if (aud.on) setPlaying(false); });
aEl.addEventListener('ended', () => { if (aud.on) { setPlaying(false); onEnded(); } });
aEl.addEventListener('timeupdate', () => {   // timers are throttled while the screen is off; this is not
  if (!aud.on || !appState.currentId) return;
  appState.progress[appState.currentId] = Math.floor(aEl.currentTime); aud.at = aEl.currentTime;
  if (aEl.duration && aEl.currentTime > aEl.duration * 0.9) markCompleted(appState.currentId);
  if (sleep.until && Date.now() >= sleep.until) { clearSleep(); aEl.pause(); }
});
aEl.addEventListener('error', () => { if (aud.on) stopAudio(true); renderAudioNote(); });
function setPos(s) {
  s = Math.max(0, s); const dur = curDur(); if (dur) s = Math.min(s, dur - 0.5);
  if (aud.on) { try { aEl.currentTime = s; } catch (e) {} aud.at = s; }
  else { const st = ytState(); if (st === -1 || st === 5) appState.cueAt = s; if (player && player.seekTo) player.seekTo(s, true); }
  hideUpNext(); updateTimeline();
}
function pauseAll() { if (aud.on) aEl.pause(); else if (player && player.pauseVideo) player.pauseVideo(); }
function renderAudioNote() {
  const real = aud.on || !!audioMap[appState.currentId];
  $('dm-note').textContent = currentItem() ? t(real ? 'noteAudio' : 'noteVideo') : '';
  $('dm-dark').hidden = real;
}
let darkLast = 0;
function darkScreen(on) {
  const was = $('dark-screen').classList.contains('active'); if (was === !!on) return;
  $('dark-screen').classList.toggle('active', !!on); darkLast = 0;
  if (on) backPush({ id: 'dark-screen' }); else backDrop('dark-screen');
}
function darkTap() { const n = Date.now(); if (n - darkLast < 600) darkScreen(false); darkLast = n; }

function tick() {
  const id = appState.currentId; if (!id) return;
  const cur = Math.floor(curTime()), dur = aud.on ? (aEl.duration || 0) : ((player && player.getDuration && player.getDuration()) || 0);
  appState.progress[id] = cur;
  appState.stats.totalSeconds += 1;
  trackDaily();
  if (dur > 0) {
    const had = appState.durations[id]; appState.durations[id] = dur;
    if (!had) { renderPlayerMeta(); renderList(); }
    if (cur > dur * 0.9) markCompleted(id);
    const bar = document.querySelector('.item[data-id="' + id + '"] .item-progress-fill');
    if (bar) { bar.style.width = (appState.completed.has(id) ? 100 : cur / dur * 100) + '%'; bar.parentNode.style.visibility = 'visible'; }
  }
  updateAudioUI(); highlightChapter(cur);
  if (++tickCount % 5 === 0) appState.save();
  if (tickCount % 30 === 0) { renderMyWeek(); checkWeeklyGoal(); checkMilestones(); }
}

// A day counts toward the streak once two minutes have been learned.
function trackDaily() {
  const s = appState.stats, today = todayStr();
  if (s.day !== today) {
    s.day = today; s.dailySeconds = 0;
    const keep = todayStr(-400); Object.keys(s.days).forEach(k => { if (k < keep) delete s.days[k]; });
  }
  s.dailySeconds += 1; s.days[today] = (s.days[today] || 0) + 1;
  if (s.dailySeconds >= 120 && s.lastVisit !== today) {
    s.streak = s.lastVisit === todayStr(-1) ? (s.streak || 0) + 1 : 1;
    s.best = Math.max(s.best || 0, s.streak);
    s.lastVisit = today;
    renderMyWeek(); checkMilestones();
  }
}
function currentStreak() { const s = appState.stats; return (s.lastVisit === todayStr() || s.lastVisit === todayStr(-1)) ? (s.streak || 0) : 0; }

function celebrate() { if (typeof confetti === 'function') confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 }, colors: ['#dcb768', '#f6e6b4', '#14677f', '#b88a37'] }); }
function markCompleted(id) {
  if (!id || appState.completed.has(id)) return;
  appState.completed.add(id); appState.save(); celebrate(); buzz(14); renderList(); renderPlayerMeta(); renderMyWeek();
  setTimeout(checkMilestones, 1400);
}

// ---------- Data ----------
async function fetchAllData(token = "", acc = []) {
  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${PLAYLIST_ID}&key=${API_KEY}&pageToken=${token}&_t=${Date.now()}`);
    const data = await res.json();
    if (!data.items) throw new Error('no items');
    acc.push(...data.items);
    if (data.nextPageToken) return fetchAllData(data.nextPageToken, acc);
    const newData = acc.filter(i => i.contentDetails && i.contentDetails.videoPublishedAt)
      .map(i => ({ id: i.contentDetails.videoId, title: i.snippet.title, pubDate: i.contentDetails.videoPublishedAt, dateNice: fmtDate(i.contentDetails.videoPublishedAt, 'en'), desc: String(i.snippet.description || '').trim().slice(0, 4000) }))
      .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    if (JSON.stringify(newData) !== JSON.stringify(appState.allData)) {
      appState.allData = newData; appState.save();
      const cur = currentItem(); if (cur) appState.chapters = parseChapters(cur.desc);
      renderList(); renderPlayerMeta(); renderStudy(); renderContinue();
    }
    appState.loadFailed = false;
    maybeStart();
    fetchDurations();
  } catch (e) { if (appState.allData.length === 0) { appState.loadFailed = true; showUI(); renderList(); } }
}
// Lengths for every shiur, so the list can show them before anything is played.
async function fetchDurations() {
  const need = appState.allData.map(d => d.id).filter(id => !appState.durations[id]);
  let changed = false;
  for (let i = 0; i < need.length; i += 50) {
    try {
      const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${need.slice(i, i + 50).join(',')}&key=${API_KEY}`);
      const data = await res.json();
      (data.items || []).forEach(v => {
        const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec((v.contentDetails || {}).duration || '');
        const sec = m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0;
        if (sec > 0 && !appState.durations[v.id]) { appState.durations[v.id] = sec; changed = true; }
      });
    } catch (e) { break; }
  }
  if (changed) { appState.save(); renderList(); renderPlayerMeta(); renderContinue(); updateTimeline(); if (!$('poster').hidden) showPoster(true); }
}
function showUI() { $("skeleton").style.display = "none"; $("player-content").style.display = "block"; }

// ---------- Topics from the video description ----------
function parseChapters(desc) {
  const out = []; if (!desc) return out;
  String(desc).split(/\n/).forEach(line => {
    let label, h, mm, ss;
    let m = line.match(/^\s*[-•*–]?\s*[\[(]?(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[\])]?\s*[-–—:|.]*\s*(.+?)\s*$/);
    if (m) { h = m[1]; mm = m[2]; ss = m[3]; label = m[4]; }
    else { m = line.match(/^\s*(.+?)[\s\-–—:|(\[]+(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[\])]?\s*$/); if (m) { label = m[1]; h = m[2]; mm = m[3]; ss = m[4]; } }
    if (!m || +ss > 59) return;
    label = label.replace(/^[-–—:|.\s]+|[-–—:|(\[\s]+$/g, ''); if (!label) return;
    out.push({ t: (+h || 0) * 3600 + (+mm) * 60 + (+ss), label });
  });
  return out.length >= 2 ? out.sort((a, b) => a.t - b.t) : [];
}
function richText(text) {   // escaped text with clickable links and times
  return esc(text)
    .replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]]/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`)
    .replace(/(^|[\s(\[])((?:(\d{1,2}):)?(\d{1,2}):(\d{2}))(?=$|[\s)\].,;])/gm, (all, pre, ts, h, mm, ss) => `${pre}<span class="ts-link" onclick="seekTo(${(+h || 0) * 3600 + (+mm) * 60 + (+ss)})">${ts}</span>`);
}
function setTab(tab) { appState.tab = tab; renderStudy(); }
function renderStudy() {
  const item = currentItem(), ch = appState.chapters, desc = item && item.desc;
  $('tabbtn-topics').hidden = !ch.length; $('tabbtn-about').hidden = !desc;
  if ((appState.tab === 'topics' && !ch.length) || (appState.tab === 'about' && !desc)) appState.tab = 'notes';
  $('topics-count').textContent = ch.length || '';
  document.querySelectorAll('.tab').forEach(b => { const on = b.dataset.tab === appState.tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
  ['topics', 'notes', 'about'].forEach(p => { $('pane-' + p).hidden = p !== appState.tab; });
  $('chapters').innerHTML = ch.map((c, i) => `<li><button class="chap" data-i="${i}" onclick="seekTo(${c.t})"><time>${fmtTime(c.t)}</time><span dir="auto">${esc(c.label)}</span></button></li>`).join('');
  $('about-text').innerHTML = desc ? richText(desc) : '';
  highlightChapter(curTime());
}
function highlightChapter(cur) {
  const ch = appState.chapters; if (!ch.length) return;
  let idx = -1; ch.forEach((c, i) => { if (cur >= c.t) idx = i; });
  document.querySelectorAll('#chapters .chap').forEach(b => b.classList.toggle('active', +b.dataset.i === idx));
}

// ---------- Rendering ----------
function durationLabel(id) {
  const dur = appState.durations[id] || 0, prog = appState.progress[id] || 0;
  if (!dur) return '';
  if (inProgress(id)) return Math.max(1, Math.round((dur - prog) / 60)) + ' ' + t('minLeft');
  return Math.round(dur / 60) + ' ' + t('minShort');
}
function inProgress(id) { const dur = appState.durations[id] || 0, prog = appState.progress[id] || 0; return !appState.completed.has(id) && prog > 30 && (!dur || prog < dur * 0.9); }

function renderPlayState() {
  const id = appState.currentId, playing = appState.playing;
  const label = playing ? t('pause') : (id && inProgress(id)) ? t('continueFrom', { t: fmtTime(appState.progress[id]) }) : t('play');
  $('play-btn').innerHTML = ic(playing ? 'pause' : 'play', 'solid') + '<span dir="auto">' + esc(label) + '</span>';
  $('dm-play-icon').innerHTML = '<use href="#i-' + (playing ? 'pause' : 'play') + '"/>';
  $('mini-play').innerHTML = ic(playing ? 'pause' : 'play', 'solid');
}
function renderPlayerMeta() {
  nameFrame();
  const item = currentItem();
  renderPlayState();
  if (!item) { $('dm-title').textContent = t('noShiur'); $('dm-eyebrow').textContent = ''; return; }
  $('hero-info').style.visibility = 'visible';
  const dl = durationLabel(item.id), no = shiurNo(item.id), idx = appState.allData.indexOf(item);
  $('medal-num').textContent = lang() === 'he' ? gematria(no) : no;
  $('player-eyebrow').textContent = hebDate(item.pubDate);
  $('player-title').textContent = item.title;
  const ded = pick((site.dedications || {})[item.id]) || pick(site.dedication);
  $('dedication').hidden = !ded; $('dedication').textContent = ded || '';
  $('player-date').textContent = fmtDate(item.pubDate) + (dl ? ' · ' + dl : '');
  $('dm-title').textContent = item.title;
  $('dm-eyebrow').textContent = eyebrowFor(item);
  const done = appState.completed.has(item.id), b = $('btn-mark-done');
  b.innerHTML = done ? ic("check-circle") + "<span>" + esc(t("doneState")) + "</span>" : ic("circle") + "<span>" + esc(t("markDone")) + "</span>";
  b.classList.toggle("is-done", done); b.setAttribute('aria-pressed', done);
  const fav = appState.favorites.has(item.id);
  $('btn-fav-current').classList.toggle('active', fav); $('btn-fav-current').setAttribute('aria-pressed', fav);
  $('fav-label').textContent = t(fav ? 'savedOne' : 'save');
  $('btn-older').disabled = idx >= appState.allData.length - 1; $('btn-newer').disabled = idx <= 0;
  document.querySelectorAll('#speed-btns button').forEach(x => x.classList.toggle('active', parseFloat(x.dataset.speed) === appState.speed));
  $('dm-speed').textContent = appState.speed + '×';
}

function isNewItem(item, idx) { return idx === 0 && !lsGet('mc_viewed_' + item.id) && (Date.now() - new Date(item.pubDate)) < 10 * 864e5; }

function renderList() {
  const list = $("shiur-list"), empty = $("list-empty"), terms = norm($("search-input").value).split(' ').filter(Boolean), q = terms.length > 0;
  document.querySelectorAll('#list-filters button').forEach(b => b.classList.toggle('active', b.dataset.filter === appState.filter));
  $('sort-label').textContent = t(appState.sortOld ? 'sortOld' : 'sortNew');
  let rows = appState.allData.map((item, idx) => ({ item, idx })).filter(({ item }) => {
    if (appState.filter === 'saved' && !appState.favorites.has(item.id)) return false;
    if (appState.filter === 'todo' && appState.completed.has(item.id)) return false;
    if (appState.filter === 'notes' && !appState.notes[item.id]) return false;
    if (appState.topic && !collectionsOf(item).includes(appState.topic)) return false;
    if (!q) return true;
    const hay = norm(item.title + ' ' + fmtDate(item.pubDate) + ' ' + (item.dateNice || '') + ' ' + hebDate(item.pubDate) + ' ' + hebDate(item.pubDate, 'he') + ' ' + shiurNo(item.id) + ' ' + (item.desc || '') + ' ' + (appState.notes[item.id] || ''));
    return terms.every(x => hay.includes(x));
  });
  if (appState.sortOld) rows = rows.reverse();
  $("list-count").textContent = appState.allData.length ? rows.length : '';
  renderTopicChips();
  list.innerHTML = ""; list.classList.toggle('loading', !appState.allData.length && !appState.loadFailed);
  if (!appState.allData.length && !appState.loadFailed) {   // first visit: placeholders while the playlist loads
    list.innerHTML = Array.from({ length: 6 }, () => '<li class="item sk" aria-hidden="true"><div class="item-thumb"></div><div class="item-body"><i></i><i></i><i class="w"></i></div></li>').join('');
    empty.style.display = 'none'; return;
  }
  if (rows.length === 0) {
    const msg = appState.loadFailed && !appState.allData.length ? ic('wifi-off') + esc(t('loadFail')) + '<br><button class="btn" style="margin-top:14px" onclick="retryLoad()">' + esc(t('retry')) + '</button>' : !appState.allData.length ? '' : q ? ic('search') + esc(t('noResults')) : appState.filter === 'saved' ? ic('heart') + esc(t('noSaved')) : appState.filter === 'todo' ? ic('check-circle') + esc(t('allWatched')) : appState.filter === 'notes' ? ic('note') + esc(t('noNotesList')) : '';
    empty.innerHTML = msg; empty.style.display = msg ? 'block' : 'none';
    return;
  }
  empty.style.display = 'none';
  const frag = document.createDocumentFragment(); let lastMonth = null;
  rows.forEach(({ item, idx }) => {
    const ml = monthLabel(item.pubDate);
    if (ml && ml !== lastMonth) { lastMonth = ml; const h = document.createElement('li'); h.className = 'month'; h.textContent = ml; frag.appendChild(h); }
    const prog = appState.progress[item.id] || 0, dur = appState.durations[item.id] || 0, isComp = appState.completed.has(item.id);
    const percent = isComp ? 100 : (dur > 0 ? Math.min(100, prog / dur * 100) : 0);
    const isActive = item.id === appState.currentId, isFav = appState.favorites.has(item.id), dl = durationLabel(item.id);
    const li = document.createElement("li"); li.className = 'item' + (isActive ? ' active' : ''); li.dataset.id = item.id; li.tabIndex = 0;
    li.innerHTML =
      `<div class="item-thumb"><img src="${thumb(item.id)}" alt="" loading="lazy">${isComp ? '<div class="thumb-done">' + ic("check") + '</div>' : dur ? '<span class="thumb-dur">' + fmtTime(dur) + '</span>' : ''}<div class="item-progress" style="visibility:${percent > 0 && !isComp ? 'visible' : 'hidden'}"><div class="item-progress-fill" style="width:${percent}%"></div></div></div>` +
      `<div class="item-body"><div class="eyebrow num">${esc(eyebrowFor(item, true))}</div><div class="item-title" dir="auto">${hl(item.title, terms)}</div>` + (q ? hitLine(item, terms) : '') +
      `<div class="item-meta num">${isActive ? '<span class="now-playing"><span class="eq"><i></i><i></i><i></i></span>' + esc(t("nowPlaying")) + '</span>' : ''}${isNewItem(item, idx) ? '<span class="new-badge">' + esc(t("newBadge")) + '</span>' : ''}<span>${esc(fmtDate(item.pubDate))}${dl ? ' · ' + esc(dl) : ''}</span>${appState.notes[item.id] ? '<span title="' + esc(t('hasNotes')) + '">' + ic('pencil') + '</span>' : ''}</div></div>` +
      `<button class="fav-btn ${isFav ? 'active' : ''}" aria-label="${esc(t("save"))}" aria-pressed="${isFav}">${ic("heart")}</button>`;
    li.querySelector('.fav-btn').onclick = ev => { ev.stopPropagation(); toggleFav(item.id); };
    li.onclick = ev => { const j = ev.target.closest('.hit-jump'); openShiur(item.id, { scroll: true, time: j ? +j.dataset.t : null }); };
    li.onkeydown = ev => { if (ev.key === 'Enter' && ev.target === li) openShiur(item.id, { scroll: true }); };
    frag.appendChild(li);
  });
  list.appendChild(frag);
}
function hitLine(item, terms) {   // why a shiur matched, when it isn't in the title
  const tt = norm(item.title); if (terms.every(x => tt.includes(x))) return '';
  const note = appState.notes[item.id], inN = note && terms.some(x => norm(note).includes(x));
  const ch = !inN && parseChapters(item.desc).find(c => terms.every(x => norm(c.label).includes(x)));
  if (ch) return `<button class="item-hit hit-jump" data-t="${ch.t}" dir="auto"><b class="num">${ic('clock')}${fmtTime(ch.t)}</b> ${hl(ch.label, terms)}</button>`;
  const src = inN ? note : item.desc, sn = src ? snippet(src, terms) : '';
  return sn ? `<div class="item-hit" dir="auto"><b>${esc(t(inN ? 'inNotes' : 'inDesc'))}</b> ${sn}</div>` : '';
}
function onSearch() { $('search-clear').hidden = !$('search-input').value; renderList(); }
function clearSearch() { $('search-input').value = ''; onSearch(); $('search-input').focus(); }
function retryLoad() { appState.loadFailed = false; renderList(); fetchAllData(); }
function setFilter(f) { appState.filter = f; renderList(); }
function toggleSort() { appState.sortOld = !appState.sortOld; lsSet('mc_sort', appState.sortOld ? 'old' : 'new'); renderList(); }
function surprise() {
  const pool = appState.allData.filter(d => !appState.completed.has(d.id) && d.id !== appState.currentId);
  if (!pool.length) { showToast(t('surpriseNone')); return; }
  openShiur(pool[Math.floor(Math.random() * pool.length)].id, { scroll: true });
}
function stepShiur(dir) {
  const idx = appState.allData.findIndex(d => d.id === appState.currentId), next = appState.allData[idx + dir];
  if (idx < 0) return;
  if (!next) { showToast(t(dir > 0 ? 'firstOne' : 'lastOne')); return; }
  openShiur(next.id, { autoplay: appState.playing });
}

// ---------- Continue where you left off ----------
let continueDismissed = false;
function continueTarget() {
  const last = lsGet('lastWatched');
  if (continueDismissed || !last || last === appState.currentId || !inProgress(last)) return null;
  return appState.allData.find(d => d.id === last) || null;
}
function renderContinue() {
  const item = continueTarget(), card = $('continue-card');
  card.hidden = !item; if (!item) return;
  const dur = appState.durations[item.id] || 0, prog = appState.progress[item.id] || 0;
  $('continue-img').src = thumb(item.id);
  $('continue-title').textContent = item.title;
  $('continue-fill').style.width = (dur ? Math.min(100, prog / dur * 100) : 12) + '%';
  $('continue-left').textContent = dur ? Math.max(1, Math.round((dur - prog) / 60)) + ' ' + t('minLeft') : t('continueBtn');
}
function dismissContinue() { continueDismissed = true; renderContinue(); }
function resumeLast() { const item = continueTarget(); if (item) openShiur(item.id, { scroll: true }); }

// ---------- Sharing ----------
function getFullUrl() { return window.location.href.split('?')[0].split('#')[0]; }
function copyText(text, msg) {
  const done = () => showToast(msg);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => legacyCopy(text, done));
  else legacyCopy(text, done);
}
function legacyCopy(text, done) { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
function shareLink(withTime) {
  const item = currentItem(); if (!item) return;
  let url = getFullUrl() + '?v=' + item.id;
  if (withTime) url += '&t=' + Math.floor(curTime());
  $("share-dropdown").classList.remove("active");
  if (navigator.share) navigator.share({ title: item.title, url }).catch(() => {});
  else copyText(url, t("linkCopied"));
}
function shareToWhatsApp() {
  const item = currentItem(); if (!item) return;
  const text = `${item.title}\n${fmtDate(item.pubDate)}\n\n${getFullUrl()}?v=${item.id}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  $("share-dropdown").classList.remove("active");
}
function toggleShareMenu(e) { e.stopPropagation(); $("share-dropdown").classList.toggle("active"); }
window.addEventListener('click', () => $("share-dropdown").classList.remove("active"));

// ---------- Email, questions & notifications ----------
function subscribeEmail() {
  const input = $("email-input"), email = input.value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { showToast(t("emailBad")); input.focus(); return; }
  input.value = ""; showToast(t("emailSent"));
  window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(t("emailSubject")) + "&body=" + encodeURIComponent(t("emailBodyPrefix") + email);
}
function withOneSignal(fn) { window.OneSignalDeferred = window.OneSignalDeferred || []; OneSignalDeferred.push(async OneSignal => { try { await fn(OneSignal); } catch (e) {} }); }
function pushIsOn(OneSignal) { return !!(OneSignal.Notifications.permission && OneSignal.User.PushSubscription.optedIn); }
function refreshNotifUI() { withOneSignal(OneSignal => { const on = pushIsOn(OneSignal); $('notif-btn').classList.toggle('is-on', on); $('notif-btn').setAttribute('aria-pressed', on); $('set-notif').setAttribute('aria-checked', on); }); }
function promptNotifications() {
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function (OneSignal) {
    try {
      if (OneSignal.Notifications.permissionNative === 'denied') { showToast(t("notifBlocked"), 5000); return; }
      if (pushIsOn(OneSignal)) {
        if (confirm(t("notifConfirmOff"))) { await OneSignal.User.PushSubscription.optOut(); showToast(t("notifOff")); }
      } else if (OneSignal.Notifications.permission) {
        await OneSignal.User.PushSubscription.optIn(); showToast(t("notifOn"));
      } else {
        await OneSignal.Notifications.requestPermission();
        if (OneSignal.Notifications.permission) showToast(t("notifOn"));
      }
    } catch (e) { showToast(t("notifBlocked"), 5000); }
    refreshNotifUI();
  });
}
withOneSignal(OneSignal => {
  OneSignal.Notifications.addEventListener('permissionChange', refreshNotifUI);
  OneSignal.User.PushSubscription.addEventListener('change', refreshNotifUI);
  refreshNotifUI();
});

// ---------- Controls ----------
let wakeLock = null;
function keepAwake(on) {
  try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { wakeLock = w; }).catch(() => {}); else if (!on && wakeLock) { wakeLock.release(); wakeLock = null; } } catch (e) {}
}
function toggleDrivingMode() {
  const on = $("driving-mode").classList.toggle('active'), id = appState.currentId;
  if (on) backPush({ id: 'driving-mode' }); else backDrop('driving-mode');
  if (on && id && audioMap[id]) { const at = curTime(), was = appState.playing; if (player && player.pauseVideo) player.pauseVideo(); setPlaying(false); startAudio(id, at, was); }
  else if (!on) { stopAudio(true); darkScreen(false); }
  keepAwake(on && !aud.on);   // real audio needs no screen; the YouTube player does
  renderAudioNote(); updateAudioUI(); renderSleep(); updateMini();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && $('driving-mode').classList.contains('active') && !aud.on) keepAwake(true); });
function togglePlay() {
  if (aud.on) { aEl.paused ? aEl.play().catch(() => {}) : aEl.pause(); return; }
  if (!player || !player.getPlayerState || !appState.playerReady) { appState.pendingPlay = true; showPoster(false); return; }
  hideUpNext();
  if (player.getPlayerState() === 1) player.pauseVideo(); else { showPoster(false); player.playVideo(); }
}
function seek(s) { if (!appState.currentId) return; setPos(curTime() + s); setTimeout(() => { updateAudioUI(); updateMini(); updateTimeline(); }, 150); }
function seekTo(s) { setPos(s); if (aud.on) aEl.play().catch(() => {}); else if (player && player.playVideo) player.playVideo(); highlightChapter(s); if (window.innerWidth < 1000 && !aud.on) goHome(); }
function seekFromBar(ev) {
  const dur = curDur(); if (!dur) return;
  const r = $('dm-bar').getBoundingClientRect(); setPos(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * dur); setTimeout(updateAudioUI, 150);
}
function updateAudioUI() {
  if (!$('driving-mode').classList.contains('active')) return;
  const cur = curTime(), dur = curDur();
  $('dm-cur').textContent = fmtTime(cur); $('dm-dur').textContent = dur ? fmtTime(dur) : '–:––';
  $('dm-fill').style.width = (dur ? Math.min(100, cur / dur * 100) : 0) + '%';
  const c = chapterAt(cur); $('dm-chapter').textContent = c ? c.label : ''; $('dm-chapter').hidden = !c;
}
function setSpeed(s) { appState.speed = s; appState.save(); aEl.playbackRate = s; if (player && player.setPlaybackRate) player.setPlaybackRate(s); renderPlayerMeta(); }
function cycleSpeed() { setSpeed(SPEEDS[(SPEEDS.indexOf(appState.speed) + 1) % SPEEDS.length]); }

// Sleep timer (listening mode)
const SLEEP_STEPS = ['off', 15, 30, 60, 'end'];
const sleep = { mode: 'off', until: 0, timer: null };
function clearSleep() { sleep.mode = 'off'; sleep.until = 0; clearInterval(sleep.timer); renderSleep(); }
function cycleSleep() {
  const next = SLEEP_STEPS[(SLEEP_STEPS.indexOf(sleep.mode) + 1) % SLEEP_STEPS.length];
  clearSleep(); sleep.mode = next;
  if (typeof next === 'number') {
    sleep.until = Date.now() + next * 60000;
    sleep.timer = setInterval(() => {
      if (Date.now() >= sleep.until) { clearSleep(); pauseAll(); showToast(t('sleepDone'), 5000); } else renderSleep();
    }, 1000);
    showToast(t('sleepSet', { m: next }));
  } else showToast(t(next === 'end' ? 'sleepSetEnd' : 'sleepCleared'));
  renderSleep();
}
function renderSleep() {
  $('dm-sleep').classList.toggle('is-on', sleep.mode !== 'off');
  $('dm-sleep-label').textContent = sleep.mode === 'off' ? t('sleepOff') : sleep.mode === 'end' ? t('sleepEnd') : fmtTime((sleep.until - Date.now()) / 1000);
}

// Dialogs: focus moves in, stays in, and returns to where it came from.
const FOCUSABLE = 'button:not([disabled]), [href], input:not([type="file"]), textarea, [tabindex]:not([tabindex="-1"])';
const focusStack = [];
const topOverlay = () => { const all = [...document.querySelectorAll('.overlay.active')]; return all[all.length - 1] || null; };
function openOverlay(id) {
  const o = $(id); if (o.classList.contains('active')) return;
  focusStack.push(document.activeElement); o.classList.add('active'); updateMini(); backPush({ id });
  $('install-banner').style.display = 'none';
  const target = o.querySelector('[data-autofocus]') || o.querySelector('.modal-close') || o.querySelector(FOCUSABLE);
  setTimeout(() => { try { (target || o).focus({ preventScroll: true }); } catch (e) {} }, 40);
}
function closeOverlay(id) {
  const o = $(id); if (!o.classList.contains('active')) return;
  o.classList.remove('active'); updateMini(); backDrop(id);
  if (id === 'tour-overlay') lsSet('mc_welcomed', '1');
  const f = focusStack.pop(); try { if (f && f.focus && document.contains(f)) f.focus({ preventScroll: true }); } catch (e) {}
}
const KEYS = [['Space · K', 'kPlay'], ['J · ←', 'kBack'], ['L · →', 'kFwd'], ['N', 'kNext'], ['P', 'kPrev'], ['S', 'kSave'], ['T', 'kMark'], ['/', 'kSearch'], ['A', 'kListen'], ['?', 'kHelp'], [(/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' · K', 'kCmd'], ['Esc', 'kClose']];
function renderKeys() { $('keys-list').innerHTML = KEYS.map(([k, d]) => `<div><dt>${k.split(' · ').map(x => '<kbd>' + esc(x) + '</kbd>').join('')}</dt><dd>${esc(t(d))}</dd></div>`).join(''); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('dark-screen').classList.contains('active')) { darkScreen(false); return; }
    const o = topOverlay(); if (!o) return;
    if (o.id === 'driving-mode') toggleDrivingMode(); else closeAny(o);
    return;
  }
  if (e.key === 'Tab') {   // keep focus inside the open dialog
    const o = topOverlay(); if (!o) return;
    const f = [...o.querySelectorAll(FOCUSABLE)].filter(x => x.offsetParent !== null); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || !o.contains(document.activeElement))) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && (document.activeElement === z || !o.contains(document.activeElement))) { e.preventDefault(); a.focus(); }
    return;
  }
  const el = e.target, typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '?' || (e.code === 'Slash' && e.shiftKey)) { e.preventDefault(); if (!topOverlay()) openOverlay('keys-overlay'); return; }
  const o = topOverlay(); if (o && o.id !== 'driving-mode') return;
  const c = e.code;   // physical keys, so shortcuts also work on a Hebrew keyboard layout
  if (c === 'Space' || c === 'KeyK') { if (el && el.tagName === 'BUTTON' && c === 'Space') return; e.preventDefault(); togglePlay(); }
  else if (c === 'ArrowLeft' || c === 'KeyJ') { e.preventDefault(); seek(-15); }
  else if (c === 'ArrowRight' || c === 'KeyL') { e.preventDefault(); seek(30); }
  else if (o) return;
  else if (c === 'KeyN') stepShiur(-1);
  else if (c === 'KeyP') stepShiur(1);
  else if (c === 'KeyS') toggleFav(appState.currentId);
  else if (c === 'KeyT') { e.preventDefault(); setTab('notes'); insertTimestamp(); }
  else if (c === 'Slash') { e.preventDefault(); $('search-input').focus(); $('search-input').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  else if (c === 'KeyA') toggleDrivingMode();
});

function toggleFav(id, quiet) {
  if (!id) return; const had = appState.favorites.has(id);
  had ? appState.favorites.delete(id) : appState.favorites.add(id); appState.save(); renderList(); renderPlayerMeta(); buzz();
  if (had && !quiet) showToast(t('removedSaved'), 5000, { label: t('undo'), fn: () => toggleFav(id, true) });
}
function toggleAutoPlay() { appState.autoPlay = !appState.autoPlay; appState.save(); updateSettingsUI(); showToast(t(appState.autoPlay ? "autoplayOn" : "autoplayOff")); }
function toggleManualComplete() {
  const id = appState.currentId; if (!id) return;
  if (appState.completed.has(id)) {
    appState.completed.delete(id); appState.save(); renderList(); renderPlayerMeta(); renderMyWeek();
    showToast(t('unmarked'), 5000, { label: t('undo'), fn: () => { appState.completed.add(id); appState.save(); renderList(); renderPlayerMeta(); renderMyWeek(); } });
  } else markCompleted(id);
}
function openMore() { updateSettingsUI(); refreshNotifUI(); openOverlay('more-overlay'); }
function goHome() { backScroll(0); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function goList() { backScroll($('list-section').getBoundingClientRect().top + scrollY); $('list-section').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

// ---------- The phone's back button ----------
// Every window that opens and every jump between parts of the page adds one step to the browser history,
// so Back closes or returns one step at a time instead of leaving the app. On the home screen with nothing
// open, the first Back asks for a second press before the app closes.
var backStack = [], backSkip = 0, backQueued = 0, backBusy = false, backBottom = false, backExitTimer = 0;
const BACK_SID = Math.random().toString(36).slice(2);
function backState(kind) { try { history.pushState({ mc: kind, sid: BACK_SID }, ''); } catch (e) {} }
function backPush(entry) {
  if (backBusy) return;
  if (backBottom) { backBottom = false; clearTimeout(backExitTimer); backState('base'); }
  backStack.push(entry);
  if (backSkip) backQueued++; else backState('step');   // wait until a pending history.back() has landed
}
// something was closed on screen (X, Esc, swipe): take its step out of the history as well
function backDrop(id) {
  if (backBusy) return;
  for (let i = backStack.length - 1; i >= 0; i--) {
    if (backStack[i].id !== id) continue;
    if (i === backStack.length - 1) { backStack.pop(); backSkip++; history.back(); }
    else backStack[i].dead = true;
    return;
  }
}
// remember where the page was before a jump, so Back returns there
function backScroll(target) { if (Math.abs(scrollY - target) > 150) backPush({ y: scrollY }); }
function backUndo(e) {
  backBusy = true;
  try {
    if (e.y != null) window.scrollTo({ top: e.y, behavior: reduceMotion() ? 'auto' : 'smooth' });
    else if (e.id === 'dark-screen') darkScreen(false);
    else if (e.id === 'driving-mode') { if ($('driving-mode').classList.contains('active')) toggleDrivingMode(); }
    else { const o = $(e.id); if (o && o.classList.contains('active')) closeAny(o); }
  } finally { backBusy = false; }
}
addEventListener('popstate', ev => {
  if (backSkip) { if (--backSkip === 0) while (backQueued) { backQueued--; backState('step'); } return; }
  const st = ev.state || {};
  if (st.sid && st.sid !== BACK_SID) { history.back(); return; }      // steps left over from before a reload
  if (backStack.length) {
    const e = backStack.pop();
    if (e.dead) history.back(); else backUndo(e);
    return;
  }
  if (st.mc === 'base') return;
  // below the app's first step: Back is about to close the app
  const o = topOverlay();
  if ($('dark-screen').classList.contains('active')) { backBusy = true; darkScreen(false); backBusy = false; backState('base'); }
  else if (o) { backBusy = true; if (o.id === 'driving-mode') toggleDrivingMode(); else closeAny(o); backBusy = false; backState('base'); }
  else if (scrollY > 300) { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); backState('base'); }
  else {
    backBottom = true; showToast(t('backExit'), 2500);
    clearTimeout(backExitTimer); backExitTimer = setTimeout(() => { if (backBottom) { backBottom = false; backState('base'); } }, 2500);
  }
});
backState('base');

// ---------- My learning ----------
function openStats() {
  const s = appState.stats, total = appState.allData.length, done = appState.allData.filter(d => appState.completed.has(d.id)).length;
  const hours = s.totalSeconds / 3600, count = appState.completed.size;
  $('stat-streak').textContent = currentStreak();
  $('stat-best').textContent = (s.best || 0) > 1 ? t('bestStreak', { n: s.best }) : '';
  $('stat-hours').textContent = hours.toFixed(1);
  $('stat-completed').textContent = count;
  $('stat-progress-text').textContent = total ? t('statsOf', { a: done, b: total }) : '';

  // last 7 days — one series, so the title names it and no legend is needed
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push({ d, min: Math.round((s.days[dayStr(d)] || 0) / 60) }); }
  const max = Math.max(10, ...days.map(x => x.min)), sum = days.reduce((a, x) => a + x.min, 0);
  const wd = new Intl.DateTimeFormat(lang() === 'he' ? 'he-IL' : 'en-US', { weekday: 'narrow' }), full = new Intl.DateTimeFormat(lang() === 'he' ? 'he-IL' : 'en-US', { weekday: 'long' });
  const peak = days.reduce((a, x, i) => x.min > days[a].min ? i : a, 0);
  $('week-total').textContent = t('weekTotal', { m: sum });
  $('week-chart').setAttribute('aria-label', days.map(x => full.format(x.d) + ': ' + t('minDay', { m: x.min })).join(', '));
  $('week-chart').innerHTML = days.map((x, i) => `<div class="week-col${i === 6 ? ' is-today' : ''}"><span class="tip">${esc(full.format(x.d))} · ${esc(t('minDay', { m: x.min }))}</span>${x.min && (i === 6 || i === peak) ? '<em>' + x.min + '</em>' : ''}<i data-h="${x.min ? Math.max(4, x.min / max * 72) : 0}" style="height:0"></i></div>`).join('');
  $('week-days').innerHTML = days.map((x, i) => `<span class="${i === 6 ? 'is-today' : ''}">${esc(wd.format(x.d))}</span>`).join('');

  const badges = badgeList();
  markSeg('set-goal', appState.goal); $('goal-text').textContent = appState.goal ? t('goalText', { m: appState.goal }) : t('goalNone');
  renderHeat();
  $('badges').innerHTML = badges.map(([n, k, on]) => `<div class="badge${on ? ' on' : ''}"><b>${on ? ic('check') : n}</b>${esc(t(k))}</div>`).join('');
  $('badge-count').textContent = badges.filter(b => b[2]).length + ' / ' + badges.length;

  openOverlay('stats-overlay');
  $('stat-progress-fill').style.width = '0%';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('stat-progress-fill').style.width = (total ? done / total * 100 : 0) + '%';
    document.querySelectorAll('#week-chart i').forEach(b => { b.style.height = b.dataset.h + 'px'; });
  }));
}

let toastTimer;
function showToast(m, ms, action) {
  const el = $("toast"), btn = $('toast-act');
  $('toast-msg').textContent = m; btn.hidden = !action; el.classList.toggle('has-act', !!action);
  if (action) { btn.textContent = action.label; btn.onclick = () => { el.classList.remove('show'); clearTimeout(toastTimer); action.fn(); }; }
  el.classList.toggle('long', m.length > 44); el.classList.add("show"); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms || (action ? 5000 : 2800));
}

// ---------- Mini player ----------
let heroVisible = true;
if ('IntersectionObserver' in window) new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; updateMini(); $('tab-home').classList.toggle('tab-on', heroVisible); }, { threshold: 0.15 }).observe($('video-box').closest('.frame'));
if ('IntersectionObserver' in window) new IntersectionObserver(es => { $('tab-list').classList.toggle('tab-on', es[0].isIntersecting && !heroVisible); }, { threshold: 0 }).observe($('list-section'));
function updateMini() {
  const item = currentItem(), show = !!item && !heroVisible && !document.querySelector('.overlay.active');
  $('mini').classList.toggle('show', show); $('mini').inert = !show; if (!show) return;
  const cur = curTime(), dur = curDur();
  if ($('mini-img').dataset.id !== item.id) { $('mini-img').src = thumb(item.id); $('mini-img').dataset.id = item.id; }
  $('mini-title').textContent = item.title;
  $('mini-sub').textContent = fmtTime(cur) + (dur ? ' / ' + fmtTime(dur) : '');
  $('mini-fill').style.width = (dur ? Math.min(100, cur / dur * 100) : 0) + '%';
}

// ---------- Notes ----------
let noteTimer, savedTimer;
function saveNotesNow() {
  const id = appState.currentId; if (!id) return;
  const v = $("notes-input").value;
  if (v) appState.notes[id] = v; else delete appState.notes[id];
  appState.save();
  $('save-state').classList.add('show'); clearTimeout(savedTimer); savedTimer = setTimeout(() => $('save-state').classList.remove('show'), 1600);
}
$("notes-input").addEventListener('input', () => { clearTimeout(noteTimer); noteTimer = setTimeout(saveNotesNow, 450); });
function insertTimestamp() {
  if (!appState.currentId) return;
  if (!appState.isNoteEditMode) toggleNoteMode();
  const sec = Math.floor(curTime()), ts = `[${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}] `;
  const el = $("notes-input"), a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? el.value.length;
  const lead = (a > 0 && el.value[a - 1] !== '\n') ? '\n' : '';
  el.value = el.value.slice(0, a) + lead + ts + el.value.slice(b);
  el.focus(); el.selectionStart = el.selectionEnd = a + lead.length + ts.length;
  saveNotesNow();
}
function updateNoteBtnUI() { $('note-mode-btn').innerHTML = appState.isNoteEditMode ? ic("eye") + "<span>" + esc(t("view")) + "</span>" : ic("pencil") + "<span>" + esc(t("edit")) + "</span>"; }
function toggleNoteMode() {
  appState.isNoteEditMode = !appState.isNoteEditMode;
  const input = $("notes-input"), display = $("notes-display");
  if (appState.isNoteEditMode) { input.style.display = "block"; display.style.display = "none"; }
  else { updateNotesDisplay(input.value); input.style.display = "none"; display.style.display = "block"; }
  updateNoteBtnUI();
}
function updateNotesDisplay(text) {
  const d = $("notes-display");
  d.classList.toggle('is-empty', !text);
  d.innerHTML = text ? esc(text).replace(/\[(\d+):(\d{2})\]/g, (m, mm, ss) => `<span class="ts-link" onclick="seekTo(${parseInt(mm) * 60 + parseInt(ss)})">${m}</span>`) : esc(t("noNotes"));
}
function downloadText(text, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const noteHead = item => item.title + '\n' + fmtDate(item.pubDate) + '\n' + getFullUrl() + '?v=' + item.id + '\n\n';
function exportNotes() {
  const text = $("notes-input").value, item = currentItem();
  if (!text) { showToast(t("noNotesExport")); return; }
  downloadText((item ? noteHead(item) : '') + text, "shiur-notes" + (item ? '-' + item.pubDate.slice(0, 10) : '') + ".txt");
}
const notedItems = () => appState.allData.filter(d => appState.notes[d.id]);
function openNotesLib() { persist(); $('lib-search').value = ''; renderNotesLib(); openOverlay('lib-overlay'); }
function renderNotesLib() {
  const all = notedItems(), terms = norm($('lib-search').value).split(' ').filter(Boolean);
  const items = terms.length ? all.filter(d => { const h = norm(d.title + ' ' + appState.notes[d.id]); return terms.every(x => h.includes(x)); }) : all;
  $('lib-count').textContent = t('notesCount', { n: all.length });
  $('lib-actions').hidden = !all.length; $('lib-search-wrap').hidden = all.length < 3;
  $('lib-list').innerHTML = items.length ? items.map(d => `<button class="lib-item" onclick="closeOverlay('lib-overlay'); openShiur('${esc(d.id)}', { scroll: true, autoplay: false }); setTab('notes')"><span class="eyebrow num">${esc(eyebrowFor(d, true))}</span><b dir="auto">${hl(d.title, terms)}</b><p dir="auto">${terms.length ? snippet(appState.notes[d.id], terms) || hl(appState.notes[d.id], terms) : esc(appState.notes[d.id])}</p></button>`).join('')
    : `<div class="empty-state">${ic(all.length ? 'search' : 'note')}${esc(t(all.length ? 'libNoMatch' : 'libEmpty'))}</div>`;
}
function printNotes(items) {
  if (!items.length) { showToast(t('noNotesExport')); return; }
  const area = $('print-area');
  area.setAttribute('dir', lang() === 'he' ? 'rtl' : 'ltr');
  area.innerHTML = `<header class="pr-head"><img src="icon-192.png" alt=""><div><div class="pr-eyebrow">${esc(t('appName'))} · ${esc(t('appSub'))}</div><h1>${esc(t('printHead'))}</h1></div></header>` +
    items.map(d => `<article class="pr-item"><div class="pr-meta">${esc(eyebrowFor(d))} · ${esc(fmtDate(d.pubDate))}</div><h2 dir="auto">${esc(d.title)}</h2><div class="pr-notes" dir="auto">${esc(appState.notes[d.id]).replace(/\[(\d+:\d{2})\]/g, '<span class="pr-ts">$1</span>')}</div></article>`).join('') +
    `<footer class="pr-foot">${esc(t('printFrom', { d: fmtDate(new Date()) }))}</footer>`;
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => { window.print(); setTimeout(done, 1000); }, 80);
}
function printCurrentNotes() { persist(); const it = currentItem(); if (!it || !appState.notes[it.id]) { showToast(t('noNotesExport')); return; } printNotes([it]); }
function printAllNotes() { persist(); printNotes(notedItems()); }
function exportAllNotes() {
  const items = notedItems(); if (!items.length) { showToast(t('noNotesExport')); return; }
  downloadText(items.map(d => noteHead(d) + appState.notes[d.id]).join('\n\n────────────────────\n\n'), 'mekor-chaim-notes.txt');
}

// ---------- Backup ----------
const BACKUP_SKIP = ['mc_all_data'];
function exportBackup() {
  persist();
  const data = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if ((k.startsWith('mc_') || k === 'theme' || k === 'lastWatched') && !BACKUP_SKIP.includes(k)) data[k] = localStorage.getItem(k); } } catch (e) {}
  downloadText(JSON.stringify({ app: 'mekor-chaim-shiurim', version: 1, saved: new Date().toISOString(), data }), 'mekor-chaim-backup-' + todayStr() + '.json');
  showToast(t('backupDone'));
}
function importBackup(input) {
  const file = input.files && input.files[0]; input.value = ''; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (!obj || obj.app !== 'mekor-chaim-shiurim' || typeof obj.data !== 'object') throw new Error('bad');
      if (!confirm(t('restoreConfirm'))) return;
      Object.keys(obj.data).forEach(k => { if ((k.startsWith('mc_') || k === 'theme' || k === 'lastWatched') && typeof obj.data[k] === 'string') localStorage.setItem(k, obj.data[k]); });
      restoring = true; location.reload();
    } catch (e) { showToast(t('restoreBad'), 5000); }
  };
  reader.readAsText(file);
}

// ---------- Welcome tour ----------
const TOUR = [['play', 'tour1'], ['clock', 'tour2'], ['heart', 'tour3'], ['bell', 'tour4']];
let tourStep = 0;
function renderTour() {
  const [icon, key] = TOUR[tourStep], last = tourStep === TOUR.length - 1;
  $('tour-ic').innerHTML = ic(icon); $('tour-title').textContent = t(key + 'T'); $('tour-text').textContent = t(key);
  $('tour-dots').innerHTML = TOUR.map((_, i) => `<i class="${i === tourStep ? 'on' : ''}"></i>`).join('');
  $('tour-next').textContent = t(last ? 'tourDone' : 'tourNext'); $('tour-extra').hidden = !last;
}
function openTour(step) { tourStep = step || 0; renderTour(); openOverlay('tour-overlay'); }
function tourNext() { if (tourStep < TOUR.length - 1) { tourStep++; renderTour(); } else closeTour(); }
function closeTour() { lsSet('mc_welcomed', '1'); closeOverlay('tour-overlay'); }

// ---------- Quote card studio ----------
const QUOTE_STYLES = {
  ink:       { bg: ['#0f4657', '#082c38'], text: '#f7f1e3', accent: '#d9b064', soft: 'rgba(247,241,227,0.66)', frame: 'rgba(217,176,100,0.55)', wave: 'rgba(247,241,227,0.13)' },
  parchment: { bg: ['#f8f2e4', '#ece2cc'], text: '#17262b', accent: '#166e8a', soft: 'rgba(23,38,43,0.62)',   frame: 'rgba(23,38,43,0.34)',    wave: 'rgba(22,110,138,0.2)' },
  night:     { bg: ['#16191a', '#090b0c'], text: '#f1ead9', accent: '#cba660', soft: 'rgba(241,234,217,0.58)', frame: 'rgba(203,166,96,0.5)',   wave: 'rgba(203,166,96,0.16)' },
  tide:      { bg: ['#1a7c9b', '#0e566e'], text: '#ffffff', accent: '#ffe2a6', soft: 'rgba(255,255,255,0.76)', frame: 'rgba(255,255,255,0.4)',  wave: 'rgba(255,255,255,0.2)' }
};
const quoteState = { style: lsGet('mc_quote_style') || 'ink', format: 'square' };
if (!QUOTE_STYLES[quoteState.style]) quoteState.style = 'ink';
const isHeb = s => /[֐-׿]/.test(s);

function renderQuoteStyles() {
  $('quote-styles').innerHTML = Object.keys(QUOTE_STYLES).map(k => { const s = QUOTE_STYLES[k];
    return `<button class="swatch ${k === quoteState.style ? 'active' : ''}" onclick="setQuoteStyle('${k}')" aria-pressed="${k === quoteState.style}"><i style="background:linear-gradient(${s.bg[0]},${s.bg[1]});color:${s.accent}">“</i>${esc(t('style' + k[0].toUpperCase() + k.slice(1)))}</button>`; }).join('');
  document.querySelectorAll('#quote-formats button').forEach(b => b.classList.toggle('active', b.dataset.fmt === quoteState.format));
}
function setQuoteStyle(k) { quoteState.style = k; lsSet('mc_quote_style', k); renderQuoteStyles(); drawQuote(); }
function setQuoteFormat(f) { quoteState.format = f; renderQuoteStyles(); drawQuote(); }
function openQuoteCreator() {
  const n = $('notes-input'), sel = n.value.substring(n.selectionStart || 0, n.selectionEnd || 0).replace(/\[\d+:\d{2}\]\s*/g, '').trim();
  if (sel) $('quote-text').value = sel.slice(0, 280);
  openOverlay('quote-overlay');
  $('quote-copy').style.display = (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) ? '' : 'none';
  renderQuoteStyles(); drawQuote();
  const sample = $('quote-text').value || 'Aא';
  if (document.fonts && document.fonts.load) Promise.all([
    document.fonts.load('500 60px "Frank Ruhl Libre"', sample), document.fonts.load('700 60px "Frank Ruhl Libre"', sample + 'Rabbi Zish Kohn הרב זיש כהן'),
    document.fonts.load('900 60px "Frank Ruhl Libre"', '“״'), document.fonts.load('600 24px Inter', 'A'), document.fonts.load('600 24px Heebo', 'א')
  ]).then(drawQuote).catch(() => {});
}

function wrapLines(ctx, text, maxWidth) {
  const out = [];
  text.split(/\n/).forEach(par => {
    let line = '';
    par.split(/\s+/).filter(Boolean).forEach(word => {
      while (ctx.measureText(word).width > maxWidth && word.length > 1) {   // break a word that is wider than the card
        let cut = word.length - 1; while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > maxWidth) cut--;
        if (line) { out.push(line); line = ''; } out.push(word.slice(0, cut)); word = word.slice(cut);
      }
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && line) { out.push(line); line = word; } else line = test;
    });
    if (line) out.push(line);
  });
  return out;
}
function spaced(ctx, text, x, y, spacing) {   // centred, letter-spaced caption
  if ('letterSpacing' in ctx) { ctx.letterSpacing = spacing + 'px'; ctx.fillText(text, x + spacing / 2, y); ctx.letterSpacing = '0px'; }
  else ctx.fillText(text, x, y);
}

function drawQuote() {
  const cv = $('quote-canvas'), story = quoteState.format === 'story', W = 1080, H = story ? 1920 : 1080;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d'), S = QUOTE_STYLES[quoteState.style];
  const raw = $('quote-text').value.replace(/\s+\n/g, '\n').trim();
  $('quote-count').textContent = $('quote-text').value.length + ' / 280';
  const text = raw || t('quoteEmpty'), heb = raw ? isHeb(raw) : lang() === 'he';
  const serif = '"Frank Ruhl Libre", "Times New Roman", serif', sans = heb ? 'Heebo, Inter, sans-serif' : 'Inter, Heebo, sans-serif';
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.direction = heb ? 'rtl' : 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

  // ground
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.bg[0]); g.addColorStop(1, S.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // double-rule frame, as on the title page of a sefer
  const m = 52; ctx.strokeStyle = S.frame;
  ctx.lineWidth = 3; ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
  ctx.lineWidth = 1.5; ctx.strokeRect(m + 14, m + 14, W - 2 * (m + 14), H - 2 * (m + 14));

  // waves from the logo, rising from the foot of the card
  ctx.save(); ctx.beginPath(); ctx.rect(m + 15, m + 15, W - 2 * (m + 15), H - 2 * (m + 15)); ctx.clip();
  ctx.strokeStyle = S.wave; ctx.lineWidth = 2.5;
  const waveTop = H - (story ? 300 : 190);
  for (let k = 0; k < (story ? 8 : 5); k++) {
    const y0 = waveTop + k * 26; ctx.globalAlpha = 0.35 + k * 0.13 > 1 ? 1 : 0.35 + k * 0.13; ctx.beginPath();
    for (let x = 0; x <= W; x += 8) { const y = y0 + Math.sin((x + k * 54) / 190 * Math.PI * 2) * 9; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;

  // masthead line
  const topY = story ? 250 : 150;
  ctx.fillStyle = S.soft; ctx.font = `600 ${(heb ? 30 : 24) + (story ? 4 : 0)}px ${sans}`;
  spaced(ctx, heb ? 'מקור חיים · סטטן איילנד' : 'MEKOR CHAIM  ·  STATEN ISLAND', W / 2, topY, heb ? 2 : 7);

  // attribution block, anchored above the waves
  const item = currentItem(), nameY = H - (story ? 440 : 262);
  ctx.fillStyle = S.accent; ctx.fillRect(W / 2 - 36, nameY - 76, 72, 3);
  ctx.fillStyle = S.text; ctx.font = `700 ${(heb ? 50 : 46) + (story ? 12 : 0)}px ${serif}`;
  ctx.fillText(heb ? 'הרב זיש כהן' : 'Rabbi Zish Kohn', W / 2, nameY);
  ctx.fillStyle = S.soft; ctx.font = `500 ${(heb ? 28 : 23) + (story ? 4 : 0)}px ${sans}`;
  const subline = heb ? 'שיעור שבועי' + (item ? ' · ' + hebDate(item.pubDate, 'he') : '') : ('Weekly shiur' + (item ? ' · ' + fmtDate(item.pubDate, 'en') : '')).toUpperCase();
  spaced(ctx, subline, W / 2, nameY + (story ? 58 : 50), heb ? 1 : 4);

  // quote, fitted to the space between masthead and attribution
  const regionTop = topY + 60, regionBottom = nameY - 120, regionH = regionBottom - regionTop, maxW = W - 2 * (story ? 150 : 160);
  const ornH = 96, gap = 34; let size = story ? 92 : 80, lines, lh;
  const weight = raw.length > 90 ? 500 : 700;
  for (; size >= 30; size -= 2) {
    ctx.font = `${weight} ${size}px ${serif}`; lh = size * (heb ? 1.42 : 1.34); lines = wrapLines(ctx, text, maxW);
    if (ornH + gap + lines.length * lh <= regionH) break;
  }
  const blockH = ornH + gap + lines.length * lh, startY = regionTop + (regionH - blockH) / 2;
  ctx.fillStyle = S.accent; ctx.font = `900 230px ${serif}`; ctx.textBaseline = 'top';
  ctx.fillText(heb ? '״' : '“', W / 2, startY - (heb ? 26 : 34));
  ctx.textBaseline = 'alphabetic'; ctx.font = `${weight} ${size}px ${serif}`; ctx.fillStyle = raw ? S.text : S.soft;
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, startY + ornH + gap + i * lh + size * 0.86));
}

function quoteBlob() { drawQuote(); return new Promise(res => $('quote-canvas').toBlob(res, 'image/png')); }
function quoteReady() { if ($('quote-text').value.trim()) return true; showToast(t('quoteNeedText')); $('quote-text').focus(); return false; }
async function downloadQuote(silent) {
  if (!quoteReady()) return; const blob = await quoteBlob();
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mekor-chaim-quote.png'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000); if (!silent) showToast(t('imgSaved'));
}
async function shareQuote() {
  if (!quoteReady()) return; const blob = await quoteBlob(), file = new File([blob], 'mekor-chaim-quote.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) {} }
  else downloadQuote();
}
async function copyQuote() {
  if (!quoteReady()) return;
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': quoteBlob() })]); showToast(t('imgCopied')); }
  catch (e) { try { const b = await quoteBlob(); await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); showToast(t('imgCopied')); } catch (e2) { showToast(t('copyFail')); } }
}

// ---------- Install ----------
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; let off = false; try { off = !!sessionStorage.getItem('mc_install_dismissed'); } catch (err) {} if (off) return; setTimeout(() => { if (deferredPrompt && !document.querySelector('.overlay.active')) $('install-banner').style.display = 'flex'; }, 6000); });
async function installApp() { if (!deferredPrompt) return; deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) {} deferredPrompt = null; $('install-banner').style.display = 'none'; }
function dismissInstall() { $('install-banner').style.display = 'none'; try { sessionStorage.setItem('mc_install_dismissed', '1'); } catch (e) {} }
function installFromMenu() {
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  if (standalone) { showToast(t('installed')); return; }
  if (deferredPrompt) { closeOverlay('more-overlay'); installApp(); return; }
  showToast(t(/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'installIOS' : 'installOther'), 8000);
}
window.addEventListener('appinstalled', () => { $('install-banner').style.display = 'none'; });

// ---------- Gold timeline ----------
let uiTimer = null, scrub = null;
function startUiTimer(on) { clearInterval(uiTimer); uiTimer = on ? setInterval(updateTimeline, 250) : null; }
function chapterAt(sec) { let c = null; appState.chapters.forEach(x => { if (sec >= x.t) c = x; }); return c; }
function renderTimelineMarks(dur) {
  $('tl-marks').innerHTML = dur ? appState.chapters.filter(c => c.t > 1 && c.t < dur).map(c => `<i style="left:${(c.t / dur * 100).toFixed(3)}%"></i>`).join('') : '';
}
function updateTimeline() {
  const dur = curDur(), cur = scrub ? scrub.t : curTime(), pct = dur ? Math.min(100, Math.max(0, cur / dur * 100)) : 0;
  $('tl-fill').style.width = pct + '%'; $('tl-knob').style.left = pct + '%';
  $('tl-cur').textContent = fmtTime(cur); $('tl-dur').textContent = dur ? fmtTime(dur) : '–:––';
  let buf = 0;
  try { if (aud.on) { if (aEl.buffered.length && dur) buf = aEl.buffered.end(aEl.buffered.length - 1) / dur * 100; } else if (player && player.getVideoLoadedFraction) buf = player.getVideoLoadedFraction() * 100; } catch (e) {}
  $('tl-buf').style.width = Math.max(pct, buf || 0) + '%';
  const tr = $('tl-track'); tr.setAttribute('aria-valuemax', Math.round(dur)); tr.setAttribute('aria-valuenow', Math.round(cur)); tr.setAttribute('aria-valuetext', fmtTime(cur) + (dur ? ' / ' + fmtTime(dur) : ''));
  const key = Math.round(dur) + ':' + appState.currentId;
  if ($('tl-marks').dataset.dur !== key) { $('tl-marks').dataset.dur = key; renderTimelineMarks(dur); }
  const c = chapterAt(cur); $('chapter-now').hidden = !c; if (c) $('chapter-now-t').textContent = c.label;
  if (!scrub) { updateMini(); updateAudioUI(); }
}
(function initTimeline() {
  const tr = $('tl-track'), tip = $('tl-tip');
  const frac = ev => { const r = tr.getBoundingClientRect(); return Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); };
  const showTip = f => {
    const dur = curDur(); if (!dur) { tip.classList.remove('show'); return; }
    const sec = f * dur, c = chapterAt(sec);
    $('tl-tip-t').textContent = fmtTime(sec); $('tl-tip-c').textContent = c ? c.label : ''; $('tl-tip-c').hidden = !c;
    const w = tip.offsetWidth / 2, x = Math.min(Math.max(f * tr.offsetWidth, w), tr.offsetWidth - w);   // keep the tip inside the track
    tip.style.left = x + 'px'; tip.classList.add('show');
  };
  const stop = () => { scrub = null; tr.classList.remove('dragging'); tip.classList.remove('show'); };
  tr.addEventListener('pointermove', ev => { const f = frac(ev); if (scrub) { scrub.t = f * curDur(); updateTimeline(); showTip(f); } else if (ev.pointerType === 'mouse') showTip(f); });
  tr.addEventListener('pointerleave', () => { if (!scrub) tip.classList.remove('show'); });
  tr.addEventListener('pointerdown', ev => {
    if (!curDur() || ev.button > 0) return;
    try { tr.setPointerCapture(ev.pointerId); } catch (e) {}
    scrub = { t: frac(ev) * curDur() }; tr.classList.add('dragging'); showTip(frac(ev)); updateTimeline();
  });
  tr.addEventListener('pointerup', () => { if (!scrub) return; const s = scrub.t; stop(); setPos(s); highlightChapter(s); buzz(); });
  tr.addEventListener('pointercancel', () => { stop(); updateTimeline(); });
  tr.addEventListener('keydown', ev => {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -60, PageUp: 60 }[ev.key];
    if (step) { ev.preventDefault(); ev.stopPropagation(); seek(step); }
    else if (ev.key === 'Home') { ev.preventDefault(); ev.stopPropagation(); setPos(0); }
    else if (ev.key === 'End') { ev.preventDefault(); ev.stopPropagation(); setPos(curDur()); }
  });
})();

// ---------- Poster: the shiur's own picture until it starts ----------
function showPoster(on) {
  const p = $('poster'), item = currentItem();
  if (!on || aud.on || !item) { p.hidden = true; return; }
  const img = $('poster-img');
  if (img.dataset.id !== item.id) { img.dataset.id = item.id; img.dataset.fb = ''; img.style.visibility = ''; img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(item.id) + '/maxresdefault.jpg'; }
  const dur = appState.durations[item.id] || 0, at = appState.cueAt || 0;
  const chip = at > 30 ? t('posterContinue', { t: fmtTime(at) }) : dur ? fmtTime(dur) : '';
  $('poster-chip').textContent = chip; $('poster-chip').hidden = !chip;
  p.setAttribute('aria-label', t('play') + ' — ' + item.title);
  p.hidden = false;
}
// YouTube answers a missing high-resolution picture with a tiny grey one; fall back to the standard size.
function posterCheck(img) { if (img.naturalWidth && img.naturalWidth <= 120 && !img.dataset.fb) { img.dataset.fb = '1'; img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(img.dataset.id) + '/hqdefault.jpg'; } }
function posterErr(img) { if (!img.dataset.fb) { img.dataset.fb = '1'; img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(img.dataset.id) + '/hqdefault.jpg'; } else img.style.visibility = 'hidden'; }
function posterPlay() { buzz(); togglePlay(); }

// ---------- Up next ----------
let upTimer = null;
const UP_SECONDS = 8;
function upNextFor(id) {   // the next shiur not yet completed: older first, as a series runs, then newer
  const all = appState.allData, i = all.findIndex(d => d.id === id);
  if (i < 0) return null;
  return all.slice(i + 1).find(d => !appState.completed.has(d.id)) || all.slice(0, i).reverse().find(d => !appState.completed.has(d.id)) || null;
}
function showUpNext(relabel) {
  const nx = upNextFor(appState.currentId), box = $('upnext');
  if (!relabel) { clearInterval(upTimer); upTimer = null; }
  box.hidden = false; box.classList.toggle('the-end', !nx);
  if (!nx) { $('upnext-eyebrow').textContent = t('finishedAll'); box.dataset.id = ''; return; }
  box.dataset.id = nx.id;
  $('upnext-img').src = thumb(nx.id); $('upnext-title').textContent = nx.title;
  const dl = durationLabel(nx.id); $('upnext-meta').textContent = eyebrowFor(nx, true) + (dl ? ' · ' + dl : '');
  const ring = $('upnext-ring'), auto = appState.autoPlay;
  box.classList.toggle('counting', auto);
  if (relabel) { if (!upTimer) $('upnext-eyebrow').textContent = t('upNext'); return; }
  if (!auto) { $('upnext-eyebrow').textContent = t('upNext'); return; }
  let left = UP_SECONDS; $('upnext-eyebrow').textContent = t('upNextIn', { s: left });
  ring.style.transition = 'none'; ring.style.strokeDashoffset = '100'; void ring.getBoundingClientRect();
  ring.style.transition = 'stroke-dashoffset ' + UP_SECONDS + 's linear'; ring.style.strokeDashoffset = '0';
  upTimer = setInterval(() => { left--; if (left <= 0) playUpNext(); else $('upnext-eyebrow').textContent = t('upNextIn', { s: left }); }, 1000);
}
function hideUpNext() { clearInterval(upTimer); upTimer = null; const b = $('upnext'); if (b) b.hidden = true; }
function playUpNext() { const id = $('upnext').dataset.id; hideUpNext(); if (id) openShiur(id, { autoplay: true }); }
function replayCurrent() { hideUpNext(); setPos(0); if (aud.on) aEl.play().catch(() => {}); else if (player && player.playVideo) player.playVideo(); }

// ---------- My week: goal, greeting, streak ----------
function weekStartStr() { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return dayStr(d); }   // weeks begin on Sunday
function weekMinutes() { const s = appState.stats.days, start = weekStartStr(); let sec = 0; for (const k in s) if (k >= start) sec += s[k]; return Math.round(sec / 60); }
function greeting() {
  const d = new Date(), h = d.getHours(), wd = d.getDay();
  if ((wd === 5 && h >= 12) || (wd === 6 && h < 18)) return t('gShabbos');
  if (wd === 6 || (wd === 0 && h < 12)) return t('gShavuaTov');
  return t(h >= 5 && h < 12 ? 'gMorning' : h >= 12 && h < 17 ? 'gAfternoon' : h >= 17 && h < 22 ? 'gEvening' : 'gNight');
}
function ringSvg(frac) {
  const f = Math.max(0, Math.min(1, frac)) * 100;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ring-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e6b4"/><stop offset=".45" stop-color="#dcb768"/><stop offset="1" stop-color="#a97d2e"/></linearGradient></defs>` +
    `<circle class="ring-bg" cx="60" cy="60" r="52" pathLength="100"/><circle class="ring-fg" cx="60" cy="60" r="52" pathLength="100" style="stroke-dasharray:${f.toFixed(2)} 100${f ? '' : ';opacity:0'}"/></svg>`;
}
function renderMyWeek() {
  const mins = weekMinutes(), goal = appState.goal;
  renderYearCta();
  $('greeting').textContent = greeting();
  $('myweek-title').textContent = goal && mins >= goal ? t('weekDone') : !mins ? t('weekStart') : goal ? t('weekGoal', { a: mins, b: goal }) : t('weekNoGoal', { a: mins });
  $('myweek-ring').innerHTML = ringSvg(goal ? mins / goal : 0) + `<div class="ring-c"><b class="num">${mins}</b><small>${esc(goal ? '/ ' + goal : t('minShort'))}</small></div>`;
  $('myweek-ring').setAttribute('aria-label', goal ? t('ringLabel', { a: mins, b: goal }) : t('weekNoGoal', { a: mins }));
  $('myweek').classList.toggle('reached', !!goal && mins >= goal);
  $('mw-streak').textContent = currentStreak(); $('mw-done').textContent = appState.completed.size;
}
function setGoal(m) { appState.goal = m; lsSet('mc_goal', m); markSeg('set-goal', m); $('goal-text').textContent = m ? t('goalText', { m }) : t('goalNone'); renderMyWeek(); }
function checkWeeklyGoal() {
  const g = appState.goal, wk = weekStartStr();
  if (!g || weekMinutes() < g || lsGet('mc_goal_hit') === wk) return;
  lsSet('mc_goal_hit', wk); celebrate(); showToast(t('weekDone'), 5000); renderMyWeek();
}

// ---------- Milestones ----------
function badgeList() {
  const s = appState.stats, count = appState.completed.size, hours = s.totalSeconds / 3600;
  return [['1', 'b1', count >= 1], ['5', 'b5', count >= 5], ['10', 'b10', count >= 10], ['25', 'b25', count >= 25], ['7', 'bStreak', Math.max(s.best || 0, s.streak || 0) >= 7], ['10', 'bHours', hours >= 10]];
}
function checkMilestones(silent) {
  const earned = badgeList().filter(b => b[2]).map(b => b[1]), seen = readJSON('mc_badges', null);
  if (!Array.isArray(seen) || silent) { if (!Array.isArray(seen)) lsSet('mc_badges', JSON.stringify(earned)); return; }
  const fresh = earned.filter(k => !seen.includes(k));
  if (!fresh.length) return;
  lsSet('mc_badges', JSON.stringify([...new Set(seen.concat(earned))]));
  celebrate(); showToast(t('milestone', { b: t(fresh[fresh.length - 1]) }), 5500);
}

// ---------- Six-month calendar (one hue, light to dark) ----------
function heatLevel(m) { return !m ? 0 : m < 15 ? 1 : m < 30 ? 2 : m < 60 ? 3 : 4; }
function renderHeat() {
  const s = appState.stats.days, today = new Date(); today.setHours(0, 0, 0, 0);
  const end = new Date(today); end.setDate(end.getDate() + (6 - end.getDay()));
  const d = new Date(end); d.setDate(d.getDate() - 26 * 7 + 1);
  const fmt = new Intl.DateTimeFormat(lang() === 'he' ? 'he-IL' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  let html = '', days = 0;
  for (; d <= end; d.setDate(d.getDate() + 1)) {
    const k = dayStr(d), m = Math.round((s[k] || 0) / 60), fut = d > today;
    if (m) days++;
    html += fut ? '<i class="fut"></i>' : `<i class="h${heatLevel(m)}${k === dayStr(today) ? ' is-today' : ''}" title="${esc(t('heatTip', { d: fmt.format(d), m }))}"></i>`;
  }
  $('heat').innerHTML = html;
  $('heat-total').textContent = t('heatTotal', { n: days });
  $('heat').setAttribute('aria-label', t('halfYear') + ': ' + t('heatTotal', { n: days }));
}

// ---------- Announcements and dedications (site.json) ----------
let site = {};
const pick = o => !o ? '' : typeof o === 'string' ? o : (o[lang()] || o.en || o.he || '');
fetch('site.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(j => { site = (j && typeof j === 'object') ? j : {}; renderSite(); renderPlayerMeta(); }).catch(() => {});
function renderSite() {
  const ann = site.announcement, text = pick(ann), off = text && lsGet('mc_ann_off') === strHash(text);
  $('announce').hidden = !text || off;
  if (!text || off) return;
  $('announce-text').textContent = text;
  const link = ann && typeof ann === 'object' && /^https?:\/\//.test(ann.link || '') ? ann.link : '';
  $('announce-link').hidden = !link;
  if (link) { $('announce-link').href = link; $('announce-link').textContent = t('annMore'); }
}
function dismissAnnounce() { const text = pick(site.announcement); if (text) lsSet('mc_ann_off', strHash(text)); $('announce').hidden = true; }

// ---------- Connection ----------
function netUI(first) {
  const off = navigator.onLine === false; $('netbar').hidden = !off;
  if (!off && !first) { showToast(t('backOnline')); if (!appState.allData.length || appState.loadFailed) retryLoad(); }
}
window.addEventListener('online', () => netUI()); window.addEventListener('offline', () => netUI());

// ---------- Topic collections: shelves that sort themselves ----------
const COLLECTIONS = [
  { id: 'shabbos', icon: 'flame', kw: ['shabbos', 'shabbat', 'shabbes', 'muktz', 'eruv', 'melach', 'blech', 'hot plate', 'warming tray', 'kiddush', 'havdal', 'שבת', 'מוקצה', 'עירוב', 'מלאכ', 'קידוש', 'הבדלה'] },
  { id: 'yomtov', icon: 'star', kw: ['yom tov', 'chanuk', 'hanuk', 'purim', 'pesach', 'passover', 'matz', 'sukk', 'shavuos', 'shavuot', 'rosh hashan', 'yom kippur', 'sefir', 'three weeks', 'tisha', 'fast day', 'יום טוב', 'חנוכ', 'פורים', 'פסח', 'מצה', 'סוכ', 'שבועות', 'ראש השנה', 'יום כיפור', 'ספירה', 'תשעה באב', 'תענית'] },
  { id: 'kashrus', icon: 'check-circle', kw: ['kashrus', 'kashrut', 'kosher', 'fleish', 'milchig', 'meat', 'dairy', 'bishul', 'tevilas', 'toivel', 'microwave', 'כשרות', 'כשר', 'בשר', 'חלב', 'בישול', 'טבילת כלים'] },
  { id: 'brachos', icon: 'sparkle', kw: ['bracha', 'brachos', 'berach', 'bentch', 'hamotzi', 'shehakol', 'ברכ', 'המוציא', 'שהכל'] },
  { id: 'tefillah', icon: 'clock', kw: ['tefill', 'tefila', 'daven', 'minyan', 'tzibbur', 'kaddish', 'shema', ' shul ', ' shuls ', 'תפיל', 'מנין', 'מניין', 'קדיש', 'קריאת שמע', 'בית כנסת'] },
  { id: 'business', icon: 'target', kw: ['business', 'money', 'loan', 'ribbis', ' ribis', 'lost object', 'aveid', 'workplace', 'employ', 'borrow', 'choshen', 'damage', 'ממון', 'הלוא', 'ריבית', 'אביד', 'נזק', 'עסק'] },
  { id: 'family', icon: 'heart', kw: ['parent', 'kibud', 'kibbud', 'child', 'marri', 'shalom bayis', 'chinuch', 'family', 'wedding', 'הורים', 'כיבוד', 'ילד', 'נישוא', 'שלום בית', 'חינוך', 'משפחה'] },
  { id: 'middos', icon: 'quote', kw: ['lashon hara', 'middos', 'midos', ' anger', 'honest', ' emes ', 'chessed', 'chesed', 'tzedak', 'לשון הרע', 'מידות', 'כעס', 'חסד', 'צדקה'] },
  { id: 'home', icon: 'home', kw: ['mezuz', 'neighbor', ' house', ' home ', 'מזוז', 'שכנ'] }
];
const colCache = new Map();
function collectionsOf(item) {
  if (colCache.has(item.id)) return colCache.get(item.id);
  const hay = ' ' + norm(item.title + ' ' + parseChapters(item.desc).map(c => c.label).join(' ')) + ' ';
  const out = COLLECTIONS.filter(c => c.kw.some(k => hay.includes((k[0] === ' ' ? ' ' : '') + norm(k) + (k.endsWith(' ') ? ' ' : '')))).map(c => c.id);
  colCache.set(item.id, out); return out;
}
function renderTopicChips() {
  const box = $('topic-chips'); if (!box) return;
  const counts = {}; appState.allData.forEach(d => collectionsOf(d).forEach(id => { counts[id] = (counts[id] || 0) + 1; }));
  const shown = COLLECTIONS.filter(c => counts[c.id]).sort((a, b) => counts[b.id] - counts[a.id]);
  if (appState.topic && !counts[appState.topic]) appState.topic = '';
  box.hidden = shown.length < 2;
  box.innerHTML = shown.map(c => `<button class="tchip${appState.topic === c.id ? ' on' : ''}" aria-pressed="${appState.topic === c.id}" onclick="setTopic('${c.id}')">${ic(c.icon)}<span>${esc(t('col_' + c.id))}</span><b class="num">${counts[c.id]}</b></button>`).join('');
}
function setTopic(id) { appState.topic = appState.topic === id ? '' : id; buzz(); renderList(); }

// ---------- Command palette: one box for everything ----------
const cmd = { sel: 0, rows: [] };
function cmdActions() {
  const dark = document.body.classList.contains('dark-mode'), he = lang() === 'he', has = !!appState.currentId;
  return [
    has && { icon: appState.playing ? 'pause' : 'play', label: t(appState.playing ? 'pause' : 'play'), kw: 'play pause ניגון השהיה', run: togglePlay },
    has && { icon: 'headphones', label: t('audioMode'), kw: 'listen audio car האזנה רכב שמע', run: () => { if (!$('driving-mode').classList.contains('active')) toggleDrivingMode(); } },
    { icon: 'stats', label: t('stats'), kw: 'my learning stats streak הלימוד שלי סטטיסטיקה רצף', run: openStats },
    { icon: 'sparkle', label: t('yearTitle', { y: yearNow() }), kw: 'year wrapped review summary שנה סיכום', run: () => openYear() },
    { icon: 'note', label: t('myNotes'), kw: 'notes הערות', run: openNotesLib },
    { icon: 'moon', label: t(dark ? 'cmdLight' : 'cmdDark'), kw: 'theme dark light night ערכת כהה בהיר לילה', run: () => setTheme(dark ? 'light' : 'dark', true) },
    { icon: 'globe', label: he ? 'English' : 'עברית', kw: 'language english hebrew שפה אנגלית עברית', run: () => setLang(he ? 'en' : 'he') },
    { icon: 'shuffle', label: t('surprise'), kw: 'surprise random הפתיעו אקראי', run: surprise },
    has && { icon: 'share', label: t('share'), kw: 'share link whatsapp שיתוף קישור וואטסאפ', run: () => shareLink(true) },
    { icon: 'printer', label: t('printAll'), kw: 'print הדפסה', run: printAllNotes },
    { icon: 'keyboard', label: t('keysTitle'), kw: 'keyboard shortcuts keys מקלדת קיצורים', run: () => openOverlay('keys-overlay') },
    { icon: 'gear', label: t('settings'), kw: 'settings options הגדרות', run: openMore }
  ].filter(Boolean);
}
function cmdBuild(q) {
  const terms = norm(q).split(' ').filter(Boolean), rows = [], all = appState.allData;
  const has = s => terms.every(x => s.includes(x));
  const go = (id, o) => () => openShiur(id, Object.assign({ scroll: true }, o));
  if (!terms.length) {
    const c = continueTarget() || (appState.currentId ? null : all.find(d => inProgress(d.id)));
    if (c) rows.push({ group: t('continueEyebrow'), icon: 'replay', label: c.title, sub: eyebrowFor(c, true), hint: fmtTime(appState.progress[c.id] || 0), run: go(c.id) });
    const nw = all[0]; if (nw && nw.id !== appState.currentId) rows.push({ group: t('cmdNewest'), icon: 'play', label: nw.title, sub: eyebrowFor(nw, true) + ' · ' + fmtDate(nw.pubDate), run: go(nw.id) });
    cmdActions().forEach(a => rows.push(Object.assign({ group: t('cmdActions') }, a)));
    return rows;
  }
  let n = 0;
  for (const d of all) {
    for (const c of parseChapters(d.desc)) {
      if (n >= 6) break;
      if (has(norm(c.label))) { rows.push({ group: t('cmdTopics'), icon: 'clock', label: c.label, hl: true, sub: d.title, hint: fmtTime(c.t), run: go(d.id, { time: c.t }) }); n++; }
    }
  }
  n = 0;
  for (const d of all) {
    if (n >= 6) break;
    if (has(norm(d.title + ' ' + fmtDate(d.pubDate) + ' ' + hebDate(d.pubDate) + ' ' + hebDate(d.pubDate, 'he') + ' ' + shiurNo(d.id)))) { rows.push({ group: t('cmdShiurim'), icon: appState.completed.has(d.id) ? 'check-circle' : 'play', label: d.title, hl: true, sub: eyebrowFor(d, true) + ' · ' + fmtDate(d.pubDate), run: go(d.id) }); n++; }
  }
  n = 0;
  for (const d of all) {
    const note = appState.notes[d.id];
    if (n >= 3 || !note) continue;
    if (has(norm(note))) { rows.push({ group: t('cmdNotes'), icon: 'pencil', label: d.title, subHtml: snippet(note, terms), run: () => { openShiur(d.id, { scroll: true, autoplay: false }); setTab('notes'); } }); n++; }
  }
  const counts = {}; all.forEach(d => collectionsOf(d).forEach(id => { counts[id] = (counts[id] || 0) + 1; }));
  COLLECTIONS.filter(c => counts[c.id] && (has(norm(t('col_' + c.id))) || terms.every(x => x.length > 2 && c.kw.some(k => norm(k).startsWith(x) || x.startsWith(norm(k)))))).slice(0, 3)
    .forEach(c => rows.push({ group: t('colLabel'), icon: c.icon, label: t('col_' + c.id), sub: t('colCount', { n: counts[c.id] }), run: () => { appState.topic = c.id; renderList(); goList(); } }));
  cmdActions().filter(a => has(norm(a.label + ' ' + a.kw))).slice(0, 5).forEach(a => rows.push(Object.assign({ group: t('cmdActions') }, a)));
  return rows;
}
function cmdRender() {
  const q = $('cmd-input').value, terms = norm(q).split(' ').filter(Boolean);
  cmd.rows = cmdBuild(q); cmd.sel = Math.min(cmd.sel, Math.max(0, cmd.rows.length - 1));
  let last = '', html = '';
  cmd.rows.forEach((r, i) => {
    if (r.group !== last) { last = r.group; html += `<div class="cmd-group" role="presentation">${esc(r.group)}</div>`; }
    html += `<div class="cmd-row${i === cmd.sel ? ' sel' : ''}" role="option" id="cmd-o${i}" aria-selected="${i === cmd.sel}" data-i="${i}">` +
      `<span class="cmd-ic">${ic(r.icon)}</span><span class="cmd-txt"><b><bdi>${r.hl ? hl(r.label, terms) : esc(r.label)}</bdi></b>` +
      (r.subHtml ? `<small><bdi>${r.subHtml}</bdi></small>` : r.sub ? `<small><bdi>${esc(r.sub)}</bdi></small>` : '') + `</span>` +
      (r.hint ? `<span class="cmd-hint num">${esc(r.hint)}</span>` : '') + `</div>`;
  });
  $('cmd-list').innerHTML = html || `<div class="cmd-empty">${ic('search')}${esc(t('noResults'))}</div>`;
  $('cmd-input').setAttribute('aria-activedescendant', cmd.rows.length ? 'cmd-o' + cmd.sel : '');
}
function cmdMove(d) {
  if (!cmd.rows.length) return;
  cmd.sel = (cmd.sel + d + cmd.rows.length) % cmd.rows.length;
  document.querySelectorAll('#cmd-list .cmd-row').forEach(r => { const on = +r.dataset.i === cmd.sel; r.classList.toggle('sel', on); r.setAttribute('aria-selected', on); });
  $('cmd-input').setAttribute('aria-activedescendant', 'cmd-o' + cmd.sel);
  const el = $('cmd-o' + cmd.sel); if (el) el.scrollIntoView({ block: 'nearest' });
}
function cmdRun(i) { const r = cmd.rows[i]; if (!r) return; closeOverlay('cmdk-overlay'); setTimeout(r.run, 30); }
function openCmd() { if ($('cmdk-overlay').classList.contains('active')) return; $('cmd-input').value = ''; cmd.sel = 0; cmdRender(); openOverlay('cmdk-overlay'); }
$('cmd-input').addEventListener('input', () => { cmd.sel = 0; cmdRender(); });
$('cmd-input').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); cmdMove(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); cmdMove(-1); }
  else if (e.key === 'Enter') { e.preventDefault(); cmdRun(cmd.sel); }
});
$('cmd-list').addEventListener('click', e => { const r = e.target.closest('.cmd-row'); if (r) cmdRun(+r.dataset.i); });
$('cmd-list').addEventListener('mousemove', e => { const r = e.target.closest('.cmd-row'); if (r && +r.dataset.i !== cmd.sel) cmdMove(+r.dataset.i - cmd.sel); });
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.code === 'KeyK') { e.preventDefault(); $('cmdk-overlay').classList.contains('active') ? closeOverlay('cmdk-overlay') : openCmd(); }
});

// ---------- My year in learning: a story, then a picture to share ----------
function yearNow() { const d = new Date(); return d.getMonth() === 0 && d.getDate() <= 20 ? d.getFullYear() - 1 : d.getFullYear(); }
function yearData(y) {
  const days = appState.stats.days, keys = Object.keys(days).filter(k => k.startsWith(y + '-') && days[k] > 0).sort();
  const wd = [0, 0, 0, 0, 0, 0, 0], mo = Array(12).fill(0); let sec = 0, best = 0, run = 0, prev = null;
  keys.forEach(k => {
    const s = days[k], d = new Date(k + 'T12:00:00'); sec += s; wd[d.getDay()] += s; mo[d.getMonth()] += s;
    run = prev && Math.round((d - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d;
  });
  const touched = appState.allData.filter(d => appState.completed.has(d.id) || (appState.progress[d.id] || 0) > 120);
  const cc = {}; touched.forEach(d => collectionsOf(d).forEach(c => { cc[c] = (cc[c] || 0) + 1; }));
  const top = Object.keys(cc).sort((a, b) => cc[b] - cc[a])[0] || '';
  const minutes = Math.round(sec / 60);
  return {
    y, minutes, hours: sec / 3600, days: keys.length, streak: best, first: keys[0] || '',
    weekday: sec ? wd.indexOf(Math.max(...wd)) : -1, wd, month: sec ? mo.indexOf(Math.max(...mo)) : -1,
    completed: appState.completed.size, notes: Object.keys(appState.notes).filter(k => (appState.notes[k] || '').trim()).length,
    saved: appState.favorites.size, top
  };
}
const yr = { i: 0, timer: null, data: null, n: 5 };
const hoursLabel = h => h >= 10 ? String(Math.round(h)) : h >= 1 ? h.toFixed(1) : String(Math.round(h * 60));
function weekdayName(i, form) { const d = new Date(2024, 0, 7 + i); return new Intl.DateTimeFormat(lang() === 'he' ? 'he-IL' : 'en-US', { weekday: form || 'long' }).format(d); }
function monthName(i) { return new Intl.DateTimeFormat(lang() === 'he' ? 'he-IL' : 'en-US', { month: 'long' }).format(new Date(2024, i, 1)); }
function yearSlides(D) {
  const hrs = D.hours >= 1, mx = Math.max(1, ...D.wd);
  const bars = D.wd.map((s, i) => `<div class="yb${i === D.weekday ? ' top' : ''}"><i style="--h:${Math.max(4, s / mx * 100)}%"></i><span>${esc(weekdayName(i, 'narrow'))}</span></div>`).join('');
  const col = D.top ? COLLECTIONS.find(c => c.id === D.top) : null;
  return [
    `<div class="ys-eyebrow">${esc(t('appName'))}</div><div class="ys-year num">${D.y}</div><h2 class="ys-h">${esc(t('yearIntro'))}</h2><p class="ys-p">${esc(t('yearIntroSub'))}</p>`,
    D.minutes ? `<div class="ys-eyebrow">${esc(t('yearTimeEyebrow'))}</div><div class="ys-big num" data-count="${hrs ? hoursLabel(D.hours) : D.minutes}">0</div><h2 class="ys-h">${esc(t(hrs ? 'yearHours' : 'yearMinutes'))}</h2><p class="ys-p">${esc(t('yearDays', { n: D.days }))}</p>`
      : `<div class="ys-eyebrow">${esc(t('yearTimeEyebrow'))}</div><h2 class="ys-h">${esc(t('yearStart'))}</h2><p class="ys-p">${esc(t('yearStartSub'))}</p>`,
    D.minutes ? `<div class="ys-eyebrow">${esc(t('yearRhythm'))}</div><div class="ys-big num" data-count="${D.streak}">0</div><h2 class="ys-h">${esc(t('yearStreak'))}</h2><div class="ybars" dir="ltr">${bars}</div><p class="ys-p">${esc(t('yearWeekday', { d: weekdayName(D.weekday) }))}${D.month >= 0 ? '<br>' + esc(t('yearMonth', { m: monthName(D.month) })) : ''}</p>`
      : `<div class="ys-eyebrow">${esc(t('yearRhythm'))}</div><h2 class="ys-h">${esc(t('yearRhythmEmpty'))}</h2>`,
    `<div class="ys-eyebrow">${esc(t('yearShelf'))}</div>` + (col ? `<div class="ys-ic">${ic(col.icon)}</div><h2 class="ys-h">${esc(t('col_' + col.id))}</h2><p class="ys-p">${esc(t('yearTopTopic'))}</p>` : `<div class="ys-ic">${ic('sparkle')}</div><h2 class="ys-h">${esc(t('yearShelfEmpty'))}</h2>`) +
      `<div class="ys-trio"><div><b class="num" data-count="${D.completed}">0</b><span>${esc(t('completed'))}</span></div><div><b class="num" data-count="${D.notes}">0</b><span>${esc(t('yearNotes'))}</span></div><div><b class="num" data-count="${D.saved}">0</b><span>${esc(t('saved'))}</span></div></div>`,
    `<div class="ys-card" id="ys-card"><canvas id="year-canvas" width="1080" height="1920" role="img" aria-label="${esc(t('yearTitle', { y: D.y }))}"></canvas></div><div class="ys-actions"><button class="btn btn-gold" onclick="shareYear()">${ic('share')}<span>${esc(t('share'))}</span></button><button class="btn" onclick="saveYear()">${ic('download')}<span>${esc(t('download'))}</span></button></div>`
  ];
}
function openYear() {
  yr.data = yearData(yearNow()); const S = yearSlides(yr.data); yr.n = S.length;
  $('year-bars').innerHTML = S.map(() => '<i><b></b></i>').join('');
  $('year-slides').innerHTML = S.map((h, i) => `<section class="ys" data-i="${i}" aria-hidden="true">${h}</section>`).join('');
  $('year-overlay').setAttribute('aria-label', t('yearTitle', { y: yr.data.y }));
  openOverlay('year-overlay'); yearGo(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawYear); else drawYear();
}
function closeYear() { clearTimeout(yr.timer); closeOverlay('year-overlay'); }
function yearGo(i) {
  clearTimeout(yr.timer); yr.i = Math.max(0, Math.min(yr.n - 1, i));
  document.querySelectorAll('#year-slides .ys').forEach(s => { const on = +s.dataset.i === yr.i; s.classList.toggle('on', on); s.setAttribute('aria-hidden', !on); });
  document.querySelectorAll('#year-bars i').forEach((b, k) => { b.className = k < yr.i ? 'done' : k === yr.i ? 'now' : ''; });
  const cur = document.querySelector('#year-slides .ys.on');
  cur.querySelectorAll('[data-count]').forEach(countUp);
  $('year-live').textContent = cur.innerText.replace(/\s+/g, ' ').slice(0, 220);
  if (yr.i < yr.n - 1 && !reduceMotion()) yr.timer = setTimeout(() => yearGo(yr.i + 1), 6500);
  else document.querySelectorAll('#year-bars i.now').forEach(b => b.classList.add('held'));
}
function countUp(el) {
  const target = el.dataset.count, n = parseFloat(target), dec = target.includes('.') ? 1 : 0;
  if (reduceMotion() || !n) { el.textContent = target; return; }
  const t0 = performance.now(), dur = 1100;
  const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (n * e).toFixed(dec); if (p < 1) requestAnimationFrame(step); else el.textContent = target; };
  requestAnimationFrame(step);
}
$('year-overlay').addEventListener('click', e => {
  if (e.target.closest('button, a, canvas')) return;
  const r = $('year-overlay').getBoundingClientRect(), left = e.clientX < r.left + r.width * 0.35, back = lang() === 'he' ? !left : left;
  yearGo(yr.i + (back ? -1 : 1));
});
document.addEventListener('keydown', e => {
  if (!$('year-overlay').classList.contains('active')) return;
  const fwd = lang() === 'he' ? 'ArrowLeft' : 'ArrowRight', bk = lang() === 'he' ? 'ArrowRight' : 'ArrowLeft';
  if (e.key === fwd) { e.preventDefault(); yearGo(yr.i + 1); } else if (e.key === bk) { e.preventDefault(); yearGo(yr.i - 1); }
}, true);
const yrLogo = new Image(); yrLogo.src = 'icon-192.png'; yrLogo.onload = () => { if ($('year-overlay').classList.contains('active')) drawYear(); };
function drawYear() {
  const cv = $('year-canvas'); if (!cv || !yr.data) return;
  const D = yr.data, ctx = cv.getContext('2d'), W = 1080, H = 1920, he = lang() === 'he', serif = '"Frank Ruhl Libre", Georgia, serif', sans = he ? 'Heebo, Arial, sans-serif' : 'Inter, Arial, sans-serif';
  ctx.direction = he ? 'rtl' : 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  let g = ctx.createRadialGradient(W * 0.2, 0, 50, W * 0.4, H * 0.3, H); g.addColorStop(0, '#16607a'); g.addColorStop(0.45, '#082a35'); g.addColorStop(1, '#03141a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const foil = (x0, x1) => { const f = ctx.createLinearGradient(x0, 0, x1, 0); f.addColorStop(0, '#a97d2e'); f.addColorStop(0.3, '#dcb768'); f.addColorStop(0.5, '#f6e6b4'); f.addColorStop(0.7, '#dcb768'); f.addColorStop(1, '#a97d2e'); return f; };
  ctx.strokeStyle = 'rgba(220,183,104,.5)'; ctx.lineWidth = 2; roundRect(ctx, 48, 48, W - 96, H - 96, 34); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,183,104,.18)'; roundRect(ctx, 64, 64, W - 128, H - 128, 26); ctx.stroke();
  ctx.save(); ctx.strokeStyle = 'rgba(220,183,104,.22)'; ctx.lineWidth = 2;
  for (let r = 0; r < 5; r++) { ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y = H - 330 + r * 44 + Math.sin(x / 60) * 10; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.globalAlpha = 1 - r * 0.17; ctx.stroke(); }
  ctx.restore();
  if (yrLogo.complete && yrLogo.naturalWidth) {
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 196, 74, 0, Math.PI * 2); ctx.fillStyle = foil(W / 2 - 74, W / 2 + 74); ctx.fill();
    ctx.beginPath(); ctx.arc(W / 2, 196, 66, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
    ctx.drawImage(yrLogo, W / 2 - 60, 136, 120, 120); ctx.restore();
  }
  ctx.fillStyle = '#dcb768'; ctx.font = `600 32px ${sans}`; spaced(ctx, t('appName').toUpperCase(), W / 2, 335, he ? 0 : 8);
  ctx.fillStyle = foil(W / 2 - 260, W / 2 + 260); ctx.font = `700 220px ${serif}`; ctx.fillText(String(D.y), W / 2, 545);
  ctx.fillStyle = '#f6f0e2'; ctx.font = `700 68px ${serif}`; ctx.fillText(t('yearCardTitle'), W / 2, 650);
  const stats = [[D.minutes >= 60 ? hoursLabel(D.hours) : String(D.minutes), t(D.minutes >= 60 ? 'yearHours' : 'yearMinutes')], [String(D.days), t('yearDaysShort')], [String(D.streak), t('yearStreakShort')], [String(D.completed), t('completedShort')]];
  stats.forEach((s, i) => {
    const cx = (i % 2 === 1) !== he ? W * 0.72 : W * 0.28, cy = 870 + Math.floor(i / 2) * 320;
    ctx.fillStyle = 'rgba(255,255,255,.05)'; roundRect(ctx, cx - 210, cy - 150, 420, 280, 28); ctx.fill();
    ctx.strokeStyle = 'rgba(220,183,104,.35)'; ctx.lineWidth = 2; roundRect(ctx, cx - 210, cy - 150, 420, 280, 28); ctx.stroke();
    ctx.fillStyle = foil(cx - 140, cx + 140); ctx.font = `700 120px ${serif}`; ctx.fillText(s[0], cx, cy + 20);
    ctx.fillStyle = '#b9cdd2'; ctx.font = `500 34px ${sans}`; ctx.fillText(s[1], cx, cy + 82);
  });
  ctx.fillStyle = '#f6e6b4'; ctx.font = `500 40px ${sans}`;
  const lines = [];
  if (D.weekday >= 0) lines.push(t('yearWeekday', { d: weekdayName(D.weekday) }));
  if (D.top) lines.push(t('yearTopLine', { c: t('col_' + D.top) }));
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 1420 + i * 62));
  ctx.fillStyle = '#8fb0b9'; ctx.font = `500 30px ${sans}`; ctx.fillText(t('appSub'), W / 2, H - 150);
  ctx.fillStyle = '#dcb768'; ctx.font = `600 30px ${sans}`; ctx.fillText('office212.github.io/rabbi_zish_kohn', W / 2, H - 104);
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const yearBlob = () => new Promise(res => { drawYear(); $('year-canvas').toBlob(res, 'image/png'); });
async function saveYear() {
  const b = await yearBlob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-year-of-learning-' + yr.data.y + '.png'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000); showToast(t('imgSaved'));
}
async function shareYear() {
  const b = await yearBlob(), f = new File([b], 'my-year-of-learning-' + yr.data.y + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: t('yearShareText', { y: yr.data.y }) + ' ' + getFullUrl() }); } catch (e) {} }
  else saveYear();
}
function renderYearCta() {
  if ($('year-btn-t')) $('year-btn-t').textContent = t('yearTitle', { y: yearNow() });
  const d = new Date(), on = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 20), el = $('year-cta');
  if (!el) return; el.hidden = !on || !Object.keys(appState.stats.days).length;
  el.querySelector('span').textContent = t('yearCta', { y: yearNow() });
}

// ---------- Bottom sheets that follow the finger ----------
const sheetMq = matchMedia('(max-width: 680px)');
function closeAny(o) { if (o.id === 'tour-overlay') closeTour(); else if (o.id === 'year-overlay') closeYear(); else closeOverlay(o.id); }
document.querySelectorAll('.overlay > .modal').forEach(m => {
  const grip = document.createElement('div'); grip.className = 'grip'; grip.setAttribute('aria-hidden', 'true'); m.prepend(grip);
  let y0 = 0, t0 = 0, dy = 0, on = false;
  grip.addEventListener('pointerdown', e => { if (!sheetMq.matches) return; on = true; y0 = e.clientY; t0 = performance.now(); dy = 0; grip.setPointerCapture(e.pointerId); m.style.transition = 'none'; m.style.animation = 'none'; });
  grip.addEventListener('pointermove', e => { if (!on) return; dy = Math.max(0, e.clientY - y0); m.style.transform = `translateY(${dy}px)`; m.parentElement.style.setProperty('--sheet-dim', String(Math.max(0.15, 1 - dy / 500))); });
  const end = () => {
    if (!on) return; on = false; const v = dy / Math.max(1, performance.now() - t0), o = m.parentElement;
    if (dy > 110 || (v > 0.55 && dy > 24)) {
      m.style.transition = 'transform .22s cubic-bezier(.4,0,1,1)'; m.style.transform = 'translateY(105%)';
      setTimeout(() => { closeAny(o); m.style.transition = m.style.transform = m.style.animation = ''; o.style.removeProperty('--sheet-dim'); }, 210);
    } else { m.style.transition = 'transform .32s cubic-bezier(.2,.9,.25,1.15)'; m.style.transform = ''; o.style.removeProperty('--sheet-dim'); setTimeout(() => { m.style.transition = m.style.animation = ''; }, 330); }
  };
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
});

function nameFrame() { const f = document.getElementById('player-placeholder'), it = currentItem(); if (f && f.tagName === 'IFRAME') f.title = 'YouTube' + (it ? ' — ' + it.title : ''); }
// ---------- Boot ----------
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('cmd-kbd').textContent = '⌘K';
let restoring = false;
function persist() { if (restoring) return; clearTimeout(noteTimer); if (appState.currentId && $('notes-input').value !== (appState.notes[appState.currentId] || '')) saveNotesNow(); else appState.save(); }
window.addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persist(); });
if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'), fn = () => { if (themeMode() === 'auto') setTheme('auto'); }; mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener && mq.addListener(fn); }
applyLang(lang());
checkMilestones(true);
netUI(true);
maybeStart();
fetchAllData();
(function handleShortcut() {   // home-screen shortcuts from the manifest
  const a = new URLSearchParams(location.search).get('action');
  if (a === 'notes') setTimeout(openNotesLib, 500);
  else if (a === 'listen') { let n = 0; const iv = setInterval(() => { if (appState.currentId || ++n > 40) { clearInterval(iv); if (appState.currentId && !$('driving-mode').classList.contains('active')) toggleDrivingMode(); } }, 250); }
})();
if (!lsGet('mc_welcomed') && !new URLSearchParams(location.search).get('action')) setTimeout(() => { if (!document.querySelector('.overlay.active')) openTour(0); }, 900);
if ('serviceWorker' in navigator) {
  // the version this page was loaded with (from the ?v= on its own script tag)
  const APP_V = (() => { try { return new URL(document.currentScript.src).searchParams.get('v') || ''; } catch (e) { return ''; } })();
  const sw = navigator.serviceWorker, hadController = !!sw.controller; let reloading = false, offered = false;
  // OneSignal registers the same worker with its own query string. Registering it again here would make the two
  // replace each other on every visit, so reuse whatever registration already exists.
  sw.getRegistration().then(r => r || sw.register('./OneSignalSDKWorker.js'))
    .then(reg => { if (reg) setInterval(() => reg.update().catch(() => {}), 3600e3); }).catch(() => {});
  // A new controller does not always mean new code: ask the worker which version it serves.
  const workerVersion = () => new Promise(res => {
    const c = sw.controller; if (!c) return res('');
    const ch = new MessageChannel(), tm = setTimeout(() => res(''), 3000);
    ch.port1.onmessage = e => { clearTimeout(tm); res(String(e.data || '')); };
    try { c.postMessage('mc-version', [ch.port2]); } catch (e) { clearTimeout(tm); res(''); }
  });
  sw.addEventListener('controllerchange', async () => {
    if (!hadController || reloading || offered || !APP_V) return;
    const v = await workerVersion();
    if (!v || v === APP_V || offered) return;
    offered = true;
    showToast(t('updated'), 20000, { label: t('refresh'), fn: () => { reloading = true; persist(); location.reload(); } });
  });
}
