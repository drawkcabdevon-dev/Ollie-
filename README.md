<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/cf0470da-efcf-4ad0-a128-f961b2308472

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Ollie CLI (MVP, mock/dry-run)

```bash
node cli/ollie.mjs keywords --client dummy --dry-run
node cli/ollie.mjs brief --client dummy
npm test
```
Draft briefs + activity log: `~/workspace/ollie-agent/clients/<slug>/`.
Live Gemini mode refuses until Devon approves key source + spend cap (SPEC §9).
