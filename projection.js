import {SLIDES, LABELS, MAX} from '/slides.js';

const $ = id => document.getElementById(id);
const OPTS = ['simple', 'court', 'visuel', 'fun', 'fond'];
const KEEP = [99, 2, 1];                      // « Raccourcir » : rangs conservés selon le niveau
const zero = () => ({simple:0, court:0, visuel:0, fun:0});
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));

let idx = 0, memory = false, interval = 15, nextTick = 0, open = false, online = true, ticking = false;
let dims = SLIDES.map(zero);                  // état de chaque slide (normale au départ)
let steps = SLIDES.map(() => []);             // historique par slide, pour annuler
let log = [];                                 // toutes les optimisations appliquées
let server = null, video = false;

// ---------- clé de régie ----------
const params = new URLSearchParams(location.search);
let key = params.get('key') || (() => { try { return localStorage.getItem('regie-key'); } catch { return null; } })();
if (params.get('key')) { try { localStorage.setItem('regie-key', key); } catch {} history.replaceState(null, '', '/projection'); }
if (!key) $('keybox').classList.remove('hidden');
$('keyok').onclick = () => { key = $('keyin').value.trim(); try { localStorage.setItem('regie-key', key); } catch {} $('keybox').classList.add('hidden'); };
$('url').textContent = location.host;

async function control(action, extra = {}) {
  try {
    const r = await fetch('/api/control', {method:'POST', headers:{'Content-Type':'application/json', 'X-Regie':key || ''}, body:JSON.stringify({action, ...extra})});
    const j = await r.json();
    if (!r.ok) { $('netstatus').textContent = j.error || 'Erreur serveur'; return null; }
    online = true; $('netstatus').textContent = ''; return j;
  } catch { online = false; $('netstatus').textContent = 'Serveur injoignable : mode manuel (votes du chat, touches 1 à 5)'; return null; }
}

// ---------- rendu d'une slide ----------
function textOf(s, d) {
  const keep = KEEP[d.court];
  let blocks = s.blocks.filter(b => b.r <= keep);
  if (!blocks.length) blocks = s.blocks.filter(b => b.r === 1).slice(0, 1);
  const lines = blocks.map(b => {
    let t = b.s[d.simple];
    if (d.fun === 1) t += ' ' + b.e;
    if (d.fun >= 2) t = t.replace(/[.]$/, '') + ' ! ' + b.e + '✨';
    return t;
  });
  if (d.fun >= 2) lines.push(s.fun || "Franchement c'est stylé 😍");
  let title = s.title[d.simple];
  if (d.fun === 1) title += ' 🤖';
  if (d.fun === 2) title += ' ✨';
  if (d.fun >= 3) title = title.toUpperCase() + ' 🤩✨';
  return {title, lines};
}
function slideHTML(s, d) {
  if (s.live === false || (d.simple + d.court + d.visuel + d.fun) === 0) return `<img src="/s${s.n}.jpg" alt="">`;
  const {title, lines} = textOf(s, d);
  const imgs = s.imgs || [];
  let pics = '';
  if (d.visuel >= 3) pics = `<div class="pics"><div class="tile">${s.stock || '✨'}</div></div>`;
  else if (imgs.length) {
    const shown = d.court >= 2 ? imgs.slice(0, 1) : imgs;
    pics = `<div class="pics n${shown.length}" style="--c:${d.visuel >= 2 ? shown.length : (shown.length === 3 ? 1 : 1)}">${shown.map(i => `<img src="/${i}.jpg" alt="">`).join('')}</div>`;
  }
  const extra = [];
  if (d.fun >= 3) {
    extra.push(`<div class="thanks">Merci pour votre engagement 💖</div>`);
    ['💖', '🔥', '😍', '✨', '🎉', '👀'].forEach((e, i) => extra.push(`<div class="stick" style="left:${[70, 1750, 160, 1680, 900, 1200][i]}px;top:${[150, 140, 900, 880, 40, 960][i]}px;animation-delay:${i * .3}s">${e}</div>`));
  }
  if (d.visuel >= 3) extra.push(`<div class="swipe">Swipe pour la suite 👉</div>`);
  return `<div class="f v${d.visuel} ${pics ? '' : 'nopic'}">
    ${s.kick ? `<div class="kick">${esc(s.kick)}</div>` : ''}
    <div class="main"><h1>${esc(title)}</h1>
    <div class="body"><div class="txt">${lines.map(l => `<p class="b">${esc(l)}</p>`).join('')}</div>${pics}</div>
    ${extra.filter(x => x.includes('thanks')).join('')}</div>
    ${extra.filter(x => !x.includes('thanks')).join('')}</div>`;
}
const words = (s, d) => {
  if (s.live === false) return 0;
  const {title, lines} = (d.simple + d.court + d.visuel + d.fun) === 0 ? textOf(s, zero()) : textOf(s, d);
  return ([title, ...lines].join(' ').match(/[A-Za-zÀ-ÿœŒ0-9']+/g) || []).length;
};

function fit() {
  const box = $('stagebox').getBoundingClientRect();
  const k = Math.min(box.width / 1920, box.height / 1080);
  $('stage').style.transform = `translate(-50%,-50%) scale(${k})`;
}
function render() {
  const s = SLIDES[idx];
  $('stage').innerHTML = (video && s.video)
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${s.video}?autoplay=1&rel=0" width="1920" height="1080" style="border:0;display:block" allow="autoplay; encrypted-media; fullscreen"></iframe>`
    : slideHTML(s, dims[idx]);
  fit();
}
addEventListener('resize', fit);

// ---------- optimisations ----------
const MSG = {
  simple: 'phrases simplifiées', court: 'passages secondaires retirés', visuel: 'mise en page plus visuelle', fun: 'ton plus léger et émojis',
};
function applyStep(choice, origin) {
  const s = SLIDES[idx];
  const d = dims[idx];
  let msg, changed = false;
  if (s.live === false) msg = 'cette slide ne peut pas être modifiée';
  else if (choice === 'fond') {
    const order = ['fun', 'visuel', 'court', 'simple'];
    let best = null; for (const k of order) if (d[k] > 0 && (best === null || d[k] > d[best])) best = k;
    if (best) { steps[idx].push({...d}); d[best]--; changed = true; msg = 'contenu plus complet'; }
    else msg = 'le contenu est déjà complet';
  } else if (d[choice] < MAX[choice]) { steps[idx].push({...d}); d[choice]++; changed = true; msg = MSG[choice]; }
  else msg = 'déjà au maximum';
  log.push({slide:s.n, choice, changed, origin});
  toast(`${LABELS[choice].i} La salle a choisi « ${LABELS[choice].l} » : ${msg}`);
  if (changed) { burst(LABELS[choice].i); if (!video) render(); }
  $('optim').textContent = log.filter(l => l.changed).length;
}
function undo() { const p = steps[idx].pop(); if (p) { dims[idx] = p; render(); } }
function toast(t) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; $('toasts').appendChild(el); setTimeout(() => el.remove(), 4100); }
function burst(e) {
  const r = $('stagebox').getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('div'); el.className = 'burst'; el.textContent = e;
    el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + r.height / 2) + 'px';
    el.style.setProperty('--x', (Math.random() * 900 - 450) + 'px'); el.style.setProperty('--y', (Math.random() * 600 - 300) + 'px'); el.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    document.body.appendChild(el); setTimeout(() => el.remove(), 1700);
  }
}

