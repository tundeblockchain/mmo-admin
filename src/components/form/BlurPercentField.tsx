import { TextField } from '@mui/material';
import { useRef, useState } from 'react';
import { formatPercentDisplay, parseFiniteNumber, toStoredDecimal } from './percentUtils';

interface BlurPercentFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  helperText?: string;
  error?: string;
}

export function BlurPercentField({
  label,
  value,
  onChange,
  helperText,
  error,
}: BlurPercentFieldProps) {
  const lastCommittedRef = useRef(value);
  const [text, setText] = useState(() => formatPercentDisplay(value));

  if (lastCommittedRef.current !== value) {
    lastCommittedRef.current = value;
    const nextText = formatPercentDisplay(value);
    if (text !== nextText) {
      setText(nextText);
    }
  }

  const fieldLabel = `${label} (%)`;

  return (
    <TextField
      label={fieldLabel}
      type="text"
      inputMode="decimal"
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        const parsed = parseFiniteNumber(text);
        if (parsed === null) {
          setText(formatPercentDisplay(lastCommittedRef.current));
          return;
        }
        const stored = toStoredDecimal(parsed);
        lastCommittedRef.current = stored;
        onChange(stored);
        setText(formatPercentDisplay(stored));
      }}
      size="small"
      fullWidth
      error={error !== undefined}
      helperText={error ?? helperText}
    />
  );
}
