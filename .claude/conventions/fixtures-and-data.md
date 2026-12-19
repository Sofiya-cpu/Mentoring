# Конвенції: фікстури, тестові дані, cleanup

## Існуючі фікстури (`src - playwright/fixtures/fixtures.ts`)

| Фікстура | Що дає |
|---|---|
| `app` | `App` — усі POM |
| `api` | `Api` — усі контролери (`request` з `baseURL`) |
| `registrationPage` | відкрита сторінка реєстрації |

`fixtures/windowSize.ts` — окремий `test` з `mobilePage`/`tabletPage`/`desktopPage`.

Нові фікстури додаються **в `fixtures/fixtures.ts`** у той самий `base.extend<MyFixtures>` (тип — у `MyFixtures`).
Не створюй паралельний `test` з іншим набором фікстур без потреби; якщо файл розростається —
винеси фабрики в `helpers/` і імпортуй їх у фікстури.

## Унікальні дані

Імена сутностей мусять бути унікальні навіть при паралельному запуску воркерів:

```ts
// helpers/testData.ts
export const uniqueName = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
```

Для реалістичних значень можна `@faker-js/faker` (вже в devDependencies).
Обмеження Gitea: ім'я repo/org/user — латиниця, цифри, `-`, `_`, `.`; користувач/організація до 40 символів.

## Pre-умови: фікстура «створив → віддав → видалив»

Стандартний патерн для сутності, яка тесту потрібна як вихідні дані:

```ts
repo: async ({ api }, use) => {
  const name = uniqueName("repo");
  const response = await api.repoController.createRepo(name);
  await expect(response, "precondition: create repo").toBeOK();
  const repo = await response.json();

  await use({ owner: repo.owner.login, name: repo.name, fullName: repo.full_name });

  const del = await api.repoController.deleteRepo(repo.owner.login, repo.name);
  expect([204, 404], "cleanup: delete repo").toContain(del.status());
},
```

- Фікстура з'являється лише в тестах, які її просять (lazy), teardown виконується навіть при падінні тесту.
- Видаляй **контейнер верхнього рівня**: issue/label/milestone/branch/файл зникнуть разом з репозиторієм,
  репозиторії організації — разом з організацією (організацію з репозиторіями Gitea не видалить — спершу repo).
- Сутності-«діти» всередині фікстурного repo окремо видаляти не треба.

## Сутності, створені самим тестом через UI

Коли тест перевіряє саме створення (UI створює repo/org), ім'я генерує трекер, який потім прибирає:

```ts
newRepoName: async ({ api }, use) => {
  const name = uniqueName("repo");
  await use(name);
  const del = await api.repoController.deleteRepo(getUserToken().username, name);
  expect([204, 404], "cleanup: delete repo").toContain(del.status()); // 404 — тест не дійшов до створення
},
```

Тест отримує ім'я з фікстури (`async ({ app, newRepoName }) => ...`) і нічого не знає про cleanup.
Не пиши `cleanup.add(...)` або `api.delete...` у тілі тесту — тест має лишатися «чистим».

## Користувачі

- `user1` (storage state + токен) — спільний, лише для дій, що не змінюють його самого.
- Потрібен «інший користувач» (колаборатор, чужий repo, зміна профілю/пароля) → фікстура, що реєструє
  нового користувача і повертає `{ username, password, token }`; для логіну в браузері — окремий
  `browser.newContext()` у фікстурі. Створення: `POST /api/v1/admin/users` (потрібні admin-креди в `.env`)
  або реєстрація `POST /user/sign_up` (form) + токен через Basic auth `POST /api/v1/users/{u}/tokens` —
  приклад у `helpers/registerUser.ts`. Видалення — `api.userController.deleteOwnAccount(username, password)`
  (від імені самого користувача, admin не потрібен) або `deleteUser` (admin).

## Що не можна

- Покладатися на «seed»-дані, створені вручну в Gitea.
- Прибирати дані в кінці тіла тесту (`await api...delete` після `expect`) — при падінні не виконається.
- Ділити одну створену сутність між кількома тестами через `beforeAll` (можна лише readonly-дані, і з поясненням).
