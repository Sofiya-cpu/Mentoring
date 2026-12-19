# Gitea UI — накопичені знання

> Живий документ. Агент `gitea-explorer` дописує сюди **перевірені** на локальній Gitea факти:
> URL сторінок, стабільні локатори, тексти повідомлень, особливості поведінки.
> Формат запису: розділ на сторінку/фічу, дата перевірки, без секретів.

## Загальне

- Gitea на Fomantic UI: flash-повідомлення — `.flash-success` / `.flash-error` / `.flash-warning`
  (у проєкті вже: `div.flash-error` у `SignInPage`).
- Модалки підтвердження — `.ui.modal` з id (напр. `#delete-repo-modal`), відкриваються кнопкою з `data-modal="#..."`.
  Кнопка-підтвердження небезпечної дії — `.ui.red/.danger` кнопка всередині модалки.
- Таби репозиторію мають `data-text` (напр. `[data-text="Settings"]`) — вже використовується в `RepositoryPage`.
- Профільне меню: `getByRole("menu", { name: "Profile and Settings…" })` → `menuitem "Sign Out"`.

## Сторінки (перевірено)

| Сторінка | URL | Ключовий елемент | Перевірено |
|---|---|---|---|
| Вхід | `/user/login` | `h4` «Sign In» | з існуючих тестів |
| Реєстрація | `/user/sign_up` | heading «Register» | з існуючих тестів |
| Дашборд | `/` | link «New Repository» | з існуючих тестів |
| Новий repo | `/repo/create` | label «Repository Name» | з існуючих тестів |
| Нова org | `/org/create` | `#org_name` | з існуючих тестів |
| Дашборд org | `/org/{org}/dashboard` | — | з існуючих тестів |
| Токени | `/user/settings/applications` | label «Token Name» | з існуючих тестів |
| Налаштування repo | `/{owner}/{repo}/settings` | кнопка `[data-modal="#delete-repo-modal"]` | з існуючих тестів |
| Список issues repo | `/{owner}/{repo}/issues` | `getByRole('link', { name: 'New Issue' })`; вкладки `getByRole('link', { name: 'Open' })` / `'Closed'` (ім'я «N Open»); пошук `getByRole('searchbox', { name: 'Search…' })`; рядки `#issue-list .item a.list-item-large-title` | 2026-12-19 |
| Нова issue | `/{owner}/{repo}/issues/new` | `getByRole('textbox', { name: 'Title' })` (`required`, `maxlength=255`), опис `getByRole('textbox', { name: 'Leave a comment' })`, `getByRole('button', { name: 'Create Issue' })` | 2026-12-19 |
| Сторінка issue | `/{owner}/{repo}/issues/{N}` | `getByRole('heading', { level: 1 })` = «<title> #N»; статус `.issue-state-label`; `getByRole('button', { name: 'Edit', exact: true })`; `getByRole('button', { name: 'Delete' })` (сайдбар) | 2026-12-19 |

## Повідомлення (перевірено)

| Подія | Текст |
|---|---|
| Успішна реєстрація | `Account was successfully created. Welcome!` |
| Repo видалено | `The repository has been deleted.` |
| Неправильний логін | `Username or password is incorrect.` |
| Паролі не збігаються | `The passwords do not match.` |
| Короткий пароль | `Password length cannot be less than 8 characters.` |
| Username зайнятий | `The username is already taken.` |
| Email зайнятий | `The email address is already used.` |
| Issue: title з пробілів (тост `.toast-body`) | `Title cannot be empty.` |
| Issue: порожній title (HTML5, Chromium) | `Please fill out this field.` |
| Issues: порожній список / нема збігів | `No results` + `Try adjusting your search filters.` |
| Видалення коментаря (native confirm) | `Are you sure you want to delete this comment?` |
| Модалка видалення issue (`#sidebar-delete-issue`) | `Delete this issue?` / `Do you really want to delete this issue? (This will permanently remove all content. Consider closing it instead, if you intend to keep it archived)`, кнопки `No` / `Yes` |
| Порожній опис/коментар | `No description provided.` |
| Мітка редагування (після reload) | `• edited` |
| Видалення issue | flash-повідомлення **немає**, лише редірект на `/issues` |

## Журнал досліджень

<!-- gitea-explorer додає записи нижче: ### YYYY-MM-DD — <фіча> -->

### 2026-12-19 — Issues у репозиторії (Gitea 28.3.0)
Деталі: `.claude/work/20261219-repo-issues/exploration.md`.
- Сайдбар Labels/Milestone/Assignees (`.issue-sidebar-combo`, combobox без accessible name → `getByText('Labels Clear labels …')` або
  `locator('.issue-sidebar-combo').filter({ hasText: 'Labels' })`). Пункти — `getByRole('listbox').getByRole('link', { name })`.
  Multi-select (labels, assignees) закривається кліком поза dropdown (Escape — ні); milestone закривається сам.
  На існуючій issue зміни зберігаються при закритті dropdown + reload сторінки. Клік по обраній мітці поза dropdown — навігація на `/issues?labels=<id>`.
- Label з description має нестабільне accessible name («explore-feature feat»), assignee — «<user> <user>».
- Редагування заголовка: `#issue-title-editor` (textbox без імені) + Save/Cancel; порожній title — тихо ігнорується (reload, без повідомлення).
- Меню «...» коментаря: `#issuecomment-<id> .context-dropdown` → `menuitem "Edit"` / `"Delete"`; у першого коментаря (опис, `#issue-1`) Delete немає.
  Textarea редагування — динамічний id `_combo_markdown_editor_N` → брати `#issue-1 .edit-content-zone textarea`.
- Кнопка `Comment` disabled при порожній textarea; `Close Issue` ↔ `Close with Comment`, `Reopen Issue` ↔ `Reopen with Comment`.
- Timeline-події `.timeline-item.event`: `added the <l> label(s)`, `added <a> and removed <b> labels` (зливаються), `added this to the <m> milestone`,
  `self-assigned this`, `changed title from <old> to <new>`, `closed this issue`, `reopened this issue`.
- Пошук: лічильники Open/Closed — за результатом пошуку; href активної вкладки = `?state=all`.
- Номер видаленої issue не перевикористовується. `has_issues:false` → вкладка зникає, `/issues*` → «Page Not Found».
- Анонім: перегляд issue публічного repo 200 («Sign in to join this conversation»), `/issues/new` → 303 на логін.
