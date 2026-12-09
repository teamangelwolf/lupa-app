// Serverless proxy: the browser never sees the API key.
// Set ANTHROPIC_API_KEY in Vercel > Project > Settings > Environment Variables.
const MAX_MSGS = 30, MAX_CHARS = 12000;
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = (process.env.ANTHROPIC_API_KEY || '').trim();
  if (!key) return res.status(503).json({ error: 'Lupa is not switched on yet', why: process.env.ANTHROPIC_API_KEY === undefined ? 'key missing' : 'key empty', env: process.env.VERCEL_ENV || 'local' });
  let { messages, quick } = req.body || {};
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'No messages' });
  messages = messages.slice(-MAX_MSGS).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content == null ? '' : m.content).slice(0, MAX_CHARS)
  }));
  if (messages[0].role !== 'user') messages.unshift({ role: 'user', content: 'Hello' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.LUPA_MODEL || (quick ? 'claude-haiku-5-5' : 'claude-sonnet-5-5'),
        max_tokens: 700,
        messages
      })
    });
    const raw = await r.text();
    let j = {};
    try { j = JSON.parse(raw); } catch (e) {}
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || ('Upstream ' + r.status), status: r.status });
    const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'Lupa could not be reached', detail: String(e && e.message || e).slice(0, 200) });
  }
}
