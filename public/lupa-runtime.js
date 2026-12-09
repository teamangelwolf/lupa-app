/* Lupa runtime for teamangelwolf hosting (Vercel).
   Gives the app the same small interface it had on claude.ai:
   sample -> /api/lupa (Claude, key kept on the server), tts -> the browser's own voice.
   db/user are switched off until Stage 2 (Supabase accounts), so memory, feedback and gift forms stay local. */
(function () {
  if (window.claude && window.claude.use) return; // running on claude.ai: keep the built-in tools
  async function sample(messages, opts) {
    opts = opts || {};
    const r = await fetch('/api/lupa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messages, quick: opts.modelTier === 'quick' })
    });
    if (!r.ok) throw new Error('Lupa is resting (' + r.status + ')');
    const j = await r.json();
    if (opts.onText) { try { opts.onText({ text: j.text }); } catch (e) {} }
    return { text: j.text };
  }
  const tts = ('speechSynthesis' in window) ? {
    speak: function (text) {
      return new Promise(function (res) {
        const u = new SpeechSynthesisUtterance(text);
        const vs = speechSynthesis.getVoices();
        const v = vs.find(x => /en-GB/i.test(x.lang) && /female|libby|sonia|serena|kate|martha/i.test(x.name)) || vs.find(x => /en-GB/i.test(x.lang));
        if (v) u.voice = v; u.lang = 'en-GB'; u.rate = 1; u.pitch = 1.15;
        u.onend = res; u.onerror = res;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      });
    }
  } : null;
  window.claude = {
    use: async function (name) {
      if (name === 'sample') return sample;
      if (name === 'tts' && tts) return tts;
      throw new Error(name + ' not available yet');
    }
  };
})();
