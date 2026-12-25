(() => {
  const STORAGE_KEY = "snippet_hub_data_v1";

  const CATEGORY_LABELS = {
    all: "全部片段",
    git: "Git / 终端",
    prompt: "AI Prompt",
    template: "常用模板",
  };

  function generateId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return "snip-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  const STARTER_SNIPPETS = [
    {
      id: generateId(),
      title: "Git 撤销上次提交（保留工作区修改）",
      category: "git",
      tags: ["git", "undo", "commit"],
      content: "git reset --soft HEAD~1",
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: "macOS 查看并终止占用端口的进程",
      category: "git",
      tags: ["terminal", "macos", "port"],
      content: "lsof -i :3000\n# 找到 PID 后执行：\nkill -9 <PID>",
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: "代码审查 Prompt",
      category: "prompt",
      tags: ["prompt", "review", "coding"],
      content:
        "请作为资深工程师审查以下代码，重点检查：\n1. 潜在 Bug 与边界条件\n2. 性能与安全隐患\n3. 可读性与可维护性改进建议\n请直接给出修改后的关键代码片段。",
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: "长文提炼与行动清单 Prompt",
      category: "prompt",
      tags: ["prompt", "summary"],
      content:
        "请阅读以下内容，用简洁中文输出：\n- 一句话核心结论\n- 3 到 5 个关键要点\n- 下一步可执行行动清单（按优先级排序）",
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: "每周工作周报模板",
      category: "template",
      tags: ["report", "work"],
      content:
        "【本周完成】\n- \n\n【进行中 / 风险】\n- \n\n【下周计划】\n- ",
      updatedAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      title: "Bug 反馈模板",
      category: "template",
      tags: ["bug", "qa"],
      content:
        "问题现象：\n复现步骤：\n1. \n2. \n预期结果：\n实际结果：\n环境信息（系统/浏览器版本）：",
      updatedAt: new Date().toISOString(),
    },
  ];

  function loadSnippets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return STARTER_SNIPPETS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : STARTER_SNIPPETS;
    } catch {
      return STARTER_SNIPPETS;
    }
  }

  function saveSnippets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
  }

  let snippets = loadSnippets();
  let activeCategory = "all";
  let searchQuery = "";
  let editingId = null;
  let toastTimer = null;

  // Elements
  const sidebar = document.querySelector(".sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const menuToggle = document.getElementById("menu-toggle");
  const categoryButtons = document.querySelectorAll("#category-nav .nav-item");
  const searchInput = document.getElementById("search-input");
  const categoryTitle = document.getElementById("current-category-title");
  const resultCount = document.getElementById("result-count");
  const snippetsGrid = document.getElementById("snippets-grid");
  const emptyState = document.getElementById("empty-state");
  const newSnippetBtn = document.getElementById("new-snippet-btn");
  const exportBtn = document.getElementById("export-btn");
  const importBtn = document.getElementById("import-btn");
  const importFile = document.getElementById("import-file");

  // Modal elements
  const modal = document.getElementById("snippet-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalCancelBtn = document.getElementById("modal-cancel-btn");
  const snippetForm = document.getElementById("snippet-form");
  const titleInput = document.getElementById("snippet-title");
  const categorySelect = document.getElementById("snippet-category");
  const tagsInput = document.getElementById("snippet-tags");
  const contentInput = document.getElementById("snippet-content");
  const toastEl = document.getElementById("toast");

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2000);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast("已复制到剪贴板");
    } catch {
      showToast("复制失败，请手动选择复制");
    }
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    backdrop.classList.remove("open");
  }

  function updateCounts() {
    const counts = {
      all: snippets.length,
      git: snippets.filter((s) => s.category === "git").length,
      prompt: snippets.filter((s) => s.category === "prompt").length,
      template: snippets.filter((s) => s.category === "template").length,
    };
    Object.entries(counts).forEach(([key, value]) => {
      const el = document.querySelector(`[data-count="${key}"]`);
      if (el) el.textContent = String(value);
    });
  }

  function getFilteredSnippets() {
    const q = searchQuery.trim().toLowerCase();
    return snippets.filter((s) => {
      if (activeCategory !== "all" && s.category !== activeCategory) return false;
      if (!q) return true;
      const inTitle = (s.title || "").toLowerCase().includes(q);
      const inContent = (s.content || "").toLowerCase().includes(q);
      const inTags = (s.tags || []).some((t) => t.toLowerCase().includes(q));
      return inTitle || inContent || inTags;
    });
  }

  function render() {
    updateCounts();
    categoryTitle.textContent = CATEGORY_LABELS[activeCategory] || "全部片段";

    const filtered = getFilteredSnippets();
    resultCount.textContent = `共 ${filtered.length} 条`;
    snippetsGrid.innerHTML = "";
    emptyState.classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((snippet) => {
      const card = document.createElement("article");
      card.className = "snippet-card";

      const top = document.createElement("div");
      top.className = "card-top";

      const titleGroup = document.createElement("div");
      titleGroup.className = "card-title-group";

      const title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = snippet.title;

      const catPill = document.createElement("span");
      catPill.className = "category-pill";
      catPill.textContent = CATEGORY_LABELS[snippet.category] || snippet.category;

      titleGroup.append(title, catPill);

      const copyBtn = document.createElement("button");
      copyBtn.className = "copy-btn";
      copyBtn.type = "button";
      copyBtn.textContent = "复制";
      copyBtn.addEventListener("click", () => copyText(snippet.content));

      top.append(titleGroup, copyBtn);

      const code = document.createElement("pre");
      code.className = "snippet-code";
      code.textContent = snippet.content;

      const bottom = document.createElement("div");
      bottom.className = "card-bottom";

      const tagsRow = document.createElement("div");
      tagsRow.className = "tags-row";
      (snippet.tags || []).forEach((tag) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = `#${tag}`;
        tagsRow.appendChild(span);
      });

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const editBtn = document.createElement("button");
      editBtn.className = "btn-text";
      editBtn.type = "button";
      editBtn.textContent = "编辑";
      editBtn.addEventListener("click", () => openModal(snippet));

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "btn-text danger";
      deleteBtn.type = "button";
      deleteBtn.textContent = "删除";
      deleteBtn.addEventListener("click", () => {
        if (!confirm(`确定删除片段「${snippet.title}」吗？`)) return;
        snippets = snippets.filter((item) => item.id !== snippet.id);
        saveSnippets();
        render();
        showToast("已删除片段");
      });

      actions.append(editBtn, deleteBtn);
      bottom.append(tagsRow, actions);

      card.append(top, code, bottom);
      snippetsGrid.appendChild(card);
    });
  }

  function openModal(snippet = null) {
    editingId = snippet ? snippet.id : null;
    modalTitle.textContent = snippet ? "编辑片段" : "新建片段";
    titleInput.value = snippet ? snippet.title : "";
    categorySelect.value = snippet ? snippet.category : activeCategory === "all" ? "git" : activeCategory;
    tagsInput.value = snippet ? (snippet.tags || []).join(", ") : "";
    contentInput.value = snippet ? snippet.content : "";
    modal.classList.remove("hidden");
    titleInput.focus();
  }

  function closeModal() {
    modal.classList.add("hidden");
    editingId = null;
  }

  // Events
  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      categoryButtons.forEach((b) => b.classList.toggle("active", b === btn));
      closeSidebar();
      render();
    });
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    render();
  });

  menuToggle.addEventListener("click", () => {
    sidebar.classList.add("open");
    backdrop.classList.add("open");
  });

  backdrop.addEventListener("click", closeSidebar);
  newSnippetBtn.addEventListener("click", () => openModal());
  modalCloseBtn.addEventListener("click", closeModal);
  modalCancelBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });

  snippetForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const category = categorySelect.value;
    const tags = tagsInput.value
      .split(/[,，]/)
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);
    const content = contentInput.value;

    if (!title || !content.trim()) return;

    if (editingId) {
      const target = snippets.find((s) => s.id === editingId);
      if (target) {
        target.title = title;
        target.category = category;
        target.tags = tags;
        target.content = content;
        target.updatedAt = new Date().toISOString();
      }
      showToast("已保存修改");
    } else {
      snippets.unshift({
        id: generateId(),
        title,
        category,
        tags,
        content,
        updatedAt: new Date().toISOString(),
      });
      showToast("已创建新片段");
    }

    saveSnippets();
    closeModal();
    render();
  });

  // Export JSON
  exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(snippets, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `snippet-hub-backup-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("已导出 JSON 备份");
  });

  // Import JSON
  importBtn.addEventListener("click", () => {
    importFile.value = "";
    importFile.click();
  });

  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        throw new Error("格式无效");
      }
      const valid = parsed
        .filter((item) => item && typeof item.title === "string" && typeof item.content === "string")
        .map((item) => ({
          id: typeof item.id === "string" ? item.id : generateId(),
          title: item.title,
          category: CATEGORY_LABELS[item.category] ? item.category : "template",
          tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
          content: item.content,
          updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
        }));

      if (valid.length === 0) {
        showToast("未找到可导入的有效片段");
        return;
      }

      snippets = valid;
      saveSnippets();
      render();
      showToast(`已导入 ${valid.length} 条片段`);
    } catch {
      showToast("导入失败：请检查 JSON 文件格式");
    }
  });

  // Initial render
  render();
})();
