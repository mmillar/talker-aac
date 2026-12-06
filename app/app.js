/* Talker runtime: the board Kira uses. The editor (admin.js) plugs in through window.Talker. */
{
const $ = s => document.querySelector(s);
const grid = $('#grid'), strip = $('#strip'), titleEl = $('#title');
const ARROW = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.4 1.4 5.6 5.6H4v2h12.2l-5.6 5.6L12 20l8-8z"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 4.3 3.3 3 21 20.7 19.7 22l-3.2-3.2A10.6 10.6 0 0 1 12 20C7 20 2.7 16.9 1 12.5a11.8 11.8 0 0 1 4-5.1L2 4.3zM12 5c5 0 9.3 3.1 11 7.5a11.7 11.7 0 0 1-3.3 4.7l-2.8-2.8A5 5 0 0 0 10.6 8L8.8 6.1A11 11 0 0 1 12 5z"/></svg>';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- storage: IndexedDB for the board and photos, localStorage for small settings ---------- */
const DB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open('talker', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('media'); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  }));
  const tx = (store, mode, fn) => open().then(db => new Promise((res, rej) => {
    const t = db.transaction(store, mode), s = t.objectStore(store), out = fn(s);
    t.oncomplete = () => res(out && 'result' in out ? out.result : undefined); t.onerror = () => rej(t.error);
  }));
  return {
    get: (st, k) => tx(st, 'readonly', s => s.get(k)),
    put: (st, k, v) => tx(st, 'readwrite', s => s.put(v, k)),
    del: (st, k) => tx(st, 'readwrite', s => s.delete(k)),
    keys: st => tx(st, 'readonly', s => s.getAllKeys()),
    all: st => tx(st, 'readonly', s => s.getAll()),
  };
})();
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

/* ---------- settings ---------- */
const S = Object.assign({rate: 0.9, voice: '', ret: true, speakEach: true, autoGrammar: false}, ls.get('talker.settings', {}));
const saveSettings = () => ls.set('talker.settings', S);

/* ---------- board: normalise the starter board into editable pages of fixed cells ---------- */
function normalise(src) {
  const b = {version: 2, home: src.home || 'core', pages: {}, nextId: 1};
  for (const [id, p] of Object.entries(src.pages)) {
    const np = {id, title: p.title, layout: p.layout, cols: p.cols, kind: p.kind};
    if (p.layout === 'list') np.cells = p.rows.flat().filter(Boolean);
    else { np.rows = p.rows.length; np.cells = p.rows.flatMap(r => r.concat(Array(Math.max(0, p.cols - r.length)).fill(null))); }
    np.cells = np.cells.map(x => x && Object.assign({id: 'b' + b.nextId++}, x));
    b.pages[id] = np;
  }
  return b;
}
let board = null;
const media = {};                      // photo key -> object URL
const symCache = {};
const symURL = id => {
  if (symCache[id]) return symCache[id];
  const b64 = window.SYMBOLS && window.SYMBOLS[id];
  if (!b64) return 'symbols/' + id + '.png';
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return (symCache[id] = URL.createObjectURL(new Blob([bytes], {type: 'image/png'})));
};
const picURL = b => b.photo ? media[b.photo] : (b.sym ? symURL(b.sym) : null);
const picHTML = (b, cls = '') => {
  const u = picURL(b);
  return u ? `<img src="${u}" alt="" class="${cls}${b.photo ? ' photo' : ''}">` : `<i class="ph ${cls}">${esc((b.label || '?').trim().charAt(0).toUpperCase())}</i>`;
};
/* ---------- one-time changes to a saved board, applied only to buttons nobody has edited ---------- */
function upgrade(b) {
  b.fixes = b.fixes || [];
  if (!b.fixes.includes('more-sign')) {
    const cells = b.pages.core ? b.pages.core.cells : [];
    const undo = b.fixes.includes('again-to-more') && cells.find(x => x && x.label === 'more' && x.sym === 900001 && !x.photo && !x.speak);
    if (undo) { undo.label = 'again'; undo.sym = 37163; }          // an earlier update briefly turned "again" into "more"
    const more = cells.find(x => x && x.label === 'more' && x.sym === 5508 && !x.photo);
    if (more) more.sym = 900001;                                    // hand-sign picture for "more"
    b.fixes.push('more-sign'); saveBoard();
  }
}
let saveTimer = null;
function saveBoard() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => DB.put('kv', 'board', JSON.stringify(board)).catch(() => ls.set('talker.board', board)), 150);
}

