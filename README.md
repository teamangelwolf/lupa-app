# Team AngelWolf | Lupa App (V2)

Lupa's den: the Team AngelWolf inclusion app, moved from a Claude artifact to our own set-up (GitHub + Vercel, Supabase next).

## How it runs
- `public/` – the app (one page) plus images, fonts and Lupa's wave video.
- `public/lupa-runtime.js` – gives the app the same tools it had on claude.ai: Ask Lupa calls `/api/lupa`; Read to me uses the browser's British voice.
- `api/lupa.js` – server function that talks to Claude. The key stays on the server.

## Settings in Vercel (Project > Settings > Environment Variables)
- `ANTHROPIC_API_KEY` – required for Ask Lupa (add it yourself in Vercel; never in code).
- `LUPA_MODEL` – optional, overrides the model.

## Stage 2 (next)
Supabase: sign-in, saved progress, Lupa's private memory for adults, feedback/interest/gift forms. Then payments (Stripe, Team AngelWolf LLC), school codes and the teacher dashboard.
