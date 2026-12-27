// Données de démonstration (entièrement inventées) et règles de calcul du CRM E-BUILD IA.
const DAY = 864e5;
const iso = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((new Date(a + 'T12:00') - new Date(b + 'T12:00')) / DAY); // a - b

const STAGES = ['Nouveau', 'À qualifier', 'Qualifié', 'Devis envoyé', 'Négociation', 'Gagné', 'Perdu / reporté'];
const SERVICES = ['Site web', 'E-commerce', 'Application mobile', 'Identité de marque', 'Photo et vidéo', 'Réseaux sociaux', 'IA et automatisation'];
const SOURCES = ['Site web', 'Ads', 'Prospection', 'Recommandation', 'Réseaux sociaux', 'Import CSV'];
const SEGMENTS = ['TPE / commerçant', 'PME en croissance', 'Marque établie', 'Porteur de projet'];
const TEAM = ['Leïla Mansour', 'Karim Ferjani', 'Nour Haddad', 'Sami Trabelsi'];
const CITIES = ['Tunis', 'Sfax', 'Sousse'];
const REASONS = ['Budget insuffisant', 'Concurrent choisi', 'Projet abandonné', 'Pas de réponse', 'Report du projet', 'À préciser'];
const CRIT = [
  { k: 'besoin', n: "Besoin adapté à l'offre", max: 30, opt: [[30, 'EBUILD fait ce service'], [15, 'En partie'], [0, 'Non']] },
  { k: 'urgence', n: 'Urgence du projet', max: 25, opt: [[25, "Moins d'un mois"], [15, 'Un à trois mois'], [5, 'Plus de trois mois'], [0, 'Pas de date']] },
  { k: 'engagement', n: 'Engagement', max: 25, opt: [[25, 'Répond vite et pose des questions'], [12, 'Répond parfois'], [0, 'Ne répond pas']] },
  { k: 'budget', n: 'Budget ou cahier des charges', max: 20, opt: [[20, 'Budget donné'], [10, 'Fourchette'], [0, 'Rien']] },
];
const DEFAULTS = { w: { besoin: 30, urgence: 25, engagement: 25, budget: 20 }, hi: 70, mid: 40, d0: 24, d: [3, 7, 15], tva: 19 };

