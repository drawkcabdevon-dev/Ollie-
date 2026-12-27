import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { spawn } from "child_process";
// Gemini server-side via custom.gemini connector helper (key never in frontend/repo).
// Pages preview is static/dummy: /api/gemini only works local 127.0.0.1 server.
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
  app.get("/api/health", (_req, res) => res.json({ status: "healthy", mode: "gemini-server-side+agent-briefs" }));
  app.get("/api/ollie/clients", (_req, res) => { try { res.json(clients()); } catch (e: any) { res.status(500).json({ error: e.message }); } });
  const ALLOW=new Set(["refreshProjectSuggestions","suggestTargetAudience","suggestObjective","suggestCampaignObjectives","suggestPersonaGoals","suggestPersonaPainPoints","generateSwotAnalysis","getDashboardInsights","generatePersonaBatch","createPersonaWithCxMap","suggestCompetitors","analyzeCompetitor","keywordStrategy","generateKeywordStrategyForPersona","generateStrategyBrief","seoAudit","suggestPersonalizationForSeo","generateContentOpportunities","getKeywordDetails"]);
  let hits:number[]=[];
  app.post("/api/gemini", (req,res)=>{
    const {functionName,args}=req.body||{};
    if(!ALLOW.has(functionName)) return res.status(403).json({error:"Function not enabled in Ollie subset"});
    const now=Date.now(); hits=hits.filter(t=>now-t<3600000);
    if(hits.length>=60) return res.status(429).json({error:"Local rate limit 60/hr"});
    hits.push(now);
    const prompt=`You are Ollie marketing research assistant for Online Everywhere Barbados. Function: ${functionName}. Args JSON: ${JSON.stringify(args).slice(0,12000)}\nReturn ONLY valid JSON matching the natural return shape for this function (suggestions = array of {title,description} or strings as appropriate; SWOT={strengths,weaknesses,opportunities,threats} arrays; dashboard={risks,opportunities,nextMoves}; keyword strategy={clusters:[{keyword,intent,contentIdea}]}; seo={score,issues:[{title,description,severity}]}; brief={title,objective,timeline,kpis}). No invented volumes/CPC/prices. Draft only.`;
    const helper=process.env.GEMINI_HELPER||path.resolve(process.cwd(),"../../custom-connectors/custom.gemini/bin/generate.py");
    const child=spawn("python3",[helper]); let out="",err="";
    child.stdout.on("data",d=>out+=d); child.stderr.on("data",d=>err+=d);
    child.on("close",code=>{ if(code!==0) return res.status(502).json({error:"Gemini helper failed"}); try{const d=JSON.parse(out); const r=d.result; if(r&&!Array.isArray(r)){const ks=Object.keys(r); if(ks.length===1&&Array.isArray(r[ks[0]])) d.result=r[ks[0]];} res.json(d)}catch{res.status(502).json({error:"Bad Gemini response"})} });
    child.stdin.end(prompt);
  });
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
