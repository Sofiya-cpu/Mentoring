import { getUserToken, hasUserToken } from "../../data/userToken";
import { deleteAllOwnedData } from "../../helpers/userData";
import { test, expect } from "../../fixtures/fixtures";

test.describe("Remove Users", () => {
  test("Remove user1", async ({ api }) => {
    test.skip(!hasUserToken(), "No user1 from a previous run");
    const { username, password } = getUserToken();
    test.skip(!password, "user1 was saved without a password, cannot sign in as it");
    test.skip(
      (await api.userController.getUser(username)).status() === 404,
      "user1 is already removed",
    );

    await deleteAllOwnedData(api, username);
    const response = await api.userController.deleteOwnAccount(username, password);

    expect(response.ok()).toBeTruthy();
    expect((await api.userController.getUser(username)).status()).toBe(404);
  });
});
