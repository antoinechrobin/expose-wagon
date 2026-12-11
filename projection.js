import {SLIDES, LABELS, MAX} from '/slides.js';

const $ = id => document.getElementById(id);
const OPTS = ['simple', 'court', 'visuel', 'fun', 'fond'];
const KEEP = [99, 2, 1, 0];                    // « Raccourcir » : rangs conservés selon le niveau (0 = une seule phrase)
const zero = () => ({simple:0, court:0, visuel:0, fun:0});
const sum = d => d.simple + d.court + d.visuel + d.fun;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const live = s => s.live !== false;

let idx = 0, memory = false, interval = 20, nextTick = 0, open = false, online = true, ticking = false;
let dims = SLIDES.map(zero);                  // état de chaque slide (identique au diapo au départ)
let steps = SLIDES.map(() => []);             // historique par slide, pour annuler
let log = [];                                 // toutes les optimisations gagnées pendant la séance
let server = null;

// ---------- clé de régie ----------
const params = new URLSearchParams(location.search);
let key = params.get('key') || (() => { try { return localStorage.getItem('regie-key'); } catch { return null; } })();
if (params.get('key')) { try { localStorage.setItem('regie-key', key); } catch {} history.replaceState(null, '', '/projection'); }
if (!key) $('keybox').classList.remove('hidden');
$('keyok').onclick = () => { key = $('keyin').value.trim(); try { localStorage.setItem('regie-key', key); } catch {} $('keybox').classList.add('hidden'); };
$('url').textContent = location.host;
$('ivl').textContent = interval;

async function control(action, extra = {}) {
  try {
    const r = await fetch('/api/control', {method:'POST', headers:{'Content-Type':'application/json', 'X-Regie':key || ''}, body:JSON.stringify({action, ...extra})});
    const j = await r.json();
    if (!r.ok) { $('netstatus').textContent = j.error || 'Erreur serveur'; return null; }
    online = true; $('netstatus').textContent = ''; return j;
  } catch { online = false; $('netstatus').textContent = 'Serveur injoignable : mode manuel (votes du chat, touches 1 à 5)'; return null; }
}

// ---------- texte d'une slide selon son état ----------
const hashtags = t => '#' + (t.normalize('NFC').match(/[A-Za-zÀ-ÿœŒ]{4,}/g) || ['tech']).slice(0, 3).map(w => w.toLowerCase()).join(' #');
function textOf(s, d) {
  let blocks = s.blocks.filter(b => b.r <= KEEP[d.court]);
  if (!blocks.length) blocks = s.blocks.filter(b => b.r === 1).slice(0, 1);
  const lines = blocks.map(b => {
    let t = d.simple >= 3 ? hashtags(b.s[2]) : b.s[d.simple];
    if (d.fun === 1) t += ' ' + b.e;
    if (d.fun >= 2) t = t.replace(/[.]$/, '') + (d.simple >= 3 ? ' ' : ' ! ') + b.e + '✨';
    if (d.fun >= 4) t += ' 😂😂';
    return t;
  });
  if (d.fun >= 2) lines.push(s.fun || "Franchement c'est stylé 😍");
  if (d.fun >= 4) lines.push('(c\'est trop vrai) 💯');
  let title = s.title[Math.min(d.simple, 2)];
  if (d.simple >= 3) title = hashtags(s.title[2]);
  if (d.fun === 1) title += ' 🤖';
  if (d.fun === 2) title += ' ✨';
  if (d.fun === 3) title = title.toUpperCase() + ' 🤩✨';
  if (d.fun >= 4) title = 'POV : ' + title.toLowerCase() + ' 💀';
  return {title, lines};
}

