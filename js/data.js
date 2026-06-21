/* =============================================================
   Imparare l'AI con Claude — Dati dei contenuti
   -------------------------------------------------------------
   Tutti i contenuti didattici sono organizzati qui in un unico
   array di moduli. Ogni modulo contiene: titolo, icona, obiettivi,
   testo breve, esempi, confronto prompt prima/dopo, quiz con
   risposte corrette e feedback, e un'attivita' pratica.

   NOTA SULLA SIMULAZIONE: questa app NON si collega a nessuna API
   di intelligenza artificiale. Tutte le "risposte AI" mostrate sono
   esempi statici scritti a mano oppure generati da semplici regole
   locali, a scopo puramente dimostrativo.
   ============================================================= */

const MODULES = [
  /* ---------------------------------------------------------- */
  {
    id: "cosa-e-ai",
    title: "Cos'è l'AI (e cosa non è)",
    icon: "🧭",
    tagline: "Partiamo dalle basi, senza tecnicismi.",
    objectives: [
      "Capire in parole semplici cos'è l'intelligenza artificiale generativa.",
      "Distinguere i miti dalla realtà su ciò che l'AI può fare.",
      "Riconoscere che un assistente AI non 'pensa' né 'capisce' come una persona."
    ],
    shortText:
      "Un assistente AI come Claude è un programma addestrato a riconoscere schemi nel linguaggio. " +
      "Ha letto enormi quantità di testo e, da lì, ha imparato a prevedere quali parole hanno senso " +
      "una dopo l'altra. Non possiede coscienza, opinioni o esperienze: produce testo plausibile a " +
      "partire da quello che gli scrivi. È uno strumento potente per scrivere, riassumere, spiegare e " +
      "fare brainstorming, ma resta sempre uno strumento: la responsabilità delle decisioni rimane tua.",
    examples: [
      {
        icon: "✅",
        label: "L'AI è brava a…",
        text: "Riformulare un testo, proporre idee, spiegare un concetto in modo semplice, tradurre, creare bozze."
      },
      {
        icon: "⚠️",
        label: "L'AI fatica con…",
        text: "Fatti molto recenti, calcoli complessi, fonti precise e verificabili, eventi della tua vita personale."
      },
      {
        icon: "🚫",
        label: "L'AI non…",
        text: "Non 'sa' cosa è vero, non ha emozioni reali e non sostituisce il giudizio di una persona esperta."
      }
    ],
    promptComparison: {
      before: "Parlami dei cani.",
      after:
        "Spiega in 3 frasi semplici, adatte a un bambino di 8 anni, perché i cani sono considerati " +
        "animali fedeli. Usa un tono allegro.",
      whyBetter: [
        "Indica la lunghezza desiderata (3 frasi).",
        "Specifica il pubblico (un bambino di 8 anni).",
        "Definisce il tono (allegro) e l'angolo (la fedeltà)."
      ]
    },
    quiz: [
      {
        question: "Cosa fa, in sostanza, un assistente AI generativo come Claude?",
        options: [
          "Prevede e compone testo plausibile basandosi su schemi appresi.",
          "Cerca la risposta esatta in un database sempre aggiornato.",
          "Ragiona e prova emozioni proprio come una persona.",
          "Si collega in tempo reale a tutte le notizie del mondo."
        ],
        correctIndex: 0,
        feedbackCorrect:
          "Esatto: l'AI compone testo plausibile a partire dagli schemi del linguaggio che ha appreso.",
        feedbackWrong:
          "Non proprio. L'AI non consulta un database aggiornato né prova emozioni: prevede e compone testo plausibile.",
        topic: "Come funziona davvero l'AI"
      },
      {
        question: "Quale di queste affermazioni è VERA?",
        options: [
          "L'AI capisce il significato delle cose come una persona.",
          "L'AI è uno strumento utile, ma la decisione finale resta umana.",
          "L'AI dice sempre la verità.",
          "L'AI non sbaglia mai sui fatti."
        ],
        correctIndex: 1,
        feedbackCorrect:
          "Giusto: l'AI è un valido strumento, ma il giudizio e la responsabilità restano nostri.",
        feedbackWrong:
          "Attenzione: l'AI può sbagliare e non 'capisce' davvero. È uno strumento, la decisione resta umana.",
        topic: "Limiti e responsabilità"
      }
    ],
    practice: {
      title: "La tua prima richiesta consapevole",
      task:
        "Immagina di voler chiedere all'AI di spiegarti un concetto che non conosci. Scrivi una richiesta " +
        "che includa: l'argomento, il tuo livello di partenza e quanto vuoi che sia lunga la risposta.",
      starterPrompt: "Spiegami ____ come se non ne sapessi nulla, in circa ____ frasi.",
      checklist: [
        "Hai indicato chiaramente l'argomento?",
        "Hai detto qual è il tuo livello (es. principiante)?",
        "Hai dato un'idea della lunghezza o del formato?"
      ]
    }
  },

  /* ---------------------------------------------------------- */
  {
    id: "come-funziona",
    title: "Come funziona un assistente come Claude",
    icon: "⚙️",
    tagline: "Token, previsioni e perché a volte 'inventa'.",
    objectives: [
      "Capire cosa sono i 'token' e la previsione della parola successiva.",
      "Sapere perché l'AI può generare informazioni sbagliate ma dette con sicurezza.",
      "Conoscere il concetto di 'data limite delle conoscenze' (knowledge cutoff)."
    ],
    shortText:
      "Per l'AI, il testo è diviso in piccoli pezzi chiamati 'token' (parole o parti di parole). " +
      "Il modello prevede il token successivo più probabile, uno dopo l'altro, fino a comporre la risposta. " +
      "Questo spiega due cose importanti: primo, l'AI può scrivere in modo fluente e convincente anche " +
      "quando il contenuto è impreciso; secondo, conosce solo ciò su cui è stata addestrata fino a una " +
      "certa data. Quando 'inventa' fatti plausibili ma falsi, si parla di 'allucinazione'.",
    examples: [
      {
        icon: "🧩",
        label: "Token",
        text: "La frase 'Buongiorno!' può essere divisa in pezzi come 'Buon', 'giorno', '!'. L'AI lavora su questi pezzi."
      },
      {
        icon: "🔮",
        label: "Previsione",
        text: "Dato 'Il cielo è...', il modello stima che 'azzurro' sia molto probabile e lo propone."
      },
      {
        icon: "🌀",
        label: "Allucinazione",
        text: "L'AI può citare un libro o una data che 'suona giusta' ma non esiste. Va sempre verificato."
      }
    ],
    promptComparison: {
      before: "Quali sono le ultime notizie di oggi?",
      after:
        "Spiegami come dovrei verificare una notizia recente. Elenca 4 passaggi pratici e ricordami che " +
        "tu potresti non conoscere gli eventi più recenti.",
      whyBetter: [
        "Non chiede all'AI fatti recenti che potrebbe non conoscere.",
        "Sfrutta l'AI per ciò in cui è brava: spiegare un metodo.",
        "Tiene conto del limite temporale delle conoscenze dell'AI."
      ]
    },
    quiz: [
      {
        question: "Cos'è un'allucinazione dell'AI?",
        options: [
          "Un errore tecnico che blocca il programma.",
          "Un'informazione inventata ma presentata come se fosse vera.",
          "Una funzione speciale per generare immagini.",
          "Un messaggio di avviso che compare sullo schermo."
        ],
        correctIndex: 1,
        feedbackCorrect:
          "Corretto: l'allucinazione è un'informazione plausibile ma falsa. Per questo serve verificare.",
        feedbackWrong:
          "In realtà l'allucinazione è quando l'AI presenta come vera un'informazione che ha inventato.",
        topic: "Allucinazioni e verifica"
      },
      {
        question: "Perché l'AI potrebbe non conoscere un evento di ieri?",
        options: [
          "Perché ignora di proposito le notizie.",
          "Perché è addestrata su dati fino a una certa data (knowledge cutoff).",
          "Perché le notizie non le interessano.",
          "Perché cancella i dati ogni notte."
        ],
        correctIndex: 1,
        feedbackCorrect:
          "Esatto: il modello conosce ciò su cui è stato addestrato fino a una certa data limite.",
        feedbackWrong:
          "La ragione è il 'knowledge cutoff': l'AI conosce i dati solo fino a una certa data di addestramento.",
        topic: "Limiti temporali delle conoscenze"
      }
    ],
    practice: {
      title: "Riconoscere i limiti",
      task:
        "Scrivi una richiesta in cui chiedi all'AI di aiutarti su qualcosa in cui è brava (spiegare, " +
        "riassumere, riformulare), evitando di chiedere fatti molto recenti o numeri precisi da verificare.",
      starterPrompt: "Aiutami a riassumere questo testo in punti chiave: ____",
      checklist: [
        "La richiesta sfrutta un punto di forza dell'AI (spiegare/riassumere/riformulare)?",
        "Hai evitato di chiedere dati recentissimi o cifre da verificare?",
        "È chiaro cosa vuoi ottenere?"
      ]
    }
  },

  /* ---------------------------------------------------------- */
  {
    id: "arte-del-prompt",
    title: "L'arte del prompt",
    icon: "✍️",
    tagline: "Richieste chiare, risposte migliori.",
    objectives: [
      "Imparare gli ingredienti di un buon prompt: contesto, obiettivo, formato.",
      "Evitare richieste vaghe che producono risposte generiche.",
      "Saper iterare: migliorare il prompt invece di accontentarsi."
    ],
    shortText:
      "Un buon prompt è come una buona richiesta a un collega: più è chiaro, migliore è il risultato. " +
      "Gli ingredienti chiave sono quattro. CONTESTO: spiega la situazione e per chi è il testo. OBIETTIVO: " +
      "di' cosa vuoi ottenere. FORMATO: indica lunghezza, struttura o stile (elenco, tabella, tono). " +
      "VINCOLI: aggiungi eventuali limiti (evita termini tecnici, usa max 100 parole). Se la prima risposta " +
      "non ti soddisfa, non ripartire da zero: chiedi una modifica precisa.",
    examples: [
      {
        icon: "🎯",
        label: "Contesto + Obiettivo",
        text: "'Sono un volontario; aiutami a scrivere un invito per una raccolta fondi di quartiere.'"
      },
      {
        icon: "📐",
        label: "Formato",
        text: "'Rispondi con un elenco puntato di massimo 5 voci, ognuna di una riga.'"
      },
      {
        icon: "🔁",
        label: "Iterazione",
        text: "'Bene, ora rendilo più breve e con un tono più formale.'"
      }
    ],
    promptComparison: {
      before: "Scrivimi una mail.",
      after:
        "Scrivi una mail breve e cortese per chiedere a un cliente di confermare un appuntamento di martedì " +
        "alle 15. Tono professionale ma cordiale, massimo 6 righe, in italiano.",
      whyBetter: [
        "Dà il contesto (cliente, conferma appuntamento) e i dettagli (martedì, ore 15).",
        "Specifica tono e lunghezza (professionale/cordiale, max 6 righe).",
        "Indica la lingua, evitando ambiguità."
      ]
    },
    quiz: [
      {
        question: "Quali sono ingredienti tipici di un buon prompt?",
        options: [
          "Contesto, obiettivo, formato ed eventuali vincoli.",
          "Solo l'argomento, il più breve possibile.",
          "Parole maiuscole per farsi capire meglio.",
          "Tante domande diverse nello stesso messaggio."
        ],
        correctIndex: 0,
        feedbackCorrect:
          "Perfetto: contesto, obiettivo, formato e vincoli rendono la richiesta chiara ed efficace.",
        feedbackWrong:
          "Un buon prompt unisce contesto, obiettivo, formato ed eventuali vincoli: non basta l'argomento.",
        topic: "Struttura del prompt"
      },
      {
        question: "La prima risposta non ti piace. Qual è l'approccio migliore?",
        options: [
          "Rinunciare subito, l'AI non è adatta.",
          "Riscrivere tutto da capo ogni volta.",
          "Chiedere una modifica precisa (più breve, altro tono, esempi).",
          "Ripetere la stessa identica richiesta finché cambia."
        ],
        correctIndex: 2,
        feedbackCorrect:
          "Esatto: iterare con richieste precise è il modo più rapido per arrivare al risultato.",
        feedbackWrong:
          "Meglio iterare: chiedi una modifica precisa (tono, lunghezza, esempi) invece di ripartire o ripetere.",
        topic: "Iterazione e affinamento"
      }
    ],
    practice: {
      title: "Costruisci un prompt completo",
      task:
        "Pensa a un testo che vorresti davvero scrivere (un annuncio, un messaggio, un riassunto). Crea un " +
        "prompt che contenga contesto, obiettivo e formato. Più avanti potrai provarlo nel Laboratorio Prompt.",
      starterPrompt:
        "Contesto: ____. Obiettivo: ____. Formato: ____ (lunghezza/tono/struttura).",
      checklist: [
        "Hai incluso il contesto (situazione, pubblico)?",
        "Hai dichiarato l'obiettivo (cosa vuoi ottenere)?",
        "Hai specificato un formato (lunghezza, tono o struttura)?"
      ]
    }
  },

  /* ---------------------------------------------------------- */
  {
    id: "verifica-umana",
    title: "Verifica umana e pensiero critico",
    icon: "🔍",
    tagline: "Fidarsi è bene, verificare è meglio.",
    objectives: [
      "Capire perché ogni risposta importante va verificata.",
      "Riconoscere i segnali di una possibile imprecisione.",
      "Adottare un metodo semplice per controllare i contenuti dell'AI."
    ],
    shortText:
      "L'AI scrive in modo sicuro e fluente anche quando sbaglia: per questo la verifica umana è essenziale, " +
      "soprattutto per decisioni importanti (salute, denaro, lavoro, sicurezza). Un metodo semplice: 1) chiediti " +
      "se la risposta è verificabile; 2) controlla nomi, date, numeri e citazioni con fonti affidabili; 3) diffida " +
      "delle risposte troppo perfette o troppo specifiche; 4) usa l'AI per capire e bozzare, non come unica fonte " +
      "di verità. Il pensiero critico resta la tua competenza più importante.",
    examples: [
      {
        icon: "📊",
        label: "Numeri e date",
        text: "Cifre, percentuali e date sono i punti dove l'AI sbaglia più spesso: controllali sempre."
      },
      {
        icon: "📚",
        label: "Citazioni e fonti",
        text: "Se l'AI cita uno studio o un libro, verifica che esista davvero prima di usarlo."
      },
      {
        icon: "🩺",
        label: "Argomenti sensibili",
        text: "Per salute, leggi o soldi, consulta sempre un professionista: l'AI non lo sostituisce."
      }
    ],
    promptComparison: {
      before: "Dammi la cura per il mal di testa.",
      after:
        "Spiegami in modo generale quali cause comuni può avere il mal di testa e quali domande dovrei porre " +
        "al medico. Ricordami che non sei un sostituto del parere medico.",
      whyBetter: [
        "Non chiede una 'cura' definitiva a uno strumento non medico.",
        "Usa l'AI per prepararsi, non per decidere al posto del professionista.",
        "Esplicita il limite: l'AI non sostituisce il medico."
      ]
    },
    quiz: [
      {
        question: "Per quali argomenti è più importante la verifica umana?",
        options: [
          "Solo per i giochi di parole.",
          "Per decisioni importanti come salute, denaro e questioni legali.",
          "Mai: l'AI è sempre affidabile.",
          "Solo quando l'AI lo chiede esplicitamente."
        ],
        correctIndex: 1,
        feedbackCorrect:
          "Giusto: su salute, denaro e diritto la verifica (e spesso un esperto umano) è indispensabile.",
        feedbackWrong:
          "La verifica conta sempre, ma è cruciale per decisioni importanti: salute, denaro, questioni legali.",
        topic: "Quando verificare"
      },
      {
        question: "Quale di questi è un buon segnale per insospettirsi?",
        options: [
          "Una risposta molto specifica con date e cifre precise non verificate.",
          "Una risposta che ti invita a controllare le fonti.",
          "Una risposta che ammette un dubbio.",
          "Una risposta breve e generica."
        ],
        correctIndex: 0,
        feedbackCorrect:
          "Esatto: dettagli molto precisi e non verificati sono proprio dove possono nascondersi gli errori.",
        feedbackWrong:
          "Attenzione: proprio i dettagli precisissimi e non verificati sono i più rischiosi. Controllali.",
        topic: "Segnali di imprecisione"
      }
    ],
    practice: {
      title: "Il tuo metodo di verifica",
      task:
        "Scrivi un breve elenco (3 punti) del metodo che userai per verificare una risposta importante dell'AI " +
        "prima di fidartene. Puoi ispirarti ai passaggi visti nel modulo.",
      starterPrompt: "Quando ricevo una risposta importante, verifico: 1) ____ 2) ____ 3) ____",
      checklist: [
        "Hai incluso il controllo di numeri, date o citazioni?",
        "Hai previsto l'uso di una fonte affidabile esterna?",
        "Hai considerato di consultare un esperto per i temi sensibili?"
      ]
    }
  },

  /* ---------------------------------------------------------- */
  {
    id: "etica-privacy",
    title: "Etica, privacy e uso responsabile",
    icon: "🛡️",
    tagline: "Usare l'AI con metodo e rispetto.",
    objectives: [
      "Sapere quali dati è meglio non condividere con un'AI.",
      "Conoscere i temi di bias, copyright e trasparenza.",
      "Adottare abitudini responsabili nell'uso quotidiano."
    ],
    shortText:
      "Usare l'AI in modo responsabile significa proteggere le persone e dichiarare con onestà quando un " +
      "contenuto è stato creato con l'AI. Evita di inserire dati personali o riservati (tuoi o altrui): " +
      "password, documenti, dati sanitari o segreti aziendali. Ricorda che i modelli possono riflettere " +
      "pregiudizi presenti nei dati (bias) e che i contenuti generati vanno usati con rispetto del diritto " +
      "d'autore. La regola d'oro: l'AI ti assiste, ma sei tu a metterci la firma e la responsabilità.",
    examples: [
      {
        icon: "🔒",
        label: "Privacy",
        text: "Non condividere password, codici, dati sanitari o informazioni riservate di altre persone."
      },
      {
        icon: "⚖️",
        label: "Bias",
        text: "L'AI può ereditare pregiudizi dai dati: leggi con spirito critico, specie su temi delicati."
      },
      {
        icon: "📝",
        label: "Trasparenza",
        text: "Quando ha senso, dichiara che un testo è stato creato o assistito dall'AI."
      }
    ],
    promptComparison: {
      before: "Ecco il mio codice fiscale e i miei dati bancari, gestiscimi le finanze.",
      after:
        "Spiegami, in generale e senza che io ti dia dati personali, come funziona un semplice budget mensile " +
        "con categorie di spesa. Aggiungi un promemoria sulla protezione dei dati sensibili.",
      whyBetter: [
        "Non condivide dati personali o sensibili con lo strumento.",
        "Chiede una spiegazione generale, sicura e utile.",
        "Rinforza la buona abitudine di proteggere i propri dati."
      ]
    },
    quiz: [
      {
        question: "Quale di questi dati è meglio NON condividere con un'AI?",
        options: [
          "Una domanda generica su come scrivere una mail.",
          "Le tue password o i dati bancari.",
          "La richiesta di spiegare un concetto.",
          "Un testo pubblico che vuoi riassumere."
        ],
        correctIndex: 1,
        feedbackCorrect:
          "Corretto: password e dati bancari non vanno mai condivisi. Proteggi sempre le informazioni sensibili.",
        feedbackWrong:
          "Attento: password e dati bancari sono proprio ciò che NON va condiviso con un'AI.",
        topic: "Privacy e dati sensibili"
      },
      {
        question: "Cosa significa che un modello può avere dei 'bias'?",
        options: [
          "Che è più veloce di altri modelli.",
          "Che può riflettere pregiudizi presenti nei dati di addestramento.",
          "Che funziona solo in inglese.",
          "Che si spegne quando è stanco."
        ],
        correctIndex: 1,
        feedbackCorrect:
          "Esatto: il bias è la tendenza a riflettere pregiudizi presenti nei dati. Serve spirito critico.",
        feedbackWrong:
          "Il 'bias' indica pregiudizi che il modello può ereditare dai dati. Per questo va letto con senso critico.",
        topic: "Bias e spirito critico"
      }
    ],
    practice: {
      title: "Le tue regole d'uso responsabile",
      task:
        "Scrivi 3 regole personali che vuoi seguire usando l'AI (es. cosa non condividere, quando verificare, " +
        "quando dichiarare l'uso dell'AI). Sarà il tuo piccolo codice di condotta.",
      starterPrompt: "Le mie regole: 1) Non condivido mai ____ 2) Verifico sempre ____ 3) Dichiaro quando ____",
      checklist: [
        "Hai una regola sulla protezione dei dati personali?",
        "Hai una regola sulla verifica dei contenuti?",
        "Hai una regola sulla trasparenza o sul rispetto altrui?"
      ]
    }
  }
];

