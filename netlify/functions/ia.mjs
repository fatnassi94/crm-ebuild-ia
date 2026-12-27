// Netlify : même code que api/ia.mjs (Vercel).
import { GET, POST } from '../../api/ia.mjs';
export default req => req.method === 'POST' ? POST(req) : GET();
export const config = { path: '/api/ia' };
