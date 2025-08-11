import { useEffect, useMemo, useState } from 'react';
import { Table, TableHead, TableRow, TableCell, TableBody, Paper, IconButton, Chip, TableSortLabel } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Task } from '../../types/task';
import { getTasks, deleteTask, type TaskFilters } from '../../api/tasks';
import { isManager } from '../../api/auth';

export default function TaskTable({ filters }: { filters: TaskFilters }) {
  const [rows, setRows] = useState<Task[]>([]);
  const [orderBy, setOrderBy] = useState<'due' | 'priority'>('due');
  const [order, setOrder] = useState<'asc'|'desc'>('asc');

  useEffect(()=>{ getTasks(filters).then(setRows); }, [filters]);

  const sorted = useMemo(()=>{
    const rank: Record<string, number> = { High: 2, Medium: 1, Low: 0 };
    const arr = [...rows].sort((a,b)=>{
      if (orderBy==='due') return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      return (rank[b.priority]??0) - (rank[a.priority]??0);
    });
    return order==='asc' ? arr : arr.reverse();
  }, [rows, orderBy, order]);

  return (
    <Paper sx={{ p:1 }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Title</TableCell>
            <TableCell>Status</TableCell>
            <TableCell sortDirection={orderBy==='priority'?order:false}>
              <TableSortLabel active={orderBy==='priority'} direction={order} onClick={()=>{ setOrderBy('priority'); setOrder(o=>o==='asc'?'desc':'asc'); }}>Priority</TableSortLabel>
            </TableCell>
            <TableCell>Assignee</TableCell>
            <TableCell>Project</TableCell>
            <TableCell sortDirection={orderBy==='due'?order:false}>
              <TableSortLabel active={orderBy==='due'} direction={order} onClick={()=>{ setOrderBy('due'); setOrder(o=>o==='asc'?'desc':'asc'); }}>Due</TableSortLabel>
            </TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map(t=> (
            <TableRow key={t.id} hover>
              <TableCell>{t.title}</TableCell>
              <TableCell><Chip size="small" label={t.status}/></TableCell>
              <TableCell><Chip size="small" label={t.priority}/></TableCell>
              <TableCell>{t.assignedToName ?? '-'}</TableCell>
              <TableCell>{t.projectName ?? '-'}</TableCell>
              <TableCell>{new Date(t.dueDate).toLocaleDateString()}</TableCell>
              <TableCell align="right">
                {isManager() && (
                  <>
                    <IconButton size="small"><EditIcon fontSize="small"/></IconButton>
                    <IconButton size="small" onClick={()=>deleteTask(t.id).then(()=>setRows(rows.filter(r=>r.id!==t.id)))}><DeleteIcon fontSize="small"/></IconButton>
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}
