import { Locator } from "@playwright/test";
import { BasePage } from "../BasePage";

type ComboName = "Labels" | "Milestone" | "Assignees";

/**
 * Labels / Milestone / Assignees sidebar, the same on /issues/new and on the issue page.
 * On the issue page a change is saved when the dropdown closes (click outside), then Gitea swaps the sidebar DOM in place.
 */
export class IssueSidebar extends BasePage {
  private readonly dropdownMenu: Locator = this.page.getByRole("listbox");
  /** Neutral place to click to close a multi-select dropdown (Escape does not close it): issue title on the issue page, Title field on /issues/new. */
  private readonly outsideArea: Locator = this.page
    .getByRole("heading", { level: 1 })
    .or(this.page.getByRole("textbox", { name: "Title" }));

  private combo(name: ComboName) {
    return this.page.locator(".issue-sidebar-combo").filter({ hasText: name });
  }

  /** Selected values under the combo (not the dropdown items). */
  private selectedValues(name: ComboName) {
    return this.combo(name).locator(".ui.list");
  }

  private async openCombo(name: ComboName) {
    await this.combo(name).getByRole("combobox").click();
  }

  /**
   * Runs the action that closes the dropdown. With `saves` (existing issue) waits for the save request
   * (`/issues/<saveUrlPart>?issue_ids=`) and for the sidebar refresh that follows it: Gitea re-fetches the issue page
   * and swaps the sidebar DOM (no real navigation, no `load` event), so the old combo node gets detached.
   */
  private async closeDropdown(name: ComboName, action: () => Promise<void>, saveUrlPart: string, saves: boolean) {
    if (!saves) {
      await action();
      return;
    }
    const oldCombo = await this.combo(name).elementHandle();
    const saved = this.page.waitForResponse((r) => r.url().includes(`/issues/${saveUrlPart}?`));
    await action();
    await saved;
    await this.page.waitForFunction((el) => !el?.isConnected, oldCombo, { timeout: 10_000 });
    await oldCombo?.dispose();
  }

  /** `saves` — true on an existing issue (change is posted to the server immediately). */
  async selectLabel(name: string, saves = false) {
    await this.openCombo("Labels");
    await this.dropdownMenu.getByRole("link", { name }).click();
    await this.closeDropdown("Labels", () => this.outsideArea.click(), "labels", saves);
  }

  /** Single-select: the dropdown closes itself after the click. */
  async selectMilestone(title: string, saves = false) {
    await this.openCombo("Milestone");
    await this.closeDropdown("Milestone", () => this.dropdownMenu.getByRole("link", { name: title }).click(), "milestone", saves);
  }

  async selectAssignee(username: string, saves = false) {
    await this.openCombo("Assignees");
    await this.dropdownMenu.getByRole("link", { name: `${username} ${username}` }).click();
    await this.closeDropdown("Assignees", () => this.outsideArea.click(), "assignee", saves);
  }

  selectedLabel(name: string) {
    return this.selectedValues("Labels").getByRole("link", { name, exact: true });
  }

  selectedMilestone(title: string) {
    return this.selectedValues("Milestone").getByRole("link", { name: title });
  }

  selectedAssignee(username: string) {
    return this.selectedValues("Assignees").getByRole("link", { name: username });
  }
}
