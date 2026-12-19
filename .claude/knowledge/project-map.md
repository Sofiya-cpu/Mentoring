# Карта проєкту

> Стан на 2026-12-19. Агенти, які додають POM/контролери/фікстури, **оновлюють цей файл** у кінці роботи.

## Корінь `src - playwright/`

| Шар | Файл | Що вміє |
|---|---|---|
| База | `BasePage.ts` | `page` |
| Реєстр POM | `app/App.ts` | фікстура `app` |
| Реєстр API | `api/Api.ts` | фікстура `api` |
| Фікстури | `fixtures/fixtures.ts` | `app`, `api`, `registrationPage` (відкрита); `repo` (публічний repo user1, API create → teardown delete 204/404); поверх `repo` (без окремого cleanup): `repoWithIssuesDisabled`, `issue`, `anotherIssue`, `closedIssue`, `labeledIssue` (з `label`), `label`, `milestone`, `issueComment` (на `issue`) |
| Фікстури | `fixtures/windowSize.ts` | `mobilePage`, `tabletPage`, `desktopPage` (окремий `test`) |
| Константи | `constants/messages.ts` | `successMessages.successfulRegistration`, `registrationErrors.*`, `issueMessages.*` (тости, модалки, стани), `issueEvents.*` (тексти подій timeline, частина — функції), `issueApiErrors.*` (422 API) |
| Дані | `data/urls.ts` | `homePage`/`registrationPage` з `.env`, `signInPage`/`dashboardPage` — абсолютні |
| Дані | `data/userState.ts` | `user1StatePath` (storage state user1 для `test.use`), `anonymousState` |
| Дані | `data/userToken.ts` | `getUserToken()` → `{ username, password, token }` user1; `saveUserToken()`; `hasUserToken()` |
| Стан | `data/states/user1-state.json`, `user1-token.json` | генеруються setup-проєктом, у `.gitignore` |
| Хелпер | `helpers/userData.ts` | `deleteAllOwnedData(api, username)` — видаляє всі org (з їхніми repo) і власні repo user1 (використовує clear-setup) |
| Хелпер | `helpers/testData.ts` | `uniqueName(prefix)`, `issueData(prefix?)` → `{ title, body }`, `issueBoldText` |
| Хелпер | `helpers/issuePreconditions.ts` | `createIssue(api, repo, data)` (pre-умова зі статус-перевіркою) → `IssueInfo` |
| Типи | `types/issue.ts` | `CreateIssueOptions`, `EditIssueOptions`, `CreateLabelOptions`, `CreateMilestoneOptions`, `Issue`, `IssueComment`, `Label`, `Milestone`, `RepoInfo`, `IssueInfo` |
| Хелпер | `helpers/registerUser.ts` | `registerAndLogin()` — реєстрація через `/user/sign_up` + токен через Basic auth (зараз не використовується, пише токен без `username`) |

### Page Objects (`app.<name>`)

| Поле в App | Клас / файл | Методи / публічні локатори |
|---|---|---|
| `signInPage` | `pages/signInPage.ts` | `visit()`, `signIn(id, pwd)`, `fillUserNameOrEmail`, `fillPassword`, `clickSignInButton`; `signInButton`, `registerNowLink`, `incorrectCredentialsError` |
| `registrationPage` | `pages/registrationPage.ts` | `visit()`, `register(u, email, pwd, confirm)`, `clickRegister`, `clickSignInNowBtn`; `pageHeader`, `emailAddress` |
| `dashboardPage` | `pages/dashboardPage.ts` | `visit()`, `createNewRepository()` (клік «New Repository») |
| `createRepositoryPage` | `pages/createRepositoryPage.ts` | `fillRepoName`, `checkPrivateCheckbox`, `clickCreateRepoBtn`, `repoNameChangedWithDashes` |
| `userRepositoryPage` | `pages/userRepositoryPage.ts` | `repoGuid` (h4 «Quick Guide» — порожній repo) |
| `repositoryPage` | `pages/repositoryPage.ts` | `openRepositoryPage(user, slug)` (відносний URL, чекає `codeTab`), `clickSettingsButton()`; `codeTab`, `issuesTab` (вкладки репо) |
| `issuesListPage` | `pages/issuesListPage.ts` | `open(o, r)`, `navigate(o, r)` (без очікування), `search(q)`, `openClosedTab()`, `filterByLabel(name)`, `issueLink(title)`; `openTab`/`closedTab` (accessible name «N Open»/«N Closed»), `noResultsHeading`, `newIssueLink` |
| `newIssuePage` | `pages/newIssuePage.ts` | `open(o, r)`, `navigate(o, r)`, `fillTitle`, `fillBody`, `clickCreate`, `createIssue(title, body?)`, `titleValidationMessage()`; `titleInput`, `errorToast` (toContainText — у тості є лічильник) |
| `issuePage` | `pages/issuePage.ts` | `open(o, r, n)`, `navigate`, `reload`, `editTitle`, `cancelTitleEdit`, `editDescription`, `addComment`, `fillComment`, `editComment(id, text)`, `deleteComment(id, accept)` → текст native confirm, `closeIssue`, `closeWithComment`, `reopenIssue`, `openDeleteModal`, `confirmDeleteIssue`, `deleteIssue`, `cancelDeleteIssue`, `commentBody(id)`, `commentByText(text)`, `timelineEvent(text)`; `titleHeading`, `titleEditor`, `stateLabel`, `description`, `descriptionBoldText`, `editedMark`, `commentButton`, `editTitleButton`, `deleteIssueButton`, `deleteModal`, `signInPrompt` |
| `issueSidebar` | `modals/issueSidebar.ts` | Labels/Milestone/Assignees на `/issues/new` і на issue: `selectLabel(name, saves?)`, `selectMilestone(title, saves?)`, `selectAssignee(user, saves?)` (`saves=true` на існуючій issue — чекає запит збереження і заміну DOM сайдбару: Gitea робить fetch сторінки, а не навігацію); `selectedLabel/selectedMilestone/selectedAssignee` |
| `notFoundPage` | `pages/notFoundPage.ts` | `main` (main «Page Not Found») |
| `applicationsSettingsPage` | `pages/applicationsSettingsPage.ts` | `visit()`, `selectScope`, `generateToken(name, scopes)` → string |
| `profileSettingsDropdown` | `modals/profileAndSettingsDropdown.ts` | `profileAndSettingsClick`, `signOutBtnClick`; `profileAndSettings`, `signOutBtn` |

