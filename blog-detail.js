const STORAGE_KEY = "WEBCYBER_ADMIN_BLOG_V1";
const articleDetail = document.getElementById("articleDetail");
const params = new URLSearchParams(window.location.search);
const id = params.get("id") || "";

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

function cleanAdminHtml(value) {
  return String(value || "")
    .replace(/<script[\\s\\S]*?>[\\s\\S]*?<\\/script>/gi, "")
    .replace(/ on\\w+=\"[^\"]*\"/gi, "")
    .replace(/ on\\w+='[^']*'/gi, "");
}

function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return "";
  }
}

const post = readPosts().find((item) => item.id === id);

if (!post) {
  articleDetail.innerHTML = `
    <div class="blog-empty">
      <h1>Article not found</h1>
      <p>The requested article is unavailable.</p>
      <a class="btn" href="blog.html">Back to Blog</a>
    </div>
  `;
} else {
  const image = post.coverImage ? `<img class="article-hero-image" src="${esc(post.coverImage)}" alt="${esc(post.title)}" loading="lazy" />` : "";
  const attachment = post.attachmentUrl
    ? `<a class="btn" href="${esc(post.attachmentUrl)}" target="_blank" rel="noopener noreferrer">${esc(post.attachmentLabel || "Open Attachment")}</a>`
    : "";

  articleDetail.innerHTML = `
    ${image}
    <h1>${esc(post.title)}</h1>
    <p class="post-meta">${esc(post.author || "WebCyber Admin")} • ${formatDate(post.createdAt)}</p>
    <div class="article-content">${cleanAdminHtml(post.content)}</div>
    <div class="service-actions">
      <a class="btn btn-primary" href="blog.html">Back to Blog</a>
      ${attachment}
    </div>
  `;
}
