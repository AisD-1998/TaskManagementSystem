import { useState } from 'react';
import { Container, Typography, Card, CardContent, Box, Button, Alert, TextField } from '@mui/material';
import { Logout as LogoutIcon, Lock as LockIcon } from '@mui/icons-material';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changePassword } from '../api/users';
import { getCurrentUserId, logout } from '../api/auth';

const schema = z
  .object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function Settings() {
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setSuccess(null);
    setError(null);
    try {
      const id = getCurrentUserId();
      if (!id) throw new Error('You are not logged in.');
      await changePassword(null, data.newPassword);
      setSuccess('Password updated successfully.');
      reset({ newPassword: '', confirmPassword: '' });
    } catch (e) {
      setError((e as Error).message ?? 'Failed to update password');
    }
  };

  const handleLogout = () => logout();

  return (
    <Container maxWidth="sm" sx={{ mt: 6, mb: 6 }}>
      <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>Account Settings</Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <LockIcon color="primary" />
            <Typography variant="h6" fontWeight={600}>Change Password</Typography>
          </Box>

          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={2}>
            <TextField
              label="New Password"
              type="password"
              {...register('newPassword')}
              error={!!errors.newPassword}
              helperText={errors.newPassword?.message}
            />
            <TextField
              label="Confirm Password"
              type="password"
              {...register('confirmPassword')}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
            />
            <Button type="submit" variant="contained" disabled={isSubmitting}>Update Password</Button>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <LogoutIcon color="primary" />
            <Typography variant="h6" fontWeight={600}>Logout</Typography>
          </Box>
          <Button color="error" variant="outlined" onClick={handleLogout}>Logout</Button>
        </CardContent>
      </Card>
    </Container>
  );
}
