import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { getUsers, type User } from '../../api/users';
import UserForm from '../UserForm';
import UserCards from './UserCards';
import UserTable from './UserTable';

type StatusFilter = '' | 'Active' | 'Inactive';

export default function UsersPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [tab, setTab] = useState<'cards'|'list'>('cards');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('');
  const [users, setUsers] = useState<User[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  const load = async () => setUsers(await getUsers());
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const matchesQ = (u: User) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase());
    const matchesStatus = (u: User) => !status || u.status === status;
    return users.filter(u => matchesQ(u) && matchesStatus(u));
  }, [users, q, status]);

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const onEdit = (u: User) => { setEditing(u); setFormOpen(true); };

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" fontWeight={700} mb={3} color="text.primary" sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' }, textAlign: { xs: 'center', sm: 'left' } }}>
        Users
      </Typography>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack direction="column" spacing={2} sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tab} onChange={(_, v)=>setTab(v)} variant={isMobile ? 'fullWidth' : 'standard'} sx={{ '& .MuiTab-root': { minHeight: 48, fontSize: { xs: '0.875rem', sm: '1rem' } } }}>
                <Tab value="cards" label="Cards"/>
                <Tab value="list" label="List"/>
              </Tabs>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ flexWrap: 'wrap' }}>
              <TextField size="small" label="Search users" value={q} onChange={(e)=>setQ(e.target.value)} sx={{ minWidth: { xs: '100%', sm: 240, md: 300 }, '& .MuiInputBase-root': { borderRadius: 1 } }} />
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 160 } }}>
                <InputLabel>Status</InputLabel>
                <Select label="Status" value={status} onChange={(e)=>setStatus(e.target.value as StatusFilter)} sx={{ borderRadius: 1 }}>
                  <MenuItem value=""><em>Any</em></MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
              <Button variant="contained" onClick={openNew} startIcon={<AddIcon />} sx={{ borderRadius: 1, height: 40, minWidth: { xs: '100%', sm: 'auto' }, px: { xs: 2, sm: 3 } }}>
                New User
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ width: '100%', minHeight: '60vh' }}>
        {tab === 'cards' ? (
          <UserCards users={filtered} onEdit={onEdit} />
        ) : (
          <UserTable users={filtered} onEdit={onEdit} />
        )}
      </Box>

      <UserForm open={formOpen} onClose={() => setFormOpen(false)} user={editing ?? undefined} onSuccess={load} />
    </Box>
  );
}


