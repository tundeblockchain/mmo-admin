import { TextField } from '@mui/material';
import { useRef, useState } from 'react';

interface DraftNumberFieldProps {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  helperText?: string;
  error?: string;
  integer?: boolean;
}

function parseDraftNumber(text: string, integer: boolean): number | null {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  if (integer && !Number.isInteger(parsed)) {
    return null;
  }
  return parsed;
}

export function DraftNumberField({
  label,
  value,
  onChange,
  helperText,
  error,
  integer = false,
}: DraftNumberFieldProps) {
  const lastCommittedRef = useRef(value);
  const [text, setText] = useState(() => (value === undefined ? '' : String(value)));

  if (lastCommittedRef.current !== value) {
    lastCommittedRef.current = value;
    const nextText = value === undefined ? '' : String(value);
    if (text !== nextText) {
      setText(nextText);
    }
  }

  return (
    <TextField
      label={label}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        if (text.trim() === '') {
          lastCommittedRef.current = undefined;
          onChange(undefined);
          setText('');
          return;
        }
        const parsed = parseDraftNumber(text, integer);
        if (parsed === null) {
          setText(lastCommittedRef.current === undefined ? '' : String(lastCommittedRef.current));
          return;
        }
        lastCommittedRef.current = parsed;
        onChange(parsed);
        setText(String(parsed));
      }}
      size="small"
      fullWidth
      error={error !== undefined}
      helperText={error ?? helperText}
    />
  );
}
