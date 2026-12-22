import { test, expect } from '../../fixtures/fixtures';

test.describe('Create repository API', () => {
  test('Create a public repo', async ({ api }) => {
    const response = await api.repoController.createRepo(`public-${Date.now()}`, {
      private: false,
    });

    expect(response.status()).toBe(201);
    expect((await response.json()).private).toBe(false);
  });

  test('Create a private repo', async ({ api }) => {
    const response = await api.repoController.createRepo(`private-${Date.now()}`, {
      private: true,
    });

    expect(response.status()).toBe(201);
    expect((await response.json()).private).toBe(true);
  });

  test('Create a repo with a description', async ({ api }) => {
    const description = 'API test repository';
    const response = await api.repoController.createRepo(`repo-${Date.now()}`, {
      description,
    });

    expect(response.status()).toBe(201);
    expect((await response.json()).description).toBe(description);
  });
});
