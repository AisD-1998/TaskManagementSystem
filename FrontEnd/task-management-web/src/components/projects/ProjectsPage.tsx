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
  useMediaQuery,
  useTheme,
  Tabs,
  Tab
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { isManager } from '../../api/auth';
import { getProjects, type Project, deleteProject } from '../../api/projects';
import ProjectForm from '../ProjectForm';
import ProjectCards from './ProjectCards';
import ProjectTable from './ProjectTable';

type StatusFilter = '' | 'Active' | 'Completed';

export default function ProjectsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [tab, setTab] = useState<'cards'|'list'>('cards');

  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const load = async () => setProjects(await getProjects());
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const matchesQ = (p: Project) => {
      const hay = `${p.name} ${p.description ?? ''}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    };
    const matchesStatus = (p: Project) => {
      if (!status) return true;
      return p.status === status;
    };
    return projects.filter(p => matchesQ(p) && matchesStatus(p));
  }, [projects, q, status]);

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const onEdit = (p: Project) => { setEditing(p); setFormOpen(true); };
  const onDelete = async (p: Project) => {
    await deleteProject(p.id);
    setProjects(prev => prev.filter(x => x.id !== p.id));
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Typography
        variant="h4"
        fontWeight={700}
        mb={3}
        color="text.primary"
        sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' }, textAlign: { xs: 'center', sm: 'left' } }}
      >
        Projects
      </Typography>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack direction="column" spacing={2} sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={tab}
                onChange={(_, v)=>setTab(v)}
                variant={isMobile ? 'fullWidth' : 'standard'}
                sx={{ '& .MuiTab-root': { minHeight: 48, fontSize: { xs: '0.875rem', sm: '1rem' } } }}
              >
                <Tab value="cards" label="Cards"/>
                <Tab value="list" label="List"/>
              </Tabs>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ flexWrap: 'wrap' }}>
            <TextField
              size="small"
              label="Search projects"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              sx={{ minWidth: { xs: '100%', sm: 240, md: 300 }, '& .MuiInputBase-root': { borderRadius: 1 } }}
            />

            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 160 } }}>
              <InputLabel>Status</InputLabel>
              <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} sx={{ borderRadius: 1 }}>
                <MenuItem value=""><em>Any</em></MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
              </Select>
            </FormControl>

            {isManager() && (
            <Button
              variant="contained"
              onClick={openNew}
              startIcon={<AddIcon />}
              sx={{ borderRadius: 1, height: 40, minWidth: { xs: '100%', sm: 'auto' }, px: { xs: 2, sm: 3 } }}
            >
              New Project
            </Button>
            )}
          </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ width: '100%', minHeight: '60vh' }}>
        {tab === 'cards' ? (
          <ProjectCards projects={filtered} onEdit={onEdit} onDelete={onDelete} />
        ) : (
          <ProjectTable projects={filtered} onEdit={onEdit} onDelete={onDelete} />
        )}
      </Box>

      <ProjectForm open={formOpen} onClose={() => setFormOpen(false)} project={editing ?? undefined} onSuccess={load} />
    </Box>
  );
}


