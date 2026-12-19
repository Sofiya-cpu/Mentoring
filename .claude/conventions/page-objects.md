# Конвенції: Page Objects і локатори

## Структура

```
src - playwright/
  BasePage.ts            # базовий клас: тримає page
  pages/<name>Page.ts    # сторінки: camelCase файл, PascalCase клас (CreateRepositoryPage)
  modals/<name>.ts       # модалки, дропдауни, перевикористовувані компоненти
  app/App.ts             # реєстр усіх POM → фікстура `app`
```

Новий POM:
1. `export class XxxPage extends BasePage` у `pages/xxxPage.ts`;
2. зареєструй у `app/App.ts` (поле `public readonly xxxPage: XxxPage` + ініціалізація в конструкторі);
3. використовуй у тестах як `app.xxxPage`.

Перед створенням — перевір, чи сторінку/компонент вже не описано (див. `knowledge/project-map.md`). Розширюй існуючий клас.

## Локатори

Поля класу, ініціалізовані через `this.page`:

```ts
private readonly repoNameInput: Locator = this.page.getByLabel("Repository Name");
public readonly flashSuccess: Locator = this.page.locator(".flash-success");
```

- `private` — якщо використовується тільки всередині методів; `public` — якщо тест робить по ньому `expect`.
- Пріоритет: `getByRole` (+ `name`) → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId`
  → стабільний атрибут (`#id`, `[name=...]`, `[data-...]`) → CSS-клас (крайній випадок).
- Без XPath, без індексів (`nth`) і довгих CSS-ланцюжків, якщо є альтернатива.
- Динамічні локатори — методом: `repoLink(name: string) { return this.page.getByRole("link", { name }); }`.
- Кожен локатор підтверджується на живій Gitea через `playwright-cli` (`generate-locator`, `snapshot`) —
  вигадані локатори заборонені.

## Методи

- Назви — дієсловом, бізнес-рівня: `deleteRepository(fullName)`, `renameRepository(newName)`;
  дрібні кроки (`clickX`, `fillY`) — коли їх треба комбінувати в тестах різними способами.
- `visit()` — для сторінок з фіксованим URL; `open(owner, repo)` — для параметризованих.
  URL — **відносний** (є `baseURL`): `await this.page.goto(\`/${owner}/${repo}/settings\`)`.
- Після навігації `visit/open` чекає ключовий елемент сторінки (`await expect(this.header).toBeVisible()`) —
  так зроблено в `SignInPage`, `RegistrationPage`.
- Метод, що повертає дані зі сторінки, повертає значення (`Promise<string>`), а не робить assert бізнес-результату.
  Assert'и бізнес-результату — у тесті.
- Не передавай `page` у методи — він уже є в класі.
- JSDoc в одному рядку для неочевидних методів.

## Тексти

Повідомлення (flash, помилки валідації) → `src - playwright/constants/messages.ts`, згруповані за фічею
(`repositoryMessages`, `organizationErrors`…). Регулярки — коли текст містить динамічну частину.
