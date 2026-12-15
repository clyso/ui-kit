import { plural } from '../plural';
import type { Locale } from '../types';

/** The kit's words in German. */
export const de = {
  code: 'de',
  common: {
    close: 'Schließen',
    // "Leeren", not "Löschen": the field is emptied, nothing is deleted.
    clear: 'Leeren',
    cancel: 'Abbrechen',
    loading: 'Wird geladen',
    copied: 'Kopiert',
    copyFailed: 'Kopieren fehlgeschlagen',
    more: 'Mehr',
    less: 'Weniger',
    remove: 'Entfernen',
    retry: 'Erneut versuchen',
  },
  themePicker: {
    label: 'Theme',
    light: 'Hell',
    dark: 'Dunkel',
    hc: 'Hoher Kontrast',
  },
  languagePicker: {
    label: 'Sprache',
  },
  copyButton: {
    label: 'Kopieren',
  },
  kbd: {
    sequence: 'dann',
    // As German Windows keyboards and menus write them.
    caps: {
      esc: 'Esc',
      tab: 'Tab',
      space: 'Leertaste',
      pageUp: 'Bild↑',
      pageDown: 'Bild↓',
      home: 'Pos1',
      end: 'Ende',
      win: 'Win',
      ctrl: 'Strg',
      alt: 'Alt',
      shift: 'Umschalt',
      backspace: 'Rücktaste',
      delete: 'Entf',
    },
    names: {
      enter: 'Eingabetaste',
      escape: 'Escape',
      tab: 'Tab',
      space: 'Leertaste',
      up: 'Pfeil nach oben',
      down: 'Pfeil nach unten',
      left: 'Pfeil nach links',
      right: 'Pfeil nach rechts',
      pageUp: 'Bild auf',
      pageDown: 'Bild ab',
      home: 'Pos1',
      end: 'Ende',
      plus: 'Plus',
      minus: 'Minus',
      equals: 'Gleich',
      slash: 'Schrägstrich',
      backslash: 'Umgekehrter Schrägstrich',
      questionMark: 'Fragezeichen',
      comma: 'Komma',
      period: 'Punkt',
      semicolon: 'Semikolon',
      // The key's sign is ', which German calls an apostrophe.
      quote: 'Apostroph',
      backquote: 'Gravis',
      leftBracket: 'Linke eckige Klammer',
      rightBracket: 'Rechte eckige Klammer',
      // macOS names: Befehl (⌘), Wahltaste (⌥).
      command: 'Befehl',
      control: 'Steuerung',
      option: 'Wahltaste',
      shift: 'Umschalt',
      macDelete: 'Löschtaste',
      forwardDelete: 'Vorwärts löschen',
      windows: 'Windows',
      alt: 'Alt',
      backspace: 'Rücktaste',
      delete: 'Entfernen',
    },
  },
  layout: {
    skipLink: 'Zum Inhalt springen',
  },
  dashboard: {
    empty: 'Noch keine Blöcke',
    block: (position: number) => `Block ${position}`,
    move: (name: string) => `${name} verschieben`,
    hint: 'Pfeiltasten verschieben den Block, Umschalt und Pfeiltasten ändern seine Größe.',
    moved: (name: string, column: number, row: number) =>
      `${name} nach Spalte ${column}, Zeile ${row} verschoben`,
    resized: (name: string, columns: number, rows: number) =>
      `Neue Größe von ${name}: ${columns} ${plural('de', columns, { one: 'Spalte', other: 'Spalten' })} × ${rows} ${plural('de', rows, { one: 'Zeile', other: 'Zeilen' })}`,
    canceled: 'Verschieben abgebrochen',
  },
  splitter: {
    resize: 'Panelgröße ändern',
    collapse: 'Panel einklappen',
    expand: 'Panel ausklappen',
  },
  header: {
    menu: 'Menü öffnen',
    more: 'Mehr',
  },
  sidebar: {
    label: 'Hauptnavigation',
    collapse: 'Einklappen',
    expand: 'Ausklappen',
    close: 'Menü schließen',
  },
  bottomBar: {
    label: 'Hauptbereiche',
  },
  footer: {
    links: 'Footer',
  },
  densityPicker: {
    label: 'Dichte',
    compact: 'Kompakt',
    cozy: 'Mittel',
    comfortable: 'Großzügig',
  },
  anchor: {
    label: 'Auf dieser Seite',
  },
  breadcrumbs: {
    label: 'Breadcrumb',
  },
  pagination: {
    label: 'Seitennavigation',
    previous: 'Vorherige Seite',
    next: 'Nächste Seite',
    earlierPages: 'Vorherige Seiten',
    laterPages: 'Folgende Seiten',
    hiddenPages: 'Zu Seite springen',
    pageSizeSelect: 'Zeilen pro Seite',
    pageSize: (size: string) => `${size} / Seite`,
    pageOf: (page: string, count: string) => `Seite ${page} von ${count}`,
  },
  steps: {
    done: 'abgeschlossen',
    error: 'fehlgeschlagen',
  },
  commandPalette: {
    placeholder: 'Suchen',
    recent: 'Zuletzt verwendet',
    removeRecent: 'Aus „Zuletzt verwendet“ entfernen',
    empty: 'Noch nichts vorhanden',
    noMatch: (search: string) => `Keine Treffer für „${search}“`,
    hintMove: 'navigieren',
    hintOpen: 'öffnen',
    hintClose: 'schließen',
  },
  // Messages and hints use infinitive forms, so the reader is addressed
  // neither as "Sie" nor as "du".
  form: {
    required: (label?: string) =>
      label ? `${label} ist erforderlich.` : 'Dieses Feld ist erforderlich.',
    minLength: (min: number) => `Mindestens ${min} Zeichen.`,
    maxLength: (max: number) => `Höchstens ${max} Zeichen.`,
    minItems: (min: number) => `Mindestens ${min} auswählen.`,
    maxItems: (max: number) => `Höchstens ${max} auswählen.`,
    minValue: (min: number) => `Mindestens ${min}.`,
    maxValue: (max: number) => `Höchstens ${max}.`,
    pattern: 'Nicht im erwarteten Format.',
    invalid: 'Kein gültiger Wert.',
  },
  input: {
    reveal: 'Passwort anzeigen',
    hide: 'Passwort ausblenden',
  },
  inputNumber: {
    decrease: 'Verringern',
    increase: 'Erhöhen',
  },
  codeEditor: {
    keysHint:
      'Tab rückt ein, Umschalt+Tab rückt aus. Esc, dann Tab verlässt den Editor.',
  },
  select: {
    noOptions: 'Keine Optionen',
    noMatch: (search: string) => `Keine Treffer für „${search}“`,
    more: (count: number) => `+${count} weitere`,
    remove: (name: string) => `${name} entfernen`,
    removed: (name: string) => `${name} entfernt`,
  },
  slider: {
    start: 'Minimum',
    end: 'Maximum',
  },
  tagInput: {
    remove: (tag: string) => `${tag} entfernen`,
    removed: (tag: string) => `${tag} entfernt`,
    duplicate: (tag: string) => `„${tag}“ ist bereits in der Liste.`,
  },
  keyValueInput: {
    key: 'Schlüssel',
    value: 'Wert',
    add: 'Hinzufügen',
    noValue: 'Kein Wert',
    keyName: (index: number) => `Schlüssel ${index + 1}`,
    valueName: (index: number) => `Wert ${index + 1}`,
    remove: (key: string, index: number) =>
      `${key || `Zeile ${index + 1}`} entfernen`,
    required: 'Schlüssel eingeben.',
    duplicate: (key: string) =>
      `„${key}“ kommt auch in einer anderen Zeile vor.`,
    pattern: (key: string) => `„${key}“ ist kein gültiger Schlüssel.`,
    limit: (count: number, max: number) => `${count} von ${max}`,
  },
  dateTimePicker: {
    previousMonth: 'Vorheriger Monat',
    nextMonth: 'Nächster Monat',
    previousYear: 'Vorheriges Jahr',
    nextYear: 'Nächstes Jahr',
    previousYears: 'Vorherige 12 Jahre',
    nextYears: 'Nächste 12 Jahre',
    chooseMonth: 'Monat auswählen',
    chooseYear: 'Jahr auswählen',
    backToDays: 'Zurück zur Tagesansicht',
    now: 'Jetzt',
    confirm: 'Übernehmen',
    dialog: 'Datum auswählen',
    timeDialog: 'Uhrzeit auswählen',
    time: 'UTC',
    timeLocal: 'Uhrzeit',
    startDate: 'Startdatum',
    endDate: 'Enddatum',
    pickStart: 'Startdatum auswählen',
    pickEnd: 'Enddatum auswählen',
    from: 'Von',
    to: 'Bis',
    startTime: 'Startzeit',
    endTime: 'Endzeit',
    days: (count: number) =>
      plural('de', count, { one: `${count} Tag`, other: `${count} Tage` }),
    invalid: 'Kein gültiges Datum für dieses Feld.',
  },
  uploadDrop: {
    text: 'Datei hierher ziehen und ablegen',
    textMany: 'Dateien oder Ordner hierher ziehen und ablegen',
    textFolder: 'Ordner hierher ziehen und ablegen oder zum Auswählen klicken',
    drop: 'Datei hier ablegen',
    dropMany: 'Dateien oder Ordner hier ablegen',
    maxSize: (size: string) => `max. ${size}`,
    rejectType: (path: string) => `„${path}“ hat keinen zulässigen Dateityp.`,
    rejectSize: (path: string, size: string) =>
      `„${path}“ ist größer als ${size}.`,
    rejectFull: 'Es können keine weiteren Dateien hinzugefügt werden.',
    rejectTooMany: (path: string) => `„${path}“ ist eine Datei zu viel.`,
    rejectOnlyOne: 'Es kann nur eine Datei hinzugefügt werden.',
    rejectedCount: (count: number) =>
      plural('de', count, {
        one: `${count} Datei wurde nicht hinzugefügt:`,
        other: `${count} Dateien wurden nicht hinzugefügt:`,
      }),
    rejectedMore: (count: number) => `und ${count} weitere.`,
  },
  uploadItem: {
    pending: 'Ausstehend',
    success: 'Hochgeladen',
    error: 'Hochladen fehlgeschlagen',
    deleting: 'Wird gelöscht',
    remove: (name: string) => `${name} entfernen`,
    delete: (name: string) => `${name} löschen`,
    cancel: (name: string) => `Hochladen von ${name} abbrechen`,
    retry: (name: string) => `${name} erneut hochladen`,
    removing: (name: string) => `${name} wird gelöscht`,
    confirmDelete: (name: string) => `${name} löschen?`,
    confirmDeleteOk: 'Löschen',
  },
  avatarGroup: {
    more: (count: number, names: string[]): string =>
      `${count} weitere: ${names.join(', ')}`,
  },
  persona: {
    bot: 'Bot',
  },
  booleanIndicator: {
    yes: 'Ja',
    no: 'Nein',
    unknown: 'Unbekannt',
  },
  descriptionList: {
    noValue: 'Kein Wert',
  },
  helpTip: {
    label: 'Hilfe',
  },
  tree: {
    empty: 'Nichts vorhanden',
  },
  codeBlock: {
    copy: 'Kopieren',
  },
  diffView: {
    changes: (count: number): string =>
      plural('de', count, {
        one: `${count} Änderung`,
        other: `${count} Änderungen`,
      }),
    fold: (count: number): string =>
      plural('de', count, {
        one: `${count} unveränderte Zeile`,
        other: `${count} unveränderte Zeilen`,
      }),
    empty: 'Keine Änderungen',
    breaks: 'Nur die Zeilenumbrüche unterscheiden sich',
    removed: 'Entfernt',
    added: 'Hinzugefügt',
  },
  player: {
    label: 'Aufnahme',
    play: 'Abspielen',
    pause: 'Pause',
    replay: 'Erneut abspielen',
    start: 'Zum Anfang',
    end: 'Zum Ende',
    back: (seconds: number): string =>
      plural('de', seconds, {
        one: `${seconds} Sekunde zurück`,
        other: `${seconds} Sekunden zurück`,
      }),
    forward: (seconds: number): string =>
      plural('de', seconds, {
        one: `${seconds} Sekunde vor`,
        other: `${seconds} Sekunden vor`,
      }),
    seek: 'Wiedergabeposition',
    time: (hours: number, minutes: number, seconds: number): string => {
      const part = (count: number, one: string, other: string) =>
        `${count} ${plural('de', count, { one, other })}`;

      return [
        hours > 0 ? part(hours, 'Stunde', 'Stunden') : '',
        hours > 0 || minutes > 0 ? part(minutes, 'Minute', 'Minuten') : '',
        part(seconds, 'Sekunde', 'Sekunden'),
      ]
        .filter(Boolean)
        .join(' ');
    },
    position: (current: string, total: string): string =>
      `${current} von ${total}`,
    speed: 'Wiedergabegeschwindigkeit',
    // German writes a decimal comma: "1,5×".
    rate: (rate: number): string => `${rate.toLocaleString('de')}×`,
  },
  dataTable: {
    selectAll: 'Alle Zeilen auswählen',
    selectRow: (name: string) => `${name} auswählen`,
    openRow: (name: string) => `${name} ausklappen`,
    closeRow: (name: string) => `${name} einklappen`,
    expandColumn: 'Ausklappen',
    resizeColumn: (label: string) => `Breite von ${label} ändern`,
    errorTitle: 'Zeilen konnten nicht geladen werden',
    empty: 'Noch nichts vorhanden',
    noMatch: 'Keine Einträge passen zu den Filtern',
    noMatchDescription: 'Suche oder Filter ändern, um mehr anzuzeigen.',
  },
  columnPicker: {
    label: 'Spalten',
    reset: 'Zurücksetzen',
    moveUp: (label: string) => `${label} nach oben verschieben`,
    moveDown: (label: string) => `${label} nach unten verschieben`,
    moved: (label: string, position: number, total: number) =>
      `${label}, Position ${position} von ${total}`,
  },
  terminal: {
    label: 'Terminal',
    inputLabel: 'Terminaleingabe',
    fileName: 'terminal',
    search: 'Ausgabe durchsuchen',
    previous: 'Vorheriger Treffer',
    next: 'Nächster Treffer',
    closeSearch: 'Suche schließen',
    matches: (current: number, total: number) => `${current} von ${total}`,
    noMatches: 'Keine Treffer',
    copy: 'Ausgabe kopieren',
    download: 'Ausgabe herunterladen',
    clear: 'Leeren',
    latest: 'Neueste',
    leave: 'Esc, dann Tab verlässt das Terminal',
  },
  logViewer: {
    label: 'Log',
    loading: 'Wird geladen…',
    count: (total: number) =>
      `${total.toLocaleString('de')} ${plural('de', total, { one: 'Zeile', other: 'Zeilen' })}`,
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString('de')} von ${total.toLocaleString('de')} ${plural('de', total, { one: 'Zeile', other: 'Zeilen' })}`,
    levelFilter: 'Log-Level',
    all: 'alle',
    // Log level names stay as the logs write them.
    debug: 'debug',
    info: 'info',
    warn: 'warn',
    error: 'error',
    search: 'Log durchsuchen',
    tailing: 'live',
    latest: 'Neueste',
    noMatch: 'Keine passenden Zeilen.',
    empty: 'Noch keine Zeilen.',
  },
  chart: {
    noReading: 'kein Messwert',
    keysHint: 'Mit den Pfeiltasten lassen sich die Werte ablesen.',
  },
  lineChart: {
    name: 'Liniendiagramm',
    role: 'Liniendiagramm',
    range: (name: string, first: string, last: string) =>
      `${name} von ${first} bis ${last}`,
    noReadings: (name: string) => `${name} ohne Messwerte`,
    timeRange: (from: string, to: string) => `${from} bis ${to}`,
    zoomHint:
      'Plus und Minus zoomen hinein und heraus, Escape zeigt den ganzen Zeitraum.',
    resetZoom: 'Zoom zurücksetzen',
    empty: 'Keine Daten für diesen Zeitraum',
  },
  barChart: {
    empty: 'Noch nichts zu vergleichen',
  },
  stackedBar: {
    name: 'Gestapelter Balken',
    role: 'gestapelter Balken',
    other: 'Sonstige',
    empty: 'Noch nichts aufzuschlüsseln',
  },
  gauge: {
    noData: 'keine Daten',
    limit: (percent: string) => `Grenzwert ${percent}`,
  },
  heatmap: {
    name: 'Heatmap',
    role: 'Heatmap',
    peak: (row: string, column: string, value: string) =>
      `Höchstwert bei ${row}, ${column}: ${value}`,
    quiet: 'keine Aktivität',
    empty: 'Keine Aktivität erfasst',
    less: 'Weniger',
    more: 'Mehr',
  },
  alert: {
    dismiss: 'Ausblenden',
  },
  toast: {
    dismiss: 'Ausblenden',
  },
  progress: {
    step: (step: string, steps: string) => `Schritt ${step} von ${steps}`,
    success: 'Fertig',
    warning: 'Warnung',
    error: 'Fehlgeschlagen',
  },
  dialog: {
    confirm: 'Bestätigen',
    ok: 'OK',
    confirmName: 'Zum Bestätigen den Namen eingeben',
  },
  popconfirm: {
    confirm: 'Bestätigen',
  },
  drawer: {
    resize: 'Größe ändern',
  },
  notificationCenter: {
    title: 'Benachrichtigungen',
    // German needs no plural here: "3 ungelesen", "3 neu".
    bellUnread: (shown: string) => `Benachrichtigungen, ${shown} ungelesen`,
    all: 'Alle',
    unread: 'Ungelesen',
    mentions: 'Erwähnungen',
    alerts: 'Warnmeldungen',
    newCount: (shown: string) => `${shown} neu`,
    markAllRead: 'Alle als gelesen markieren',
    unreadDot: 'Ungelesen',
    today: 'Heute',
    yesterday: 'Gestern',
    caughtUp: 'Alles gelesen',
    caughtUpDescription: 'Seit dem letzten Besuch ist nichts Neues passiert.',
    empty: 'Noch nichts vorhanden',
    loading: 'Benachrichtigungen werden geladen',
    undated: 'Ohne Datum',
    types: {
      success: 'Erfolg',
      info: 'Information',
      warning: 'Warnung',
      error: 'Fehler',
      mention: 'Erwähnung',
    },
  },
  copyAs: {
    label: 'Kopieren als',
  },
  ledger: {
    all: 'Alle',
    destructive: 'Destruktiv',
    config: 'Konfiguration',
    bots: 'Bots',
    filter: 'Anzeigen',
    empty: 'Nichts erfasst',
    bot: 'Bot',
    high: 'Hohe Auswirkung',
    routine: 'Routine',
  },
  shortcutOverlay: {
    title: 'Tastenkombinationen',
    count: (shown: string, count: number) =>
      plural('de', count, {
        one: `${shown} Tastenkombination`,
        other: `${shown} Tastenkombinationen`,
      }),
  },
} satisfies Locale;
