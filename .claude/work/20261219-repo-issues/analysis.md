# Coverage analysis: Issues у репозиторії Gitea

> Фаза 2. Дата: 2026-12-19. Вхід: `input.md` (task-description, кейси ще не сформовані —
> нижче аспекти фічі з Scope, ID умовні `ISS-xx`, їх можна перенести в чекліст).
> Перевірено: усі файли `src - playwright/**` (крім `node_modules`), `npx playwright test --list` (21 тест, 9 файлів),
> пошук `issue|label|milestone|assignee|comment` по всьому `*.ts` фреймворку.

## Підсумок

**Покриття Issues — нульове.** Жодного тесту, POM, контролера, фікстури, константи чи типу, що стосуються
issues/labels/milestones/comments. Єдина згадка слова `issue` у коді — скоуп токена `issue: "write"`
(`tests/setup/02-loginAndSaveState.setup.ts:35`) і тип `TokenScope` (`pages/applicationsSettingsPage.ts:6`).

covered: 0 · partial: 0 · weak: 0 · none: 20

## Покриття кейсів

| ID | Аспект | Статус | Де (file:line) | Чого бракує |
|---|---|---|---|---|
| ISS-01 | Список issues: відкриті / закриті (вкладки Open/Closed, лічильники) | none | — | POM списку, API create+close issue для даних |
| ISS-02 | Пошук за ключовим словом у списку | none | — | POM: поле пошуку, результати |
| ISS-03 | Фільтр списку (за label / milestone / assignee) | none | — | POM: дропдауни фільтрів; API labels/milestones |
| ISS-04 | Порожній стан списку (repo без issues) | none | — | POM: empty-state локатор |
| ISS-05 | Створення issue через UI (title + body) | none | — | `NewIssuePage`; перевірка заголовка/опису на сторінці issue |
| ISS-06 | Валідація: порожній заголовок | none | — | локатор поля Title (HTML5 `required` чи серверна помилка — дослідити) |
| ISS-07 | Перегляд issue (номер `#N`, заголовок, опис, автор, стан Open) | none | — | `IssuePage.open(owner, repo, index)` |
| ISS-08 | Редагування заголовка | none | — | `IssuePage.editTitle()` |
| ISS-09 | Редагування опису (першого «коментаря») | none | — | `IssuePage.editDescription()` |
| ISS-10 | Додати коментар | none | — | `IssuePage.addComment()`, локатор коментаря за текстом |
| ISS-11 | Редагувати коментар | none | — | меню «…» коментаря → Edit; API для pre-умови коментаря |
| ISS-12 | Видалити коментар | none | — | меню коментаря → Delete + confirm; API-перевірка 404 |
| ISS-13 | Закрити issue | none | — | кнопка Close; бейдж стану; API-перевірка `state: closed` |
| ISS-14 | Перевідкрити issue | none | — | кнопка Reopen; pre-умова: closed issue через API |
| ISS-15 | Закрити з коментарем («Close with Comment») | none | — | — |
| ISS-16 | Видалити issue (власник repo) | none | — | кнопка Delete у сайдбарі + модалка; API-перевірка 404 |
| ISS-17 | Labels: додати / зняти з issue | none | — | `LabelController` (create label), сайдбар-дропдаун |
| ISS-18 | Assignee: призначити user1 | none | — | сайдбар-дропдаун Assignees |
| ISS-19 | Milestone: прив'язати | none | — | `MilestoneController` (create), сайдбар-дропдаун |
| ISS-20 | (опц.) Доступ: анонім бачить issue, але не може коментувати / редагувати | none | — | контекст без storageState; фікстури «іншого користувача» нема |

Суміжне (не issues, але ті самі механізми): `tests/repositorySettings.spec.ts:7-16` — UI-тест на repo,
створений через API (`api.repoController.createRepo`, :9) і відкритий через `app.repositoryPage` (:10-11).
Це єдиний існуючий приклад патерну «API pre-умова → UI дія», але він з техборгом (див. нижче) і без cleanup.

## Перевикористання

### POM
- `app.repositoryPage` (`pages/repositoryPage.ts`) — `openRepositoryPage(user, slug)` (:8-10), `clickSettingsButton()` (:11-13).
  Можна розширити методом переходу на вкладку Issues (`clickIssuesTab`) — але для тестів issues краще прямий
  `open(owner, repo)` у новому POM. **Техборг:** `:9` — абсолютний `http://localhost:3000` (якщо файл зачіпатимемо —
  виправити на відносний URL); `:6` — CSS `[data-text="Settings"]` замість role-локатора; невикористані імпорти `Locator`, `urls` (:1, :3).
