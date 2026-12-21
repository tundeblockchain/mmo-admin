import {
  Box,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';
import type { MonsterDefinition } from '../../types/catalog';

interface MonsterDetailProps {
  monsterData: MonsterDefinition | null;
}

export function MonsterDetail({ monsterData }: MonsterDetailProps) {
  if (!monsterData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">Select a monster to view details</Typography>
      </Box>
    );
  }

  const info = [
    { label: 'ID', value: monsterData.id },
    { label: 'Loot table', value: monsterData.dropTableId },
    { label: 'XP Reward', value: monsterData.xpReward },
    { label: 'Money Reward', value: monsterData.moneyReward },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {monsterData.name}
      </Typography>
      <Divider sx={{ my: 2 }} />
      <Table size="small">
        <TableBody>
          {info.map((item) => (
            <TableRow key={item.label}>
              <TableCell component="th" scope="row">
                {item.label}
              </TableCell>
              <TableCell align="right">{item.value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}
