# Checklist: Issues у репозиторії (Gitea 28.3.0)

Spec-файли (усі new; `src - playwright/tests/`):
- `issueCreate.spec.ts` — створення issue через UI;
- `issueEdit.spec.ts` — редагування заголовка/опису, коментарі, close/reopen, сайдбар, видалення;
- `issuesList.spec.ts` — список, пошук, фільтри, вимкнені issues, анонім;
- `api/issues.spec.ts` — бізнес-правила через API.

Нова інфраструктура:
- `controllers/IssueController.ts` (issues + comments + issue labels), `controllers/LabelController.ts`, `controllers/MilestoneController.ts` — зареєструвати в `Api`;
  `editIssue` очікує 201 (не 200). **Не змінювати `RepoController.ts`** (у користувача там незакомічені зміни) —
  для `has_issues:false` додати метод у новий контролер або окремий `editRepo` у новому місці лише якщо інакше ніяк (узгодити у звіті).
- `helpers/testData.ts` — `uniqueName(prefix)`.
- Фікстури (у `fixtures/fixtures.ts`): `repo` (API create → teardown `deleteRepo`, 204/404 ок), lazy поверх неї: `issue`, `label`, `milestone`.
  Issues/labels/milestones окремо не прибираємо — видаляються разом з repo.
- POM: `pages/IssuesListPage.ts`, `pages/NewIssuePage.ts`, `pages/IssuePage.ts`, компонент `components/IssueSidebar.ts`
  (Labels/Milestone/Assignees — спільний для new і сторінки issue), зареєструвати в `App`.
- `constants/messages.ts` — група `issueMessages` (тексти з exploration.md → «Повідомлення»).
- Локатори — з `exploration.md`. Нестабільні: textarea редагування — `.edit-content-zone textarea` в межах `#issue-1`/`#issuecomment-<id>`;
  dropdown сайдбару — `.issue-sidebar-combo` filter hasText, закривати кліком поза ним; мітки без description (щоб accessible name був стабільний).

Storage state user1 для UI; анонім — `test.use({ storageState: { cookies: [], origins: [] } })` в окремому describe.

