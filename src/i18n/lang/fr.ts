import { plural } from '../plural';
import type { Locale } from '../types';

// French typography: a no-break space before : ; ? ! and inside « ».
const quoted = (text: string) => `« ${text} »`;

/** The kit's words in French. */
export const fr = {
  code: 'fr',
  common: {
    close: 'Fermer',
    clear: 'Effacer',
    cancel: 'Annuler',
    loading: 'Chargement',
    copied: 'Copié',
    copyFailed: 'Impossible de copier',
    more: 'Voir plus',
    less: 'Voir moins',
    // "Retirer" takes out of a list; "Supprimer" is kept for Delete.
    remove: 'Retirer',
    retry: 'Réessayer',
  },
  themePicker: {
    label: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    hc: 'Contraste élevé',
  },
  languagePicker: {
    label: 'Langue',
  },
  copyButton: {
    label: 'Copier',
  },
  kbd: {
    sequence: 'puis',
    // As French Windows keyboards and Microsoft's French docs write them.
    caps: {
      esc: 'Échap',
      tab: 'Tab',
      space: 'Espace',
      pageUp: 'Pg.Préc',
      pageDown: 'Pg.Suiv',
      home: 'Origine',
      end: 'Fin',
      win: 'Win',
      ctrl: 'Ctrl',
      alt: 'Alt',
      shift: 'Maj',
      backspace: 'Retour arrière',
      delete: 'Suppr',
    },
    names: {
      enter: 'Entrée',
      escape: 'Échap',
      tab: 'Tab',
      space: 'Espace',
      up: 'Flèche haut',
      down: 'Flèche bas',
      left: 'Flèche gauche',
      right: 'Flèche droite',
      pageUp: 'Page précédente',
      pageDown: 'Page suivante',
      home: 'Origine',
      end: 'Fin',
      plus: 'Plus',
      minus: 'Moins',
      equals: 'Égal',
      slash: 'Barre oblique',
      backslash: 'Barre oblique inverse',
      questionMark: 'Point d’interrogation',
      comma: 'Virgule',
      period: 'Point',
      semicolon: 'Point-virgule',
      quote: 'Apostrophe',
      backquote: 'Accent grave',
      leftBracket: 'Crochet ouvrant',
      rightBracket: 'Crochet fermant',
      // macOS in French: Commande, Contrôle, Option, Maj, Supprimer.
      command: 'Commande',
      control: 'Contrôle',
      option: 'Option',
      shift: 'Maj',
      macDelete: 'Supprimer',
      forwardDelete: 'Supprimer vers l’avant',
      windows: 'Windows',
      alt: 'Alt',
      backspace: 'Retour arrière',
      delete: 'Supprimer',
    },
  },
  layout: {
    skipLink: 'Aller au contenu',
  },
  dashboard: {
    empty: 'Aucun bloc pour l’instant',
    block: (position: number) => `Bloc ${position}`,
    move: (name: string) => `Déplacer ${name}`,
    hint: 'Les touches fléchées déplacent le bloc, Maj et les touches fléchées le redimensionnent.',
    // "Nouvelle position" keeps the sentence right whatever the name's gender.
    moved: (name: string, column: number, row: number) =>
      `${name} : nouvelle position, colonne ${column}, ligne ${row}`,
    resized: (name: string, columns: number, rows: number) =>
      `${name} : nouvelle taille, ${plural('fr', columns, { one: `${columns} colonne`, other: `${columns} colonnes` })} sur ${plural('fr', rows, { one: `${rows} ligne`, other: `${rows} lignes` })}`,
    canceled: 'Déplacement annulé',
  },
  splitter: {
    resize: 'Redimensionner les panneaux',
    collapse: 'Réduire le panneau',
    expand: 'Développer le panneau',
  },
  header: {
    menu: 'Ouvrir le menu',
    more: 'Plus',
  },
  sidebar: {
    label: 'Menu principal',
    collapse: 'Réduire',
    expand: 'Développer',
    close: 'Fermer le menu',
  },
  bottomBar: {
    label: 'Sections principales',
  },
  footer: {
    links: 'Pied de page',
  },
  densityPicker: {
    label: 'Densité',
    compact: 'Compacte',
    cozy: 'Moyenne',
    comfortable: 'Confortable',
  },
  anchor: {
    label: 'Sur cette page',
  },
  breadcrumbs: {
    label: 'Fil d’Ariane',
  },
  pagination: {
    label: 'Pages',
    previous: 'Page précédente',
    next: 'Page suivante',
    earlierPages: 'Pages précédentes',
    laterPages: 'Pages suivantes',
    hiddenPages: 'Aller à la page',
    pageSizeSelect: 'Lignes par page',
    pageSize: (size: string) => `${size} / page`,
    pageOf: (page: string, count: string) => `Page ${page} sur ${count}`,
  },
  steps: {
    done: 'terminée',
    error: 'en échec',
  },
  commandPalette: {
    placeholder: 'Rechercher',
    recent: 'Récents',
    removeRecent: 'Retirer des récents',
    empty: 'Rien pour l’instant',
    noMatch: (search: string) => `Aucun résultat pour ${quoted(search)}`,
    hintMove: 'naviguer',
    hintOpen: 'ouvrir',
    hintClose: 'fermer',
  },
  form: {
    // "Le champ …" keeps the sentence right whatever the label's gender.
    required: (label?: string) =>
      label
        ? `Le champ ${label} est obligatoire.`
        : 'Ce champ est obligatoire.',
    minLength: (min: number) =>
      plural('fr', min, {
        one: `Au moins ${min} caractère.`,
        other: `Au moins ${min} caractères.`,
      }),
    maxLength: (max: number) =>
      plural('fr', max, {
        one: `Au plus ${max} caractère.`,
        other: `Au plus ${max} caractères.`,
      }),
    minItems: (min: number) => `Choisissez-en au moins ${min}.`,
    maxItems: (max: number) => `Choisissez-en au plus ${max}.`,
    minValue: (min: number) => `Au moins ${min}.`,
    maxValue: (max: number) => `Au plus ${max}.`,
    pattern: 'Format non valide.',
    invalid: 'Valeur non valide.',
  },
  input: {
    reveal: 'Afficher le mot de passe',
    hide: 'Masquer le mot de passe',
  },
  inputNumber: {
    decrease: 'Diminuer',
    increase: 'Augmenter',
  },
  codeEditor: {
    keysHint:
      'Tab et Maj+Tab augmentent ou réduisent le retrait. Échap puis Tab pour quitter l’éditeur.',
  },
  select: {
    noOptions: 'Aucune option',
    noMatch: (search: string) => `Aucun résultat pour ${quoted(search)}`,
    more: (count: number) =>
      plural('fr', count, {
        one: `+${count} autre`,
        other: `+${count} autres`,
      }),
    remove: (name: string) => `Retirer ${name}`,
    // "Retiré : …" avoids agreeing with a name of unknown gender.
    removed: (name: string) => `Retiré : ${name}`,
  },
  slider: {
    start: 'minimum',
    end: 'maximum',
  },
  tagInput: {
    remove: (tag: string) => `Retirer ${tag}`,
    removed: (tag: string) => `Retiré : ${tag}`,
    duplicate: (tag: string) => `${quoted(tag)} est déjà dans la liste.`,
  },
  keyValueInput: {
    key: 'Clé',
    value: 'Valeur',
    add: 'Ajouter',
    noValue: 'Aucune valeur',
    keyName: (index: number) => `Clé ${index + 1}`,
    valueName: (index: number) => `Valeur ${index + 1}`,
    remove: (key: string, index: number) =>
      `Retirer ${key || `la ligne ${index + 1}`}`,
    required: 'Saisissez une clé.',
    duplicate: (key: string) =>
      `${quoted(key)} existe déjà dans une autre ligne.`,
    pattern: (key: string) => `${quoted(key)} n’est pas une clé valide.`,
    limit: (count: number, max: number) => `${count} sur ${max}`,
  },
  dateTimePicker: {
    previousMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    previousYear: 'Année précédente',
    nextYear: 'Année suivante',
    previousYears: '12 années précédentes',
    nextYears: '12 années suivantes',
    chooseMonth: 'Choisir le mois',
    chooseYear: 'Choisir l’année',
    backToDays: 'Retour aux jours',
    now: 'Maintenant',
    confirm: 'Confirmer',
    dialog: 'Choisir une date',
    timeDialog: 'Choisir une heure',
    time: 'UTC',
    timeLocal: 'Heure',
    startDate: 'Date de début',
    endDate: 'Date de fin',
    pickStart: 'Choisissez une date de début',
    pickEnd: 'Choisissez une date de fin',
    from: 'De',
    to: 'À',
    startTime: 'Heure de début',
    endTime: 'Heure de fin',
    days: (count: number) =>
      plural('fr', count, { one: `${count} jour`, other: `${count} jours` }),
    invalid: 'Date non valide pour ce champ.',
  },
  uploadDrop: {
    text: 'Glissez-déposez votre fichier ici',
    textMany: 'Glissez-déposez vos fichiers ou dossiers ici',
    textFolder: 'Glissez-déposez un dossier ici ou cliquez pour en choisir un',
    drop: 'Déposez votre fichier ici',
    dropMany: 'Déposez vos fichiers ou dossiers ici',
    maxSize: (size: string) => `max. ${size}`,
    rejectType: (path: string) =>
      `${quoted(path)} : type de fichier non accepté.`,
    rejectSize: (path: string, size: string) =>
      `${quoted(path)} dépasse ${size}.`,
    rejectFull: 'Impossible d’ajouter d’autres fichiers.',
    rejectTooMany: (path: string) => `${quoted(path)} est un fichier de trop.`,
    rejectOnlyOne: 'Un seul fichier peut être ajouté.',
    rejectedCount: (count: number) =>
      plural('fr', count, {
        one: `${count} fichier n’a pas été ajouté :`,
        other: `${count} fichiers n’ont pas été ajoutés :`,
      }),
    rejectedMore: (count: number) =>
      plural('fr', count, {
        one: `et ${count} autre.`,
        other: `et ${count} autres.`,
      }),
  },
  uploadItem: {
    pending: 'En attente',
    success: 'Importé',
    error: 'Échec de l’importation',
    deleting: 'Suppression',
    remove: (name: string) => `Retirer ${name}`,
    delete: (name: string) => `Supprimer ${name}`,
    cancel: (name: string) => `Annuler l’importation de ${name}`,
    retry: (name: string) => `Réessayer l’importation de ${name}`,
    removing: (name: string) => `Suppression de ${name}`,
    confirmDelete: (name: string) => `Supprimer ${name} ?`,
    confirmDeleteOk: 'Supprimer',
  },
  avatarGroup: {
    more: (count: number, names: string[]): string =>
      plural('fr', count, {
        one: `${count} autre : ${names.join(', ')}`,
        other: `${count} autres : ${names.join(', ')}`,
      }),
  },
  persona: {
    bot: 'bot',
  },
  booleanIndicator: {
    yes: 'Oui',
    no: 'Non',
    unknown: 'Inconnu',
  },
  descriptionList: {
    noValue: 'Aucune valeur',
  },
  helpTip: {
    label: 'Aide',
  },
  tree: {
    empty: 'Rien ici',
  },
  codeBlock: {
    copy: 'Copier',
  },
  diffView: {
    changes: (count: number): string =>
      plural('fr', count, {
        one: `${count} modification`,
        other: `${count} modifications`,
      }),
    fold: (count: number): string =>
      plural('fr', count, {
        one: `${count} ligne inchangée`,
        other: `${count} lignes inchangées`,
      }),
    empty: 'Aucune modification',
    breaks: 'Seuls les sauts de ligne diffèrent',
    removed: 'Supprimée',
    added: 'Ajoutée',
  },
  player: {
    label: 'Enregistrement',
    play: 'Lire',
    pause: 'Pause',
    replay: 'Relire',
    start: 'Aller au début',
    end: 'Aller à la fin',
    back: (seconds: number): string =>
      plural('fr', seconds, {
        one: `Reculer de ${seconds} seconde`,
        other: `Reculer de ${seconds} secondes`,
      }),
    forward: (seconds: number): string =>
      plural('fr', seconds, {
        one: `Avancer de ${seconds} seconde`,
        other: `Avancer de ${seconds} secondes`,
      }),
    seek: 'Position de lecture',
    time: (hours: number, minutes: number, seconds: number): string => {
      const part = (count: number, word: string) =>
        plural('fr', count, {
          one: `${count} ${word}`,
          other: `${count} ${word}s`,
        });

      return [
        hours > 0 ? part(hours, 'heure') : '',
        hours > 0 || minutes > 0 ? part(minutes, 'minute') : '',
        part(seconds, 'seconde'),
      ]
        .filter(Boolean)
        .join(' ');
    },
    position: (current: string, total: string): string =>
      `${current} sur ${total}`,
    speed: 'Vitesse de lecture',
    // A decimal comma, as French writes 1,5.
    rate: (rate: number): string => `${rate.toLocaleString('fr')}×`,
  },
  dataTable: {
    selectAll: 'Sélectionner toutes les lignes',
    selectRow: (name: string) => `Sélectionner ${name}`,
    openRow: (name: string) => `Développer ${name}`,
    closeRow: (name: string) => `Réduire ${name}`,
    expandColumn: 'Développer',
    resizeColumn: (label: string) => `Redimensionner la colonne ${label}`,
    errorTitle: 'Impossible de charger les lignes',
    empty: 'Rien pour l’instant',
    noMatch: 'Aucun résultat pour ces filtres',
    noMatchDescription:
      'Modifiez la recherche ou les filtres pour voir plus de résultats.',
  },
  columnPicker: {
    label: 'Colonnes',
    reset: 'Réinitialiser',
    moveUp: (label: string) => `Déplacer ${label} vers le haut`,
    moveDown: (label: string) => `Déplacer ${label} vers le bas`,
    moved: (label: string, position: number, total: number) =>
      `${label}, position ${position} sur ${total}`,
  },
  terminal: {
    label: 'Terminal',
    inputLabel: 'Saisie du terminal',
    fileName: 'terminal',
    search: 'Rechercher dans la sortie',
    previous: 'Résultat précédent',
    next: 'Résultat suivant',
    closeSearch: 'Fermer la recherche',
    matches: (current: number, total: number) => `${current} sur ${total}`,
    noMatches: 'Aucun résultat',
    copy: 'Copier la sortie',
    download: 'Télécharger la sortie',
    clear: 'Effacer',
    latest: 'Dernières lignes',
    leave: 'Échap puis Tab pour quitter le terminal',
  },
  logViewer: {
    label: 'Journal',
    loading: 'Chargement…',
    count: (total: number) =>
      `${total.toLocaleString('fr')} ${plural('fr', total, { one: 'ligne', other: 'lignes' })}`,
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString('fr')} sur ${total.toLocaleString('fr')} ${plural('fr', total, { one: 'ligne', other: 'lignes' })}`,
    levelFilter: 'Niveau de journal',
    all: 'tous',
    // Level names stay as the log lines write them.
    debug: 'debug',
    info: 'info',
    warn: 'warn',
    error: 'error',
    search: 'Rechercher dans le journal',
    tailing: 'en direct',
    latest: 'Dernières lignes',
    noMatch: 'Aucune ligne ne correspond.',
    empty: 'Aucune ligne pour l’instant.',
  },
  chart: {
    noReading: 'aucune mesure',
    keysHint: 'Utilisez les touches fléchées pour lire les valeurs.',
  },
  lineChart: {
    name: 'Graphique en courbes',
    role: 'graphique en courbes',
    range: (name: string, first: string, last: string) =>
      `${name} de ${first} à ${last}`,
    noReadings: (name: string) => `${name} sans mesure`,
    timeRange: (from: string, to: string) => `du ${from} au ${to}`,
    zoomHint:
      'Plus et Moins pour zoomer et dézoomer, Échap pour afficher toute la période.',
    resetZoom: 'Réinitialiser le zoom',
    empty: 'Aucune donnée pour cette période',
  },
  barChart: {
    empty: 'Rien à comparer pour l’instant',
  },
  stackedBar: {
    name: 'Barre empilée',
    role: 'barre empilée',
    other: 'Autres',
    empty: 'Rien à répartir pour l’instant',
  },
  gauge: {
    noData: 'aucune donnée',
    limit: (percent: string) => `limite ${percent}`,
  },
  heatmap: {
    name: 'Carte thermique',
    role: 'carte thermique',
    peak: (row: string, column: string, value: string) =>
      `pic ${row} à ${column}, ${value}`,
    quiet: 'aucune activité',
    empty: 'Aucune activité enregistrée',
    less: 'Moins',
    more: 'Plus',
  },
  alert: {
    dismiss: 'Fermer',
  },
  toast: {
    dismiss: 'Fermer',
  },
  progress: {
    step: (step: string, steps: string) => `Étape ${step} sur ${steps}`,
    success: 'Terminé',
    warning: 'Avertissement',
    error: 'Échec',
  },
  dialog: {
    confirm: 'Confirmer',
    ok: 'OK',
    confirmName: 'Saisissez le nom pour confirmer',
  },
  popconfirm: {
    confirm: 'Confirmer',
  },
  drawer: {
    resize: 'Redimensionner',
  },
  notificationCenter: {
    title: 'Notifications',
    bellUnread: (shown: string, count: number) =>
      plural('fr', count, {
        one: `Notifications, ${shown} non lue`,
        other: `Notifications, ${shown} non lues`,
      }),
    all: 'Toutes',
    unread: 'Non lues',
    mentions: 'Mentions',
    alerts: 'Alertes',
    newCount: (shown: string, count: number) =>
      plural('fr', count, {
        one: `${shown} nouvelle`,
        other: `${shown} nouvelles`,
      }),
    markAllRead: 'Tout marquer comme lu',
    unreadDot: 'Non lue',
    today: 'Aujourd’hui',
    yesterday: 'Hier',
    caughtUp: 'Vous êtes à jour',
    caughtUpDescription: 'Rien de nouveau depuis votre dernière visite.',
    empty: 'Rien pour l’instant',
    loading: 'Chargement des notifications',
    undated: 'Sans date',
    types: {
      success: 'Succès',
      info: 'Information',
      warning: 'Avertissement',
      error: 'Erreur',
      mention: 'Mention',
    },
  },
  copyAs: {
    label: 'Copier au format',
  },
  ledger: {
    all: 'Toutes',
    destructive: 'Destruction',
    config: 'Configuration',
    bots: 'Bots',
    filter: 'Afficher',
    empty: 'Aucune entrée',
    bot: 'bot',
    high: 'Impact élevé',
    routine: 'Routine',
  },
  shortcutOverlay: {
    title: 'Raccourcis clavier',
    count: (shown: string, count: number) =>
      plural('fr', count, {
        one: `${shown} raccourci`,
        other: `${shown} raccourcis`,
      }),
  },
} satisfies Locale;
