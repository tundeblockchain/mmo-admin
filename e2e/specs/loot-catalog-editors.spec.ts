import { mkdir } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { test, expect, openCatalogDraft } from '../fixtures/test';
import { COLOR_SCHEME_STORAGE_KEY } from '../../src/theme/colorSchemeStore';
import { LOOT_PUBLISH_ORDER_HINT } from '../../src/lib/catalogSchema';

const ARTIFACT_DIR = '/opt/cursor/artifacts';

async function captureEditor(page: Page, name: string) {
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

test.describe('Loot catalog editors', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, 'light');
    }, COLOR_SCHEME_STORAGE_KEY);
  });

  test('edits items, drop tables, and monsters with publish-order hint', async ({ page }) => {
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
    await captureEditor(page, 'item_editor_light');

    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await expect(page.getByRole('button', { name: /switch to light mode/i })).toBeVisible();
    await captureEditor(page, 'item_editor_dark');
    await page.getByRole('button', { name: /switch to light mode/i }).click();

    await openCatalogDraft(page, {
      section: 'Drop Tables',
      versionLabel: /Drop Tables Version/,
      optionName: /v1/,
      publishedName: 'rustback_drops',
    });
    await expect(page.getByText(LOOT_PUBLISH_ORDER_HINT)).toBeVisible();
    await page.getByText('rustback_drops').click();
    await expect(page.getByRole('heading', { name: 'Drop Table Editor' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Chance (%)' }).first()).toHaveValue('80');
    await page.getByRole('combobox', { name: 'Item' }).first().click();
    await expect(page.getByRole('option', { name: 'Iron Shard' })).toBeVisible();
    await page.keyboard.press('Escape');
    await captureEditor(page, 'drop_table_editor_light');
    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await captureEditor(page, 'drop_table_editor_dark');
    await page.getByRole('button', { name: /switch to light mode/i }).click();

    await openCatalogDraft(page, {
      section: 'Monsters',
      versionLabel: /Monsters Version/,
      optionName: /v1/,
      publishedName: 'Rustback Beetle',
    });
    await expect(page.getByText(LOOT_PUBLISH_ORDER_HINT)).toBeVisible();
    await page.getByText('Rustback Beetle').click();
    await expect(page.getByRole('heading', { name: 'Monster Editor' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Drop Table' })).toBeVisible();
    await captureEditor(page, 'monster_editor_light');
    await page.getByRole('button', { name: /switch to dark mode/i }).click();
    await captureEditor(page, 'monster_editor_dark');
  });
});
