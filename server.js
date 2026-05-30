// ============================================================
// STVN — server
// Express app: serves the WSJ-styled frontend, gates it behind a
// single password, and proxies streaming chat to the Claude API.
// ============================================================
import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Loaded lazily so the server still boots if the SDK isn't installed yet
// (e.g. before `npm install`). Resolved on the first /api/chat call.
let Anthropic = null;
async function getAnthropic() {
  if (!Anthropic) ({ default: Anthropic } = await import("@anthropic-ai/sdk"));
  return Anthropic;
}

import {
  requireAuth, checkPassword, issueCookie, clearCookie, passwordRequired, isAuthed
} from "./lib/auth.js";
import { areasSummary, getArea, MODES } from "./lib/areas.js";
import { mentorsForArea, MENTORS } from "./lib/personas.js";
import { buildSystemPrompt, sessionLabel } from "./lib/prompts.js";
import { getLibrary, getBio, libraryIndex, biosIndex } from "./lib/library.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const MAX_TOKENS = Number(process.env.MAX_TOKENS || 1200);

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// --- health check (open) ---
app.get("/healthz", (_req, res) => res.json({ ok: true }));

// --- auth gate (before static) ---
app.use(requireAuth(["/login.html", "/api/login", "/healthz"]));

// --- static frontend ---
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

// --- auth endpoints ---
app.post("/api/login", (req, res) => {
  const { password } = req.body || {};
  if (checkPassword(password)) {
    issueCookie(res);
    return res.json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: "Incorrect password." });
});

app.post("/api/logout", (req, res) => {
  clearCookie(res);
  res.json({ ok: true });
});

app.get("/api/me", (req, res) => {
  res.json({ authed: isAuthed(req), passwordRequired: passwordRequired() });
});

// --- config: all areas ---
app.get("/api/areas", (_req, res) => {
  res.json({ areas: areasSummary() });
});

// --- library: index of all disciplines ---
app.get("/api/library", (_req, res) => {
  res.json({ areas: libraryIndex(), lives: biosIndex() });
});

// --- library: one discipline (principles + teachings) ---
app.get("/api/library/:area", (req, res) => {
  const area = getArea(req.params.area);
  if (!area) return res.status(404).json({ error: "Unknown area" });
  const lib = getLibrary(req.params.area);
  // attach mentor display names to teachings
  const teachings = (lib.teachings || []).map((t) => {
    const m = MENTORS[t.mentor];
    return { ...t, mentorName: m ? m.name : t.mentor, hasBio: Boolean(getBio(t.mentor)) };
  });
  res.json({
    id: area.id, name: area.name, kicker: area.kicker, tagline: area.tagline, dek: area.dek,
    intro: lib.intro || "",
    principles: lib.principles || [],
    teachings
  });
});

// --- library: one mentor biography ---
app.get("/api/bio/:mentor", (req, res) => {
  const m = MENTORS[req.params.mentor];
  if (!m || m.id === "coach") return res.status(404).json({ error: "Unknown mentor" });
  const bio = getBio(req.params.mentor);
  if (!bio) return res.status(404).json({ error: "No biography yet for this mentor." });
  res.json({
    id: m.id, name: m.name, group: m.group, era: m.era, domains: m.domains, ...bio
  });
});

// --- config: full mentor roster ---
app.get("/api/mentors", (_req, res) => {
  res.json({
    mentors: Object.values(MENTORS)
      .filter((m) => m.id !== "coach")
      .map((m) => ({ id: m.id, name: m.name, group: m.group, era: m.era, blurb: m.blurb, domains: m.domains }))
  });
});

// --- config: one area (modes + mentors + starters) ---
app.get("/api/area/:id", (req, res) => {
  const area = getArea(req.params.id);
  if (!area) return res.status(404).json({ error: "Unknown area" });
  res.json({
    id: area.id,
    name: area.name,
    kicker: area.kicker,
    tagline: area.tagline,
    dek: area.dek,
    starters: area.starters,
    modes: area.modes.map((mId) => {
      const m = MODES[mId];
      return { id: mId, label: m.label, desc: m.desc };
    }),
    mentors: mentorsForArea(area.id).map((m) => ({
      id: m.id, name: m.name, group: m.group, era: m.era, blurb: m.blurb
    }))
  });
});

// --- streaming chat proxy ---
app.post("/api/chat", async (req, res) => {
  const { areaId, modeId, mentorId, messages } = req.body || {};

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: "The server has no ANTHROPIC_API_KEY configured. Set it in your environment / Railway variables."
    });
  }
  if (!getArea(areaId)) return res.status(400).json({ error: "Invalid area." });
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "No messages provided." });
  }

  // sanitise the transcript
  const clean = messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }))
    .slice(-24);
  if (clean.length === 0 || clean[clean.length - 1].role !== "user") {
    return res.status(400).json({ error: "Last message must be from the user." });
  }

  let system;
  try {
    system = buildSystemPrompt({ areaId, modeId, mentorId });
  } catch (e) {
    return res.status(400).json({ error: String(e.message || e) });
  }

  // Set up SSE
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no"
  });
  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  let client;
  try {
    const SDK = await getAnthropic();
    client = new SDK({ apiKey: process.env.ANTHROPIC_API_KEY });
  } catch (e) {
    send({ type: "error", error: "Claude SDK not installed on the server. Run `npm install`." });
    return res.end();
  }

  try {
    const stream = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system,
      messages: clean,
      stream: true
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
        send({ type: "delta", text: event.delta.text });
      } else if (event.type === "message_stop") {
        send({ type: "done" });
      }
    }
    res.write("event: end\ndata: {}\n\n");
    res.end();
  } catch (err) {
    const msg = err?.error?.error?.message || err?.message || "Upstream error from Claude API.";
    // If nothing streamed yet, headers are already sent (SSE), so send as event.
    send({ type: "error", error: msg });
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`STVN running on http://localhost:${PORT}`);
  console.log(`  model: ${MODEL}`);
  console.log(`  password gate: ${passwordRequired() ? "ON" : "OFF (set APP_PASSWORD to enable)"}`);
  console.log(`  api key: ${process.env.ANTHROPIC_API_KEY ? "set" : "MISSING (set ANTHROPIC_API_KEY)"}`);
});
