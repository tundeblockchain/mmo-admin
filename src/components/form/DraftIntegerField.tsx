import { TextField } from '@mui/material';
import { useRef, useState } from 'react';

interface DraftIntegerFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  helperText?: string;
  error?: string;
  disabled?: boolean;
}

export function DraftIntegerField({
  label,
  value,
  onChange,
  helperText,
  error,
  disabled = false,
}: DraftIntegerFieldProps) {
  const lastCommittedRef = useRef(value);
  const [text, setText] = useState(() => String(value));

  if (lastCommittedRef.current !== value) {
    lastCommittedRef.current = value;
    const nextText = String(value);
    if (text !== nextText) {
      setText(nextText);
    }
  }

  return (
    <TextField
      label={label}
      type="text"
      inputMode="numeric"
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        const trimmed = text.trim();
        const parsed = Number(trimmed);
        if (trimmed === '' || !Number.isInteger(parsed)) {
          setText(String(lastCommittedRef.current));
          return;
        }
        lastCommittedRef.current = parsed;
        onChange(parsed);
        setText(String(parsed));
      }}
      size="small"
      fullWidth
      disabled={disabled}
      error={error !== undefined}
      helperText={error ?? helperText}
    />
  );
}
