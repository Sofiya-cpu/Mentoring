# Конвенції: API-контролери

## Структура

```
src - playwright/
  controllers/BaseController.ts   # request + authHeaders() (token user1) + adminHeaders() (Basic, з .env)
  controllers/<Entity>Controller.ts
  api/Api.ts                      # реєстр контролерів → фікстура `api`
```

Новий контролер: `export class XxxController extends BaseController` → зареєструвати в `api/Api.ts` → `api.xxxController`.
Новий ендпоінт сутності, для якої контролер уже є, — новим методом у ньому.

## Методи

Один метод = один ендпоінт. Метод **повертає `APIResponse`** і нічого не перевіряє — так його можна використовувати
і в API-тестах (перевірка статусів, у т.ч. негативних), і для підготовки даних.

```ts
async deleteRepo(owner: string, repoName: string, token?: string) {
  return await this.request.delete(`/api/v1/repos/${owner}/${repoName}`, {
    headers: this.authHeaders(token),
  });
}
```

- URL відносний (`/api/v1/...`), `baseURL` береться з конфігу.
- Тіло — об'єкт з необов'язковими полями, типізований: `createRepo(data: CreateRepoOptions)`;
  існуючі сигнатури (`createRepo(name)`) не ламай — розширюй сумісно (необов'язковий другий параметр).
- Необов'язковий `token` останнім параметром — для сценаріїв з іншим користувачем.
- Типи тіла запитів/відповідей — у `src - playwright/types/` (або поруч у контролері, якщо маленькі).
- Ендпоінти й поля звіряй зі Swagger локальної Gitea: `http://localhost:3000/api/swagger`
  (див. `knowledge/gitea-api.md`).

## Використання для pre/post-умов

У фікстурах і хелперах після виклику контролера **завжди** перевіряй статус, щоб падіння підготовки було очевидним:

```ts
const response = await api.repoController.createRepo(name);
await expect(response, `precondition: create repo ${name}`).toBeOK();
const repo = await response.json();
```

Для cleanup: 404 — це ок (сутність уже видалена самим тестом), інші не-2xx — падіння з повідомленням.

## Токен і права

Токен `user1` генерується в `tests/setup/02-loginAndSaveState.setup.ts` зі скоупами
`repository`, `user`, `organization`, `issue` (write). Якщо новому ендпоінту потрібен інший скоуп
(`notification`, `package`, `misc`, `activitypub`, `admin`) — додай його в setup і відзнач це у звіті.
