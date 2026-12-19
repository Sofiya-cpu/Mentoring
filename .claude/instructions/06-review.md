# Фаза 6. Рев'ю і перевірка ізоляції

Виконує агент `test-reviewer` — незалежно від автора. Результат — `.claude/work/<slug>/review.md`.

## Перевірки

### A. Відповідність чеклісту
- Кожен рядок `checklist.md` з дією `new`/`extend` реалізовано, статус відповідає реальному прогону.
- Тест перевіряє саме те, що написано в рядку (очікуваний результат, а не проміжний стан).

### B. Конвенції (`.claude/conventions/*`)
- У spec-файлах немає локаторів, `page.goto`, сирих `request.*`, `Date.now()`, cleanup-коду, `waitForTimeout`.
- `test`/`expect` імпортовано з `fixtures/fixtures`.
- Усі `expect` на локатори/сторінку — з `await`, web-first.
- Тексти — з `constants/messages.ts`.
- POM: локатори полями, відносні URL, `visit/open` чекає ключовий елемент, нові класи зареєстровані в `App`/`Api`.
- Немає дублювання вже наявних POM-методів/контролерів.

### C. Дані та ізоляція
- Кожна сутність, яку створює тест або фікстура, видаляється в teardown (перевір шлях і для падіння тесту).
- Імена унікальні між воркерами.
- Тести не змінюють user1 і не залежать від порядку/інших тестів.

### D. Прогони

```bash
# 1. повний з setup (якщо setup у цьому середовищі працює; інакше --no-deps і зазначити)
npx playwright test --project=<proj> "<files>" --reporter=list
# 2. ізоляція і паралельність
npx playwright test --project=<proj> --no-deps "<files>" --repeat-each=2 --workers=3 --fully-parallel --reporter=list
# 3. кожен новий тест окремо (вибірково для 2-3 тестів з найскладнішими pre-умовами)
npx playwright test --project=<proj> --no-deps "<file>" -g "<title>" --reporter=list
npm run lint
```

Після прогонів — перевір через API, що не лишилось тестових даних.

## Формат `review.md`

```markdown
# Review: <фіча>
Вердикт: APPROVE | CHANGES_REQUESTED

## Прогони
| Прогін | Результат |
|---|---|

## Зауваження
| # | Серйозність (blocker/major/minor) | Файл:рядок | Проблема | Як виправити |
|---|---|---|---|---|
```

`blocker`/`major` → `CHANGES_REQUESTED`. Рев'юер сам код **не змінює** — лише описує.
