import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, userEvent } from '../../test/test-utils';
import { clickCatalogNav, renderCatalogApp } from '../../test/renderCatalogApp';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/mocks/server';
import { clearDraftStoreForTesting } from '../../hooks/useDraftCatalog';
import { setupSignedInAuth } from '../../test/signedInAuth';

setupSignedInAuth();

describe('Skill effect publishing', { timeout: 15_000 }, () => {
  beforeEach(() => {
    clearDraftStoreForTesting();
  });

  it('sends heal in the POST payload when heal is selected', async () => {
    const postCalled = vi.fn();
    server.use(
      http.post('*/catalog/:catalogType/versions', async ({ request }) => {
        postCalled(await request.json());
        return HttpResponse.json(
          {
            catalogType: 'skill',
            version: 2,
            status: 'published',
            createdAt: new Date().toISOString(),
            publishedAt: new Date().toISOString(),
            createdBy: 'test-user',
          },
          { status: 201 },
        );
      }),
    );

    const user = userEvent.setup();
    renderCatalogApp();

    await clickCatalogNav(user, 'Skills');
    const select = await screen.findByRole('combobox');
    await user.click(select);
    await user.click(await screen.findByRole('option', { name: /v1/ }));
    await user.click(await screen.findByRole('button', { name: /edit as draft/i }));
    await user.click(await screen.findByText('Cleaving Strike'));

    await user.click(screen.getByRole('combobox', { name: 'Effect' }));
    await user.click(await screen.findByRole('option', { name: 'heal' }));

    await user.click(screen.getByRole('button', { name: /publish skill/i }));
    await user.click(await screen.findByRole('button', { name: /review & publish/i }));
    await user.click(await screen.findByRole('button', { name: /confirm publish/i }));

    await waitFor(() => {
      expect(postCalled).toHaveBeenCalled();
    });

    const posted = postCalled.mock.calls[0][0] as { data: Array<{ effect: string }> };
    expect(posted.data[0].effect).toBe('heal');
  });
});
