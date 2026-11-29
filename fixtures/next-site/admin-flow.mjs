import assert from "node:assert/strict";
import { chromium } from "playwright";

export async function checkAdmin(origin, password) {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    context.setDefaultTimeout(15000);
    const page = await context.newPage();
    await page.goto(origin + "/admin");
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByRole("heading", { name: "Pages", exact: true }).waitFor();
    await page.getByRole("button", { name: "Posts", exact: true }).click();
    await page.getByRole("button", { name: "+ Create new" }).click();
    await page.getByLabel("Path", { exact: true }).fill("/from-admin");
    await page.getByLabel("Title", { exact: true }).fill("From the editor");
    await page.getByRole("button", { name: "Save draft" }).click();
    await page.getByText("Draft saved.", { exact: true }).waitFor();
    assert.equal((await fetch(origin + "/from-admin")).status, 404);
    const second = await context.newPage();
    await second.goto(origin + "/admin");
    await second.getByRole("button", { name: "Posts", exact: true }).click();
    await second.getByRole("button", { name: "From the editor", exact: true }).click();
    await second.getByLabel("Title", { exact: true }).fill("My pending edit");
    await page.getByRole("tab", { name: "Content", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(
      await page
        .getByRole("tab", { name: "Preview" })
        .evaluate((el) => el === document.activeElement),
      true,
    );
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { name: "Draft preview" }).waitFor();
    await page.getByRole("tab", { name: "Content", exact: true }).click();
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.getByText("Published.", { exact: true }).waitFor();
    await second.getByRole("button", { name: "Save draft" }).click();
    await second
      .getByRole("alert")
      .filter({ hasText: "Another editor changed this draft" })
      .waitFor();
    assert.equal(await second.getByLabel("Title", { exact: true }).inputValue(), "My pending edit");
    await second.close();
    assert.ok((await (await fetch(origin + "/from-admin")).text()).includes("From the editor"));
    await page.getByRole("tab", { name: "Versions", exact: true }).click();
    await page.getByText("Version 2", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Restore to draft" }).click();
    await page.getByText("Restored to draft.", { exact: true }).waitFor();
    await page.getByRole("combobox", { name: "Editing", exact: true }).click();
    await page.getByRole("option", { name: "en", exact: true }).waitFor();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await page.getByLabel("Path", { exact: true }).fill("/english-draft");
    await page.getByLabel("Title", { exact: true }).fill("English draft");
    await page.getByRole("button", { name: "Save draft" }).click();
    await page.getByText("Draft saved.", { exact: true }).waitFor();
    await page.getByRole("navigation").getByRole("button", { name: "Posts" }).click();
    const row = page
      .getByRole("row")
      .filter({ has: page.getByRole("button", { name: "From the editor", exact: true }) });
    await row.getByText("Changed", { exact: true }).waitFor();
    await row.getByText("Draft", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.getByLabel("Password").waitFor();
  } finally {
    await browser.close();
  }
}
