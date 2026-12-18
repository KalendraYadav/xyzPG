import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const VIEWPORTS = [
  { name: "small-mobile", width: 320, height: 740 },
  { name: "std-mobile", width: 375, height: 812 },
  { name: "iphone-mobile", width: 390, height: 844 },
  { name: "large-mobile", width: 425, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop-sm", width: 1024, height: 768 },
  { name: "desktop-md", width: 1280, height: 800 },
  { name: "desktop-lg", width: 1440, height: 900 },
  { name: "desktop-xl", width: 1920, height: 1080 },
];

const ROUTES = ["/", "/about", "/explore", "/facilities", "/contact", "/blog", "/pg/maa-jagdamba-pg-1"];
const SHOT_DIR = process.env.PLAYWRIGHT_SHOT_DIR || "";

test.describe("Responsive & functional audit across 9 viewports", () => {
  for (const vp of VIEWPORTS) {
    test(`Viewport ${vp.width}x${vp.height} (${vp.name}) has no horizontal overflow or errors on all major routes`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const consoleErrors = [];
      const failedRequests = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("response", (res) => {
        if (res.status() >= 400 && !res.url().includes("favicon.ico")) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      });

      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: "load" });
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(overflow.scrollWidth, `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`).toBeLessThanOrEqual(overflow.innerWidth);

        // Verify eager visible images loaded properly
        const broken = await page.evaluate(() => {
          return [...document.querySelectorAll("img")]
            .filter((img) => {
              const r = img.getBoundingClientRect();
              const style = getComputedStyle(img);
              return style.display !== "none" && style.visibility !== "hidden" && r.width > 0 && r.top < window.innerHeight * 1.5 && !img.closest(".marquee-clone");
            })
            .filter((img) => img.complete && img.naturalWidth === 0)
            .map((img) => img.getAttribute("src"));
        });
        expect(broken, `Broken images on ${route} at ${vp.width}x${vp.height}`).toEqual([]);
      }

      // Check hero + DevCredit badge positioning & non-overlap on /
      await page.goto("/", { waitUntil: "load" });
      const heroCheck = await page.evaluate(() => {
        const badge = document.querySelector('[data-testid="dev-credit-badge"]');
        const controls = document.querySelector('[aria-label="Slide controls"]');
        const h1 = document.querySelector("h1");
        if (!badge || !controls || !h1) return { ok: false, reason: "missing element" };
        const br = badge.getBoundingClientRect();
        const cr = controls.getBoundingClientRect();
        const hr = h1.getBoundingClientRect();
        const overlapsControls = !(br.right <= cr.left || br.left >= cr.right || br.bottom <= cr.top || br.top >= cr.bottom);
        const overlapsH1 = !(br.right <= hr.left || br.left >= cr.right && false || br.left >= hr.right || br.bottom <= hr.top || br.top >= hr.bottom);
        return {
          ok: true,
          withinX: br.left >= 0 && br.right <= window.innerWidth,
          aboveFold: br.top < window.innerHeight,
          overlapsControls,
          overlapsH1,
        };
      });
      expect(heroCheck.ok).toBe(true);
      expect(heroCheck.withinX, `Badge out of viewport X at ${vp.width}`).toBe(true);
      expect(heroCheck.aboveFold, `Badge below fold at ${vp.width}x${vp.height}`).toBe(true);
      expect(heroCheck.overlapsControls, `Badge overlaps controls at ${vp.width}`).toBe(false);
      expect(heroCheck.overlapsH1, `Badge overlaps h1 at ${vp.width}`).toBe(false);

      // Capture screenshots at key breakpoints if requested
      if (SHOT_DIR && [320, 375, 768, 1440].includes(vp.width)) {
        fs.mkdirSync(SHOT_DIR, { recursive: true });
        await page.screenshot({ path: path.join(SHOT_DIR, `home-${vp.width}.png`), fullPage: false });
        await page.goto("/contact", { waitUntil: "load" });
        await page.screenshot({ path: path.join(SHOT_DIR, `contact-${vp.width}.png`), fullPage: true });
      }

      expect(consoleErrors, `Console errors at ${vp.width}x${vp.height}`).toEqual([]);
      expect(failedRequests, `Failed requests at ${vp.width}x${vp.height}`).toEqual([]);
    });
  }

  test("Desktop & mobile navigation, hero carousel, explore filters, and contact form work", async ({ page }) => {
    // 1. Mobile navigation drawer at 320x740
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/", { waitUntil: "load" });
    const menuBtn = page.getByRole("button", { name: "Menu" });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    const drawer = page.locator("#mobile-menu");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Facilities" })).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Contact" })).toBeVisible();
    await menuBtn.click();
    await expect(drawer).toBeHidden();

    // 2. Hero carousel controls at 1440x900
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await expect(page.getByText("01 / 04")).toBeVisible();
    await page.getByRole("button", { name: "Next room photo" }).click();
    await expect(page.getByText("02 / 04")).toBeVisible();
    await page.getByRole("button", { name: "Previous room photo" }).click();
    await expect(page.getByText("01 / 04")).toBeVisible();

    // Verify single-line desktop nav links
    const navWrap = await page.evaluate(() => {
      const links = [...document.querySelectorAll('header nav[aria-label="Main"] a')];
      const tops = links.map((a) => Math.round(a.getBoundingClientRect().top));
      return Math.max(...tops) - Math.min(...tops);
    });
    expect(navWrap).toBeLessThanOrEqual(16);

    // 3. Explore filters & mobile filter sheet
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/explore", { waitUntil: "load" });
    await page.getByRole("button", { name: /Filters/ }).click();
    await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible();
    await page.getByRole("button", { name: "Girls", exact: true }).click();
    await page.getByRole("button", { name: /Show \d+ result/ }).click();
    await expect(page.getByRole("status")).toContainText("1 PG found");

    // 4. Contact form validation & submission
    await page.goto("/contact", { waitUntil: "load" });
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Enter a 10-digit Indian mobile number.")).toBeVisible();
    await page.getByLabel("Name").fill("Aarav Mehta");
    await page.getByLabel("Mobile number").fill("9876543210");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByText(/Your enquiry has been received|temporarily unavailable/i)).toBeVisible();
  });

  test("SEO metadata, JSON-LD structured data, heading hierarchy, and prefers-reduced-motion work", async ({ page }) => {
    const titles = new Set();
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "load" });
      const seo = await page.evaluate(() => {
        const title = document.title.trim();
        const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
        const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute("content") || "";
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute("content") || "";
        const twitterCard = document.querySelector('meta[name="twitter:card"]')?.getAttribute("content") || "";
        const h1Count = document.querySelectorAll("h1").length;
        const jsonLdScripts = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
          JSON.parse(s.textContent || "{}");
          return true;
        });
        return { title, desc, canonical, ogTitle, ogImage, twitterCard, h1Count, jsonLdCount: jsonLdScripts.length };
      });
      expect(seo.title.length, `Missing title on ${route}`).toBeGreaterThan(10);
      expect(titles.has(seo.title), `Duplicate title on ${route}: ${seo.title}`).toBe(false);
      titles.add(seo.title);
      expect(seo.desc.length, `Missing description on ${route}`).toBeGreaterThan(40);
      expect(seo.canonical, `Missing canonical on ${route}`).toBeTruthy();
      expect(seo.ogTitle, `Missing og:title on ${route}`).toBeTruthy();
      expect(seo.ogImage, `Missing og:image on ${route}`).toBeTruthy();
      expect(seo.twitterCard, `Missing twitter:card on ${route}`).toBe("summary_large_image");
      expect(seo.h1Count, `Expected single h1 on ${route}`).toBe(1);
      expect(seo.jsonLdCount, `Missing JSON-LD on ${route}`).toBeGreaterThan(0);
    }

    // Verify prefers-reduced-motion disables marquee animations
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    const marqueeReduced = await page.evaluate(() => {
      const track = document.querySelector(".marquee-track");
      return track ? getComputedStyle(track).animationName : "";
    });
    expect(marqueeReduced).toBe("none");

    // Verify sitemap.xml and robots.txt
    const robots = await page.request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Sitemap:");
    const sitemap = await page.request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("/explore");
    expect(xml).toContain("/facilities");
    expect(xml).toContain("/contact");
  });
});
