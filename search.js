/* Find a word: shows where every match lives and can light up the route to it, one tap at a time
   ("show me the way"), so Kira and grown-ups learn the path instead of jumping straight there. */
{
const T = window.Talker;
const $ = s => document.querySelector(s);
const esc = T.esc;
const NAV_ROOTS = [['chat', 'Chat'], ['people', 'People'], ['mystuff', 'My Stuff']];

/* Cheapest route to every page: from Core, or from a left-column page. Folder links cost 1,
   word links (eat ➜ Food) a little more, so plain folders are preferred when both exist. */
function routes() {
  const P = T.board.pages, best = {}, queue = [];
  const push = (id, cost, steps) => { if (P[id] && (!best[id] || cost < best[id].cost)) { best[id] = {cost, steps}; queue.push(id); } };
  push(T.board.home, 0, []);
  for (const [id, label] of NAV_ROOTS) push(id, 1, [{nav: id, label}]);
  while (queue.length) {
    queue.sort((a, b) => best[a].cost - best[b].cost);
    const id = queue.shift(), r = best[id];
    for (const b of P[id].cells) {
      if (!b || !b.go || (b.hidden && !T.editing)) continue;
      push(b.go, r.cost + (b.kind === 'f' ? 1 : 1.2), [...r.steps, {page: id, id: b.id, label: b.label}]);
    }
  }
  return best;
}
function find(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const R = routes(), out = [];
  for (const p of Object.values(T.board.pages)) {
    if (!R[p.id]) continue;
    for (const b of p.cells) {
      if (!b || (b.hidden && !T.editing)) continue;
      const l = b.label.toLowerCase(), sp = (b.speak || '').toLowerCase();
      const score = l === q ? 0 : l.startsWith(q) ? 1 : l.includes(q) ? 2 : sp.includes(q) ? 3 : -1;
      if (score < 0) continue;
      out.push({b, p, score, steps: [...R[p.id].steps, {page: p.id, id: b.id, label: b.label}], cost: R[p.id].cost});
    }
  }
  return out.sort((a, b) => a.score - b.score || a.cost - b.cost).slice(0, 40);
}
const pathText = steps => (steps[0] && steps[0].nav ? [] : ['Core']).concat(steps.map(x => x.label)).join('  ›  ');

/* ---------- the search sheet ---------- */
function openFind() {
  const v = $('#findVeil'); v.classList.add('open');
  const q = $('#fQ'); q.value = ''; draw(); setTimeout(() => q.focus(), 60);
}
function draw() {
  const q = $('#fQ').value, list = $('#fList'), hits = find(q);
  if (!q.trim()) { list.innerHTML = '<p class="small">Type a word to see where it is on Kira’s board.</p>'; return; }
  list.innerHTML = hits.map((h, i) => `<button class="fr" data-i="${i}"><span class="key k-${esc(h.b.kind)}">${T.picHTML(h.b)}</span>
      <span class="ft"><b>${esc(h.b.label)}</b><span class="small">${esc(pathText(h.steps))}</span></span><span class="btn">Show me</span></button>`).join('')
    + (hits.some(h => h.b.label.toLowerCase() === q.trim().toLowerCase()) ? '' :
      `<div class="fmiss"><p><b>“${esc(q.trim())}”</b> isn’t on the board${hits.length ? ' as its own button' : ' yet'}.</p><button class="btn" id="fAdd">Add it (grown-ups)</button></div>`);
  list._hits = hits;
}
$('#find').addEventListener('click', openFind);
$('#fQ').addEventListener('input', draw);
$('#fList').addEventListener('click', e => {
  if (e.target.closest('#fAdd')) { const w = $('#fQ').value.trim(); $('#findVeil').classList.remove('open'); T.requestAdd(w); return; }
  const r = e.target.closest('.fr'); if (!r) return;
  $('#findVeil').classList.remove('open');
  startGuide($('#fList')._hits[+r.dataset.i].steps);
});

/* ---------- "show me the way" guide ---------- */
let guide = null;
function startGuide(steps) {
  if (T.editing) {                                  // grown-ups editing: just jump there
    const last = steps[steps.length - 1]; T.home(); if (last.page !== T.board.home) T.open(last.page); mark(last.id); return;
  }
  guide = {steps, i: 0};
  T.home(); show();
}
function clearMarks() { document.querySelectorAll('.guide').forEach(x => x.classList.remove('guide')); }
function mark(id) { const k = document.querySelector(`.key[data-id="${CSS.escape(id)}"]`); if (k) { k.classList.add('guide'); k.scrollIntoView({block: 'nearest'}); } }
function show() {
  clearMarks(); if (!guide) return;
  const s = guide.steps[guide.i];
  if (s.nav) document.querySelector(`.nk[data-nav="${s.nav}"]`).classList.add('guide');
  else if (T.current === s.page) mark(s.id);
}
function advance(matches) {
  if (!guide) return;
  if (!matches) { guide = null; clearMarks(); return; }        // tapped something else: stop guiding
  guide.i++;
  if (guide.i >= guide.steps.length) { guide = null; clearMarks(); return; }
}
document.addEventListener('talker:choose', e => { if (guide) { const s = guide.steps[guide.i]; advance(!s.nav && s.id === e.detail); } });
document.addEventListener('talker:nav', e => { if (guide) { const s = guide.steps[guide.i]; advance(!!s.nav && s.nav === e.detail); } });
document.addEventListener('talker:render', show);
}
