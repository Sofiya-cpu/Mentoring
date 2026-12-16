import { getUserToken } from "../../data/userToken";
import { test, expect } from "../../fixtures/fixtures";

test.describe('Remove Users', () => {
    test('Remove user1', async ({ api }) => {
        const response = await api.userController.deleteUser(getUserToken().username);
        expect(response.status()).toBe(204);
    })
})