const STORAGE_KEY = "WEBCYBER_ADMIN_BLOG_V1";
const articlePosts = document.getElementById("articlePosts");

function readPosts() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function render() {
  const posts = readPosts().sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

  if (!posts.length) {
    articlePosts.innerHTML = `
      <article class="blog-empty">
        <h3>No blog articles yet</h3>
        <p>Admin can publish from the Admin Publish page.</p>
      </article>
    `;
    return;
  }

  articlePosts.innerHTML = posts
    .map((post) => {
      const image = post.coverImage ? `<img class="article-thumb" src="${esc(post.coverImage)}" alt="${esc(post.title)}" loading="lazy" />` : "";
      return `
        <article class="article-card">
          ${image}
          <h3>${esc(post.title)}</h3>
          <p class="post-meta">${esc(post.author || "WebCyber Admin")} • ${formatDate(post.createdAt)}</p>
          <p class="post-body">${esc(post.summary || "")}</p>
          <a class="btn btn-primary" href="blog-detail.html?id=${encodeURIComponent(post.id)}">Read Article</a>
        </article>
      `;
    })
    .join("");
}

render();