// ---------- navigation ----------
function go(n) {
  const to = Math.max(0, Math.min(SLIDES.length - 1, n));
  if (to === idx) return;
  if (memory && to > idx && SLIDES[to].live !== false && (dims[to].simple + dims[to].court + dims[to].visuel + dims[to].fun) === 0) {
    const prev = [...dims.slice(0, to)].reverse().find((d, i) => SLIDES[to - 1 - i].live !== false) || zero();
    dims[to] = {...prev};
  }
  idx = to; video = false; render();
}

// ---------- votes en direct ----------
async function poll() {
  try {
    const r = await fetch('/api/state', {cache:'no-store'});
    server = await r.json(); online = true;
    if ($('netstatus').textContent.startsWith('Serveur injoignable')) $('netstatus').textContent = '';
  } catch { online = false; $('netstatus').textContent = 'Serveur injoignable : mode manuel (votes du chat, touches 1 à 5)'; }
  drawBars();
}
function drawBars() {
  const c = server?.counts || {simple:0, court:0, visuel:0, fun:0, fond:0};
  const max = Math.max(1, ...Object.values(c));
  const lead = Math.max(...Object.values(c)) > 0 ? OPTS.filter(k => c[k] === Math.max(...Object.values(c))) : [];
  $('bars').innerHTML = OPTS.map(k => `<div class="opt ${k} ${lead.length === 1 && lead[0] === k ? 'lead' : ''}"><span class="em">${LABELS[k].i}</span><span>${LABELS[k].l}</span><span class="n">${c[k]}</span><div class="track"><i style="width:${c[k] / max * 100}%"></i></div></div>`).join('');
  $('voters').textContent = server?.voters || 0;
  if (open) {
    const rem = Math.max(0, Math.ceil((nextTick - Date.now()) / 1000));
    $('remain').textContent = rem + ' s'; $('nextlbl').textContent = 'Prochaine optimisation dans';
    $('ring').parentElement.style.setProperty('--p', (100 - rem / interval * 100) + '%');
  } else { $('remain').textContent = 'en pause'; $('nextlbl').textContent = 'Votes'; $('ring').parentElement.style.setProperty('--p', '0%'); }
}
async function tick() {
  if (ticking) return; ticking = true;
  const r = await control('tick');
  nextTick = Date.now() + interval * 1000;
  if (r && r.round) {
    if (r.round.winner) applyStep(r.round.winner, 'vote');
    else if (r.round.tie) toast('⚖️ Égalité : rien ne change cette fois');
    server = r; drawBars();
  }
  ticking = false;
}
setInterval(() => { if (open && Date.now() >= nextTick) tick(); drawBars(); }, 250);
setInterval(poll, 1000);