function seed() {
  let r = 20261227; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = a => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const T = today();
  const stems = ['Nourzina', 'Balkira', 'Tarouna', 'Selmova', 'Ziryano', 'Medkara', 'Olivanta', 'Karmina', 'Sidora', 'Jasmila', 'Farouna', 'Lunaria', 'Rimello', 'Samtara', 'Dorzina', 'Kalista', 'Mirvana', 'Tamrika', 'Yasora', 'Belzina', 'Carthovia', 'Hanivo', 'Soukara', 'Amilcaro', 'Novatun'];
  const kinds = [['Déco', 'Décoration'], ['Travel', 'Tourisme'], ['Academy', 'Formation'], ['Immo', 'Immobilier'], ['Food', 'Restauration'], ['Beauty', 'Beauté'], ['Clinic', 'Santé'], ['Industrie', 'Industrie'], ['Sport', 'Sport'], ['Mode', 'Prêt-à-porter']];
  const first = ['Amel', 'Bilel', 'Cyrine', 'Dorra', 'Elyes', 'Farah', 'Ghazi', 'Hela', 'Ines', 'Jawher', 'Khalil', 'Lina', 'Mehdi', 'Nadia', 'Omar', 'Rania', 'Skander', 'Tarek', 'Wafa', 'Yosra'];
  const last = ['Belkor', 'Chamsi', 'Dridane', 'Essafi', 'Ferhani', 'Guezmir', 'Hamrouz', 'Jaziri', 'Kelbani', 'Lamouri', 'Mezghal', 'Naceri', 'Ouaredi', 'Rahmouni', 'Sebari', 'Toumzi'];
  const needs = {
    'Site web': ['Refaire le site vitrine et recevoir des demandes en ligne', 'Obtenir plus de contacts'], 'E-commerce': ['Vendre les produits en ligne avec paiement et livraison', 'Développer les ventes en ligne'],
    'Application mobile': ['Créer une application de réservation pour les clients', 'Fidéliser les clients'], 'Identité de marque': ['Nouveau logo et charte graphique', "Moderniser l'image"],
    'Photo et vidéo': ['Produire des vidéos courtes pour présenter les produits', 'Gagner en visibilité'], 'Réseaux sociaux': ['Gérer les pages et publier chaque semaine', 'Animer la communauté'],
    'IA et automatisation': ['Automatiser les réponses aux demandes fréquentes', 'Gagner du temps'] };
  const stageOf = [].concat(...[24, 16, 24, 14, 9, 5, 8].map((n, i) => Array(n).fill(i)));
  const quoteAge = [3, 7, 15, 1, 4, 9, 16, 2, 20, 7, 3, 12, 5, 18];
  const ps = [], quotes = []; let qi = 0, qn = 1;
  const mkQuote = (p, age, status) => {
    const sent = addDays(T, -age), a = p.budget && p.budget.v ? p.budget.v : int(3, 14) * 500;
    const q = { id: 'D-' + String(qn++).padStart(3, '0'), pid: p.id, ht: a, sent, exp: addDays(sent, 30), status, v: 1, decided: null, line: p.service };
    q.rel = [3, 7, 15].map(d => ({ d, due: addDays(sent, d), done: null, off: false }));
    q.rel.forEach((x, i) => { const late = diffDays(T, x.due); if (late > 0) { if (rnd() < .8) x.done = addDays(x.due, rnd() < .85 ? 0 : 1); } });
    if (status !== 'Envoyé') { q.decided = addDays(sent, Math.min(age - 1, int(8, 26))); q.rel.forEach(x => { if (x.due > q.decided) { x.off = true; x.done = null; } }); }
    quotes.push(q); return q;
  };
  stageOf.forEach((st, i) => {
    const stem = stems[i % 25], [kd, sector] = kinds[(i * 3 + Math.floor(i / 25)) % 10], service = SERVICES[(i * 5 + Math.floor(i / 7)) % 7];
    const age = st === 0 ? (i < 6 ? 0 : i < 10 ? 1 : int(3, 45)) : [0, int(8, 110), int(15, 190), int(28, 200), int(45, 230), int(110, 330), int(90, 340)][st];
    const created = addDays(T, -age), strong = st >= 2 && st <= 5;
    const p = { id: 'P' + String(i + 1).padStart(3, '0'), company: stem + ' ' + kd, contact: pick(first) + ' ' + pick(last), job: pick(['Gérant(e)', 'Responsable marketing', 'Directeur(trice)', 'Assistant(e) de direction']), type: 'Entreprise', city: CITIES[i % 5 < 3 ? 0 : i % 5 === 3 ? 1 : 2],
      phone: '+216 00 ' + String(100 + i * 7) + ' ' + String(101 + (i * 37) % 890), email: 'contact@' + stem.toLowerCase() + '-' + kd.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '.example',
      source: SOURCES[[0, 1, 2, 0, 3, 4, 1, 0, 2, 5][(i * 7 + 3) % 10]], sector, segment: SEGMENTS[(i * 3) % 4], service, need: needs[service][0], goal: needs[service][1], decider: '', owner: st === 0 && i % 6 === 0 ? '' : TEAM[(i * 3 + st) % 4],
      stage: st, qual: st >= 2 && st <= 5 || (st === 6 && i % 2 === 0), created, reply: null, dnc: false, besoin: st === 0 ? pick([30, 30, 15, 15, 0]) : strong ? pick([30, 30, 30, 15]) : pick([30, 15, 15]),
      engagement: st === 0 ? pick([12, 12, 25, 0]) : st === 1 ? pick([12, 12, 0, 25]) : strong ? pick([25, 12, 12, 25, 12]) : pick([12, 0]), next: null, log: [], hist: [], ovr: {} };
    p.budget = strong ? pick([{ k: 'd', v: int(4, 24) * 500 }, { k: 'd', v: int(4, 24) * 500 }, { k: 'f', v: int(3, 12) * 500 }]) : pick([null, { k: 'nc' }, { k: 'f', v: int(3, 10) * 500 }, { k: 'd', v: int(3, 14) * 500 }]);
    p.deadline = strong ? addDays(T, pick([14, 24, 45, 70, 85, 110, 130, 160])) : pick([null, 'sans', addDays(T, 60), addDays(T, 120), addDays(T, 22)]);
    if (st >= 5) p.deadline = addDays(created, 60);
    if (st >= 2) p.decider = p.contact;
    if (st === 0 && i % 4 === 1) p.source = ''; if (st <= 1 && i % 5 === 2) p.email = ''; if (st === 1 && i % 4 === 0) p.need = '';
    if (!(st === 0 && i < 10)) { p.reply = Math.round((i % 5 === 0 ? int(26, 60) : int(1, 22))); p.log.push({ d: addDays(created, p.reply > 24 ? 1 : 0), c: pick(['Appel', 'E-mail']), t: 'Premier contact : besoin présenté rapidement', r: 'Intéressé' }); }
    if (st >= 1 && age > 9) p.log.push({ d: addDays(created, int(3, 8)), c: 'Appel', t: 'Questions sur le périmètre, le délai et le budget', r: st >= 2 ? 'Besoin confirmé' : 'À préciser' });
    if (st >= 2 && st < 5) p.log.push({ d: addDays(T, -int(2, 13)), c: 'Rendez-vous', t: 'Point sur les attentes et les livrables', r: 'Prochaine étape fixée' });
    if (st === 3) { const q = mkQuote(p, quoteAge[qi++], 'Envoyé'); p.log = p.log.filter(l => l.d <= q.sent); p.log.push({ d: q.sent, c: 'E-mail', t: 'Devis ' + q.id + ' envoyé', r: 'En attente' }); q.rel.filter(x => x.done).forEach(x => p.log.push({ d: x.done, c: 'Appel', t: 'Relance du devis à ' + x.d + ' jours', r: 'Sans réponse' })); }
    if (st === 4) mkQuote(p, int(18, 28), 'Envoyé').rel.forEach(x => x.off = true);
    if (st === 5) { const q = mkQuote(p, age - 40, 'Accepté'); p.closed = q.decided; }
    if (st === 6) { p.lost = i % 8 < 5 ? 'Perdu' : 'Reporté'; p.reason = p.lost === 'Reporté' ? 'Report du projet' : REASONS[i % 4]; if (p.lost === 'Perdu') p.closed = mkQuote(p, age - 30, 'Refusé').decided; else { p.closed = addDays(created, 40); p.resume = addDays(T, [0, 12, 40][i % 3]); } }
    if (st >= 1 && st < 5 && i % 9 !== 0) p.next = { t: pick(['Appeler', 'Fixer un rendez-vous', 'Envoyer des informations', 'Préparer le devis']), d: addDays(T, int(-2, 9)) };
    if (st === 0 && i % 3 === 0) p.next = { t: 'Répondre à la demande', d: T };
    p.log.sort((a, b) => a.d < b.d ? 1 : -1); ps.push(p);
  });
  // deux doublons volontaires
  ps[31].phone = ps[8].phone.replace(/ /g, '').replace('+216', ''); ps[31].company = ps[8].company + ' SARL';
  ps[36].email = ps[13].email = 'contact@' + stems[13].toLowerCase() + '.example';
  const act = ps.filter(p => p.stage > 0 && p.stage < 5);
  const rdv = [0, 0, 1, 2, 3, 5, 8, -1, -2, -4, -6, -9].map((d, i) => ({ id: 'R' + i, pid: act[i * 4].id, d: addDays(T, d), h: ['09:30', '11:00', '14:30', '16:00'][i % 4], t: pick(['Découverte du besoin', 'Présentation du devis', 'Point projet']), s: d >= 0 ? 'Prévu' : ['Effectué', 'Effectué', 'Non effectué', 'Effectué', 'Reporté'][i - 7] }));
  const won = ps.filter(p => p.stage === 5), types = ['Site web', 'Application', 'Site web', 'Cross-platform', 'Site web'];
  const proj = won.map((p, i) => ({ id: 'PR-' + (i + 1), client: p.company, type: types[i], q: quotes.find(q => q.pid === p.id).id, s: ['En cours', 'En cours', 'Livré', 'En cours', 'Livré'][i], d: addDays(T, [25, 48, -20, 70, -35][i]) }))
    .concat([['Mirvana Lab', 'Application', 'En cours', 15], ['Sidora Studio', 'Site web', 'Livré', -60], ['Kalista Office', 'Site web', 'En cours', 32]].map((a, i) => ({ id: 'PR-' + (i + 6), client: a[0], type: a[1], q: '', s: a[2], d: addDays(T, a[3]) })));
  const inbox = [
    { company: 'Zitolina Food', contact: 'Rania Chamsi', phone: '00 555 210', email: 'bonjour@zitolina.example', source: 'Site web', service: 'E-commerce', need: 'Vendre des produits artisanaux en ligne' },
    { company: 'Medkara Sport', contact: 'Elyes Naceri', phone: '00 555 318', email: 'contact@medkaraexample', source: 'Ads', service: 'Réseaux sociaux', need: 'Animer la page du club' },
    { company: ps[40].company, contact: ps[40].contact, phone: ps[40].phone.replace('+216 ', ''), email: ps[40].email, source: 'Import CSV', service: ps[40].service, need: '' },
    { company: 'Atlas Rimello', contact: 'Hela Toumzi', phone: '11 111 111', email: '', source: 'Import CSV', service: 'Site web', need: '' },
  ].map((x, i) => ({ id: 'L' + i, d: addDays(T, -i), ...x }));
  return { v: 3, seeded: T, ps, quotes, rdv, proj, inbox, dec: [], recv: { 'Site web': [34, 30], Ads: [22, 17], Prospection: [24, 20], Recommandation: [12, 11], 'Réseaux sociaux': [13, 10], 'Import CSV': [15, 12] }, cfg: JSON.parse(JSON.stringify(DEFAULTS)), test: { rows: [], times: [] } };
}

