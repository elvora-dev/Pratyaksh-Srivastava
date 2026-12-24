import { test, expect } from "@playwright/test";
import projects from "../src/projects.json" with { type: "json" };

const routes = [
  ["", "AI & ML"], ["about", "About"], ["work", "Work"], ["contact", "Contact"],
  ...projects.map(p => ["work/" + p.slug, p.title]),
  ["missing/page", "Page not found"],
];

for (const [path, title] of routes) {
  test("direct visit to /" + path, async ({ page, request, baseURL }) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const missing = title === "Page not found";
    const response = await page.goto(path || "./");
    expect(response.status()).toBe(missing ? 404 : 200);
    await expect(page).toHaveTitle(title + " — Pratyaksh Srivastava");
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => {
        img.loading = "eager";
        return img.decode();
      }));
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const links = await page.locator("a[href]").evaluateAll(nodes => [...new Set(nodes.map(n => n.href))]);
    for (const link of links) {
      if (new URL(link).origin !== new URL(baseURL).origin || new URL(link).hash) continue;
      expect(link).toContain(baseURL);
      const target = await request.get(link);
      expect(target.ok(), link).toBe(true);
      if (link.endsWith(".pdf")) expect((await target.body()).subarray(0, 5).toString()).toBe("%PDF-");
    }
    expect(errors).toEqual([]);
  });
}

test("navigate from home through the project archive", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "VIEW WORK", exact: true }).click();
  await expect(page).toHaveTitle(/^Work —/);
  await page.locator(".cardimage").first().click();
  for (const [index, project] of projects.entries()) {
    await expect(page.locator("h1")).toHaveText(project.title);
    if (index < projects.length - 1) await page.locator(".next-project").click();
  }
  await page.locator(".all-projects").click();
  await expect(page).toHaveTitle(/^Work —/);
});

test("mobile menu supports keyboard dismissal and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("work/");
  const menu = page.locator(".menubtn");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.locator("#mobile-navigation").getByRole("link", { name: /Contact/i }).click();
  await expect(page).toHaveTitle(/^Contact —/);
  await expect(page.locator(".email")).toHaveAttribute("href", /^mailto:.+@.+/);
});
