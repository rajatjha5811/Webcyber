const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
const navLinks = Array.from(nav.querySelectorAll("a"));
const scrollBar = document.getElementById("scrollBar");
const topBtn = document.getElementById("topBtn");
const revealNodes = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll(".counter");
const form = document.getElementById("applyForm");
const formNote = document.getElementById("formNote");
const loadGeneralNewsBtn = document.getElementById("loadGeneralNewsBtn");
const generalNewsGrid = document.getElementById("generalNewsGrid");
const generalNewsStatus = document.getElementById("generalNewsStatus");
const loadIamNewsBtn = document.getElementById("loadIamNewsBtn");
const iamNewsGrid = document.getElementById("iamNewsGrid");
const iamNewsStatus = document.getElementById("iamNewsStatus");
const magneticButtons = document.querySelectorAll(".magnetic");
const tiltCards = document.querySelectorAll(".tilt");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("click", (event) => {
  if (nav.contains(event.target) || menuBtn.contains(event.target)) return;
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in");
    });
  },
  { threshold: 0.12 }
);

revealNodes.forEach((node) => revealObserver.observe(node));

function runCounter(node) {
  const target = Number(node.dataset.target);
  const start = performance.now();
  const duration = 1200;
  const tick = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = Math.floor(eased * target).toString();
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (!reduceMotion) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.55 }
  );
  counters.forEach((counter) => counterObserver.observe(counter));
} else {
  counters.forEach((counter) => {
    counter.textContent = counter.dataset.target;
  });
}

let ticking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  scrollBar.style.width = `${pct}%`;
  topBtn.classList.toggle("show", window.scrollY > 420);
  updateActiveLink();
  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  },
  { passive: true }
);

topBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function updateActiveLink() {
  const ids = ["home", "services", "news", "about", "apply"];
  let active = "";
  ids.forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    if (rect.top < 150 && rect.bottom > 150) active = id;
  });

  navLinks.forEach((link) => {
    const id = link.getAttribute("href").replace("#", "");
    if (id === active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();

  const rules = [
    { id: "name", valid: (v) => v.trim().length >= 3, msg: "Enter at least 3 characters." },
    { id: "email", valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: "Enter a valid email." },
    { id: "domain", valid: (v) => v.trim().length > 0, msg: "Please select a domain." },
  ];

  let hasError = false;
  rules.forEach((rule) => {
    const input = document.getElementById(rule.id);
    if (!rule.valid(input.value)) {
      setError(input, rule.msg);
      hasError = true;
    }
  });

  if (hasError) {
    formNote.textContent = "Please fix the highlighted fields.";
    return;
  }

  formNote.textContent = "Application submitted successfully. We will contact you soon.";
  form.reset();
  clearErrors();
});

function setError(input, message) {
  const error = input.parentElement.querySelector(".error");
  if (!error) return;
  error.textContent = message;
  input.style.borderColor = "var(--danger)";
  input.setAttribute("aria-invalid", "true");
}

function clearErrors() {
  form.querySelectorAll(".error").forEach((node) => {
    node.textContent = "";
  });
  form.querySelectorAll("input, select").forEach((field) => {
    field.style.borderColor = "var(--line)";
    field.setAttribute("aria-invalid", "false");
  });
}

magneticButtons.forEach((button) => {
  if (reduceMotion) return;
  button.addEventListener("mousemove", (event) => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    button.style.transform = `translate(${x * 0.045}px, ${y * 0.045}px)`;
  });
  button.addEventListener("mouseleave", () => {
    button.style.transform = "translate(0, 0)";
  });
});

tiltCards.forEach((card) => {
  if (reduceMotion) return;
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 4.5;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -4.5;
    card.style.transform = `perspective(700px) rotateY(${x}deg) rotateX(${y}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(700px) rotateY(0deg) rotateX(0deg)";
  });
});

onScroll();

async function fetchNewsByQuery(query) {
  const res = await fetch(
    `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=20`
  );
  if (!res.ok) throw new Error("News API request failed.");
  const data = await res.json();
  return Array.isArray(data.hits) ? data.hits : [];
}

function mergeAndNormalizeHits(groups, limit = 9) {
  const map = new Map();
  groups.flat().forEach((item) => {
    const key = item.objectID || `${item.title}-${item.url}`;
    if (!key) return;
    if (!map.has(key)) map.set(key, item);
  });

  return Array.from(map.values())
    .filter((item) => item.title || item.story_title)
    .sort((a, b) => Number(b.created_at_i || 0) - Number(a.created_at_i || 0))
    .slice(0, limit);
}

async function loadNews({ button, grid, status, queries, label }) {
  if (!button || !grid || !status) return;
  button.disabled = true;
  status.textContent = `Fetching ${label}...`;

  try {
    const groups = await Promise.all(queries.map((q) => fetchNewsByQuery(q)));
    const hits = mergeAndNormalizeHits(groups, 9);

    if (!hits.length) {
      grid.innerHTML = `
        <article class="news-card">
          <h3>No stories available right now</h3>
          <p>Please try again in a few minutes.</p>
        </article>
      `;
      status.textContent = `No ${label} found right now.`;
      return;
    }

    grid.innerHTML = hits
      .map((item) => {
        const title = escapeHtml(item.title || item.story_title || "Untitled story");
        const sourceUrl = item.url || `https://news.ycombinator.com/item?id=${item.objectID}`;
        const points = Number(item.points || 0);
        const author = escapeHtml(item.author || "unknown");
        const createdAt = new Date(item.created_at || Date.now()).toLocaleDateString();
        return `
          <article class="news-card">
            <a class="news-link" href="${sourceUrl}" target="_blank" rel="noopener noreferrer">
              <h3>${title}</h3>
              <p>Click to open the full article source.</p>
              <p class="news-meta">By ${author} • ${points} points • ${createdAt}</p>
            </a>
          </article>
        `;
      })
      .join("");

    status.textContent = `Loaded ${hits.length} items. Click any card to read more.`;
  } catch (error) {
    grid.innerHTML = `
      <article class="news-card">
        <h3>Could not load live news</h3>
        <p>Check internet connection and try again.</p>
      </article>
    `;
    status.textContent = `Failed to fetch ${label}.`;
  } finally {
    button.disabled = false;
  }
}

if (loadGeneralNewsBtn) {
  loadGeneralNewsBtn.addEventListener("click", () =>
    loadNews({
      button: loadGeneralNewsBtn,
      grid: generalNewsGrid,
      status: generalNewsStatus,
      queries: ["cybersecurity", "ransomware", "data breach", "malware", "infosec"],
      label: "general cybersecurity news",
    })
  );
}

if (loadIamNewsBtn) {
  loadIamNewsBtn.addEventListener("click", () =>
    loadNews({
      button: loadIamNewsBtn,
      grid: iamNewsGrid,
      status: iamNewsStatus,
      queries: ["identity access management", "identity theft", "iam security", "access governance", "sailpoint"],
      label: "IAM and identity-theft news",
    })
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