/* ---------- speech ---------- */
let voices = [];
const loadVoices = () => {
  voices = ('speechSynthesis' in window ? speechSynthesis.getVoices() : []).filter(v => /^en/i.test(v.lang));
  const sel = $('#voice');
  sel.innerHTML = '<option value="">Automatic</option>' + voices.map(v => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');
  sel.value = S.voice;
};
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const pickVoice = () => voices.find(v => v.voiceURI === S.voice)
  || voices.find(v => /en-US/i.test(v.lang) && /(Samantha|Ava|Allison|Susan|Google US)/i.test(v.name))
  || voices.find(v => /en-US/i.test(v.lang)) || voices[0];
function say(text, onWord, onEnd) {
  if (!('speechSynthesis' in window)) { onEnd && onEnd(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(/^\s*i\s*$/i.test(text) ? 'eye' : text);   // a lone "I" is otherwise read as the letter
  const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = S.rate;
  if (onWord) u.onboundary = e => { if (e.name === 'word' || e.name === undefined) onWord(e.charIndex); };
  u.onend = u.onerror = () => onEnd && onEnd();
  speechSynthesis.speak(u);
}

/* ---------- word forms (long-press a green action word) ---------- */
const IRR = {go:['goes','went','going'],eat:['eats','ate','eating'],drink:['drinks','drank','drinking'],make:['makes','made','making'],
  get:['gets','got','getting'],come:['comes','came','coming'],sing:['sings','sang','singing'],read:['reads','read','reading'],
  see:['sees','saw','seeing'],put:['puts','put','putting'],run:['runs','ran','running'],sit:['sits','sat','sitting'],
  swim:['swims','swam','swimming'],give:['gives','gave','giving'],take:['takes','took','taking'],throw:['throws','threw','throwing'],
  catch:['catches','caught','catching'],hide:['hides','hid','hiding'],find:['finds','found','finding'],cut:['cuts','cut','cutting'],
  draw:['draws','drew','drawing'],break:['breaks','broke','breaking'],sleep:['sleeps','slept','sleeping'],blow:['blows','blew','blowing'],
  feel:['feels','felt','feeling'],know:['knows','knew','knowing'],think:['thinks','thought','thinking'],ride:['rides','rode','riding'],
  stand:['stands','stood','standing'],build:['builds','built','building'],have:['has','had','having'],do:['does','did','doing'],
  stop:['stops','stopped','stopping'],hug:['hugs','hugged','hugging'],try:['tries','tried','trying'],like:['likes','liked','liking'],
  love:['loves','loved','loving'],dance:['dances','danced','dancing'],wash:['washes','washed','washing'],brush:['brushes','brushed','brushing'],
  fix:['fixes','fixed','fixing'],kiss:['kisses','kissed','kissing'],watch:['watches','watched','watching'],push:['pushes','pushed','pushing']};
function forms(w) {
  if (IRR[w]) return [w, ...IRR[w]];
  const e = w.endsWith('e');
  return [w, /(s|sh|ch|x|o)$/.test(w) ? w + 'es' : w + 's', e ? w + 'd' : w + 'ed', e ? w.slice(0, -1) + 'ing' : w + 'ing'];
}
const hasForms = b => b.kind === 'v' && /^[a-z]+$/.test(b.label);

/* ---------- sentence ---------- */
let sentence = [];
function drawStrip(now = -1) {
  strip.innerHTML = sentence.length
    ? sentence.map((w, i) => `<span class="chip${i === now ? ' now' : ''}">${picHTML(w.b)}<b>${esc(w.text)}</b></span>`).join('')
    : '<span class="hint">Tap pictures to build a sentence</span>';
  const c = strip.querySelectorAll('.chip')[now >= 0 ? now : sentence.length - 1];
  if (c) c.scrollIntoView({inline: 'nearest', block: 'nearest'});
}
function speakSentence() {
  if (!sentence.length || T.editing) return;
  const starts = []; let text = '';
  sentence.forEach((w, i) => { starts.push(text.length + (i ? 1 : 0)); text += (i ? ' ' : '') + w.text; });
  drawStrip(0);
  say(text, ci => { let i = 0; while (i + 1 < starts.length && starts[i + 1] <= ci) i++; drawStrip(i); }, () => drawStrip());
}

/* ---------- usage counts (private, on this iPad only) ---------- */
const usage = ls.get('talker.usage', {});
const countUse = b => { usage[b.id] = (usage[b.id] || 0) + 1; ls.set('talker.usage', usage); };

/* ---------- pages ---------- */
let stack = [], current = 'core';
function render() {
  const p = board.pages[current] || board.pages[board.home];
  const trail = stack.filter(id => id !== board.home && board.pages[id]).concat(current === board.home ? [] : [current]).map(id => board.pages[id].title);
  titleEl.innerHTML = `<span>${esc([board.pages[board.home].title, ...trail].join('  ›  '))}</span>`;
  const list = p.layout === 'list';
  grid.className = list ? 'list' : '';
  grid.style.gridTemplateColumns = `repeat(${p.cols}, minmax(0,1fr))`;
  grid.style.gridTemplateRows = list ? '' : `repeat(${p.rows}, minmax(0,1fr))`;
  grid.style.gridAutoRows = list ? 'clamp(104px,17vh,150px)' : '';
  const ed = T.editing;
  const html = [];
  p.cells.forEach((b, i) => {
    if (b && (!b.hidden || ed)) {
      html.push(`<button class="key k-${esc(b.kind)}${b.hidden ? ' hid' : ''}${ed && T.moving === b.id ? ' sel' : ''}" data-i="${i}" data-id="${esc(b.id)}" aria-label="${esc(b.label)}">${picHTML(b)}<span>${esc(b.label)}</span>${b.go ? `<i class="go">${ARROW}</i>` : ''}${b.hidden ? `<i class="eye">${EYE_OFF}</i>` : ''}</button>`);
    } else if (!list) {
      html.push(ed ? `<button class="gap add" data-i="${i}" aria-label="Add a button here">+</button>` : '<div class="gap" aria-hidden="true"></div>');
    }
  });
  if (list && ed) html.push(`<button class="gap add" data-i="${p.cells.length}" aria-label="Add a button">+</button>`);
  grid.innerHTML = html.join('');
  grid.scrollTop = 0;
  document.querySelectorAll('.nk').forEach(n => n.classList.toggle('on', n.dataset.nav === current || (n.dataset.nav === 'core' && current === board.home)));
  document.dispatchEvent(new CustomEvent('talker:render'));
}
function open(id) { if (!board.pages[id] || id === current) return; stack.push(current); current = id; render(); }
function home() { stack = []; current = board.home; render(); }
function back() { current = stack.pop() || board.home; render(); }

const AUTO_ING = ['like','likes','liked','love','loves','loved','am','is','are','was','were','be','enjoy','enjoys','keep','stop','stopped'];
function choose(b, text) {
  document.dispatchEvent(new CustomEvent('talker:choose', {detail: b.id}));
  if (b.kind === 'f' && b.go) { countUse(b); open(b.go); return; }
  if (!text && S.autoGrammar && hasForms(b) && !b.speak) {          // optional: "I like play" becomes "I like playing"
    const prev = sentence.length && sentence[sentence.length - 1].text.toLowerCase().split(' ').pop();
    if (AUTO_ING.includes(prev)) text = forms(b.label)[3];
  }
  text = text || b.speak || b.label;
  sentence.push({text, b}); drawStrip();
  countUse(b);
  if (S.speakEach) say(text);
  if (b.go) { open(b.go); return; }
  if (S.ret && current !== board.home && !['chat', 'about'].includes(current)) setTimeout(home, 350);
}

/* ---------- touch handling: tap vs scroll vs long-press, with repeat-tap filter ---------- */
let press = null, lastKey = null, lastAt = 0;
grid.addEventListener('pointerdown', e => {
  const k = e.target.closest('.key, .gap.add'); if (!k) return;
  const i = +k.dataset.i, b = board.pages[current].cells[i] || null;
  press = {k, b, i, x: e.clientX, y: e.clientY, long: false};
  k.classList.add('down');
  if (b && !T.editing && hasForms(b)) press.timer = setTimeout(() => { if (press) { press.long = true; k.classList.remove('down'); showForms(b); } }, 550);
});
grid.addEventListener('pointermove', e => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) cancelPress(); });
function cancelPress() { if (!press) return; clearTimeout(press.timer); press.k.classList.remove('down'); press = null; }
grid.addEventListener('pointercancel', cancelPress);
grid.addEventListener('pointerleave', cancelPress);
grid.addEventListener('pointerup', () => {
  if (!press) return;
  const {k, b, i, long} = press; cancelPress();
  if (long) return;
  if (T.editing) { T.onEditTap && T.onEditTap(i, b); return; }
  const now = Date.now();
  if (now - lastAt < 120 || (k === lastKey && now - lastAt < 350)) return;   // ignore bounces and accidental double taps
  lastKey = k; lastAt = now;
  choose(b);
});

function showForms(b) {
  const row = $('#forms .row');
  row.innerHTML = forms(b.label).map(w => `<button class="key k-v" data-w="${esc(w)}">${picHTML(b)}<span>${esc(w)}</span></button>`).join('');
  row.onclick = e => { const k = e.target.closest('.key'); if (!k) return; closeAll(); choose(b, k.dataset.w); };
  $('#formsVeil').classList.add('open');
}
function closeAll() { document.querySelectorAll('.veil').forEach(v => v.classList.remove('open')); }
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) e.target.closest('.veil').classList.remove('open'); });
document.querySelectorAll('.veil').forEach(v => v.addEventListener('click', e => { if (e.target === v && !v.dataset.sticky) v.classList.remove('open'); }));

