import { test, expect } from "@playwright/test";

test('Get all posts', async ({ request }) => {
    const response = await request.get('https://jsonplaceholder.typicode.com/posts');
    const posts = await response.json();
    expect(posts).toHaveLength(100);
    expect(posts[0].title).toBe('sunt aut facere repellat provident occaecati excepturi optio reprehenderit');
})