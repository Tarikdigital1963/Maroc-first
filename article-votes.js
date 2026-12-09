(() => {
  "use strict";

  const SUPABASE_URL = "https://yueiayhfbblgojwxppdm.supabase.co";
  const SUPABASE_KEY = "sb_publishable_OsYv0zoVylW2qEFMV4bNlw_Kvwfn3e8";
  const STORAGE_KEY = "maroc_first_vote_visitor_v1";

  function getVisitorId() {
    try {
      let id = localStorage.getItem(STORAGE_KEY);
      if (!id) {
        id = (window.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
              const r = Math.random() * 16 | 0;
              return (c === "x" ? r : (r & 3 | 8)).toString(16);
            });
        localStorage.setItem(STORAGE_KEY, id);
      }
      return id;
    } catch (_) {
      return (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0;
            return (c === "x" ? r : (r & 3 | 8)).toString(16);
          });
    }
  }

  const visitorId = getVisitorId();
  const headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": "Bearer " + SUPABASE_KEY
  };

  function setStatus(root, message) {
    const status = root.querySelector("[data-vote-status]");
    if (status) status.textContent = message;
  }

  function render(root, rows) {
    const counts = { like: 0, dislike: 0 };
    let ownVote = null;

    rows.forEach(row => {
      if (row.vote === "like" || row.vote === "dislike") counts[row.vote]++;
      if (row.voter_id === visitorId) ownVote = row.vote;
    });

    ["like", "dislike"].forEach(type => {
      const count = root.querySelector('[data-count="' + type + '"]');
      if (count) count.textContent = String(counts[type]);
      const button = root.querySelector('[data-vote="' + type + '"]');
      if (button) {
        button.disabled = Boolean(ownVote);
        button.setAttribute("aria-pressed", String(ownVote === type));
      }
    });

    setStatus(root, ownVote
      ? "تم تسجيل تصويتك على هذا المحتوى."
      : "يمكنك التصويت مرة واحدة على هذا المحتوى.");
  }

  async function loadVotes(slug) {
    const url = SUPABASE_URL + "/rest/v1/article_votes?select=voter_id,vote&article_slug=eq." + encodeURIComponent(slug);
    const response = await fetch(url, {
      method: "GET",
      headers: { ...headers, "Cache-Control": "no-cache" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  }

  async function castVote(root, slug, type, rows) {
    const buttons = root.querySelectorAll("button[data-vote]");
    buttons.forEach(button => button.disabled = true);

    const response = await fetch(SUPABASE_URL + "/rest/v1/article_votes", {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        article_slug: slug,
        voter_id: visitorId,
        vote: type
      })
    });

    if (response.status === 201 || response.status === 204) {
      rows.push({ voter_id: visitorId, vote: type });
      render(root, rows);
      return;
    }

    if (response.status === 409 || response.status === 400) {
      const refreshed = await loadVotes(slug);
      render(root, refreshed);
      setStatus(root, "سبق أن صوّت من هذا المتصفح على هذا المحتوى.");
      return;
    }

    const detail = await response.text();
    throw new Error("HTTP " + response.status + " " + detail.slice(0, 180));
  }

  function bindVoteRoot(root) {
    if (!root || root.dataset.voteBound === "1") return;
    const slug = (root.getAttribute("data-article-votes") || "").trim();
    if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(slug)) return;
    root.dataset.voteBound = "1";

    let rows = [];
    loadVotes(slug)
      .then(data => {
        rows = data;
        render(root, rows);
      })
      .catch(() => setStatus(root, "تعذر تحميل التصويت حالياً. أعد تحميل الصفحة لاحقاً."));

    root.querySelectorAll("button[data-vote]").forEach(button => {
      button.addEventListener("click", async () => {
        if (button.disabled) return;
        const type = button.getAttribute("data-vote");
        try {
          await castVote(root, slug, type, rows);
        } catch (_) {
          root.querySelectorAll("button[data-vote]").forEach(item => item.disabled = false);
          setStatus(root, "لم يتم تسجيل التصويت. تحقق من الاتصال ثم أعد المحاولة.");
        }
      });
    });
  }

  function scanVoteRoots(node) {
    if (!node) return;
    if (node.nodeType === 1 && node.matches("[data-article-votes]")) bindVoteRoot(node);
    if (node.querySelectorAll) node.querySelectorAll("[data-article-votes]").forEach(bindVoteRoot);
  }

  scanVoteRoots(document);
  const observer = new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(scanVoteRoots));
  });
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();