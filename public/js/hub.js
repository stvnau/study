// ============================================================
// STVN — front page logic
// ============================================================
STVN.renderChrome({ active: "home" });

const MENTOR_POOL = [
  "Marcus Aurelius", "Seneca", "Epictetus", "Winston Churchill", "Abraham Lincoln",
  "Cicero", "Martin Luther King Jr.", "Sun Tzu", "Niccolò Machiavelli",
  "Napoleon Bonaparte", "Socrates", "Benjamin Franklin", "Leonardo da Vinci", "Richard Feynman"
];

// Deterministic "of the day" pick so it changes daily but is stable through the day.
function daySeed() {
  const d = new Date();
  return d.getFullYear() * 1000 + (d.getMonth() * 31 + d.getDate());
}

(async function () {
  // Mentor of the day
  const motd = MENTOR_POOL[daySeed() % MENTOR_POOL.length];
  document.getElementById("motd").textContent = motd;

  // Streak from localStorage (sessions started)
  try {
    const log = JSON.parse(localStorage.getItem("stvn:sessions") || "[]");
    const days = new Set(log.map((x) => x.date));
    const el = document.getElementById("streakLine");
    if (days.size) {
      el.textContent = `${days.size} day${days.size > 1 ? "s" : ""} trained · ${log.length} session${log.length > 1 ? "s" : ""} total.`;
    }
  } catch (e) {}

  // Featured discipline of the day → drives the lead + Begin button
  const areas = window.STVN_AREAS;
  const featured = areas[daySeed() % areas.length];
  document.getElementById("beginBtn").href = `/area.html?area=${featured.id}&mode=daily`;

  // Load full area summaries for deks + lead
  try {
    const r = await fetch("/api/areas");
    const { areas: full } = await r.json();
    const byId = Object.fromEntries(full.map((a) => [a.id, a]));

    const lf = byId[featured.id];
    if (lf) {
      document.getElementById("leadKicker").textContent = `Today's Training · ${lf.kicker}`;
      document.getElementById("leadHeadline").textContent = lf.name + ": " + lf.tagline;
      document.getElementById("leadDek").textContent = lf.dek;
    }

    const grid = document.getElementById("disciplines");
    grid.innerHTML = full.map((a) => `
      <a class="story" href="/area.html?area=${a.id}">
        <div class="kicker">${STVN.escapeHtml(a.kicker)}</div>
        <div class="headline">${STVN.escapeHtml(a.name)}</div>
        <div class="dek">${STVN.escapeHtml(a.dek)}</div>
        <div class="more">Enter the studio →</div>
      </a>`).join("");
  } catch (e) {
    document.getElementById("disciplines").innerHTML =
      '<p class="muted">Could not load disciplines. Refresh to try again.</p>';
  }
})();
