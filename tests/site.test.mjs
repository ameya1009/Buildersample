import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const mainJs = fs.readFileSync(path.join(rootDir, "js", "main.js"), "utf8");
const walkthroughJs = fs.readFileSync(path.join(rootDir, "js", "walkthrough.js"), "utf8");
const particlesJs = fs.readFileSync(path.join(rootDir, "js", "particles.js"), "utf8");

test("all local CSS, JS, and CSS background image assets resolve to files on disk", () => {
  const localRefs = [];
  for (const match of html.matchAll(/<(?:link|script)\b[^>]*(?:href|src)="([^"]+)"/gi)) {
    const ref = match[1];
    if (!/^https?:\/\//i.test(ref) && !ref.startsWith("#")) {
      localRefs.push(ref);
    }
  }
  assert.ok(localRefs.includes("css/main.css"), "index.html must load css/main.css");
  assert.ok(localRefs.includes("js/particles.js"), "index.html must load js/particles.js");
  assert.ok(localRefs.includes("js/walkthrough.js"), "index.html must load js/walkthrough.js");
  assert.ok(localRefs.includes("js/main.js"), "index.html must load js/main.js");

  for (const ref of localRefs) {
    assert.equal(fs.existsSync(path.join(rootDir, ref)), true, `Missing asset in index.html: ${ref}`);
  }

  const cssDir = path.join(rootDir, "css");
  const cssFiles = fs.readdirSync(cssDir).filter((f) => f.endsWith(".css"));
  const imageRefs = new Set();
  for (const file of cssFiles) {
    const cssText = fs.readFileSync(path.join(cssDir, file), "utf8");
    for (const match of cssText.matchAll(/url\(['"]?([^'")]+)['"]?\)/gi)) {
      const ref = match[1];
      if (!ref.startsWith("data:") && !/^https?:\/\//i.test(ref)) {
        const resolved = path.resolve(cssDir, ref);
        imageRefs.add(resolved);
        assert.equal(fs.existsSync(resolved), true, `Missing CSS image asset ${ref} referenced in css/${file}`);
      }
    }
  }
  assert.ok(imageRefs.size >= 6, "Expected all 6 room/project PNG assets to be referenced in CSS");
});

test("required DOM IDs and classes queried by JS modules exist in index.html", () => {
  const requiredIds = [
    "hero-canvas",
    "tour",
    "enter-building",
    "room-lobby",
    "room-living",
    "room-kitchen",
    "room-bedroom",
    "room-bathroom",
    "room-rooftop",
    "contact-form",
    "form-success",
  ];
  for (const id of requiredIds) {
    assert.match(html, new RegExp(`id="${id}"`), `index.html missing id="${id}"`);
  }

  const requiredClasses = [
    "loader",
    "loader-bar",
    "loader-percent",
    "navbar",
    "hamburger",
    "nav-links",
    "filter-tab",
    "proj-card",
    "contact-form",
    "form-success",
    "form-btn",
    "testimonial-track",
    "testimonial-card",
    "testimonial-prev",
    "testimonial-next",
    "testimonial-dot",
    "room-scene",
    "room-nav-btn",
    "room-indicator",
    "tour-progress",
  ];
  for (const cls of requiredClasses) {
    assert.match(html, new RegExp(`class="[^"]*\\b${cls}\\b`), `index.html missing class "${cls}"`);
  }
});

