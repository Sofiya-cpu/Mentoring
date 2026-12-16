import { test, expect } from "@playwright/test";
import { getUserToken } from "../../data/userToken";



test('Create repo', async ({ request }) => {
    const response = await request.post('http://localhost:3000/api/v1/user/repos', {
        data: {
            name: 'hello_from_api_new',
            private: false,
        },
        headers: {
            Authorization: `token ${getUserToken().token}`,
        },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.name).toBe('hello_from_api_new');
});

test('Get a repo', async ({ request }) => {
    const createRepoResponse = await request.post('http://localhost:3000/api/v1/user/repos', {
        data: {
            name: 'hello_from_api_new',
            private: false,
        },
        headers: {
            Authorization: `token ${getUserToken().token}`,
        },
    });

    expect(createRepoResponse.status()).toBe(201);

    const createRepoJson = await createRepoResponse.json();
    const repoName = createRepoJson.name;
    const getRepoResponse = await request.get(`/api/v1/repos/${getUserToken().username}/${repoName}`, {
        headers: {
            Authorization: `token ${getUserToken().token}`,
        },
    });
    const getRepoResponseJson = await getRepoResponse.json();
    expect(getRepoResponseJson.name).toBe(repoName);
})