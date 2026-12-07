import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

const guidePath = process.env["MAWID_BRAND_TEST_PATH"] ?? "/mawid-pro/brand";

async function openGuide(page: Page, hash = "") {
  await page.goto(guidePath + hash, { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Brand guide", exact: true })).toBeVisible({
    timeout: 20000,
  });
}

async function downloadSvg(page: Page, link: Locator) {
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  const localPath = await download.path();
  expect(localPath).toBeTruthy();
  return (await readFile(localPath!, "utf8")).replaceAll("\r\n", "\n").trim();
}

test("the lettering study links the original and the distinct review artwork in both languages", async ({
  page,
}) => {
  await openGuide(page, "#arabic-study");
  const study = page.locator("#arabic-study");
  await expect(study.getByRole("heading").first()).toBeInViewport();
  const studyLink = page.locator('nav a[href="#arabic-study"]');
  await expect(studyLink).toHaveAccessibleName(/.+/);
  await studyLink.click();
  await expect(page).toHaveURL(/#arabic-study$/);

  const original = page.locator('#identity a[download="bwaqto-arabic.svg"]');
  const candidate = study.getByRole("link", { name: "Download the refined SVG" });
  const samples = study.locator("figure");
  await expect(samples).toHaveCount(2);
  for (const [index, link] of [original, candidate].entries()) {
    const source = await link.getAttribute("href");
    const display = samples.nth(index).getByRole("img", { name: "بِ وقتو", exact: true });
    const header = samples.nth(index).locator('img[width="83"]');
    await expect(display).toHaveAttribute("src", source!);
    await expect(header).toHaveAttribute("src", source!);
    await expect
      .poll(() => display.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
        timeout: 15000,
      })
      .toBeGreaterThan(0);
  }
  const [expectedOriginal, expectedCandidate] = await Promise.all(
    ["arabic.svg", "arabic-flow-study.svg"].map(async (name) =>
      (await readFile("src/assets/bwaqto/" + name, "utf8")).replaceAll("\r\n", "\n").trim(),
    ),
  );
  expect(await downloadSvg(page, original)).toBe(expectedOriginal);
  expect(await downloadSvg(page, candidate)).toBe(expectedCandidate);
  expect(expectedCandidate).not.toEqual(expectedOriginal);

  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await expect(page.locator("main")).toHaveAttribute("dir", "rtl");
  await expect(studyLink).toHaveAccessibleName(/[\u0600-\u06ff]/);
  await studyLink.click();
  await expect(study.getByRole("heading").first()).toHaveText(/[\u0600-\u06ff]/);
  await expect(study.locator('a[download="bwaqto-arabic-flow-study.svg"]')).toHaveAccessibleName(
    /[\u0600-\u06ff]/,
  );
});

test("the visible preview flips only q to 2 and returns to q, including on replay", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openGuide(page);
  const stage = page.locator("#motion").getByRole("img", { name: "bwaqto", exact: true });
  await expect(stage).toHaveAttribute("data-phase", "q");
  await expect
    .poll(
      () =>
        stage
          .locator(".flap-fixed use")
          .first()
          .evaluate((node) => node.getBoundingClientRect().width),
      { timeout: 15000 },
    )
    .toBeGreaterThan(0);

  async function observeFlip(startFlip: () => Promise<void>) {
    const history = await stage.evaluateHandle((word) => {
      const capture = () => ({
        phase: word.getAttribute("data-phase"),
        outgoing: word.querySelector(".flap-falling use")?.getAttribute("href")?.split("#").pop(),
        incoming: word.querySelector(".flap-landing use")?.getAttribute("href")?.split("#").pop(),
        letters: Array.from(word.querySelectorAll(".flap-fixed use"), (letter) => {
          const box = letter.getBoundingClientRect();
          return {
            glyph: letter.getAttribute("href")?.split("#").pop(),
            width: box.width,
            x: box.x,
          };
        }),
      });
      const frames: ReturnType<typeof capture>[] = [];
      const observer = new MutationObserver(() => {
        const frame = capture();
        frames.push(frame);
        if (frame.phase === "q") observer.disconnect();
      });
      observer.observe(word, { attributes: true, attributeFilter: ["data-phase"] });
      return frames;
    });
    await startFlip();
    await expect
      .poll(() => history.evaluate((frames) => frames.length), { timeout: 15000 })
      .toBe(4);
    const frames = await history.jsonValue();
    await history.dispose();
    expect(frames.map((frame) => frame.phase)).toEqual(["to-two", "2", "to-q", "q"]);
    expect(frames[0].outgoing).toBe("glyph-q");
    expect(frames[0].incoming).toBe("glyph-2");
    expect(frames[2].outgoing).toBe("glyph-2");
    expect(frames[2].incoming).toBe("glyph-q");
    const positions = frames[1].letters;
    expect(positions.map((letter) => letter.glyph)).toEqual([
      "glyph-b",
      "glyph-w",
      "glyph-a",
      "glyph-t",
      "glyph-o",
    ]);
    expect(positions.every((letter) => letter.width > 0)).toBe(true);
    expect(frames[3].letters).toEqual(positions);
  }
  await observeFlip(() => page.locator('nav a[href="#motion"]').click());
  await expect(page).toHaveURL(/#motion$/);
  await expect(stage).toBeInViewport();
  await observeFlip(() => page.getByRole("button", { name: "Replay flip" }).click());
  await expect(stage.locator(".flap-falling, .flap-landing")).toHaveCount(0);
});

test("the Arabic motion link provides static spelling controls under reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openGuide(page, "#motion");
  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await page.getByRole("link", { name: "اللوح القلّاب", exact: true }).click();
  await expect(page).toHaveURL(/#motion$/);
  const motion = page.locator("#motion");
  const word = motion.getByRole("img");
  await expect(word).toHaveAttribute("dir", "ltr");
  await expect(word).toHaveAttribute("data-phase", "q");
  await expect(word).toHaveAccessibleName("bwaqto");
  await expect(motion.getByRole("checkbox")).toHaveCount(0);
  await motion.getByRole("button", { name: /bwa2to/ }).click();
  await expect(word).toHaveAttribute("data-phase", "2");
  await expect(word).toHaveAccessibleName("bwa2to");
  await expect(word.locator(".flap-falling, .flap-landing")).toHaveCount(0);
  await motion.getByRole("button", { name: /bwaqto/ }).click();
  await expect(word).toHaveAttribute("data-phase", "q");
  await expect(word).toHaveAccessibleName("bwaqto");

  await page.getByRole("link", { name: "فتح العرض", exact: true }).click();
  const welcome = page.locator(".brand-split-flap--compact");
  await expect(welcome.locator(".flap-word")).toHaveAttribute("data-phase", "q");
  await expect(welcome.locator("button, input")).toHaveCount(0);
  await page.getByRole("button", { name: "الدخول إلى مساحة العرض", exact: true }).click();
  await expect(welcome).toHaveCount(0);
});