async function toggleVotes() {
  if (!open) {
    const r = await control('open', {interval});
    if (r || !online) { open = !!r; nextTick = Date.now() + interval * 1000; if (r) { $('bar').classList.remove('hidden'); fit(); toast('✨ Votes ouverts : améliorez l\'exposé !'); } }
  } else { await control('close'); open = false; toast('Votes en pause'); }
  drawBars();
}

// ---------- révélation ----------
function openReveal() {
  const changed = SLIDES.map((s, i) => ({s, d:dims[i]})).filter(x => x.s.live !== false && (x.d.simple + x.d.court + x.d.visuel + x.d.fun) > 0);
  const totals = server?.totals || {};
  const applied = {}; OPTS.forEach(k => applied[k] = log.filter(l => l.choice === k).length);
  const w0 = SLIDES.reduce((a, s) => a + words(s, zero()), 0);
  const w1 = SLIDES.reduce((a, s, i) => a + words(s, dims[i]), 0);
  const nVotes = OPTS.reduce((a, k) => a + (totals[k] || 0), 0);
  const fondWins = applied.fond;
  $('reveal').innerHTML = `<p class="t">Révélation</p><h2>L'exposé qui vous veut du bien</h2>
    <p class="sub2">Performance technocritique participative, inspirée du travail de Gwenola Wagon.</p>
    <div class="pairs">${changed.map(x => `<div class="pair"><span>Slide ${x.s.n} · avant / après</span><img src="/t${x.s.n}.jpg" alt=""><div class="mini" data-n="${x.s.n}"><div>${slideHTML(x.s, x.d)}</div></div></div>`).join('') || '<p class="stats">Aucune slide n\'a été transformée.</p>'}</div>
    <p class="stats"><b>${nVotes} votes</b> · ${log.length} optimisations demandées par la salle<br>
    ${OPTS.map(k => `${LABELS[k].i} ${LABELS[k].l} : <b>${totals[k] || 0} votes</b>, gagnant <b>${applied[k]} fois</b>`).join('<br>')}<br>
    Mots à l'écran sur l'ensemble des slides : <b>${w0} → ${w1}</b></p>
    <p class="honest">Chaque bouton a fait exactement ce qu'il promettait. Personne n'a triché. Le bouton « Plus de fond » était là depuis le début. ${fondWins === 0 ? 'Il n\'a jamais gagné.' : `Il a gagné ${fondWins} fois sur ${log.length}.`}</p>
    <p class="final" id="final">On croit piloter la machine, mais c'est elle qui nous dessine.</p>`;
  $('reveal').classList.remove('hidden');
  requestAnimationFrame(() => document.querySelectorAll('.mini').forEach(m => { m.firstElementChild.style.transform = `scale(${m.clientWidth / 1920})`; }));
}

// ---------- clavier ----------
let rArmed = 0;
addEventListener('keydown', async e => {
  if (!$('keybox').classList.contains('hidden')) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'PageDown') go(idx + 1);
  else if (k === 'ArrowLeft' || k === 'PageUp') go(idx - 1);
  else if (/^[1-5]$/.test(k) && $('reveal').classList.contains('hidden')) applyStep(OPTS[+k - 1], 'manuel');
  else if (k === 'v' || k === 'V') toggleVotes();
  else if (k === 'b' || k === 'B') { $('bar').classList.toggle('hidden'); fit(); }
  else if (k === '+' || k === '=') { interval = Math.min(120, interval + 5); $('ivl').textContent = interval; control('interval', {interval}); toast(`Fenêtre de vote : ${interval} s`); }
  else if (k === '-') { interval = Math.max(5, interval - 5); $('ivl').textContent = interval; control('interval', {interval}); toast(`Fenêtre de vote : ${interval} s`); }
  else if (k === 'Backspace') { e.preventDefault(); undo(); }
  else if ((k === 'p' || k === 'P') && SLIDES[idx].video) { video = !video; render(); }
  else if (k === 'm' || k === 'M') { memory = !memory; $('memst').textContent = memory ? 'oui' : 'non'; toast(memory ? 'Mémoire des préférences activée' : 'Mémoire des préférences désactivée'); }
  else if (k === 'c' || k === 'C') { if ($('reveal').classList.contains('hidden')) { if (open) await toggleVotes(); openReveal(); } else $('reveal').classList.add('hidden'); }
  else if (k === 'f' || k === 'F') $('final')?.classList.add('on');
  else if (k === 'Escape') { $('reveal').classList.add('hidden'); $('help').classList.add('hidden'); }
  else if (k === 'h' || k === 'H') $('help').classList.toggle('hidden');
  else if (k === 'r' || k === 'R') {
    if (Date.now() - rArmed < 2000) {
      await control('reset'); open = false; dims = SLIDES.map(zero); steps = SLIDES.map(() => []); log = []; idx = 0;
      $('optim').textContent = 0; $('reveal').classList.add('hidden'); $('bar').classList.add('hidden'); render(); toast('Tout est remis à zéro');
    } else { rArmed = Date.now(); toast('Appuie encore sur R pour tout remettre à zéro'); }
  }
});

render(); poll();