/* ---------- bar & navigation ---------- */
$('#speak').addEventListener('click', speakSentence);
strip.addEventListener('click', speakSentence);
$('#del').addEventListener('click', () => { sentence.pop(); drawStrip(); });
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800); };
function holdButton(el, ms, done, tooShort) {
  let h = null;
  el.addEventListener('pointerdown', () => { el.classList.add('holding'); h = setTimeout(() => { h = null; el.classList.remove('holding'); done(); }, ms); });
  const stop = () => { if (h) { clearTimeout(h); h = null; el.classList.remove('holding'); tooShort && tooShort(); } };
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointerleave', () => { if (h) { clearTimeout(h); h = null; el.classList.remove('holding'); } });
}
holdButton($('#clear'), 600, () => { sentence = []; drawStrip(); 'speechSynthesis' in window && speechSynthesis.cancel(); }, () => toast('Hold to clear'));
document.querySelectorAll('.nk').forEach(n => n.addEventListener('click', () => {
  const t = n.dataset.nav;
  document.dispatchEvent(new CustomEvent('talker:nav', {detail: t}));
  if (t === 'back') back(); else if (t === 'core') home(); else if (current !== t) { stack = []; current = board.home; open(t); }
}));
$('#voice').addEventListener('change', e => { S.voice = e.target.value; saveSettings(); });
$('#rate').addEventListener('input', e => { S.rate = +e.target.value; saveSettings(); });
$('#ret').addEventListener('change', e => { S.ret = e.target.checked; saveSettings(); });
$('#speakEach').addEventListener('change', e => { S.speakEach = e.target.checked; saveSettings(); });
$('#autoGrammar').addEventListener('change', e => { S.autoGrammar = e.target.checked; saveSettings(); });
$('#test').addEventListener('click', () => say('I want to play'));
const openSettings = () => { loadVoices(); $('#rate').value = S.rate; $('#ret').checked = S.ret; $('#speakEach').checked = S.speakEach; $('#autoGrammar').checked = !!S.autoGrammar; $('#setVeil').classList.add('open'); };

