import { test, expect } from "../../fixtures/fixtures";
import { getUserToken } from "../../data/userToken";

test.describe("Repository API", () => {
  test("Create repo", async ({ api }) => {
    const repoName = `New-repo-${Date.now()}`;
    const response = await api.repoController.createRepo(repoName);

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.name).toBe(repoName);
  });

  test("Get a repo", async ({ api }) => {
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
});
