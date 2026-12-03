/* Maroc First - assistant vocal autonome
 * Module isolé : aucun fichier existant n'est modifié.
 * Activation ultérieure : ajouter <script src="assistant-vocal.js" defer></script>
 * dans la page, après validation. Aucune API payante, aucun envoi audio à un serveur.
 */
(function () {
  "use strict";
  if (window.__marocFirstVoiceAssistantLoaded) return;
  window.__marocFirstVoiceAssistantLoaded = true;

  const labels = {
    fr: { button: "Assistant vocal", title: "Bienvenue sur Maroc First", hint: "Posez une question ou utilisez le microphone.", placeholder: "Écrivez votre question…", listen: "🎙 Parler", stop: "■ Arrêter", send: "Envoyer", voice: "Lire la réponse", close: "Fermer", unsupported: "La reconnaissance vocale n'est pas disponible dans ce navigateur. Vous pouvez écrire votre question.", listening: "Je vous écoute…", fallback: "Je n'ai pas trouvé cette information dans ma présentation. Consultez les rubriques du journal pour en savoir plus." },
    en: { button: "Voice assistant", title: "Welcome to Maroc First", hint: "Ask a question or use the microphone.", placeholder: "Type your question…", listen: "🎙 Speak", stop: "■ Stop", send: "Send", voice: "Read answer", close: "Close", unsupported: "Speech recognition is not available in this browser. You can type your question.", listening: "Listening…", fallback: "I could not find that information in my introduction. Please explore the newspaper sections." },
    ar: { button: "المساعد الصوتي", title: "مرحباً بكم في Maroc First", hint: "اطرح سؤالاً أو استخدم الميكروفون.", placeholder: "اكتب سؤالك…", listen: "🎙 تحدث", stop: "■ إيقاف", send: "إرسال", voice: "اقرأ الإجابة", close: "إغلاق", unsupported: "التعرف على الصوت غير متاح في هذا المتصفح. يمكنك كتابة سؤالك.", listening: "أنا أستمع…", fallback: "لم أجد هذه المعلومة في التعريف. يرجى تصفح أقسام الجريدة." }
  };
  const answers = {
    fr: [
      [/maroc first|marocfirst|journal|journal numérique|c'est quoi|présente/i, "Maroc First est un journal numérique consacré à l'actualité du Maroc et du monde. Il propose des contenus sur la société, l'économie, le sport, la culture, l'emploi et l'inclusion."],
      [/rubrique|section|catégorie|contenu|actualités|actualité/i, "Vous pouvez explorer les rubriques du journal : Maroc, international, économie, société, sport, culture, emploi, immobilier et handicap et inclusion."],
      [/arabe|anglais|langue|trilingue|traduction/i, "Maroc First propose une navigation et des contenus en français, en arabe et en anglais, selon les articles disponibles."],
      [/handicap|inclusion|aveugle|malvoyant|accessibilité/i, "La rubrique Handicap et inclusion met en lumière l'accessibilité, l'autonomie et la participation des personnes en situation de handicap."],
      [/emploi|travail|recrutement|offre/i, "La rubrique Emploi rassemble des informations et des pistes liées au travail et aux opportunités professionnelles."],
      [/contact|écrire|contacter/i, "Pour contacter l'équipe, consultez les informations de contact et les moyens de communication publiés sur le site Maroc First."]
    ],
    en: [
      [/what is|maroc first|newspaper|journal|about/i, "Maroc First is a digital newspaper covering news from Morocco and around the world, including society, economy, sports, culture, jobs and inclusion."],
      [/section|category|content|news/i, "Explore the newspaper sections: Morocco, international news, economy, society, sports, culture, jobs, real estate, and disability and inclusion."],
      [/language|arabic|french|english/i, "Maroc First offers French, Arabic and English navigation and content where available."],
      [/disability|inclusion|accessibility|blind/i, "The Disability and Inclusion section highlights accessibility, independence and participation."],
      [/job|work|employment/i, "The Jobs section shares information and leads related to employment and professional opportunities."],
      [/contact|email|reach/i, "Please consult the contact information published on the Maroc First website."]
    ],
    ar: [
      [/ما هو|مروك|المغرب|الجريدة|تعريف/i, "Maroc First جريدة رقمية تهتم بأخبار المغرب والعالم، وتشمل المجتمع والاقتصاد والرياضة والثقافة والعمل والإدماج."],
      [/قسم|أقسام|الأخبار|محتوى/i, "يمكنكم تصفح أقسام المغرب والأخبار الدولية والاقتصاد والمجتمع والرياضة والثقافة والعمل والعقار والإعاقة والإدماج."],
      [/لغة|العربية|الفرنسية|الإنجليزية/i, "توفر Maroc First واجهة ومحتويات باللغات الفرنسية والعربية والإنجليزية حسب توفر المقالات."],
      [/إعاقة|إدماج|مكفوف|بصر|ولوجيات/i, "يهتم قسم الإعاقة والإدماج بإمكانية الولوج والاستقلالية ومشاركة الأشخاص في وضعية إعاقة."],
      [/عمل|وظيفة|شغل|توظيف/i, "يقدم قسم العمل معلومات وفرصاً وإرشادات مرتبطة بالتشغيل."]
    ]
  };

  const style = document.createElement("style");
  style.textContent = `
    #mf-voice-launch{position:fixed;right:18px;bottom:92px;z-index:2147483000;min-height:58px;padding:12px 17px;border:3px solid #fff;border-radius:999px;background:#087b4b;color:#fff;font:700 17px Arial,sans-serif;box-shadow:0 4px 18px #0009;cursor:pointer}
    #mf-voice-panel{position:fixed;right:14px;bottom:160px;z-index:2147483001;width:min(390px,calc(100vw - 28px));max-height:min(70vh,620px);overflow:auto;padding:18px;border:2px solid #f0c65b;border-radius:18px;background:#101923;color:#f4f7fb;font:17px/1.5 Arial,sans-serif;box-shadow:0 8px 32px #000c}
    #mf-voice-panel[hidden]{display:none}
    #mf-voice-panel h2{margin:0 0 8px;color:#ffe08a;font-size:1.35rem}
    #mf-voice-panel p{margin:8px 0}
    #mf-voice-panel select,#mf-voice-panel input{width:100%;min-height:48px;margin:7px 0;padding:10px;border:1px solid #66758a;border-radius:9px;background:#0b1119;color:#fff;font:inherit}
    #mf-voice-panel button{min-height:48px;margin:5px 5px 5px 0;padding:9px 13px;border:1px solid #f0c65b;border-radius:9px;background:#f0c65b;color:#10151d;font:700 16px Arial,sans-serif;cursor:pointer}
    #mf-voice-panel button.secondary{background:#26364a;color:#fff;border-color:#66758a}
    #mf-voice-answer{min-height:70px;margin:12px 0;padding:12px;border-radius:10px;background:#1b2938;white-space:pre-wrap}
    #mf-voice-status{color:#ffe08a;font-size:.95rem}
    @media(max-width:520px){#mf-voice-launch{right:12px;bottom:82px;max-width:calc(100vw - 24px);font-size:15px}#mf-voice-panel{right:10px;bottom:148px;width:calc(100vw - 20px)}}
  `;
  document.head.appendChild(style);

  const launch = document.createElement("button");
  launch.id = "mf-voice-launch";
  launch.type = "button";
  launch.textContent = "🎙 Assistant vocal";
  launch.setAttribute("aria-haspopup", "dialog");
  launch.setAttribute("aria-expanded", "false");

  const panel = document.createElement("section");
  panel.id = "mf-voice-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "mf-voice-title");
  panel.innerHTML = `
    <h2 id="mf-voice-title">Bienvenue sur Maroc First</h2>
    <p id="mf-voice-hint">Posez une question ou utilisez le microphone.</p>
    <label for="mf-voice-language">Langue / Language / اللغة</label>
    <select id="mf-voice-language"><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select>
    <input id="mf-voice-question" type="text" autocomplete="off" />
    <div><button id="mf-voice-listen" type="button">🎙 Parler</button><button id="mf-voice-send" type="button">Envoyer</button><button id="mf-voice-close" class="secondary" type="button">Fermer</button></div>
    <div id="mf-voice-status" aria-live="polite"></div>
    <div id="mf-voice-answer" aria-live="polite"></div>
    <button id="mf-voice-speak" class="secondary" type="button">🔊 Lire la réponse</button>
    <p><small>Version gratuite de démonstration. Le module ne conserve pas d'enregistrement. Selon le navigateur, la reconnaissance vocale peut être traitée par un service du navigateur. Les réponses sont limitées aux informations générales du journal.</small></p>
  `;
  document.body.append(launch, panel);

  const $ = id => document.getElementById(id);
  const lang = $("mf-voice-language");
  const question = $("mf-voice-question");
  const answer = $("mf-voice-answer");
  const status = $("mf-voice-status");
  const listen = $("mf-voice-listen");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let latestAnswer = "";

  function setLanguage() {
    const t = labels[lang.value];
    $("mf-voice-title").textContent = t.title;
    $("mf-voice-hint").textContent = t.hint;
    question.placeholder = t.placeholder;
    listen.textContent = t.listen;
    $("mf-voice-send").textContent = t.send;
    $("mf-voice-close").textContent = t.close;
    $("mf-voice-speak").textContent = "🔊 " + t.voice;
    status.textContent = "";
    if (recognition) recognition.lang = lang.value === "ar" ? "ar-MA" : lang.value === "en" ? "en-US" : "fr-FR";
  }
  function respond(raw) {
    const key = lang.value;
    const text = (raw || "").trim();
    if (!text) return;
    const match = (answers[key] || answers.fr).find(item => item[0].test(text));
    latestAnswer = match ? match[1] : labels[key].fallback;
    answer.textContent = latestAnswer;
    status.textContent = "";
  }
  launch.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    launch.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) question.focus();
    else if (recognition) recognition.stop();
  });
  $("mf-voice-close").addEventListener("click", () => {
    panel.hidden = true;
    launch.setAttribute("aria-expanded", "false");
    if (recognition) recognition.stop();
    launch.focus();
  });
  lang.addEventListener("change", setLanguage);
  $("mf-voice-send").addEventListener("click", () => respond(question.value));
  question.addEventListener("keydown", event => { if (event.key === "Enter") respond(question.value); });
  $("mf-voice-speak").addEventListener("click", () => {
    if (!latestAnswer || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(latestAnswer);
    utterance.lang = lang.value === "ar" ? "ar-MA" : lang.value === "en" ? "en-US" : "fr-FR";
    window.speechSynthesis.speak(utterance);
  });
  listen.addEventListener("click", () => {
    if (!SpeechRecognition) {
      status.textContent = labels[lang.value].unsupported;
      return;
    }
    if (recognition) { recognition.stop(); return; }
    recognition = new SpeechRecognition();
    recognition.lang = lang.value === "ar" ? "ar-MA" : lang.value === "en" ? "en-US" : "fr-FR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { status.textContent = labels[lang.value].listening; listen.textContent = labels[lang.value].stop; };
    recognition.onresult = event => { question.value = event.results[0][0].transcript; respond(question.value); };
    recognition.onerror = () => { status.textContent = labels[lang.value].unsupported; };
    recognition.onend = () => { recognition = null; listen.textContent = labels[lang.value].listen; };
    recognition.start();
  });
  setLanguage();
})();
