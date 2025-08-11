import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  useDroppable
} from '@dnd-kit/core';
import { SortableContext, useSortable, rectSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Paper, Typography, Chip, IconButton, Tooltip, Divider, Snackbar, Alert } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FlagIcon from '@mui/icons-material/Flag';
import PersonIcon from '@mui/icons-material/Person';
import type { Task, Status } from '../../types/task';
import { getTasks, reorderTask, deleteTask, type TaskFilters } from '../../api/tasks';
import { getCurrentUserId, isManager } from '../../api/auth';
import TaskForm from '../TaskForm';

const statusOrder: Status[] = ['ToDo', 'InProgress', 'Completed'];
const statusLabel = (s: Status) => (s === 'ToDo' ? 'To Do' : s === 'InProgress' ? 'In Progress' : 'Completed');
const priorityColor: Record<string, 'success' | 'warning' | 'error' | 'secondary'> = {
  Low: 'success',
  Medium: 'warning',
  High: 'error'
};

function SortableCard({ task, onEdit, onDelete }: { task: Task; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 } as const;
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
      <Paper ref={setNodeRef} style={style} elevation={2} sx={{ p: 1.25, borderRadius: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="start" gap={1}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} noWrap title={task.title}>
              {task.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap title={task.description}>
              {task.description}
            </Typography>
            <Box display="flex" gap={1} mt={1} alignItems="center" flexWrap="wrap">
              <Chip size="small" variant="filled" color={priorityColor[task.priority] ?? 'secondary'} label={task.priority} icon={<FlagIcon />} />
              {(() => {
                const dateStr = task.status === 'Completed' && task.completedDate
                  ? new Date(task.completedDate).toLocaleDateString()
                  : task.dueDate
                  ? new Date(task.dueDate).toLocaleDateString()
                  : undefined;
                return dateStr ? <Chip size="small" variant="outlined" label={dateStr} icon={<AccessTimeIcon />} /> : null;
              })()}
              {task.assignedToName && <Chip size="small" variant="outlined" label={task.assignedToName} icon={<PersonIcon />} title={task.assignedToName} />}
              {task.projectName && <Chip size="small" variant="outlined" label={task.projectName} title={task.projectName} />}
            </Box>
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            <Tooltip title="Drag">
              <span {...attributes} {...listeners}>
                <DragIndicatorIcon fontSize="small" />
              </span>
            </Tooltip>
            {isManager() && (
              <>
                <Tooltip title="Edit">
                  <IconButton size="small" onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onDelete(); }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Box>
        </Box>
      </Paper>
    </motion.div>
  );
}

function ColumnContainer({ id, title, count, children }: { id: Status; title: string; count: number; children: React.ReactNode }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  return (
    <Paper
      ref={setNodeRef}
      elevation={0}
      sx={{
        p: 1.5,
        borderRadius: 2,
        minHeight: 500,
        bgcolor: isOver ? '#f1f5f9' : '#ffffff',
        border: isOver ? '2px dashed #93c5fd' : '1px solid #e5e7eb',
        transition: 'background-color 120ms ease, border-color 120ms ease'
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>
        <Chip label={count} size="small" />
      </Box>
      <Divider sx={{ mb: 1 }} />
      {children}
    </Paper>
  );
}

export default function KanbanBoard({ filters }: { filters: TaskFilters }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [toast, setToast] = useState<{ msg: string; sev: 'success' | 'error' } | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Allow toolbar button to open the modal
  useEffect(() => {
    const handler = () => {
      setEditing(null);
      setFormOpen(true);
    };
    window.addEventListener('open-task-form', handler as EventListener);
    return () => window.removeEventListener('open-task-form', handler as EventListener);
  }, []);

  const reload = async () => {
    setTasks(await getTasks(filters));
  };
  useEffect(() => {
    reload();
  }, [filters]);

  const grouped = useMemo(() => {
    const map: Record<Status, Task[]> = { ToDo: [], InProgress: [], Completed: [] };
    for (const t of tasks) map[t.status].push(t);
    (Object.keys(map) as Status[]).forEach((k) =>
      map[k].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0) || new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      )
    );
    return map;
  }, [tasks]);

  const onDragStart = (e: DragStartEvent) => {
    setActiveId(e.active.id as string);
  };

  const onDragEnd = async (e: DragEndEvent) => {
    const id = e.active.id as string;
    // Destination can be a column id or another task id inside a column
    const overId = e.over?.id as string | undefined;
    if (!overId) {
      setActiveId(null);
      return;
    }

    let overCol: Status | undefined = undefined;
    if ((statusOrder as string[]).includes(overId)) {
      overCol = overId as Status;
    } else {
      const overTask = tasks.find((x) => x.id === overId);
      if (overTask) overCol = overTask.status;
    }
    if (!overCol) {
      setActiveId(null);
      return;
    }

    const t = tasks.find((x) => x.id === id);
    if (!t) return;

    const uid = getCurrentUserId();
    // Permissions: manager or assignee can move
    if (!isManager() && (!uid || t.assignedToUserId !== uid)) return;

    const destList = grouped[overCol];
    const newOrder = (destList[destList.length - 1]?.order ?? destList.length - 1) + 1;
    const updated: Task = { ...t, status: overCol, order: newOrder };

    const backup = tasks;
    // Optimistic update
    setTasks((prev) => prev.map((x) => (x.id === id ? updated : x)));
    try {
      await reorderTask(id, { status: overCol });
    } catch {
      setTasks(backup);
      setToast({ msg: 'Move failed', sev: 'error' });
    } finally {
      setActiveId(null);
    }
  };

  const onEdit = (task: Task) => {
    setEditing(task);
    setFormOpen(true);
  };
  const onDelete = async (id: string) => {
    const backup = tasks;
    setTasks(tasks.filter((t) => t.id !== id));
    try {
      await deleteTask(id);
    } catch {
      setTasks(backup);
      setToast({ msg: 'Delete failed', sev: 'error' });
    }
  };

  return (
    <Box sx={{ bgcolor: 'transparent' }}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <Box display="grid" gridTemplateColumns={{ xs: '1fr', lg: 'repeat(3, 1fr)' }} gap={2}>
          {statusOrder.map((status) => (
            <ColumnContainer key={status} id={status} title={statusLabel(status)} count={grouped[status].length}>
              <SortableContext items={grouped[status].map((t) => t.id)} strategy={rectSortingStrategy}>
                <Box display="flex" flexDirection="column" gap={1}>
                  <AnimatePresence initial={false}>
                    {grouped[status].map((task) => (
                      <SortableCard key={task.id} task={task} onEdit={() => onEdit(task)} onDelete={() => onDelete(task.id)} />
                    ))}
                  </AnimatePresence>
                </Box>
              </SortableContext>
            </ColumnContainer>
          ))}
        </Box>
        <DragOverlay dropAnimation={{ duration: 150 }}>
          {(() => {
            const t = tasks.find((x) => x.id === activeId);
            if (!t) return null;
            return (
              <Paper elevation={6} sx={{ p: 1.25, borderRadius: 3, width: 320 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap title={t.title}>
                  {t.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap title={t.description}>
                  {t.description}
                </Typography>
              </Paper>
            );
          })()}
        </DragOverlay>
      </DndContext>

      <TaskForm open={formOpen} onClose={() => setFormOpen(false)} task={editing} onSaved={reload} />

      <Snackbar
        open={!!toast}
        autoHideDuration={2000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={toast?.sev ?? 'success'} sx={{ width: '100%' }}>
          {toast?.msg ?? ''}
        </Alert>
      </Snackbar>
    </Box>
  );
}
