import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("overview is responsive and exposes useful cash context", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Clarity for what comes next." })).toBeVisible();
  await expect(page.getByText("£2,438,920").first()).toBeVisible();
  await page.getByRole("button", { name: "3M", exact: true }).click();
  await expect(page.getByRole("button", { name: "3M", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
  await page.screenshot({ path: testInfo.outputPath("overview.png"), fullPage: true });
  expect(errors).toEqual([]);
});
test("ledger supports filters, empty recovery, details and CSV export", async ({ page }) => {
  await page.goto("/transactions/");
  await page.getByRole("searchbox", { name: "Search transactions" }).fill("Horizon");
  await expect(page.getByRole("button", { name: /View Horizon Partners/ })).toHaveCount(3);
  await page.getByRole("combobox", { name: "Filter by cash flow" }).selectOption("Money out");
  await expect(page.getByRole("heading", { name: "No movements match just yet." })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters", exact: true }).first().click();
  await page.getByRole("searchbox", { name: "Search transactions" }).fill("Horizon");
  await page
    .getByRole("button", { name: /View Horizon Partners/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toContainText("Treasury account");
  await page.getByRole("button", { name: "Close dialog" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export transactions" }).click();
  expect((await download).suggestedFilename()).toBe("aurelium-transactions-gbp.csv");
});
test("scenario changes affect forecasts and survive reload when saved", async ({ page }) => {
  await page.goto("/forecast/");
  await page.getByRole("button", { name: "Growth", exact: true }).click();
  await expect(page.getByText("Unsaved changes", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Monthly revenue growth")).toHaveValue("5");
  await page.getByRole("button", { name: "Save scenario" }).click();
  await expect(page.getByText("Saved scenario", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Monthly revenue growth")).toHaveValue("5");
  await expect(page.getByRole("button", { name: "Save scenario" })).toBeDisabled();
});
test("payment review requires confirmation and persists an audit event", async ({ page }) => {
  await page.goto("/approvals/");
  await page.getByRole("button", { name: "Review Cloud infrastructure" }).click();
  await page.getByRole("button", { name: "Approve payment", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Confirm payment approval" })).toBeVisible();
  await page.getByLabel("Review note (optional)").fill("Invoice and vendor details verified.");
  await page.getByRole("button", { name: "Confirm approval" }).click();
  await expect(page.getByRole("button", { name: "Review Cloud infrastructure" })).toHaveCount(0);
  await page.reload();
  await page.getByRole("tab", { name: "Approved" }).click();
  await expect(
    page.getByRole("heading", { name: "Cloud infrastructure", exact: true }),
  ).toBeVisible();
  await page.goto("/reports/");
  await expect(page.getByRole("heading", { name: "Cloud infrastructure approved" })).toBeVisible();
  await expect(page.getByText("Invoice and vendor details verified.")).toBeVisible();
});
test("rejection requires a reason and records that reason", async ({ page }) => {
  await page.goto("/approvals/");
  await page.getByRole("button", { name: "Review Figma" }).click();
  await page.getByRole("button", { name: "Reject payment" }).click();
  await page.getByRole("button", { name: "Confirm rejection" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Reason for rejection").fill("Please correct the invoice reference.");
  await page.getByRole("button", { name: "Confirm rejection" }).click();
  await page.getByRole("tab", { name: "Rejected" }).click();
  await page.getByRole("button", { name: "View Figma" }).click();
  await expect(page.getByRole("dialog")).toContainText("Please correct the invoice reference.");
});
test("command palette opens with keyboard and navigation works", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("textbox", { name: "Search commands" }).fill("forecast");
  await page.getByRole("button", { name: "Forecasting" }).click();
  await expect(page).toHaveURL(/forecast/);
  await expect(page.getByRole("heading", { name: "What if becomes what’s next." })).toBeVisible();
});
test("currency preference and corrupted storage recovery work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Display currency" }).selectOption("USD");
  await expect(page.getByText("US$3,097,428").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Display currency" })).toHaveValue("USD");
  await page.evaluate(() => localStorage.setItem("aurelium.workspace.v1", "not-json"));
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Display currency" })).toHaveValue("GBP");
});
for (const path of [
  "/",
  "/transactions/",
  "/forecast/",
  "/approvals/",
  "/reports/",
  "/platform/",
]) {
  test(`accessibility: ${path}`, async ({ page }, testInfo) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    ).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.screenshot({ path: testInfo.outputPath("page.png"), fullPage: true });
  });
}

test("settings dialog is accessible and reset restores saved preferences", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Display currency" }).selectOption("EUR");
  if (isMobile) await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Workspace settings", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Workspace settings" })).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
  ).toEqual([]);
  await page.getByRole("button", { name: "Reset demo workspace" }).click();
  await page.getByRole("button", { name: "Confirm reset" }).click();
  if (isMobile) await page.keyboard.press("Escape");
  await expect(page.getByRole("combobox", { name: "Display currency" })).toHaveValue("GBP");
});

test("payment review dialog passes automated accessibility checks", async ({ page }) => {
  await page.goto("/approvals/");
  await page.getByRole("button", { name: "Review Cloud infrastructure" }).click();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Review Cloud infrastructure" })).toBeFocused();
});
