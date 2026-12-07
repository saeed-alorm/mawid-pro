import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

const guidePath = process.env["MAWID_BRAND_TEST_PATH"] ?? "/mawid-pro/brand";

async function openGuide(page: Page, hash = "") {
  await page.goto(guidePath + hash, { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr", { timeout: 20000 });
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

test("the guide uses the preferred lettering, preserves the original and downloads both in either language", async ({
  page,
}) => {
  await openGuide(page, "#arabic-study");
  const study = page.locator("#arabic-study");
  await expect(study.getByRole("heading").first()).toBeInViewport();
  const studyLink = page.locator('nav a[href="#arabic-study"]');
  await expect(studyLink).toHaveAccessibleName(/.+/);
  await studyLink.click();
  await expect(page).toHaveURL(/#arabic-study$/);

  const canonical = page.locator('#identity a[download="bwaqto-arabic.svg"]');
  const original = study.locator('a[download="bwaqto-arabic-original.svg"]');
  const candidate = study.locator('a[download="bwaqto-arabic-flow-study.svg"]');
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
  expect(await downloadSvg(page, canonical)).toBe(expectedCandidate);
  await expect(page.locator(".bgx-cover-marks img").first()).toHaveAttribute(
    "src",
    (await canonical.getAttribute("href"))!,
  );
  expect(expectedCandidate).not.toEqual(expectedOriginal);
  const artwork = await page.context().newPage();
  await artwork.setContent(expectedCandidate);
  for (const width of [83, 300]) {
    const gaps = await artwork.locator("svg").evaluate((element, previewWidth) => {
      const svg = element as SVGSVGElement;
      svg.style.width = previewWidth + "px";
      svg.style.height = "auto";
      const bounds = svg.getBoundingClientRect();
      // Compare the three letter bodies along their shared midline, above the returning waaw tail.
      const midline = bounds.y + bounds.height * (32 / 72);
      const ink = (id: string) => {
        const path = svg.querySelector<SVGPathElement>("#" + id + " > path")!;
        const toLocal = path.getScreenCTM()!.inverse();
        const xs: number[] = [];
        for (let x = bounds.left; x < bounds.right; x += 0.25) {
          if (path.isPointInFill(new DOMPoint(x, midline).matrixTransform(toLocal))) xs.push(x);
        }
        return { left: Math.min(...xs), right: Math.max(...xs) };
      };
      const baa = ink("baa");
      const waw = ink("initial-waw");
      const qaf = ink("joined-qaf-taa-waw");
      return { baaWaw: baa.left - waw.right, wawQaf: waw.left - qaf.right };
    }, width);
    expect(gaps.wawQaf).toBeGreaterThan(0);
    expect(gaps.baaWaw).toBeGreaterThan(gaps.wawQaf + 1);
  }
  await artwork.close();

  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await expect(page.locator("main")).toHaveAttribute("dir", "rtl");
  await expect(studyLink).toHaveAccessibleName(/[\u0600-\u06ff]/);
  await expect(page.locator(".bgx-brand img").last()).toHaveAttribute(
    "src",
    (await canonical.getAttribute("href"))!,
  );
  await studyLink.click();
  await expect(study.getByRole("heading").first()).toHaveText(/[\u0600-\u06ff]/);
  await expect(study.locator('a[download="bwaqto-arabic-flow-study.svg"]')).toHaveAccessibleName(
    /[\u0600-\u06ff]/,
  );
});

test("the visible preview loops by itself, keeps five letters fixed, and can be paused and resumed", async ({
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

  async function watchTwoCycles() {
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
        if (frames.length === 8) observer.disconnect();
      });
      observer.observe(word, { attributes: true, attributeFilter: ["data-phase"] });
      return frames;
    });
    await page.locator('nav a[href="#motion"]').click();
    await expect
      .poll(() => history.evaluate((frames) => frames.length), { timeout: 15000 })
      .toBe(8);
    const frames = await history.jsonValue();
    await history.dispose();
    expect(frames.map((frame) => frame.phase)).toEqual([
      "to-two",
      "2",
      "to-q",
      "q",
      "to-two",
      "2",
      "to-q",
      "q",
    ]);
    for (const index of [0, 4]) {
      expect(frames[index].outgoing).toBe("glyph-q");
      expect(frames[index].incoming).toBe("glyph-2");
      expect(frames[index + 2].outgoing).toBe("glyph-2");
      expect(frames[index + 2].incoming).toBe("glyph-q");
    }
    const positions = frames[1].letters;
    expect(positions.map((letter) => letter.glyph)).toEqual([
      "glyph-b",
      "glyph-w",
      "glyph-a",
      "glyph-t",
      "glyph-o",
    ]);
    expect(positions.every((letter) => letter.width > 0)).toBe(true);
    for (const frame of frames) expect(frame.letters).toEqual(positions);
  }
  await watchTwoCycles();
  await expect(page).toHaveURL(/#motion$/);
  const motion = page.locator("#motion");
  const pause = motion.getByRole("button", { name: "Pause motion", exact: true });
  await pause.click();
  const resume = motion.getByRole("button", { name: "Resume motion", exact: true });
  await expect(resume).toBeVisible();
  await expect(stage).toHaveAttribute("data-phase", /^(q|2)$/);
  const hold = await stage.getAttribute("data-phase");
  const stayedStill = await stage.evaluate(
    (word) =>
      new Promise<boolean>((resolve) => {
        const observer = new MutationObserver(() => {
          observer.disconnect();
          resolve(false);
        });
        observer.observe(word, { attributes: true, attributeFilter: ["data-phase"] });
        setTimeout(() => {
          observer.disconnect();
          resolve(true);
        }, 1800);
      }),
  );
  expect(stayedStill).toBe(true);
  await resume.click();
  await expect(stage).not.toHaveAttribute("data-phase", hold!, { timeout: 5000 });
  await expect(pause).toBeVisible();

  await page.getByRole("button", { name: "العربية", exact: true }).click();
  await page.locator('nav a[href="#motion"]').click();
  await motion.getByRole("button", { name: "إيقاف الحركة مؤقتًا", exact: true }).click();
  await expect(stage).toHaveAttribute("data-phase", /^(q|2)$/);
  await motion.getByRole("button", { name: "استئناف الحركة", exact: true }).click();
  await expect(
    motion.getByRole("button", { name: "إيقاف الحركة مؤقتًا", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "فتح العرض", exact: true }).click();
  const owner = page.locator(".pilot-owner");
  const compact = owner.locator(".brand-split-flap--compact .flap-word");
  await owner.getByRole("button", { name: "إيقاف الحركة مؤقتًا", exact: true }).click();
  await expect(compact).toHaveAttribute("data-phase", /^(q|2)$/);
  const ownerHold = await compact.getAttribute("data-phase");
  await owner.getByRole("button", { name: "استئناف الحركة", exact: true }).click();
  await expect(compact).not.toHaveAttribute("data-phase", ownerHold!, { timeout: 5000 });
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
  await expect(page.locator(".po-welcome-motion")).toBeHidden();
  await page.getByRole("button", { name: "الدخول إلى مساحة العرض", exact: true }).click();
  await expect(welcome).toHaveCount(0);
});
