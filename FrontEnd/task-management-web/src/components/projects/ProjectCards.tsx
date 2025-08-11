import { Fragment } from 'react';
import { Box, Card, CardContent, Chip, Divider, IconButton, Tooltip, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import TaskIcon from '@mui/icons-material/Assignment';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import type { Project } from '../../api/projects';
import { isManager } from '../../api/auth';


export default function ProjectCards({ projects, onEdit, onDelete }: { projects: Project[]; onEdit: (p: Project)=>void; onDelete: (p: Project)=>void }) {
  const statusFor = (p: Project) => p.status;

  return (
    <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }} gap={2}>
      {projects.map((p) => (
        <Card key={p.id} elevation={0} sx={{ borderRadius: 2, border: '1px solid #e5e7eb' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
              <Box>
                <Typography variant="h6" fontWeight={700} gutterBottom>{p.name}</Typography>
                {p.description && (
                  <Typography variant="body2" color="text.secondary">{p.description}</Typography>
                )}
              </Box>
              <Box display="flex" gap={0.5}>
                {isManager() && (
                  <>
                    <Tooltip title="Edit"><IconButton size="small" onClick={()=>onEdit(p)}><EditIcon fontSize="small"/></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" onClick={()=>onDelete(p)}><DeleteIcon fontSize="small"/></IconButton></Tooltip>
                  </>
                )}
              </Box>
            </Box>
            <Divider sx={{ my: 1.5 }}/>
            <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
              <Chip size="small" variant="filled" icon={<TaskIcon/>} label={`${p.taskCount} ${p.taskCount===1?'Task':'Tasks'}`}/>
              {p.startDate && <Chip size="small" variant="outlined" icon={<CalendarIcon/>} label={new Date(p.startDate).toLocaleDateString()}/>} 
              {p.endDate && <Chip size="small" variant="outlined" icon={<CalendarIcon/>} label={new Date(p.endDate).toLocaleDateString()}/>} 
              <Chip size="small" color={statusFor(p)==='Completed'?'default':'success'} label={statusFor(p)} />
            </Box>
          </CardContent>
        </Card>
      ))}
      {projects.length===0 && (
        <Fragment>
          <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <CardContent>
              <Typography color="text.secondary">No projects found</Typography>
            </CardContent>
          </Card>
        </Fragment>
      )}
    </Box>
  );
}


