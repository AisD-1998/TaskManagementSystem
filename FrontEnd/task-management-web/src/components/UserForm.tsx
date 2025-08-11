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
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
// Removed header icons to follow simplified form design
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createUser, updateUser } from '../api/users';
import type { User } from '../api/users';

const userSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name cannot exceed 100 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address').max(255, 'Email cannot exceed 255 characters'),
  status: z.enum(['Active','Inactive']),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .or(z.literal(''))
    .optional(),
});

type UserFormData = z.infer<typeof userSchema>;

interface UserFormProps {
  open: boolean;
  onClose: () => void;
  user?: User | null;
  onSuccess: () => void;
}

export default function UserForm({ open, onClose, user, onSuccess }: UserFormProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      email: '',
      status: 'Active',
      password: '',
    }
  });

  const watchedName = watch('name');

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  useEffect(() => {
    if (open) {
      if (user) {
        reset({
          name: user.name,
          email: user.email,
          status: (user as any).status ?? 'Active',
          password: '',
        });
      } else {
        reset({
          name: '',
          email: '',
          status: 'Active',
          password: '',
        });
      }
    }
  }, [open, user, reset]);

  const onSubmit = async (data: UserFormData) => {
    try {
      setError(null);
      if (user) {
        const { name, email, status, password } = data as any;
        await updateUser(user.id, { name, email, status, password: password || undefined });
      } else {
        const payload = { name: (data as any).name, email: (data as any).email, password: (data as any).password!, status: (data as any).status };
        await createUser(payload as any);
      }
      onSuccess();
      onClose();
        } catch (err: unknown) {
      console.error('User submission error:', err);

      const axiosError = err as { response?: { data?: { errors?: Record<string, string[] | string>; title?: string; detail?: string } } };
      if (axiosError?.response?.data?.errors) {
        const validationErrors = axiosError.response.data.errors;
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]: [string, string[] | string]) => {
            const fieldMessages = Array.isArray(messages) ? messages : [messages];
            return `${field}: ${fieldMessages.join(', ')}`;
          })
          .join('; ');
        setError(errorMessages);
      } else if (axiosError?.response?.data?.title) {
        setError(axiosError.response.data.title);
      } else if (axiosError?.response?.data?.detail) {
        setError(axiosError.response.data.detail);
      } else if ((err as Error)?.message) {
        setError((err as Error).message);
      } else {
        setError('Failed to save user. Please check all required fields.');
      }
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{user ? 'Edit User' : 'New User'}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}
          
          <Box display="flex" flexDirection="column" gap={3} alignItems="center">
            {/* Avatar Preview */}
            <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
              <Avatar 
                sx={{ 
                  width: 80, 
                  height: 80, 
                  bgcolor: 'primary.main',
                  fontSize: 24,
                  fontWeight: 'bold'
                }}
              >
                {getInitials(watchedName || '')}
              </Avatar>
              <Box textAlign="center">
                <Box component="span" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                  Avatar Preview
                </Box>
              </Box>
            </Box>

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Full Name"
                  fullWidth
                  variant="outlined"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                />
              )}
            />

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email Address"
                  type="email"
                  fullWidth
                  variant="outlined"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                />
              )}
            />

            {!user && (
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type="password"
                    fullWidth
                    variant="outlined"
                    error={!!errors.password}
                    helperText={(errors as any).password?.message as any}
                  />
                )}
              />
            )}

            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select label="Status" value={field.value} onChange={field.onChange}>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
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