- `app.profileSettingsDropdown` (`modals/profileAndSettingsDropdown.ts`) — не потрібен.
- **Бракує (створити й зареєструвати в `app/App.ts`):**
  - `IssuesListPage` — `/{owner}/{repo}/issues`: `open(owner, repo)`, вкладки Open/Closed (+ лічильники),
    `search(keyword)`, фільтри Label/Milestone/Assignee, `issueLink(title)` (динамічний), empty-state, кнопка «New Issue».
  - `NewIssuePage` — `/{owner}/{repo}/issues/new`: `open(owner, repo)`, `createIssue(title, body?)`, поле Title (для ISS-06).
  - `IssuePage` — `/{owner}/{repo}/issues/{index}`: заголовок, номер, бейдж стану, опис;
    `editTitle`, `editDescription`, `addComment`, `closeIssue`, `reopenIssue`, `closeWithComment`, `deleteIssue`;
    `comment(text)` (динамічний локатор), `editComment`, `deleteComment`.
  - Сайдбар labels/assignees/milestone — або методи в `IssuePage`, або окремий компонент `modals/issueSidebar.ts`
    (рекомендую окремий, бо той самий сайдбар є на `/issues/new`).
  - Модалка підтвердження видалення (issue/коментар) — `modals/confirmModal.ts` (generic «Yes/Delete»), якщо дослідження
    покаже спільну розмітку.

### Контролери
- є: `api.repoController.createRepo(name)` (`controllers/RepoController.ts:4-9`) — pre-умова repo;
  `api.repoController.deleteRepo(owner, name)` (`:25-29`) — cleanup, прибирає issues/labels/milestones разом з repo;
  `api.repoController.getRepo` (`:11-15`) — `open_issues_count` у відповіді може знадобитись.
  Методи повертають `APIResponse` і нічого не перевіряють — відповідає конвенції.
  Сигнатура `createRepo(name)` приймає лише ім'я — для issues достатньо (порожній repo підтримує issues).
- `BaseController.authHeaders(token?)` (`controllers/BaseController.ts:14-16`) — вже підтримує інший токен.
- **Бракує:**
  - `IssueController` (новий, зареєструвати в `api/Api.ts`):
    `createIssue(owner, repo, data: { title, body?, labels?, assignees?, milestone? })` → `POST /repos/{o}/{r}/issues`;
    `getIssue(owner, repo, index)`; `editIssue(owner, repo, index, data)` → `PATCH` (закриття: `{ state: "closed" }`);
    `listIssues(owner, repo, params)`; `deleteIssue(owner, repo, index)` → `DELETE /repos/{o}/{r}/issues/{index}`;
    коментарі: `createComment`, `getComments`, `editComment(owner, repo, id, body)` → `PATCH /repos/{o}/{r}/issues/comments/{id}`,
    `deleteComment` → `DELETE .../issues/comments/{id}`, `getComment`.
  - `LabelController` або методи в `RepoController`: `createLabel(owner, repo, { name, color })`,
    `addIssueLabels(owner, repo, index, ids)` → `POST /repos/{o}/{r}/issues/{index}/labels`.
  - `MilestoneController` або метод `createMilestone(owner, repo, { title })`.
  - Ендпоінти `DELETE issue`, `PATCH/DELETE comment`, `issues/{index}/labels` у `knowledge/gitea-api.md` **відсутні**,
    а рядок `:35` стверджує «Issues/PR/labels окремо не видаляються». У нових версіях Gitea `DELETE /repos/{o}/{r}/issues/{index}`
    існує — **звірити зі Swagger локальної інстанції (`/api/swagger`) у фазі 3** і оновити knowledge-файл.
  - Типи тіл/відповідей (`Issue`, `Comment`, `Label`, `Milestone`) — папки `src - playwright/types/` ще немає.

### Фікстури / хелпери / константи
- `fixtures/fixtures.ts:12-24` — `app`, `api`; нові фікстури додавати туди ж у `MyFixtures`.
- **Фікстури repo НЕМАЄ** (ні `repo`, ні `newRepoName`) — жодного teardown для repo у фреймворку.
  Потрібно створити `repo` за патерном з `conventions/fixtures-and-data.md` («створив → віддав → видалив», 204/404 ок).
  Вона ж закриє існуючий техборг для `repositorySettings.spec.ts`/`api/repository.spec.ts` (за бажанням, окремо).
- Похідні фікстури для issues (lazy, поверх `repo`, без окремого cleanup — видаляються з repo):
  `issue` (створений через API, `{ ...repo, index, title, body }`), за потреби `closedIssue`, `issueWithComment`,
  `label`, `milestone`. Для ISS-05 (створення через UI) окремий cleanup не потрібен — issue зникне з `repo`.
- `data/userToken.ts:21` — `getUserToken()` → `{ username, password, token }` user1 (owner для URL-ів/assignee).
  Поточний `user1-token.json` містить `username` — ок.
- `helpers/userData.ts:22` — `deleteAllOwnedData` — страхувальна чистка в clear-setup, не заміна teardown.
- **Немає** `helpers/testData.ts` з `uniqueName()` (описаний у конвенції, але не створений) — створити; зараз
  усі тести використовують голий `Date.now()`.
