import { plural } from '../plural';
import type { Locale } from '../types';

/** The kit's words in Russian. */
export const ru = {
  code: 'ru',
  common: {
    close: 'Закрыть',
    clear: 'Очистить',
    cancel: 'Отмена',
    loading: 'Загрузка',
    copied: 'Скопировано',
    copyFailed: 'Не удалось скопировать',
    more: 'Ещё',
    less: 'Свернуть',
    remove: 'Удалить',
    retry: 'Повторить',
  },
  themePicker: {
    label: 'Тема',
    light: 'Светлая',
    dark: 'Тёмная',
    hc: 'Контрастная',
  },
  languagePicker: {
    label: 'Язык',
  },
  copyButton: {
    label: 'Копировать',
  },
  kbd: {
    sequence: 'затем',
    // Russian keyboards print Latin names on the keys; only the blank
    // space bar is written as a word.
    caps: {
      esc: 'Esc',
      tab: 'Tab',
      space: 'Пробел',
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
      space: 'Пробел',
      up: 'Стрелка вверх',
      down: 'Стрелка вниз',
      left: 'Стрелка влево',
      right: 'Стрелка вправо',
      pageUp: 'Page Up',
      pageDown: 'Page Down',
      home: 'Home',
      end: 'End',
      plus: 'Плюс',
      minus: 'Минус',
      equals: 'Равно',
      slash: 'Косая черта',
      backslash: 'Обратная косая черта',
      questionMark: 'Вопросительный знак',
      comma: 'Запятая',
      period: 'Точка',
      semicolon: 'Точка с запятой',
      quote: 'Апостроф',
      backquote: 'Обратная кавычка',
      leftBracket: 'Левая квадратная скобка',
      rightBracket: 'Правая квадратная скобка',
      command: 'Command',
      control: 'Control',
      option: 'Option',
      shift: 'Shift',
      macDelete: 'Delete',
      forwardDelete: 'Forward Delete',
      windows: 'Windows',
      alt: 'Alt',
      backspace: 'Backspace',
      delete: 'Delete',
    },
  },
  layout: {
    skipLink: 'Перейти к содержимому',
  },
  dashboard: {
    empty: 'Блоков пока нет',
    block: (position: number) => `Блок ${position}`,
    move: (name: string) => `Переместить ${name}`,
    hint: 'Стрелки перемещают блок, Shift со стрелками меняет его размер.',
    moved: (name: string, column: number, row: number) =>
      `${name}: перемещено в столбец ${column}, строку ${row}`,
    // After «на» the rows are accusative: «на 1 строку», «на 4 строки».
    resized: (name: string, columns: number, rows: number) =>
      `${name}: новый размер — ${columns} ${plural('ru', columns, { one: 'столбец', few: 'столбца', many: 'столбцов', other: 'столбца' })} на ${rows} ${plural('ru', rows, { one: 'строку', few: 'строки', many: 'строк', other: 'строки' })}`,
    canceled: 'Перемещение отменено',
  },
  splitter: {
    resize: 'Изменить размер панелей',
    collapse: 'Свернуть панель',
    expand: 'Развернуть панель',
  },
  header: {
    menu: 'Открыть меню',
    more: 'Ещё',
  },
  sidebar: {
    label: 'Главное меню',
    collapse: 'Свернуть',
    expand: 'Развернуть',
    close: 'Закрыть меню',
  },
  bottomBar: {
    label: 'Основные разделы',
  },
  footer: {
    links: 'Футер',
  },
  densityPicker: {
    label: 'Плотность',
    compact: 'Компактная',
    cozy: 'Средняя',
    comfortable: 'Просторная',
  },
  anchor: {
    label: 'На этой странице',
  },
  breadcrumbs: {
    label: 'Хлебные крошки',
  },
  pagination: {
    label: 'Страницы',
    previous: 'Предыдущая страница',
    next: 'Следующая страница',
    earlierPages: 'Предыдущие страницы',
    laterPages: 'Следующие страницы',
    hiddenPages: 'Перейти к странице',
    pageSizeSelect: 'Строк на странице',
    pageSize: (size: string) => `${size} / стр.`,
    pageOf: (page: string, count: string) => `Страница ${page} из ${count}`,
  },
  steps: {
    done: 'выполнено',
    error: 'ошибка',
  },
  commandPalette: {
    placeholder: 'Поиск',
    recent: 'Недавние',
    removeRecent: 'Удалить из недавних',
    empty: 'Здесь пока ничего нет',
    noMatch: (search: string) => `Ничего не найдено по запросу «${search}»`,
    hintMove: 'выбрать',
    hintOpen: 'открыть',
    hintClose: 'закрыть',
  },
  form: {
    required: (label?: string) =>
      label ? `Заполните поле «${label}».` : 'Заполните это поле.',
    minLength: (min: number) =>
      `Не менее ${min} ${plural('ru', min, { one: 'символа', few: 'символов', many: 'символов', other: 'символа' })}.`,
    maxLength: (max: number) =>
      `Не более ${max} ${plural('ru', max, { one: 'символа', few: 'символов', many: 'символов', other: 'символа' })}.`,
    minItems: (min: number) => `Выберите не менее ${min}.`,
    maxItems: (max: number) => `Выберите не более ${max}.`,
    minValue: (min: number) => `Не меньше ${min}.`,
    maxValue: (max: number) => `Не больше ${max}.`,
    pattern: 'Неверный формат.',
    invalid: 'Недопустимое значение.',
  },
  input: {
    reveal: 'Показать пароль',
    hide: 'Скрыть пароль',
  },
  inputNumber: {
    decrease: 'Уменьшить',
    increase: 'Увеличить',
  },
  codeEditor: {
    keysHint:
      'Tab и Shift+Tab увеличивают и уменьшают отступ. Чтобы выйти из редактора, нажмите Esc, затем Tab.',
  },
  select: {
    noOptions: 'Нет вариантов',
    noMatch: (search: string) => `Ничего не найдено по запросу «${search}»`,
    more: (count: number) => `ещё ${count}`,
    remove: (name: string) => `Удалить ${name}`,
    removed: (name: string) => `Удалено: ${name}`,
  },
  slider: {
    start: 'минимум',
    end: 'максимум',
  },
  tagInput: {
    remove: (tag: string) => `Удалить ${tag}`,
    removed: (tag: string) => `Удалено: ${tag}`,
    duplicate: (tag: string) => `«${tag}» уже есть в списке.`,
  },
  keyValueInput: {
    key: 'Ключ',
    value: 'Значение',
    add: 'Добавить',
    noValue: 'Нет значения',
    keyName: (index: number) => `Ключ ${index + 1}`,
    valueName: (index: number) => `Значение ${index + 1}`,
    remove: (key: string, index: number) =>
      `Удалить ${key || `строку ${index + 1}`}`,
    required: 'Введите ключ.',
    duplicate: (key: string) => `Ключ «${key}» уже есть в другой строке.`,
    pattern: (key: string) => `«${key}» — недопустимый ключ.`,
    limit: (count: number, max: number) => `${count} из ${max}`,
  },
  dateTimePicker: {
    previousMonth: 'Предыдущий месяц',
    nextMonth: 'Следующий месяц',
    previousYear: 'Предыдущий год',
    nextYear: 'Следующий год',
    previousYears: 'Предыдущие 12 лет',
    nextYears: 'Следующие 12 лет',
    chooseMonth: 'Выбрать месяц',
    chooseYear: 'Выбрать год',
    backToDays: 'Назад к дням',
    now: 'Сейчас',
    confirm: 'Подтвердить',
    dialog: 'Выберите дату',
    timeDialog: 'Выберите время',
    time: 'UTC',
    timeLocal: 'Время',
    startDate: 'Дата начала',
    endDate: 'Дата окончания',
    pickStart: 'Выберите дату начала',
    pickEnd: 'Выберите дату окончания',
    from: 'С',
    to: 'По',
    startTime: 'Время начала',
    endTime: 'Время окончания',
    days: (count: number) =>
      `${count} ${plural('ru', count, { one: 'день', few: 'дня', many: 'дней', other: 'дня' })}`,
    invalid: 'Недопустимая дата.',
  },
  uploadDrop: {
    text: 'Перетащите файл сюда',
    textMany: 'Перетащите сюда файлы или папки',
    textFolder: 'Перетащите папку сюда или нажмите, чтобы выбрать её',
    drop: 'Отпустите файл здесь',
    dropMany: 'Отпустите файлы или папки здесь',
    maxSize: (size: string) => `макс. ${size}`,
    rejectType: (path: string) => `Тип файла «${path}» не поддерживается.`,
    rejectSize: (path: string, size: string) =>
      `Файл «${path}» больше ${size}.`,
    rejectFull: 'Больше нельзя добавить файлы.',
    rejectTooMany: (path: string) =>
      `Файл «${path}» не добавлен: слишком много файлов.`,
    rejectOnlyOne: 'Можно добавить только один файл.',
    rejectedCount: (count: number) =>
      plural('ru', count, {
        one: `Не добавлен ${count} файл:`,
        few: `Не добавлено ${count} файла:`,
        many: `Не добавлено ${count} файлов:`,
        other: `Не добавлено ${count} файла:`,
      }),
    rejectedMore: (count: number) => `и ещё ${count}.`,
  },
  uploadItem: {
    pending: 'В очереди',
    success: 'Загружено',
    error: 'Ошибка загрузки',
    deleting: 'Удаление',
    remove: (name: string) => `Убрать ${name}`,
    delete: (name: string) => `Удалить ${name}`,
    cancel: (name: string) => `Отменить загрузку ${name}`,
    retry: (name: string) => `Повторить загрузку ${name}`,
    removing: (name: string) => `Удаление ${name}`,
    confirmDelete: (name: string) => `Удалить ${name}?`,
    confirmDeleteOk: 'Удалить',
  },
  avatarGroup: {
    more: (count: number, names: string[]): string =>
      `Ещё ${count}: ${names.join(', ')}`,
  },
  persona: {
    bot: 'бот',
  },
  booleanIndicator: {
    yes: 'Да',
    no: 'Нет',
    unknown: 'Неизвестно',
  },
  descriptionList: {
    noValue: 'Нет значения',
  },
  helpTip: {
    label: 'Справка',
  },
  tree: {
    empty: 'Здесь ничего нет',
  },
  codeBlock: {
    copy: 'Копировать',
  },
  diffView: {
    changes: (count: number): string =>
      `${count} ${plural('ru', count, { one: 'изменение', few: 'изменения', many: 'изменений', other: 'изменения' })}`,
    fold: (count: number): string =>
      `${count} ${plural('ru', count, { one: 'строка', few: 'строки', many: 'строк', other: 'строки' })} без изменений`,
    empty: 'Нет изменений',
    breaks: 'Различаются только переносы строк',
    removed: 'Удалено',
    added: 'Добавлено',
  },
  player: {
    label: 'Запись',
    play: 'Воспроизвести',
    pause: 'Пауза',
    replay: 'Воспроизвести снова',
    start: 'В начало',
    end: 'В конец',
    // After «на» the seconds are accusative: «на 1 секунду», «на 5 секунд».
    back: (seconds: number): string =>
      `Назад на ${seconds} ${plural('ru', seconds, { one: 'секунду', few: 'секунды', many: 'секунд', other: 'секунды' })}`,
    forward: (seconds: number): string =>
      `Вперёд на ${seconds} ${plural('ru', seconds, { one: 'секунду', few: 'секунды', many: 'секунд', other: 'секунды' })}`,
    seek: 'Перемотка',
    time: (hours: number, minutes: number, seconds: number): string =>
      [
        hours > 0
          ? `${hours} ${plural('ru', hours, { one: 'час', few: 'часа', many: 'часов', other: 'часа' })}`
          : '',
        hours > 0 || minutes > 0
          ? `${minutes} ${plural('ru', minutes, { one: 'минута', few: 'минуты', many: 'минут', other: 'минуты' })}`
          : '',
        `${seconds} ${plural('ru', seconds, { one: 'секунда', few: 'секунды', many: 'секунд', other: 'секунды' })}`,
      ]
        .filter(Boolean)
        .join(' '),
    position: (current: string, total: string): string =>
      `${current} из ${total}`,
    speed: 'Скорость воспроизведения',
    // A decimal comma: «1,5×».
    rate: (rate: number): string => `${rate.toLocaleString('ru')}×`,
  },
  dataTable: {
    selectAll: 'Выбрать все строки',
    selectRow: (name: string) => `Выбрать ${name}`,
    openRow: (name: string) => `Развернуть ${name}`,
    closeRow: (name: string) => `Свернуть ${name}`,
    expandColumn: 'Развернуть',
    resizeColumn: (label: string) => `Изменить ширину столбца ${label}`,
    errorTitle: 'Не удалось загрузить строки',
    empty: 'Здесь пока ничего нет',
    noMatch: 'Ничего не найдено по фильтрам',
    noMatchDescription: 'Измените запрос или фильтры, чтобы увидеть больше.',
  },
  columnPicker: {
    label: 'Столбцы',
    reset: 'Сбросить',
    moveUp: (label: string) => `Переместить столбец ${label} вверх`,
    moveDown: (label: string) => `Переместить столбец ${label} вниз`,
    moved: (label: string, position: number, total: number) =>
      `${label}, позиция ${position} из ${total}`,
  },
  terminal: {
    label: 'Терминал',
    inputLabel: 'Поле ввода терминала',
    fileName: 'терминал',
    search: 'Поиск по выводу',
    previous: 'Предыдущее совпадение',
    next: 'Следующее совпадение',
    closeSearch: 'Закрыть поиск',
    matches: (current: number, total: number) => `${current} из ${total}`,
    noMatches: 'Нет совпадений',
    copy: 'Копировать вывод',
    download: 'Скачать вывод',
    clear: 'Очистить',
    latest: 'К последним',
    leave: 'Чтобы выйти из терминала, нажмите Esc, затем Tab',
  },
  logViewer: {
    label: 'Журнал',
    loading: 'Загрузка…',
    count: (total: number) =>
      `${total.toLocaleString('ru')} ${plural('ru', total, { one: 'строка', few: 'строки', many: 'строк', other: 'строки' })}`,
    // After «из» the noun is genitive: «из 1 строки», «из 5 строк».
    countFiltered: (shown: number, total: number) =>
      `${shown.toLocaleString('ru')} из ${total.toLocaleString('ru')} ${plural('ru', total, { one: 'строки', few: 'строк', many: 'строк', other: 'строки' })}`,
    levelFilter: 'Уровень журнала',
    all: 'все',
    // Level names stay as the log lines write them.
    debug: 'debug',
    info: 'info',
    warn: 'warn',
    error: 'error',
    search: 'Поиск по журналу',
    tailing: 'в реальном времени',
    latest: 'К последним',
    noMatch: 'Нет подходящих строк.',
    empty: 'Строк пока нет.',
  },
  chart: {
    noReading: 'нет показаний',
    keysHint: 'Чтобы прочитать значения, используйте клавиши со стрелками.',
  },
  lineChart: {
    name: 'Линейный график',
    role: 'линейный график',
    range: (name: string, first: string, last: string) =>
      `${name}: от ${first} до ${last}`,
    noReadings: (name: string) => `${name}: нет показаний`,
    timeRange: (from: string, to: string) => `с ${from} по ${to}`,
    zoomHint:
      'Плюс и минус увеличивают и уменьшают масштаб, Escape показывает весь период.',
    resetZoom: 'Сбросить масштаб',
    empty: 'Нет данных за этот период',
  },
  barChart: {
    empty: 'Пока нечего сравнивать',
  },
  stackedBar: {
    name: 'Диаграмма с накоплением',
    role: 'диаграмма с накоплением',
    other: 'Другое',
    empty: 'Пока нечего разбивать на части',
  },
  gauge: {
    noData: 'нет данных',
    limit: (percent: string) => `порог ${percent}`,
  },
  heatmap: {
    name: 'Тепловая карта',
    role: 'тепловая карта',
    peak: (row: string, column: string, value: string) =>
      `пик: ${row}, ${column} — ${value}`,
    quiet: 'нет активности',
    empty: 'Активность не зафиксирована',
    less: 'Меньше',
    more: 'Больше',
  },
  alert: {
    dismiss: 'Закрыть',
  },
  toast: {
    dismiss: 'Закрыть',
  },
  progress: {
    step: (step: string, steps: string) => `Шаг ${step} из ${steps}`,
    success: 'Готово',
    warning: 'Предупреждение',
    error: 'Ошибка',
  },
  dialog: {
    confirm: 'Подтвердить',
    ok: 'ОК',
    confirmName: 'Введите имя, чтобы подтвердить',
  },
  popconfirm: {
    confirm: 'Подтвердить',
  },
  drawer: {
    resize: 'Изменить размер',
  },
  notificationCenter: {
    title: 'Уведомления',
    bellUnread: (shown: string, count: number) =>
      `Уведомления, ${shown} ${plural('ru', count, { one: 'непрочитанное', few: 'непрочитанных', many: 'непрочитанных', other: 'непрочитанных' })}`,
    all: 'Все',
    unread: 'Непрочитанные',
    mentions: 'Упоминания',
    alerts: 'Оповещения',
    newCount: (shown: string, count: number) =>
      `${shown} ${plural('ru', count, { one: 'новое', few: 'новых', many: 'новых', other: 'новых' })}`,
    markAllRead: 'Отметить все как прочитанные',
    unreadDot: 'Не прочитано',
    today: 'Сегодня',
    yesterday: 'Вчера',
    caughtUp: 'Вы всё просмотрели',
    caughtUpDescription: 'С последнего просмотра ничего не произошло.',
    empty: 'Здесь пока ничего нет',
    loading: 'Загрузка уведомлений',
    undated: 'Без даты',
    types: {
      success: 'Успешно',
      info: 'Информация',
      warning: 'Предупреждение',
      error: 'Ошибка',
      mention: 'Упоминание',
    },
  },
  copyAs: {
    label: 'Копировать как',
  },
  ledger: {
    all: 'Все',
    destructive: 'Опасные',
    config: 'Конфигурация',
    bots: 'Боты',
    filter: 'Показать',
    empty: 'Ничего не записано',
    bot: 'бот',
    high: 'Существенное',
    routine: 'Обычное',
  },
  shortcutOverlay: {
    title: 'Сочетания клавиш',
    count: (shown: string, count: number) =>
      `${shown} ${plural('ru', count, { one: 'сочетание', few: 'сочетания', many: 'сочетаний', other: 'сочетания' })}`,
  },
} satisfies Locale;
