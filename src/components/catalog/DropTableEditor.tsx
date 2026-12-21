import { useCallback } from 'react';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { FieldErrors } from '../../lib/catalogValidation';
import type { DropTableDefinition, DropTableEntry } from '../../types/catalog';
import { CatalogEditorLayout } from '../form';
import { DropTableEntryRow } from './dropTable/DropTableEntryRow';

interface DropTableEditorProps {
  tableData: DropTableDefinition;
  onUpdate: (updated: DropTableDefinition) => void;
  idError?: string | null;
  fieldErrors?: FieldErrors;
  formError?: string | null;
}

const EMPTY_ENTRY: DropTableEntry = {
  itemId: '',
  chance: 1,
  minQuantity: 1,
  maxQuantity: 1,
};

export function DropTableEditor({
  tableData,
  onUpdate,
  idError = null,
  fieldErrors = {},
  formError = null,
}: DropTableEditorProps) {
  const handleEntryChange = useCallback(
    (index: number, updated: DropTableEntry) => {
      onUpdate({
        ...tableData,
        entries: tableData.entries.map((entry, entryIndex) =>
          entryIndex === index ? updated : entry,
        ),
      });
    },
    [onUpdate, tableData],
  );

  return (
    <CatalogEditorLayout
      title="Loot Table Editor"
      description="Pick item ids from the latest published item catalog. Chance is stored as 0 to 1."
    >
      {formError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      ) : null}
      <TextField
        label="Loot Table ID"
        value={tableData.id}
        onChange={(event) => onUpdate({ ...tableData, id: event.target.value })}
        fullWidth
        size="small"
        sx={{ mb: 3 }}
        error={idError !== null}
        helperText={idError ?? 'Unique identifier for this loot table (e.g. rustback_drops).'}
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Entries</Typography>
        <Button
          startIcon={<AddIcon />}
          onClick={() => onUpdate({ ...tableData, entries: [...tableData.entries, { ...EMPTY_ENTRY }] })}
        >
          Add entry
        </Button>
      </Box>

      {tableData.entries.length === 0 ? (
        <Typography color="text.secondary">No entries yet. Add an item drop.</Typography>
      ) : (
        tableData.entries.map((entry, index) => (
          <DropTableEntryRow
            key={`${entry.itemId}-${index}`}
            entry={entry}
            index={index}
            fieldErrors={fieldErrors}
            onChange={(updated) => handleEntryChange(index, updated)}
            onRemove={() =>
              onUpdate({
                ...tableData,
                entries: tableData.entries.filter((_, entryIndex) => entryIndex !== index),
              })
            }
          />
        ))
      )}
    </CatalogEditorLayout>
  );
}
