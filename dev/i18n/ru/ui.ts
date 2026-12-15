import { plural } from '../../../src';
import type { UiText } from '../ui';

const text: UiText = {
  home: 'CLYSO UI Kit, главная',
  overview: 'Обзор',
  guides: 'Руководства',
  changelog: 'История изменений',
  components: 'Компоненты',
  search: 'Поиск',
  searchKit: 'Поиск по библиотеке',
  theme: 'Тема',
  density: 'Плотность',
  language: 'Язык',
  notReviewed: 'Ещё не проверено',
  toReview: 'На проверку',
  noPage: (route: string) => `Страница ${route} не найдена`,
  noPageDescription:
    'Возможно, её переименовали. Найдите её через поиск или вернитесь на начальную страницу.',
  startPage: 'Начальная страница',
  playground: 'Песочница',
  props: 'Пропсы',
  code: 'Код',
  hideCode: 'Скрыть код',
  slot: 'слот',
  leftOut: 'не задано',
  theSet: 'Набор иконок',
  api: {
    prop: 'Проп',
    type: 'Тип',
    default: 'По умолчанию',
    description: 'Описание',
    event: 'Событие',
    payload: 'Данные',
    slot: 'Слот',
    props: 'Пропсы',
    field: 'Поле',
    required: 'Обязательное',
    events: 'События',
    slots: 'Слоты',
  },
  start: {
    main: 'Главная',
    lead: 'Компоненты консолей управления хранилищами CLYSO. Они сделаны по дизайн-системе и готовы к работе в любой теме и плотности.',
    getStarted: 'Начать работу',
    browse: 'Смотреть компоненты',
    findAnywhere: 'Или ищите с любой страницы:',
    facts: {
      components: (count: number) =>
        plural('ru', count, {
          one: 'компонент',
          few: 'компонента',
          many: 'компонентов',
          other: 'компонента',
        }),
      themes: (count: number) =>
        plural('ru', count, {
          one: 'тема',
          few: 'темы',
          many: 'тем',
          other: 'темы',
        }),
      densities: (count: number) =>
        plural('ru', count, {
          one: 'плотность',
          few: 'плотности',
          many: 'плотностей',
          other: 'плотности',
        }),
    },
  },
  find: {
    lead: (count: number) =>
      `Все компоненты библиотеки, сгруппированные по назначению, — всего ${count}. На странице компонента есть песочница, все его состояния и код каждого примера.`,
    label: 'Найти компонент',
    placeholder: 'Найти компонент: кнопка, CSelect, загрузка…',
    planned: 'Запланировано',
    none: (query: string) => `Компонент «${query}» не найден`,
    noneDescription:
      'Попробуйте слово покороче или имя в коде: CSelect, CUploadDrop.',
    showAll: 'Показать все',
  },
  groups: {
    Config: 'Настройка',
    General: 'Общие',
    Layout: 'Компоновка',
    Navigation: 'Навигация',
    'Data Entry': 'Ввод данных',
    'Data Display': 'Отображение данных',
    Charts: 'Графики',
    Feedback: 'Обратная связь',
    Patterns: 'Паттерны',
    Other: 'Другое',
  },
};

export default text;