| # | ID | Перевірка | Рівень | Пріор. | Дія | Pre-умова (API) | Cleanup | Статус |
|---|---|---|---|---|---|---|---|---|
| 1 | ISS-01 | Новий repo → `/issues`: «No results», «0 Open» / «0 Closed» | UI | P2 | new `issuesList` | `repo` | teardown `repo` | ☑ |
| 2 | ISS-02 | Створення issue з title + markdown-описом → редірект на `/issues/1`, heading «<title> #1», статус Open, опис відрендерено (strong) | UI | P1 | new `issueCreate` | `repo` | `repo` | ☑ |
| 3 | ISS-03 | Створення issue з label + milestone + assignee (self) → значення в сайдбарі + події timeline | UI | P1 | new `issueCreate` | `repo`, `label`, `milestone` | `repo` | ☑ |
| 4 | ISS-04 | Порожній title → HTML5 required, URL лишається `/issues/new`, issue не створено (API list = 0) | UI | P1 | new `issueCreate` | `repo` | `repo` | ☑ |
| 5 | ISS-05 | Title з пробілів → тост «Title cannot be empty.», issue не створено | UI | P2 | new `issueCreate` | `repo` | `repo` | ☑ |
| 6 | ISS-06 | Створена через UI issue з'являється в списку (Open +1) | UI | P1 | new `issueCreate` (можна об'єднати з #2 як додатковий expect) | `repo` | `repo` | ☑ |
| 7 | ISS-07 | Редагування заголовка → новий заголовок, подія «changed title from X to Y»; API GET повертає новий title | UI | P1 | new `issueEdit` | `issue` | `repo` | ☑ |
| 8 | ISS-08 | Cancel редагування заголовка → заголовок без змін | UI | P2 | new `issueEdit` | `issue` | `repo` | ☑ |
| 9 | ISS-09 | Редагування опису (меню «...» → Edit → Save) → новий текст; після reload «• edited» | UI | P1 | new `issueEdit` | `issue` | `repo` | ☑ |
| 10 | ISS-10 | Додати коментар → коментар у timeline, Comment disabled при порожньому полі; API comments = 1 | UI | P1 | new `issueEdit` | `issue` | `repo` | ☑ |
| 11 | ISS-11 | Редагування коментаря → новий текст (API GET comment) | UI | P1 | new `issueEdit` | `issue` + коментар (API) | `repo` | ☑ |
| 12 | ISS-12 | Видалення коментаря, confirm accept → коментар зник; API GET comment 404 | UI | P1 | new `issueEdit` | `issue` + коментар | `repo` | ☑ |
| 13 | ISS-13 | Видалення коментаря, confirm dismiss → коментар лишається | UI | P2 | new `issueEdit` | `issue` + коментар | `repo` | ☑ |
| 14 | ISS-14 | Close Issue → статус Closed, подія «closed this issue»; API state=closed | UI | P1 | new `issueEdit` | `issue` | `repo` | ☑ |
| 15 | ISS-15 | Close with Comment → коментар + Closed | UI | P2 | new `issueEdit` | `issue` | `repo` | ☑ |
| 16 | ISS-16 | Reopen Issue на закритій → Open, подія «reopened this issue» | UI | P1 | new `issueEdit` | `issue` закрита через API | `repo` | ☑ |
| 17 | ISS-17 | Додати label на існуючу issue через сайдбар → label у сайдбарі, подія «added the <l> label»; API labels | UI | P1 | new `issueEdit` | `issue`, `label` | `repo` | ☑ |
| 18 | ISS-18 | Призначити milestone і assignee на існуючій issue → видно в сайдбарі; API milestone/assignees | UI | P2 | new `issueEdit` | `issue`, `milestone` | `repo` | ☑ |
| 19 | ISS-19 | Видалити issue (Delete → Yes) → редірект на `/issues`, issue немає в списку, `/issues/N` → 404, API GET 404 | UI | P1 | new `issueEdit` | `issue` | `repo` | ☑ |
| 20 | ISS-20 | Видалення issue → No → модалка закрита, issue лишається | UI | P2 | new `issueEdit` | `issue` | `repo` | ☑ |
| 21 | ISS-21 | Пошук за словом із заголовка → лише відповідна issue; без збігів → «No results» | UI | P2 | new `issuesList` | `repo` + 2 issues (API) | `repo` | ☑ |
| 22 | ISS-22 | Вкладки Open/Closed → лічильники «1 Open»/«1 Closed», закрита лише на вкладці Closed | UI | P2 | new `issuesList` | `repo` + open & closed issue | `repo` | ☑ |
| 23 | ISS-23 | Фільтр за label → лише issue з цією міткою | UI | P2 | new `issuesList` | `repo`, `label`, 2 issues | `repo` | ☑ |
| 24 | ISS-24 | Issues вимкнені (`has_issues:false`) → вкладки Issues немає, `/issues` → «Page Not Found» | UI | P2 | new `issuesList` | `repo` + PATCH has_issues | `repo` | ☑ |
| 25 | ISS-25 | Анонім на публічній issue: без Edit/Delete, «Sign in to join this conversation»; `/issues/new` → редірект на логін | UI | P1 | new `issuesList` | `issue` | `repo` | ☑ |
| 26 | ISS-26 | API: create → 201, GET повертає title/body/state open; порожній title → 422 | API | P1 | new `api/issues` | `repo` | `repo` | ☑ |
| 27 | ISS-27 | API: PATCH title/body/state → 201, зміни застосовано | API | P1 | new `api/issues` | `issue` | `repo` | ☑ |
| 28 | ISS-28 | API: DELETE issue → 204, GET → 404; номер не перевикористовується (наступна issue має N+1) | API | P1 | new `api/issues` | `issue` | `repo` | ☑ |
| 29 | ISS-29 | API: коментар create/edit/delete (201/200/204, GET після delete 404); порожній body → 422 | API | P2 | new `api/issues` | `issue` | `repo` | ☑ |
| 30 | ISS-30 | API: POST issue без токена → 401 | API | P1 | new `api/issues` | `repo` | `repo` | ☑ |

