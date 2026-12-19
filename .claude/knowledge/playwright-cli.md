# playwright-cli у цьому проєкті

`playwright-cli` (npm `@playwright/cli`, встановлено глобально) — керування браузером з терміналу.
Повна довідка: `playwright-cli --help`, `playwright-cli --help <command>`.

## Правила

- **Завжди іменована сесія** `-s=explore-<slug>`, щоб не заважати іншим сесіям; наприкінці — `close`.
- Працюй як user1: `state-load "src - playwright/data/states/user1-state.json"`.
  Якщо після завантаження бачиш сторінку логіну — залогінься username з `user1-token.json` і паролем `12345678`.
  Не змінюй профіль/пароль/налаштування user1.
- Дані для дослідження створюй **через API** (curl з токеном user1) з префіксом `explore-`,
  а все, що створив (через API або UI), — видали наприкінці. Нічого не лишай у Gitea.
- Референси `e15` з `snapshot` живуть до наступної зміни сторінки — після дії роби `snapshot` знову.
- Локатор для POM бери з `generate-locator <ref>`, а не вигадуй з snapshot.

## Типовий цикл

```bash
S="-s=explore-repo-settings"
playwright-cli $S open http://localhost:3000
playwright-cli $S state-load "src - playwright/data/states/user1-state.json"
playwright-cli $S goto http://localhost:3000/<owner>/<repo>/settings
playwright-cli $S snapshot                      # дерево доступності з ref-ами
playwright-cli $S find "Delete This Repository" # пошук по snapshot
playwright-cli $S generate-locator e42          # → getByRole('button', { name: '...' })
playwright-cli $S click e42
playwright-cli $S snapshot
playwright-cli $S eval "el => el.outerHTML" e42 # атрибути, яких нема в snapshot (id, data-*)
playwright-cli $S requests                      # які XHR/форми пішли — підказка для API
playwright-cli $S request 3
playwright-cli $S screenshot --filename=".playwright-cli/repo-settings.png"
playwright-cli $S close
```

Корисне:
- `recording-start` / `recording-stop` — записати дії й отримати Playwright-код (як чернетку кроків POM).
- `console error` — помилки JS на сторінці.
- `resize 375 667` — мобільний в'юпорт.
- `--json` — машиночитний вивід.

## API з терміналу (для pre/post-умов під час дослідження)

```bash
TOKEN=$(node -p "require('./src - playwright/data/states/user1-token.json').token")
USER=$(node -p "require('./src - playwright/data/states/user1-token.json').username")
curl -s -X POST http://localhost:3000/api/v1/user/repos -H "Authorization: token $TOKEN" \
  -H "Content-Type: application/json" -d '{"name":"explore-repo-1","auto_init":true}'
curl -s -o /dev/null -w "%{http_code}\n" -X DELETE "http://localhost:3000/api/v1/repos/$USER/explore-repo-1" \
  -H "Authorization: token $TOKEN"
```

Не виводь `$TOKEN` у звіти чи в чат.
