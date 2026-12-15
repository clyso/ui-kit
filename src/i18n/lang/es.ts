import { plural } from '../plural';
import type { Locale } from '../types';

/** The kit's words in Spanish. */
export const es = {
  code: 'es',
  common: {
    close: 'Cerrar',
    clear: 'Borrar',
    cancel: 'Cancelar',
    loading: 'Cargando',
    copied: 'Copiado',
    copyFailed: 'No se pudo copiar',
    more: 'Más',
    less: 'Menos',
    remove: 'Quitar',
    retry: 'Reintentar',
  },
  themePicker: {
    label: 'Tema',
    light: 'Claro',
    dark: 'Oscuro',
    hc: 'Contraste alto',
  },
  languagePicker: {
    label: 'Idioma',
  },
  copyButton: {
    label: 'Copiar',
  },
  kbd: {
    sequence: 'luego',
    // As Spanish Windows keyboards print them (Spain and Latin America).
    caps: {
      esc: 'Esc',
      tab: 'Tab',
      space: 'Espacio',
      pageUp: 'Re Pág',
      pageDown: 'Av Pág',
      home: 'Inicio',
      end: 'Fin',
      win: 'Win',
      ctrl: 'Ctrl',
      alt: 'Alt',
      shift: 'Mayús',
      backspace: 'Retroceso',
      delete: 'Supr',
    },
    names: {
      enter: 'Entrar',
      escape: 'Escape',
      tab: 'Tabulador',
      space: 'Espacio',
      up: 'Flecha arriba',
      down: 'Flecha abajo',
      left: 'Flecha izquierda',
      right: 'Flecha derecha',
      pageUp: 'Retroceder página',
      pageDown: 'Avanzar página',
      home: 'Inicio',
      end: 'Fin',
      plus: 'Más',
      minus: 'Menos',
      equals: 'Igual',
      slash: 'Barra diagonal',
      backslash: 'Barra invertida',
      questionMark: 'Signo de interrogación',
      comma: 'Coma',
      period: 'Punto',
      semicolon: 'Punto y coma',
      quote: 'Comilla',
      backquote: 'Acento grave',
      leftBracket: 'Corchete izquierdo',
      rightBracket: 'Corchete derecho',
      command: 'Comando',
      control: 'Control',
      option: 'Opción',
      shift: 'Mayúsculas',
      macDelete: 'Eliminar',
      forwardDelete: 'Eliminar hacia delante',
      windows: 'Windows',
      alt: 'Alt',
      backspace: 'Retroceso',
      delete: 'Suprimir',
    },
  },
  layout: {
    skipLink: 'Ir al contenido',
  },
  header: {
    menu: 'Abrir menú',
    more: 'Más',
  },
  sidebar: {
    label: 'Principal',
    collapse: 'Contraer',
    expand: 'Expandir',
    close: 'Cerrar menú',
  },
  bottomBar: {
    label: 'Secciones principales',
  },
  footer: {
    links: 'Pie de página',
  },
  densityPicker: {
    label: 'Densidad',
    compact: 'Compacta',
    cozy: 'Normal',
    comfortable: 'Amplia',
  },
  anchor: {
    label: 'En esta página',
  },
  breadcrumbs: {
    label: 'Ruta de navegación',
  },
  pagination: {
    label: 'Páginas',
    previous: 'Página anterior',
    next: 'Página siguiente',
    earlierPages: 'Páginas anteriores',
    laterPages: 'Páginas posteriores',
    hiddenPages: 'Ir a la página',
    pageSizeSelect: 'Filas por página',
    pageSize: (size: string) => `${size} / página`,
    pageOf: (page: string, count: string) => `Página ${page} de ${count}`,
  },
  steps: {
    done: 'completado',
    error: 'con error',
  },
  commandPalette: {
    placeholder: 'Buscar',
    recent: 'Recientes',
    removeRecent: 'Quitar de recientes',
    empty: 'Aún no hay nada aquí',
    noMatch: (search: string) => `No hay resultados para “${search}”`,
    hintMove: 'mover',
    hintOpen: 'abrir',
    hintClose: 'cerrar',
  },
  dashboard: {
    empty: 'Aún no hay bloques',
    block: (position: number) => `Bloque ${position}`,
    move: (name: string) => `Mover ${name}`,
    hint: 'Las flechas mueven el bloque; Mayús y las flechas cambian su tamaño.',
    // "Se movió …" keeps the sentence free of the block name's gender.
    moved: (name: string, column: number, row: number) =>
      `Se movió ${name} a la columna ${column}, fila ${row}`,
    resized: (name: string, columns: number, rows: number) =>
      `Se cambió el tamaño de ${name} a ${columns} ${plural('es', columns, { one: 'columna', other: 'columnas' })} por ${rows} ${plural('es', rows, { one: 'fila', other: 'filas' })}`,
    canceled: 'Movimiento cancelado',
  },
  splitter: {
    resize: 'Cambiar el tamaño de los paneles',
    collapse: 'Contraer panel',
    expand: 'Expandir panel',
  },
  form: {
    // "El campo …" keeps the sentence free of the label's gender.
    required: (label?: string) =>
      label
        ? `El campo ${label} es obligatorio.`
        : 'Este campo es obligatorio.',
    minLength: (min: number) =>
      `Al menos ${min} ${plural('es', min, { one: 'carácter', other: 'caracteres' })}.`,
    maxLength: (max: number) =>
      `Como máximo ${max} ${plural('es', max, { one: 'carácter', other: 'caracteres' })}.`,
    minItems: (min: number) => `Selecciona al menos ${min}.`,
    maxItems: (max: number) => `Selecciona como máximo ${max}.`,
    minValue: (min: number) => `Al menos ${min}.`,
    maxValue: (max: number) => `Como máximo ${max}.`,
    pattern: 'El formato no es válido.',
    invalid: 'El valor no es válido.',
  },
  input: {
    reveal: 'Mostrar contraseña',
    hide: 'Ocultar contraseña',
  },
  inputNumber: {
    decrease: 'Disminuir',
    increase: 'Aumentar',
  },
  codeEditor: {
    keysHint:
      'Tab y Mayús+Tab aumentan y reducen la sangría. Para salir del editor, presiona Esc y luego Tab.',
  },
  select: {
    noOptions: 'No hay opciones',
    noMatch: (search: string) => `No hay resultados para “${search}”`,
    more: (count: number) => `+${count} más`,
    remove: (name: string) => `Quitar ${name}`,
    removed: (name: string) => `Se quitó ${name}`,
  },
  slider: {
    start: 'mínimo',
    end: 'máximo',
  },
  tagInput: {
    remove: (tag: string) => `Quitar ${tag}`,
    removed: (tag: string) => `Se quitó ${tag}`,
    duplicate: (tag: string) => `“${tag}” ya está en la lista.`,
  },
  keyValueInput: {
    key: 'Clave',
    value: 'Valor',
    add: 'Agregar',
    noValue: 'Sin valor',
    keyName: (index: number) => `Clave ${index + 1}`,
    valueName: (index: number) => `Valor ${index + 1}`,
    remove: (key: string, index: number) =>
      `Quitar ${key || `fila ${index + 1}`}`,
    required: 'Escribe una clave.',
    duplicate: (key: string) => `“${key}” también está en otra fila.`,
    pattern: (key: string) => `“${key}” no es una clave válida.`,
    limit: (count: number, max: number) => `${count} de ${max}`,
  },
  dateTimePicker: {
    previousMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    previousYear: 'Año anterior',
    nextYear: 'Año siguiente',
    previousYears: '12 años anteriores',
    nextYears: '12 años siguientes',
    chooseMonth: 'Seleccionar mes',
    chooseYear: 'Seleccionar año',
    backToDays: 'Volver a los días',
    now: 'Ahora',
    confirm: 'Confirmar',
    dialog: 'Seleccionar fecha',
    timeDialog: 'Seleccionar hora',
    time: 'UTC',
    timeLocal: 'Hora',
    startDate: 'Fecha de inicio',
    endDate: 'Fecha de fin',
    pickStart: 'Selecciona la fecha de inicio',
    pickEnd: 'Selecciona la fecha de fin',
    from: 'Desde',
    to: 'Hasta',
    startTime: 'Hora de inicio',
    endTime: 'Hora de fin',
    days: (count: number) =>
      `${count} ${plural('es', count, { one: 'día', other: 'días' })}`,
    invalid: 'No es una fecha válida para este campo.',
  },
  uploadDrop: {
    text: 'Arrastra y suelta tu archivo aquí',
    textMany: 'Arrastra y suelta tus archivos o carpetas aquí',
    textFolder: 'Arrastra y suelta una carpeta aquí o haz clic para elegirla',
    drop: 'Suelta tu archivo aquí',
    dropMany: 'Suelta tus archivos o carpetas aquí',
    maxSize: (size: string) => `máx. ${size}`,
    rejectType: (path: string) => `“${path}” no es de un tipo admitido.`,
    rejectSize: (path: string, size: string) => `“${path}” supera los ${size}.`,
    rejectFull: 'No se pueden agregar más archivos.',
    rejectTooMany: (path: string) =>
      `“${path}” supera el número máximo de archivos.`,
    rejectOnlyOne: 'Solo se puede agregar un archivo.',
    rejectedCount: (count: number) =>
      plural('es', count, {
        one: `No se agregó ${count} archivo:`,
        other: `No se agregaron ${count} archivos:`,
      }),
    rejectedMore: (count: number) => `y ${count} más.`,
  },
  uploadItem: {
    pending: 'Pendiente',
    success: 'Subido',
    error: 'Error al subir',
    // The file is already stored, so it is deleted ("Eliminar"), not just
    // taken out of the list ("Quitar").
    deleting: 'Eliminando',
    remove: (name: string) => `Quitar ${name}`,
    delete: (name: string) => `Eliminar ${name}`,
    cancel: (name: string) => `Cancelar la subida de ${name}`,
    retry: (name: string) => `Reintentar ${name}`,
    removing: (name: string) => `Eliminando ${name}`,
    confirmDelete: (name: string) => `¿Eliminar ${name}?`,
    confirmDeleteOk: 'Eliminar',
  },
  avatarGroup: {
    more: (count: number, names: string[]): string =>
      `${count} más: ${names.join(', ')}`,
  },
  persona: {
    bot: 'bot',
  },
  booleanIndicator: {
    yes: 'Sí',
    no: 'No',
    unknown: 'Desconocido',
  },
  descriptionList: {
    noValue: 'Sin valor',
  },
  helpTip: {
    label: 'Ayuda',
  },
  tree: {
    empty: 'No hay nada aquí',
  },
  codeBlock: {
    copy: 'Copiar',
  },
  diffView: {
    changes: (count: number): string =>
      `${count} ${plural('es', count, { one: 'cambio', other: 'cambios' })}`,
    fold: (count: number): string =>
      plural('es', count, {
        one: `${count} línea sin cambios`,
        other: `${count} líneas sin cambios`,
      }),
    empty: 'No hay cambios',
    breaks: 'Solo cambian los saltos de línea',
    // Said of a line ("línea"), hence feminine.
    removed: 'Eliminada',
    added: 'Agregada',
  },
  player: {
    label: 'Grabación',
    play: 'Reproducir',
    pause: 'Pausar',
    replay: 'Volver a reproducir',
    start: 'Ir al inicio',
    end: 'Ir al final',
    back: (seconds: number): string =>
      `Retroceder ${seconds} ${plural('es', seconds, { one: 'segundo', other: 'segundos' })}`,
    forward: (seconds: number): string =>
      `Avanzar ${seconds} ${plural('es', seconds, { one: 'segundo', other: 'segundos' })}`,
    seek: 'Posición de reproducción',
    time: (hours: number, minutes: number, seconds: number): string => {
      const part = (count: number, one: string, other: string) =>
        `${count} ${plural('es', count, { one, other })}`;

      return [
        hours > 0 ? part(hours, 'hora', 'horas') : '',
        hours > 0 || minutes > 0 ? part(minutes, 'minuto', 'minutos') : '',
        part(seconds, 'segundo', 'segundos'),
      ]
        .filter(Boolean)
        .join(' ');
    },
    position: (current: string, total: string): string =>
      `${current} de ${total}`,
    speed: 'Velocidad de reproducción',
    // Spanish writes the decimal with a comma: "1,5×".
    rate: (rate: number): string => `${rate.toLocaleString('es')}×`,
  },
  dataTable: {
    selectAll: 'Seleccionar todas las filas',
    selectRow: (name: string) => `Seleccionar ${name}`,
    // A row's details fold open and shut: "Expandir"/"Contraer", as Spanish
    // UIs say for this, rather than "Abrir"/"Cerrar".
    openRow: (name: string) => `Expandir ${name}`,
    closeRow: (name: string) => `Contraer ${name}`,
    expandColumn: 'Expandir',
    resizeColumn: (label: string) => `Cambiar el tamaño de ${label}`,
    errorTitle: 'No se pudieron cargar las filas',
    empty: 'Aún no hay nada aquí',
    noMatch: 'Ningún resultado coincide con los filtros',
    noMatchDescription: 'Cambia la búsqueda o los filtros para ver más.',
  },
  columnPicker: {
    label: 'Columnas',
    reset: 'Restablecer',
    moveUp: (label: string) => `Subir ${label}`,
    moveDown: (label: string) => `Bajar ${label}`,
    moved: (label: string, position: number, total: number) =>
      `${label}, posición ${position} de ${total}`,
  },
  terminal: {
    label: 'Terminal',
    // "Terminal" is masculine in Spain and feminine in Latin America:
    // these words avoid the article.
    inputLabel: 'Entrada de terminal',
    fileName: 'terminal',
    search: 'Buscar en la salida',
    previous: 'Coincidencia anterior',
    next: 'Coincidencia siguiente',
    closeSearch: 'Cerrar la búsqueda',
    matches: (current: number, total: number) => `${current} de ${total}`,
    noMatches: 'No hay coincidencias',
    copy: 'Copiar la salida',
    download: 'Descargar la salida',
    clear: 'Borrar',
    latest: 'Más reciente',
    leave: 'Para salir, presiona Esc y luego Tab',
  },
  logViewer: {
    label: 'Registro',
    loading: 'Cargando…',
    count: (total: number) =>
      `${total.toLocaleString('es')} ${plural('es', total, { one: 'línea', other: 'líneas' })}`,
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString('es')} de ${total.toLocaleString('es')} ${plural('es', total, { one: 'línea', other: 'líneas' })}`,
    levelFilter: 'Nivel de registro',
    all: 'todos',
    // Level names stay as the log lines write them.
    debug: 'debug',
    info: 'info',
    warn: 'warn',
    error: 'error',
    search: 'Buscar en el registro',
    tailing: 'en vivo',
    latest: 'Más reciente',
    noMatch: 'Ninguna línea coincide.',
    empty: 'Aún no hay líneas.',
  },
  chart: {
    noReading: 'sin valor',
    keysHint: 'Usa las teclas de flecha para leer los valores.',
  },
  lineChart: {
    name: 'Gráfico de líneas',
    role: 'gráfico de líneas',
    range: (name: string, first: string, last: string) =>
      `${name} de ${first} a ${last}`,
    noReadings: (name: string) => `${name} sin valores`,
    timeRange: (from: string, to: string) => `${from} a ${to}`,
    zoomHint: 'Más y Menos acercan y alejan; Escape muestra todo el periodo.',
    resetZoom: 'Restablecer zoom',
    empty: 'No hay datos para este intervalo',
  },
  barChart: {
    empty: 'Aún no hay nada que comparar',
  },
  stackedBar: {
    name: 'Barra apilada',
    role: 'barra apilada',
    other: 'Otros',
    empty: 'Aún no hay nada que desglosar',
  },
  gauge: {
    noData: 'sin datos',
    limit: (percent: string) => `límite ${percent}`,
  },
  heatmap: {
    name: 'Mapa de calor',
    role: 'mapa de calor',
    peak: (row: string, column: string, value: string) =>
      `mayor actividad en ${row}, ${column}: ${value}`,
    quiet: 'sin actividad',
    empty: 'No hay actividad registrada',
    less: 'Menos',
    more: 'Más',
  },
  alert: {
    dismiss: 'Descartar',
  },
  toast: {
    dismiss: 'Descartar',
  },
  progress: {
    step: (step: string, steps: string) => `Paso ${step} de ${steps}`,
    success: 'Completado',
    warning: 'Advertencia',
    error: 'Error',
  },
  dialog: {
    confirm: 'Confirmar',
    ok: 'Aceptar',
    confirmName: 'Escribe el nombre para confirmar',
  },
  popconfirm: {
    confirm: 'Confirmar',
  },
  drawer: {
    resize: 'Cambiar el tamaño',
  },
  notificationCenter: {
    title: 'Notificaciones',
    bellUnread: (shown: string) => `Notificaciones, ${shown} sin leer`,
    all: 'Todas',
    unread: 'Sin leer',
    mentions: 'Menciones',
    alerts: 'Alertas',
    // English passes no count here, and "nueva/nuevas" would need one:
    // "sin leer" reads the same for any number.
    newCount: (shown: string) => `${shown} sin leer`,
    markAllRead: 'Marcar todas como leídas',
    unreadDot: 'Sin leer',
    today: 'Hoy',
    yesterday: 'Ayer',
    caughtUp: 'Estás al día',
    caughtUpDescription: 'No hay novedades desde tu última visita.',
    empty: 'Aún no hay nada aquí',
    loading: 'Cargando notificaciones',
    undated: 'Sin fecha',
    types: {
      success: 'Éxito',
      info: 'Información',
      warning: 'Advertencia',
      error: 'Error',
      mention: 'Mención',
    },
  },
  copyAs: {
    label: 'Copiar como',
  },
  ledger: {
    all: 'Todas',
    destructive: 'Destructiva',
    config: 'Configuración',
    bots: 'Bots',
    filter: 'Mostrar',
    empty: 'No hay nada registrado',
    bot: 'bot',
    high: 'Alto impacto',
    routine: 'Rutinaria',
  },
  shortcutOverlay: {
    title: 'Atajos de teclado',
    count: (shown: string, count: number) =>
      `${shown} ${plural('es', count, { one: 'atajo', other: 'atajos' })}`,
  },
} satisfies Locale;
