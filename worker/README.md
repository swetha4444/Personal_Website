# Chat relay (Cloudflare Worker)

A website that is just files (like GitHub Pages) cannot keep a secret: any API key built into it can be
copied by visitors. This small Worker is the safe way to use an AI key. The key lives only in Cloudflare;
the website sends questions to the Worker, and the Worker talks to OpenRouter.

```
visitor's browser  ->  your Worker (holds the key)  ->  OpenRouter
```

What it protects you from:
- Only the websites listed in `ALLOWED_ORIGINS` can call it.
- The system prompt is fixed on the server, so it only answers questions about Swetha. Nobody can use
  your key as a general free AI.
- Question length and history are capped, and there is a per-IP speed limit.

## One-time setup (about 10 minutes, free)

1. **Create a free Cloudflare account** at https://dash.cloudflare.com/sign-up (no card needed for Workers).

2. **From this `worker` folder, log in:**
   ```
   cd worker
   npx wrangler login
   ```
   A browser tab opens; click Allow.

3. **Store your OpenRouter key as a secret** (it is saved on Cloudflare, not in any file):
   ```
   npx wrangler secret put OPENROUTER_API_KEY
   ```
   Paste the key when asked and press Enter.

4. **Deploy the Worker:**
   ```
   npx wrangler deploy
   ```
   It prints an address like `https://swetha-chat-proxy.YOUR-NAME.workers.dev`. Copy it.

5. **Tell the website where the relay is.**
   - For local testing, put the address in `.env.local` in the project root:
     ```
     REACT_APP_CHAT_PROXY_URL=https://swetha-chat-proxy.YOUR-NAME.workers.dev
     ```
     then restart `npm start`.
   - For the live site built by GitHub Actions: on GitHub open Settings > Secrets and variables > Actions >
     **Variables** > New repository variable, name it `CHAT_PROXY_URL`, and paste the same address.
     (A *variable* is right here, because the address is public. The key is not needed on GitHub at all.)
   - If you deploy from your own computer with `npm run deploy`, keep the line above in `.env.local`.

6. **Remove the key from the website side.** Delete the `REACT_APP_OPENROUTER_API_KEY=...` line from
   `.env.local` and do not add an `OPENROUTER_API_KEY` secret on GitHub. Then the key exists in one place
   only: Cloudflare. If you ever deployed a build that had the key in it, create a new key on OpenRouter
   and delete the old one.

## Checking it works

Ask the live chatbot something the built-in answers don't cover (for example "Summarize her background in
two sentences"). The header shows "OpenRouter" when the relay answered. If the relay is down or the address is
wrong, the chatbot quietly falls back to its built-in answers.

To watch requests: `npx wrangler tail` (live logs).

## Changing things

- **Allowed websites:** edit `ALLOWED_ORIGINS` in `wrangler.toml` (exact origins, no trailing slash), then
  `npx wrangler deploy` again.
- **Models:** the defaults are OpenRouter's free-models router plus two backups. Free model names change
  often; set `MODELS` in `wrangler.toml` to override (comma-separated).
- **Knowledge:** `knowledge.js` is a copy of the facts in `src/components/PortfolioChatbot.jsx`. If you
  update the portfolio facts there, copy them here and redeploy.
- **Stronger rate limits:** in the Cloudflare dashboard add a Rate Limiting rule for the Worker's address.
  The built-in limiter only counts per server instance.