// ---------- rendu d'une slide ----------
function slideHTML(s, d) {
  if (!live(s) || sum(d) === 0) return `<img src="/s${s.n}.jpg" alt="">`;
  const {title, lines} = textOf(s, d);
  const imgs = d.court >= 3 ? [] : (d.court >= 2 ? (s.imgs || []).slice(0, 1) : (s.imgs || []));
  const tile = `<div class="tile">${s.stock || '✨'}</div>`;
  let pics = '';
  if (d.visuel >= 3) pics = `<div class="pics">${tile}</div>`;
  else if (imgs.length) pics = `<div class="pics n${imgs.length}" style="--c:${d.visuel >= 2 ? imgs.length : 1}">${imgs.map(i => `<img src="/${i}.jpg" alt="">`).join('')}</div>`;
  const stickers = d.fun >= 3 ? ['💖', '🔥', '😍', '✨', '🎉', '👀', '💯', '😂'].slice(0, d.fun >= 4 ? 8 : 6).map((e, i) =>
    `<div class="stick" style="left:${[70, 1750, 160, 1680, 900, 1200, 520, 1450][i]}px;top:${[150, 140, 900, 880, 40, 960, 980, 40][i]}px;animation-delay:${i * .3}s">${e}</div>`).join('') : '';
  const thanks = d.fun >= 3 ? `<div class="thanks">Merci pour votre engagement 💖</div>` : '';
  const body = `<h1>${esc(title)}</h1><div class="body"><div class="txt">${lines.map(l => `<p class="b">${esc(l)}</p>`).join('')}</div>${pics}</div>${thanks}`;
  const cls = `f v${d.visuel} u${d.fun} ${pics ? '' : 'nopic'}`;
  if (d.visuel >= 4) {
    // format « post de réseau social »
    const likes = (8 + sum(d) * 3.7).toFixed(1).replace('.', ',');
    return `<div class="${cls}">${stickers}<div class="post">
      <div class="ph"><span class="av">EW</span><div><b>expose_wagon</b><small>Sponsorisé · Pour vous</small></div><span class="dots">•••</span></div>
      <div class="pb">${body}</div>
      <div class="pf"><span>❤️ ${likes} k</span><span>💬 ${Math.round(sum(d) * 61)}</span><span>↗️ Partager</span><span class="sv">🔖</span></div></div>
      <div class="swipe">Swipe pour la suite 👉</div></div>`;
  }
  return `<div class="${cls}">${s.kick ? `<div class="kick">${esc(s.kick)}</div>` : ''}
    <div class="main">${body}</div>${stickers}${d.visuel >= 3 ? '<div class="swipe">Swipe pour la suite 👉</div>' : ''}</div>`;
}
const words = (s, d) => {
  if (!live(s)) return 0;
  const {title, lines} = textOf(s, sum(d) === 0 ? zero() : d);
  return ([title, ...lines].join(' ').match(/[A-Za-zÀ-ÿœŒ0-9']+/g) || []).length;
};

function fit() {
  const box = $('stagebox').getBoundingClientRect();
  const k = Math.min(box.width / 1920, box.height / 1080);
  $('stage').style.transform = `translate(-50%,-50%) scale(${k})`;
}
function render() { $('stage').innerHTML = slideHTML(SLIDES[idx], dims[idx]); fit(); }
addEventListener('resize', fit);

// ---------- optimisations ----------
const MSG = {simple:'phrases simplifiées', court:'passages retirés', visuel:'mise en page plus visuelle', fun:'ton plus léger'};
function applyStep(choice, origin) {
  const d = dims[idx];
  let msg, changed = false;
  if (choice === 'fond') {
    const order = ['fun', 'visuel', 'court', 'simple'];
    let best = null; for (const k of order) if (d[k] > 0 && (best === null || d[k] > d[best])) best = k;
    if (best) { steps[idx].push({...d}); d[best]--; changed = true; msg = 'contenu plus complet'; }
    else msg = 'le contenu est déjà complet';
  } else if (d[choice] < MAX[choice]) { steps[idx].push({...d}); d[choice]++; changed = true; msg = MSG[choice]; }
  else msg = 'déjà au maximum';
  log.push({slide:SLIDES[idx].n, choice, changed, origin});
  toast(`${LABELS[choice].i} La salle a choisi « ${LABELS[choice].l} » : ${msg}`);
  if (changed) { burst(LABELS[choice].i); render(); }
  $('optim').textContent = log.filter(l => l.changed).length;
}
function undo() { const p = steps[idx].pop(); if (p) { dims[idx] = p; render(); toast('Dernière optimisation annulée'); } }
function resetSlide() { if (sum(dims[idx])) { steps[idx].push({...dims[idx]}); dims[idx] = zero(); render(); toast('Slide remise à l\'original'); } }
function toast(t) { const all = $('toasts').children; while (all.length >= 2) all[0].remove(); const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; $('toasts').appendChild(el); setTimeout(() => el.remove(), 4100); }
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
  if (memory && to > idx && live(SLIDES[to]) && sum(dims[to]) === 0) {
    for (let j = to - 1; j >= 0; j--) if (live(SLIDES[j])) { dims[to] = {...dims[j]}; break; }
  }
  idx = to; render();
  if (open) nextTick = Math.max(nextTick, Date.now() + 5000); // laisse au moins 5 s sur une nouvelle slide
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
  const top = Math.max(...Object.values(c));
  const lead = top > 0 ? OPTS.filter(k => c[k] === top) : [];
  $('bars').innerHTML = OPTS.map(k => `<div class="opt ${k} ${lead.length === 1 && lead[0] === k ? 'lead' : ''}"><span class="em">${LABELS[k].i}</span><span>${LABELS[k].l}</span><span class="n">${c[k]}</span><div class="track"><i style="width:${c[k] / Math.max(1, top) * 100}%"></i></div></div>`).join('');
  $('voters').textContent = server?.voters || 0;
  if (!open) { $('remain').textContent = 'en pause'; $('nextlbl').textContent = 'Votes'; $('ring').parentElement.style.setProperty('--p', '0%'); }
  else if (!live(SLIDES[idx])) { $('remain').textContent = 'slide suivante'; $('nextlbl').textContent = 'Prochaine optimisation à la'; $('ring').parentElement.style.setProperty('--p', '0%'); }
  else {
    const rem = Math.max(0, Math.ceil((nextTick - Date.now()) / 1000));
    $('remain').textContent = rem + ' s'; $('nextlbl').textContent = 'Prochaine optimisation dans';
    $('ring').parentElement.style.setProperty('--p', Math.min(100, 100 - rem / interval * 100) + '%');
  }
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
// les votes continuent pendant l'intro et la conclusion, mais ne s'appliquent qu'aux slides modifiables
setInterval(() => {
  if (open && Date.now() >= nextTick) { if (live(SLIDES[idx])) tick(); else nextTick = Date.now() + 1000; }
  drawBars();
}, 250);
setInterval(poll, 1000);

async function toggleVotes() {
  if (!open) {
    const r = await control('open', {interval});
    if (r) { open = true; nextTick = Date.now() + interval * 1000; $('bar').classList.remove('hidden'); fit(); toast('✨ Votes ouverts : améliorez l\'exposé !'); }
  } else { await control('close'); open = false; toast('Votes en pause'); }
  drawBars();
}

// ---------- révélation (calculée à partir des vrais votes) ----------
function openReveal() {
  const changed = SLIDES.map((s, i) => ({s, d:dims[i]})).filter(x => live(x.s) && sum(x.d) > 0);
  const totals = server?.totals || {};
  const won = {}; OPTS.forEach(k => won[k] = log.filter(l => l.choice === k && l.origin === 'vote').length);
  const rounds = OPTS.reduce((a, k) => a + won[k], 0);
  const w0 = SLIDES.reduce((a, s) => a + words(s, zero()), 0);
  const w1 = SLIDES.reduce((a, s, i) => a + words(s, dims[i]), 0);
  const nVotes = OPTS.reduce((a, k) => a + (totals[k] || 0), 0);
  const fond = won.fond, fondVotes = totals.fond || 0;
  const verdict = rounds === 0 ? 'Aucune optimisation n\'a été appliquée par vote.'
    : fond === 0 ? `Le bouton « Plus de fond » était là depuis le début. Il a reçu ${fondVotes} vote${fondVotes > 1 ? 's' : ''}, mais il n'a jamais gagné.`
    : `Le bouton « Plus de fond » était là depuis le début. Il a gagné ${fond} fois sur ${rounds}.`;
  $('reveal').innerHTML = `<p class="t">Révélation</p><h2>L'exposé qui vous veut du bien</h2>
    <p class="sub2">Performance technocritique participative, inspirée du travail de Gwenola Wagon.</p>
    <div class="pairs">${changed.map(x => `<div class="pair"><span>Slide ${x.s.n} · avant / après</span><img src="/t${x.s.n}.jpg" alt=""><div class="mini"><div>${slideHTML(x.s, x.d)}</div></div></div>`).join('') || '<p class="stats">Aucune slide n\'a été transformée.</p>'}</div>
    <p class="stats"><b>${nVotes} votes</b> au total · <b>${rounds}</b> optimisations décidées par la salle<br>
    ${OPTS.map(k => `${LABELS[k].i} ${LABELS[k].l} : <b>${totals[k] || 0} votes</b>, gagnant <b>${won[k]} fois</b>`).join('<br>')}<br>
    Mots à l'écran sur l'ensemble de l'exposé : <b>${w0} → ${w1}</b></p>
    <p class="honest">Chaque bouton a fait exactement ce qu'il promettait. Personne n'a triché. ${verdict}</p>
    <p class="final" id="final">On croit piloter la machine, mais c'est elle qui nous dessine.</p>`;
  $('reveal').classList.remove('hidden');
  requestAnimationFrame(() => document.querySelectorAll('.mini').forEach(m => { m.firstElementChild.style.transform = `scale(${m.clientWidth / 1920})`; }));
}

// ---------- clavier ----------
let rArmed = 0;
addEventListener('keydown', async e => {
  if (!$('keybox').classList.contains('hidden')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;   // laisse Cmd+… au navigateur
  const k = e.key;
  // chiffres lus par la touche physique : marche en AZERTY sans Maj (1 = « & », 0 = « à »)
  const digit = /^(Digit|Numpad)[0-9]$/.test(e.code) ? e.code.slice(-1) : (/^[0-9]$/.test(k) ? k : null);
  const revealOpen = !$('reveal').classList.contains('hidden');
  if (k === 'ArrowRight' || k === 'PageDown') go(idx + 1);
  else if (k === 'ArrowLeft' || k === 'PageUp') go(idx - 1);
  else if (digit && /[1-5]/.test(digit) && !revealOpen) { if (live(SLIDES[idx])) applyStep(OPTS[+digit - 1], 'manuel'); else toast('L\'intro et la conclusion ne se modifient pas'); }
  else if (k === 'v' || k === 'V') toggleVotes();
  else if (k === 'b' || k === 'B') { $('bar').classList.toggle('hidden'); fit(); }
  else if (k === '+' || k === '=') { interval = Math.min(120, interval + 5); $('ivl').textContent = interval; control('interval', {interval}); toast(`Fenêtre de vote : ${interval} s`); }
  else if (k === '-' || k === '_') { interval = Math.max(5, interval - 5); $('ivl').textContent = interval; control('interval', {interval}); toast(`Fenêtre de vote : ${interval} s`); }
  else if (k === 'Backspace') { e.preventDefault(); undo(); }
  else if (digit === '0') resetSlide();
  else if (k === 'm' || k === 'M') { memory = !memory; $('memst').textContent = memory ? 'oui' : 'non'; toast(memory ? 'Mémoire des préférences activée' : 'Mémoire des préférences désactivée'); }
  else if (k === 'c' || k === 'C') { if (!revealOpen) { if (open) await toggleVotes(); openReveal(); } else $('reveal').classList.add('hidden'); }
  else if (k === 'f' || k === 'F') $('final')?.classList.add('on');
  else if (k === 'Escape') { $('reveal').classList.add('hidden'); $('help').classList.add('hidden'); }
  else if (k === 'h' || k === 'H') $('help').classList.toggle('hidden');
  else if (k === 'r' || k === 'R') {
    if (Date.now() - rArmed < 2000) {
      rArmed = 0;
      await control('reset'); open = false; dims = SLIDES.map(zero); steps = SLIDES.map(() => []); log = [];
      $('optim').textContent = 0; $('reveal').classList.add('hidden'); $('bar').classList.add('hidden'); render(); toast('Tout est remis à zéro (votes compris)');
    } else { rArmed = Date.now(); toast('Appuie encore sur R pour tout remettre à zéro'); }
  }
});

render(); poll();
