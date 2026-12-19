# Mentoring — Playwright автотести для Gitea

UI + API автотести для локальної Gitea (`http://localhost:3000`) на Playwright + TypeScript.
Код фреймворку — у `src - playwright/` (у назві папки є пробіли: **завжди бери шлях у лапки**).

## Як тут пишуться тести

Для генерації автотестів є команда **`/write-tests`** (`.claude/skills/write-tests/SKILL.md`).
Вона приймає файл з тест-кейсами, текст тест-кейсів або опис задачі й проводить їх через
аналіз покриття → дослідження Gitea через `playwright-cli` → чекліст → код → прогін → рев'ю.

## Обов'язкові правила (коротко)

1. **У spec-файлах тільки тести.** Локатори, кроки, підготовка даних — у POM, контролерах, фікстурах, хелперах.
2. **Підготовка й прибирання даних — через REST API**, не через UI (крім випадку, коли саме UI-сценарій і тестується).
3. **Тести незалежні та ізольовані:** жодних `describe.serial`, спільного стану між тестами, залежності від порядку.
   Кожна створена сутність має унікальне ім'я й видаляється після тесту.
4. **Повторно використовуй те, що є:** фікстури `app` / `api`, класи `App`, `Api`, існуючі POM і контролери.
   Розширюй їх, а не дублюй.
5. Жодних `waitForTimeout`, жорстко прописаних `http://localhost:3000` (є `baseURL`), CSS/XPath там, де є role/label локатор.

Детально:

| Що | Де |
|---|---|
| Правила для spec-файлів | `.claude/conventions/tests.md` |
| Page Objects і локатори | `.claude/conventions/page-objects.md` |
| API-контролери | `.claude/conventions/api-controllers.md` |
| Фікстури, тестові дані, cleanup | `.claude/conventions/fixtures-and-data.md` |
| Карта проєкту, що вже є, техборг | `.claude/knowledge/project-map.md` |
| Знання про UI Gitea (живий документ) | `.claude/knowledge/gitea-ui.md` |
| REST API Gitea для pre/post-умов | `.claude/knowledge/gitea-api.md` |
| Запуск тестів, setup, середовище | `.claude/knowledge/environment.md` |
| `playwright-cli` для дослідження | `.claude/knowledge/playwright-cli.md` |
| Покрокові інструкції для фаз | `.claude/instructions/` |
| Агенти | `.claude/agents/` |

## Команди

```bash
npx playwright test --project=chromium "src - playwright/tests/<file>.spec.ts" --reporter=list
npx playwright test --project=api --reporter=list
npx playwright test --list           # які тести в які проєкти потрапили
npm run lint
```
