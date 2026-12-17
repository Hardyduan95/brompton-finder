const { chromium, webkit, devices } = require("playwright"),
  assert = require("node:assert/strict");
const url = process.env.URL_TEST || "http://127.0.0.1:8081/brompton-finder/";
async function run(type, path, device) {
  const browser = await type.launch({ executablePath: path });
  try {
    const page = await browser.newPage(device);
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    assert.equal((await page.goto(url)).status(), 200);
    const click = (s) => page.locator(s).first().click();
    const next = () => click("form .primary");
    await next();
    assert.match(await page.innerText("#msg"), /选择/);
    for (let i = 0; i < 31; i++) {
      assert.match(await page.innerText(".row"), new RegExp(i + 1 + " / 31"));
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (i === 5) {
        await click("#prev");
        await page.locator("label").nth(2).click();
        await next();
        await page.reload();
        await click("#prev");
        assert(await page.locator("input").nth(2).isChecked());
        await next();
      }
      if (i < 26)
        await page
          .locator("label")
          .nth(i === 13 ? 1 : 0)
          .click();
      else if (i < 29) await page.fill("input", ["168", "78", "55"][i - 26]);
      else if (i === 29) {
        for (let j = 0; j < 3; j++) await page.locator(".rank").nth(j).click();
      } else await page.fill("textarea", "<test> 试骑");
      await next();
    }
    assert.equal(await page.locator("article").count(), 3);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert(
      await page.evaluate(async () => {
        for (const b of bikes) {
          const img = new Image();
          img.src = b.image;
          await img.decode();
        }
        return true;
      }),
    );
    const results = await page.evaluate(() => {
      const original = a.slice();
      return [
        { 5: 2, 6: 0, 7: 0, 24: 2, 29: [0, 1, 5] },
        { 23: 0, 24: 0, 29: [7, 9, 3] },
        { 2: 2, 11: 2, 12: 2, 29: [2, 4, 6] },
        { 13: 3 },
        { 13: 0 },
      ].map((opts) => {
        a = Object.assign(original.slice(), opts);
        const { rows, budget } = match();
        a = original;
        return [
          rows[0].line,
          rows[0].kg,
          rows.some((x) => x.price <= budget),
          rows.every(
            (x) => Number.isFinite(x.score) && x.score >= 0 && x.score <= 100,
          ),
          rows.every((x) => x.electric),
          rows.every((x) => !x.electric),
        ];
      });
    });
    console.log(path, results);
    assert(
      results.every((r) => r[3]) &&
        results[0][1] < 9 &&
        results[1][2] &&
        results[2][0] === "G" &&
        results[3][4] &&
        results[4][5],
    );
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      click("#txt"),
    ]);
    const txt = require("fs")
      .readFileSync(await dl.path(), "utf8")
      .replace(/^\uFEFF/, "");
    assert(txt.includes("<test> 试骑"));
    if (type === chromium) {
      await page
        .context()
        .grantPermissions(["clipboard-read", "clipboard-write"]);
      await click("#copy");
      await page.getByText("已复制完整报告").waitFor();
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        txt,
      );
    }
    await page.evaluate(() =>
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (d) => (window.sent = d.text),
      }),
    );
    await click("#share");
    assert.equal(await page.evaluate(() => window.sent), txt);
    for (const action of ["share", "copy"]) {
      await page.evaluate(() => {
        Object.defineProperty(navigator, "share", {
          configurable: true,
          value: undefined,
        });
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: undefined,
        });
      });
      await click("#" + action);
      assert.equal(await page.inputValue("#manual"), txt);
    }
    await click("#edit");
    await page.locator("label").last().click();
    await next();
    assert.match(await page.innerText(".row"), /2 \/ 31/);
    await click("#recalc");
    assert.match(await page.textContent("pre"), /周末去郊外/);
    await click("#reset");
    await click("dialog .primary");
    await page.waitForSelector(".row");
    assert.deepEqual(errors, []);
    console.log("PASS", path, device?.viewport);
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const spec of [
    [chromium, process.env.CHROME],
    [chromium, process.env.CHROMIUM, devices["Pixel 5"]],
    [webkit, process.env.WK, devices["iPhone 13"]],
  ]) {
    try {
      await run(...spec);
    } catch (e) {
      console.error(e);
      process.exitCode = 1;
    }
  }
})();
