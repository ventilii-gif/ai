/* =============================================================
   Imparare l'AI con Claude — Logica dell'applicazione
   -------------------------------------------------------------
   Single Page Application in JavaScript vanilla. Nessuna libreria,
   nessuna API esterna. Tutto gira in locale nel browser.

   Sezioni:
     1. Stato e localStorage
     2. Utilità (DOM, annunci, toast, clipboard, download)
     3. Logica del progresso, badge ed errori
     4. Laboratorio Prompt (analisi a regole)
     5. Componenti (Header, ProgressTracker, ModuleCard, ...)
     6. Viste (Dashboard, Moduli, Lezione, Laboratorio, Riepilogo)
     7. Router e avvio
   ============================================================= */

(function () {
  "use strict";

  /* ===========================================================
     1. STATO E LOCALSTORAGE
     =========================================================== */

  const STORAGE_KEY = "imparare-ai-con-claude:v1";

  function defaultState() {
    return {
      quizAnswers: {}, // { moduleId: { qIndex: selectedIndex } }
      completed: {}, // { moduleId: { correct, total, date } }
      errorsByTopic: {}, // { topic: count }
      practiceNotes: {}, // { moduleId: testo }
      labUsed: false, // ha provato il laboratorio?
      userName: "" // nome per l'attestato (resta solo qui, in locale)
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      // Se il localStorage non è disponibile o è corrotto, si parte puliti.
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Modalità privata o storage pieno: l'app continua comunque a funzionare,
      // semplicemente senza salvare i progressi.
    }
  }

  function resetState() {
    state = defaultState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  /* ===========================================================
     2. UTILITÀ
     =========================================================== */

  // Piccolo helper per creare elementi del DOM in modo sicuro.
  // attrs: oggetto di attributi. Chiavi speciali: class, text, html,
  // dataset, on<Event> (funzione). I valori utente vanno passati come
  // 'text' (textContent) per evitare iniezioni di HTML.
  function h(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const key in attrs) {
        const val = attrs[key];
        if (val == null || val === false) continue;
        if (key === "class") node.className = val;
        else if (key === "text") node.textContent = val;
        else if (key === "html") node.innerHTML = val;
        else if (key === "dataset") Object.assign(node.dataset, val);
        else if (key.indexOf("on") === 0 && typeof val === "function") {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (val === true) node.setAttribute(key, "");
        else node.setAttribute(key, val);
      }
    }
    appendChildren(node, children);
    return node;
  }

  function appendChildren(node, children) {
    if (children == null) return;
    if (Array.isArray(children)) {
      children.forEach(function (c) {
        appendChildren(node, c);
      });
    } else if (children instanceof Node) {
      node.appendChild(children);
    } else {
      node.appendChild(document.createTextNode(String(children)));
    }
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  // Annuncio per gli screen reader (regione live dedicata).
  function announce(message) {
    const region = $("#sr-announcer");
    if (!region) return;
    region.textContent = "";
    // Forza l'aggiornamento per far ripartire l'annuncio.
    window.setTimeout(function () {
      region.textContent = message;
    }, 60);
  }

  // Notifica "toast" temporanea e non invasiva.
  function toast(message, variant) {
    const container = $("#toast-container");
    if (!container) return;
    const t = h(
      "div",
      { class: "toast" + (variant ? " toast--" + variant : ""), role: "status" },
      [h("span", { "aria-hidden": "true" }, variant === "success" ? "✅" : "💡"), message]
    );
    container.appendChild(t);
    window.setTimeout(function () {
      t.style.transition = "opacity .3s ease";
      t.style.opacity = "0";
      window.setTimeout(function () {
        t.remove();
      }, 320);
    }, 3200);
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function todayString() {
    try {
      return new Date().toLocaleDateString("it-IT", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  // Copia testo negli appunti, con fallback per browser più vecchi.
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (e) {
        reject(e);
      }
    });
  }

  // Scarica una stringa come file di testo.
  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = h("a", { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /* ===========================================================
     3. LOGICA DI PROGRESSO, BADGE ED ERRORI
     =========================================================== */

  function getAnswers(moduleId) {
    return state.quizAnswers[moduleId] || {};
  }

  function isModuleComplete(moduleId) {
    const mod = MODULES.find(function (m) {
      return m.id === moduleId;
    });
    if (!mod) return false;
    const answers = getAnswers(moduleId);
    return mod.quiz.every(function (_, i) {
      return answers[i] !== undefined;
    });
  }

  function moduleScore(moduleId) {
    const mod = MODULES.find(function (m) {
      return m.id === moduleId;
    });
    const answers = getAnswers(moduleId);
    let correct = 0;
    mod.quiz.forEach(function (q, i) {
      if (answers[i] === q.correctIndex) correct++;
    });
    return { correct: correct, total: mod.quiz.length };
  }

  function completedCount() {
    return MODULES.filter(function (m) {
      return state.completed[m.id];
    }).length;
  }

  function overallPercent() {
    return Math.round((completedCount() / MODULES.length) * 100);
  }

  function totalQuizStats() {
    let correct = 0;
    let total = 0;
    MODULES.forEach(function (m) {
      const answers = getAnswers(m.id);
      m.quiz.forEach(function (q, i) {
        if (answers[i] !== undefined) {
          total++;
          if (answers[i] === q.correctIndex) correct++;
        }
      });
    });
    return { correct: correct, total: total };
  }

  // Trova il primo modulo non ancora completato (per il pulsante "Continua").
  function firstIncompleteModule() {
    return (
      MODULES.find(function (m) {
        return !state.completed[m.id];
      }) || MODULES[0]
    );
  }

  // Definizione dei badge e condizioni di sblocco.
  function getBadges() {
    const done = completedCount();
    const perfectAll = MODULES.every(function (m) {
      if (!state.completed[m.id]) return false;
      const s = moduleScore(m.id);
      return s.correct === s.total;
    });
    return [
      {
        id: "primo-passo",
        icon: "🥇",
        label: "Primo passo",
        desc: "Completa il tuo primo modulo",
        earned: done >= 1
      },
      {
        id: "in-cammino",
        icon: "📚",
        label: "In cammino",
        desc: "Completa 3 moduli",
        earned: done >= 3
      },
      {
        id: "sperimentatore",
        icon: "🧪",
        label: "Sperimentatore",
        desc: "Prova il Laboratorio Prompt",
        earned: !!state.labUsed
      },
      {
        id: "diplomato",
        icon: "🎓",
        label: "Corso completato",
        desc: "Completa tutti i moduli",
        earned: done === MODULES.length
      },
      {
        id: "mente-critica",
        icon: "🌟",
        label: "Punteggio pieno",
        desc: "Rispondi correttamente a tutti i quiz",
        earned: perfectAll && done === MODULES.length
      }
    ];
  }

  // Registra la risposta a una domanda e aggiorna errori/completamento.
  function recordAnswer(moduleId, qIndex, selectedIndex) {
    const mod = MODULES.find(function (m) {
      return m.id === moduleId;
    });
    const q = mod.quiz[qIndex];
    if (!state.quizAnswers[moduleId]) state.quizAnswers[moduleId] = {};

    // Conta l'errore solo la prima volta che si risponde alla domanda.
    const firstTime = state.quizAnswers[moduleId][qIndex] === undefined;
    state.quizAnswers[moduleId][qIndex] = selectedIndex;

    if (firstTime && selectedIndex !== q.correctIndex) {
      const topic = q.topic || mod.title;
      state.errorsByTopic[topic] = (state.errorsByTopic[topic] || 0) + 1;
    }

    // Se il modulo è ora completo e non era registrato, registralo.
    const wasComplete = !!state.completed[moduleId];
    if (isModuleComplete(moduleId) && !wasComplete) {
      const s = moduleScore(moduleId);
      state.completed[moduleId] = {
        correct: s.correct,
        total: s.total,
        date: todayString()
      };
      saveState();
      onModuleCompleted(mod, s);
    } else {
      saveState();
    }
    updateChrome();
  }

  function onModuleCompleted(mod, score) {
    toast('Modulo completato: "' + mod.title + '"!', "success");
    announce(
      "Modulo completato: " +
        mod.title +
        ". Punteggio " +
        score.correct +
        " su " +
        score.total +
        "."
    );
  }

  /* ===========================================================
     4. LABORATORIO PROMPT — analisi locale a regole
     =========================================================== */

  // Analizza un prompt e restituisce punteggio + suggerimenti.
  // Tutto calcolato in locale: NESSUNA AI reale è coinvolta.
  function analyzePrompt(raw) {
    const text = (raw || "").trim();
    const lower = text.toLowerCase();
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const suggestions = [];
    let score = 100;

    if (wordCount === 0) {
      return {
        empty: true,
        score: 0,
        wordCount: 0,
        suggestions: [
          {
            icon: "✍️",
            text:
              "Scrivi un prompt nel riquadro qui accanto: ti darò suggerimenti " +
              "su come renderlo più chiaro."
          }
        ],
        flags: {},
        rewrite: ""
      };
    }

    // Regola: lunghezza
    if (wordCount < 4) {
      score -= 35;
      suggestions.push({
        icon: "📏",
        text:
          "Il prompt è molto breve (" +
          wordCount +
          " parole). Aggiungi contesto e spiega bene cosa vuoi ottenere."
      });
    } else if (wordCount < 8) {
      score -= 16;
      suggestions.push({
        icon: "📏",
        text: "Prompt un po' corto: prova ad aggiungere contesto o un esempio."
      });
    }

    // Regola: azione/verbo chiaro
    const hasAction = ACTION_WORDS.some(function (w) {
      return lower.indexOf(w) !== -1;
    });
    if (!hasAction) {
      score -= 20;
      suggestions.push({
        icon: "🎯",
        text:
          'Manca un\'azione chiara. Inizia con un verbo: "Spiega…", "Riassumi…", ' +
          '"Scrivi…", "Elenca…".'
      });
    }

    // Regola: formato/lunghezza/tono
    const hasFormat = FORMAT_HINTS.some(function (w) {
      return lower.indexOf(w) !== -1;
    });
    if (!hasFormat) {
      score -= 18;
      suggestions.push({
        icon: "📐",
        text:
          'Indica un formato: la lunghezza (es. "in 5 frasi"), la struttura ' +
          "(elenco, tabella) o il tono."
      });
    }

    // Regola: pubblico/destinatario (opzionale ma utile)
    const hasAudience = AUDIENCE_HINTS.some(function (w) {
      return lower.indexOf(w) !== -1;
    });
    if (!hasAudience) {
      score -= 8;
      suggestions.push({
        icon: "👥",
        text:
          'Opzionale ma utile: di\' per chi è il testo (es. "per un principiante", ' +
          '"per un cliente").'
      });
    }

    // Regola: parole vaghe
    const foundVague = VAGUE_WORDS.filter(function (w) {
      const re = new RegExp("(^|[^a-zàèéìòù])" + escapeRegExp(w) + "([^a-zàèéìòù]|$)", "i");
      return re.test(lower);
    });
    if (foundVague.length) {
      score -= Math.min(20, foundVague.length * 7);
      suggestions.push({
        icon: "🌫️",
        text:
          "Parole vaghe rilevate (" +
          foundVague.join(", ") +
          "). Sostituiscile con dettagli concreti."
      });
    }

    // Regola: TUTTO MAIUSCOLO
    const letters = text.replace(/[^a-zA-Zàèéìòù]/g, "");
    if (letters.length > 8 && text === text.toUpperCase()) {
      score -= 8;
      suggestions.push({
        icon: "🔤",
        text: "Evita il TUTTO MAIUSCOLO: non rende la richiesta più chiara."
      });
    }

    score = Math.max(0, Math.min(100, score));

    if (suggestions.length === 0) {
      suggestions.push({
        ok: true,
        icon: "✅",
        text:
          "Ottimo! Il prompt è chiaro: ha un'azione, un formato e abbastanza " +
          "contesto. Ricorda comunque di verificare la risposta."
      });
    }

    const flags = {
      hasAction: hasAction,
      hasFormat: hasFormat,
      hasAudience: hasAudience
    };

    return {
      empty: false,
      score: score,
      wordCount: wordCount,
      suggestions: suggestions,
      flags: flags,
      rewrite: buildRewrite(text, flags)
    };
  }

  // Costruisce una versione "migliorata" del prompt aggiungendo i pezzi
  // mancanti. È una DIMOSTRAZIONE a regole, non output di un'AI reale.
  function buildRewrite(text, flags) {
    const base = text.replace(/\s+/g, " ").trim();
    const lines = [base];
    if (!flags.hasFormat) {
      lines.push("Rispondi in modo strutturato: usa un elenco puntato di massimo 5 punti.");
    }
    if (!flags.hasAudience) {
      lines.push("Il testo è rivolto a un principiante: usa parole semplici e chiare.");
    }
    // Promemoria didattico sempre presente: rafforza la verifica umana.
    lines.push("Se non sei sicuro di un'informazione, segnalalo invece di inventarla.");
    return lines.join("\n");
  }

  function scoreColor(score) {
    if (score >= 75) return "linear-gradient(120deg,#0f8a5f,#2563eb)";
    if (score >= 45) return "linear-gradient(120deg,#b26a00,#7c3aed)";
    return "linear-gradient(120deg,#c0392b,#b26a00)";
  }

  /* ===========================================================
     5. COMPONENTI
     =========================================================== */

  // ---- ProgressTracker -------------------------------------
  function svgRing(percent) {
    const r = 52;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - percent / 100);
    const wrap = h("div", { class: "progress-ring" });
    wrap.innerHTML =
      '<svg width="124" height="124" viewBox="0 0 120 120" role="img" aria-label="Avanzamento del corso: ' +
      percent +
      ' per cento">' +
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#7c3aed"/>' +
      "</linearGradient></defs>" +
      '<circle class="progress-ring__track" cx="60" cy="60" r="' +
      r +
      '" fill="none" stroke-width="12"/>' +
      '<circle class="progress-ring__value" cx="60" cy="60" r="' +
      r +
      '" fill="none" stroke-width="12" stroke-dasharray="' +
      c.toFixed(1) +
      '" stroke-dashoffset="' +
      offset.toFixed(1) +
      '"/>' +
      '<text class="progress-ring__label" x="60" y="60" text-anchor="middle" dominant-baseline="central">' +
      percent +
      "%</text>" +
      "</svg>";
    return wrap;
  }

  function ProgressTracker() {
    const done = completedCount();
    const percent = overallPercent();
    const stats = totalQuizStats();
    const badges = getBadges();

    const ring = h("div", { class: "progress-ring-wrap" }, [
      svgRing(percent),
      h("div", { class: "progress-stats" }, [
        h("span", { class: "progress-stats__big" }, [
          done + " di " + MODULES.length + " moduli completati"
        ]),
        h("span", { class: "progress-stats__sub" }, [
          stats.total > 0
            ? "Quiz: " + stats.correct + "/" + stats.total + " risposte corrette"
            : "Nessun quiz ancora svolto"
        ]),
        h("span", { class: "progress-stats__sub" }, [
          percent === 100
            ? "Hai completato tutto: vai al Riepilogo per l'attestato!"
            : "Continua così, un passo alla volta."
        ])
      ])
    ]);

    const badgeWrap = h(
      "div",
      { class: "badges", "aria-label": "Badge ottenuti" },
      badges.map(function (b) {
        return h(
          "span",
          {
            class: "badge" + (b.earned ? " badge--earned" : ""),
            title: b.desc,
            "aria-label": b.label + ": " + (b.earned ? "ottenuto" : "ancora da ottenere") + ". " + b.desc
          },
          [
            h("span", { class: "badge__icon", "aria-hidden": "true" }, b.earned ? b.icon : "🔒"),
            b.label
          ]
        );
      })
    );

    return h("section", { class: "progress-tracker", "aria-label": "Il tuo progresso" }, [
      ring,
      badgeWrap
    ]);
  }

  // ---- ModuleCard ------------------------------------------
  function ModuleCard(mod, index) {
    const complete = !!state.completed[mod.id];
    const started = Object.keys(getAnswers(mod.id)).length > 0;
    const statusLabel = complete ? "Completato" : started ? "In corso" : "Da iniziare";

    const card = h(
      "button",
      {
        class: "card card--hover module-card",
        type: "button",
        "aria-label":
          "Modulo " +
          (index + 1) +
          ": " +
          mod.title +
          ". Stato: " +
          statusLabel +
          ". Premi Invio per aprire.",
        onClick: function () {
          go("#/modulo/" + mod.id);
        }
      },
      [
        h("div", { class: "module-card__top" }, [
          h("span", { class: "module-card__icon", "aria-hidden": "true" }, mod.icon),
          h("span", { class: "module-card__num" }, "Modulo " + (index + 1))
        ]),
        h("h3", null, mod.title),
        h("p", { class: "module-card__tagline" }, mod.tagline),
        h("div", { class: "module-card__foot" }, [
          h(
            "span",
            {
              class: "status-chip" + (complete ? " status-chip--done" : ""),
              "aria-hidden": "true"
            },
            [complete ? "✓ Completato" : started ? "● In corso" : "○ Da iniziare"]
          ),
          h("span", { class: "module-card__go", "aria-hidden": "true" }, "Apri →")
        ])
      ]
    );
    return card;
  }

  function modulesGrid() {
    return h(
      "div",
      { class: "grid grid--modules" },
      MODULES.map(function (m, i) {
        return ModuleCard(m, i);
      })
    );
  }

  // ---- LessonPanel (blocco generico con etichetta) ---------
  function Panel(label, icon, children, extraClass) {
    return h("section", { class: "panel" + (extraClass ? " " + extraClass : "") }, [
      h("p", { class: "panel__label" }, [
        h("span", { "aria-hidden": "true" }, icon),
        label
      ]),
      children
    ]);
  }

  // ---- FeedbackBox -----------------------------------------
  function FeedbackBox(type, message, opts) {
    opts = opts || {};
    const icons = { correct: "✅", wrong: "❌", info: "💡", warn: "⚠️" };
    return h(
      "div",
      {
        class: "feedback feedback--" + type,
        role: "status",
        "aria-live": opts.live === false ? null : "polite"
      },
      [
        h("span", { class: "feedback__icon", "aria-hidden": "true" }, icons[type] || "💡"),
        h("p", null, message)
      ]
    );
  }

  // ---- PromptComparison ------------------------------------
  function PromptComparison(cmp) {
    return Panel(
      "Esempio prompt: prima e dopo",
      "🔁",
      h("div", { class: "stack" }, [
        h("div", { class: "compare" }, [
          h("div", { class: "compare__col compare__col--before" }, [
            h("span", { class: "compare__tag" }, [
              h("span", { "aria-hidden": "true" }, "✗ "),
              "Prima (vago)"
            ]),
            h("div", { class: "compare__prompt" }, cmp.before)
          ]),
          h("div", { class: "compare__col compare__col--after" }, [
            h("span", { class: "compare__tag" }, [
              h("span", { "aria-hidden": "true" }, "✓ "),
              "Dopo (chiaro)"
            ]),
            h("div", { class: "compare__prompt" }, cmp.after)
          ])
        ]),
        h("ul", { class: "why-better" }, cmp.whyBetter.map(function (w) {
          return h("li", null, w);
        }))
      ])
    );
  }

  // ---- QuizCard (una domanda) ------------------------------
  function QuizCard(mod, q, qIndex) {
    const answers = getAnswers(mod.id);
    const answered = answers[qIndex] !== undefined;
    const selected = answers[qIndex];
    const letters = ["A", "B", "C", "D", "E"];

    const optionsWrap = h("ul", { class: "quiz-options" });

    q.options.forEach(function (opt, i) {
      let cls = "quiz-option";
      let srSuffix = "";
      if (answered) {
        if (i === q.correctIndex) {
          cls += " quiz-option--correct";
          srSuffix = " (risposta corretta)";
        }
        if (i === selected && selected !== q.correctIndex) {
          cls += " quiz-option--wrong";
          srSuffix = " (la tua risposta, errata)";
        } else if (i === selected) {
          srSuffix = " (la tua risposta)";
        }
      }

      const btn = h(
        "button",
        {
          class: cls,
          type: "button",
          disabled: answered ? true : null,
          "aria-disabled": answered ? "true" : null,
          onClick: function () {
            if (getAnswers(mod.id)[qIndex] !== undefined) return; // già risposto
            recordAnswer(mod.id, qIndex, i);
            // Ridisegna solo questa card del quiz, mantenendo la posizione.
            const fresh = QuizCard(mod, q, qIndex);
            li.replaceWith(fresh);
            // Sposta il focus sul feedback appena comparso.
            const fb = $(".feedback", fresh);
            if (fb) fb.setAttribute("tabindex", "-1"), fb.focus();
          }
        },
        [
          h("span", { class: "quiz-option__key", "aria-hidden": "true" }, letters[i] || "•"),
          h("span", null, opt),
          srSuffix ? h("span", { class: "sr-only" }, srSuffix) : null
        ]
      );
      const liItem = h("li", null, btn);
      optionsWrap.appendChild(liItem);
    });

    const li = h("div", { class: "quiz-card" }, [
      h("p", { class: "quiz-progress" }, "Domanda " + (qIndex + 1) + " di " + mod.quiz.length),
      h("p", { class: "quiz-question" }, q.question),
      optionsWrap
    ]);

    if (answered) {
      const correct = selected === q.correctIndex;
      li.appendChild(
        FeedbackBox(
          correct ? "correct" : "wrong",
          correct ? q.feedbackCorrect : q.feedbackWrong
        )
      );
    }

    return li;
  }

  /* ===========================================================
     6. VISTE
     =========================================================== */

  // ---- Vista: Dashboard ------------------------------------
  function ViewDashboard() {
    const cont = firstIncompleteModule();
    const allDone = completedCount() === MODULES.length;

    const hero = h("section", { class: "hero" }, [
      h("span", { class: "hero__badge" }, [
        h("span", { "aria-hidden": "true" }, "✨"),
        "100% gratuito · Nessun dato raccolto"
      ]),
      h("h1", null, "Impara a usare l'intelligenza artificiale, con metodo."),
      h("p", null,
        "Un percorso semplice e rassicurante per principianti assoluti. Scoprirai cos'è " +
        "davvero l'AI, come scrivere richieste efficaci e — soprattutto — come usarla con " +
        "spirito critico. L'AI è uno strumento da esplorare: la guida sei tu."
      ),
      h("div", { class: "toolbar" }, [
        h(
          "button",
          {
            class: "btn btn--ghost",
            type: "button",
            style: "background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.4);color:#fff",
            onClick: function () {
              go(allDone ? "#/riepilogo" : "#/modulo/" + cont.id);
            }
          },
          [
            h("span", { "aria-hidden": "true" }, allDone ? "🎓" : "▶"),
            allDone ? "Vai al riepilogo e all'attestato" : completedCount() > 0 ? "Continua il corso" : "Inizia il corso"
          ]
        ),
        h(
          "button",
          {
            class: "btn btn--ghost",
            type: "button",
            style: "background:transparent;border-color:rgba(255,255,255,.5);color:#fff",
            onClick: function () {
              go("#/laboratorio");
            }
          },
          [h("span", { "aria-hidden": "true" }, "🧪"), "Prova il Laboratorio Prompt"]
        )
      ])
    ]);

    const infoCards = [
      {
        icon: "🧭",
        title: "Un percorso guidato",
        text:
          "5 moduli brevi e chiari, con obiettivi, esempi pratici e un quiz per fissare le idee."
      },
      {
        icon: "🧪",
        title: "Impara facendo",
        text:
          "Confronta prompt prima/dopo e allenati nel Laboratorio, con suggerimenti automatici locali."
      },
      {
        icon: "🛡️",
        title: "Con consapevolezza",
        text:
          "Niente magia: capirai i limiti dell'AI e perché la verifica umana è sempre necessaria."
      }
    ];

    const info = h("div", null, [
      h("div", { class: "section-title" }, [
        h("div", null, [
          h("span", { class: "eyebrow" }, "Come funziona"),
          h("h2", null, "Tre idee guida")
        ])
      ]),
      h(
        "div",
        { class: "grid grid--3" },
        infoCards.map(function (c) {
          return h("article", { class: "card info-card" }, [
            h("div", { class: "info-card__icon", "aria-hidden": "true" }, c.icon),
            h("h3", null, c.title),
            h("p", null, c.text)
          ]);
        })
      )
    ]);

    const modulesSection = h("div", null, [
      h("div", { class: "section-title" }, [
        h("div", null, [
          h("span", { class: "eyebrow" }, "Il percorso"),
          h("h2", null, "I moduli del corso")
        ]),
        h("p", { class: "muted" }, "Procedi nell'ordine che preferisci.")
      ]),
      modulesGrid()
    ]);

    return h("div", { class: "view" }, [
      hero,
      ProgressTracker(),
      info,
      modulesSection
    ]);
  }

  // ---- Vista: Moduli ---------------------------------------
  function ViewModuli() {
    return h("div", { class: "view" }, [
      h("div", { class: "section-title" }, [
        h("div", null, [
          h("span", { class: "eyebrow" }, "Percorso di apprendimento"),
          h("h1", null, "Tutti i moduli")
        ]),
        h("p", { class: "muted" }, completedCount() + "/" + MODULES.length + " completati")
      ]),
      h("p", { class: "muted", style: "max-width:65ch" },
        "Ogni modulo richiede pochi minuti. Leggi la lezione, guarda gli esempi e completa " +
        "il quiz: il modulo risulterà completato quando avrai risposto a tutte le domande."
      ),
      modulesGrid()
    ]);
  }

  // ---- Vista: Lezione (dettaglio modulo) -------------------
  function ViewLezione(moduleId) {
    const index = MODULES.findIndex(function (m) {
      return m.id === moduleId;
    });
    if (index === -1) return ViewNotFound();
    const mod = MODULES[index];
    const prev = MODULES[index - 1];
    const next = MODULES[index + 1];

    // Intestazione lezione
    const head = h("div", { class: "lesson-head" }, [
      h("span", { class: "lesson-head__icon", "aria-hidden": "true" }, mod.icon),
      h("div", { class: "lesson-head__meta" }, [
        h("span", { class: "lesson-head__num" }, "Modulo " + (index + 1) + " di " + MODULES.length),
        h("h1", null, mod.title),
        h("p", { class: "muted", style: "margin:0" }, mod.tagline)
      ])
    ]);

    const back = h(
      "button",
      {
        class: "link-btn",
        type: "button",
        onClick: function () {
          go("#/moduli");
        }
      },
      "← Torna ai moduli"
    );

    // Obiettivi
    const objectives = Panel(
      "Obiettivi del modulo",
      "🎯",
      h("ul", { class: "objectives" }, mod.objectives.map(function (o) {
        return h("li", null, o);
      }))
    );

    // Lezione
    const lesson = Panel(
      "La lezione in breve",
      "📖",
      h("div", null, [
        h("p", { style: "margin-bottom:0" }, mod.shortText)
      ])
    );

    // Esempi
    const examples = Panel(
      "Esempi pratici",
      "💡",
      h("div", { class: "examples" }, mod.examples.map(function (ex) {
        return h("div", { class: "example" }, [
          h("div", { class: "example__label" }, [
            h("span", { class: "ic", "aria-hidden": "true" }, ex.icon),
            ex.label
          ]),
          h("p", null, ex.text)
        ]);
      }))
    );

    // Confronto prompt
    const comparison = PromptComparison(mod.promptComparison);

    // Quiz
    const quizPanel = Panel(
      "Mettiti alla prova",
      "📝",
      h("div", { class: "stack" }, [
        h("p", { class: "muted", style: "margin:0" },
          "Scegli una risposta per ricevere subito un feedback. Non si può sbagliare " +
          "davvero: ogni errore è un'occasione per imparare."
        ),
        h("div", null, mod.quiz.map(function (q, qi) {
          return QuizCard(mod, q, qi);
        }))
      ])
    );

    // Attività pratica
    const noteId = "practice-" + mod.id;
    const savedNote = state.practiceNotes[mod.id] || "";
    const textarea = h("textarea", {
      class: "field",
      id: noteId,
      placeholder: mod.practice.starterPrompt || "Scrivi qui la tua risposta…",
      "aria-describedby": noteId + "-hint"
    });
    textarea.value = savedNote;

    const practice = Panel(
      "Attività pratica",
      "🛠️",
      h("div", { class: "stack" }, [
        h("h3", { style: "margin:0" }, mod.practice.title),
        h("p", { style: "margin:0" }, mod.practice.task),
        h("label", { class: "field-label", for: noteId }, "La tua risposta"),
        textarea,
        h("p", { class: "field-hint", id: noteId + "-hint" },
          "Questo testo resta solo sul tuo dispositivo. Suggerimento: " + (mod.practice.starterPrompt || "")
        ),
        h("div", { class: "toolbar" }, [
          h(
            "button",
            {
              class: "btn btn--primary",
              type: "button",
              onClick: function () {
                state.practiceNotes[mod.id] = textarea.value;
                saveState();
                toast("Risposta salvata sul tuo dispositivo.", "success");
              }
            },
            [h("span", { "aria-hidden": "true" }, "💾"), "Salva la mia risposta"]
          ),
          h(
            "button",
            {
              class: "btn btn--ghost",
              type: "button",
              onClick: function () {
                go("#/laboratorio");
              }
            },
            [h("span", { "aria-hidden": "true" }, "🧪"), "Provala nel Laboratorio"]
          )
        ]),
        h("div", null, [
          h("p", { class: "field-label", style: "margin-top:6px" }, "Checklist di una buona risposta:"),
          h("ul", { class: "checklist" }, mod.practice.checklist.map(function (c) {
            return h("li", null, c);
          }))
        ])
      ]),
      "practice-box"
    );

    // Promemoria limiti AI (presente in ogni modulo)
    const reminder = FeedbackBox(
      "warn",
      "Ricorda: le risposte dell'AI vanno sempre verificate. È uno strumento di supporto, " +
        "non una fonte di verità assoluta.",
      { live: false }
    );

    // Navigazione tra moduli
    const navButtons = h("div", { class: "toolbar toolbar--between" }, [
      prev
        ? h(
            "button",
            {
              class: "btn btn--ghost",
              type: "button",
              onClick: function () {
                go("#/modulo/" + prev.id);
              }
            },
            [h("span", { "aria-hidden": "true" }, "←"), "Modulo precedente"]
          )
        : h("span", null, ""),
      next
        ? h(
            "button",
            {
              class: "btn btn--primary",
              type: "button",
              onClick: function () {
                go("#/modulo/" + next.id);
              }
            },
            ["Modulo successivo", h("span", { "aria-hidden": "true" }, "→")]
          )
        : h(
            "button",
            {
              class: "btn btn--primary",
              type: "button",
              onClick: function () {
                go("#/riepilogo");
              }
            },
            [h("span", { "aria-hidden": "true" }, "🎓"), "Vai al riepilogo"]
          )
    ]);

    return h("div", { class: "view" }, [
      back,
      head,
      objectives,
      lesson,
      reminder,
      examples,
      comparison,
      quizPanel,
      practice,
      navButtons
    ]);
  }

  // ---- Vista: Laboratorio Prompt ---------------------------
  function ViewLaboratorio() {
    // Segna come "provato" (sblocca il badge Sperimentatore).
    if (!state.labUsed) {
      state.labUsed = true;
      saveState();
    }

    const examplePrompts = [
      "Parlami dei cani.",
      "scrivimi una mail",
      "Spiega cos'è una password sicura in 4 punti semplici, per un principiante.",
      "Riassumi questo testo in 3 frasi con tono formale: ____"
    ];

    const input = h("textarea", {
      class: "field",
      id: "lab-input",
      "aria-describedby": "lab-input-hint",
      placeholder: "Es. Scrivi una mail breve e cortese per…",
      style: "min-height:160px",
      onInput: function () {
        runLab();
      }
    });

    const resultsPanel = h("div", { id: "lab-results" });

    function runLab() {
      const res = analyzePrompt(input.value);
      resultsPanel.innerHTML = "";

      if (res.empty) {
        resultsPanel.appendChild(
          FeedbackBox("info", res.suggestions[0].text, { live: false })
        );
        return;
      }

      // Punteggio
      const fill = h("div", { class: "lab-score__fill" });
      const scoreBar = h("div", { class: "lab-score" }, [
        h(
          "div",
          {
            class: "lab-score__bar",
            role: "progressbar",
            "aria-label": "Chiarezza del prompt",
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            "aria-valuenow": String(res.score)
          },
          [fill]
        ),
        h("div", { class: "lab-score__num" }, res.score + "/100")
      ]);
      resultsPanel.appendChild(
        h("p", { class: "panel__label" }, [
          h("span", { "aria-hidden": "true" }, "📊"),
          "Chiarezza stimata (calcolo locale a regole)"
        ])
      );
      resultsPanel.appendChild(scoreBar);
      // Anima la barra dopo l'inserimento.
      window.requestAnimationFrame(function () {
        fill.style.width = res.score + "%";
        fill.style.background = scoreColor(res.score);
      });

      // Suggerimenti
      resultsPanel.appendChild(
        h("p", { class: "panel__label", style: "margin-top:18px" }, [
          h("span", { "aria-hidden": "true" }, "🧭"),
          "Suggerimenti"
        ])
      );
      resultsPanel.appendChild(
        h(
          "ul",
          { class: "suggestion-list" },
          res.suggestions.map(function (s) {
            return h("li", { class: "suggestion" + (s.ok ? " suggestion--ok" : "") }, [
              h("span", { class: "suggestion__ic", "aria-hidden": "true" }, s.icon),
              h("span", null, s.text)
            ]);
          })
        )
      );

      // Versione migliorata dimostrativa
      if (!res.empty) {
        const rewriteBox = h("div", { class: "lab-rewrite" }, res.rewrite);
        resultsPanel.appendChild(
          h("div", { class: "stack", style: "margin-top:18px" }, [
            h("p", { class: "panel__label", style: "margin:0" }, [
              h("span", { "aria-hidden": "true" }, "✨"),
              "Versione migliorata (esempio generato da regole locali)"
            ]),
            rewriteBox,
            h(
              "button",
              {
                class: "btn btn--ghost",
                type: "button",
                onClick: function () {
                  copyText(res.rewrite).then(
                    function () {
                      toast("Versione migliorata copiata.", "success");
                    },
                    function () {
                      toast("Copia non riuscita: selezionala manualmente.");
                    }
                  );
                }
              },
              [h("span", { "aria-hidden": "true" }, "📋"), "Copia la versione migliorata"]
            )
          ])
        );
      }

      announce("Chiarezza del prompt: " + res.score + " su 100. " + res.suggestions.length + " suggerimenti.");
    }

    // Esegui una prima analisi (stato vuoto).
    window.setTimeout(runLab, 0);

    const left = h("div", { class: "panel" }, [
      h("p", { class: "panel__label" }, [
        h("span", { "aria-hidden": "true" }, "⌨️"),
        "Scrivi il tuo prompt"
      ]),
      h("label", { class: "sr-only", for: "lab-input" }, "Il tuo prompt"),
      input,
      h("p", { class: "field-hint", id: "lab-input-hint" },
        "L'analisi è automatica e locale: nessun testo viene inviato a internet."
      ),
      h("p", { class: "field-label", style: "margin-top:14px" }, "Prova con un esempio:"),
      h(
        "div",
        { class: "lab-examples" },
        examplePrompts.map(function (p) {
          return h(
            "button",
            {
              class: "chip-btn",
              type: "button",
              onClick: function () {
                input.value = p;
                runLab();
                input.focus();
              }
            },
            p.length > 38 ? p.slice(0, 36) + "…" : p
          );
        })
      )
    ]);

    const right = h("div", { class: "panel" }, [resultsPanel]);

    return h("div", { class: "view" }, [
      h("div", { class: "section-title" }, [
        h("div", null, [
          h("span", { class: "eyebrow" }, "Laboratorio digitale"),
          h("h1", null, "Laboratorio Prompt")
        ])
      ]),
      h("p", { class: "muted", style: "max-width:70ch" },
        "Scrivi una richiesta e ricevi suggerimenti immediati per renderla più chiara. " +
        "Tutto è calcolato da semplici regole locali: questa è una simulazione didattica, " +
        "non un'AI reale."
      ),
      h("p", { class: "pill-note", style: "margin-top:4px" }, [
        h("span", { "aria-hidden": "true" }, "🔒"),
        "I tuoi testi non lasciano mai questo dispositivo."
      ]),
      h("div", { class: "lab-grid" }, [left, right])
    ]);
  }

  // ---- Vista: Riepilogo + Attestato ------------------------
  function ViewRiepilogo() {
    const done = completedCount();
    const allDone = done === MODULES.length;
    const stats = totalQuizStats();
    const badges = getBadges();

    // Riepilogo errori più frequenti
    const errorEntries = Object.keys(state.errorsByTopic)
      .map(function (topic) {
        return { topic: topic, count: state.errorsByTopic[topic] };
      })
      .sort(function (a, b) {
        return b.count - a.count;
      });

    const header = h("div", { class: "section-title" }, [
      h("div", null, [
        h("span", { class: "eyebrow" }, "Il tuo percorso"),
        h("h1", null, "Riepilogo e attestato")
      ]),
      h("p", { class: "muted" }, done + "/" + MODULES.length + " moduli")
    ]);

    // Pannello progresso
    const summaryPanel = Panel(
      "A che punto sei",
      "📈",
      h("div", { class: "stack" }, [
        ProgressTracker(),
        h("p", { class: "muted", style: "margin:0" },
          stats.total > 0
            ? "Hai risposto correttamente a " + stats.correct + " domande su " + stats.total + "."
            : "Non hai ancora svolto nessun quiz: inizia da un modulo!"
        )
      ])
    );

    // Errori frequenti
    let errorsPanel;
    if (errorEntries.length === 0) {
      errorsPanel = Panel(
        "Errori più frequenti",
        "🔎",
        FeedbackBox(
          "info",
          stats.total > 0
            ? "Nessun errore registrato finora: complimenti! Continua comunque a verificare le risposte dell'AI."
            : "Qui vedrai gli argomenti su cui sbagli più spesso, una volta svolti i quiz.",
          { live: false }
        )
      );
    } else {
      errorsPanel = Panel(
        "Errori più frequenti",
        "🔎",
        h("div", null, [
          h("p", { class: "muted", style: "margin-top:0" },
            "Questi sono gli argomenti su cui hai sbagliato di più. Rivedere i relativi " +
            "moduli può aiutarti a consolidarli."
          ),
          h(
            "div",
            { class: "error-summary" },
            errorEntries.map(function (e) {
              return h("div", { class: "error-row" }, [
                h("span", { class: "error-row__topic" }, e.topic),
                h("span", { class: "error-row__count" },
                  e.count + (e.count === 1 ? " errore" : " errori")
                )
              ]);
            })
          )
        ])
      );
    }

    // Cosa hai imparato
    const learned = Panel(
      "Cosa hai imparato",
      "🧠",
      h("ul", { class: "objectives" }, [
        h("li", null, "Cos'è (e cosa non è) l'intelligenza artificiale generativa."),
        h("li", null, "Come funziona a grandi linee un assistente come Claude."),
        h("li", null, "Come scrivere prompt chiari, con contesto, obiettivo e formato."),
        h("li", null, "Perché l'AI può sbagliare e quanto conta la verifica umana."),
        h("li", null, "Come usare l'AI in modo etico, sicuro e responsabile.")
      ])
    );

    // Attestato
    const certPanel = renderCertificateSection(allDone, stats, badges);

    return h("div", { class: "view" }, [
      header,
      summaryPanel,
      errorsPanel,
      learned,
      certPanel,
      h("div", { class: "toolbar" }, [
        h(
          "button",
          {
            class: "btn btn--ghost",
            type: "button",
            onClick: function () {
              go("#/moduli");
            }
          },
          [h("span", { "aria-hidden": "true" }, "📚"), "Rivedi i moduli"]
        )
      ])
    ]);
  }

  function buildCertificateText(name, stats, badges) {
    const earned = badges
      .filter(function (b) {
        return b.earned;
      })
      .map(function (b) {
        return b.label;
      });
    const perc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const line = "==============================================";
    return [
      line,
      "          ATTESTATO DI COMPLETAMENTO",
      line,
      "",
      '            "Imparare l\'AI con Claude"',
      "        Corso introduttivo all'intelligenza",
      "         artificiale, pensato per principianti",
      "",
      "  Rilasciato a: " + (name || "Studente"),
      "  Data: " + todayString(),
      "",
      "  Moduli completati: " + completedCount() + "/" + MODULES.length,
      "  Quiz: " + stats.correct + "/" + stats.total + " risposte corrette (" + perc + "%)",
      "  Badge ottenuti: " + (earned.length ? earned.join(", ") : "—"),
      "",
      "  Competenze acquisite:",
      "   - Capire cos'e' (e cosa non e') l'AI",
      "   - Scrivere prompt chiari ed efficaci",
      "   - Riconoscere allucinazioni e limiti",
      "   - Verificare con spirito critico",
      "   - Usare l'AI in modo etico e responsabile",
      "",
      "  Nota: attestato didattico simbolico, generato",
      "  in locale. Ricorda: l'AI e' uno strumento, la",
      "  verifica umana resta sempre fondamentale.",
      line
    ].join("\n");
  }

  function renderCertificateSection(allDone, stats, badges) {
    if (!allDone) {
      const remaining = MODULES.length - completedCount();
      return Panel(
        "Attestato finale",
        "🎓",
        h("div", { class: "stack" }, [
          FeedbackBox(
            "info",
            "Completa tutti i moduli per sbloccare il tuo attestato. Ti " +
              (remaining === 1 ? "manca 1 modulo" : "mancano " + remaining + " moduli") +
              "!",
            { live: false }
          ),
          h(
            "button",
            {
              class: "btn btn--primary",
              type: "button",
              onClick: function () {
                go("#/modulo/" + firstIncompleteModule().id);
              }
            },
            [h("span", { "aria-hidden": "true" }, "▶"), "Continua il corso"]
          )
        ])
      );
    }

    // Tutto completato: mostra l'attestato.
    const nameInput = h("input", {
      class: "field",
      id: "cert-name",
      type: "text",
      maxlength: "60",
      placeholder: "Scrivi qui il tuo nome (facoltativo)",
      "aria-describedby": "cert-name-hint"
    });
    nameInput.value = state.userName || "";

    const preEl = h("pre", { class: "cert-pre", "aria-label": "Testo dell'attestato" });

    function refreshCert() {
      preEl.textContent = buildCertificateText(nameInput.value.trim(), stats, badges);
      const nameEl = $("#cert-display-name");
      if (nameEl) nameEl.textContent = nameInput.value.trim() || "Studente";
    }

    nameInput.addEventListener("input", function () {
      state.userName = nameInput.value;
      saveState();
      refreshCert();
    });

    const certCard = h("div", { class: "certificate" }, [
      h("div", { class: "certificate__seal", "aria-hidden": "true" }, "🎓"),
      h("p", { class: "eyebrow", style: "color:var(--violet-dark)" }, "Attestato di completamento"),
      h("h2", { class: "certificate__title" }, "Imparare l'AI con Claude"),
      h("p", { class: "muted", style: "margin:0" }, "Conferito a"),
      h("p", { class: "certificate__name", id: "cert-display-name" }, state.userName || "Studente"),
      h("p", { class: "certificate__meta" },
        "Corso introduttivo all'AI per principianti · " + todayString()
      )
    ]);

    const section = Panel(
      "Attestato finale",
      "🎓",
      h("div", { class: "stack" }, [
        FeedbackBox("correct", "Hai completato tutti i moduli. Congratulazioni!", { live: false }),
        certCard,
        h("div", null, [
          h("label", { class: "field-label", for: "cert-name" }, "Personalizza il tuo attestato"),
          nameInput,
          h("p", { class: "field-hint", id: "cert-name-hint" },
            "Il nome è facoltativo e resta solo su questo dispositivo: non viene inviato da nessuna parte."
          )
        ]),
        h("p", { class: "field-label", style: "margin-bottom:0" }, "Versione testuale (copiabile e scaricabile):"),
        preEl,
        h("div", { class: "toolbar" }, [
          h(
            "button",
            {
              class: "btn btn--primary",
              type: "button",
              onClick: function () {
                copyText(preEl.textContent).then(
                  function () {
                    toast("Attestato copiato negli appunti.", "success");
                  },
                  function () {
                    toast("Copia non riuscita: selezionalo manualmente.");
                  }
                );
              }
            },
            [h("span", { "aria-hidden": "true" }, "📋"), "Copia attestato"]
          ),
          h(
            "button",
            {
              class: "btn btn--ghost",
              type: "button",
              onClick: function () {
                downloadText("attestato-imparare-ai-con-claude.txt", preEl.textContent);
                toast("Attestato scaricato.", "success");
              }
            },
            [h("span", { "aria-hidden": "true" }, "⬇️"), "Scarica .txt"]
          )
        ])
      ])
    );

    // Inizializza il contenuto del <pre>.
    refreshCert();
    return section;
  }

  // ---- Vista: Non trovato ----------------------------------
  function ViewNotFound() {
    return h("div", { class: "view" }, [
      h("h1", null, "Pagina non trovata"),
      h("p", null, "Il contenuto che cerchi non esiste."),
      h(
        "button",
        {
          class: "btn btn--primary",
          type: "button",
          onClick: function () {
            go("#/dashboard");
          }
        },
        "Torna alla dashboard"
      )
    ]);
  }

  /* ===========================================================
     7. ROUTER E AVVIO
     =========================================================== */

  function go(hash) {
    if (location.hash === hash) {
      render(); // forza il re-render se la rotta è la stessa
    } else {
      location.hash = hash;
    }
  }

  function parseRoute() {
    const hash = location.hash || "#/dashboard";
    const parts = hash.replace(/^#\//, "").split("/");
    return { name: parts[0] || "dashboard", param: parts[1] || null };
  }

  // Stato attivo della navigazione + barra di progresso globale.
  function updateChrome() {
    const route = parseRoute();
    const activeMap = {
      dashboard: "dashboard",
      moduli: "moduli",
      modulo: "moduli",
      laboratorio: "laboratorio",
      riepilogo: "riepilogo"
    };
    const active = activeMap[route.name] || "dashboard";
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      if (btn.dataset.route === active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    const percent = overallPercent();
    const fill = $("#global-progress-fill");
    const bar = $("#global-progress");
    if (fill) fill.style.width = percent + "%";
    if (bar) bar.setAttribute("aria-valuenow", String(percent));
  }

  const VIEW_TITLES = {
    dashboard: "Dashboard",
    moduli: "Moduli",
    modulo: "Lezione",
    laboratorio: "Laboratorio Prompt",
    riepilogo: "Riepilogo"
  };

  // Al primo caricamento NON spostiamo il focus, così lo skip-link e il
  // normale ordine di tabulazione restano disponibili dall'inizio. Sulle
  // navigazioni successive spostiamo il focus su <main> per gli screen reader.
  let firstRender = true;

  function render() {
    const route = parseRoute();
    const root = $("#view-root");
    if (!root) return;

    let view;
    switch (route.name) {
      case "dashboard":
        view = ViewDashboard();
        break;
      case "moduli":
        view = ViewModuli();
        break;
      case "modulo":
        view = ViewLezione(route.param);
        break;
      case "laboratorio":
        view = ViewLaboratorio();
        break;
      case "riepilogo":
        view = ViewRiepilogo();
        break;
      default:
        view = ViewNotFound();
    }

    root.innerHTML = "";
    root.appendChild(view);

    updateChrome();
    closeMobileMenu();

    // Porta in cima e gestisci il focus per l'accessibilità.
    window.scrollTo({ top: 0, behavior: "auto" });
    const main = $("#contenuto-principale");
    if (main && !firstRender) main.focus({ preventScroll: true });
    firstRender = false;

    const title = VIEW_TITLES[route.name] || "Pagina";
    document.title = title + " · Imparare l'AI con Claude";
    announce("Sezione: " + title);
  }

  // Menu mobile
  function closeMobileMenu() {
    const nav = $(".main-nav");
    const toggle = $("#menu-toggle");
    if (nav) nav.classList.remove("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Apri il menu di navigazione");
    }
  }

  /* ---- Tema chiaro/scuro (preferenza locale, utile al risparmio energia) ---- */
  const THEME_KEY = "imparare-ai-con-claude:theme";

  function getStoredTheme() {
    try {
      const t = localStorage.getItem(THEME_KEY);
      return t === "dark" || t === "light" ? t : null;
    } catch (e) {
      return null;
    }
  }

  function systemPrefersDark() {
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function currentTheme() {
    return (
      document.documentElement.getAttribute("data-theme") ||
      (systemPrefersDark() ? "dark" : "light")
    );
  }

  function updateThemeToggle(theme) {
    const btn = $("#theme-toggle");
    if (!btn) return;
    const dark = theme === "dark";
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.setAttribute(
      "aria-label",
      dark ? "Attiva il tema chiaro" : "Attiva il tema scuro (risparmio energia)"
    );
    const icon = $(".theme-toggle__icon", btn);
    if (icon) icon.textContent = dark ? "☀️" : "🌙";
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {}
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0c0e14" : "#2563eb");
    updateThemeToggle(theme);
  }

  function toggleTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next, true);
    toast(next === "dark" ? "Tema scuro attivato." : "Tema chiaro attivato.", "success");
    announce(next === "dark" ? "Tema scuro attivato." : "Tema chiaro attivato.");
  }

  function setupTheme() {
    // Allinea interruttore e meta-color al tema già impostato dallo script
    // anti-flash nel <head>. persist=false: non sovrascrive la scelta utente.
    applyTheme(currentTheme(), false);

    const btn = $("#theme-toggle");
    if (btn) btn.addEventListener("click", toggleTheme);

    // Se l'utente non ha mai scelto, segui in tempo reale le preferenze di sistema.
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = function (e) {
        if (!getStoredTheme()) applyTheme(e.matches ? "dark" : "light", false);
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function setupChrome() {
    // Navigazione (delegata su tutto l'header).
    document.querySelectorAll("[data-route]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        const r = el.dataset.route;
        const map = {
          dashboard: "#/dashboard",
          moduli: "#/moduli",
          laboratorio: "#/laboratorio",
          riepilogo: "#/riepilogo"
        };
        go(map[r] || "#/dashboard");
      });
    });

    // Toggle menu mobile
    const toggle = $("#menu-toggle");
    const nav = $(".main-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute(
          "aria-label",
          open ? "Chiudi il menu di navigazione" : "Apri il menu di navigazione"
        );
      });
    }

    // Reset progressi
    const reset = $("#reset-progress");
    if (reset) {
      reset.addEventListener("click", function () {
        const ok = window.confirm(
          "Vuoi azzerare tutti i tuoi progressi (moduli, quiz, attestato)? L'operazione non è reversibile."
        );
        if (!ok) return;
        resetState();
        toast("Progressi azzerati.", "success");
        go("#/dashboard");
        render();
      });
    }

    // Chiudi il menu mobile con Esc.
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileMenu();
    });
  }

  function init() {
    setupChrome();
    setupTheme();
    window.addEventListener("hashchange", render);
    // Rotta iniziale di default.
    if (!location.hash) location.hash = "#/dashboard";
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
