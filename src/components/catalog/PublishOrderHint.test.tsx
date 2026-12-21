import { describe, expect, it } from 'vitest';
import { render, screen } from '../../test/test-utils';
import { LOOT_PUBLISH_ORDER_HINT } from '../../lib/catalogSchema';
import { PublishOrderHint } from './PublishOrderHint';

describe('PublishOrderHint', () => {
  it('shows the items then loot-tables then monsters order on loot catalogs', () => {
    render(<PublishOrderHint catalogType="item" />);
    expect(screen.getByRole('alert')).toHaveTextContent(LOOT_PUBLISH_ORDER_HINT);
  });

  it('is hidden on non-loot catalogs', () => {
    const { container } = render(<PublishOrderHint catalogType="class" />);
    expect(container).toBeEmptyDOMElement();
  });
});
