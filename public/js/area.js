// ============================================================
// STVN — training studio (chat client with streaming)
// ============================================================
const params = new URLSearchParams(location.search);
const areaId = params.get("area") || "sales";
const wantMode = params.get("mode");
const wantMentor = params.get("mentor");

let cfg = null;
let messages = [];        // [{role, content}]
let sending = false;
let loggedThisVisit = false;

const $ = (id) => document.getElementById(id);
const msgEl = $("messages");

STVN.renderChrome({ active: areaId });

// ---- tiny safe markdown (escape first, then a few inline styles) ----
function fmt(text) {
  let s = STVN.escapeHtml(text);
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|\n)\s*[-*]\s+(.+)/g, "$1• $2");
  return s;
}

function addMessage(role, content) {
  const wrap = document.createElement("div");
  wrap.className = "msg " + (role === "user" ? "user" : "mentor");
  const who = role === "user" ? "You" : (cfg ? mentorName() : "Mentor");
  wrap.innerHTML = `<div class="who">${STVN.escapeHtml(who)}</div><div class="body"></div>`;
  wrap.querySelector(".body").innerHTML = fmt(content);
  msgEl.appendChild(wrap);
  msgEl.scrollTop = msgEl.scrollHeight;
  return wrap.querySelector(".body");
}

function mentorName() {
  const id = $("mentorSel").value;
  const m = cfg.mentors.find((x) => x.id === id);
  return m ? m.name : "Mentor";
}

function renderStarters() {
  const row = $("starters");
  if (messages.length > 0) { row.innerHTML = ""; return; }
  row.innerHTML = (cfg.starters || []).map((s, i) =>
    `<button class="chip" data-i="${i}">${STVN.escapeHtml(s)}</button>`).join("");
  row.querySelectorAll(".chip").forEach((b) =>
    b.addEventListener("click", () => send(cfg.starters[Number(b.dataset.i)])));
}

function logSession() {
  if (loggedThisVisit) return;
  loggedThisVisit = true;
  try {
    const log = JSON.parse(localStorage.getItem("stvn:sessions") || "[]");
    log.push({ date: new Date().toISOString().slice(0, 10), area: areaId, mode: $("modeSel").value });
    localStorage.setItem("stvn:sessions", JSON.stringify(log.slice(-500)));
  } catch (e) {}
}

async function send(text) {
  text = (text || "").trim();
  if (!text || sending) return;
  sending = true;
  $("sendBtn").disabled = true;

  messages.push({ role: "user", content: text });
  addMessage("user", text);
  $("input").value = "";
  $("input").style.height = "auto";
  renderStarters();
  logSession();

  // mentor bubble with streaming cursor
  const body = addMessage("assistant", "");
  body.classList.add("cursor");
  let acc = "";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        areaId,
        modeId: $("modeSel").value,
        mentorId: $("mentorSel").value,
        messages
      })
    });

    if (res.status === 401) { location.href = "/login.html"; return; }
    if (!res.ok) {
      let err = "The mentor could not respond.";
      try { err = (await res.json()).error || err; } catch (e) {}
      body.classList.remove("cursor");
      body.innerHTML = `<span style="color:var(--bad)">${STVN.escapeHtml(err)}</span>`;
      return;
    }

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf("\n\n")) >= 0) {
        const chunk = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        for (const line of chunk.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          let evt;
          try { evt = JSON.parse(payload); } catch (e) { continue; }
          if (evt.type === "delta") {
            acc += evt.text;
            body.innerHTML = fmt(acc);
            msgEl.scrollTop = msgEl.scrollHeight;
          } else if (evt.type === "error") {
            acc += (acc ? "\n\n" : "") + "⚠ " + evt.error;
            body.innerHTML = fmt(acc);
          }
        }
      }
    }
    body.classList.remove("cursor");
    if (acc.trim()) messages.push({ role: "assistant", content: acc });
    else body.innerHTML = '<span class="muted">No response received.</span>';
  } catch (e) {
    body.classList.remove("cursor");
    body.innerHTML = `<span style="color:var(--bad)">Connection error. Please try again.</span>`;
  } finally {
    sending = false;
    $("sendBtn").disabled = false;
    $("input").focus();
  }
}

function newSession() {
  messages = [];
  loggedThisVisit = false;
  msgEl.innerHTML = "";
  renderStarters();
  $("input").focus();
}

// ---- boot ----
(async function () {
  try {
    const res = await fetch("/api/area/" + areaId);
    if (res.status === 401) { location.href = "/login.html"; return; }
    cfg = await res.json();
  } catch (e) {
    $("aName").textContent = "Could not load this discipline.";
    return;
  }

  document.title = "STVN — " + cfg.name;
  $("aKicker").textContent = cfg.kicker;
  $("aName").textContent = cfg.name + " — " + cfg.tagline;
  $("aDek").textContent = cfg.dek;

  // modes
  const modeSel = $("modeSel");
  modeSel.innerHTML = cfg.modes.map((m) => `<option value="${m.id}">${m.label}</option>`).join("");
  if (wantMode && cfg.modes.some((m) => m.id === wantMode)) modeSel.value = wantMode;
  const setModeDesc = () => {
    const m = cfg.modes.find((x) => x.id === modeSel.value);
    $("modeDesc").textContent = m ? m.desc : "";
  };
  modeSel.addEventListener("change", setModeDesc);
  setModeDesc();

  // mentors
  const mentorSel = $("mentorSel");
  mentorSel.innerHTML = cfg.mentors.map((m) =>
    `<option value="${m.id}">${m.name}${m.id === "coach" ? "" : " · " + m.group}</option>`).join("");
  if (wantMentor && cfg.mentors.some((m) => m.id === wantMentor)) mentorSel.value = wantMentor;
  const setMentorDesc = () => {
    const m = cfg.mentors.find((x) => x.id === mentorSel.value);
    $("mentorDesc").textContent = m ? `${m.era ? m.era + " — " : ""}${m.blurb}` : "";
  };
  mentorSel.addEventListener("change", setMentorDesc);
  setMentorDesc();

  renderStarters();

  // composer wiring
  const input = $("input");
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(160, input.scrollHeight) + "px";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });
  $("sendBtn").addEventListener("click", () => send(input.value));
  $("newBtn").addEventListener("click", newSession);
  input.focus();
})();