test("portfolio filter tabs match project card categories and filter cards at runtime", () => {
  const filters = [...html.matchAll(/class="filter-tab[^"]*"[^>]*data-filter="([^"]+)"/g)].map((m) => m[1]);
  const cardCats = [...html.matchAll(/class="proj-card[^"]*"[^>]*data-cat="([^"]+)"/g)].map((m) => m[1]);

  assert.deepEqual(filters, ["all", "residential", "commercial", "interior", "luxury"]);
  assert.equal(cardCats.length, 6);
  for (const filter of filters) {
    if (filter === "all") continue;
    assert.ok(cardCats.includes(filter), `No project card matches filter tab "${filter}"`);
  }

  function makeNode(tag, dataset = {}, classes = []) {
    const listeners = new Map();
    const classSet = new Set(classes);
    return {
      tag,
      dataset: { ...dataset },
      style: {},
      textContent: "",
      disabled: false,
      children: [],
      offsetTop: 0,
      offsetHeight: 100,
      classList: {
        add(c) { classSet.add(c); },
        remove(c) { classSet.delete(c); },
        contains(c) { return classSet.has(c); },
        toggle(c, force) {
          if (force === undefined) {
            if (classSet.has(c)) { classSet.delete(c); return false; }
            classSet.add(c); return true;
          }
          if (force) classSet.add(c); else classSet.delete(c);
          return force;
        },
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      dispatch(type, event = {}) {
        for (const fn of listeners.get(type) ?? []) fn(event);
      },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      appendChild(child) { this.children.push(child); },
      cloneNode() { return makeNode(tag, dataset, [...classSet]); },
      scrollIntoView() {},
    };
  }

  const tabs = filters.map((f, idx) => makeNode("button", { filter: f }, idx === 0 ? ["filter-tab", "active"] : ["filter-tab"]));
  const cards = cardCats.map((c) => makeNode("div", { cat: c }, ["proj-card"]));
  const timeouts = [];
  const rafQueue = [];
  const domContentLoaded = [];

  const sandbox = {
    document: {
      body: { style: {}, appendChild() {} },
      addEventListener(type, fn) { if (type === "DOMContentLoaded") domContentLoaded.push(fn); },
      getElementById() { return null; },
      querySelector() { return null; },
      querySelectorAll(sel) {
        if (sel === ".filter-tab") return tabs;
        if (sel === ".proj-card") return cards;
        return [];
      },
      createElement(tag) { return makeNode(tag); },
    },
    window: {
      scrollY: 0,
      innerHeight: 900,
      matchMedia: () => ({ matches: true }),
      addEventListener() {},
    },
    requestAnimationFrame(fn) { rafQueue.push(fn); },
    setInterval() { return 1; },
    setTimeout(fn) { timeouts.push(fn); return timeouts.length; },
    clearInterval() {},
  };
  vm.runInNewContext(mainJs, sandbox, { filename: "js/main.js" });
  for (const fn of domContentLoaded) fn();

  // Click 'commercial' tab (index 2)
  tabs[2].dispatch("click");
  while (rafQueue.length > 0) rafQueue.shift()();
  for (const fn of timeouts) fn();

  const visibleCount = cards.filter((c) => c.style.display !== "none").length;
  const commercialCount = cardCats.filter((c) => c === "commercial").length;
  assert.equal(visibleCount, commercialCount);
  assert.equal(tabs[2].classList.contains("active"), true);
  assert.equal(tabs[0].classList.contains("active"), false);
});

test("RoomWalkthrough, Testimonials carousel, and Contact form runtime behaviors work", () => {
  function makeNode(classes = [], dataset = {}) {
    const listeners = new Map();
    const classSet = new Set(classes);
    return {
      dataset: { ...dataset },
      style: {},
      textContent: "",
      disabled: false,
      classList: {
        add(c) { classSet.add(c); },
        remove(c) { classSet.delete(c); },
        contains(c) { return classSet.has(c); },
        toggle(c, force) {
          if (force === undefined) {
            if (classSet.has(c)) { classSet.delete(c); return false; }
            classSet.add(c); return true;
          }
          if (force) classSet.add(c); else classSet.delete(c);
          return force;
        },
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      dispatch(type, event = {}) {
        for (const fn of listeners.get(type) ?? []) fn(event);
      },
      scrollIntoView() {},
      querySelector(sel) {
        if (sel === ".form-btn") return submitBtn;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === ".testimonial-card") return testimonialCards;
        return [];
      },
    };
  }

  const scenes = Array.from({ length: 6 }, (_, i) => makeNode(["room-scene"], { state: "entering", idx: String(i) }));
  const navBtns = Array.from({ length: 6 }, (_, i) => makeNode(["room-nav-btn"], { roomIdx: String(i) }));
  const indicators = Array.from({ length: 6 }, (_, i) => makeNode(["room-indicator"], { idx: String(i) }));
  const progress = makeNode(["tour-progress"]);
  const form = makeNode(["contact-form"]);
  const formSuccess = makeNode(["form-success"]);
  const submitBtn = makeNode(["form-btn"]);
  const testimonialCards = [makeNode(["testimonial-card"]), makeNode(["testimonial-card"]), makeNode(["testimonial-card"])];
  const testimonialTrack = makeNode(["testimonial-track"]);
  const prevBtn = makeNode(["testimonial-prev"]);
  const nextBtn = makeNode(["testimonial-next"]);
  const dots = [makeNode(["testimonial-dot", "active"]), makeNode(["testimonial-dot"]), makeNode(["testimonial-dot"])];
  const timeouts = [];
  const domContentLoaded = [];

  const sandbox = {
    IntersectionObserver: class {
      observe() {}
    },
    document: {
      body: { style: {}, appendChild() {} },
      addEventListener(type, fn) { if (type === "DOMContentLoaded") domContentLoaded.push(fn); },
      getElementById() { return null; },
      querySelector(sel) {
        if (sel === ".tour-progress") return progress;
        if (sel === ".contact-form") return form;
        if (sel === ".form-success") return formSuccess;
        if (sel === ".testimonial-track") return testimonialTrack;
        if (sel === ".testimonial-prev") return prevBtn;
        if (sel === ".testimonial-next") return nextBtn;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === ".room-scene") return scenes;
        if (sel === ".room-nav-btn") return navBtns;
        if (sel === ".room-indicator") return indicators;
        if (sel === ".testimonial-dot") return dots;
        return [];
      },
      createElement() { return makeNode(); },
    },
    window: {
      scrollY: 0,
      innerHeight: 900,
      matchMedia: () => ({ matches: true }),
      addEventListener() {},
    },
    performance: { now: () => 0 },
    requestAnimationFrame() {},
    setInterval() { return 1; },
    setTimeout(fn) { timeouts.push(fn); return timeouts.length; },
    clearInterval() {},
  };
  sandbox.window.document = sandbox.document;

  vm.runInNewContext(particlesJs, sandbox, { filename: "js/particles.js" });
  vm.runInNewContext(walkthroughJs, sandbox, { filename: "js/walkthrough.js" });
  vm.runInNewContext(mainJs, sandbox, { filename: "js/main.js" });

  for (const fn of domContentLoaded) fn();

  // RoomWalkthrough transitions
  sandbox.window.tour.activateRoom(3);
  assert.equal(scenes[0].dataset.state, "exiting");
  assert.equal(scenes[3].dataset.state, "active");
  assert.equal(scenes[5].dataset.state, "entering");
  assert.equal(progress.style.width, "60%");
  assert.equal(navBtns[3].classList.contains("active"), true);
  assert.equal(indicators[3].classList.contains("active"), true);

  // Testimonials carousel wrap-around
  prevBtn.dispatch("click");
  assert.equal(testimonialTrack.style.transform, "translateX(-200%)");
  assert.equal(dots[2].classList.contains("active"), true);
  nextBtn.dispatch("click");
  assert.equal(testimonialTrack.style.transform, "translateX(-0%)");

  // Contact form submission
  let prevented = false;
  form.dispatch("submit", { preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(submitBtn.disabled, true);
  for (const fn of timeouts) fn();
  assert.equal(form.style.display, "none");
  assert.equal(formSuccess.classList.contains("show"), true);
});

test("accessibility landmarks, skip-link, labeled form controls, focus-visible, and reduced-motion rules exist", () => {
  const mainCss = fs.readFileSync(path.join(rootDir, "css", "main.css"), "utf8");
  const contactCss = fs.readFileSync(path.join(rootDir, "css", "contact.css"), "utf8");

  assert.match(html, /<main\b[^>]*id="main-content"/, "index.html must include <main id=\"main-content\">");
  assert.match(html, /<\/main>/, "index.html must close </main>");
  assert.match(
    html,
    /<a\b[^>]*class="skip-link"[^>]*href="#main-content"/,
    "index.html must include .skip-link pointing to #main-content",
  );

  const labelFors = new Set([...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map((m) => m[1]));
  const controls = [...html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)];
  assert.ok(controls.length >= 11, `Expected at least 11 form controls, found ${controls.length}`);

  const unlabeled = [];
  for (const [, tag, attrs] of controls) {
    const idMatch = attrs.match(/\bid="([^"]+)"/i);
    const ariaMatch = attrs.match(/\baria-label="([^"]+)"/i);
    const hasForLabel = Boolean(idMatch && labelFors.has(idMatch[1]));
    const hasAriaLabel = Boolean(ariaMatch && ariaMatch[1].trim().length > 0);
    if (!hasForLabel && !hasAriaLabel) {
      unlabeled.push(`<${tag}${attrs}>`);
    }
  }
  assert.equal(
    unlabeled.length,
    0,
    `Found ${unlabeled.length} unlabeled form control(s): ${unlabeled.join(", ")}`,
  );

  assert.match(mainCss, /\.skip-link\s*\{/, "css/main.css must define .skip-link styles");
  assert.match(mainCss, /\.skip-link:focus\s*\{/, "css/main.css must define .skip-link:focus styles");
  assert.match(mainCss, /:focus-visible\b[\s\S]*?outline:\s*2px\s+solid\s+var\(--gold\)/, "css/main.css must define :focus-visible focus ring styles");
  assert.doesNotMatch(
    contactCss,
    /\.interest-opt\s+input\s*\{\s*display:\s*none\s*;?\s*\}/,
    "css/contact.css must not hide .interest-opt input with display: none (breaks keyboard focus and accessibility tree)",
  );
  assert.match(
    contactCss,
    /\.interest-opt\s+input:focus-visible\s*\+\s*\.interest-box\s*\{[\s\S]*?outline:/,
    "css/contact.css must style :focus-visible ring on .interest-opt input + .interest-box",
  );
  assert.match(
    mainCss,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*animation-duration:\s*0\.01ms\s*!important;[\s\S]*animation-delay:\s*0s\s*!important;[\s\S]*transition-duration:\s*0\.01ms\s*!important;[\s\S]*transition-delay:\s*0s\s*!important;/,
    "css/main.css @media (prefers-reduced-motion: reduce) must suppress animation/transition durations and delays",
  );
});
