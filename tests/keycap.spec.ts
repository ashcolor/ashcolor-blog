import { test, expect } from "@playwright/test";

test("キーキャップ一覧の絞り込み", async ({ page }) => {
    await page.goto("./blog/gadget/keycap-buy");

    const region = page.getByRole("region", {
        name: "Amazonで購入できるオススメのキーキャップ一覧",
    });
    const rows = region.locator("tbody tr");
    const status = page.getByRole("status").filter({ hasText: "件中" });
    await expect(rows).toHaveCount(63);

    // hydration 前の操作は反映されないため、反映されるまで選び直す
    await expect(async () => {
        await page.getByLabel("メーカー").selectOption("");
        await page.getByLabel("メーカー").selectOption("HYSSP");
        await expect(rows).toHaveCount(5, { timeout: 1000 });
    }).toPass();

    await page.getByLabel("形状").selectOption("Cherry");
    await expect(rows).toHaveCount(3);
    await expect(status).toHaveText("63件中 3件");

    await page.getByLabel("印字方式").selectOption("ダブルショット");
    await expect(page.getByText("条件に合うキーキャップが見つかりませんでした")).toBeVisible();

    await page.getByRole("button", { name: "条件をリセット" }).click();
    await page.getByLabel("キー数（以上）").fill("200");
    await expect(rows).toHaveCount(3);

    await page.getByRole("button", { name: "条件をリセット" }).click();
    await expect(rows).toHaveCount(63);
});
