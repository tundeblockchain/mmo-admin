import { mkdir } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { test, expect, openCatalogDraft } from '../fixtures/test';
import { COLOR_SCHEME_STORAGE_KEY } from '../../src/theme/colorSchemeStore';
import { LOOT_PUBLISH_ORDER_HINT } from '../../src/lib/catalogSchema';

const ARTIFACT_DIR = '/opt/cursor/artifacts';

async function captureNamed(page: Page, name: string) {
  if (process.env.CI) {
    return;
  }
  await mkdir(ARTIFACT_DIR, { recursive: true });
  await page.screenshot({
    path: `${ARTIFACT_DIR}/${name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
}

async function captureLightAndDark(page: Page, baseName: string) {
  await captureNamed(page, `${baseName}_light`);
  await page.getByRole('button', { name: /switch to dark mode/i }).click();
  await expect(page.getByRole('button', { name: /switch to light mode/i })).toBeVisible();
  await captureNamed(page, `${baseName}_dark`);
  await page.getByRole('button', { name: /switch to light mode/i }).click();
}

test.describe('Loot catalog editors', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, 'light');
    }, COLOR_SCHEME_STORAGE_KEY);
  });

  test('edits items, loot tables, and monsters with publish-order hint', async ({ page }) => {
    await page.goto('/catalog');
    await expect(page.getByRole('heading', { name: 'Classes', level: 1 })).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Catalog' }).getByRole('link', { name: 'Loot Tables' }),
    ).toBeVisible();
    await captureLightAndDark(page, 'nav_loot_tables');

    await openCatalogDraft(page, {
      section: 'Items',
      versionLabel: /Items Version/,
      optionName: /v1/,
      publishedName: 'Iron Shard',
    });

    await expect(page.getByText(LOOT_PUBLISH_ORDER_HINT)).toBeVisible();
    await page.getByText('Iron Shard').click();
    await expect(page.getByRole('heading', { name: 'Item Editor' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Item ID' })).toBeDisabled();
    await expect(page.getByRole('textbox', { name: 'Wire ID' })).toBeDisabled();
    await expect(
      page.getByRole('button', { name: 'Published items cannot be removed' }).first(),
    ).toBeDisabled();
    await captureNamed(page, 'item_editor_light');

    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await expect(page.getByRole('button', { name: /switch to light mode/i })).toBeVisible();
    await captureNamed(page, 'item_editor_dark');
    await page.getByRole('button', { name: /switch to light mode/i }).click();

    await openCatalogDraft(page, {
      section: 'Loot Tables',
      versionLabel: /Loot Tables Version/,
      optionName: /v1/,
      publishedName: 'rustback_drops',
    });
    await expect(page.getByText(LOOT_PUBLISH_ORDER_HINT)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Loot Tables', level: 1 })).toBeVisible();
    await page.getByText('rustback_drops').click();
    await expect(page.getByRole('heading', { name: 'Loot Table Editor' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Chance (%)' }).first()).toHaveValue('80');
    await page.getByRole('combobox', { name: 'Item' }).first().click();
    await expect(page.getByRole('option', { name: 'Iron Shard' })).toBeVisible();
    await page.keyboard.press('Escape');
    await captureLightAndDark(page, 'loot_tables_list_editor');

    await openCatalogDraft(page, {
      section: 'Monsters',
      versionLabel: /Monsters Version/,
      optionName: /v1/,
      publishedName: 'Rustback Beetle',
    });
    await expect(page.getByText(LOOT_PUBLISH_ORDER_HINT)).toBeVisible();
    await page.getByText('Rustback Beetle').click();
    await expect(page.getByRole('heading', { name: 'Monster Editor' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Loot table' })).toBeVisible();
    await captureLightAndDark(page, 'monster_loot_table_field');

    await page.getByRole('button', { name: /import json/i }).click();
    const importDialog = page.getByRole('dialog', { name: /import catalog json/i });
    await expect(importDialog).toBeVisible();
    await captureNamed(page, 'import_json_dialog_light');
    await importDialog.getByRole('button', { name: /close/i }).click();

    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await expect(page.getByRole('button', { name: /switch to light mode/i })).toBeVisible();
    await page.getByRole('button', { name: /import json/i }).click();
    await expect(importDialog).toBeVisible();
    await captureNamed(page, 'import_json_dialog_dark');
    await importDialog.getByRole('button', { name: /close/i }).click();
  });
});
