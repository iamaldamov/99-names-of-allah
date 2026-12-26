import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.QA_BASE_URL || 'http://127.0.0.1:4173/99-names-of-allah/';
const sizes = [
  { width: 320, height: 740 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const failures = [];

try {
  for (const size of sizes) {
    const page = await browser.newPage({
      viewport: size,
      deviceScaleFactor: 1,
      isMobile: size.width <= 430,
      hasTouch: size.width <= 430,
    });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.addInitScript(() => {
      if (localStorage.getItem('99-names-qa-initialized') === '1') return;
      localStorage.setItem('99-names-welcome-seen-v2', '1');
      localStorage.setItem('99-names-analytics-consent-v1', 'denied');
      localStorage.setItem('asma-ul-husna-progress', JSON.stringify([]));
      localStorage.setItem('99-names-learning-path-v1', JSON.stringify({ passedStages: [], bestScores: {} }));
      localStorage.setItem('99-names-qa-initialized', '1');
    });
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('.site-preloader').waitFor({ state: 'visible' });
    await page.locator('.learning-path').waitFor({ state: 'visible' });
    await page.locator('.site-preloader').waitFor({ state: 'hidden' });

    assert.equal(await page.locator('.path-map-stage').count(), 11, 'The map should show all 11 stages');
    assert.equal(await page.locator('.path-map-stage.is-current').count(), 1, 'Exactly one stage should be active');
    assert.equal(await page.locator('.path-map-stage.is-current').getAttribute('data-stage'), '1', 'The first stage should be active for a new learner');
    assert.equal(await page.locator('.path-map-stage.is-locked').count(), 10, 'Future stages should be visibly locked');
    assert.equal(await page.locator('.path-map-lessons .path-lesson').count(), 3, 'The active stage should contain three short lessons');
    assert.equal(await page.locator('.path-map-lessons .path-lesson:disabled').count(), 2, 'Only the first lesson should be available initially');
    assert.equal(await page.locator('.path-exam-modal, .path-exam-button').count(), 0, 'The compulsory stage exam should be removed');
    assert.equal(await page.locator('.hero-actions').count(), 0, 'The duplicate hero buttons should be removed');
    assert.equal(await page.locator('.catalog-detail').count(), 1, 'The full name catalogue should be grouped in Additional');
    assert.equal(await page.locator('.catalog-detail').getAttribute('open'), null, 'The full catalogue should stay out of the main game screen');
    assert.equal(await page.locator('.catalog-detail .name-row:visible').count(), 0, 'Names should not be scattered below the game path');

    const themeToggle = page.locator('.theme-toggle');
    await themeToggle.waitFor({ state: 'visible' });
    const themeBefore = (await page.locator('html').getAttribute('data-theme')) || 'light';
    const alternate = themeBefore === 'dark' ? 'light' : 'dark';
    await themeToggle.click();
    await page.waitForFunction(expected => document.documentElement.dataset.theme === expected, alternate);
    await themeToggle.click();
    await page.waitForFunction(expected => document.documentElement.dataset.theme === expected, themeBefore);

    const uiContracts = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const unnamedButtons = buttons.filter(button =>
        !(button.getAttribute('aria-label') || button.getAttribute('title') || button.textContent || '').trim()
      ).map(button => button.outerHTML.slice(0, 180));
      const anchors = Array.from(document.querySelectorAll('a'));
      const brokenAnchors = anchors.filter(anchor => {
        const href = anchor.getAttribute('href');
        if (!href || !href.trim() || href.trim() === '#') return true;
        if (href.startsWith('#')) return !document.getElementById(href.slice(1));
        try { new URL(href, window.location.href); return false; } catch { return true; }
      }).map(anchor => anchor.outerHTML.slice(0, 180));
      const unlabeledControls = Array.from(document.querySelectorAll('input:not([type="hidden"]), select, textarea'))
        .filter(control => !(control.labels && control.labels.length) && !control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby'))
        .map(control => control.outerHTML.slice(0, 180));
      return { unnamedButtons, brokenAnchors, unlabeledControls };
    });
    assert.deepEqual(uiContracts.unnamedButtons, [], 'Buttons without accessible names: ' + JSON.stringify(uiContracts.unnamedButtons));
    assert.deepEqual(uiContracts.brokenAnchors, [], 'Links without valid targets: ' + JSON.stringify(uiContracts.brokenAnchors));
    assert.deepEqual(uiContracts.unlabeledControls, [], 'Controls without accessible labels: ' + JSON.stringify(uiContracts.unlabeledControls));

    const layout = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
    assert.ok(layout.document <= layout.viewport + 1, 'Horizontal overflow at ' + size.width + 'px: ' + JSON.stringify(layout));
    assert.ok(layout.body <= layout.viewport + 1, 'Body overflow at ' + size.width + 'px: ' + JSON.stringify(layout));

    if (size.width === 390) {
      const lessonDialog = page.locator('.lesson-modal:not(.review-session-modal)');
      const learnLesson = async (lessonIndex, firstNameId) => {
        await page.locator('.path-map-lessons .path-lesson').nth(lessonIndex).click();
        await lessonDialog.waitFor({ state: 'visible' });
        await page.locator('.lesson-arabic').waitFor({ state: 'visible' });

        for (let index = 0; index < 3; index += 1) {
          const nameId = firstNameId + index;
          await page.locator('.lesson-modal .primary-button.full').click();
          await page.waitForFunction(id => JSON.parse(localStorage.getItem('asma-ul-husna-progress') || '[]').includes(id), nameId);
          if (index < 2) {
            await lessonDialog.dispatchEvent('pointerdown', { pointerType: 'touch', button: 0, clientX: 220, clientY: 300 });
            await lessonDialog.dispatchEvent('pointerup', { pointerType: 'touch', button: 0, clientX: 120, clientY: 300 });
            await page.waitForFunction(id => {
              const dialog = document.querySelector('.lesson-modal:not(.review-session-modal)');
              return dialog?.getAttribute('aria-label')?.includes('Имя ' + id + ' из 99');
            }, nameId + 1);
          }
        }
        await page.keyboard.press('Escape');
        await lessonDialog.waitFor({ state: 'hidden' });
      };

      await learnLesson(0, 1);
      const firstLessonState = await page.evaluate(() => ({
        progress: JSON.parse(localStorage.getItem('asma-ul-husna-progress') || '[]'),
        disabledLessons: Array.from(document.querySelectorAll('.path-map-lessons .path-lesson')).filter(button => button.disabled).length,
      }));
      console.log('After first lesson:', JSON.stringify(firstLessonState));
      assert.deepEqual(firstLessonState.progress.slice(0, 3), [1, 2, 3], 'The first lesson should save all three learned names');
      assert.equal(firstLessonState.disabledLessons, 1, 'Learning three names should unlock the second lesson');

      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('.path-map-stage.is-current').waitFor();
      assert.equal(await page.locator('.path-map-stage.is-current').getAttribute('data-stage'), '1', 'The first island remains active until all nine names are learned');
      assert.equal(await page.locator('.path-map-lessons .path-lesson:disabled').count(), 1, 'The next lesson should remain unlocked after reloading');

      await learnLesson(1, 4);
      assert.equal(await page.locator('.path-map-lessons .path-lesson:disabled').count(), 0, 'Learning six names should unlock the third lesson');
      await learnLesson(2, 7);
      await page.locator('.path-map-stage.is-current').waitFor();
      assert.equal(await page.locator('.path-map-stage.is-current').getAttribute('data-stage'), '2', 'Learning all nine names should unlock the next stage automatically');
      assert.equal(await page.locator('.path-map-stage.is-complete').count(), 1, 'The finished stage should receive a completion marker');

      await page.locator('.secondary-sections > summary').click();
      await page.locator('.catalog-detail > summary').click();
      await page.locator('.catalog-detail .name-search').waitFor({ state: 'visible' });
      assert.ok(await page.locator('.catalog-detail .name-row:visible').count() > 0, 'The optional catalogue should remain available');
      await page.locator('.catalog-detail > summary').click();
      await page.locator('.secondary-sections > summary').click();
    }

    if (size.width <= 768) {
      await page.locator('.language-select').selectOption('ar');
      await page.waitForFunction(() => document.documentElement.dir === 'rtl');
      const rtlLayout = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
      assert.ok(rtlLayout.document <= rtlLayout.viewport + 1, 'Arabic layout overflows at ' + size.width + 'px: ' + JSON.stringify(rtlLayout));
      assert.equal(await page.locator('.path-map-stage').count(), 11, 'The stage map should remain available in Arabic');
    }

    assert.deepEqual(pageErrors, [], 'Browser runtime errors at ' + size.width + 'px: ' + pageErrors.join('; '));
    console.log('Game-path QA passed: ' + size.width + 'x' + size.height);
    await page.close();
  }
} catch (error) {
  failures.push(error);
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures[0]);
  process.exitCode = 1;
}