### Контролери (`api.<name>`)

| Поле в Api | Методи |
|---|---|
| `repoController` | `createRepo(name)` → `POST /api/v1/user/repos`; `getRepo(owner, name)`; `getMyRepos(page?, limit?)`; `deleteRepo(owner, name)` |
| `orgController` | `createOrg(username)` → `POST /api/v1/orgs`; `getMyOrgs(page?, limit?)`; `getOrgRepos(org, page?, limit?)`; `deleteOrg(org)` |
| `userController` | `deleteUser(userName)` → `DELETE /api/v1/admin/users/{u}` (admin Basic auth); `getUser(userName)` → `GET /api/v1/users/{u}` (без auth); `deleteOwnAccount(userName, password)` — самовидалення через веб-форми (логін + `POST /user/settings/account/delete`) |

| `issueController` | `createIssue(o, r, data, token?)` (`token: null` — анонімно), `getIssue`, `listIssues(o, r, state)`, `editIssue` (PATCH → **201**), `deleteIssue`, `createComment`, `getComments`, `getComment`, `editComment`, `deleteComment`, `addIssueLabels`, `getIssueLabels`, `setIssuesEnabled(o, r, bool)` (PATCH repo `has_issues`; тут, щоб не чіпати RepoController) |
| `labelController` | `createLabel(o, r, { name, color })` |
| `milestoneController` | `createMilestone(o, r, { title })` |

**Відсутні:** branches, files, collaborators.

## Тести `src - playwright/tests/`

| Файл | Проєкт | Покриває |
|---|---|---|
| `setup/01-clear.setup.ts` | setup | видаляє попереднього user1 від його ж імені (`deleteOwnAccount`), admin не потрібен |
| `setup/02-loginAndSaveState.setup.ts` | setup | реєструє user1, зберігає storage state і токен |
| `registration.spec.ts` | chromium | реєстрація: успіх, mismatch паролів, короткий пароль, зайнятий username, некоректний username, email без @, порожні поля (скріншот), перехід на sign in, повторний логін |
| `repostitory.spec.ts` (sic) | chromium | створення repo через UI: пробіли → дефіси, приватний repo |
| `repositorySettings.spec.ts` | chromium | видалення repo через Settings |
| `createOrganization.spec.ts` | chromium | створення org через UI |
| `testsWIthFixture.spec.ts` | chromium | відкриття home page у 3 в'юпортах (без перевірок) |
| `issueCreate.spec.ts` | chromium | створення issue через UI: title+markdown, з label/milestone/assignee, порожній title (HTML5), title з пробілів (тост) |
| `issueEdit.spec.ts` | chromium | редагування title/опису, коментарі (add/edit/delete/dismiss), close/close with comment/reopen, label/milestone/assignee на існуючій issue, видалення issue (Yes/No) |
| `issuesList.spec.ts` | chromium | порожній список, пошук, вкладки Open/Closed, фільтр за label, вимкнені issues, анонім |
| `api/repository.spec.ts` | api | create repo, get repo |
| `api/issues.spec.ts` | api | issue create/get/422, PATCH (201), DELETE + номер не перевикористовується, коментарі CRUD/422, POST без токена 401 |
| `api/createOrganization.spec.ts` | api | create org |
| `practice/api-practice.spec.ts` | — (не потрапляє в жоден проєкт) | jsonplaceholder, навчальний |

## Відомий техборг (не копіювати як приклад!)

- `repositorySettings.spec.ts` — сирі локатори в тесті (модалка видалення) → мали б бути в POM `RepositorySettingsPage`.
- `createOrganization.spec.ts` — `test` з `@playwright/test`, сирі локатори, `expect(page).toHaveURL` без `await`.
- Тести, що створюють repo/org, **не прибирають** їх (методи `deleteRepo`/`deleteOrg` вже є — потрібні фікстури з teardown). Частково компенсує clear-setup: він видаляє всі дані user1 перед новим прогоном.
- `urls.signInPage/dashboardPage` — абсолютні `http://localhost:3000` замість `baseURL`.
- `testsWIthFixture.spec.ts` — `waitForTimeout`, немає assert'ів.
- Імена з `Date.now()` без випадкового суфікса — можливі колізії при паралельних воркерах.

Агент виправляє техборг **лише** в тих файлах, які він і так змінює в межах задачі (і фіксує це у звіті).
Великі рефакторинги — пропозицією у звіті, а не мовчки.
