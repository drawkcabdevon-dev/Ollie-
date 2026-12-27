import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
// Agent mode (Devon 2026-12-27): no Gemini key/spend. Frontend reads
// Project Brain + agent-written briefs from ~/workspace/ollie-agent.
const HOME = process.env.OLLIE_HOME || path.resolve(process.cwd(), "../../ollie-agent");
const kind = (f: string) => (f.match(/-(research|keywords|seo|persona|brief)\.md$/) || [])[1] || "brief";
function clients() {
  const dir = path.join(HOME, "clients");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(s => /^[a-z0-9-]+$/.test(s) && fs.existsSync(path.join(dir,s,'brain.json'))).map(slug => {
    const base = path.join(dir, slug);
    const brain = JSON.parse(fs.readFileSync(path.join(base, "brain.json"), "utf8"));
    const bd = path.join(base, "briefs");
    const briefs = fs.existsSync(bd) ? fs.readdirSync(bd).filter(f => f.endsWith(".md")).sort().reverse()
      .map(file => ({ file, kind: kind(file), content: fs.readFileSync(path.join(bd, file), "utf8") })) : [];
    const activity = fs.existsSync(path.join(base, "activity.log")) ? fs.readFileSync(path.join(base, "activity.log"), "utf8") : "";
    return { slug, brain, briefs, activity };
  });
}
async function startServer() {
  const app = express(); const PORT = 3000;
  app.use(express.json({ limit: "1mb" }));
  app.get("/api/health", (_req, res) => res.json({ status: "healthy", mode: "agent-briefs" }));
  app.get("/api/ollie/clients", (_req, res) => { try { res.json(clients()); } catch (e: any) { res.status(500).json({ error: e.message }); } });
  app.all("/api/gemini", (_req, res) => res.status(410).json({ error: "Removed: agent mode, use CLI briefs. No Gemini key/spend." }));
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true, host: "127.0.0.1" }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
  }
  app.listen(PORT, "127.0.0.1", () => console.log(`Ollie agent-briefs server http://127.0.0.1:${PORT}`));
}
startServer();
