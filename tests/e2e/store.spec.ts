import { test, expect, type Page } from "@playwright/test";

const PASSWORD = process.env.DEMO_PASSWORD ?? "mealkit-demo";

async function login(page: Page, email: string, next = "/account") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL(`**${next}*`);
}

test("menu lists this week's kits", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "This week's menu" })).toBeVisible();
  await expect(page.locator(".card")).toHaveCount(8);
});

test("signed-out visitors are sent to log in", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?next=%2Fadmin/);
});

test("customer logs in, checks out and sees the order at the server price", async ({ page }) => {
  await login(page, "ana@mealkit.test");
  await page.goto("/product/lentil-dal");
  await page.getByRole("button", { name: "One more" }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Added to your cart.")).toBeVisible();

  // Tamper with the price in the browser, like a curious customer would.
  await page.evaluate(() => {
    const cart = JSON.parse(localStorage.getItem("mealkit-cart") || "[]");
    cart.forEach((l: { price_cents: number }) => (l.price_cents = 1));
    localStorage.setItem("mealkit-cart", JSON.stringify(cart));
  });

  await page.goto("/checkout");
  await page.getByRole("button", { name: /^Pay/ }).click();
  await page.waitForURL(/\/account\?placed=\d+/);
  const id = new URL(page.url()).searchParams.get("placed");
  const row = page.getByRole("row", { name: new RegExp(`#${id}\\b`) });
  await expect(row).toContainText("2 × Red lentil dal");
  await expect(row).toContainText("£19.80"); // 2 × £9.90 from the database, not 2 × £0.01
});

test("customers see only their own orders and cannot open admin", async ({ page }) => {
  await login(page, "ben@mealkit.test");
  await expect(page.getByRole("cell", { name: /Smoky beef tacos/ })).toBeVisible();
  await expect(page.getByText("Red lentil dal")).toHaveCount(0);
  const res = await page.goto("/admin");
  expect(res?.status()).toBe(404);
});

test("staff can open the order book", async ({ page }) => {
  await login(page, "sam@mealkit.test", "/admin");
  await expect(page.getByRole("heading", { name: "Orders" })).toBeVisible();
  await expect(page.getByText("ben@mealkit.test").first()).toBeVisible();
});
