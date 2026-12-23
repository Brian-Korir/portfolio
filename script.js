/* ============================================================
   Navigation
   ============================================================ */
const menuButton = document.querySelector(".hamburger-icon");
const menu = document.querySelector(".menu-links");

function setMenuOpen(isOpen) {
  if (!menuButton || !menu) return;
  menu.classList.toggle("open", isOpen);
  menuButton.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu",
  );
}

if (menuButton && menu) {
  menuButton.addEventListener("click", () => {
    setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenuOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (
      menuButton.getAttribute("aria-expanded") === "true" &&
      !menuButton.contains(event.target) &&
      !menu.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) setMenuOpen(false);
  });
}

/* ============================================================
   Header, back-to-top, current year
   ============================================================ */
const header = document.getElementById("site-header");
const backToTop = document.getElementById("back-to-top");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function onScroll() {
  const y = window.scrollY;
  if (header) header.classList.toggle("is-scrolled", y > 12);
  if (backToTop) backToTop.classList.toggle("is-visible", y > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const yearEl = document.getElementById("current-year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ============================================================
   Scroll reveal
   ============================================================ */
const revealTargets = document.querySelectorAll("main > section");

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -30px 0px" },
  );

  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    revealObserver.observe(el);
  });
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

/* ============================================================
   Scroll spy for desktop nav
   ============================================================ */
const navLinks = [...document.querySelectorAll("[data-nav-link]")];
const spySections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && spySections.length) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
  );
  spySections.forEach((section) => spyObserver.observe(section));
}

/* ============================================================
   Hero role rotator
   ============================================================ */
const roleEl = document.getElementById("role-rotator");
const roles = [
  "Software Engineering Student",
  "PHP & Laravel Developer",
  "WordPress Web Builder",
  "QA & IT Support Enthusiast",
  "Web3 Hackathon Team Lead",
];

if (roleEl && !prefersReducedMotion.matches) {
  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = false;

  const tick = () => {
    const current = roles[roleIndex];

    if (!deleting) {
      charIndex += 1;
      roleEl.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        window.setTimeout(tick, 1900);
        return;
      }
      window.setTimeout(tick, 70);
    } else {
      charIndex -= 1;
      roleEl.textContent = current.slice(0, Math.max(charIndex, 0));
      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(tick, 320);
        return;
      }
      window.setTimeout(tick, 38);
    }
  };

  window.setTimeout(() => {
    deleting = true;
    tick();
  }, 2200);
}

/* ============================================================
   Toast + copy to clipboard
   ============================================================ */
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy || "";
    const ok = await copyText(value);
    showToast(ok ? `Copied ${value}` : "Could not copy — please copy manually");
  });
});

/* ============================================================
   GitHub integration
   ============================================================ */
const GITHUB_USERNAME = "Brian-Korir";
const GITHUB_API = "https://api.github.com";
const REPO_PAGE_SIZE = 6;
const CACHE_KEY = "bk-github-cache-v1";
const CACHE_TTL = 10 * 60 * 1000;

const LANGUAGE_COLORS = {
  PHP: "#4F5D95",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  Rust: "#dea584",
  Go: "#00ADD8",
  Shell: "#89e051",
  Makefile: "#427819",
  Solidity: "#AA6746",
  EJS: "#a91e50",
  Hack: "#878787",
  Less: "#1d365d",
  Stylus: "#ff13af",
  CoffeeScript: "#244776",
  ActionScript: "#882B0F",
  Default: "#7cc79a",
};

const langColor = (lang) => LANGUAGE_COLORS[lang] || LANGUAGE_COLORS.Default;

const repoGrid = document.getElementById("repo-grid");
const filtersEl = document.getElementById("repo-filters");
const repoUpdated = document.getElementById("repo-updated");
const loadMoreBtn = document.getElementById("load-more-repos");
const langBar = document.getElementById("lang-bar");
const langLegend = document.getElementById("lang-legend");

let allRepos = [];
let repos = [];
let activeLanguage = "All";
let visibleCount = REPO_PAGE_SIZE;