## Не автоматизуємо (і чому)
- Bulk-дії в списку (чекбокси), реакції, pin/lock, dependencies, time tracking, вкладення, projects — поза «основною регресією» (P3).
- Сортування списку, фільтри milestone/assignee — та сама механіка, що й label-фільтр (#23); P3.
- Title > 255 у UI неможливий через `maxlength`; через API — тихе обрізання (підозра на баг, не фіксуємо тестом-контрактом).
- Редагування коментаря в порожній текст — дрібний UX-нюанс (P3).
- Ролі колаборатора/читача — потребують другого користувача (немає admin-кредів для створення юзерів).

## Розбіжності / підозри на баги (з exploration.md)
- `has_issues:false`: API `POST /issues` → 201 (issue створюється), хоча GET/UI → 404. Не тестуємо як контракт; у звіт як підозра.
- API мовчки обрізає title > 255 замість 422 (low).
- `PATCH` з `title: ""` → 201 без змін і без помилки; UI Edit з порожнім заголовком ігнорується без повідомлення (low).
- UX: «• edited» і лічильник коментарів оновлюються лише після reload; після видалення issue немає flash.
- `PATCH issue` повертає 201 замість 200.
- `knowledge/gitea-api.md` містив застаріле твердження, що issues не видаляються через API — explorer оновив.

## Реалізація (test-writer, 2026-12-19)

Статус ☑ = реалізовано й зелене (`--no-deps`, а також `--repeat-each=2 --workers=2 --fully-parallel`: 62/62 passed).

Відхилення від чекліста:
- POM-файли названо за конвенцією camelCase: `pages/issuesListPage.ts`, `pages/newIssuePage.ts`, `pages/issuePage.ts`; сайдбар — `modals/issueSidebar.ts` (конвенція: компоненти в `modals/`), а не `components/IssueSidebar.ts`.
- #6 (ISS-06) об'єднано з #2 в одному тесті (додаткові expect на списку).
- #26 і #29 розбиті на позитивний і негативний тести (по 2 тести на рядок).
- `has_issues:false` — метод `IssueController.setIssuesEnabled` (PATCH /repos/{o}/{r}), `RepoController` не змінено.
- Контейнер опису на сторінці issue — `.issue-content-comment` (у exploration `#issue-1` — це глобальний DB id issue, не номер).
- Додатково: `pages/notFoundPage.ts` (404), `data/userState.ts` (шлях storage state + анонімний state), фікстури `repoWithIssuesDisabled`, `anotherIssue`, `closedIssue`, `labeledIssue`, `issueComment`.

### Рев'ю раунд 1 — виправлено
- #1 major: ISS-08 — перевірка закритого редактора, reload, відсутність події «changed title», API після reload; ISS-20 — reload, URL `/issues/<n>`, заголовок, API після reload.
- #2: сайдбар чекає POST збереження + від'єднання старого вузла combo (Gitea не робить навігацію: fetch `GET /issues/<n>` і заміна DOM сайдбару, подія `load` не настає); логіка в одному `closeDropdown`.
- #3–#4: тексти в POM і API-spec з `issueMessages` / нового `issueApiErrors`; ISS-01 — `toBeVisible()`.
- #5: статус `listIssues` перевіряється `toBeOK()` перед `.json()`. #6: `expect.poll` для validationMessage.
- #7: позитивна перевірка `issuesTab` в ISS-01. #8: `openRepositoryPage` чекає `codeTab`; CRLF у `repositoryPage.ts` відновлено (diff 8+/4-).
- #9: `token?` у всіх методах нових контролерів; невикористані `deleteLabel`/`deleteMilestone` прибрано.
- #10: `helpers/issueData.ts` → `helpers/issuePreconditions.ts`, типи `RepoInfo`/`IssueInfo` → `types/issue.ts`. #11: `issueBoldText` у `testData.ts`.
