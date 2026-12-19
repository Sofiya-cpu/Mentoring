import { APIResponse, expect } from "@playwright/test";
import { Api } from "../api/Api";

type Named = { name: string; owner?: { login: string } };

/** Reads every page of a paginated Gitea list endpoint. */
async function readAll<T>(getPage: (page: number) => Promise<APIResponse>): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const response = await getPage(page);
    await expect(response, "list request").toBeOK();
    const batch: T[] = await response.json();
    items.push(...batch);
    if (batch.length === 0) return items;
  }
}

/**
 * Deletes everything the token owner (user1) owns: organizations with their repos, then own repos.
 * Gitea does not let a user delete their account while they still own any of these.
 */
export async function deleteAllOwnedData(api: Api, username: string) {
  const orgs = await readAll<{ username: string }>((page) => api.orgController.getMyOrgs(page));
  for (const org of orgs) {
    const repos = await readAll<Named>((page) => api.orgController.getOrgRepos(org.username, page));
    for (const repo of repos) {
      await expect(await api.repoController.deleteRepo(org.username, repo.name)).toBeOK();
    }
    await expect(await api.orgController.deleteOrg(org.username)).toBeOK();
  }

  const repos = await readAll<Named>((page) => api.repoController.getMyRepos(page));
  for (const repo of repos.filter((r) => r.owner?.login === username)) {
    await expect(await api.repoController.deleteRepo(username, repo.name)).toBeOK();
  }
}
