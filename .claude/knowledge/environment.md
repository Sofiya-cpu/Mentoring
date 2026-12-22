# Середовище і запуск

## Gitea

- URL: `http://localhost:3000` (`baseURL` у `playwright.config.ts`).
- Перевірка, що запущена: `curl -s http://localhost:3000/api/v1/version` → `{"version":"..."}`.
  Якщо не відповідає — **зупинись і попроси користувача підняти Gitea**; не намагайся запускати її сам.
- Swagger: `http://localhost:3000/api/swagger`, JSON-специфікація: `http://localhost:3000/swagger.v1.json`.

## Креди

| Хто | Звідки |
|---|---|
| user1 (основний тестовий) | `src - playwright/data/states/user1-token.json` → `{ username, password, token }`; storage state браузера — `user1-state.json` |
| admin | `.env`: `ADMIN_USERNAME`, `ADMIN_PASSWORD` (Basic auth). **Станом на 2026-12-19 їх у `.env` немає** |

`.env` і `data/states/` у `.gitignore`. Ніколи не друкуй значення токенів/паролів у звітах і не коміть їх.

## Проєкти Playwright

| Проєкт | testMatch | Залежить від |
|---|---|---|
| `setup` | `**/*.setup.ts` | — |
| `chromium` | `**/tests/**.spec.ts` → лише файли **прямо** в `tests/` | setup |
| `api` | `**/tests/api/**.spec.ts` | setup |

Конфіг: `fullyParallel: false` (тести всередині файлу послідовно, файли — паралельно воркерами),
`headless: false`, `trace/video/screenshot: on`, reporter `html`.

## Запуск

```bash
# конкретний файл, з setup (перереєструє user1)
npx playwright test --project=chromium "src - playwright/tests/repoSettings.spec.ts" --reporter=list

# швидко, без setup — якщо states вже є і user1 живий
npx playwright test --project=chromium --no-deps "src - playwright/tests/repoSettings.spec.ts" --reporter=list

# перевірка ізоляції: кожен тест 2 рази, паралельно
npx playwright test --project=chromium --no-deps "<file>" --repeat-each=2 --workers=2 --fully-parallel --reporter=list

# один тест
npx playwright test --project=chromium --no-deps "<file>" -g "P - owner can rename" --reporter=list

npm run lint
```

- `--headed` не потрібен (headless: false у конфігу). Щоб не відкривати вікна при масових прогонах — можна не зважати, це ок.
- Для аналізу падінь: `test-results/<test>/error-context.md` (snapshot сторінки) і `trace.zip`
  (`npx playwright show-trace <path>` — інтерактивно, агентам не потрібно).

## Setup

- Проєкт `install` (`tests/setup/gitea.install.ts`, POM `InstallPage`) — від нього залежить `setup`.
  Проклацує першу конфігурацію свіжої Gitea (дефолти + admin з `ADMIN_USERNAME`/`ADMIN_PASSWORD`/`ADMIN_EMAIL`).
  Якщо Gitea вже встановлена (локально) — скіпається. У CI Gitea піднімається контейнером `gitea/gitea:28.3.0`,
  змінні беруться з GitHub Secrets (`.github/workflows/playwright.yml`).
- `01-clear.setup.ts` видаляє user1 попереднього прогону **від імені самого user1** (без admin):
  `api.userController.deleteOwnAccount(username, password)` — логін формою + «Delete Your Account».
  Скіпається, якщо `user1-token.json` ще немає або user1 вже видалено.
- `02-loginAndSaveState.setup.ts` реєструє нового user1 і зберігає state + `{ username, password, token }`.
- Для швидких прогонів без перереєстрації — `--no-deps`, якщо user1 живий
  (перевірка: `curl -s -H "Authorization: token <token>" http://localhost:3000/api/v1/user` → 200).
