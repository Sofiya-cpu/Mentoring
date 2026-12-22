import { test, expect } from '../../fixtures/fixtures';
import { getUserToken } from '../../data/userToken';

test.describe('Repository API', () => {
  test('Get a repo', async ({ api }) => {
    const repoName = `New-repo-${Date.now()}`;

    const createRepoResponse = await api.repoController.createRepo(repoName);
    expect(createRepoResponse.status()).toBe(201);

    const getRepoResponse = await api.repoController.getRepo(
      getUserToken().username,
      repoName,
    );
    expect(getRepoResponse.status()).toBe(200);
    expect((await getRepoResponse.json()).name).toBe(repoName);
  });

  test('Reject an empty repo name', async ({ api }) => {
    const response = await api.repoController.createRepo('');

    expect(response.status()).toBe(422);
  });

  test('Reject a duplicate repo name', async ({ api }) => {
    const repoName = `New-repo-${Date.now()}`;
    const firstResponse = await api.repoController.createRepo(repoName);
    expect(firstResponse.status()).toBe(201);

    const secondResponse = await api.repoController.createRepo(repoName);
    expect(secondResponse.status()).toBe(409);
  });

  test('Get a repo that does not exist', async ({ api }) => {
    const response = await api.repoController.getRepo(
      getUserToken().username,
      `missing-repo-${Date.now()}`,
    );

    expect(response.status()).toBe(404);
  });
});
