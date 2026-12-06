/* Talker editor: family-owned admin screen behind a hidden hold + PIN. */
{
const T = window.Talker;
const $ = s => document.querySelector(s);
const esc = T.esc;
const KINDS = [['p','People'],['v','Action'],['d','Describe'],['s','Small words'],['n','No / stop'],['f','Folder'],['q','Question'],['t','Thing'],['c','Phrase'],['l','Place']];
const PIN_KEY = 'talker.pin';

/* ---------- generic sheets (two layers so a picker can open over the editor) ---------- */
function sheet(layer, html, wide) {
  const v = $('#adm' + layer);
  v.querySelector('.sheet').className = 'sheet' + (wide ? ' wide' : '');
  v.querySelector('.sheet').innerHTML = html;
  v.classList.add('open');
  return v.querySelector('.sheet');
}
const closeSheet = layer => $('#adm' + layer).classList.remove('open');

/* ---------- PIN ---------- */
async function hash(pin) {
  try {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('talker:' + pin));
    return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch (e) { let h = 7; for (const c of 'talker:' + pin) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'x' + h; }
}
function pinPad(title, sub, onDone, extra = '') {
  let code = '';
  const s = sheet('A', `<h2>${esc(title)}</h2><p class="small">${esc(sub)}</p>
    <div class="dots">${'<i></i>'.repeat(4)}</div>
    <div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k => k === '' ? '<span></span>' : `<button class="pk" data-k="${k}">${k}</button>`).join('')}</div>
    <div class="btns"><button class="btn alt" data-x>Cancel</button>${extra}</div>`);
  const dots = s.querySelectorAll('.dots i');
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  s.querySelector('.pad').onclick = async e => {
    const k = e.target.closest('.pk'); if (!k) return;
    code = k.dataset.k === '⌫' ? code.slice(0, -1) : (code + k.dataset.k).slice(0, 4);
    dots.forEach((d, i) => d.classList.toggle('on', i < code.length));
    if (code.length === 4) { const c = code; code = ''; setTimeout(() => { dots.forEach(d => d.classList.remove('on')); onDone(c, s); }, 120); }
  };
  return s;
}
function setPin(then) {
  pinPad('Choose a 4-digit PIN', 'Only grown-ups who know it can change Kira’s words. Pick something a child won’t guess.', first => {
    pinPad('Type the PIN again', 'To make sure it’s right.', async second => {
      if (first !== second) { T.toast('The PINs didn’t match, try again'); setPin(then); return; }
      T.ls.set(PIN_KEY, await hash(first)); closeSheet('A'); T.toast('PIN saved'); then && then();
    });
  });
}
function askPin(after) {
  const stored = T.ls.get(PIN_KEY, null);
  const enter = () => { startEditing(); after && after(); };
  if (!stored) { setPin(enter); return; }
  let tries = 0;
  const s = pinPad('Grown-ups only', 'Enter your PIN to edit words and sections.', async (code, sh) => {
    if (await hash(code) === stored) { closeSheet('A'); enter(); return; }
    tries++; sh.querySelector('.small').textContent = tries >= 3 ? 'Wrong PIN. Wait a moment and try again.' : 'Wrong PIN, try again.';
    sh.classList.add('shake'); setTimeout(() => sh.classList.remove('shake'), 400);
    if (tries >= 3) { sh.querySelector('.pad').style.pointerEvents = 'none'; setTimeout(() => { sh.querySelector('.pad').style.pointerEvents = ''; tries = 0; }, 15000); }
  }, '<button class="btn alt" data-forgot>Forgot PIN</button>');
  s.querySelector('[data-forgot]').onclick = () => {
    const f = sheet('A', `<h2>Reset the PIN</h2><p class="small">This only resets the PIN. Words, photos and sections stay as they are. Type <b>reset pin</b> below to continue.</p>
      <input class="in" id="rp" autocomplete="off" autocapitalize="none"><div class="btns"><button class="btn" data-go>Reset</button><button class="btn alt" data-x>Cancel</button></div>`);
    f.querySelector('[data-x]').onclick = () => closeSheet('A');
    f.querySelector('[data-go]').onclick = () => { if (f.querySelector('#rp').value.trim().toLowerCase() === 'reset pin') { T.ls.set(PIN_KEY, null); setPin(enter); } else T.toast('Type the words: reset pin'); };
  };
}
T.holdButton($('#gear'), 2000, () => askPin());
/* Search offers "Add it" for missing words: that always goes through the PIN. */
T.requestAdd = label => { const go = () => editButton(T.current, null, true, label); T.editing ? go() : askPin(go); };

/* ---------- edit mode ---------- */
let history = [], moveMode = false, idle = null;
const snapshot = () => { history.push(JSON.stringify(T.board)); if (history.length > 40) history.shift(); updateUndo(); };
const commit = () => { T.saveBoard(); T.render(); };
const updateUndo = () => { const u = $('#ebUndo'); if (u) u.disabled = !history.length; };
const touchIdle = () => { clearTimeout(idle); idle = setTimeout(() => { if (T.editing) { stopEditing(); T.toast('Editing closed after 10 minutes without use'); } }, 600000); };
document.addEventListener('pointerdown', () => T.editing && touchIdle());

function startEditing() {
  T.editing = true; moveMode = false; T.moving = null;
  document.body.classList.add('editing');
  $('#editbar').hidden = false; updateUndo(); setMove(false); touchIdle();
  T.render();
  T.toast('Editing: tap any button to change it');
}
function stopEditing() {
  T.editing = false; T.moving = null; moveMode = false;
  document.body.classList.remove('editing'); $('#editbar').hidden = true;
  ['A', 'B'].forEach(closeSheet); clearTimeout(idle);
  T.render();
}
function setMove(on) {
  moveMode = on; T.moving = null;
  $('#ebMove').classList.toggle('on', on);
  $('#editbar .msg').textContent = on ? 'Move: tap a button, then tap where it should go (any page)' : 'Tap a button to change it, or + to add one';
  T.render();
}
let moveFrom = null;
T.onEditTap = (i, b) => {
  if (moveMode) {
    if (!T.moving) { if (b) { T.moving = b.id; moveFrom = T.current; T.render(); } return; }
    snapshot(); moveButton(moveFrom, T.moving, T.current, i); T.moving = null; commit(); return;
  }
  if (b) editButton(T.current, i); else editButton(T.current, i, true);
};
function findIndex(pageId, id) { return T.board.pages[pageId].cells.findIndex(x => x && x.id === id); }
function moveButton(fromPage, id, toPage, toIndex) {
  const P = T.board.pages, src = P[fromPage], dst = P[toPage];
  const si = findIndex(fromPage, id); if (si < 0) return;
  const b = src.cells[si];
  if (dst.layout === 'list') {
    if (src === dst) { src.cells.splice(si, 1); dst.cells.splice(Math.min(toIndex, dst.cells.length), 0, b); return; }
    takeOut(src, si); dst.cells.splice(Math.min(toIndex, dst.cells.length), 0, b); return;
  }
  const other = dst.cells[toIndex] || null;
  if (src === dst) { dst.cells[toIndex] = b; src.cells[si] = other; return; }
  dst.cells[toIndex] = b;
  if (src.layout === 'list') { src.cells.splice(si, 1); if (other) src.cells.splice(si, 0, other); } else src.cells[si] = other;
}
function takeOut(page, i) { if (page.layout === 'list') page.cells.splice(i, 1); else page.cells[i] = null; }
function place(page, b, at) {
  if (page.layout === 'list') { page.cells.splice(at == null ? page.cells.length : Math.min(at, page.cells.length), 0, b); return; }
  if (at != null && !page.cells[at]) { page.cells[at] = b; return; }
  let free = page.cells.findIndex(x => !x);
  if (free < 0) { page.cells.push(...Array(page.cols).fill(null)); page.rows++; free = page.cells.findIndex(x => !x); }
  page.cells[free] = b;
}
const pageOptions = (sel, none) => (none ? `<option value="">${esc(none)}</option>` : '') +
  Object.values(T.board.pages).map(p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${esc(p.title)}</option>`).join('');

/* ---------- button editor ---------- */
function editButton(pageId, i, isNew = false, prefill = '') {
  const page = T.board.pages[pageId];
  const orig = isNew ? null : page.cells[i];
  const d = orig ? {...orig} : {label: prefill, kind: page.kind === 'f' ? 't' : page.kind};
  let target = pageId, confirmDel = false, kindTouched = !isNew;
  const s = sheet('A', `<h2>${isNew ? 'Add a button' : 'Change button'}</h2>
    <div class="edrow">
      <div class="edpic"><div class="key k-${esc(d.kind)}" id="ePrev"></div>
        <div class="btns col"><label class="btn file">Take or choose photo<input type="file" accept="image/*" id="ePhoto" hidden></label>
        <button class="btn alt" id="eSym">Pick a symbol</button><button class="btn alt" id="eNoPic"${d.photo || d.sym ? '' : ' hidden'}>Remove picture</button></div></div>
      <div class="set">
        <label>Word or phrase on the button<input class="in" id="eLabel" value="${esc(d.label)}" autocomplete="off" placeholder="e.g. treat"></label>
        <label>Say something different <span class="opt">(optional)</span><input class="in" id="eSpeak" value="${esc(d.speak || '')}" autocomplete="off" placeholder="e.g. I want a treat"></label>
        <div class="lbl">Colour (type of word)</div>
        <div class="kinds">${KINDS.map(([k, n]) => `<button class="kd k-${k}${d.kind === k ? ' on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
        <label>Tapping it also opens<select class="in" id="eGo">${pageOptions(d.go, 'Nothing, just say it')}</select></label>
        <label>Button is on page<select class="in" id="ePage">${pageOptions(target)}</select></label>
        <label class="check"><input type="checkbox" id="eHide"${d.hidden ? ' checked' : ''}> Hide from Kira for now (keeps its place)</label>
      </div>
    </div>
    <p class="small" id="eDup"></p>
    <div class="btns"><button class="btn" id="eSave">Save</button><button class="btn alt" id="eHear">Hear it</button>
      ${d.go ? '<button class="btn alt" id="eOpen">Open that page</button>' : ''}<button class="btn alt" data-x>Cancel</button>
      ${isNew ? '' : '<button class="btn danger" id="eDel">Delete</button>'}</div>`, true);
  const prev = () => {
    s.querySelector('#ePrev').className = 'key k-' + d.kind;
    s.querySelector('#ePrev').innerHTML = T.picHTML(d) + `<span>${esc(d.label || 'New word')}</span>`;
    s.querySelector('#eNoPic').hidden = !(d.photo || d.sym);
    const dup = d.label.trim() && findWord(d.label.trim()).filter(x => !orig || x.b.id !== orig.id);
    s.querySelector('#eDup').textContent = dup && dup.length ? `“${d.label.trim()}” is already on: ${dup.map(x => x.page.title).join(', ')}` : '';
  };
  prev();
  s.querySelector('#eLabel').oninput = e => { d.label = e.target.value; prev(); };
  s.querySelector('#eSpeak').oninput = e => { d.speak = e.target.value; };
  s.querySelector('.kinds').onclick = e => { const k = e.target.closest('.kd'); if (!k) return; kindTouched = true; d.kind = k.dataset.k; s.querySelectorAll('.kd').forEach(x => x.classList.toggle('on', x === k)); prev(); };
  s.querySelector('#eGo').onchange = e => { d.go = e.target.value || undefined; };
  s.querySelector('#ePage').onchange = e => {
    target = e.target.value;
    const tk = T.board.pages[target].kind;
    if (!kindTouched) { d.kind = tk === 'f' ? 't' : tk; s.querySelectorAll('.kd').forEach(x => x.classList.toggle('on', x.dataset.k === d.kind)); prev(); }
  };
  s.querySelector('#eHide').onchange = e => { d.hidden = e.target.checked || undefined; };
  s.querySelector('#ePhoto').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { d.photo = await savePhoto(f); prev(); } catch (err) { T.toast('Could not read that picture'); }
  };
  s.querySelector('#eSym').onclick = () => pickSymbol(d.label, pick => { Object.assign(d, pick); prev(); });
  s.querySelector('#eNoPic').onclick = () => { delete d.photo; delete d.sym; prev(); };
  s.querySelector('#eHear').onclick = () => T.say(d.speak || d.label || '');
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  const op = s.querySelector('#eOpen'); if (op) op.onclick = () => { closeSheet('A'); T.open(d.go); };
  const del = s.querySelector('#eDel');
  if (del) del.onclick = () => {
    if (!confirmDel) { confirmDel = true; del.textContent = 'Tap again to delete'; return; }
    snapshot(); takeOut(page, findIndex(pageId, orig.id)); closeSheet('A'); commit(); T.toast('Deleted (Undo brings it back)');
  };
  s.querySelector('#eSave').onclick = () => {
    d.label = d.label.trim(); if (!d.label) { T.toast('Type a word first'); s.querySelector('#eLabel').focus(); return; }
    if (!(d.speak || '').trim()) delete d.speak;
    Object.keys(d).forEach(k => d[k] === undefined && delete d[k]);
    snapshot();
    if (isNew) {
      d.id = 'b' + (T.board.nextId++);
      place(T.board.pages[target], d, target === pageId ? i : null);
    } else {
      const idx = findIndex(pageId, orig.id);
      if (target === pageId) page.cells[idx] = d;
      else { takeOut(page, idx); place(T.board.pages[target], d); }
    }
    closeSheet('A'); commit();
    T.toast(target === pageId ? 'Saved' : `Saved on ${T.board.pages[target].title}`);
  };
  if (isNew) setTimeout(() => s.querySelector('#eLabel').focus(), 50);
}
function findWord(w) {
  const out = []; w = w.toLowerCase();
  for (const page of Object.values(T.board.pages)) for (const b of page.cells) if (b && b.label.toLowerCase() === w) out.push({page, b});
  return out;
}

/* ---------- photos: shrink to 400px JPEG and keep in IndexedDB ---------- */
async function savePhoto(file) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
  const scale = Math.min(1, 400 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
  return storeBlob(blob, 'ph');
}
async function storeBlob(blob, prefix) {
  const key = prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  try { await T.DB.put('media', key, blob); } catch (e) { T.toast('Storage is not available here: the picture will be lost on reload'); }
  T.media[key] = URL.createObjectURL(blob);
  return key;
}

/* ---------- symbol picker: built-in symbols, plus ARASAAC online when the network allows ---------- */
function symbolIndex() {
  const idx = {};
  const add = (sym, label) => { if (!sym) return; (idx[sym] = idx[sym] || new Set()).add(label.toLowerCase()); };
  for (const p of Object.values(window.STARTER_BOARD.pages)) for (const r of p.rows) for (const b of r) if (b) add(b.sym, b.label);
  for (const p of Object.values(T.board.pages)) for (const b of p.cells) if (b) add(b.sym, b.label);
  return Object.entries(idx).map(([sym, l]) => ({sym: +sym, words: [...l].join(' · ')}));
}
function pickSymbol(query, done) {
  const all = symbolIndex();
  const s = sheet('B', `<h2>Pick a symbol</h2>
    <div class="search"><input class="in" id="sQ" placeholder="Search, e.g. cookie" value="${esc(query || '')}" autocomplete="off"><button class="btn alt" id="sOnline">Search online (ARASAAC)</button><button class="btn alt" data-x>Close</button></div>
    <p class="small" id="sMsg"></p><div class="symgrid scrolly" id="sGrid"></div>`, true);
  const g = s.querySelector('#sGrid'), msg = s.querySelector('#sMsg');
  const draw = () => {
    const q = s.querySelector('#sQ').value.trim().toLowerCase();
    const hits = q ? all.filter(x => x.words.includes(q)) : all;
    msg.textContent = q && !hits.length ? 'None of the built-in symbols match. Try another word, “Search online”, or use a photo.' : '';
    g.innerHTML = hits.map(x => `<button class="sy" data-sym="${x.sym}"><img src="${T.symURL(x.sym)}" alt=""><span>${esc(x.words)}</span></button>`).join('');
  };
  draw();
  s.querySelector('#sQ').oninput = draw;
  s.querySelector('[data-x]').onclick = () => closeSheet('B');
  g.onclick = async e => {
    const b = e.target.closest('.sy'); if (!b) return;
    if (b.dataset.sym) done({sym: +b.dataset.sym, photo: undefined});
    else if (b.dataset.blob) done({photo: await storeBlob(b._blob, 'as'), sym: undefined});
    closeSheet('B');
  };
  s.querySelector('#sOnline').onclick = async () => {
    const q = s.querySelector('#sQ').value.trim(); if (!q) { T.toast('Type a word to search'); return; }
    msg.textContent = 'Searching ARASAAC…';
    try {
      const r = await fetch('https://api.arasaac.org/v1/pictograms/en/search/' + encodeURIComponent(q));
      if (!r.ok) throw new Error(r.status);
      const ids = (await r.json()).slice(0, 24).map(x => x._id);
      g.innerHTML = '';
      for (const id of ids) {
        const im = await fetch(`https://static.arasaac.org/pictograms/${id}/${id}_300.png`).then(x => x.blob());
        const btn = document.createElement('button'); btn.className = 'sy'; btn.dataset.blob = id; btn._blob = im;
        btn.innerHTML = `<img src="${URL.createObjectURL(im)}" alt=""><span>ARASAAC ${id}</span>`; g.appendChild(btn);
      }
      msg.textContent = ids.length ? 'Results from ARASAAC (CC BY-NC-SA). Tap one to use it.' : 'No results online either. Try another word or use a photo.';
    } catch (err) {
      msg.textContent = 'Online search isn’t available here (it works once the app runs from its own web address). Use a built-in symbol or a photo for now.';
    }
  };
}

/* ---------- sections ---------- */
function pageSheet() {
  const p = T.board.pages[T.current], isHome = p.id === T.board.home;
  const s = sheet('A', `<h2>This page: ${esc(p.title)}</h2><div class="set">
    <label>Name<input class="in" id="pTitle" value="${esc(p.title)}"></label>
    <label>Buttons across<select class="in" id="pCols">${[3,4,5,6,7,8,9,10].map(n => `<option${n === p.cols ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <p class="small">${p.layout === 'list' ? 'This is a scrolling list: new buttons go at the end, and nothing re-sorts by itself.' : 'This is a fixed grid: buttons keep their place. Changing “buttons across” re-flows the buttons in reading order, so their places will change.'}</p>
    ${p.layout === 'grid' ? `<div class="btns"><button class="btn alt" id="pAddRow">Add a row</button><button class="btn alt" id="pDelRow">Remove last row (if empty)</button></div>` : ''}
    <label>Usual colour for new buttons<select class="in" id="pKind">${KINDS.map(([k, n]) => `<option value="${k}"${p.kind === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="btns"><button class="btn" id="pSave">Save</button><button class="btn alt" data-x>Cancel</button>${isHome ? '' : '<button class="btn danger" id="pDel">Delete this page</button>'}</div></div>`);
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  const ar = s.querySelector('#pAddRow'); if (ar) ar.onclick = () => { snapshot(); p.cells.push(...Array(p.cols).fill(null)); p.rows++; commit(); T.toast('Row added'); };
  const dr = s.querySelector('#pDelRow'); if (dr) dr.onclick = () => {
    if (p.rows <= 1 || p.cells.slice(-p.cols).some(Boolean)) { T.toast('The last row has buttons in it: move them first'); return; }
    snapshot(); p.cells.splice(-p.cols); p.rows--; commit(); T.toast('Row removed');
  };
  s.querySelector('#pSave').onclick = () => {
    snapshot();
    p.title = s.querySelector('#pTitle').value.trim() || p.title; p.kind = s.querySelector('#pKind').value;
    const cols = +s.querySelector('#pCols').value;
    if (cols !== p.cols) {
      if (p.layout === 'grid') { const items = p.cells; while (items.length && !items[items.length - 1]) items.pop(); p.rows = Math.max(1, Math.ceil(items.length / cols)); p.cells = items.concat(Array(p.rows * cols - items.length).fill(null)); }
      p.cols = cols;
    }
    closeSheet('A'); commit();
  };
  const del = s.querySelector('#pDel'); let sure = false;
  if (del) del.onclick = () => {
    if (!sure) { sure = true; del.textContent = 'Tap again: delete page and its buttons'; return; }
    snapshot();
    for (const q of Object.values(T.board.pages)) q.cells.forEach(b => { if (b && b.go === p.id) delete b.go; });
    delete T.board.pages[p.id]; closeSheet('A'); T.home(); T.saveBoard(); T.toast('Page deleted (Undo brings it back)');
  };
}
function newSection() {
  const s = sheet('A', `<h2>New section</h2><div class="set">
    <label>Name<input class="in" id="nTitle" placeholder="e.g. Snacks" autocomplete="off"></label>
    <div class="lbl">Kind of page</div>
    <div class="kinds" id="nLay"><button class="kd on" data-l="list">Scrolling list (toys, foods, songs)</button><button class="kd" data-l="grid">Fixed grid (words she learns by position)</button></div>
    <label>Buttons across<select class="in" id="nCols">${[3,4,5,6,7,8,9].map(n => `<option${n === 6 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>Usual colour<select class="in" id="nKind">${KINDS.map(([k, n]) => `<option value="${k}"${k === 't' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" id="nLink" checked> Put a folder button for it on “${esc(T.board.pages[T.current].title)}”</label>
    <div class="btns"><button class="btn" id="nMake">Create</button><button class="btn alt" data-x>Cancel</button></div></div>`);
  let layout = 'list';
  s.querySelector('#nLay').onclick = e => { const k = e.target.closest('.kd'); if (!k) return; layout = k.dataset.l; s.querySelectorAll('#nLay .kd').forEach(x => x.classList.toggle('on', x === k)); };
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  s.querySelector('#nMake').onclick = () => {
    const title = s.querySelector('#nTitle').value.trim(); if (!title) { T.toast('Give the section a name'); return; }
    snapshot();
    let id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'; const base = id; let n = 2;
    while (T.board.pages[id]) id = base + '-' + n++;
    const cols = +s.querySelector('#nCols').value;
    T.board.pages[id] = {id, title, layout, cols, kind: s.querySelector('#nKind').value, cells: layout === 'grid' ? Array(cols * 4).fill(null) : [], ...(layout === 'grid' ? {rows: 4} : {})};
    const sym = symbolIndex().find(x => x.words.split(' · ').includes(title.toLowerCase()));
    if (s.querySelector('#nLink').checked) place(T.board.pages[T.current], {id: 'b' + T.board.nextId++, label: title, kind: 'f', go: id, ...(sym ? {sym: sym.sym} : {})});
    closeSheet('A'); T.saveBoard(); T.open(id); T.toast(`“${title}” created: tap + to add words`);
  };
  setTimeout(() => s.querySelector('#nTitle').focus(), 50);
}

/* ---------- more: usage, backup, PIN, reset ---------- */
function more() {
  const s = sheet('A', `<h2>More</h2><div class="menu">
    <button class="btn alt" data-m="speech">Voice and speech settings</button>
    <button class="btn alt" data-m="usage">Which words Kira uses</button>
    <button class="btn alt" data-m="backup">Back up or restore</button>
    <button class="btn alt" data-m="pin">Change PIN</button>
    <button class="btn alt" data-m="reset">Start over with the starter words</button>
    <button class="btn" data-x>Close</button></div>`);
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  s.onclick = e => {
    const m = e.target.closest('[data-m]'); if (!m) return;
    ({speech: () => { closeSheet('A'); T.openSettings(); }, usage, backup, pin: () => setPin(), reset})[m.dataset.m]();
  };
}
function usage() {
  const rows = [];
  for (const p of Object.values(T.board.pages)) p.cells.forEach(b => { if (b) rows.push({b, p, n: T.usage[b.id] || 0}); });
  const used = rows.filter(r => r.n).sort((a, b) => b.n - a.n), never = rows.filter(r => !r.n && !r.b.hidden && r.b.kind !== 'f');
  const s = sheet('A', `<h2>Which words Kira uses</h2>
    <p class="small">Counted on this iPad only and never sent anywhere. Use it to move favourite words closer to Core and hide words nobody uses.</p>
    <div class="cols2 scrolly"><div><h3>Most used</h3>${used.length ? '<ol>' + used.slice(0, 30).map(r => `<li><b>${esc(r.b.label)}</b> <span class="small">${esc(r.p.title)} · ${r.n}</span></li>`).join('') + '</ol>' : '<p class="small">Nothing yet.</p>'}</div>
    <div><h3>Never used (${never.length})</h3><p class="small">${never.slice(0, 120).map(r => esc(r.b.label)).join(', ')}${never.length > 120 ? '…' : ''}</p></div></div>
    <div class="btns"><button class="btn alt" id="uReset">Reset counts</button><button class="btn" data-x>Close</button></div>`, true);
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  let sure = false;
  s.querySelector('#uReset').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Tap again to reset'; return; } Object.keys(T.usage).forEach(k => delete T.usage[k]); T.ls.set('talker.usage', {}); usage(); };
}
const blobToDataURL = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
async function makeBackup() {
  const mediaOut = {};
  const used = new Set(); for (const p of Object.values(T.board.pages)) p.cells.forEach(b => b && b.photo && used.add(b.photo));
  for (const k of used) { try { const blob = await T.DB.get('media', k); if (blob) mediaOut[k] = await blobToDataURL(blob); } catch (e) {} }
  return JSON.stringify({app: 'talker', saved: new Date().toString(), board: T.board, usage: T.usage, settings: T.ls.get('talker.settings', {}), media: mediaOut});
}
async function backup() {
  const s = sheet('A', `<h2>Back up or restore</h2>
    <p class="small">A backup holds every word, section and photo. Keep one somewhere safe (Files, iCloud Drive or email) before big changes and before moving to a new iPad.</p>
    <div class="btns"><button class="btn" id="bSave">Save backup file</button><button class="btn alt" id="bCopy">Copy backup as text</button></div>
    <p class="small" id="bMsg"></p>
    <h3>Restore</h3>
    <div class="btns"><label class="btn alt file">Choose backup file<input type="file" accept=".json,application/json,text/plain" id="bFile" hidden></label></div>
    <textarea class="in" id="bText" rows="3" placeholder="…or paste backup text here"></textarea>
    <div class="btns"><button class="btn alt" id="bPaste">Restore from pasted text</button><button class="btn" data-x>Close</button></div>`);
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  const msg = s.querySelector('#bMsg');
  s.querySelector('#bSave').onclick = async () => {
    const data = await makeBackup();
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
    a.download = 'talker-backup-' + new Date().toLocaleDateString('en-CA') + '.json'; document.body.appendChild(a); a.click(); a.remove();
    msg.textContent = `Backup made (${Math.round(data.length / 1024)} KB). If no file appeared, use “Copy backup as text” and paste it into a note.`;
  };
  s.querySelector('#bCopy').onclick = async () => {
    const data = await makeBackup();
    try { await navigator.clipboard.writeText(data); msg.textContent = `Copied (${Math.round(data.length / 1024)} KB). Paste it into a note or email to keep it.`; }
    catch (e) { msg.textContent = 'Copying isn’t allowed here. Use “Save backup file” instead.'; }
  };
  s.querySelector('#bFile').onchange = async e => { const f = e.target.files[0]; if (f) restore(await f.text(), msg); };
  s.querySelector('#bPaste').onclick = () => restore(s.querySelector('#bText').value, msg);
}
async function restore(text, msg) {
  let data;
  try { data = JSON.parse(text); if (data.app !== 'talker' || !data.board || !data.board.pages) throw 0; }
  catch (e) { msg.textContent = 'That doesn’t look like a Talker backup.'; return; }
  snapshot();
  for (const [k, url] of Object.entries(data.media || {})) { try { await T.DB.put('media', k, await (await fetch(url)).blob()); } catch (e) {} }
  await T.loadMedia();
  T.board = data.board; Object.assign(T.usage, data.usage || {}); T.ls.set('talker.usage', T.usage);
  if (data.settings) T.ls.set('talker.settings', data.settings);
  T.saveBoard(); closeSheet('A'); T.home(); T.toast('Backup restored');
}
function reset() {
  const s = sheet('A', `<h2>Start over?</h2><p class="small">This puts back the starter words and removes your changes. Make a backup first if you might want them. Undo works until you leave editing.</p>
    <div class="btns"><button class="btn danger" id="rGo">Start over</button><button class="btn alt" data-x>Cancel</button></div>`);
  s.querySelector('[data-x]').onclick = () => closeSheet('A');
  s.querySelector('#rGo').onclick = () => { snapshot(); T.board = T.starter(); T.saveBoard(); closeSheet('A'); T.home(); T.toast('Starter words restored'); };
}

/* ---------- edit bar ---------- */
$('#ebAdd').onclick = () => editButton(T.current, null, true);
$('#ebMove').onclick = () => setMove(!moveMode);
$('#ebPage').onclick = pageSheet;
$('#ebNew').onclick = newSection;
$('#ebUndo').onclick = () => { const s = history.pop(); if (!s) return; T.board = JSON.parse(s); if (!T.board.pages[T.current]) T.current = T.board.home; commit(); updateUndo(); T.toast('Undone'); };
$('#ebMore').onclick = more;
$('#ebDone').onclick = stopEditing;
}
