import { mkdir } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { test, expect, openCatalogDraft } from '../fixtures/test';
import { COLOR_SCHEME_STORAGE_KEY } from '../../src/theme/colorSchemeStore';

const ARTIFACT_DIR = '/opt/cursor/artifacts';

async function captureNamed(page: Page, name: string, fullPage = true) {
  await mkdir(ARTIFACT_DIR, { recursive: true });
  await page.screenshot({
    path: `${ARTIFACT_DIR}/${name}.png`,
    fullPage,
    animations: 'disabled',
  });
}

async function captureLightAndDark(page: Page, baseName: string, fullPage = true) {
  await captureNamed(page, `${baseName}_light`, fullPage);
  await page.getByRole('button', { name: /switch to dark mode/i }).click();
  await expect(page.getByRole('button', { name: /switch to light mode/i })).toBeVisible();
  await captureNamed(page, `${baseName}_dark`, fullPage);
  await page.getByRole('button', { name: /switch to light mode/i }).click();
}

test.describe('Weapon type and skill weapon variants', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, 'light');
    }, COLOR_SCHEME_STORAGE_KEY);
  });

  test('shows weaponType on the item editor in light and dark', async ({ page }) => {
    await openCatalogDraft(page, {
      section: 'Items',
      versionLabel: /Items Version/,
      optionName: /v1/,
      publishedName: 'Iron Shard',
    });

    await page.getByText('Iron Shard').click();
    await expect(page.getByRole('heading', { name: 'Item Editor' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Weapon Type' })).toHaveText('None');
    await captureLightAndDark(page, 'item_editor_weapon_type');
  });

  test('shows Weapon variants on the skill editor in light and dark', async ({ page }) => {
    await openCatalogDraft(page, {
      section: 'Skills',
      versionLabel: /Skills Version/,
      optionName: /v1/,
      publishedName: 'Cleaving Strike',
    });

    await page.getByText('Cleaving Strike').click();
    await expect(page.getByRole('heading', { name: 'Skill Editor' })).toBeVisible();
    await page.getByRole('button', { name: 'Weapon variants' }).click();
    await page.getByRole('checkbox', { name: 'Enable one-handed variant' }).check();
    await expect(page.getByRole('textbox', { name: 'Animation Key' })).toBeVisible();
    const variantsSection = page
      .locator('.MuiAccordion-root')
      .filter({ has: page.getByRole('button', { name: 'Weapon variants' }) });
    await variantsSection.scrollIntoViewIfNeeded();
    await mkdir(ARTIFACT_DIR, { recursive: true });
    await variantsSection.screenshot({
      path: `${ARTIFACT_DIR}/skill_editor_weapon_variants_light.png`,
      animations: 'disabled',
    });
    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await expect(page.getByRole('button', { name: /switch to light mode/i })).toBeVisible();
    await variantsSection.screenshot({
      path: `${ARTIFACT_DIR}/skill_editor_weapon_variants_dark.png`,
      animations: 'disabled',
    });
    await page.getByRole('button', { name: /switch to light mode/i }).click();
  });
});
