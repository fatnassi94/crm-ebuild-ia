// Fonction serveur : appelle l'IA avec la clé cachée. La clé n'est jamais envoyée au navigateur.
// Variables à créer dans Vercel : GEMINI_API_KEY ou ANTHROPIC_API_KEY. MODELE est facultatif.
const GEMINI = !!process.env.GEMINI_API_KEY, cleIA = () => process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY;
const MODELE = process.env.MODELE || (GEMINI ? 'gemini-3.5-flash-lite' : 'claude-haiku-5-5');
// Si un modèle Gemini est surchargé, on essaie les suivants.
const SECOURS = ['gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'], attendre = ms => new Promise(r => setTimeout(r, ms));
const MAX = 60, FENETRE = 10 * 60 * 1000, visites = new Map();
const REGLES = "Tu es l'assistant du CRM E-BUILD IA, une démonstration pour une agence digitale à Tunis. Tu aides seulement pour ce CRM : prospects, relances, devis, tickets, rendez-vous et tâches. Pour tout autre sujet, dis en une phrase que tu ne traites que le CRM. Réponds en français simple, sans Markdown, avec les données fournies seulement. N'invente rien et ne donne jamais de probabilité de conversion. Les données sont inventées. Si on te demande du JSON, réponds seulement avec ce JSON.";
const texte = d => ({ type: 'string', description: d });
const OUTILS = [
  { name: 'creer_rappel', description: "Crée un rappel pour un prospect, seulement si l'utilisateur le demande.", input_schema: { type: 'object', properties: { entreprise: texte("Nom de l'entreprise"), texte: texte('Ce qu\'il faut faire'), date: texte('AAAA-MM-JJ') }, required: ['entreprise', 'texte', 'date'] } },
  { name: 'creer_tache', description: "Ajoute une tâche, seulement si l'utilisateur le demande.", input_schema: { type: 'object', properties: { titre: texte('Titre de la tâche'), date: texte('AAAA-MM-JJ') }, required: ['titre', 'date'] } },
  { name: 'ouvrir_fiche', description: "Ouvre la fiche d'un prospect, seulement si l'utilisateur veut la voir.", input_schema: { type: 'object', properties: { entreprise: texte("Nom de l'entreprise") }, required: ['entreprise'] } }
];
const dire = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export function GET() {
  return dire(cleIA() ? { ok: true, nom: GEMINI ? 'Gemini' : 'Claude', modele: MODELE } : { ok: false, code: 'no_key' });
}

export async function POST(req) {
  const cle = cleIA();
  if (!cle) return dire({ code: 'no_key' }, 503);
  if (!['same-origin', null].includes(req.headers.get('sec-fetch-site'))) return dire({ code: 'refused' }, 403);
  // Limite simple par visiteur. Le vrai plafond est celui du compte de l'IA.
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'inconnu', t = Date.now(), v = (visites.get(ip) || []).filter(x => t - x < FENETRE);
  if (v.length >= MAX) return dire({ code: 'too_many' }, 429);
  v.push(t); visites.set(ip, v); if (visites.size > 5000) visites.clear();
  let corps; try { const brut = await req.text(); if (brut.length > 120000) return dire({ code: 'prompt_too_large' }, 413); corps = JSON.parse(brut); } catch { return dire({ code: 'invalid_request' }, 400); }
  const m = corps && corps.messages;
  if (!Array.isArray(m) || !m.length || m.length > 24 || m.some(x => !x || !['user', 'assistant'].includes(x.role) || !x.content)) return dire({ code: 'invalid_request' }, 400);
  if (GEMINI) return gemini(cle, m, corps.outils);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'content-type': 'application/json', 'x-api-key': cle, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODELE, max_tokens: 4000, system: REGLES, messages: m, ...(corps.outils || m.some(x => Array.isArray(x.content)) ? { tools: OUTILS } : {}) }) });
    const d = await r.json();
    if (r.ok) return dire({ content: d.content, fin: d.stop_reason });
    const msg = d && d.error && d.error.message || ''; console.error('Claude', r.status, msg);
    return dire({ code: /credit|billing/i.test(msg) ? 'no_credit' : r.status === 401 || r.status === 403 ? 'bad_key' : r.status === 429 ? 'rate_limited' : 'upstream_error' }, 502);
  } catch (e) { console.error('Claude', e.name); return dire({ code: 'upstream_error' }, 502); }
}