/* =============================================================
   LABORATORIO PROMPT — Regole locali (nessuna AI reale)
   -------------------------------------------------------------
   Insieme di regole euristiche usate dal Laboratorio Prompt per
   dare suggerimenti su prompt troppo vaghi. È tutto calcolato in
   locale: nessun dato lascia il dispositivo.
   ============================================================= */

// Parole vaghe che spesso segnalano una richiesta poco chiara.
const VAGUE_WORDS = [
  "cosa", "cose", "roba", "qualcosa", "qualcuno", "varie", "ecc",
  "eccetera", "stuff", "un po'", "un po", "meglio", "bene", "carino",
  "interessante", "generico", "normale", "veloce", "tanto", "poco"
];

// Verbi/parole che indicano un obiettivo chiaro nella richiesta.
const ACTION_WORDS = [
  "scrivi", "scrivimi", "riassumi", "spiega", "spiegami", "elenca",
  "traduci", "correggi", "genera", "crea", "proponi", "confronta",
  "trasforma", "riformula", "descrivi", "analizza", "suggerisci",
  "migliora", "semplifica", "organizza", "pianifica", "calcola",
  "classifica", "ordina"
];

// Indizi che il formato/lunghezza è stato specificato.
const FORMAT_HINTS = [
  "elenco", "punti", "puntato", "tabella", "paragraf", "frasi",
  "righe", "parole", "breve", "lungo", "tono", "formale", "informale",
  "passi", "passaggi", "passo", "schema", "lista", "max", "massimo",
  "caratteri", "formato", "titol"
];

// Indizi che è stato indicato un pubblico/destinatario.
const AUDIENCE_HINTS = [
  "bambino", "bambini", "principiante", "principianti", "esperto",
  "studente", "cliente", "collega", "anziano", "anziani", "per un",
  "per una", "adatto a", "rivolto a", "pubblico", "destinatari", "team"
];
