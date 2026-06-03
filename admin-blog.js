const STORAGE_KEY = "WEBCYBER_ADMIN_BLOG_V1";
const SESSION_KEY = "WEBCYBER_ADMIN_OK_V1";
const ADMIN_PASSWORD = "webcyber@admin"; // change this value for your own password

const adminLogin = document.getElementById("adminLogin");
const adminPanel = document.getElementById("adminPanel");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminPassword = document.getElementById("adminPassword");
const adminLoginStatus = document.getElementById("adminLoginStatus");

const adminPostForm = document.getElementById("adminPostForm");
const adminTitle = document.getElementById("adminTitle");
const adminAuthor = document.getElementById("adminAuthor");
const adminSummary = document.getElementById("adminSummary");
const adminImageUrl = document.getElementById("adminImageUrl");
const adminImageFile = document.getElementById("adminImageFile");
const adminEditor = document.getElementById("adminEditor");
const editorHeading = document.getElementById("editorHeading");
const editorColor = document.getElementById("editorColor");
const editorHighlight = document.getElementById("editorHighlight");
const editorImageBtn = document.getElementById("editorImageBtn");
const editorInlineImage = document.getElementById("editorInlineImage");
const editorButtons = document.querySelectorAll(".editor-btn[data-cmd]");
const adminAttachmentLabel = document.getElementById("adminAttachmentLabel");
const adminAttachmentUrl = document.getElementById("adminAttachmentUrl");
const adminSubmitBtn = document.getElementById("adminSubmitBtn");
const adminResetBtn = document.getElementById("adminResetBtn");
const adminPostStatus = document.getElementById("adminPostStatus");
const adminPosts = document.getElementById("adminPosts");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");

let editingId = "";

