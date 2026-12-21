import {
  Box,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { formatPercentDisplay } from '../form/percentUtils';
import type { DropTableDefinition } from '../../types/catalog';

interface DropTableDetailProps {
  tableData: DropTableDefinition | null;
}

export function DropTableDetail({ tableData }: DropTableDetailProps) {
  if (!tableData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">Select a loot table to view details</Typography>
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {tableData.id}
      </Typography>
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" gutterBottom>
        Entries
      </Typography>
      {tableData.entries.length === 0 ? (
        <Typography color="text.secondary">No entries in this loot table.</Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Item ID</TableCell>
              <TableCell align="right">Chance (%)</TableCell>
              <TableCell align="right">Min</TableCell>
              <TableCell align="right">Max</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tableData.entries.map((entry, index) => (
              <TableRow key={`${entry.itemId}-${index}`}>
                <TableCell>{entry.itemId}</TableCell>
                <TableCell align="right">{formatPercentDisplay(entry.chance)}</TableCell>
                <TableCell align="right">{entry.minQuantity}</TableCell>
                <TableCell align="right">{entry.maxQuantity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Paper>
  );
}
