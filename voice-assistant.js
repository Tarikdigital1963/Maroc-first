(function () {
  'use strict';
  if (document.getElementById('mf-voice-launcher')) return;
  const style = document.createElement('style');
  style.id = 'mf-voice-assistant-style';
  style.textContent = "#mf-voice-launcher{position:fixed;right:84px;top:14px;z-index:1004;width:62px;height:62px;border:3px solid #fff;border-radius:50%;background:#087b4b;color:#fff;font-size:29px;box-shadow:0 4px 18px #000b;cursor:pointer}#mf-voice-panel{position:fixed;right:14px;top:88px;z-index:1201;width:min(360px,calc(100vw - 28px));max-height:70vh;overflow:auto;padding:17px;border:2px solid #f0c65b;border-radius:16px;background:#101923;color:#f4f7fb;box-shadow:0 8px 30px #000b;font:16px/1.5 Arial,sans-serif}#mf-voice-panel[hidden]{display:none}#mf-voice-panel h2{margin:0 0 8px;color:#ffe08a;font-size:1.25rem}#mf-voice-status{min-height:3em;padding:9px;border-radius:9px;background:#182638;color:#fff}#mf-voice-panel .mf-voice-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#mf-voice-panel button{padding:10px 12px;border:1px solid #f0c65b;border-radius:9px;background:#f0c65b;color:#10151d;font-weight:700;cursor:pointer}#mf-voice-panel button.secondary{background:#26364a;color:#fff;border-color:#52647b}#mf-voice-panel button:focus,#mf-voice-launcher:focus{outline:3px solid #fff;outline-offset:3px}#mf-voice-help{font-size:.9rem;color:#c1ccda;margin:10px 0 0}@media(max-width:520px){#mf-voice-launcher{right:78px;top:12px;width:58px;height:58px;font-size:26px}#mf-voice-panel{right:10px;top:82px;width:calc(100vw - 20px)}}";
  document.head.appendChild(style);
  const launcher = document.createElement('button');
  launcher.id = 'mf-voice-launcher'; launcher.type = 'button'; launcher.textContent = '🎙️';
  launcher.setAttribute('aria-label', 'Ouvrir l’assistant vocal Maroc First');
  launcher.title = 'Assistant vocal Maroc First';
  const panel = document.createElement('section');
  panel.id = 'mf-voice-panel'; panel.hidden = true; panel.setAttribute('aria-label', 'Assistant vocal');
  panel.innerHTML = '<h2>Assistant vocal Maroc First</h2><div id="mf-voice-status" role="status" aria-live="polite">Bonjour. Je peux lire cette page, arrêter la lecture ou ouvrir une rubrique à votre demande.</div><div class="mf-voice-actions"><button type="button" id="mf-voice-listen">🎙️ Parler</button><button type="button" class="secondary" id="mf-voice-read">🔊 Lire cette page</button><button type="button" class="secondary" id="mf-voice-stop">■ Arrêter</button><button type="button" class="secondary" id="mf-voice-close">Fermer</button></div><p id="mf-voice-help">Exemples : « Lis cette page », « Ouvre les actualités », « Va à l’accueil », « Arrête la lecture ».</p>';
  document.body.append(launcher, panel);
  const status = panel.querySelector('#mf-voice-status');
  const listenButton = panel.querySelector('#mf-voice-listen');
  const readButton = panel.querySelector('#mf-voice-read');
  const stopButton = panel.querySelector('#mf-voice-stop');
  const closeButton = panel.querySelector('#mf-voice-close');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const pageLang = (document.documentElement.lang || 'fr').toLowerCase();
  const voiceLang = pageLang.startsWith('ar') ? 'ar-MA' : pageLang.startsWith('en') ? 'en-US' : 'fr-FR';
  let recognition = null;
  let speechRun = 0;
  function speechAvailable() {
    return ('speechSynthesis' in window) && typeof window.SpeechSynthesisUtterance === 'function';
  }
  function splitForSpeech(text, limit) {
    const words = text.split(/\\s+/);
    const chunks = [];
    let current = '';
    words.forEach(word => {
      if ((current + ' ' + word).trim().length > limit && current) {
        chunks.push(current.trim());
        current = word;
      } else {
        current += (current ? ' ' : '') + word;
      }
    });
    if (current.trim()) chunks.push(current.trim());
    return chunks;
  }
  function speakText(text, readingPage) {
    if (!speechAvailable()) {
      status.textContent = 'La synthèse vocale n’est pas disponible dans ce navigateur. Ouvrez le site dans Google Chrome et vérifiez le volume du téléphone.';
      return;
    }
    const chunks = splitForSpeech(text, readingPage ? 180 : 220);
    if (!chunks.length) {
      status.textContent = 'Aucun texte à lire.';
      return;
    }
    const run = ++speechRun;
    window.speechSynthesis.cancel();
    let index = 0;
    function speakNext() {
      if (run !== speechRun || index >= chunks.length) {
        if (run === speechRun) status.textContent = readingPage ? 'Lecture terminée.' : status.textContent;
        return;
      }
      const utterance = new window.SpeechSynthesisUtterance(chunks[index++]);
      utterance.lang = voiceLang;
      utterance.rate = readingPage ? 0.88 : 0.94;
      const voices = window.speechSynthesis.getVoices();
      const wanted = voiceLang.split('-')[0];
      const voice = voices.find(item => item.lang && item.lang.toLowerCase().startsWith(wanted));
      if (voice) utterance.voice = voice;
      utterance.onend = speakNext;
      utterance.onerror = event => {
        if (run !== speechRun) return;
        status.textContent = 'La lecture vocale a échoué (' + (event.error || 'erreur inconnue') + '). Vérifiez le volume et le moteur de synthèse vocale Android.';
      };
      window.speechSynthesis.speak(utterance);
    }
    if (readingPage) status.textContent = 'Lecture en cours…';
    speakNext();
  }
  function say(message) {
    status.textContent = message;
    speakText(message, false);
  }
  function stopSpeaking() {
    speechRun++;
    if (speechAvailable()) window.speechSynthesis.cancel();
    if (recognition) { try { recognition.stop(); } catch (_) {} }
    status.textContent = 'Lecture arrêtée.';
  }
  function pageText() {
    const main = document.querySelector('main') || document.body;
    const clone = main.cloneNode(true);
    clone.querySelectorAll('script,style,button,nav,form,iframe').forEach(el => el.remove());
    return (clone.innerText || clone.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 7000);
  }
  function readPage() {
    const content = pageText();
    if (!content) {
      status.textContent = 'Je ne trouve pas de texte à lire sur cette page.';
      return;
    }
    speakText(content, true);
  }
  function findSectionLink(command) {
    const links = Array.from(document.querySelectorAll('a[href]'));
    const terms = [
      { words: ['accueil', 'home'], test: a => /index\.html|#accueil|^\/Maroc-first\/?$/i.test(a.getAttribute('href') || '') },
      { words: ['actualite', 'actualités', 'news', 'flash'], test: a => /actualit|flash|news/i.test((a.innerText || '') + ' ' + a.getAttribute('href')) },
      { words: ['emploi', 'travail', 'jobs'], test: a => /emploi|job|travail/i.test((a.innerText || '') + ' ' + a.getAttribute('href')) },
      { words: ['handicap', 'inclusion', 'accessibilite', 'accessibilité'], test: a => /inclusion|handicap|accessibil/i.test((a.innerText || '') + ' ' + a.getAttribute('href')) },
      { words: ['sport', 'sports'], test: a => /sport/i.test((a.innerText || '') + ' ' + a.getAttribute('href')) },
      { words: ['maroc'], test: a => /maroc\.html|rubrique.?maroc/i.test((a.innerText || '') + ' ' + a.getAttribute('href')) },
      { words: ['culture'], test: a => /culture/i.test((a.innerText || '') + ' ' + a.getAttribute('href')) }
    ];
    const group = terms.find(item => item.words.some(word => command.includes(word)));
    return group ? links.find(group.test) : null;
  }
  function handleCommand(raw) {
    const command = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    status.textContent = 'Vous avez dit : « ' + raw + ' »';
    if (/(arrete|stop|silence|tais-toi)/.test(command)) { stopSpeaking(); return; }
    if (/(lis|lecture|lire|raconte|presente cette page)/.test(command)) { readPage(); return; }
    const link = findSectionLink(command);
    if (link) { say('Je vous ouvre cette rubrique.'); window.setTimeout(() => { window.location.href = link.href; }, 500); return; }
    say('Je peux lire la page, arrêter la lecture et ouvrir les rubriques disponibles dans le menu. Les réponses libres par intelligence artificielle ne sont pas encore connectées.');
  }
  launcher.addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) status.textContent = 'Assistant prêt. Appuyez sur Parler ou sur Lire cette page.'; });
  closeButton.addEventListener('click', () => { stopSpeaking(); panel.hidden = true; });
  readButton.addEventListener('click', readPage); stopButton.addEventListener('click', stopSpeaking);
  listenButton.addEventListener('click', () => {
    if (!SpeechRecognition) { say('La reconnaissance vocale n’est pas disponible dans ce navigateur. Essayez Chrome sur Android et autorisez le microphone.'); return; }
    if (!recognition) {
      recognition = new SpeechRecognition(); recognition.lang = voiceLang; recognition.interimResults = false; recognition.maxAlternatives = 1;
      recognition.onresult = event => handleCommand(event.results[0][0].transcript);
      recognition.onerror = event => { status.textContent = event.error === 'not-allowed' ? 'Accès au microphone refusé. Autorisez le microphone dans les paramètres du navigateur.' : 'Reconnaissance vocale indisponible : ' + event.error; };
      recognition.onend = () => { listenButton.disabled = false; listenButton.textContent = '🎙️ Parler'; };
    }
    try { listenButton.disabled = true; listenButton.textContent = 'Écoute…'; status.textContent = 'Je vous écoute. Parlez maintenant.'; recognition.start(); }
    catch (_) { listenButton.disabled = false; listenButton.textContent = '🎙️ Parler'; status.textContent = 'Le microphone est déjà en cours d’utilisation. Réessayez dans un instant.'; }
  });
})();