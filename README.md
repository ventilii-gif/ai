# Imparare l'AI con Claude 🤖

Webapp educativa **in italiano**, pensata per **principianti assoluti**, per imparare a usare
l'intelligenza artificiale **con metodo e spirito critico**.

È una **Single Page Application** in **HTML, CSS e JavaScript vanilla**: nessuna libreria, nessun
build, nessuna dipendenza. Si apre direttamente nel browser.

> ⚠️ **Importante:** questa app **non si collega a nessuna API di AI reale**. Tutte le "risposte AI"
> mostrate (suggerimenti del laboratorio, versioni migliorate dei prompt, ecc.) sono **simulazioni
> locali** generate da semplici regole, a scopo puramente didattico.

---

## ✨ Cosa include

- **Dashboard** con progresso utente (anello percentuale, badge, statistiche dei quiz).
- **5 moduli didattici** con obiettivi, lezione breve, esempi e attività pratica:
  1. Cos'è l'AI (e cosa non è)
  2. Come funziona un assistente come Claude
  3. L'arte del prompt
  4. Verifica umana e pensiero critico
  5. Etica, privacy e uso responsabile
- **Quiz interattivi** con controllo delle risposte e feedback immediato.
- **Confronto prompt prima/dopo** (`PromptComparison`).
- **Laboratorio Prompt** (`PromptLab`): analizza un prompt e dà **suggerimenti automatici a regole**
  per le richieste troppo vaghe, con punteggio di chiarezza e versione migliorata dimostrativa.
- **Pagina di riepilogo** con i **badge di completamento** e il **riepilogo degli errori più frequenti**.
- **Attestato finale testuale** copiabile e scaricabile (`.txt`).
- **Tema chiaro/scuro** 🌙 con interruttore nell'header: la modalità scura è pensata per il
  **risparmio energetico** (utile sugli schermi OLED) e il comfort visivo. La preferenza è salvata
  in locale, rispetta `prefers-color-scheme` di sistema e si applica senza "flash" al caricamento.

## 🧩 Componenti principali

`Header` · `ProgressTracker` · `ModuleCard` · `LessonPanel` (Panel) · `PromptComparison` ·
`PromptLab` · `QuizCard` · `FeedbackBox` · `FinalCertificate`

I contenuti sono organizzati in un unico array di moduli (`MODULES` in `js/data.js`), ciascuno con
titolo, obiettivi, testo breve, esempi, confronto prompt, quiz (con risposte corrette e feedback) e
attività pratica.

## 🗂️ Struttura del progetto

```
.
├── index.html        # Struttura della pagina e shell della SPA
├── css/
│   └── styles.css    # Tema "laboratorio digitale", responsive e accessibile
└── js/
    ├── data.js       # Contenuti dei moduli + regole del Laboratorio Prompt
    └── app.js        # Stato, router, componenti e logica interattiva
```

## ▶️ Come avviarla

Nessuna installazione. Apri semplicemente `index.html` nel browser.

In alternativa, con un piccolo server locale (consigliato, così il `localStorage` funziona al meglio):

```bash
# con Python
python3 -m http.server 8000

# oppure con Node (http-server / serve)
npx http-server -p 8000
```

Poi visita `http://localhost:8000`.

## 🔒 Privacy

- **Nessun dato personale viene raccolto né inviato a internet.**
- I progressi (moduli completati, risposte, note, nome per l'attestato) sono salvati **solo in
  locale** nel `localStorage` del browser.
- Il pulsante **"Azzera i miei progressi"** rimuove tutto in qualsiasi momento.

## ♿ Accessibilità

- Contrasto elevato e tipografia leggibile.
- Navigazione completa **da tastiera**, con _skip link_ e gestione del focus tra le viste.
- Ruoli e attributi **ARIA** (progressbar, status/live region, `aria-current`, `aria-label`).
- Icone decorative (emoji) marcate `aria-hidden`, con etichette testuali per le informazioni utili.
- Layout **responsive** (mobile-first) e supporto a `prefers-reduced-motion`.
- **Tema chiaro/scuro** con contrasto elevato in entrambe le modalità; l'interruttore espone
  `aria-pressed` e un'etichetta che cambia in base allo stato.

## 🧠 Messaggio educativo di fondo

L'AI è uno **strumento da esplorare con metodo**, non una fonte di verità assoluta. In ogni modulo
si ricorda l'importanza della **verifica umana**, dei **limiti dell'AI** (allucinazioni, data limite
delle conoscenze, bias) e dell'**uso responsabile** dei dati.
