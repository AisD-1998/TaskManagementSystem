import { Fragment } from 'react';
import {
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Paper,
  Chip,
  Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AssignmentIcon from '@mui/icons-material/Assignment';
import type { Project } from '../../api/projects';
import { isManager } from '../../api/auth';

export default function ProjectTable({ projects, onEdit, onDelete }: {
  projects: Project[];
  onEdit: (p: Project) => void;
  onDelete: (p: Project) => void;
}) {
  return (
    <Fragment>
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Dates</TableCell>
              <TableCell align="center">Tasks</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell><Typography fontWeight={600}>{p.name}</Typography></TableCell>
                <TableCell>
                  <Typography color="text.secondary" noWrap maxWidth={360}>{p.description ?? ''}</Typography>
                </TableCell>
                <TableCell>
                  <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
                    {p.startDate && <Chip size="small" variant="outlined" label={new Date(p.startDate).toLocaleDateString()} />}
                    {p.endDate && <Chip size="small" variant="outlined" label={new Date(p.endDate).toLocaleDateString()} />}
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Chip size="small" icon={<AssignmentIcon />} label={p.taskCount} />
                </TableCell>
                <TableCell>
                  <Chip size="small" color={p.status === 'Completed' ? 'default' : 'success'} label={p.status} />
                </TableCell>
                <TableCell align="right">
                  {isManager() && (
                    <>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => onEdit(p)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" onClick={() => onDelete(p)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {projects.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Box p={2} textAlign="center" color="text.secondary">No projects found</Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Fragment>
  );
}