const escapeHTML = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

function formatMonthYear(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
}

function setStat(key, value) {
  document.querySelectorAll(`[data-github-stat="${key}"]`).forEach((el) => {
    el.textContent = value;
  });
}

function renderProfile(user) {
  if (!user) return;
  const nameEl = document.getElementById("gh-name");
  const locEl = document.getElementById("gh-location");
  const avatarEl = document.getElementById("gh-avatar");

  if (nameEl && user.name) nameEl.textContent = user.name;
  if (locEl && user.location) locEl.textContent = user.location;
  if (avatarEl && user.avatar_url) avatarEl.src = user.avatar_url;

  const repoCount = document.getElementById("gh-repos");
  const followerCount = document.getElementById("gh-followers");
  const followingCount = document.getElementById("gh-following");
  if (repoCount) repoCount.textContent = user.public_repos ?? "—";
  if (followerCount) followerCount.textContent = user.followers ?? "—";
  if (followingCount) followingCount.textContent = user.following ?? "—";

  setStat("repos", user.public_repos ?? "—");
  setStat("followers", user.followers ?? "—");
}

function cleanRepos(rawRepos) {
  return rawRepos
    .filter((repo) => !repo.fork && repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase() && repo.size !== 0)
    .sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return new Date(b.pushed_at) - new Date(a.pushed_at);
    });
}

function injectRepoSkeleton(count = 6) {
  if (!repoGrid) return;
  repoGrid.innerHTML = Array.from({ length: count })
    .map(() => '<div class="repo-skeleton" aria-hidden="true"></div>')
    .join("");
}

function renderLanguageMix() {
  if (!langBar || !langLegend) return;
  const counts = new Map();
  repos.forEach((repo) => {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  });

  const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
  if (!total) {
    langBar.innerHTML = "";
    langLegend.innerHTML = '<li class="lang-empty">Language data is not available right now.</li>';
    return;
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  langBar.innerHTML = sorted
    .map(([lang, count]) => {
      const pct = (count / total) * 100;
      return `<span style="width:${pct.toFixed(2)}%;background:${langColor(lang)}" title="${escapeHTML(lang)}: ${pct.toFixed(0)}%"></span>`;
    })
    .join("");

  langLegend.innerHTML = sorted
    .map(([lang, count]) => {
      const pct = Math.round((count / total) * 100);
      return `<li><span class="dot" style="background:${langColor(lang)}"></span>${escapeHTML(lang)} <span class="pct">${pct}%</span></li>`;
    })
    .join("");
}

function renderFilters() {
  if (!filtersEl) return;
  const counts = new Map();
  repos.forEach((repo) => {
    const lang = repo.language || "Other";
    counts.set(lang, (counts.get(lang) || 0) + 1);
  });
  const languages = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([lang]) => lang);

  const options = ["All", ...languages].map((lang) => ({
    label: lang,
    count: lang === "All" ? repos.length : counts.get(lang) || 0,
  }));

  filtersEl.innerHTML = options
    .map(
      ({ label, count }) =>
        `<button type="button" class="filter-chip${label === activeLanguage ? " is-active" : ""}" data-language="${escapeHTML(label)}" aria-pressed="${label === activeLanguage}">${label === "All" ? "All" : escapeHTML(label)} <span class="count">${count}</span></button>`,
    )
    .join("");
}

