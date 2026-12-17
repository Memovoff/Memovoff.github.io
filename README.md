# Планетарий — гид по Petit Planet

Сайт: <https://memovoff.github.io/> · Репозиторий: `Memovoff/Memovoff.github.io` (ветка `main`)

Vite + React 19 + TypeScript + Tailwind v4. Деплой на GitHub Pages выполняется автоматически
через GitHub Actions при каждом пуше в `main`.

---

## Два способа обновления

1. **Через админку прямо на сайте** — откройте <https://memovoff.github.io/admin> (см. раздел ниже). Ничего устанавливать не нужно: правки сохраняются коммитом в `main`, сайт пересобирается автоматически.
2. **Вручную через JSON** — цикл с проверкой локально:

```powershell
# 1. Отредактируйте нужные JSON в src/data (см. таблицу ниже)

# 2. Посмотреть локально (перед dev-сервером пересоберите чанки)
npm run data
npm run dev            # http://localhost:5173

# 3. Сборка и смоук-тест (сборка сама запускает split-data: prebuild)
npm run build:pages
node scripts/smoke.mjs

# 4. Коммит и пуш — деплой запустится сам (1–2 минуты)
git add -A
git commit -m "Обновил данные"
.\scripts\push.ps1
```

---

## Админка на сайте (`/admin`)

Страница <https://memovoff.github.io/admin> — встроенная панель редактирования без сервера. Она работает напрямую с GitHub API: сохранение создаёт коммит в `main`, GitHub Actions пересобирает сайт (1–2 минуты).

**Вход — по токену GitHub.** Один раз создайте fine-grained personal access token:

1. Откройте <https://github.com/settings/personal-access-tokens/new>.
2. Repository access → **Only select repositories** → `Memovoff/Memovoff.github.io`.
3. Repository permissions → **Contents: Read and write** (Metadata read-only подтянется сам).
4. Скопируйте токен (`github_pat_…`), вставьте на странице `/admin` и нажмите «Войти».

Токен хранится только в localStorage этого браузера и отправляется только на `api.github.com`. После работы нажмите «Выйти» (очищает токен).

**Что можно редактировать в админке:**

| Раздел | Что меняется | Файл |
| --- | --- | --- |
| Статьи | создание/удаление, заголовок, slug, даты, категории, обложка, описание, HTML-текст с предпросмотром | `src/data/posts.json` |
| Промокоды | коды, сроки, флаг «Истёк», награды с иконками | `src/data/promocodes.json` |
| Обновления | версия, название, дата, ссылка, картинка | `src/data/updates.json` |
| Инфо-страницы | «О Планетарии», «Реклама», «Партнёрам», «Контакты», «Политика», «Соглашение» | `src/data/info.json` |
| Соседи | имя, планета, роль, день рождения, подарки, «нравится/не нравится», иконка, портрет, заставка, HTML-текст | `src/data/neighbors.json` |
| Коллекции | названия, описания и иконки 8 коллекций | `src/data/collections.json` |

**Картинки** можно загрузить прямо в форме (кнопка «Загрузить»): файл до 4 МБ коммитится в `public/media/uploads/ГГГГ/ММ/` и в поле подставляется путь `/media/uploads/...`. Загрузка создаёт отдельный коммит.

**Важно:** в админке правятся только исходные файлы; `posts-lite.json`, `post-content/*`, `neighbors-lite.json`, `neighbor-content/*`, `collections-meta.json`, `collection/*` и `search-index.json` пересобираются автоматически (`scripts/split-data.mjs` в `prebuild`, в том числе в CI). Перед `npm run dev` после ручных правок запустите `npm run data`.

Структурные данные (интерактивная карта, галактики, тир-листы, ежедневные задания, чек-лист, подарки, дни рождения) в админку пока не входят — их правят в JSON, ссылка на папку есть внизу страницы `/admin`.

Статус деплоя: <https://github.com/Memovoff/Memovoff.github.io/actions>

---

## Что где лежит

Все исходные данные — в `src/data/*.json`. Редактируйте **только** файлы из этой таблицы.

