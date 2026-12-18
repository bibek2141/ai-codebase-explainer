# AI Codebase Explainer

Paste a GitHub repo URL and get a streaming AI explanation of the
codebase. The server fetches repository metadata, file tree, and key
files through the GitHub API, grounds a Gemini prompt in that context,
and streams the explanation token by token. Rate-limited to
10 explanations per IP per hour.

**Live:** https://bibek-ai-codebase-explainer-bay.vercel.app

## Run locally

​```bash
git clone 
cd ai-codebase-explainer
npm install
npm run dev
​```

Requires `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`.

## Tech

Next.js · TypeScript · Vercel AI SDK · Gemini · GitHub API · Tailwind CSS
