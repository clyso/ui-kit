import { plural } from '../plural';
import type { Locale } from '../types';

/** The kit's words in Italian. */
export const it = {
  code: 'it',
  common: {
    close: 'Chiudi',
    clear: 'Cancella',
    cancel: 'Annulla',
    loading: 'Caricamento in corso',
    copied: 'Copiato',
    copyFailed: 'Impossibile copiare',
    more: 'Mostra altro',
    less: 'Mostra meno',
    remove: 'Rimuovi',
    retry: 'Riprova',
  },
  themePicker: {
    label: 'Tema',
    light: 'Chiaro',
    dark: 'Scuro',
    hc: 'Contrasto elevato',
  },
  languagePicker: {
    label: 'Lingua',
  },
  copyButton: {
    label: 'Copia',
  },
  kbd: {
    sequence: 'poi',
    // As Italian Windows keyboards and Microsoft's Italian docs write them.
    caps: {
      esc: 'Esc',
      tab: 'Tab',
      space: 'Spazio',
      pageUp: 'Pag↑',
      pageDown: 'Pag↓',
      home: 'Home',
      end: 'Fine',
      win: 'Win',
      ctrl: 'Ctrl',
      alt: 'Alt',
      shift: 'Maiusc',
      backspace: 'Backspace',
      delete: 'Canc',
    },
    names: {
      enter: 'Invio',
      escape: 'Esc',
      tab: 'Tab',
      space: 'Spazio',
      up: 'Freccia su',
      down: 'Freccia giù',
      left: 'Freccia sinistra',
      right: 'Freccia destra',
      pageUp: 'Pagina su',
      pageDown: 'Pagina giù',
      home: 'Home',
      end: 'Fine',
      plus: 'Più',
      minus: 'Meno',
      equals: 'Uguale',
      slash: 'Barra',
      backslash: 'Barra rovesciata',
      questionMark: 'Punto interrogativo',
      comma: 'Virgola',
      period: 'Punto',
      semicolon: 'Punto e virgola',
      quote: 'Apostrofo',
      backquote: 'Accento grave',
      leftBracket: 'Parentesi quadra aperta',
      rightBracket: 'Parentesi quadra chiusa',
      // Mac key names as macOS writes them in Italian.
      command: 'Comando',
      control: 'Control',
      option: 'Opzione',
      shift: 'Maiusc',
      macDelete: 'Elimina',
      forwardDelete: 'Elimina in avanti',
      windows: 'Windows',
      alt: 'Alt',
      backspace: 'Backspace',
      delete: 'Canc',
    },
  },
  layout: {
    skipLink: 'Vai al contenuto',
  },
  dashboard: {
    empty: 'Ancora nessun blocco',
    block: (position: number) => `Blocco ${position}`,
    move: (name: string) => `Sposta ${name}`,
    hint: 'I tasti freccia spostano il blocco, Maiusc e i tasti freccia lo ridimensionano.',
    // "ora è in", "ora occupa": no participle to agree with the name's gender.
    moved: (name: string, column: number, row: number) =>
      `${name} ora è nella colonna ${column}, riga ${row}`,
    resized: (name: string, columns: number, rows: number) =>
      `${name} ora occupa ${columns} ${plural('it', columns, { one: 'colonna', other: 'colonne' })} per ${rows} ${plural('it', rows, { one: 'riga', other: 'righe' })}`,
    canceled: 'Spostamento annullato',
  },
  splitter: {
    resize: 'Ridimensiona i pannelli',
    collapse: 'Comprimi il pannello',
    expand: 'Espandi il pannello',
  },
  header: {
    menu: 'Apri menu',
    more: 'Altro',
  },
  sidebar: {
    label: 'Principale',
    collapse: 'Comprimi',
    expand: 'Espandi',
    close: 'Chiudi menu',
  },
  bottomBar: {
    label: 'Sezioni principali',
  },
  footer: {
    links: 'Footer',
  },
  densityPicker: {
    label: 'Densità',
    compact: 'Compatta',
    cozy: 'Media',
    comfortable: 'Ampia',
  },
  anchor: {
    label: 'In questa pagina',
  },
  breadcrumbs: {
    label: 'Percorso',
  },
  pagination: {
    label: 'Pagine',
    previous: 'Pagina precedente',
    next: 'Pagina successiva',
    earlierPages: 'Pagine precedenti',
    laterPages: 'Pagine successive',
    hiddenPages: 'Vai alla pagina',
    pageSizeSelect: 'Righe per pagina',
    pageSize: (size: string) => `${size} / pagina`,
    pageOf: (page: string, count: string) => `Pagina ${page} di ${count}`,
  },
  steps: {
    done: 'completato',
    error: 'non riuscito',
  },
  commandPalette: {
    placeholder: 'Cerca',
    recent: 'Recenti',
    removeRecent: 'Rimuovi dai recenti',
    empty: 'Ancora nessun elemento',
    noMatch: (search: string) => `Nessun risultato per “${search}”`,
    hintMove: 'sposta',
    hintOpen: 'apri',
    hintClose: 'chiudi',
  },
  form: {
    required: (label?: string) =>
      label
        ? `Il campo ${label} è obbligatorio.`
        : 'Questo campo è obbligatorio.',
    minLength: (min: number) =>
      `Almeno ${min} ${plural('it', min, { one: 'carattere', other: 'caratteri' })}.`,
    maxLength: (max: number) =>
      `Al massimo ${max} ${plural('it', max, { one: 'carattere', other: 'caratteri' })}.`,
    minItems: (min: number) => `Scegline almeno ${min}.`,
    maxItems: (max: number) => `Scegline al massimo ${max}.`,
    minValue: (min: number) => `Almeno ${min}.`,
    maxValue: (max: number) => `Al massimo ${max}.`,
    pattern: 'Formato non valido.',
    invalid: 'Valore non valido.',
  },
  input: {
    reveal: 'Mostra password',
    hide: 'Nascondi password',
  },
  inputNumber: {
    decrease: 'Diminuisci',
    increase: 'Aumenta',
  },
  codeEditor: {
    keysHint:
      'Tab e Maiusc+Tab aumentano e riducono il rientro. Premi Esc, poi Tab, per uscire dall’editor.',
  },
  select: {
    noOptions: 'Nessuna opzione',
    noMatch: (search: string) => `Nessun risultato per “${search}”`,
    more: (count: number) =>
      plural('it', count, { one: `+${count} altro`, other: `+${count} altri` }),
    remove: (name: string) => `Rimuovi ${name}`,
    // "Elemento rimosso" keeps the participle clear of the name's gender.
    removed: (name: string) => `Elemento rimosso: ${name}`,
  },
  slider: {
    start: 'minimo',
    end: 'massimo',
  },
  tagInput: {
    remove: (tag: string) => `Rimuovi ${tag}`,
    removed: (tag: string) => `Tag rimosso: ${tag}`,
    duplicate: (tag: string) => `“${tag}” è già nell’elenco.`,
  },
  keyValueInput: {
    key: 'Chiave',
    value: 'Valore',
    add: 'Aggiungi',
    noValue: 'Nessun valore',
    keyName: (index: number) => `Chiave ${index + 1}`,
    valueName: (index: number) => `Valore ${index + 1}`,
    remove: (key: string, index: number) =>
      `Rimuovi ${key || `riga ${index + 1}`}`,
    required: 'Inserisci una chiave.',
    duplicate: (key: string) => `“${key}” è presente anche in un’altra riga.`,
    pattern: (key: string) => `“${key}” non è una chiave valida.`,
    limit: (count: number, max: number) => `${count} di ${max}`,
  },
  dateTimePicker: {
    previousMonth: 'Mese precedente',
    nextMonth: 'Mese successivo',
    previousYear: 'Anno precedente',
    nextYear: 'Anno successivo',
    previousYears: '12 anni precedenti',
    nextYears: '12 anni successivi',
    chooseMonth: 'Scegli il mese',
    chooseYear: 'Scegli l’anno',
    backToDays: 'Torna ai giorni',
    // "Ora" is the time heading; "Adesso" keeps the button distinct.
    now: 'Adesso',
    confirm: 'Conferma',
    dialog: 'Scegli una data',
    timeDialog: 'Scegli un orario',
    time: 'UTC',
    timeLocal: 'Ora',
    startDate: 'Data di inizio',
    endDate: 'Data di fine',
    pickStart: 'Scegli una data di inizio',
    pickEnd: 'Scegli una data di fine',
    from: 'Da',
    to: 'A',
    startTime: 'Ora di inizio',
    endTime: 'Ora di fine',
    days: (count: number) =>
      plural('it', count, { one: `${count} giorno`, other: `${count} giorni` }),
    invalid: 'Data non accettata da questo campo.',
  },
  uploadDrop: {
    text: 'Trascina qui il file',
    textMany: 'Trascina qui i file o le cartelle',
    textFolder: 'Trascina qui una cartella o fai clic per sceglierne una',
    drop: 'Rilascia qui il file',
    dropMany: 'Rilascia qui i file o le cartelle',
    maxSize: (size: string) => `max ${size}`,
    rejectType: (path: string) => `“${path}” non è di un tipo accettato.`,
    rejectSize: (path: string, size: string) => `“${path}” supera ${size}.`,
    rejectFull: 'Non è possibile aggiungere altri file.',
    rejectTooMany: (path: string) => `“${path}” è un file di troppo.`,
    rejectOnlyOne: 'È possibile aggiungere un solo file.',
    rejectedCount: (count: number) =>
      plural('it', count, {
        one: `${count} file non è stato aggiunto:`,
        other: `${count} file non sono stati aggiunti:`,
      }),
    rejectedMore: (count: number) =>
      plural('it', count, {
        one: `e ${count} altro.`,
        other: `e altri ${count}.`,
      }),
  },
  uploadItem: {
    pending: 'In attesa',
    success: 'Caricato',
    error: 'Caricamento non riuscito',
    deleting: 'Eliminazione in corso',
    remove: (name: string) => `Rimuovi ${name}`,
    delete: (name: string) => `Elimina ${name}`,
    cancel: (name: string) => `Annulla il caricamento di ${name}`,
    retry: (name: string) => `Riprova a caricare ${name}`,
    removing: (name: string) => `Eliminazione di ${name} in corso`,
    confirmDelete: (name: string) => `Eliminare ${name}?`,
    confirmDeleteOk: 'Elimina',
  },
  avatarGroup: {
    more: (count: number, names: string[]): string =>
      `${count} in più: ${names.join(', ')}`,
  },
  persona: {
    bot: 'bot',
  },
  booleanIndicator: {
    yes: 'Sì',
    no: 'No',
    unknown: 'Sconosciuto',
  },
  descriptionList: {
    noValue: 'Nessun valore',
  },
  helpTip: {
    label: 'Guida',
  },
  tree: {
    empty: 'Nessun elemento',
  },
  codeBlock: {
    copy: 'Copia',
  },
  diffView: {
    changes: (count: number): string =>
      plural('it', count, {
        one: `${count} modifica`,
        other: `${count} modifiche`,
      }),
    fold: (count: number): string =>
      plural('it', count, {
        one: `${count} riga invariata`,
        other: `${count} righe invariate`,
      }),
    empty: 'Nessuna modifica',
    breaks: 'Differiscono solo le interruzioni di riga',
    // Feminine: they stand for "riga" (line).
    removed: 'Rimossa',
    added: 'Aggiunta',
  },
  player: {
    label: 'Registrazione',
    play: 'Riproduci',
    pause: 'Pausa',
    replay: 'Riproduci di nuovo',
    start: 'Vai all’inizio',
    end: 'Vai alla fine',
    back: (seconds: number): string =>
      `Indietro di ${seconds} ${plural('it', seconds, { one: 'secondo', other: 'secondi' })}`,
    forward: (seconds: number): string =>
      `Avanti di ${seconds} ${plural('it', seconds, { one: 'secondo', other: 'secondi' })}`,
    seek: 'Barra di avanzamento',
    time: (hours: number, minutes: number, seconds: number): string => {
      const part = (count: number, one: string, other: string) =>
        `${count} ${plural('it', count, { one, other })}`;

      return [
        hours > 0 ? part(hours, 'ora', 'ore') : '',
        hours > 0 || minutes > 0 ? part(minutes, 'minuto', 'minuti') : '',
        part(seconds, 'secondo', 'secondi'),
      ]
        .filter(Boolean)
        .join(' ');
    },
    position: (current: string, total: string): string =>
      `${current} di ${total}`,
    speed: 'Velocità di riproduzione',
    rate: (rate: number): string => `${rate.toLocaleString('it')}×`,
  },
  dataTable: {
    selectAll: 'Seleziona tutte le righe',
    selectRow: (name: string) => `Seleziona ${name}`,
    openRow: (name: string) => `Espandi ${name}`,
    closeRow: (name: string) => `Comprimi ${name}`,
    expandColumn: 'Espandi',
    resizeColumn: (label: string) => `Ridimensiona ${label}`,
    errorTitle: 'Impossibile caricare le righe',
    empty: 'Ancora nessun elemento',
    noMatch: 'Nessun risultato con questi filtri',
    noMatchDescription:
      'Modifica la ricerca o i filtri per vedere altri risultati.',
  },
  columnPicker: {
    label: 'Colonne',
    reset: 'Ripristina',
    moveUp: (label: string) => `Sposta ${label} in alto`,
    moveDown: (label: string) => `Sposta ${label} in basso`,
    moved: (label: string, position: number, total: number) =>
      `${label}, posizione ${position} di ${total}`,
  },
  terminal: {
    label: 'Terminale',
    inputLabel: 'Input del terminale',
    fileName: 'terminale',
    search: 'Cerca nell’output',
    previous: 'Risultato precedente',
    next: 'Risultato successivo',
    closeSearch: 'Chiudi la ricerca',
    matches: (current: number, total: number) => `${current} di ${total}`,
    noMatches: 'Nessun risultato',
    copy: 'Copia l’output',
    download: 'Scarica l’output',
    clear: 'Cancella',
    latest: 'Più recenti',
    leave: 'Premi Esc, poi Tab, per uscire dal terminale',
  },
  logViewer: {
    label: 'Log',
    loading: 'Caricamento…',
    count: (total: number) =>
      `${total.toLocaleString('it')} ${plural('it', total, { one: 'riga', other: 'righe' })}`,
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString('it')} di ${total.toLocaleString('it')} ${plural('it', total, { one: 'riga', other: 'righe' })}`,
    levelFilter: 'Livello di log',
    all: 'tutti',
    debug: 'debug',
    info: 'info',
    warn: 'avviso',
    error: 'errore',
    search: 'Cerca nel log',
    tailing: 'in tempo reale',
    latest: 'Più recenti',
    noMatch: 'Nessuna riga corrisponde.',
    empty: 'Ancora nessuna riga.',
  },
  chart: {
    noReading: 'nessuna rilevazione',
    keysHint: 'Usa i tasti freccia per leggere i valori.',
  },
  lineChart: {
    name: 'Grafico a linee',
    role: 'grafico a linee',
    range: (name: string, first: string, last: string) =>
      `${name} da ${first} a ${last}`,
    noReadings: (name: string) => `${name} senza rilevazioni`,
    // A dash: "da … a …" before a date would need an article ("dal 3 dic").
    timeRange: (from: string, to: string) => `${from} – ${to}`,
    zoomHint:
      'Più e Meno aumentano e riducono lo zoom, Esc mostra l’intero periodo.',
    resetZoom: 'Reimposta zoom',
    empty: 'Nessun dato per questo intervallo',
  },
  barChart: {
    empty: 'Ancora niente da confrontare',
  },
  stackedBar: {
    name: 'Barra in pila',
    role: 'barra in pila',
    other: 'Altro',
    empty: 'Ancora niente da suddividere',
  },
  gauge: {
    noData: 'nessun dato',
    limit: (percent: string) => `limite ${percent}`,
  },
  heatmap: {
    name: 'Mappa di calore',
    role: 'mappa di calore',
    peak: (row: string, column: string, value: string) =>
      `picco ${row} alle ${column}, ${value}`,
    quiet: 'nessuna attività',
    empty: 'Nessuna attività registrata',
    less: 'Meno',
    more: 'Più',
  },
  alert: {
    dismiss: 'Ignora',
  },
  toast: {
    dismiss: 'Ignora',
  },
  progress: {
    step: (step: string, steps: string) => `Passaggio ${step} di ${steps}`,
    success: 'Completato',
    warning: 'Avviso',
    error: 'Non riuscito',
  },
  dialog: {
    confirm: 'Conferma',
    ok: 'OK',
    confirmName: 'Digita il nome per confermare',
  },
  popconfirm: {
    confirm: 'Conferma',
  },
  drawer: {
    resize: 'Ridimensiona',
  },
  notificationCenter: {
    title: 'Notifiche',
    // English passes only the written count here, so the words are chosen
    // to read right for any number ("da leggere", "novità").
    bellUnread: (shown: string) => `Notifiche, ${shown} da leggere`,
    all: 'Tutte',
    unread: 'Non lette',
    mentions: 'Menzioni',
    alerts: 'Avvisi',
    newCount: (shown: string) => `${shown} novità`,
    markAllRead: 'Segna tutte come lette',
    unreadDot: 'Non letta',
    today: 'Oggi',
    yesterday: 'Ieri',
    caughtUp: 'Sei in pari',
    caughtUpDescription:
      'Non è successo nulla dall’ultima volta che hai controllato.',
    empty: 'Ancora nessun elemento',
    loading: 'Caricamento delle notifiche',
    undated: 'Senza data',
    types: {
      success: 'Operazione riuscita',
      info: 'Informazione',
      warning: 'Avviso',
      error: 'Errore',
      mention: 'Menzione',
    },
  },
  copyAs: {
    label: 'Copia come',
  },
  ledger: {
    all: 'Tutte',
    destructive: 'Distruttiva',
    config: 'Configurazione',
    bots: 'Bot',
    filter: 'Mostra',
    empty: 'Nessuna voce registrata',
    bot: 'bot',
    high: 'Impatto elevato',
    routine: 'Ordinaria',
  },
  shortcutOverlay: {
    title: 'Scorciatoie da tastiera',
    count: (shown: string, count: number) =>
      plural('it', count, {
        one: `${shown} scorciatoia`,
        other: `${shown} scorciatoie`,
      }),
  },
} satisfies Locale;
