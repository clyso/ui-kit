import { plural } from '../plural';
import type { Locale } from '../types';

const code = 'pt-BR';

/** The kit's words in Brazilian Portuguese. */
export const ptBR = {
  code,
  common: {
    close: 'Fechar',
    clear: 'Limpar',
    cancel: 'Cancelar',
    loading: 'Carregando',
    copied: 'Copiado',
    copyFailed: 'Não foi possível copiar',
    more: 'Mais',
    less: 'Menos',
    remove: 'Remover',
    retry: 'Tentar novamente',
  },
  themePicker: {
    label: 'Tema',
    light: 'Claro',
    dark: 'Escuro',
    hc: 'Alto contraste',
  },
  languagePicker: {
    label: 'Idioma',
  },
  copyButton: {
    label: 'Copiar',
  },
  kbd: {
    sequence: 'depois',
    // ABNT2 keyboards and Windows in Portuguese keep the English key names.
    caps: {
      esc: 'Esc',
      tab: 'Tab',
      space: 'Espaço',
      pageUp: 'PgUp',
      pageDown: 'PgDn',
      home: 'Home',
      end: 'End',
      win: 'Win',
      ctrl: 'Ctrl',
      alt: 'Alt',
      shift: 'Shift',
      backspace: 'Backspace',
      delete: 'Del',
    },
    names: {
      enter: 'Enter',
      escape: 'Escape',
      tab: 'Tab',
      space: 'Espaço',
      up: 'Seta para cima',
      down: 'Seta para baixo',
      left: 'Seta para a esquerda',
      right: 'Seta para a direita',
      pageUp: 'Page Up',
      pageDown: 'Page Down',
      home: 'Home',
      end: 'End',
      plus: 'Mais',
      minus: 'Menos',
      equals: 'Igual',
      slash: 'Barra',
      backslash: 'Barra invertida',
      questionMark: 'Ponto de interrogação',
      comma: 'Vírgula',
      period: 'Ponto',
      semicolon: 'Ponto e vírgula',
      quote: 'Apóstrofo',
      backquote: 'Acento grave',
      leftBracket: 'Colchete esquerdo',
      rightBracket: 'Colchete direito',
      command: 'Command',
      control: 'Control',
      option: 'Option',
      shift: 'Shift',
      macDelete: 'Delete',
      forwardDelete: 'Delete à frente',
      windows: 'Windows',
      alt: 'Alt',
      backspace: 'Backspace',
      delete: 'Delete',
    },
  },
  layout: {
    skipLink: 'Pular para o conteúdo',
  },
  dashboard: {
    empty: 'Nenhum bloco ainda',
    block: (position: number) => `Bloco ${position}`,
    move: (name: string) => `Mover ${name}`,
    hint: 'As setas movem o bloco; Shift com as setas o redimensiona.',
    // "Name: agora…" spares a gender the name may not have.
    moved: (name: string, column: number, row: number) =>
      `${name}: agora na coluna ${column}, linha ${row}`,
    resized: (name: string, columns: number, rows: number) =>
      `${name}: agora com ${columns} ${plural(code, columns, { one: 'coluna', other: 'colunas' })} por ${rows} ${plural(code, rows, { one: 'linha', other: 'linhas' })}`,
    canceled: 'Movimentação cancelada',
  },
  splitter: {
    resize: 'Redimensionar painéis',
    collapse: 'Recolher painel',
    expand: 'Expandir painel',
  },
  header: {
    menu: 'Abrir menu',
    more: 'Mais',
  },
  sidebar: {
    label: 'Principal',
    collapse: 'Recolher',
    expand: 'Expandir',
    close: 'Fechar menu',
  },
  bottomBar: {
    label: 'Locais principais',
  },
  footer: {
    links: 'Rodapé',
  },
  densityPicker: {
    label: 'Densidade',
    compact: 'Compacta',
    cozy: 'Média',
    comfortable: 'Confortável',
  },
  anchor: {
    label: 'Nesta página',
  },
  breadcrumbs: {
    label: 'Trilha de navegação',
  },
  pagination: {
    label: 'Páginas',
    previous: 'Página anterior',
    next: 'Próxima página',
    earlierPages: 'Páginas anteriores',
    laterPages: 'Próximas páginas',
    hiddenPages: 'Ir para a página',
    pageSizeSelect: 'Linhas por página',
    pageSize: (size: string) => `${size} / página`,
    pageOf: (page: string, count: string) => `Página ${page} de ${count}`,
  },
  steps: {
    // Agrees with "etapa", the step.
    done: 'concluída',
    error: 'com falha',
  },
  commandPalette: {
    placeholder: 'Pesquisar',
    recent: 'Recentes',
    removeRecent: 'Remover dos recentes',
    empty: 'Nada aqui ainda',
    noMatch: (search: string) => `Nenhum resultado para “${search}”`,
    hintMove: 'mover',
    hintOpen: 'abrir',
    hintClose: 'fechar',
  },
  form: {
    // "O campo …" keeps the sentence right whatever the label's gender.
    required: (label?: string) =>
      label ? `O campo ${label} é obrigatório.` : 'Este campo é obrigatório.',
    minLength: (min: number) =>
      `No mínimo ${min} ${plural(code, min, { one: 'caractere', other: 'caracteres' })}.`,
    maxLength: (max: number) =>
      `No máximo ${max} ${plural(code, max, { one: 'caractere', other: 'caracteres' })}.`,
    minItems: (min: number) => `Escolha no mínimo ${min}.`,
    maxItems: (max: number) => `Escolha no máximo ${max}.`,
    minValue: (min: number) => `No mínimo ${min}.`,
    maxValue: (max: number) => `No máximo ${max}.`,
    pattern: 'Não está no formato esperado.',
    invalid: 'Valor inválido.',
  },
  input: {
    reveal: 'Mostrar senha',
    hide: 'Ocultar senha',
  },
  inputNumber: {
    decrease: 'Diminuir',
    increase: 'Aumentar',
  },
  codeEditor: {
    keysHint:
      'Tab e Shift+Tab aumentam e diminuem o recuo. Pressione Esc e depois Tab para sair do editor.',
  },
  select: {
    noOptions: 'Nenhuma opção',
    noMatch: (search: string) => `Nenhum resultado para “${search}”`,
    more: (count: number) => `+${count}`,
    remove: (name: string) => `Remover ${name}`,
    // "Removido: …" spares a gender the name may not have.
    removed: (name: string) => `Removido: ${name}`,
  },
  slider: {
    start: 'mínimo',
    end: 'máximo',
  },
  tagInput: {
    remove: (tag: string) => `Remover ${tag}`,
    removed: (tag: string) => `Removido: ${tag}`,
    duplicate: (tag: string) => `“${tag}” já está na lista.`,
  },
  keyValueInput: {
    key: 'Chave',
    value: 'Valor',
    add: 'Adicionar',
    noValue: 'Sem valor',
    keyName: (index: number) => `Chave ${index + 1}`,
    valueName: (index: number) => `Valor ${index + 1}`,
    remove: (key: string, index: number) =>
      `Remover ${key || `linha ${index + 1}`}`,
    required: 'Insira uma chave.',
    duplicate: (key: string) => `“${key}” também está em outra linha.`,
    pattern: (key: string) => `“${key}” não é uma chave válida.`,
    limit: (count: number, max: number) => `${count} de ${max}`,
  },
  dateTimePicker: {
    previousMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    previousYear: 'Ano anterior',
    nextYear: 'Próximo ano',
    previousYears: '12 anos anteriores',
    nextYears: 'Próximos 12 anos',
    chooseMonth: 'Escolher mês',
    chooseYear: 'Escolher ano',
    backToDays: 'Voltar aos dias',
    now: 'Agora',
    confirm: 'Confirmar',
    dialog: 'Escolha uma data',
    timeDialog: 'Escolha um horário',
    time: 'UTC',
    timeLocal: 'Hora',
    startDate: 'Data de início',
    endDate: 'Data de término',
    pickStart: 'Escolha a data de início',
    pickEnd: 'Escolha a data de término',
    from: 'De',
    to: 'Até',
    startTime: 'Hora de início',
    endTime: 'Hora de término',
    days: (count: number) =>
      `${count} ${plural(code, count, { one: 'dia', other: 'dias' })}`,
    invalid: 'Data inválida para este campo.',
  },
  uploadDrop: {
    text: 'Arraste e solte seu arquivo aqui',
    textMany: 'Arraste e solte seus arquivos ou pastas aqui',
    textFolder: 'Arraste e solte uma pasta aqui ou clique para escolher uma',
    drop: 'Solte seu arquivo aqui',
    dropMany: 'Solte seus arquivos ou pastas aqui',
    maxSize: (size: string) => `máx. ${size}`,
    rejectType: (path: string) => `“${path}” não é de um tipo aceito.`,
    rejectSize: (path: string, size: string) =>
      `“${path}” é maior que ${size}.`,
    rejectFull: 'Não é possível adicionar mais arquivos.',
    rejectTooMany: (path: string) =>
      `“${path}” excede o número de arquivos permitido.`,
    rejectOnlyOne: 'Só é possível adicionar um arquivo.',
    rejectedCount: (count: number) =>
      plural(code, count, {
        one: `${count} arquivo não foi adicionado:`,
        other: `${count} arquivos não foram adicionados:`,
      }),
    rejectedMore: (count: number) => `e mais ${count}.`,
  },
  uploadItem: {
    pending: 'Pendente',
    success: 'Enviado',
    error: 'Falha no envio',
    deleting: 'Excluindo',
    remove: (name: string) => `Remover ${name}`,
    delete: (name: string) => `Excluir ${name}`,
    cancel: (name: string) => `Cancelar envio de ${name}`,
    retry: (name: string) => `Tentar enviar ${name} novamente`,
    removing: (name: string) => `Excluindo ${name}`,
    confirmDelete: (name: string) => `Excluir ${name}?`,
    confirmDeleteOk: 'Excluir',
  },
  avatarGroup: {
    more: (count: number, names: string[]): string =>
      `Mais ${count}: ${names.join(', ')}`,
  },
  persona: {
    bot: 'bot',
  },
  booleanIndicator: {
    yes: 'Sim',
    no: 'Não',
    unknown: 'Desconhecido',
  },
  descriptionList: {
    noValue: 'Sem valor',
  },
  helpTip: {
    label: 'Ajuda',
  },
  tree: {
    empty: 'Nada aqui',
  },
  codeBlock: {
    copy: 'Copiar',
  },
  diffView: {
    changes: (count: number): string =>
      `${count} ${plural(code, count, { one: 'alteração', other: 'alterações' })}`,
    fold: (count: number): string =>
      `${count} ${plural(code, count, { one: 'linha inalterada', other: 'linhas inalteradas' })}`,
    empty: 'Nenhuma alteração',
    breaks: 'Só as quebras de linha são diferentes',
    // Agree with "linha", the line read out after them.
    removed: 'Removida',
    added: 'Adicionada',
  },
  player: {
    label: 'Gravação',
    play: 'Reproduzir',
    pause: 'Pausar',
    replay: 'Reproduzir de novo',
    start: 'Ir para o início',
    end: 'Ir para o fim',
    back: (seconds: number): string =>
      `Voltar ${seconds} ${plural(code, seconds, { one: 'segundo', other: 'segundos' })}`,
    forward: (seconds: number): string =>
      `Avançar ${seconds} ${plural(code, seconds, { one: 'segundo', other: 'segundos' })}`,
    seek: 'Linha do tempo',
    // "1 hora, 2 minutos e 5 segundos": "e" before the last part.
    time: (hours: number, minutes: number, seconds: number): string => {
      const part = (count: number, one: string, other: string) =>
        `${count} ${plural(code, count, { one, other })}`;
      const parts = [
        hours > 0 ? part(hours, 'hora', 'horas') : '',
        hours > 0 || minutes > 0 ? part(minutes, 'minuto', 'minutos') : '',
        part(seconds, 'segundo', 'segundos'),
      ].filter(Boolean);
      const last = parts.pop() as string;

      return parts.length ? `${parts.join(', ')} e ${last}` : last;
    },
    position: (current: string, total: string): string =>
      `${current} de ${total}`,
    speed: 'Velocidade de reprodução',
    rate: (rate: number): string => `${rate.toLocaleString(code)}×`,
  },
  dataTable: {
    selectAll: 'Selecionar todas as linhas',
    selectRow: (name: string) => `Selecionar ${name}`,
    // The chevron unfolds the row's details: "Expandir"/"Recolher", as
    // Portuguese UIs name it.
    openRow: (name: string) => `Expandir ${name}`,
    closeRow: (name: string) => `Recolher ${name}`,
    expandColumn: 'Expandir',
    resizeColumn: (label: string) => `Redimensionar ${label}`,
    errorTitle: 'Não foi possível carregar as linhas',
    empty: 'Nada aqui ainda',
    noMatch: 'Nada corresponde aos filtros',
    noMatchDescription: 'Altere a pesquisa ou os filtros para ver mais.',
  },
  columnPicker: {
    label: 'Colunas',
    reset: 'Redefinir',
    moveUp: (label: string) => `Mover ${label} para cima`,
    moveDown: (label: string) => `Mover ${label} para baixo`,
    moved: (label: string, position: number, total: number) =>
      `${label}, posição ${position} de ${total}`,
  },
  terminal: {
    label: 'Terminal',
    inputLabel: 'Entrada do terminal',
    fileName: 'terminal',
    search: 'Pesquisar na saída',
    previous: 'Correspondência anterior',
    next: 'Próxima correspondência',
    closeSearch: 'Fechar pesquisa',
    matches: (current: number, total: number) => `${current} de ${total}`,
    noMatches: 'Nenhuma correspondência',
    copy: 'Copiar a saída',
    download: 'Baixar a saída',
    clear: 'Limpar',
    latest: 'Mais recente',
    leave: 'Pressione Esc e depois Tab para sair do terminal',
  },
  logViewer: {
    label: 'Log',
    loading: 'Carregando…',
    count: (total: number) =>
      `${total.toLocaleString(code)} ${plural(code, total, { one: 'linha', other: 'linhas' })}`,
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString(code)} de ${total.toLocaleString(code)} ${plural(code, total, { one: 'linha', other: 'linhas' })}`,
    levelFilter: 'Nível de log',
    all: 'todos',
    // Log level names, as the log lines write them.
    debug: 'debug',
    info: 'info',
    warn: 'warn',
    error: 'error',
    search: 'Pesquisar no log',
    tailing: 'acompanhando',
    latest: 'Mais recente',
    noMatch: 'Nenhuma linha corresponde.',
    empty: 'Nenhuma linha ainda.',
  },
  chart: {
    noReading: 'sem leitura',
    keysHint: 'Use as teclas de seta para ler os valores.',
  },
  lineChart: {
    name: 'Gráfico de linhas',
    role: 'gráfico de linhas',
    range: (name: string, first: string, last: string) =>
      `${name} de ${first} a ${last}`,
    noReadings: (name: string) => `${name} sem leituras`,
    timeRange: (from: string, to: string) => `${from} a ${to}`,
    zoomHint:
      'Mais e Menos aumentam e diminuem o zoom; Escape mostra o período inteiro.',
    resetZoom: 'Redefinir zoom',
    empty: 'Sem dados para este período',
  },
  barChart: {
    empty: 'Nada para comparar ainda',
  },
  stackedBar: {
    name: 'Barra empilhada',
    role: 'barra empilhada',
    other: 'Outros',
    empty: 'Nada para detalhar ainda',
  },
  gauge: {
    noData: 'sem dados',
    limit: (percent: string) => `limite ${percent}`,
  },
  heatmap: {
    name: 'Mapa de calor',
    role: 'mapa de calor',
    // The column is not always an hour, so no "às".
    peak: (row: string, column: string, value: string) =>
      `maior atividade em ${row}, ${column}: ${value}`,
    quiet: 'sem atividade',
    empty: 'Nenhuma atividade registrada',
    less: 'Menos',
    more: 'Mais',
  },
  alert: {
    dismiss: 'Dispensar',
  },
  toast: {
    dismiss: 'Dispensar',
  },
  progress: {
    step: (step: string, steps: string) => `Etapa ${step} de ${steps}`,
    success: 'Concluído',
    warning: 'Aviso',
    error: 'Falha',
  },
  dialog: {
    confirm: 'Confirmar',
    ok: 'OK',
    confirmName: 'Digite o nome para confirmar',
  },
  popconfirm: {
    confirm: 'Confirmar',
  },
  drawer: {
    resize: 'Redimensionar',
  },
  notificationCenter: {
    title: 'Notificações',
    bellUnread: (shown: string, count: number) =>
      `Notificações, ${shown} ${plural(code, count, { one: 'não lida', other: 'não lidas' })}`,
    all: 'Todas',
    unread: 'Não lidas',
    mentions: 'Menções',
    alerts: 'Alertas',
    newCount: (shown: string, count: number) =>
      `${shown} ${plural(code, count, { one: 'nova', other: 'novas' })}`,
    markAllRead: 'Marcar todas como lidas',
    unreadDot: 'Não lida',
    today: 'Hoje',
    yesterday: 'Ontem',
    caughtUp: 'Você está em dia',
    caughtUpDescription: 'Nada de novo desde a sua última visita.',
    empty: 'Nada aqui ainda',
    loading: 'Carregando notificações',
    undated: 'Sem data',
    types: {
      success: 'Sucesso',
      info: 'Informação',
      warning: 'Aviso',
      error: 'Erro',
      mention: 'Menção',
    },
  },
  copyAs: {
    label: 'Copiar como',
  },
  ledger: {
    all: 'Todos',
    destructive: 'Destrutivo',
    config: 'Configuração',
    bots: 'Bots',
    filter: 'Mostrar',
    empty: 'Nada registrado',
    bot: 'bot',
    high: 'Alto impacto',
    routine: 'Rotina',
  },
  shortcutOverlay: {
    title: 'Atalhos de teclado',
    count: (shown: string, count: number) =>
      `${shown} ${plural(code, count, { one: 'atalho', other: 'atalhos' })}`,
  },
} satisfies Locale;
