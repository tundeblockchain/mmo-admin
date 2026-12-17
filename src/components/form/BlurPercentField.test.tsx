import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import { BlurPercentField } from './BlurPercentField';

describe('BlurPercentField', () => {
  it('keeps a string draft while typing decimals and stores 0..1 on blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<BlurPercentField label="Chance" value={0.8} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Chance (%)' });
    expect(field).toHaveValue('80');

    await user.clear(field);
    await user.type(field, '12.5');
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('12.5');

    await user.tab();
    expect(onChange).toHaveBeenCalledWith(0.125);
  });

  it('restores the last committed percent when blur text cannot be parsed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<BlurPercentField label="Chance" value={0.8} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Chance (%)' });
    await user.clear(field);
    await user.type(field, 'abc');
    await user.tab();

    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('80');
  });
});