- `constants/messages.ts` — нічого для issues; додати групу `issueMessages` (тексти flash/помилок, підтверджені в фазі 3).
- Storage state: UI-спеки задають `test.use({ storageState: "src - playwright/data/states/user1-state.json" })`
  на рівні файлу (`repositorySettings.spec.ts:4`, `repostitory.spec.ts:3`) — проєкт `chromium` storageState не має.
  Новий spec повинен робити так само (або винести шлях у константу поруч з `user1TokenPath` у `data/userToken.ts:3`).
- Токен user1 вже має `issue: write` + `repository: write` (`tests/setup/02-loginAndSaveState.setup.ts:29-37`) —
  нових скоупів для issues/labels/milestones/comments не потрібно.

## Розбіжності з `knowledge/project-map.md`
- Карта актуальна щодо коду (POM, контролери, фікстури, тести, `--list` збігається: 21 тест).
- `knowledge/gitea-api.md:35` — ймовірно застаріле твердження про неможливість видалити issue через API (див. вище).
- Карта не згадує, що `helpers/testData.ts`/`uniqueName` відсутній, хоча конвенція на нього посилається.

## Ризики і техборг у зачеплених файлах
- `pages/repositoryPage.ts:9` — абсолютний URL; `:6` — CSS-локатор; невикористані імпорти. Виправляти, лише якщо розширюємо клас.
- `tests/repositorySettings.spec.ts:9` — статус `createRepo` не перевіряється, :12-14 сирі локатори, repo не прибирається
  (не в scope, але якщо з'явиться фікстура `repo` — легко переписати; пропозиція у звіт).
- Паралельність: `workers` не обмежено (`playwright.config.ts`), файли йдуть паралельно → потрібні унікальні імена
  (`uniqueName`), а кожен тест — власний repo (фікстура), щоб номери issues (`#1`) та лічильники списку були детерміновані.
- Лічильники Open/Closed і фільтри перевіряти лише в межах свіжого repo з фікстури — не на дашборді user1.
- Видалення issue в UI Gitea може бути доступне лише адміну/власнику і вимагати підтвердження в модалці — дослідити.
- Inline-редагування заголовка/опису/коментарів у Gitea — JS-форми з асинхронним збереженням: assert на оновлений текст
  через web-first `toHaveText`, без `waitForTimeout`.
- ISS-20 (анонім/інший користувач) — фікстури «іншого користувача» немає; анонім дешевий (новий context без storageState),
  колаборатор — дорогий (реєстрація + `PUT collaborators` + видалення акаунта). Рекомендація: лише анонім, або відкласти.
- `config`: `headless: false`, `trace/video: on` — не впливає на коректність, але сповільнює прогін.

## Рекомендації для реалізації
- **Spec-файли:** новий `src - playwright/tests/issues.spec.ts` (UI, корінь `tests/`, проєкт `chromium`),
  `describe` за підфічами: «Issues list», «Create issue», «Edit issue», «Issue comments», «Close/reopen», «Delete issue»,
  «Issue metadata». Опційно `src - playwright/tests/api/issues.spec.ts` для API-перевірок (проєкт `api`).
  Перевірити `npx playwright test --list` після додавання.
- **Створити:** `controllers/IssueController.ts` (+ labels/milestones — окремі контролери або в `RepoController`),
  реєстрація в `api/Api.ts`; `pages/issuesListPage.ts`, `pages/newIssuePage.ts`, `pages/issuePage.ts`,
  `modals/issueSidebar.ts` (і, можливо, `modals/confirmModal.ts`), реєстрація в `app/App.ts`;
  `helpers/testData.ts` (`uniqueName`); `types/issue.ts` (або локальні типи в контролері).
- **Розширити:** `fixtures/fixtures.ts` — `repo` (з teardown `deleteRepo`), `issue`, `label`, `milestone`;
  `constants/messages.ts` — `issueMessages`; `knowledge/gitea-api.md` — перевірені ендпоінти issues/comments/labels/milestones;
  `knowledge/project-map.md` — нові класи/фікстури.
- **Pre-умови через API**, UI — тільки для дії, що тестується: напр. для ISS-11/12 коментар створюється API, а
  редагується/видаляється через UI; після UI-дії допустима перевірка стану через `api.issueController.get*`.
- Порядок реалізації (від дешевого до дорогого): фікстура `repo` + `IssueController.createIssue` → ISS-05/07/06 →
  ISS-08/09 → ISS-10–12 → ISS-13–15 → ISS-16 → ISS-01–04 → ISS-17–19 → ISS-20 (опц.).
- Не чіпати файли, змінені користувачем до нас (`controllers/Org|Repo|UserController.ts`, `data/userToken.ts`,
  `tests/setup/*`, `helpers/userData.ts`, `.gitignore`) без потреби; якщо доведеться розширити `RepoController`
  (labels/milestones) — краще винести в нові контролери, щоб не змішувати з незакоміченими змінами користувача.