/* ---------- child-proofing ---------- */
['gesturestart', 'gesturechange', 'dblclick'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('contextmenu', e => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
document.addEventListener('selectstart', e => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
document.addEventListener('touchmove', e => { if (!e.target.closest('#grid.list, #strip, .sheet, .scrolly')) e.preventDefault(); }, {passive: false});

/* ---------- shared API for the editor ---------- */
const T = window.Talker = {
  editing: false, moving: null, onEditTap: null,
  get board() { return board; }, set board(b) { board = b; },
  get current() { return current; }, set current(id) { current = id; },
  get usage() { return usage; },
  DB, ls, media, esc, symURL, picHTML, render, open, home, back, hasForms, saveBoard, normalise, toast, holdButton, closeAll, openSettings, say,
  starter: () => normalise(window.STARTER_BOARD),
  async loadMedia() {
    for (const k of Object.keys(media)) { URL.revokeObjectURL(media[k]); delete media[k]; }
    try { const keys = await DB.keys('media'); const vals = await DB.all('media'); keys.forEach((k, i) => { media[k] = URL.createObjectURL(vals[i]); }); } catch (e) {}
  },
};

/* ---------- offline + install: works once the app runs from its own web address ---------- */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => {});   // refused inside previews; fine
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // ask the iPad not to clear saved words and photos

(async () => {
  try { const s = await DB.get('kv', 'board'); if (s) board = JSON.parse(s); } catch (e) {}
  if (!board) board = ls.get('talker.board', null);
  if (!board || board.version !== 2) board = normalise(window.STARTER_BOARD);
  upgrade(board);
  current = board.home;
  await T.loadMedia();
  drawStrip(); render();
  document.dispatchEvent(new CustomEvent('talker:ready'));
})();
}
