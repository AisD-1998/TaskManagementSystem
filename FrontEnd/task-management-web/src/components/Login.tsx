import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, Card, CardContent, Container, TextField, Typography, Alert } from '@mui/material';
import { login, isManager } from '../api/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation() as any;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setLoading(true);
    try {
      await login({ email, password });
      const redirectTo = location.state?.from?.pathname ?? (isManager() ? '/' : '/tasks');
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err?.response?.status === 401 ? 'Invalid credentials' : 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 12 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" fontWeight={700} gutterBottom>Login</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={onSubmit} display="flex" flexDirection="column" gap={2}>
            <TextField label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
            <TextField label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
            <Button type="submit" variant="contained" disabled={loading}>Sign In</Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}


