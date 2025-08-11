import { useMemo, useState } from 'react';
import { 
  Box, 
  Tabs, 
  Tab, 
  Typography, 
  TextField, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Button, 
  Stack,
  useTheme,
  useMediaQuery,
  Card,
  CardContent
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { isManager } from '../../api/auth';

import KanbanBoard from './KanbanBoard';
import TaskTable from './TaskTable';
import type { Status, Priority } from '../../types/task';

export default function TasksPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [tab, setTab] = useState<'kanban'|'list'>('kanban');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<Status | ''>('');
  const [priority, setPriority] = useState<Priority | ''>('');

  const filters = useMemo(()=>({ 
    q, 
    status: status || undefined, 
    priority: priority || undefined 
  }), [q, status, priority]);

  const openNewTask = () => window.dispatchEvent(new Event('open-task-form'));

  return (
    <Box sx={{ width: '100%' }}>
      <Typography 
        variant="h4" 
        fontWeight={700} 
        mb={3} 
        color="text.primary"
        sx={{ 
          fontSize: { xs: '1.75rem', sm: '2.125rem' },
          textAlign: { xs: 'center', sm: 'left' }
        }}
      >
        Tasks
      </Typography>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack 
            direction="column" 
            spacing={2}
            sx={{ width: '100%' }}
          >
            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs 
                value={tab} 
                onChange={(_, v)=>setTab(v)}
                variant={isMobile ? "fullWidth" : "standard"}
                sx={{
                  '& .MuiTab-root': {
                    minHeight: 48,
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              >
                <Tab value="kanban" label="Kanban"/>
                <Tab value="list" label="List"/>
              </Tabs>
            </Box>

            {/* Filters */}
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              spacing={2} 
              alignItems={{ xs: 'stretch', sm: 'center' }}
              sx={{ flexWrap: 'wrap' }}
            >
              {/* Search Field */}
              <TextField 
                size="small" 
                label="Search tasks" 
                value={q} 
                onChange={(e)=>setQ(e.target.value)}
                sx={{ 
                  minWidth: { xs: '100%', sm: 240, md: 300 },
                  '& .MuiInputBase-root': {
                    borderRadius: 1
                  }
                }}
              />

              {/* Status Filter */}
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 160 } }}>
                <InputLabel>Status</InputLabel>
                <Select 
                  label="Status" 
                  value={status} 
                  onChange={(e)=>setStatus(e.target.value as Status | '')}
                  sx={{ borderRadius: 1 }}
                >
                  <MenuItem value=""><em>Any</em></MenuItem>
                  <MenuItem value="ToDo">To Do</MenuItem>
                  <MenuItem value="InProgress">In Progress</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                </Select>
              </FormControl>

              {/* Priority Filter */}
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 160 } }}>
                <InputLabel>Priority</InputLabel>
                <Select 
                  label="Priority" 
                  value={priority} 
                  onChange={(e)=>setPriority(e.target.value as Priority | '')}
                  sx={{ borderRadius: 1 }}
                >
                                    <MenuItem value=""><em>Any</em></MenuItem>
                  {['Low','Medium','High'].map(p=>
                    <MenuItem key={p} value={p}>{p}</MenuItem>
                  )}
                </Select>
              </FormControl>

              {/* New Task Button */}
              {isManager() && (
              <Button
                variant="contained" 
                onClick={openNewTask}
                startIcon={<AddIcon />}
                sx={{ 
                  borderRadius: 1,
                  height: 40,
                  minWidth: { xs: '100%', sm: 'auto' },
                  px: { xs: 2, sm: 3 }
                }}
              >
                New Task
              </Button>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Content Area */}
      <Box sx={{ 
        width: '100%',
        minHeight: '60vh'
      }}>
        {tab === 'kanban' ? (
          <KanbanBoard key="kanban" filters={filters}/>
        ) : (
          <TaskTable key="table" filters={filters}/>
        )}
      </Box>
    </Box>
  );
}
