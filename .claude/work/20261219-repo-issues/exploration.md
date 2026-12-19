# Exploration: Issues у власному репозиторії  (Gitea 28.3.0, 2026-12-19)

Дані: repo `explore-issues-1` (auto_init) власника user1, labels `explore-bug` (id 1), `explore-feature` (id 2, з description `feat`),
milestone `explore-m1`. Сесія `-s=explore-repo-issues`, storage state user1 — логін не знадобився.

## Сторінки

### Список issues — `/{owner}/{repo}/issues`
Ключовий елемент для visit(): `getByRole('link', { name: 'New Issue' })` (на сторінці issue є ще й `button "New Issue"` — інша роль).
Main-landmark: `getByRole('main', { name: 'Issues' })`.

| Елемент | Локатор (з generate-locator) | Примітка |
|---|---|---|
| Вкладка Issues репо | `getByRole('main', { name: 'Issues' }).getByRole('link', { name: 'Issues', exact: true })` | у топ-навбарі теж є link «Issues» (`/issues`) — потрібен scope |
| Пошук | `getByRole('searchbox', { name: 'Search…' })` + Enter / `getByRole('button', { name: 'Search…' })` | |
| New Issue | `getByRole('link', { name: 'New Issue' })` | href `/{owner}/{repo}/issues/new` |
| Вкладка Open | `getByRole('link', { name: 'Open' })` | accessible name «N Open» (напр. «2 Open»), активна має клас `active` |
| Вкладка Closed | `getByRole('link', { name: 'Closed' })` | «N Closed» |
| Фільтр Label (dropdown) | `getByText('Label Show archived labels')` (generate-locator; combobox без імені) | всередині: `getByRole('textbox', { name: 'Label' })`, `getByRole('option', { name: 'All labels' })`, `getByRole('option', { name: 'No label' })`, `getByRole('option', { name: 'explore-bug' })` |
| Фільтр Milestone | `getByText('Milestone All milestones No')` | |
| Фільтр Assignee | `getByText('Assignee Assigned to nobody')` | |
| Sort | `getByText('Sort Newest Oldest Most')` | |
| Порожній стан — заголовок | `getByRole('heading', { name: 'No results' })` | |
| Порожній стан — текст | `getByText('Try adjusting your search')` | |
| Рядок issue — заголовок | `getByRole('link', { name: '<title>' })` | DOM: `#issue-list .item a.list-item-large-title` |
| Рядок issue — номер | `getByRole('link', { name: '#3' })` | |
| Мітка в рядку | `getByRole('link', { name: 'explore-feature' })` | href `?...&labels=<id>` |
| Чекбокс рядка | `getByRole('checkbox', { name: 'Check/Uncheck: <title>' })` | bulk-дії (поза scope) |

### Нова issue — `/{owner}/{repo}/issues/new`
Ключовий елемент: `getByRole('button', { name: 'Create Issue' })`; main `getByRole('main', { name: 'New Issue' })`.