function readPosts() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function uid() {
  return `post_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === "true";
}

function setLoggedIn(state) {
  sessionStorage.setItem(SESSION_KEY, state ? "true" : "false");
}

function defaultEditorTemplate() {
  return `
    <h2>Overview</h2>
    <p>Write the article overview here.</p>
    <h3>Sub Title</h3>
    <p>Add the detailed explanation here.</p>
  `;
}

function toggleAdminUi() {
  const loggedIn = isLoggedIn();
  adminLogin.hidden = loggedIn;
  adminPanel.hidden = !loggedIn;
  if (loggedIn) {
    renderAdminPosts();
    if (!adminEditor.innerHTML.trim()) adminEditor.innerHTML = defaultEditorTemplate();
    setTimeout(() => adminEditor.focus(), 30);
  }
}

function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Unable to read selected file."));
    reader.readAsDataURL(file);
  });
}

function resetForm() {
  editingId = "";
  adminPostForm.reset();
  adminAuthor.value = "WebCyber Admin";
  adminEditor.innerHTML = defaultEditorTemplate();
  adminSubmitBtn.textContent = "Publish Article";
}

function renderAdminPosts() {
  const posts = readPosts().sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

  if (!posts.length) {
    adminPosts.innerHTML = `
      <article class="blog-empty">
        <h3>No posts published</h3>
        <p>Create your first blog post using the form above.</p>
      </article>
    `;
    return;
  }

  adminPosts.innerHTML = posts
    .map(
      (post) => `
        <article class="post-card admin-post-card" data-id="${esc(post.id)}">
          <h3>${esc(post.title)}</h3>
          <p class="post-meta">${esc(post.author || "WebCyber Admin")}</p>
          <p class="post-body">${esc(post.summary || "")}</p>
          <div class="admin-actions">
            <button class="btn" type="button" data-action="edit" data-id="${esc(post.id)}">Edit</button>
            <button class="btn" type="button" data-action="delete" data-id="${esc(post.id)}">Delete</button>
            <a class="btn btn-primary" href="blog-detail.html?id=${encodeURIComponent(post.id)}" target="_blank" rel="noopener noreferrer">Preview</a>
          </div>
        </article>
      `
    )
    .join("");
}

adminLoginForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = adminPassword.value.trim();
  if (value !== ADMIN_PASSWORD) {
    adminLoginStatus.textContent = "Invalid password.";
    return;
  }
  setLoggedIn(true);
  adminPassword.value = "";
  adminLoginStatus.textContent = "";
  toggleAdminUi();
});

adminPostForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = adminTitle.value.trim();
  const author = adminAuthor.value.trim();
  const summary = adminSummary.value.trim();
  const content = adminEditor.innerHTML.trim();
  const attachmentLabel = adminAttachmentLabel.value.trim();
  const attachmentUrl = adminAttachmentUrl.value.trim();
  const imageUrl = adminImageUrl.value.trim();
  const selectedFile = adminImageFile.files && adminImageFile.files[0];

  if (!title || !author || !summary || !content) {
    adminPostStatus.textContent = "Please fill required fields.";
    return;
  }

  const fileDataUrl = await toDataUrl(selectedFile).catch(() => "");
  const coverImage = fileDataUrl || imageUrl;
  const posts = readPosts();

  if (editingId) {
    const idx = posts.findIndex((post) => post.id === editingId);
    if (idx >= 0) {
      posts[idx] = {
        ...posts[idx],
        title,
        author,
        summary,
        content,
        coverImage: coverImage || posts[idx].coverImage || "",
        attachmentLabel,
        attachmentUrl,
        updatedAt: Date.now(),
      };
      adminPostStatus.textContent = "Article updated.";
    }
  } else {
    posts.push({
      id: uid(),
      title,
      author,
      summary,
      content,
      coverImage,
      attachmentLabel,
      attachmentUrl,
      createdAt: Date.now(),
    });
    adminPostStatus.textContent = "Article published.";
  }

  writePosts(posts);
  resetForm();
  renderAdminPosts();
});

adminResetBtn?.addEventListener("click", () => {
  resetForm();
  adminPostStatus.textContent = "Form reset.";
});

adminLogoutBtn?.addEventListener("click", () => {
  setLoggedIn(false);
  toggleAdminUi();
});

adminPosts?.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const action = btn.getAttribute("data-action");
  const id = btn.getAttribute("data-id");
  if (!id) return;

  const posts = readPosts();
  const idx = posts.findIndex((post) => post.id === id);
  if (idx < 0) return;

  if (action === "delete") {
    const ok = window.confirm("Delete this article?");
    if (!ok) return;
    posts.splice(idx, 1);
    writePosts(posts);
    renderAdminPosts();
    adminPostStatus.textContent = "Article deleted.";
    if (editingId === id) resetForm();
    return;
  }

  if (action === "edit") {
    const post = posts[idx];
    editingId = post.id;
    adminTitle.value = post.title || "";
    adminAuthor.value = post.author || "WebCyber Admin";
    adminSummary.value = post.summary || "";
    adminImageUrl.value = post.coverImage && !post.coverImage.startsWith("data:") ? post.coverImage : "";
    adminEditor.innerHTML = post.content || defaultEditorTemplate();
    adminAttachmentLabel.value = post.attachmentLabel || "";
    adminAttachmentUrl.value = post.attachmentUrl || "";
    adminSubmitBtn.textContent = "Update Article";
    adminPostStatus.textContent = "Editing selected article.";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

editorButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const cmd = btn.getAttribute("data-cmd");
    if (!cmd) return;
    adminEditor.focus();
    document.execCommand(cmd, false);
  });
});

editorHeading?.addEventListener("change", () => {
  const level = editorHeading.value || "p";
  adminEditor.focus();
  document.execCommand("formatBlock", false, level.toUpperCase());
});

editorColor?.addEventListener("input", () => {
  adminEditor.focus();
  document.execCommand("styleWithCSS", false, true);
  document.execCommand("foreColor", false, editorColor.value);
});

editorHighlight?.addEventListener("input", () => {
  adminEditor.focus();
  document.execCommand("styleWithCSS", false, true);
  document.execCommand("hiliteColor", false, editorHighlight.value);
});

editorImageBtn?.addEventListener("click", () => {
  editorInlineImage?.click();
});

editorInlineImage?.addEventListener("change", async () => {
  const file = editorInlineImage.files && editorInlineImage.files[0];
  if (!file) return;
  const dataUrl = await toDataUrl(file).catch(() => "");
  if (!dataUrl) return;
  adminEditor.focus();
  document.execCommand("insertImage", false, dataUrl);
  editorInlineImage.value = "";
});

toggleAdminUi();
