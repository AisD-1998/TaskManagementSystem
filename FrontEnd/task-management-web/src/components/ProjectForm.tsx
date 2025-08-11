import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
// Removed decorative icons to simplify the dialog like TaskForm
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createProject, updateProject } from '../api/projects';
import type { Project } from '../api/projects';
import { isManager } from '../api/auth';

// Zod schema: dates are optional strings; payload conversion will map empty string -> null
const projectSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Project name is required')
      .max(100, 'Project name cannot exceed 100 characters'),
    description: z
      .string()
      .max(500, 'Description cannot exceed 500 characters')
      .optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.enum(['Active','Completed'])
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.endDate) > new Date(data.startDate);
    },
    { message: 'End date must be after start date', path: ['endDate'] }
  );

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectFormProps {
  open: boolean;
  onClose: () => void;
  project?: Project | null;
  onSuccess: () => void;
}

export default function ProjectForm({ open, onClose, project, onSuccess }: ProjectFormProps) {
  if (!isManager()) return null;
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'Active'
    }
  });

  useEffect(() => {
    if (open) {
      if (project) {
        reset({
          name: project.name,
          description: project.description || '',
          startDate: project.startDate ? project.startDate.split('T')[0] : '',
          endDate: project.endDate ? project.endDate.split('T')[0] : '',
          status: project.status,
        });
      } else {
        reset({ name: '', description: '', startDate: '', endDate: '', status: 'Active' });
      }
      setErrorMessages([]);
    }
  }, [open, project, reset]);

  const toFriendlyMessages = (err: unknown): string[] => {
    const axiosError = err as { response?: { data?: { errors?: Record<string, string[] | string>; detail?: string } } };
    if (axiosError?.response?.data?.errors) {
      const dict = axiosError.response.data.errors;
      const mapLabel = (k: string) => ({
        Name: 'Project name',
        Description: 'Description',
        StartDate: 'Start date',
        EndDate: 'End date',
      } as Record<string, string>)[k] || k.replace(/^\$\.?/, '').replace(/([A-Z])/g, ' $1').trim();

      return Object.entries(dict).flatMap(([key, value]) => {
        const msgs = Array.isArray(value) ? value : [value];
        return msgs.map((m) => `${mapLabel(key)}: ${m}`);
      });
    }

    const detail: string | undefined = axiosError?.response?.data?.detail || (err as Error)?.message;
    if (detail) {
      const friendly: string[] = [];
      if (/startdate/i.test(detail) && /could not be converted/i.test(detail)) {
        friendly.push('Start date must be a valid date or left empty.');
      }
      if (/enddate/i.test(detail) && /could not be converted/i.test(detail)) {
        friendly.push('End date must be a valid date or left empty.');
      }
      if (/command field is required/i.test(detail)) {
        friendly.push('Request was not understood by the server. Please try again.');
      }
      return friendly.length ? friendly : [detail];
    }

    return ['Failed to save project. Please check the form and try again.'];
  };

  const onSubmit = async (data: ProjectFormData) => {
    try {
      setErrorMessages([]);
      const payload = {
        name: data.name,
        description: data.description || undefined,
        startDate: data.startDate || undefined,
        endDate: data.endDate || undefined,
        status: data.status,
      };

      if (project) {
        await updateProject(project.id, payload);
        
      } else {
        await createProject(payload);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setErrorMessages(toFriendlyMessages(err));
    }
  };

  const handleClose = () => {
    setErrorMessages([]);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{project ? 'Edit Project' : 'New Project'}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          {errorMessages.length > 0 && (
            <Alert severity="error" sx={{ mb: 3 }}>
              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                {errorMessages.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </Alert>
          )}

          <Box display="flex" flexDirection="column" gap={3}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Project Name"
                  fullWidth
                  variant="outlined"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                  variant="outlined"
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              )}
            />

            <Box display="flex" gap={2}>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Start Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.startDate}
                    helperText={errors.startDate?.message}
                  />
                )}
              />

              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="End Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.endDate}
                    helperText={errors.endDate?.message}
                  />
                )}
              />
            </Box>

            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select label="Status" value={field.value} onChange={field.onChange}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={18} /> : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
