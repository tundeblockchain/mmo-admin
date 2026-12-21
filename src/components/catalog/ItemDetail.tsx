import {
  Box,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';
import { resolveWeaponType, WEAPON_TYPE_LABELS } from '../../lib/weaponTypes';
import type { ItemDefinition } from '../../types/catalog';

interface ItemDetailProps {
  itemData: ItemDefinition | null;
}

export function ItemDetail({ itemData }: ItemDetailProps) {
  if (!itemData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">Select an item to view details</Typography>
      </Box>
    );
  }

  const info = [
    { label: 'ID', value: itemData.id },
    { label: 'Wire ID', value: itemData.wireId },
    { label: 'Icon Ref', value: itemData.iconRef },
    { label: 'Stack Size', value: itemData.stackSize },
    { label: 'Weapon Type', value: WEAPON_TYPE_LABELS[resolveWeaponType(itemData.weaponType)] },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {itemData.name}
      </Typography>
      <Chip label={itemData.rarity} size="small" sx={{ textTransform: 'capitalize', mb: 2 }} />
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" gutterBottom>
        Properties
      </Typography>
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
