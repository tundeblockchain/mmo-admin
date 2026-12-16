import { type ReactNode } from 'react';
import { Box, TextField } from '@mui/material';

interface IdentityFieldsProps {
  idLabel: string;
  idValue: string;
  onIdChange: (value: string) => void;
  idError?: string | null;
  idHelperText: string;
  idDisabled?: boolean;
  nameLabel?: string;
  nameValue: string;
  onNameChange: (value: string) => void;
  nameError?: string;
  descriptionValue?: string;
  onDescriptionChange?: (value: string) => void;
  descriptionGutter?: boolean;
  children?: ReactNode;
}

export function IdentityFields({
  idLabel,
  idValue,
  onIdChange,
  idError = null,
  idHelperText,
  idDisabled = false,
  nameLabel = 'Display Name',
  nameValue,
  onNameChange,
  nameError,
  descriptionValue,
  onDescriptionChange,
  descriptionGutter = true,
  children,
}: IdentityFieldsProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <TextField
        label={idLabel}
        value={idValue}
        onChange={(event) => {
          if (!idDisabled) {
            onIdChange(event.target.value);
          }
        }}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
        disabled={idDisabled}
        error={idError !== null}
        helperText={idError ?? idHelperText}
      />
      <TextField
        label={nameLabel}
        value={nameValue}
        onChange={(event) => onNameChange(event.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
        error={nameError !== undefined}
        helperText={nameError}
      />
      {onDescriptionChange !== undefined && descriptionValue !== undefined && (
        <TextField
          label="Description"
          value={descriptionValue}
          onChange={(event) => onDescriptionChange(event.target.value)}
          fullWidth
          multiline
          rows={2}
          size="small"
          sx={descriptionGutter ? { mb: 2 } : undefined}
        />
      )}
      {children}
    </Box>
  );
}