| Елемент | Локатор | Примітка |
|---|---|---|
| Заголовок | `getByRole('textbox', { name: 'Title' })` | `#issue_title`, `required`, `maxlength="255"`, автофокус |
| Опис | `getByRole('textbox', { name: 'Leave a comment' })` | звичайний `<textarea name="content">` (markdown toolbar зверху; не EasyMDE) |
| Write / Preview | `locator('a').filter({ hasText: 'Write' })` / `…'Preview'` | |
| Create | `getByRole('button', { name: 'Create Issue' })` | |
| Labels (dropdown) | `getByText('Labels Clear labels explore-')` | generate-locator дає текст, що залежить від назв міток → у POM краще `locator('.issue-sidebar-combo').filter({ hasText: 'Labels' })` (combobox без accessible name) |
| Labels — фільтр | `getByRole('textbox', { name: 'Filter Label' })` | |
| Labels — пункт | `getByRole('link', { name: 'explore-bug' })`; scope: `getByRole('listbox').getByRole('link', { name: 'explore-bug' })` | мітка з description має нестабільне ім'я («explore-feature feat» → після вибору «feat feat») — для неї `filter({ hasText })` |
| Labels — очистити | `getByRole('link', { name: 'Clear labels' })` | |
| Milestone (dropdown) | `getByText('Milestone Clear milestone')` | пункт `getByRole('link', { name: 'explore-m1' })`, фільтр `getByRole('textbox', { name: 'Filter Milestone' })` |
| Assignees (dropdown) | `getByText('Assignees Clear assignees')` | пункт `getByRole('link', { name: '<user> <user>' })` (ім'я дублюється: alt аватара + текст), фільтр `getByRole('textbox', { name: 'Filter Assignee' })` |
| Порожні значення сайдбару | текст `No labels` / `No Milestone` / `No Assignees` | |

### Сторінка issue — `/{owner}/{repo}/issues/{N}`
Ключовий елемент: `getByRole('heading', { level: 1 })` з ім'ям `"<title> #N"` (generate-locator: `getByRole('heading', { name: 'explore-ui-issue-1 #' })`).
DOM: `#issue-title-display h1` (номер — `span.index`).

| Елемент | Локатор | Примітка |
|---|---|---|
| Статус Open/Closed | `getByText('Open', { exact: true })` / `getByText('Closed', { exact: true })` | DOM `.issue-state-label` (green / red). `.issue-title-meta` — «Open opened by <user> · 0 comments» |
| Edit заголовка | `getByRole('button', { name: 'Edit', exact: true })` | `#issue-title-edit-show` |
| Поле заголовка (режим редагування) | `locator('#issue-title-editor').getByRole('textbox')` | без accessible name, `maxlength=255` |
| Save / Cancel заголовка | `getByRole('button', { name: 'Save' })` / `getByRole('button', { name: 'Cancel' })` | на сторінці може бути кілька Save/Cancel — скоупити `#issue-title-editor` |
| New Issue | `getByRole('button', { name: 'New Issue' })` | тут це button, у списку — link |
| Перший коментар (опис) | контейнер `#issue-1` (`.timeline-item.comment`), текст — `#issue-1 .render-content` | |
| Меню «...» опису | `getByRole('menu').filter({ hasText: 'Copy link Copy source Quote' })` | DOM `.context-dropdown`. Пункти: Copy link, Copy source, Quote reply, Reference in new issue, Edit (**Delete немає**) |
| Пункт Edit | `getByRole('menuitem', { name: 'Edit' })` | |
| Textarea редагування опису/коментаря | generate-locator дав `locator('[id="_combo_markdown_editor_80"]')` — **динамічний id, не використовувати**; стабільно: `locator('#issue-1 .edit-content-zone textarea')` / `#issuecomment-<id> .edit-content-zone textarea` | без accessible name |
| Save / Cancel редагування | `getByRole('button', { name: 'Save' })` / `{ name: 'Cancel' }` у межах `.edit-content-zone` | |
| Мітка «edited» | `getByText('• edited')` | `.content-history-menu`; з'являється **лише після reload** |
| Поле нового коментаря | `getByRole('textbox', { name: 'Leave a comment' })` | |
| Comment | `getByRole('button', { name: 'Comment', exact: true })` | `disabled`, поки textarea порожня |
| Close Issue / Close with Comment | `getByRole('button', { name: 'Close Issue' })` / `getByRole('button', { name: 'Close with Comment' })` | напис змінюється, коли textarea непорожня |
| Reopen Issue / Reopen with Comment | `getByRole('button', { name: 'Reopen Issue' })` / `'Reopen with Comment'` | |
| Коментар N | `#issuecomment-<id>`; текст `getByRole('paragraph').filter({ hasText: '...' })` | бейджі «Author», «Owner» |
| Меню «...» коментаря | `getByRole('menu').filter({ hasText: 'Copy link Copy source Quote reply Reference in new issue Edit Delete' })` або `#issuecomment-<id> .context-dropdown` | пункти + `menuitem "Delete"` |
| Події timeline | `.timeline-item.event` (id `issuecomment-<id>`), напр. `getByText('<user> added the')`, `getByText('<user> self-')` | |
| Сайдбар Labels/Milestone/Assignees | ті самі `getByText('Labels Clear labels …')` / `'Milestone Clear milestone'` / `'Assignees Clear assignees'`; обрані значення — links `explore-bug`, `explore-m1`, `<user> <user>` | links мітки ведуть на `/issues?labels=<id>` — клік по ним поза dropdown = навігація! |
| Delete issue | `getByRole('button', { name: 'Delete' })` | внизу сайдбару, відкриває модалку `#sidebar-delete-issue` |
| Модалка видалення | `getByText('Delete this issue?', { exact: true })`, `getByText('Do you really want to delete')` | `.ui.g-modal-confirm.modal`, **не role=dialog** |
| Модалка — Yes / No | `getByRole('button', { name: 'Yes' })` / `getByRole('button', { name: 'No', exact: true })` | |

## Сценарії

### TC-01 Порожній список
Новий repo → `/issues`: heading «No results», текст «Try adjusting your search filters.», вкладки «0 Open» / «0 Closed».
Відповідає очікуванню: так.

### TC-02 Створення issue з порожнім заголовком
- Повністю порожній: HTML5 `required` — запит не відправляється, `validationMessage` = «Please fill out this field.» (Chromium), URL лишається `/issues/new`.
- Лише пробіли (`"   "`): `POST /issues/new` → 400, error-тост «Title cannot be empty.» (`.toast-body`; локатор `getByText('Title cannot be empty.')`), URL лишається `/issues/new`, issue не створено.

### TC-03 Створення issue (title + markdown body + labels + milestone + assignee)
Кроки: Title → Leave a comment → Labels dropdown (multi-select, клік по пунктах, закрити кліком поза dropdown; **Escape не закрив**) →
Milestone (single-select, закривається сам) → Assignees (multi, закрити кліком поза) → Create Issue.
Результат: `POST /issues/new` 200 → редірект на `/{owner}/{repo}/issues/1`. Heading «explore-ui-issue-1 #1», статус Open,
опис відрендерено markdown («Body **bold** text» → strong). Timeline-події:
«<user> added this to the explore-m1 milestone», «<user> added the explore-bug explore-feature labels», «<user> self-assigned this».
На формі створення вибір зберігається у hidden inputs (`label_ids=1,2` тощо) і відправляється разом із формою.

### TC-04 Редагування заголовка
Edit → поле з поточним значенням + Cancel/Save → Save: `POST /issues/1/title` 200, заголовок оновлено без зміни URL, подія
«<user> changed title from explore-ui-issue-1 to explore-ui-issue-1-renamed».
Порожній заголовок + Save: запиту немає, сторінка перезавантажується, заголовок не змінився, **жодного повідомлення**.

### TC-05 Редагування опису
«...» першого коментаря → Edit → textarea з markdown-джерелом → Save: `POST /issues/1/content` 200, текст оновлюється без reload.
Мітка «• edited» біля часу — **тільки після перезавантаження сторінки**. Cancel повертає старий текст.

### TC-06 Коментарі
- Додати: textarea + Comment → `POST /issues/1/comments` 200, сторінка перезавантажується на `/issues/1#issuecomment-<id>`;
  у шапці «· 1 comment». Кнопка Comment disabled, поки textarea порожня.
- Редагувати: «...» коментаря → Edit → Save → `POST /{owner}/{repo}/comments/<id>` 200, без reload. Cancel — без змін.
- Редагування в порожній текст **дозволене**: коментар стає «No description provided.» (нового порожнього коментаря створити не можна).
- Видалити: «...» → Delete → **нативний `confirm()`** «Are you sure you want to delete this comment?»
  (у тесті — `page.once('dialog', d => d.accept())`). Dismiss — нічого. Accept → `POST /comments/<id>/delete` 200, коментар зникає без reload;
  лічильник «N comments» у шапці оновлюється лише після reload.

### TC-07 Close / Reopen
- «Close with Comment» (текст у textarea): коментар + подія «<user> closed this issue», статус «Closed» (червоний), URL `/issues/1#issuecomment-<id>`.
- «Close Issue» (порожня textarea): подія «<user> closed this issue».
- «Reopen Issue»: подія «<user> reopened this issue», статус «Open». З текстом — кнопка «Reopen with Comment».
- Усе через `POST /issues/{N}/comments` (з полем status) → reload сторінки.

### TC-08 Labels / Milestone / Assignee на існуючій issue
Зміни в сайдбарі зберігаються **при закритті dropdown** (клік поза ним): `POST /issues/labels?issue_ids=N`, `/issues/milestone?issue_ids=N`,
`/issues/assignee?issue_ids=N`, потім сторінка перезавантажується. Події: «added the explore-bug label»,
«added explore-feature and removed explore-bug labels» (послідовні зміни міток одним користувачем **зливаються** в одну подію),
«added this to the explore-m1 milestone», «self-assigned this». Labels/milestones треба створити заздалегідь (API).

### TC-09 Видалення issue
Delete (сайдбар) → модалка «Delete this issue?» / «Do you really want to delete this issue? (This will permanently remove all content. Consider closing it instead, if you intend to keep it archived)» / No / Yes.
No — модалка закривається, нічого не відбувається. Yes → редірект на `/{owner}/{repo}/issues`, **flash-повідомлення немає**, лічильники оновлені.
Після цього: UI `/issues/2` → 404 «Page Not Found», API `GET /issues/2` → 404 `issue does not exist [...]`. Номер не перевикористовується (наступна — #4).

### TC-10 Пошук і фільтри
- Пошук (`q=`) знаходить за словом у заголовку, працює одразу після створення; токенізує по `-` («renamed» знаходить «explore-ui-issue-1-renamed»).
  Лічильники Open/Closed показують кількість **за пошуком**. Без збігів — «No results».
- URL після пошуку: `/issues?state=open&type=all&labels=&milestone=0&project=&assignee=&poster=&sort=&q=searchable2`.
- Вкладки: `?type=all&state=open` / `?type=all&state=closed`; href **активної** вкладки = `?state=all` (повторний клік показує всі).
- Label filter: один клік по option → навігація `?type=all&state=open&labels=1`. Також працюють `milestone=<id>`, `assignee=<userId>`, `state=all`.

### TC-11 Issues вимкнені (`has_issues:false`)
Вкладка Issues зникає з навігації репо; `/issues`, `/issues/1`, `/issues/new` → «Page Not Found». API `GET /issues/1` → 404.

### TC-12 Доступ аноніма (дешева перевірка, curl)
Публічний repo: `/issues/1` → 200, немає Edit/Delete, текст «Sign in to join this conversation». `/issues/new` → 303 на
`/user/login?redirect_to=...`. API: GET 200, POST issue без токена → 401.

## Повідомлення
| Подія | Точний текст |
|---|---|
| Порожній список / немає результатів | `No results` + `Try adjusting your search filters.` |
| Порожній title (HTML5, Chromium) | `Please fill out this field.` |
| Title з пробілів | тост `Title cannot be empty.` |
| Confirm видалення коментаря (native) | `Are you sure you want to delete this comment?` |
| Модалка видалення issue — заголовок | `Delete this issue?` |
| Модалка видалення issue — текст | `Do you really want to delete this issue? (This will permanently remove all content. Consider closing it instead, if you intend to keep it archived)` |
| Порожній коментар/опис | `No description provided.` |
| Мітка редагування | `• edited` |
| Анонім на issue | `Sign in to join this conversation.` (посилання «Sign in») |
| Timeline | `added this to the <m> milestone`, `added the <l1> <l2> labels`, `added the <l> label`, `added <a> and removed <b> labels`, `self-assigned this`, `changed title from <old> to <new>`, `closed this issue`, `reopened this issue` |

## API для pre/post-умов
| Дія | Метод і шлях | Тіло | Статус | Перевірено |
|---|---|---|---|---|
| Створити issue | `POST /repos/{o}/{r}/issues` | `{ title, body?, labels?: number[], milestone?: id, assignees?: string[] }` | 201 (`number`) | ✔ |
| — порожній/без title | те саме | `{ title: "" }` | 422 `[Title]: Required` | ✔ |
| — title > 255 | те саме | | 201, **мовчки обрізано до 255** | ✔ |
| Отримати issue | `GET /repos/{o}/{r}/issues/{n}` | | 200 / 404 | ✔ |
| Список | `GET /repos/{o}/{r}/issues?state=all&type=issues` | | 200 | ✔ |
| Змінити title/body | `PATCH /repos/{o}/{r}/issues/{n}` | `{ title?, body? }` | **201** | ✔ |
| Закрити / відкрити | `PATCH …/issues/{n}` | `{ state: "closed" \| "open" }` | 201 | ✔ |
| Зняти milestone/assignees | `PATCH …/issues/{n}` | `{ milestone: 0, assignees: [] }` | 201 | ✔ |
| Порожній title у PATCH | `PATCH …/issues/{n}` | `{ title: "" }` | 201, title не змінено | ✔ |
| Видалити issue | `DELETE /repos/{o}/{r}/issues/{n}` | | 204 (повторно 404) | ✔ |
| Коментар | `POST …/issues/{n}/comments` | `{ body }` | 201 (`id`); порожній → 422 `[Body]: Required` | ✔ |
| Коментарі issue | `GET …/issues/{n}/comments` | | 200 | ✔ |
| Змінити коментар | `PATCH /repos/{o}/{r}/issues/comments/{id}` | `{ body }` | 200 | ✔ |
| Видалити коментар | `DELETE /repos/{o}/{r}/issues/comments/{id}` | | 204; GET потім 404 | ✔ |
| Мітки issue: замінити / додати | `PUT` / `POST …/issues/{n}/labels` | `{ labels: number[] }` | 200 | ✔ |
| Мітка issue: зняти одну / всі | `DELETE …/issues/{n}/labels/{id}` / `DELETE …/issues/{n}/labels` | | 204 | ✔ |
| Label repo: створити | `POST /repos/{o}/{r}/labels` | `{ name, color: "#rrggbb", description? }` | 201; дублікат імені теж 201; color `zz` → 422 `invalid color: zz` | ✔ |
| Label: змінити / видалити | `PATCH` / `DELETE …/labels/{id}` | `{ name? , color? }` | 200 / 204 | ✔ |
| Milestone: створити | `POST /repos/{o}/{r}/milestones` | `{ title, description?, due_on? (ISO) }` | 201 | ✔ |
| Milestone: закрити / видалити | `PATCH` / `DELETE …/milestones/{id}` | `{ state: "closed" }` | 200 / 204 | ✔ |
| Вимкнути issues | `PATCH /repos/{o}/{r}` | `{ has_issues: false }` | 200 | ✔ |

UI-запити (для довідки): `POST /{o}/{r}/issues/new` (форма), `POST /issues/{n}/title`, `POST /issues/{n}/content`,
`POST /issues/{n}/comments`, `POST /{o}/{r}/comments/{id}` (edit), `POST /comments/{id}/delete`,
`POST /issues/labels|milestone|assignee?issue_ids=N`.

## Додаткові кейси, знайдені під час дослідження
- Title лише з пробілів → тост «Title cannot be empty.» (окремо від HTML5 required).
- Title > 255 у UI неможливий (`maxlength`), через API — тихе обрізання.
- Кнопка Comment disabled при порожній textarea; «Close Issue» ↔ «Close with Comment» залежно від тексту.
- Редагування коментаря в порожній → «No description provided.».
- Dismiss confirm видалення коментаря — коментар лишається; «No» в модалці видалення issue — issue лишається.
- Номер видаленої issue не перевикористовується.
- Пошук без збігів → «No results»; лічильники вкладок рахуються за пошуком.
- Фільтр за label / milestone / assignee / state=all (URL-параметри).
- Issues вимкнені → вкладка зникає, сторінки 404.
- Анонім: перегляд без Edit/Delete, `/issues/new` → логін; API POST без токена 401.
- Перший коментар (опис) не має пункту Delete.

## Блокери / підозри на баги
- **Підозра:** при `has_issues:false` API `POST /repos/{o}/{r}/issues` → 201 (issue створюється), хоча `GET /issues/{n}` → 404 і UI → 404. Неузгодженість.
- **Підозра (low):** API мовчки обрізає title > 255 символів замість 422.
- **Підозра (low):** `PATCH …/issues/{n}` з `title: ""` → 201 без зміни і без помилки; у UI порожній заголовок при Edit теж ігнорується без повідомлення.
- UX: «• edited» з'являється лише після reload; лічильник коментарів після видалення — лише після reload.
- UX: після видалення issue немає flash-повідомлення (є лише редірект на список) — в тестах перевіряти URL і відсутність issue.
- Дублікати назв labels дозволені — в тестах генерувати унікальні імена.
- `PATCH issue` повертає 201 (а не 200) — врахувати в контролері.
- Нюанси автоматизації: dropdown-и сайдбару закриваються кліком поза ним (Escape не спрацював), а клік по обраній мітці поза dropdown — навігація
  на список; label з description має нестабільне accessible name; textarea редагування — динамічний id.
Блокерів немає.

## Cleanup
Створено: repo `explore-issues-1` (+ labels 1–3, milestones 1–2, issues #1–#9, коментарі) — Видалено: label 3, milestone 2, issue #2 (UI), #6 (API), коментарі;
repo `DELETE` → 204, `GET` → 404. `GET /user/repos` — `explore-*` немає, `GET /user/orgs` → `[]`. Сесію `explore-repo-issues` закрито.
Налаштування user1 не змінювались.