// ---- Règles ----
const okMail = e => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e || '');
const digits = t => (t || '').replace(/\D/g, '').replace(/^(00)?216(?=\d{8}$)/, '');
const fmtPhone = t => { const d = digits(t); return d.length === 8 ? '+216 ' + d.slice(0, 2) + ' ' + d.slice(2, 5) + ' ' + d.slice(5) : (t || '').trim(); };
const badPhone = t => { const d = digits(t); return !!t && (d.length !== 8 || /^(\d)\1{7}$/.test(d)); };

function autoPts(p, k) {
  if (k === 'budget') return !p.budget || p.budget.k === 'nc' ? 0 : p.budget.k === 'd' ? 20 : 10;
  if (k === 'urgence') { if (!p.deadline || p.deadline === 'sans') return 0; const n = diffDays(p.deadline, p.closed || today()); return n < 0 ? 0 : n <= 30 ? 25 : n <= 90 ? 15 : 5; }
  return p[k] == null ? 0 : p[k];
}
function score(p, cfg) {
  const parts = CRIT.map(c => { const raw = p.ovr[c.k] ? p.ovr[c.k].v : autoPts(p, c.k); const w = cfg.w[c.k];
    return { k: c.k, n: c.n, raw, max: w, v: Math.round(raw / c.max * w), why: (c.opt.find(o => o[0] === raw) || ['', 'Note ajustée'])[1], man: !!p.ovr[c.k] }; });
  const t = parts.reduce((a, x) => a + x.v, 0);
  return { t, parts, prio: prio(t, cfg), prov: missing(p).some(m => ['Budget', 'Échéance', 'Besoin'].includes(m)) };
}
const prio = (t, cfg) => t >= cfg.hi ? 'Élevée' : t >= cfg.mid ? 'Moyenne' : 'À nourrir';
const FIELDS = [['Entreprise ou nom', p => p.company], ['Téléphone ou e-mail', p => (p.phone && !badPhone(p.phone)) || okMail(p.email)], ['Source', p => p.source], ['Service', p => p.service], ['Besoin', p => p.need], ['Budget', p => p.budget], ['Échéance', p => p.deadline], ['Responsable', p => p.owner], ['Prochaine action', p => p.stage >= 5 || p.next]];
const missing = p => FIELDS.filter(f => !f[1](p)).map(f => f[0]);
const complete = p => Math.round((FIELDS.length - missing(p).length) / FIELDS.length * 100);

