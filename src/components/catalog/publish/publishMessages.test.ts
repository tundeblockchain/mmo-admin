import { describe, expect, it } from 'vitest';
import { ApiError } from '../../../lib/errors';
import { BAD_REQUEST_PUBLISH_MESSAGE, publishFailureMessage } from './publishMessages';

describe('publishFailureMessage', () => {
  it('explains a 409 conflict without retrying the same version', () => {
    expect(
      publishFailureMessage(new ApiError('Version already exists', 409), true, false, false, false),
    ).toBe(
      'This version already exists. Published versions were refreshed. Retry to publish as the next version.',
    );
  });

  it('shows loot 400 server text and generic empty-array copy otherwise', () => {
    const loot = new ApiError('item[0].wireId must be unique', 400);
    expect(publishFailureMessage(loot, false, false, false, true)).toBe(
      'item[0].wireId must be unique',
    );
    expect(
      publishFailureMessage(
        new ApiError('Catalog data must not be an empty array', 400),
        false,
        false,
        false,
        true,
      ),
    ).toBe(BAD_REQUEST_PUBLISH_MESSAGE);
  });
});
