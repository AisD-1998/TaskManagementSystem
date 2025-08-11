import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, FormControl,
InputLabel, Select, MenuItem, Box, CircularProgress } from '@mui/material';

import type { Task, Status, Priority } from '../types/task';
import { createTask, updateTask } from '../api/tasks';
import { getProjects } from '../api/projects';
import { getUsers } from '../api/users';
import { isManager } from '../api/auth';

export default function TaskForm({ open, onClose, task, onSaved }: { open: boolean; onClose:
 ()=>void; task?: Task|null; onSaved: ()=>void }) {

  if (!isManager()) return null;

  const [values, setValues] = useState<Partial<Task>>({ status: 'ToDo', priority: 'Medium' });

  const [fieldErrors, setFieldErrors] = useState<Record<string,string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);

  // Real-time validation aligned with backend FluentValidation
  const validateField = (field: string, value: any): string => {
    const isEdit = Boolean(values.id);
    const trim = (v: any) => (typeof v === 'string' ? v.trim() : v);
    switch (field) {
      case 'title':
        if (!trim(value)) return 'Title is required.';
        // Backend: max length 100 on both create/update
        if (String(value).length > 100) return 'Title cannot exceed 100 characters.';
        return '';
      case 'description':
        if (!trim(value)) return 'Description is required.';
        // Backend: only Update enforces 500 max; keep same message but gate on edit
        if (isEdit && String(value).length > 500) return 'Description cannot exceed 500 characters.';
        return '';
      case 'dueDate': {
        // Backend rules:
        // - Create: If CompletedDate is null -> DueDate required and >= now
        // - Update: If Status != Completed -> DueDate required and >= now
        const mustRequireDue = (!isEdit && !values.completedDate) || (isEdit && values.status !== 'Completed');
        if (mustRequireDue && !trim(value)) return 'Due date is required.';
        if (trim(value)) {
          const due = new Date(value);
          const now = new Date();
          if (due.getTime() < now.getTime()) return 'Due date must be in the future.';
        }
        return '';
      }
      case 'completedDate': {
        // Backend rules:
        // - Create: If provided, must be <= now (not required unless provided)
        // - Update: If Status == Completed -> required and <= now
        const mustRequireCompleted = isEdit && values.status === 'Completed';
        if (mustRequireCompleted && !trim(value)) return 'Completed date is required when status is Completed.';
        if (trim(value)) {
          const comp = new Date(value);
          const now = new Date();
          if (comp.getTime() > now.getTime()) return 'Completed date cannot be in the future.';
        }
        return '';
      }
      case 'projectId':
        if (!trim(value)) return 'ProjectId is required.';
        return '';
      default:
        return '';
    }
  };

  const allErrors = useMemo(() => {
    const errs: Record<string, string> = {};
    const fields: Array<keyof Partial<Task> | string> = ['title','description',
      values.status === 'Completed' ? 'completedDate' : 'dueDate','projectId'];
    for (const f of fields) {
      const msg = validateField(String(f), (values as any)[f]);
      if (msg) errs[String(f)] = msg;
    }
    return errs;
  }, [values]);

  // Only show errors for touched fields or after first submit
  useEffect(() => {
    const display: Record<string,string> = {};
    Object.entries(allErrors).forEach(([key, msg]) => {
      if (submittedOnce || touched[key]) display[key] = msg;
    });
    setFieldErrors(display);
  }, [allErrors, touched, submittedOnce]);

  useEffect(()=>{
    if (!open) return;
    setValues(task ?? { status: 'ToDo', priority: 'Medium' });
    setFieldErrors({});
    setTouched({});
    setSubmittedOnce(false);
    // load options
    getProjects().then(ps => {
      const active = ps.filter(p => p.status !== 'Completed');
      // When editing, if the task belongs to a completed project, keep it in the list
      const selected = task ? ps.find(p => p.id === task.projectId) : undefined;
      const list = selected && selected.status === 'Completed' ? [...active, selected] : active;
      setProjects(list.map(p=>({ id: p.id, name: p.name })));
    });
    getUsers().then(us => {
      const active = us.filter(u => (u as any).status !== 'Inactive');
      // Preserve selected user if editing and currently inactive
      const selected = task ? us.find(u => u.id === task.assignedToUserId) : undefined;
      const list = selected && (selected as any).status === 'Inactive' ? [...active, selected] : active;
      setUsers(list.map(u=>({ id: u.id, name: u.name })));
    });
  }, [task, open]);

  const markTouched = (field: string) => setTouched(t => ({ ...t, [field]: true }));

  const submit = async () => {
    setSubmittedOnce(true);
    setSubmitting(true);

    // Do not block submission purely on client validation; rely on server to be source of truth
    // Still compute current client errors for immediate feedback
    if (Object.keys(allErrors).length > 0) setFieldErrors(allErrors);

    try {
      const payload = {
        ...values,
        assignedToUserId: values.assignedToUserId ?? null,
        // Remove completedDate if status is not Completed
        ...(values.status !== 'Completed' && { completedDate: undefined }),
        // Remove dueDate if status is Completed
        ...(values.status === 'Completed' && { dueDate: undefined }),
      } as unknown as Task;

      if (values.id) await updateTask(values.id, payload);
      else await createTask(payload);

      onSaved();
      onClose();
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { errors?: Record<string, string[]> } } };
      const dict = (axiosError?.response?.data?.errors ?? {}) as Record<string,string[]>;
      const flat: Record<string,string> = {};

      Object.entries(dict).forEach(([k,v])=> flat[k] = Array.isArray(v) ? v[0] : String(v));

      // Normalize keys coming from FluentValidation (could be '$.field' or 'Field')
      const normalized: Record<string,string> = {};
      for (const [k, msg] of Object.entries(flat)) {
        const key = k.replace(/^\$\.?/, '');
        const camel = key.charAt(0).toLowerCase() + key.slice(1);
        normalized[camel] = msg;
      }
      // Surface any non-field error under 'form'
      if (flat['command']) normalized['form'] = 'Request was not understood by the server. Please try again.';

      setFieldErrors(normalized);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = (newStatus: Status) => {
    setValues(v => ({
      ...v,
      status: newStatus,
      // Clear completedDate when status changes from Completed
      ...(newStatus !== 'Completed' && { completedDate: undefined }),
      // Set completedDate to current date when status becomes Completed
      ...(newStatus === 'Completed' && { completedDate: new Date().toISOString().slice(0, 10) })
    }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{values.id?'Edit Task':'New Task'}</DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField
            id="task-form-title"
            label="Title"
            value={values.title ?? ''}
            onChange={(e)=>setValues(v=>({ ...v, title: e.target.value }))}
            onBlur={()=>markTouched('title')}
            error={!!fieldErrors.title}
            helperText={fieldErrors.title}
            required
          />

          <TextField
            label="Description"
            value={values.description ?? ''}
            onChange={(e)=>setValues(v=>({ ...v, description: e.target.value }))}
            onBlur={()=>markTouched('description')}
            multiline
            rows={3}
            error={!!fieldErrors.description}
            helperText={fieldErrors.description}
            required
          />

          {values.status !== 'Completed' && (
            <TextField
              type="date"
              label="Due"
              InputLabelProps={{ shrink: true }}
              value={values.dueDate?.slice(0,10) ?? ''}
              onChange={(e)=>setValues(v=>({ ...v, dueDate: e.target.value }))}
              onBlur={()=>markTouched('dueDate')}
              error={!!fieldErrors.dueDate}
              helperText={fieldErrors.dueDate}
              required
            />
          )}

          {values.status === 'Completed' && (
            <TextField
              type="date"
              label="Completed Date"
              InputLabelProps={{ shrink: true }}
              value={values.completedDate?.slice(0,10) ?? ''}
              onChange={(e)=>setValues(v=>({ ...v, completedDate: e.target.value }))}
              onBlur={()=>markTouched('completedDate')}
              error={!!fieldErrors.completedDate}
              helperText={fieldErrors.completedDate}
              required
            />
          )}

          <FormControl>
            <InputLabel>Priority</InputLabel>
            <Select
              label="Priority"
              value={(values.priority as Priority) ?? 'Medium'}
              onChange={(e)=>setValues(v=>({ ...v, priority: e.target.value as Priority }))}
              onBlur={()=>markTouched('priority')}
            >
              {['Low','Medium','High'].map(p=> <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={(values.status as Status) ?? 'ToDo'}
              onChange={(e)=>handleStatusChange(e.target.value as Status)}
              onBlur={()=>markTouched('status')}
            >
              <MenuItem value="ToDo">To Do</MenuItem>
              <MenuItem value="InProgress">In Progress</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </Select>
          </FormControl>

          <FormControl error={!!fieldErrors.projectId}>
            <InputLabel>Project</InputLabel>
            <Select
              label="Project"
              value={values.projectId ?? ''}
              onChange={(e)=>setValues(v=>({ ...v, projectId: e.target.value }))}
              onBlur={()=>markTouched('projectId')}
              required
            >
              {projects.map(p=> <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl>
            <InputLabel>Assignee</InputLabel>
            <Select
              label="Assignee"
              value={values.assignedToUserId ?? ''}
              onChange={(e)=>setValues(v=>({ ...v, assignedToUserId: (e.target.value || undefined) as string|undefined }))}
              onBlur={()=>markTouched('assignedToUserId')}
            >
              <MenuItem value=""><em>Unassigned</em></MenuItem>
              {users.map(u=> <MenuItem key={u.id} value={u.id}>{u.name}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={submitting}
          onClick={submit}
        >
          {submitting? <CircularProgress size={18}/> : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
