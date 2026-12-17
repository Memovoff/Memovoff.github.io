# Планетарий — гид по Petit Planet

Сайт: <https://memovoff.github.io/> · Репозиторий: `Memovoff/Memovoff.github.io` (ветка `main`)

Vite + React 19 + TypeScript + Tailwind v4. Деплой на GitHub Pages выполняется автоматически
через GitHub Actions при каждом пуше в `main`.

---

## Быстрый цикл обновления

```powershell
# 1. Отредактируйте нужные JSON в src/data (см. таблицу ниже)

# 2. Пересоберите лёгкие чанки и поисковый индекс — без этого сайт не увидит правки
node scripts/split-data.mjs

# 3. Проверьте локально
npm run dev            # http://localhost:5173

# 4. Сборка и смоук-тест (37 маршрутов, ожидается 0 ошибок)
npm run build:pages
node scripts/smoke.mjs

# 5. Коммит и пуш — деплой запустится сам (1–2 минуты)
git add -A
git commit -m "Обновил данные"
.\scripts\push.ps1
```

`scripts/push.ps1` берёт сохранённый токен GitHub и пушит `main`.
Если скрипт не запускается из-за политики PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\push.ps1
```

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
| `scripts/split-data.mjs` | пересобирает чанки и `search-index.json` — запускать после любых правок данных |
| `scripts/smoke.mjs` | SSR-проверка 37 маршрутов после сборки |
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
