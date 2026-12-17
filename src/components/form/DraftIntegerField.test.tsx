import { describe, expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '../../test/test-utils';
import { DraftIntegerField } from './DraftIntegerField';

describe('DraftIntegerField', () => {
  it('does not parse on each keystroke and commits on blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DraftIntegerField label="Wire ID" value={1} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Wire ID' });
    await user.clear(field);
    await user.type(field, '12');
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('12');

    await user.tab();
    expect(onChange).toHaveBeenCalledWith(12);
  });

  it('is read-only when disabled', () => {
    render(<DraftIntegerField label="Wire ID" value={4} onChange={vi.fn()} disabled />);
    expect(screen.getByRole('textbox', { name: 'Wire ID' })).toBeDisabled();
  });

  it('restores the last committed integer when blur text is empty or not an integer', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DraftIntegerField label="Wire ID" value={4} onChange={onChange} />);

    const field = screen.getByRole('textbox', { name: 'Wire ID' });
    await user.clear(field);
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('4');

    await user.click(field);
    await user.clear(field);
    await user.type(field, '1.5');
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue('4');
  });
});