function repoCardHTML(repo) {
  const description = repo.description
    ? escapeHTML(repo.description)
    : "No description yet — explore the code on GitHub.";
  const lang = repo.language || "Other";
  const updated = formatMonthYear(repo.pushed_at);
  const homepage = repo.homepage ? escapeHTML(repo.homepage) : "";

  return `
    <a class="repo-card" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer"${homepage ? ` title="Live demo: ${homepage}"` : ""}>
      <div class="repo-head">
        <span class="repo-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Zm0 15A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
        </span>
        <h3 class="repo-name">${escapeHTML(repo.name)}</h3>
      </div>
      <p class="repo-desc${repo.description ? "" : " is-empty"}">${description}</p>
      <div class="repo-meta">
        <span><span class="lang-dot" style="background:${langColor(lang)}"></span>${escapeHTML(lang)}</span>
        <span aria-label="${repo.stargazers_count} stars">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8L12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
          ${repo.stargazers_count}
        </span>
        <span aria-label="${repo.forks_count} forks">
          <svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v3a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7m-6 5v5"/></g></svg>
          ${repo.forks_count}
        </span>
        ${updated ? `<span>Updated ${escapeHTML(updated)}</span>` : ""}
      </div>
    </a>`;
}

function renderRepos() {
  if (!repoGrid) return;
  const filtered =
    activeLanguage === "All" ? repos : repos.filter((repo) => (repo.language || "Other") === activeLanguage);
  const visible = filtered.slice(0, visibleCount);

  if (!filtered.length) {
    repoGrid.innerHTML = '<div class="repo-state">No repositories found for this filter.</div>';
  } else {
    repoGrid.innerHTML = visible.map(repoCardHTML).join("");
  }

  repoGrid.setAttribute("aria-busy", "false");

  if (loadMoreBtn) {
    const hasMore = visible.length < filtered.length;
    loadMoreBtn.hidden = !hasMore;
    loadMoreBtn.textContent = `Show more repositories (${filtered.length - visible.length} left)`;
  }

  if (repoUpdated) {
    const label = activeLanguage === "All" ? "repositories" : `${activeLanguage} repositories`;
    repoUpdated.textContent = `Showing ${visible.length} of ${filtered.length} ${label} · synced from GitHub`;
  }
}

if (filtersEl) {
  filtersEl.addEventListener("click", (event) => {
    const chip = event.target.closest(".filter-chip");
    if (!chip) return;
    activeLanguage = chip.dataset.language || "All";
    visibleCount = REPO_PAGE_SIZE;
    renderFilters();
    renderRepos();
  });
}

if (loadMoreBtn) {
  loadMoreBtn.addEventListener("click", () => {
    visibleCount += REPO_PAGE_SIZE;
    renderRepos();
  });
}

function renderTotalStars() {
  const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const starsEl = document.getElementById("gh-stars");
  if (starsEl) starsEl.textContent = totalStars;
  setStat("stars", totalStars);
}

function showRepoError() {
  if (repoGrid) {
    repoGrid.setAttribute("aria-busy", "false");
    repoGrid.innerHTML =
      '<div class="repo-state">GitHub is not responding right now (or the API rate limit was reached). ' +
      'You can still browse everything directly on <a href="https://github.com/Brian-Korir?tab=repositories" target="_blank" rel="noopener noreferrer">github.com/Brian-Korir</a>.</div>';
  }
  if (repoUpdated) repoUpdated.textContent = "Live sync unavailable";
  if (loadMoreBtn) loadMoreBtn.hidden = true;
}

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - parsed.timestamp > CACHE_TTL) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(user, repoList) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), user, repos: repoList }));
  } catch {
    /* Storage may be unavailable (private mode) — ignore */
  }
}

function applyGitHubData(user, repoList) {
  repos = cleanRepos(repoList || []);
  renderProfile(user);
  renderTotalStars();
  renderLanguageMix();
  renderFilters();
  renderRepos();
}

async function fetchGitHub() {
  const cached = readCache();
  if (cached && cached.repos?.length) {
    applyGitHubData(cached.user, cached.repos);
    return;
  }

  injectRepoSkeleton();

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}`),
      fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`),
    ]);

    if (!userRes.ok || !reposRes.ok) throw new Error("GitHub request failed");

    const [user, repoList] = await Promise.all([userRes.json(), reposRes.json()]);
    if (!Array.isArray(repoList)) throw new Error("Unexpected GitHub response");

    writeCache(user, repoList);
    applyGitHubData(user, repoList);
  } catch {
    showRepoError();
  }
}

if (repoGrid) fetchGitHub();
