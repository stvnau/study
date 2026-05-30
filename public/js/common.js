// ============================================================
// STVN — shared page chrome (masthead, nav, footer)
// ============================================================
window.STVN_AREAS = [
  { id: "sales",        name: "Sales" },
  { id: "confidence",   name: "Confidence" },
  { id: "debating",     name: "Debating" },
  { id: "articulation", name: "Articulation" },
  { id: "history",      name: "History" },
  { id: "fitness",      name: "Fitness" },
  { id: "leadership",   name: "Leadership" },
  { id: "psychology",   name: "Psychology" },
  { id: "wealth",       name: "Wealth" }
];

(function () {
  function dateString() {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    });
  }

  function masthead() {
    return `
      <header class="masthead">
        <div class="wrap">
          <div class="dateline">
            <span>${dateString()}</span>
            <span class="edition">Personal Development Edition</span>
            <span>Vol. I</span>
          </div>
          <div class="slug">The Personal Development Daily</div>
          <h1 class="masthead-title"><a href="/">STVN</a></h1>
          <div class="slug" style="letter-spacing:.18em;">Train with the greatest minds in history</div>
          <div class="rule-double"></div>
        </div>
      </header>`;
  }

  function nav(active) {
    const items = window.STVN_AREAS.map(
      (a) => `<a href="/area.html?area=${a.id}" class="${active === a.id ? "active" : ""}">${a.name}</a>`
    ).join("");
    return `
      <nav class="topnav">
        <button class="navtoggle" id="navToggle" aria-label="Menu" aria-expanded="false">
          <span class="bars"></span> Menu
        </button>
        <div class="navlinks" id="navLinks">
          <a href="/" class="${active === "home" ? "active" : ""}">Front Page</a>
          ${items}
          <a href="/library.html" class="${active === "library" ? "active" : ""}">Library</a>
          <a href="/creed.html" class="${active === "creed" ? "active" : ""}">The Creed</a>
          <a href="/mentors.html" class="${active === "mentors" ? "active" : ""}">Mentors</a>
          <a href="#" id="logoutLink" class="nav-right">Sign Out</a>
        </div>
      </nav>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div class="masthead-title">STVN</div>
        <div>The Personal Development Daily &middot; Train with the greatest minds in history</div>
        <div style="margin-top:8px;">Lessons are an educational AI simulation, not the real historical figures. Not medical, legal, or therapeutic advice.</div>
      </footer>`;
  }

  window.STVN = {
    renderChrome({ active } = {}) {
      const top = document.getElementById("chrome-top");
      const bottom = document.getElementById("chrome-bottom");
      if (top) top.innerHTML = masthead() + nav(active);
      if (bottom) bottom.innerHTML = footer();
      const lo = document.getElementById("logoutLink");
      if (lo) lo.addEventListener("click", async (e) => {
        e.preventDefault();
        await fetch("/api/logout", { method: "POST" });
        window.location.href = "/login.html";
      });
      const tog = document.getElementById("navToggle");
      const links = document.getElementById("navLinks");
      if (tog && links) tog.addEventListener("click", () => {
        const open = links.classList.toggle("open");
        tog.setAttribute("aria-expanded", open ? "true" : "false");
      });
    },
    escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }
  };
})();
