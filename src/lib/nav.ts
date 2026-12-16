export type NavLink = { label: string; to: string; icon: string; desc?: string };
export type NavGroup = { label: string; icon: string; links: NavLink[]; to?: string; accent: string };

const U = "https://petithub.ru/wp-content/uploads";

export const navGroups: NavGroup[] = [
  {
    label: "Инструменты",
    icon: `${U}/2026/07/diy_bench_icon.webp`,
    to: "/tools",
    accent: "amber",
    links: [
      { label: "Интерактивная карта", to: "/interactive-map", icon: `${U}/2026/11/imastro.webp`, desc: "Островки, существа, предметы и загадки" },
      { label: "Чек-лист соседей", to: "/checklist", icon: `${U}/2026/08/4c9b0a6a-121e-4c6f-a940-7fe08d286e01.webp`, desc: "Отмечайте найденных соседей и прогресс" },
      { label: "Ежедневный чек-лист", to: "/daily-checklist", icon: `${U}/2026/08/b108aa56-6d04-4fe7-951a-016e528da7cc.webp`, desc: "Ежедневные задания и прогресс дня" },
    ],
  },
  {
    label: "Главное",
    icon: `${U}/2026/06/luca_icon.webp`,
    to: "/articles",
    accent: "violet",
    links: [
      { label: "Все статьи", to: "/articles", icon: `${U}/2026/04/quill_pen__astrology_book_icon.webp`, desc: "Гайды, новости и полезные материалы" },
      { label: "Рецепты", to: "/recipes", icon: `${U}/2026/05/homestyle_assorted_claypot_stew_icon.webp`, desc: "Трекер рецептов и ингредиентов" },
      { label: "Промокоды", to: "/promocodes", icon: `${U}/2026/05/serendipity_gift_box_icon.webp`, desc: "Актуальные коды и награды" },
      { label: "Список обновлений", to: "/updates", icon: `${U}/2026/07/laptop_icon.webp`, desc: "Версии игры и бета-тесты" },
    ],
  },
  {
    label: "Тир-листы",
    icon: `${U}/2026/06/lucasprout_icon.webp`,
    to: "/tier-lists",
    accent: "amber",
    links: [
      { label: "Топ по популярности", to: "/tier-list-popular", icon: `${U}/2026/07/tier-list-popular-icon.webp`, desc: "Рейтинг соседей по голосам игроков" },
      { label: "Топ по полезности", to: "/tier-list-utility", icon: `${U}/2026/10/star_anchor_icon.webp`, desc: "Кто полезнее в игре" },
    ],
  },
  {
    label: "Соседи",
    icon: `${U}/2026/03/Mobai_Icon.webp`,
    to: "/neighbors",
    accent: "teal",
    links: [
      { label: "Все соседи", to: "/neighbors", icon: `${U}/2026/03/Isaki_Icon.webp`, desc: "Полный список персонажей" },
      { label: "Подарки для соседей", to: "/neighbor-gifts", icon: `${U}/2026/06/bazaar_headwear_gift_box_icon.webp`, desc: "Что подарить каждому соседу" },
      { label: "Календарь дней рождения", to: "/neighbor-birthday", icon: `${U}/2026/06/pink_windowview_calendar_icon.webp`, desc: "Когда у соседей праздник" },
    ],
  },
  {
    label: "Коллекции",
    icon: `${U}/2026/03/Purple_Scallop_Icon.webp`,
    to: "/collections",
    accent: "pink",
    links: [
      { label: "Мебель", to: "/furniture", icon: `${U}/2026/09/storage-cabinets-007.webp` },
      { label: "Одежда", to: "/outfits", icon: `${U}/2026/08/top-006.webp` },
      { label: "Посевы", to: "/crops", icon: `${U}/2026/10/crop-009.webp` },
      { label: "Цветы", to: "/flowers", icon: `${U}/2026/10/flower-047.webp` },
      { label: "Водные существа", to: "/fish", icon: `${U}/2026/03/Sanke_Koi_Icon-e1777828685665.webp` },
      { label: "Наземные существа", to: "/insects", icon: `${U}/2026/03/Kabuto_Beetle_Icon.webp` },
      { label: "Прибрежные обитатели", to: "/shore-dwellers", icon: `${U}/2026/03/Bean-Shaped_Fist_Crab_Icon.webp` },
    ],
  },
  {
    label: "Галактики",
    icon: `${U}/2026/03/Hexia_Icon.webp`,
    to: "/galaxies",
    accent: "sky",
    links: [
      { label: "Хэся", to: "/galaxies/hexia", icon: `${U}/2026/05/hexia_icon_blue.webp` },
      { label: "Тафис", to: "/galaxies/taffeh", icon: `${U}/2026/05/taffeh_icon_blue.webp` },
      { label: "Норвания", to: "/galaxies/norvanya", icon: `${U}/2026/05/norvan_icon_blue.webp` },
      { label: "Пашах", to: "/galaxies/pashah", icon: `${U}/2026/05/pashah_icon_blue.webp` },
    ],
  },
];

export const footerColumns: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: "Главное",
    links: [
      { label: "Все статьи", to: "/articles" },
      { label: "Рецепты", to: "/recipes" },
      { label: "Промокоды", to: "/promocodes" },
      { label: "Обновления", to: "/updates" },
    ],
  },
  {
    title: "Соседи",
    links: [
      { label: "Все соседи", to: "/neighbors" },
      { label: "Подарки", to: "/neighbor-gifts" },
      { label: "Дни рождения", to: "/neighbor-birthday" },
      { label: "Тир-листы", to: "/tier-lists" },
    ],
  },
  {
    title: "Коллекции",
    links: [
      { label: "Мебель", to: "/furniture" },
      { label: "Одежда", to: "/outfits" },
      { label: "Посевы и цветы", to: "/crops" },
      { label: "Существа", to: "/fish" },
    ],
  },
  {
    title: "Инструменты",
    links: [
      { label: "Интерактивная карта", to: "/interactive-map" },
      { label: "Чек-лист соседей", to: "/checklist" },
      { label: "Ежедневный чек-лист", to: "/daily-checklist" },
      { label: "Галактики", to: "/galaxies" },
    ],
  },
];
