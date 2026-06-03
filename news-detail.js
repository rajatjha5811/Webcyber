const params = new URLSearchParams(window.location.search);
const id = params.get("id") || "";
const title = params.get("title") || "Untitled story";
const author = params.get("author") || "unknown";
const points = params.get("points") || "0";
const date = params.get("date") || "";
const source = params.get("source") || "https://news.ycombinator.com";

const newsTitle = document.getElementById("newsTitle");
const newsMeta = document.getElementById("newsMeta");
const newsBody = document.getElementById("newsBody");
const newsComments = document.getElementById("newsComments");
const sourceLink = document.getElementById("sourceLink");
let fullArticleBlocks = [];
let isExpanded = false;
const COLLAPSED_BLOCKS = 12;

newsTitle.textContent = title;
newsMeta.textContent = `By ${author} • ${points} points${date ? ` • ${date}` : ""}`;
sourceLink.href = source;

async function loadItemDetails() {
  if (!id) {
    newsBody.innerHTML = `<p>This item has limited metadata. Trying to fetch full source content...</p>`;
    await loadFullArticle();
    newsComments.innerHTML = `<p class="muted-text">No comment thread found for this item.</p>`;
    return;
  }

  try {
    const res = await fetch(`https://hn.algolia.com/api/v1/items/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("Failed to fetch item details.");
    const data = await res.json();

    const text = sanitizeHtml(data.text || data.story_text || "");
    if (text) {
      newsBody.innerHTML = `<div>${text}</div>`;
    } else {
      newsBody.innerHTML = `<p>No inline text found from feed. Loading full source content...</p>`;
    }

    await loadFullArticle(!text);

    const comments = Array.isArray(data.children) ? data.children : [];
    const topComments = comments
      .filter((item) => item && item.text)
      .slice(0, 5)
      .map((item) => {
        const cAuthor = escapeHtml(item.author || "anonymous");
        const cText = sanitizeHtml(item.text || "");
        return `<article class="comment"><h4>${cAuthor}</h4><div>${cText}</div></article>`;
      })
      .join("");

    newsComments.innerHTML =
      topComments || `<p class="muted-text">No discussion comments available for this story.</p>`;
  } catch (error) {
    await loadFullArticle(true);
    newsComments.innerHTML = `<p class="muted-text">Comments unavailable.</p>`;
  }
}

async function loadFullArticle(forceReplace = false) {
  if (!source) {
    if (forceReplace) {
      newsBody.innerHTML = `<p>Full article source is unavailable for this story.</p>`;
    }
    return;
  }

  try {
    const readerUrl = `https://r.jina.ai/http://${source.replace(/^https?:\/\//i, "")}`;
    const res = await fetch(readerUrl);
    if (!res.ok) throw new Error("Could not fetch article text.");
    const raw = await res.text();
    const cleaned = cleanReaderText(raw);

    if (!cleaned || cleaned.length < 200) {
      if (forceReplace) {
        newsBody.innerHTML = `<p>Full article text is not available from this source. Use "Open Original Source".</p>`;
      }
      return;
    }

    if (forceReplace) {
      newsBody.innerHTML = formatPlainArticle(cleaned);
      bindArticleToggle();
    } else {
      newsBody.innerHTML += formatPlainArticle(cleaned, true);
      bindArticleToggle();
    }
  } catch (error) {
    if (forceReplace) {
      newsBody.innerHTML = `<p>Could not load full article text here. Use "Open Original Source".</p>`;
    }
  }
}

function cleanReaderText(text) {
  let content = String(text || "").trim();
  content = content.replace(/^Title:\s.*$/im, "");
  content = content.replace(/^URL Source:\s.*$/im, "");
  content = content.replace(/^Markdown Content:\s*/im, "");
  content = content.replace(/\n{3,}/g, "\n\n").trim();
  return content;
}

function formatPlainArticle(text, withSeparator = false) {
  const blocks = text
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .slice(0, 80);
  fullArticleBlocks = blocks;
  return buildArticleHtml(withSeparator);
}

function buildArticleHtml(withSeparator = false) {
  const showAll = isExpanded || fullArticleBlocks.length <= COLLAPSED_BLOCKS;
  const visibleBlocks = showAll ? fullArticleBlocks : fullArticleBlocks.slice(0, COLLAPSED_BLOCKS);
  const html = visibleBlocks.map((chunk) => `<p>${escapeHtml(chunk)}</p>`).join("");
  const needsToggle = fullArticleBlocks.length > COLLAPSED_BLOCKS;
  const toggleButton = needsToggle
    ? `<button id="toggleArticleBtn" class="btn article-toggle" type="button">${showAll ? "Read Less" : "Read More"}</button>`
    : "";
  const prefix = withSeparator ? "<hr />" : "";
  return `${prefix}${html}${toggleButton}`;
}

function bindArticleToggle() {
  const toggleBtn = document.getElementById("toggleArticleBtn");
  if (!toggleBtn) return;
  toggleBtn.addEventListener("click", () => {
    isExpanded = !isExpanded;
    const currentHr = newsBody.querySelector("hr");
    const withSeparator = Boolean(currentHr);
    newsBody.innerHTML = buildArticleHtml(withSeparator);
    bindArticleToggle();
  });
}

function sanitizeHtml(value) {
  // HN comments include safe HTML tags; strip scripts and inline event handlers.
  return String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/ on\w+="[^"]*"/gi, "")
    .replace(/ on\w+='[^']*'/gi, "");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

loadItemDetails();
