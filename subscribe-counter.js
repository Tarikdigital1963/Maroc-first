(() => {
  "use strict";
  const API = "https://yueiayhfbblgojwxppdm.supabase.co";
  const KEY = "sb_publishable_OsYv0zoVylW2qEFMV4bNlw_Kvwfn3e8";
  const ONCE_KEY = "maroc_first_subscribe_click_v1";
  const button = document.getElementById("mf-subscribe-button");
  const countNode = document.getElementById("mf-subscribe-count");
  const status = document.getElementById("mf-subscribe-status");
  if (!button || !countNode || !status) return;

  const headers = {
    apikey: KEY,
    Authorization: "Bearer " + KEY,
    "Content-Type": "application/json"
  };

  async function refreshCount() {
    const response = await fetch(
      API + "/rest/v1/site_subscribe_clicks?select=id",
      { method: "HEAD", headers: { ...headers, Prefer: "count=exact" }, cache: "no-store" }
    );
    if (!response.ok) throw new Error("Count unavailable");
    const range = response.headers.get("content-range") || "";
    const total = range.split("/").pop();
    if (!/^\d+$/.test(total)) throw new Error("Count unavailable");
    countNode.textContent = total;
  }

  try {
    if (localStorage.getItem(ONCE_KEY) === "1") {
      button.disabled = true;
      status.textContent = "Votre clic est déjà comptabilisé. Merci !";
    }
  } catch (_) {}

  refreshCount().catch(() => {
    status.textContent = "Le compteur sera disponible dès que la connexion sera rétablie.";
  });

  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "Enregistrement…";
    try {
      const response = await fetch(API + "/rest/v1/site_subscribe_clicks", {
        method: "POST",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({})
      });
      if (!response.ok) throw new Error("Insert failed");
      try { localStorage.setItem(ONCE_KEY, "1"); } catch (_) {}
      status.textContent = "Votre clic a été comptabilisé. Merci de soutenir Maroc First !";
      await refreshCount();
    } catch (_) {
      button.disabled = false;
      status.textContent = "Impossible d’enregistrer maintenant. Réessayez plus tard.";
    }
  });
})();