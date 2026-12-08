import { expect, test, type Page } from "@playwright/test";

const messages = {
  en: {
    direction: "ltr",
    customer: "Customer view",
    owner: "Owner view",
    salon: "Cedar & Steel",
    enter: "Enter demo workspace",
    times: "Available times",
    request: "Request appointment",
    pending: "Pending approval",
    approve: "Confirm appointment",
    confirmed: "Confirmed",
  },
  ar: {
    direction: "rtl",
    customer: "واجهة العميل",
    owner: "واجهة الإدارة",
    salon: "سيدر آند ستيل",
    enter: "الدخول إلى مساحة العرض",
    times: "الأوقات المتاحة",
    request: "طلب موعد",
    pending: "قيد الموافقة",
    approve: "تأكيد الموعد",
    confirmed: "مؤكد",
  },
} as const;

async function expectMobileFit(page: Page) {
  const sizes = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(sizes.content).toBeLessThanOrEqual(sizes.viewport);
}

for (const language of ["en", "ar"] as const) {
  test(`pilot request, owner approval and persistence in ${language}`, async ({ page }, info) => {
    const labels = messages[language];
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(process.env["MAWID_PILOT_TEST_PATH"] ?? "/mawid-pro/pilot", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByRole("button", { name: messages.en.enter })).toBeVisible({
      timeout: 20000,
    });
    if (language === "ar") await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("html")).toHaveAttribute("dir", labels.direction);
    await expect(page.getByRole("button", { name: labels.enter })).toBeVisible();
    await expectMobileFit(page);
    if (language === "en") {
      await page.setViewportSize({ width: 1280, height: 850 });
      await page.screenshot({ path: info.outputPath("owner-entry-en.png") });
      await page.setViewportSize({ width: 390, height: 844 });
    }

    await page.getByRole("link", { name: labels.customer }).click();
    await expect(page.getByRole("heading", { name: labels.salon, exact: true })).toBeVisible();
    const request = page.getByRole("button", { name: labels.request, exact: true });
    await expect(request).toBeDisabled();
    const firstTime = page.getByRole("group", { name: labels.times }).getByRole("button").first();
    await firstTime.click();
    await expect(request).toBeEnabled();
    await expectMobileFit(page);
    if (language === "en") {
      await page.screenshot({ path: info.outputPath("customer-booking-en.png"), fullPage: true });
    }
    await request.click();
    const customerBooking = page.getByRole("article");
    await expect(customerBooking).toHaveCount(1);
    await expect(customerBooking.getByText(labels.pending, { exact: true })).toBeVisible();

    await page.getByRole("link", { name: labels.owner }).click();
    await page.getByRole("button", { name: labels.enter }).click();
    const ownerBooking = page.getByRole("article", { name: "Nour Haddad", exact: true });
    await expectMobileFit(page);
    await ownerBooking.getByRole("button", { name: labels.approve }).click();
    await expect(ownerBooking).toHaveCount(0);

    await page.getByRole("link", { name: labels.customer }).click();
    await expect(customerBooking.getByText(labels.confirmed, { exact: true })).toBeVisible();
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("html")).toHaveAttribute("dir", labels.direction);
    await expect(customerBooking).toHaveCount(1);
    await expect(customerBooking.getByText(labels.confirmed, { exact: true })).toBeVisible();
    await expectMobileFit(page);
    if (language === "ar") {
      await customerBooking.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath("customer-confirmed-ar.png") });
    }
    expect(errors).toEqual([]);
  });
}