function reco(p, S) { // prochaine action suggérée : règles fixes du rapport
  const T = today(), q = S.quotes.filter(q => q.pid === p.id && q.status === 'Envoyé').pop(), s = score(p, S.cfg), R = (a, why, u, due) => ({ a, why, u, due: due || T, pid: p.id });
  if (p.dnc) return null;
  if (p.stage === 6) return p.lost === 'Reporté' && p.resume && p.resume <= T ? R('Reprendre contact', 'La date de reprise convenue est arrivée', 3, p.resume) : null;
  if (p.stage === 5) return null;
  if (p.stage === 0 && p.reply == null) return R('Répondre à la demande', 'Nouvelle demande : réponse attendue sous ' + S.cfg.d0 + ' heures', 3, p.created);
  if (p.stage === 3 && q) { const n = q.rel.find(x => !x.done && !x.off);
    if (n && n.due <= T) return R('Relancer le devis ' + q.id, 'Devis envoyé il y a ' + diffDays(T, q.sent) + ' jours : relance prévue à ' + n.d + ' jours', 3, n.due);
    if (!n && diffDays(T, q.sent) >= S.cfg.d[2]) return R('Classer en perdu ou reporté', 'Aucune réponse après la dernière relance', 2);
    return n ? R('Relancer le devis ' + q.id, 'Prochaine relance prévue à ' + n.d + ' jours', 0, n.due) : null; }
  if (p.stage === 4) return R('Clarifier le point bloquant', 'Négociation en cours : périmètre, calendrier ou budget', 2);
  if (s.prio === 'Élevée') return R('Appeler dans la journée', 'Score élevé : ' + s.t + ' sur 100', 2);
  const m = missing(p); if (m.length) return R('Compléter la fiche', 'Il manque : ' + m.join(', ').toLowerCase(), 1);
  if (s.prio === 'Moyenne') return autoPts(p, 'budget') < 20 ? R('Préciser le budget', 'Score moyen (' + s.t + ') et budget peu clair', 1) : R('Proposer un rendez-vous', 'Score moyen (' + s.t + '), budget connu', 1);
  return R('Envoyer une information utile', 'Score faible (' + s.t + ') : garder le contact sans urgence', 0);
}
function duplicates(ps) { const out = []; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], b = ps[j], d = digits(a.phone);
  if (d.length === 8 && d === digits(b.phone)) out.push([a, b, 'Même téléphone']); else if (a.email && a.email.toLowerCase() === (b.email || '').toLowerCase()) out.push([a, b, 'Même e-mail']); } return out; }
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
function kpis(ps, S) {
  const ids = new Set(ps.map(p => p.id)), qs = S.quotes.filter(q => ids.has(q.pid)), T = today();
  const won = ps.filter(p => p.stage === 5), lost = ps.filter(p => p.stage === 6 && p.lost === 'Perdu'), qual = ps.filter(p => p.qual), acc = qs.filter(q => q.status === 'Accepté'), dq = qs.filter(q => ['Accepté', 'Refusé'].includes(q.status));
  const rel = [].concat(...qs.map(q => q.rel)).filter(x => !x.off && x.due < T), rep = ps.filter(p => p.reply != null).map(p => p.reply), cyc = won.concat(lost).filter(p => p.closed).map(p => diffDays(p.closed, p.created)), pc = (a, b) => b ? a / b * 100 : null;
  return { n: ps.length, won: won.length, qual: qual.length, conv: pc(won.length, ps.length), convQ: pc(won.length, qual.length), qrate: pc(qual.length, ps.length), trans: pc(acc.length, dq.length), dq: dq.length, rep: mean(rep), repM: median(rep), repN: rep.length,
    rel: pc(rel.filter(x => x.done && x.done <= x.due).length, rel.length), relN: rel.length, val: mean(acc.map(q => q.ht)), acc: acc.length, cyc: mean(cyc), cycM: median(cyc), cycN: cyc.length, loss: pc(lost.length, lost.length + won.length), dec: lost.length + won.length, lost: lost.length,
    comp: pc(ps.filter(p => !missing(p).length).length, ps.length), avg: mean(ps.map(p => score(p, S.cfg).t)), hi: ps.filter(p => p.stage < 5 && score(p, S.cfg).prio === 'Élevée').length };
}
if (typeof module !== 'undefined') module.exports = { seed, score, reco, kpis, duplicates, missing, prio, fmtPhone, okMail, badPhone, DEFAULTS, STAGES, today };
// ---- Modules du CRM d'origine : clients, rappels, tâches, tickets, factures, charges (données inventées) ----
function seedMore(S) {
  const T = today(), d = n => addDays(T, n), act = S.ps.filter(p => p.stage > 0 && p.stage < 5), acc = S.quotes.filter(q => q.status === 'Accepté');
  const ph = i => '+216 00 61' + (i % 10) + ' ' + (210 + i * 13), cl = ['Mirvana Lab', 'Sidora Studio', 'Kalista Office', 'Tamrika Voyages', 'Balkira Conseil', 'Rimello Café', 'Olivanta Bio', 'Hanivo Tech', 'Samtara Ateliers', 'Yasora Santé', 'Lunaria Events', 'Novatun Formation'];
  return {
    clients: cl.map((n, i) => ({ id: 'C' + i, company: n, contact: ['Amel Dridane', 'Bilel Guezmir', 'Cyrine Jaziri', 'Omar Kelbani', 'Rania Sebari', 'Tarek Naceri'][i % 6], phone: ph(i), email: 'contact@' + n.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '.example', source: SOURCES[i % 5], ok: i < 7, pro: i % 4 !== 3, calls: i % 4 })),
    rappels: [[0, 'Rappeler pour confirmer le budget'], [0, 'Envoyer la présentation des services'], [1, 'Demander les photos des produits'], [2, 'Confirmer la date du rendez-vous'], [4, 'Relancer pour le cahier des charges'], [-1, 'Vérifier la réception du devis'], [-3, 'Prendre des nouvelles du projet']].map((x, i) => ({ id: 'A' + i, pid: act[i * 5 + 2].id, d: d(x[0]), t: x[1], ok: i === 6 })),
    taches: [['Créer la maquette de la page d’accueil', 'PR-1', 3, 'En cours'], ['Installer le paiement en ligne', 'PR-1', 9, 'À faire'], ['Corriger le menu sur téléphone', 'PR-2', 1, 'En cours'], ['Préparer les textes de présentation', 'PR-4', 5, 'À faire'], ['Tester l’application sur Android', 'PR-6', -1, 'À faire'], ['Mettre le site en ligne', 'PR-3', -20, 'Terminée'], ['Former le client à la gestion du site', 'PR-5', -30, 'Terminée']].map((x, i) => ({ id: 'T' + i, t: x[0], proj: x[1], who: TEAM[i % 4], d: d(x[2]), s: x[3] })),
    tickets: [['Mirvana Lab', 'Connexion impossible', 'Bonjour, depuis ce matin nos clients ne peuvent plus se connecter à l’application. C’est urgent.', 'Ouvert'], ['Sidora Studio', 'Changer une photo', 'Pouvez-vous remplacer la photo de la page contact ? Rien ne presse.', 'Ouvert'], ['Kalista Office', 'Formulaire sans réponse', 'Le formulaire du site n’envoie plus les messages. Nous perdons des demandes.', 'Ouvert'], ['Olivanta Bio', 'Question sur la facture', 'Pouvez-vous nous renvoyer la dernière facture ?', 'En cours'], ['Rimello Café', 'Ajouter un menu', 'Nous voulons ajouter notre nouvelle carte sur le site.', 'Résolu']].map((x, i) => ({ id: 'K-' + (i + 1), client: x[0], t: x[1], msg: x[2], s: x[3], p: '', rep: '', d: d(-i) })),
    factures: acc.map((q, i) => ({ id: 'F-' + String(i + 1).padStart(3, '0'), client: S.ps.find(p => p.id === q.pid).company, q: q.id, ht: q.ht, d: q.decided, due: addDays(q.decided, 30), s: i % 5 === 1 ? 'Impayée' : 'Payée' })).concat([['Mirvana Lab', 3500, -12, 'Impayée'], ['Olivanta Bio', 1200, -45, 'Impayée'], ['Hanivo Tech', 2800, -60, 'Payée']].map((x, i) => ({ id: 'F-' + String(acc.length + i + 1).padStart(3, '0'), client: x[0], q: '', ht: x[1], d: d(x[2]), due: d(x[2] + 30), s: x[3] }))),
    charges: [['Hébergement des sites', 'Technique', 320, -4], ['Licences de design', 'Logiciels', 450, -9], ['Publicité en ligne', 'Marketing', 900, -14], ['Loyer du bureau', 'Bureau', 1500, -26], ['Internet et téléphone', 'Bureau', 180, -26], ['Transport', 'Déplacements', 140, -33]].map((x, i) => ({ id: 'H' + i, t: x[0], cat: x[1], ht: x[2], d: d(x[3]) })),
  };
}
