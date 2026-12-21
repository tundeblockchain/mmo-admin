import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import { DraftNumberField } from './DraftNumberField';

describe('DraftNumberField', () => {
  it('does not parse on each keystroke and commits a decimal on blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DraftNumberField label="Damage Multiplier" value={undefined} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Damage Multiplier' });
    await user.type(field, '1.5');
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('1.5');

    await user.tab();
    expect(onChange).toHaveBeenCalledWith(1.5);
  });

  it('commits undefined when the field is cleared', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DraftNumberField label="Range" value={10} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Range' });
    await user.clear(field);
    await user.tab();
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('restores the last committed number when blur text is not numeric', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DraftNumberField label="Range" value={4} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Range' });
    await user.clear(field);
    await user.type(field, 'nope');
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('4');
  });
});
