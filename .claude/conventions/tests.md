# Конвенції: spec-файли

## Головне правило

Spec-файл описує **що** перевіряється, а не **як**. У ньому дозволено:

- `test.describe`, `test`, `test.use`, `test.beforeEach`/`afterEach` **лише** з викликами POM/хелперів/фікстур;
- виклики методів `app.*`, `api.*`, кастомних фікстур;
- `expect(...)` — перевірки.

Заборонено у spec-файлах:

- `page.locator(...)`, `page.getByRole(...)`, будь-які селектори → у POM;
- `page.goto("http://...")` → метод `visit()`/`open...()` у POM;
- `request.post(...)` напряму → метод контролера;
- ручне формування тестових даних з `Date.now()` → фабрика/фікстура даних;
- `waitForTimeout`, `test.describe.serial`, `test.only`, змінні модуля, які змінюються тестами.

## Імпорти

```ts
import { test, expect } from "../fixtures/fixtures";        // UI: tests/*.spec.ts
import { test, expect } from "../../fixtures/fixtures";     // API: tests/api/*.spec.ts
```

Не імпортуй `test` з `@playwright/test` у нових тестах — інакше не буде фікстур `app`/`api`.

## Розміщення файлів

| Тип | Папка | Проєкт Playwright |
|---|---|---|
| UI (браузер) | `src - playwright/tests/<feature>.spec.ts` — **без підпапок** | `chromium` (testMatch `**/tests/**.spec.ts` не заходить у підпапки) |
| API | `src - playwright/tests/api/<feature>.spec.ts` | `api` |
| Setup | `src - playwright/tests/setup/*.setup.ts` | `setup` |

Після додавання файлу перевір `npx playwright test --list`, що тести потрапили у потрібний проєкт.

Один файл — одна фіча/сторінка. Якщо файл фічі вже є — додавай у нього (новий `describe` за потреби).

## Назви

- `describe` — назва фічі/сторінки: `"Repository settings"`, `"Organization API"`.
- `test` — очікувана поведінка, з префіксом типу як у `registration.spec.ts`:
  `"P - owner can rename repository"`, `"N - cannot create repo with existing name"`.
- Якщо кейс прийшов з ID (`TC-12`) — додай тег: `test("P - ...", { tag: "@TC-12" }, async (...) => {})`.

## Структура тесту

```ts
test("P - owner can delete repository from settings", async ({ app, repo }) => {
  // repo створено через API у фікстурі, видаляється у teardown (якщо ще існує)
  await app.repositorySettingsPage.open(repo.owner, repo.name);
  await app.repositorySettingsPage.deleteRepository(repo.fullName);

  await expect(app.repositorySettingsPage.flashSuccess).toHaveText(messages.repoDeleted);
});
```

- Arrange (дані) — у фікстурі або через `api.*` у `beforeEach`;
- Act — 1–3 виклики POM-методів бізнес-рівня;
- Assert — web-first `expect` (`toBeVisible`, `toHaveText`, `toHaveURL`) — завжди з `await`.
- Для API-тестів після UI-дії допустима перевірка стану через API (`api.repoController.getRepo` → 404).

## Перевірки

- Тільки auto-retrying assertions для UI: `await expect(locator).toBeVisible()`, не `expect(await locator.isVisible()).toBe(true)`.
- Тексти повідомлень — з `constants/messages.ts`, не літерали в тесті.
- Мінімум одна змістовна перевірка на тест; перевіряй результат, а не лише відсутність помилки.
- Не послаблюй перевірку, щоб тест «позеленів». Якщо застосунок поводиться не так, як у тест-кейсі —
  це кандидат у баг: `test.fail()` / `test.fixme()` з коментарем-причиною і запис у звіт.

## Незалежність та ізоляція

- Кожен тест можна запустити окремо (`-g "<назва>"`) і в будь-якому порядку, і паралельно з іншими.
- Тест не покладається на дані, створені іншим тестом, або на «що вже є в Gitea».
- Спільний залогінений користувач `user1` (storage state) — це **readonly-контекст**: не змінюй його профіль,
  пароль, налаштування. Якщо кейс змінює користувача — створи окремого користувача через фікстуру.
- Все, що тест створює (репозиторії, організації, issues, користувачі…) — видаляється після тесту, навіть при падінні
  (тобто в teardown фікстури, а не в кінці тіла тесту).
