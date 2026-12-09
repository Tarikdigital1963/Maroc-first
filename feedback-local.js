(() => {
  "use strict";

  const STORAGE_PREFIX = "mf_local_feedback_v1:";
  const style = document.createElement("style");
  style.textContent = `
    .mf-feedback{margin:26px 0;padding:20px;background:#101923;border:2px solid #d9b94f;border-radius:16px;color:#f4f7fb;text-align:center}
    .mf-feedback h2,.mf-feedback h3{margin:0 0 12px;color:#ffe08a;font-size:1.2rem}
    .mf-feedback p{margin:10px 0 0;color:#c1ccda;font-size:.9rem}
    .mf-feedback-actions{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}
    .mf-feedback button{min-width:145px;padding:11px 16px;border:2px solid #d9b94f;border-radius:11px;background:#1b2a3b;color:#fff;font:700 1rem Arial,Tahoma,sans-serif;cursor:pointer}
    .mf-feedback button:disabled{opacity:.78;cursor:default}
    .mf-feedback button[aria-pressed="true"]{background:#334c63;border-color:#ffe08a}
    .mf-feedback strong{display:inline-block;min-width:2ch;margin-inline-start:7px;color:#ffe08a}
    .mf-card-feedback{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
    .mf-card-feedback button{min-width:0;padding:7px 10px;font-size:.9rem}
    .mf-card-feedback .mf-feedback-status{flex-basis:100%;font-size:.78rem;color:#c1ccda}
    @media(max-width:520px){.mf-feedback-actions{flex-direction:column}.mf-feedback-actions button{width:100%}}
  `;
  document.head.appendChild(style);

  function read(key) {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_PREFIX + key) || "null");
      if (value && Number.isFinite(value.likes) && Number.isFinite(value.dislikes)) return value;
    } catch (_) {}
    return { likes: 0, dislikes: 0, vote: null };
  }

  function save(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function update(root, key) {
    const data = read(key);
    const like = root.querySelector('[data-mf-vote="like"]');
    const dislike = root.querySelector('[data-mf-vote="dislike"]');
    const likeCount = root.querySelector('[data-mf-count="like"]');
    const dislikeCount = root.querySelector('[data-mf-count="dislike"]');
    const status = root.querySelector("[data-mf-feedback-status]");
    if (likeCount) likeCount.textContent = data.likes;
    if (dislikeCount) dislikeCount.textContent = data.dislikes;
    [like, dislike].forEach(button => {
      if (!button) return;
      button.disabled = Boolean(data.vote);
      button.setAttribute("aria-pressed", String(data.vote === button.dataset.mfVote));
    });
    if (status) status.textContent = data.vote
      ? "Votre avis est enregistré sur cet appareil."
      : "Un seul vote par page et par navigateur. Vote enregistré sur cet appareil.";
  }

  function bind(root, key) {
    if (root.dataset.mfBound === "1") return;
    root.dataset.mfBound = "1";
    update(root, key);
    root.addEventListener("click", event => {
      const button = event.target.closest("button[data-mf-vote]");
      if (!button || !root.contains(button)) return;
      const data = read(key);
      if (data.vote) return;
      if (button.dataset.mfVote === "like") data.likes++;
      else if (button.dataset.mfVote === "dislike") data.dislikes++;
      else return;
      data.vote = button.dataset.mfVote;
      if (!save(key, data)) {
        const status = root.querySelector("[data-mf-feedback-status]");
        if (status) status.textContent = "Le navigateur ne permet pas d'enregistrer ce vote.";
        return;
      }
      update(root, key);
    });
  }

  function makeMarkup(id, heading, compact) {
    const cls = compact ? "mf-feedback mf-card-feedback" : "mf-feedback";
    return `<section class="${cls}" data-mf-feedback data-mf-key="${id}">
      <h3>${heading}</h3>
      <div class="mf-feedback-actions">
        <button type="button" data-mf-vote="like" aria-pressed="false">👍 J’aime <strong data-mf-count="like">0</strong></button>
        <button type="button" data-mf-vote="dislike" aria-pressed="false">👎 Je n’aime pas <strong data-mf-count="dislike">0</strong></button>
      </div>
      <p data-mf-feedback-status aria-live="polite">Chargement…</p>
    </section>`;
  }

  function scan(root) {
    if (!root || root.nodeType !== 1 && root !== document) return;
    if (root.matches && root.matches("[data-mf-feedback]")) {
      bind(root, root.dataset.mfKey || location.pathname);
    }
    if (root.matches && root.matches("[data-mf-card-vote]")) {
      const id = root.dataset.mfCardVote || "archive-card";
      bind(root, "article:" + id);
    }
    if (root.querySelectorAll) {
      root.querySelectorAll("[data-mf-feedback]").forEach(node => bind(node, node.dataset.mfKey || location.pathname));
      root.querySelectorAll("[data-mf-card-vote]").forEach(node => bind(node, "article:" + (node.dataset.mfCardVote || "archive-card")));
    }
  }

  scan(document);
  const observer = new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => scan(node)));
  });
  if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });

  window.MFCreateCardFeedback = function(id, heading) {
    const holder = document.createElement("div");
    holder.innerHTML = makeMarkup("article:" + id, heading || "Votre avis sur cet article", true);
    const root = holder.firstElementChild;
    root.dataset.mfCardVote = id;
    root.dataset.mfKey = "article:" + id;
    bind(root, "article:" + id);
    return root;
  };
})();