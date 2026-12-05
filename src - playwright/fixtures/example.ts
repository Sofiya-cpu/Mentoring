// import { test as base } from '@playwright/test';

// export const test = base.extend<{ myFixture: string }>({

//     myFixture: async ({ page }, use) => {

//         // 1. setup: виконується перед тестом
//         const value = 'готове значення';
//         await use(value); // 2. тут виконується сам тест
//         // 3. teardown: виконується після тесту, навіть якщо тест упав
//     },
// });
// export { expect } from '@playwright/test';