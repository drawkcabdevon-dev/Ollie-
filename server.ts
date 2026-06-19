import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import * as geminiServerService from "./services/geminiServerService.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Support JSON payload with larger limit to facilitate base64 image/video structures smoothly
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Dynamic Server API Route first
  app.post("/api/gemini", async (req: any, res: any) => {
    const { functionName, args } = req.body;
    if (!functionName) {
      return res.status(400).json({ error: "functionName is required" });
    }
    const fn = (geminiServerService as any)[functionName];
    if (typeof fn !== "function") {
      return res.status(404).json({ error: `Function ${functionName} not found on the server.` });
    }
    try {
      const result = await fn(...(args || []));
      res.json({ result: result !== undefined ? result : null });
    } catch (error: any) {
      console.error(`Error executing ${functionName} on server:`, error);
      res.status(500).json({ error: error?.message || String(error) });
    }
  });

  // Health endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy" });
  });

  // Vite dynamic development or production asset integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
