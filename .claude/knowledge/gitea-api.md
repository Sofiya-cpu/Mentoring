# Gitea REST API для pre/post-умов

Джерело істини — Swagger **локальної** інстанції: `http://localhost:3000/api/swagger`
(версія: `GET /api/v1/version`). Перед використанням нового ендпоінта звір шлях, поля й коди відповіді там.
Тут — шпаргалка найпотрібніших. Агент-дослідник доповнює таблицю перевіреними ендпоінтами (колонка «✔»).

Авторизація: `Authorization: token <sha1>` (user1) — `BaseController.authHeaders()`;
`Authorization: Basic <base64 admin:pwd>` — `BaseController.adminHeaders()`.

## Репозиторії

| Дія | Метод і шлях | Тіло / примітки | Успіх | ✔ |
|---|---|---|---|---|
| Створити свій | `POST /api/v1/user/repos` | `{ name, private?, description?, auto_init?, default_branch?, readme? }`. `auto_init: true` — створює коміт з README (потрібно для гілок/файлів) | 201 | ✔ |
| Створити в org | `POST /api/v1/orgs/{org}/repos` | те саме | 201 | |
| Отримати | `GET /api/v1/repos/{owner}/{repo}` | | 200 / 404 | ✔ |
| Змінити | `PATCH /api/v1/repos/{owner}/{repo}` | `{ name?, description?, private?, website?, has_issues?, has_wiki?, archived?, default_branch? }` (`has_issues` перевірено) | 200 | ✔ |
| Свої (сторінка) | `GET /api/v1/user/repos?page=&limit=` | | 200 | ✔ |
| Видалити | `DELETE /api/v1/repos/{owner}/{repo}` | | 204 | ✔ |
| Колаборатор | `PUT /api/v1/repos/{owner}/{repo}/collaborators/{user}` | `{ permission: "read"|"write"|"admin" }` | 204 | |
| Гілка | `POST /api/v1/repos/{owner}/{repo}/branches` | `{ new_branch_name, old_branch_name? }` (repo має бути не порожній) | 201 | |
| Файл | `POST /api/v1/repos/{owner}/{repo}/contents/{filepath}` | `{ content: base64, message?, branch? }` | 201 | |
| Мітки | `POST /api/v1/repos/{owner}/{repo}/labels` | `{ name, color: "#rrggbb", description? }`. Дублікат імені дозволено (201); невалідний color → 422 `invalid color: zz`. `PATCH`/`DELETE …/labels/{id}` → 200/204 | 201 | ✔ |
| Майлстоун | `POST /api/v1/repos/{owner}/{repo}/milestones` | `{ title, description?, due_on? (ISO) }`. `PATCH …/milestones/{id}` `{ state: "closed" }` → 200, `DELETE` → 204 | 201 | ✔ |

## Issues / Pull requests

| Дія | Метод і шлях | Тіло | Успіх | ✔ |
|---|---|---|---|---|
| Створити issue | `POST /api/v1/repos/{owner}/{repo}/issues` | `{ title, body?, labels?: number[], milestone?: id, assignees?: string[] }`. Порожній/відсутній title → 422 `[Title]: Required`; title > 255 мовчки обрізається | 201 | ✔ |
| Отримати / список | `GET …/issues/{index}` / `GET …/issues?state=all&type=issues` | видалена → 404 | 200 | ✔ |
| Змінити / закрити | `PATCH /api/v1/repos/{owner}/{repo}/issues/{index}` | `{ title?, body?, state?: "open"\|"closed", milestone?: id (0 — зняти), assignees?: [] }`. Повертає **201**. `title: ""` ігнорується | 201 | ✔ |
| Видалити issue | `DELETE …/issues/{index}` | власник repo; повторно → 404 | 204 | ✔ |
| Коментар | `POST /api/v1/repos/{owner}/{repo}/issues/{index}/comments` | `{ body }`; порожній → 422 `[Body]: Required`. Список — `GET …/issues/{index}/comments` | 201 | ✔ |
| Змінити / видалити коментар | `PATCH` / `DELETE …/issues/comments/{id}` | `{ body }` | 200 / 204 | ✔ |
| Мітки issue | `PUT` (замінити) / `POST` (додати) `…/issues/{index}/labels`; `DELETE …/labels/{id}` або `DELETE …/labels` (всі) | `{ labels: number[] }` | 200 / 204 | ✔ |
| PR | `POST /api/v1/repos/{owner}/{repo}/pulls` | `{ head, base, title }` (потрібні 2 гілки з різницею) | 201 | |

Issues/PR/labels прибирає видалення repo; окремо — `DELETE` вище.
Увага: при `has_issues: false` `POST …/issues` все одно повертає 201 (а GET — 404) — перевірено 2026-12-19.

## Організації

| Дія | Метод і шлях | Тіло | Успіх | ✔ |
|---|---|---|---|---|
| Створити | `POST /api/v1/orgs` | `{ username, visibility?: "public"|"limited"|"private", full_name?, description? }` | 201 | ✔ |
| Отримати | `GET /api/v1/orgs/{org}` | | 200 | |
| Свої | `GET /api/v1/user/orgs?page=&limit=` | | 200 | ✔ |
| Repo org | `GET /api/v1/orgs/{org}/repos?page=&limit=` | | 200 | ✔ |
| Видалити | `DELETE /api/v1/orgs/{org}` | спершу видалити її репозиторії, інакше помилка | 204 | ✔ |
| Команда | `POST /api/v1/orgs/{org}/teams` | `{ name, permission, units? }` | 201 | |

## Користувачі

| Дія | Метод і шлях | Авторизація | Успіх |
|---|---|---|---|
| Поточний | `GET /api/v1/user` | token | 200 |
| Створити | `POST /api/v1/admin/users` `{ username, email, password, must_change_password: false }` | admin | 201 |
| Видалити | `DELETE /api/v1/admin/users/{u}` (`?purge=true` — разом з repo) | admin | 204 |
| Видалити себе | REST-ендпоінта немає → `UserController.deleteOwnAccount`: `POST /user/login` (form `user_name, password`, 303) → `POST /user/settings/account/delete` (form `password`) → 200 `{"redirect":"/"}`. CSRF-токенів у формах цієї версії Gitea немає. Gitea не видалить акаунт, у якого є repo/org — спершу `helpers/userData.deleteAllOwnedData` | сесія користувача | 200 | ✔ |
| Токен | `POST /api/v1/users/{u}/tokens` `{ name, scopes: [...] }` | Basic auth цього користувача | 201 (`sha1`) |
| Реєстрація без admin | `POST /user/sign_up` (form: `user_name, email, password, retype`) — це UI-ендпоінт, див. `helpers/registerUser.ts` | — | 200/303 |

Скоупи токена: `read:|write:` + `activitypub, admin, issue, misc, notification, organization, package, repository, user`.
