# Review: Issues у репозиторії (ISS-01..ISS-30)
Вердикт: APPROVE

Рев'юер: test-reviewer, 2026-12-19, раунд 2. Gitea 28.3.0, user1 живий → усі прогони з `--no-deps`.

## Прогони (раунд 2)
| Прогін | Результат |
|---|---|
| 1. Повний, `--project=chromium --project=api --no-deps` (4 файли) | 31/31 passed (47.9s) |
| 2. `--repeat-each=2 --workers=3 --fully-parallel` | 62/62 passed (2.0m) |
| 3. Стрес нового `closeDropdown` і major #1: `-g "ISS-03\|ISS-17\|ISS-18\|ISS-08\|ISS-20" --repeat-each=6 --workers=4 --fully-parallel` | 30/30 passed (1.4m) |
| 4. Окремо `-g`: ISS-08, ISS-20, ISS-18 | 1/1 passed кожен |
| `npm run lint` | лише 2 відомі помилки в `exercises/week2-3/tasks.ts` (не наші) |
| Залишки (API, токен user1) | `GET /user/repos` → 0, `GET /user/orgs` → `[]` |

Раунд 1 (для історії): 31/31; 62/62 (2 воркери); 62/62 (3 воркери); 25/25 стрес; окремі тести зелені.

## Статус зауважень раунду 1
| # | Було | Статус | Перевірка |
|---|---|---|---|
| 1 | major: ISS-08/ISS-20 без точки синхронізації | виправлено | ISS-08 (`tests/issueEdit.spec.ts:21-33`): перевіряється, що `titleEditor` hidden, далі `reload()`, після нього заголовок і відсутність події `titleChanged` (`toHaveCount(0)`), наприкінці — API. ISS-20 (`:179-188`): `reload()`, URL `/issues/<n>`, заголовок, API 200. Якщо «No» видалить issue, після reload буде 404 і тест упаде. |
| 2 | minor: формальне `waitForLoadState` у сайдбарі | виправлено | `modals/issueSidebar.ts:35-46`: перед дією береться handle старого combo, далі чекаємо `waitForResponse('/issues/<part>?')` і `waitForFunction(!isConnected)`. Синхронізація реальна: Gitea замінює DOM сайдбару без навігації. Під навантаженням (6×, 4 воркери) стабільно. |
| 3 | тексти в POM | виправлено | `issuesListPage.ts:13`, `issuePage.ts:20,35` беруть тексти з `issueMessages`; ISS-01 перевіряє `toBeVisible()` |
| 4 | літерали 422 в API-spec | виправлено | `issueApiErrors` у `messages.ts`, використано в `api/issues.spec.ts:22,68` |
| 5 | `listIssues().json()` без статусу | виправлено | `toBeOK()` перед `json()` (`issueCreate.spec.ts:51,62`, `api/issues.spec.ts:76`) |
| 6 | validationMessage не web-first | виправлено | `expect.poll` (`issueCreate.spec.ts:48`) |
| 7 | немає позитивного контролю `issuesTab` | виправлено | ISS-01 (`issuesList.spec.ts:9-10`) перевіряє, що `issuesTab` visible |
| 8 | `openRepositoryPage` без очікування; CRLF→LF | виправлено | `repositoryPage.ts:13` чекає `codeTab`; CRLF повернуто, diff 7+/3- |
| 9 | `token` не в усіх методах; мертві методи | виправлено | `token?` у всіх методах; `deleteLabel`/`deleteMilestone` видалено |
| 10 | однакові назви `issueData` | виправлено | модуль перейменовано на `helpers/issuePreconditions.ts` |
| 11 | літерал `"bold"` | виправлено | `issueBoldText` у `testData.ts`, використано в `issueData()` і ISS-02 |

## Зауваження (раунд 2)
| # | Серйозність | Файл:рядок | Проблема | Як виправити |
|---|---|---|---|---|
| 1 | minor | `modals/issueSidebar.ts:8` | JSDoc класу досі каже «then the page reloads», хоча насправді (за коментарем до `closeDropdown`) Gitea лише замінює DOM сайдбару. | Оновити JSDoc: «…then Gitea re-renders the sidebar (no navigation)». |
| 2 | minor | `modals/issueSidebar.ts:44` | Якщо Gitea колись почне зберігати без заміни DOM, `waitForFunction` чекатиме до таймауту тесту з неінформативною помилкою. | Передати явний `{ timeout }` (наприклад 10s) і/або обгорнути в `test.step("wait sidebar refresh")`, щоб причину падіння було видно одразу. |
| 3 | minor | `tests/issueEdit.spec.ts:21-33` | Теоретично гонка лишається: якщо зламаний Cancel відправить асинхронний POST, `reload()` може обігнати його. На практиці ризик дуже малий, бо порядок «assert hidden → reload → timeline → API» дає кілька round-trip'ів. | Не обов'язково. Можна додати `expect.poll` на API-заголовок протягом ~2s (`not.toBe(notSavedTitle)` стабільно), але це вже надмірно. |

## Підсумок
blocker: 0, major: 0, minor: 3 (косметика/діагностика). Major #1 і всі minor раунду 1 закрито, прогони зелені, даних після тестів не лишається → APPROVE.
