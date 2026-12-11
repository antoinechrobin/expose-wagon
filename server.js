// L'exposé qui vous veut du bien : serveur de votes en direct, sans dépendance (Node 18+).
import {createServer} from 'node:http';
import {randomBytes, timingSafeEqual} from 'node:crypto';
import {readFileSync, existsSync} from 'node:fs';
import {join, extname, normalize} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const OPTIONS = ['simple', 'court', 'visuel', 'fun', 'fond'];
const PUBLIC = fileURLToPath(new URL('.', import.meta.url));
const BLOCK = new Set(['server.js', 'package.json']);
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml'};
const ROUTES = {'/':'index.html', '/projection':'projection.html'};
const zero = () => Object.fromEntries(OPTIONS.map(k => [k, 0]));

export function makeServer(key) {
  const secret = Buffer.from(key);
  const authorized = h => { const s = Buffer.from(h || ''); return s.length === secret.length && timingSafeEqual(s, secret); };
  let st;
  const reset = () => { st = {open:false, win:1, ballots:new Map(), interval:15, start:Date.now(), totals:zero(), history:[], wins:new Map()}; };
  reset();

  const counts = () => { const c = zero(); for (const v of st.ballots.values()) c[v]++; return c; };
  const snapshot = voter => ({
    open: st.open, win: st.win, interval: st.interval,
    remaining: st.open ? Math.max(0, Math.ceil(st.interval - (Date.now() - st.start) / 1000)) : null,
    counts: counts(), voters: st.ballots.size, totals: st.totals,
    last: st.history.at(-1) || null, rounds: st.history.length,
    ...(voter ? {mine: st.ballots.get(voter) || null, myWins: st.wins.get(voter) || 0} : {})
  });
  const json = (res, code, v) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'}); res.end(JSON.stringify(v)); };

  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const path = decodeURIComponent(req.url.split('?')[0]);
    if (req.method === 'GET' && !path.startsWith('/api/')) {
      const rel = ROUTES[path] || normalize(path).replace(/^([/\\])+/, '');
      const file = join(PUBLIC, rel);
      if (file.startsWith(PUBLIC) && !BLOCK.has(rel) && TYPES[extname(file)] && existsSync(file)) {
        res.writeHead(200, {'Content-Type': TYPES[extname(file)] + (extname(file).match(/html|js|css/) ? '; charset=utf-8' : ''), 'Cache-Control': extname(file) === '.jpg' ? 'public, max-age=3600' : 'no-cache'});
        return res.end(readFileSync(file));
      }
      return json(res, 404, {error:'Page introuvable.'});
    }
    const voter = /^[a-f0-9]{32}$/.test(req.headers['x-voter'] || '') ? req.headers['x-voter'] : null;
    if (req.method === 'GET' && path === '/api/state') return json(res, 200, snapshot(voter));
    if (req.method !== 'POST' || !['/api/vote', '/api/control'].includes(path)) return json(res, 404, {error:'Introuvable.'});
    let body = '';
    try {
      for await (const chunk of req.setEncoding('utf8')) { body += chunk; if (body.length > 2000) return json(res, 413, {error:'Trop long.'}); }
      const input = JSON.parse(body || '{}');
      if (path === '/api/vote') {
        if (!voter || !OPTIONS.includes(input.choice)) return json(res, 400, {error:'Vote invalide.'});
        if (!st.open) return json(res, 409, {error:'Le vote n\'est pas ouvert pour le moment.'});
        st.ballots.set(voter, input.choice); // on peut changer d'avis pendant la fenêtre : le dernier choix compte
        return json(res, 200, snapshot(voter));
      }
      if (!authorized(req.headers['x-regie'])) return json(res, 403, {error:'Clé de régie refusée.'});
      if (input.action === 'reset') { reset(); return json(res, 200, snapshot()); }
      if (input.action === 'open') {
        if (Number.isFinite(input.interval)) st.interval = Math.min(120, Math.max(5, Math.round(input.interval)));
        st.open = true; st.start = Date.now(); return json(res, 200, snapshot());
      }
      if (input.action === 'close') { st.open = false; return json(res, 200, snapshot()); }
      if (input.action === 'interval') { if (Number.isFinite(input.interval)) st.interval = Math.min(120, Math.max(5, Math.round(input.interval))); return json(res, 200, snapshot()); }
      if (input.action === 'tick') {
        // clôt la fenêtre en cours : l'option majoritaire (au moins 1 vote, sans égalité) l'emporte
        const c = counts();
        const max = Math.max(...Object.values(c));
        const leaders = OPTIONS.filter(k => c[k] === max);
        const winner = max > 0 && leaders.length === 1 ? leaders[0] : null;
        for (const k of OPTIONS) st.totals[k] += c[k];
        if (winner) for (const [v, ch] of st.ballots) if (ch === winner) st.wins.set(v, (st.wins.get(v) || 0) + 1);
        const round = {win: st.win, counts: c, winner, tie: max > 0 && leaders.length > 1};
        st.history.push(round);
        st.win++; st.ballots = new Map(); st.start = Date.now();
        return json(res, 200, {...snapshot(), round});
      }
      return json(res, 400, {error:'Action inconnue.'});
    } catch { if (!res.headersSent) json(res, 400, {error:'Requête illisible.'}); }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const key = process.env.REGIE_KEY || randomBytes(9).toString('hex');
  const port = Number(process.env.PORT || 3000);
  makeServer(key).listen(port, '0.0.0.0', () => {
    console.log('Page de vote : http://localhost:' + port + '/');
    console.log('Projection   : http://localhost:' + port + '/projection?key=' + key);
  });
}