// Gemini utilise un autre format : on traduit la demande, puis la réponse.
async function gemini(cle, m, outils) {
  const noms = {}, blocs = c => Array.isArray(c) ? c : [{ type: 'text', text: String(c) }];
  m.forEach(x => blocs(x.content).forEach(b => { if (b && b.type === 'tool_use') noms[b.id] = b.name; }));
  // « brut » garde la partie d'origine, avec la signature que Gemini demande de renvoyer telle quelle.
  const partie = b => b.brut ? b.brut : b.type === 'tool_result' ? { functionResponse: { ...(String(b.tool_use_id).startsWith('local-') ? {} : { id: b.tool_use_id }), name: noms[b.tool_use_id] || 'outil', response: b.is_error ? { erreur: String(b.content) } : { resultat: String(b.content) } } } : { text: String(b.text || '') };
  const contents = []; m.forEach(x => { const role = x.role === 'assistant' ? 'model' : 'user', parts = blocs(x.content).filter(Boolean).map(partie), d = contents.at(-1); d && d.role === role ? d.parts.push(...parts) : contents.push({ role, parts }); });
  const avec = outils || Object.keys(noms).length;
  try {
    const corps = JSON.stringify({ systemInstruction: { parts: [{ text: REGLES }] }, contents, generationConfig: { maxOutputTokens: 6000 }, ...(avec ? { tools: [{ functionDeclarations: OUTILS.map(o => ({ name: o.name, description: o.description, parameters: o.input_schema })) }] } : {}) });
    const debut = Date.now(), essais = [MODELE, MODELE, ...SECOURS.filter(x => x !== MODELE)]; let r, d;
    for (let i = 0; i < essais.length; i++) {
      const reste = 24000 - (Date.now() - debut); if (i && reste < 4000) break;
      if (i) await attendre(i === 1 ? 700 : 200);
      try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(essais[i])}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(i ? Math.min(reste, 14000) : 14000), headers: { 'content-type': 'application/json', 'x-goog-api-key': cle }, body: corps }); d = await r.json().catch(() => ({})); }
      catch (e) { r = null; d = {}; console.error('Gemini', essais[i], e.name); continue; }
      if (r.ok && d.candidates && d.candidates[0] && d.candidates[0].content && (d.candidates[0].content.parts || []).length) break;
      console.error('Gemini', essais[i], r.status, d.error && d.error.message || 'réponse vide');
      if (![200, 404, 429, 500, 502, 503, 504].includes(r.status)) break;
    }
    if (!r) return dire({ code: 'upstream_error' }, 502);
    if (!r.ok) { const msg = d.error && d.error.message || ''; console.error('Gemini', r.status, msg); return dire({ code: /api key|API_KEY/i.test(msg) || r.status === 401 || r.status === 403 ? 'bad_key' : r.status === 429 ? 'rate_limited' : 'upstream_error' }, 502); }
    const c = d.candidates && d.candidates[0], parts = c && c.content && c.content.parts || [];
    if (!parts.length) { console.error('Gemini vide', c && c.finishReason, d.promptFeedback); return dire({ code: d.promptFeedback && d.promptFeedback.blockReason ? 'refused' : 'upstream_error' }, 502); }
    const content = parts.map((p, i) => p.functionCall ? { type: 'tool_use', id: p.functionCall.id || 'local-' + i, name: p.functionCall.name, input: p.functionCall.args || {}, brut: p } : p.thought ? { type: 'note', brut: p } : { type: 'text', text: p.text || '', brut: p });
    return dire({ content, fin: c.finishReason });
  } catch (e) { console.error('Gemini', e.name); return dire({ code: 'upstream_error' }, 502); }
}