| Файл | Что содержит | Где на сайте |
| --- | --- | --- |
| `posts.json` | статьи: `id`, `slug`, `title`, `excerpt`, `content` (HTML), `date`, `modified`, `categories`, `image` | `/articles`, `/articles/:slug`, главная, поиск |
| `neighbors.json` | соседи: `slug`, `name`, `planet`, `icon`, `image`, `splash`, `content`, `birthdayText`, `role`, `galaxyName`, `furnitureSet`, `loves`, `likes`, `dislikes`, `isNpc`, `isLegendary`, `isNew` | `/neighbors/:slug`, галактики, карта, чек-лист, подарки, дни рождения |
| `collections.json` | 8 коллекций: `slug`, `title`, `description`, `icon`, `color`, `columns`, `sections[].items[].cells`, `total` | `/collections`, страницы коллекций, трекеры |
| `map.json` | зоны → островки → коллекции, загадки, соседи; `settings` | `/interactive-map` |
| `promocodes.json` | `code`, `expiry` (ISO с часовым поясом), `expired`, `rewards[]` | `/promocodes` |
| `updates.json` | `version`, `title`, `date` (текст), `href` (внутренняя ссылка), `image` | `/updates`, главная |
| `gifts.json` | `slug`, `name`, `icon`, `planet`, `checkId`, `sections` | `/neighbor-gifts` |
| `birthdays.json` | `name`, `slug`, `icon`, `planet`, `dateText`, `day`, `month` | `/neighbor-birthday` |
| `daily.json` | `id`, `category` (`game` / `site`), `title`, `description` | `/daily-checklist` |
| `checklist.json` | `id`, `name`, `trust`, `image` | `/checklist` |
| `galaxies.json` | `slug`, `planet`, `title`, `icon`, `color`, `content`, `excerpt`, `image`, `neighbors[]` | `/galaxies/:slug` |
| `tier-popular.json` | `name`, `slug`, `icon`, `planet`, `votes` | `/tier-list-popular` |
| `tier-utility.json` | `tier`, `items[{ name, slug, icon, note }]` | `/tier-list-utility` |
| `info.json` | страницы `about`, `ad`, `partners`, `contacts`, `privacy-policy`, `terms-of-service`: `title`, `excerpt`, `content`, `modified` | `/about` и остальные инфо-страницы |

### Генерируемые файлы — не редактировать вручную

`posts-lite.json`, `post-content/*.json`, `neighbors-lite.json`, `neighbor-content/*.json`,
`collections-meta.json`, `collection/*.json`, `search-index.json`.

Они полностью перезаписываются скриптом `node scripts/split-data.mjs` из исходников выше.

---

## Правила оформления данных

**Ссылки внутри HTML-контента** — только внутренние пути:

```html
<a href="/articles/slug-stati">Статья</a>
<a href="/neighbors/manna">Манна</a>
<a href="/interactive-map">Карта</a>
```

Внешние ссылки — полным `https://`-адресом. Внутренние ссылки `ContentHtml` открывает
без перезагрузки страницы.

**Изображения** кладите в `public/media/...` и ссылайтесь как `/media/...`:

```json
"image": "/media/2026/12/novaya-kartinka.webp"
```

**Новая статья** — добавьте объект в `posts.json` (slug должен быть уникальным, он попадает в URL):

```json
{
  "id": 15100,
  "slug": "nazvanie-stati",
  "title": "Название статьи",
  "excerpt": "Короткое описание для карточки и поиска.",
  "content": "<p>Текст статьи в HTML.</p>",
  "date": "2026-12-17T10:00:00",
  "modified": "2026-12-17T10:00:00",
  "categories": ["Новости"],
  "image": "/media/2026/12/oblozhka.webp"
}
```

Категории: `Новости`, `Полезное`, `Информация`, `Обновления`.
После добавления/удаления статьи запустите `node scripts/split-data.mjs` — обновится
`post-content/`, список статей и поисковый индекс.

**Новый сосед** — объект в `neighbors.json`; `planet`: `hexia`, `taffe`, `norvanya`, `pashah` или `npc`.
Не забудьте добавить slug в `galaxies.json` (поле `neighbors`) и, при необходимости,
в `map.json`, `checklist.json`, `gifts.json`, `birthdays.json`, `tier-*.json`.

**Промокод**:

```json
{
  "code": "PTPL0101",
  "expiry": "2027-01-15T05:00:00+03:00",
  "expired": false,
  "rewards": [{ "name": "х10 название награды", "img": "/media/2026/11/icon.webp" }]
}
```

---

## Служебные скрипты

| Скрипт | Назначение |
| --- | --- |
| `scripts/split-data.mjs` / `npm run data` | пересобирает чанки и `search-index.json`; также запускается автоматически перед каждой сборкой (`prebuild`) |
| `scripts/smoke.mjs` | SSR-проверка 38 маршрутов (включая `/admin`) после сборки |
| `scripts/copy-404.mjs` | копирует `dist/index.html` → `dist/404.html` для SPA на GitHub Pages |
| `scripts/localize-media.mjs` | скачивает удалённые картинки в `public/media/` и переписывает ссылки (нужен только при массовом импорте) |
| `scripts/clean-content.mjs` | вычищает легаси-ссылки и упоминания старого сайта (нужен только после `scrape.mjs`) |
| `scripts/scrape.mjs` | **легаси-импорт со старого сайта.** Перезаписывает все данные и возвращает старые ссылки — не запускать без необходимости |

Если всё же запускали `scrape.mjs`, выполните по порядку:

```powershell
node scripts/clean-content.mjs
node scripts/localize-media.mjs
node scripts/split-data.mjs
```

---

## Темы и оформление

- Палитра и токены — `src/index.css` (переменные `--bg`, `--fg`, `--primary`, `--surface-*`, `--cta-*`).
- Тёмная тема — атрибут `data-theme="dark"` на `<html>`, ключ в `localStorage`: `ph2-theme`.
- Заголовки — `Onest`, текст — `Inter` (подключены в `index.html`).
- Общие компоненты — `src/components/` (`Header`, `Footer`, `ui`, `PostCard`, `SmartImage`, `ContentHtml`).
- Название вкладки — `usePageTitle()` из `src/lib/utils.ts`, суффикс «— Планетарий».
