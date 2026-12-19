import { test, expect } from "../../fixtures/fixtures";
import { issueData, uniqueName } from "../../helpers/testData";
import { issueApiErrors } from "../../constants/messages";

test.describe("Issues API", () => {
  test("P - create issue and read it back", { tag: "@ISS-26" }, async ({ api, repo }) => {
    const data = issueData();

    const created = await api.issueController.createIssue(repo.owner, repo.name, data);
    expect(created.status()).toBe(201);
    const { number } = await created.json();

    const response = await api.issueController.getIssue(repo.owner, repo.name, number);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ number, title: data.title, body: data.body, state: "open" });
  });

  test("N - create issue with empty title returns 422", { tag: "@ISS-26" }, async ({ api, repo }) => {
    const response = await api.issueController.createIssue(repo.owner, repo.name, { title: "" });

    expect(response.status()).toBe(422);
    expect(await response.text()).toContain(issueApiErrors.titleRequired);
  });

  test("P - edit issue title, body and state", { tag: "@ISS-27" }, async ({ api, issue }) => {
    const changes = { title: uniqueName("edited"), body: "Edited body", state: "closed" as const };

    const response = await api.issueController.editIssue(issue.owner, issue.repo, issue.index, changes);
    // Gitea answers 201 (not 200) on PATCH issue
    expect(response.status()).toBe(201);

    const saved = await api.issueController.getIssue(issue.owner, issue.repo, issue.index);
    expect(await saved.json()).toMatchObject(changes);
  });

  test("P - deleted issue is gone and its number is not reused", { tag: "@ISS-28" }, async ({ api, issue }) => {
    const deleted = await api.issueController.deleteIssue(issue.owner, issue.repo, issue.index);
    expect(deleted.status()).toBe(204);

    const response = await api.issueController.getIssue(issue.owner, issue.repo, issue.index);
    expect(response.status()).toBe(404);

    const next = await api.issueController.createIssue(issue.owner, issue.repo, issueData("next"));
    expect(next.status()).toBe(201);
    expect((await next.json()).number).toBe(issue.index + 1);
  });

  test("P - comment create, edit and delete", { tag: "@ISS-29" }, async ({ api, issue }) => {
    const created = await api.issueController.createComment(issue.owner, issue.repo, issue.index, "First text");
    expect(created.status()).toBe(201);
    const { id } = await created.json();

    const edited = await api.issueController.editComment(issue.owner, issue.repo, id, "Edited text");
    expect(edited.status()).toBe(200);
    const saved = await api.issueController.getComment(issue.owner, issue.repo, id);
    expect((await saved.json()).body).toBe("Edited text");

    const deleted = await api.issueController.deleteComment(issue.owner, issue.repo, id);
    expect(deleted.status()).toBe(204);
    const gone = await api.issueController.getComment(issue.owner, issue.repo, id);
    expect(gone.status()).toBe(404);
  });

  test("N - comment with empty body returns 422", { tag: "@ISS-29" }, async ({ api, issue }) => {
    const response = await api.issueController.createComment(issue.owner, issue.repo, issue.index, "");

    expect(response.status()).toBe(422);
    expect(await response.text()).toContain(issueApiErrors.bodyRequired);
  });

  test("N - create issue without token returns 401", { tag: "@ISS-30" }, async ({ api, repo }) => {
    const response = await api.issueController.createIssue(repo.owner, repo.name, issueData(), null);

    expect(response.status()).toBe(401);
    const issues = await api.issueController.listIssues(repo.owner, repo.name);
    await expect(issues).toBeOK();
    expect(await issues.json()).toHaveLength(0);
  });
});
