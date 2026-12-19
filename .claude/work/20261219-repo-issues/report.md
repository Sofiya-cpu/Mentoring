# Report: Issues у репозиторії (Gitea 28.3.0, 2026-12-19)

## Підсумок
30 рядків чекліста → 31 тест (24 chromium, 7 api), усі ✅. Рев'ю: раунд 1 CHANGES_REQUESTED (1 major, 11 minor) → виправлено; раунд 2 APPROVE.
Після рев'ю оркестратор виправив 2 minor у `modals/issueSidebar.ts` (JSDoc + явний timeout у `waitForFunction`).

## Покриття
| ID | Перевірка | Файл | Статус |
|---|---|---|---|
| ISS-01 | Порожній список, 0 Open/0 Closed, вкладка Issues | issuesList.spec.ts:8 | ✅ |
| ISS-02 + ISS-06 | Створення issue (title + markdown) → сторінка #1, Open, у списку | issueCreate.spec.ts:9 | ✅ |
| ISS-03 | Створення з label/milestone/assignee | issueCreate.spec.ts:25 | ✅ |
| ISS-04 | Порожній title — HTML5 required | issueCreate.spec.ts:44 | ✅ |
| ISS-05 | Title з пробілів — тост | issueCreate.spec.ts:55 | ✅ |
| ISS-07 | Перейменування | issueEdit.spec.ts:9 | ✅ |
| ISS-08 | Cancel редагування заголовка | issueEdit.spec.ts:21 | ✅ |
| ISS-09 | Редагування опису + «• edited» | issueEdit.spec.ts:36 | ✅ |
| ISS-10…13 | Коментар: додати / редагувати / видалити / dismiss | issueEdit.spec.ts:52–86 | ✅ |
| ISS-14…16 | Close / Close with comment / Reopen | issueEdit.spec.ts:99–122 | ✅ |
| ISS-17, 18 | Label; milestone + assignee на існуючій issue | issueEdit.spec.ts:135, 145 | ✅ |
| ISS-19, 20 | Видалення issue: Yes / No | issueEdit.spec.ts:159, 174 | ✅ |
| ISS-21…23 | Пошук, вкладки Open/Closed, фільтр за label | issuesList.spec.ts:18–43 | ✅ |
| ISS-24 | Issues вимкнені | issuesList.spec.ts:52 | ✅ |
| ISS-25 | Анонім | issuesList.spec.ts:64 | ✅ |
| ISS-26…30 | API: create/422, edit, delete + номер, comments/422, 401 | api/issues.spec.ts:6–71 | ✅ |

## Прогони
- Фінальний (оркестратор): 4 файли, `--no-deps` — 31/31 passed (1.5m); залишкових repo — 0.
- Writer: `--repeat-each=2 --workers=2 --fully-parallel` — 62/62.
- Reviewer: `--repeat-each=2 --workers=3 --fully-parallel` — 62/62; стрес ISS-03/17/18/08/20 ×6, 4 workers — 30/30.
- `npm run lint`: лише 2 старі помилки в `exercises/week2-3/tasks.ts` (не наші).

## Підозри на баги Gitea (тестами-контрактами не зафіксовано)
- `has_issues:false`: API POST issue → 201, хоча GET/UI → 404.
- API мовчки обрізає title > 255 символів замість 422.
- PATCH з `title: ""` → 201 без змін; у UI порожній заголовок при Edit ігнорується без повідомлення.
- PATCH issue повертає 201 замість 200.
- UX: «• edited» і лічильник коментарів — лише після reload; після видалення issue немає flash.

## Техборг
- Виправлено попутно: `pages/repositoryPage.ts` — абсолютний URL → відносний, невикористані імпорти, `openRepositoryPage` чекає `codeTab`.
  Створено `helpers/testData.ts` (`uniqueName`) і фікстуру `repo` з teardown.
- Рекомендовано: `repositorySettings.spec.ts` перевести на фікстуру `repo` (зараз без cleanup) і role-локатори;
  `RepositoryPage.settingsButton` — CSS → `getByRole('link', { name: 'Settings' })`.
- Відкрите (minor, round 2): у ISS-08 теоретична мала гонка між асинхронним POST і reload — під навантаженням не проявилась.

## Тестові дані
Кожен тест створює свій repo через API і видаляє його в teardown (issues/labels/milestones — разом з repo). Після прогонів `/user/repos` → 0, `/user/orgs` → `[]`.
