import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("signed-out requests cannot read a list", async ({ page, request }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  expect((await request.get("/api/workspace")).status()).toBe(401);
  for (const origin of ["null", "https://unrelated.invalid"]) {
    expect(
      (
        await request.post("/api/account", {
          headers: { Origin: origin },
          data: { action: "logout" },
        })
      ).status(),
    ).toBe(403);
  }
});
test("registration and recovery have named fields and keyboard navigation", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Create an account" }).press("Enter");
  await expect(page.getByLabel("Your name")).toBeVisible();
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByText("Forgot password?").press("Enter");
  await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible();
});
async function fixture(page: Page) {
  await page
    .context()
    .addCookies([
      { name: "petal-session", value: "fixture", url: "http://127.0.0.1:3187" },
    ]);
  const user = { name: "Sam Addo", id: "owner", login: "sam" };
  const tasks = [
    { id: "a", body: "Post the flyer", done: false, due: "2026-01-02" },
    { id: "b", body: "Call the team", done: true },
  ];
  await page.route("**/api/workspace", (r) =>
    r.fulfill({
      json: {
        user,
        lists: [
          {
            id: "demo",
            name: "Demo day",
            owner_id: user.id,
            people: [],
            tasks,
          },
        ],
      },
    }),
  );
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Demo day" })).toBeVisible();
}
for (const width of [320, 1280]) {
  test(
    "task controls fit and are labelled at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await fixture(page);
      await page.getByRole("button", { name: /^Done 1/ }).press("Enter");
      await expect(page.getByRole("checkbox")).toHaveCount(1);
      await page
        .getByRole("button", { name: "Call the team", exact: true })
        .press("Enter");
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.getByRole("button", { name: /^All 2/ }).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
    },
  );
}
