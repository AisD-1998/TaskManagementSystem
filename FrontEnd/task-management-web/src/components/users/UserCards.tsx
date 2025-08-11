import { Fragment } from 'react';
import { Box, Card, CardContent, Chip, IconButton, Tooltip, Typography, Avatar } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import EmailIcon from '@mui/icons-material/Email';
import AssignmentIcon from '@mui/icons-material/Assignment';
import type { User } from '../../api/users';

export default function UserCards({ users, onEdit }: { users: User[]; onEdit: (u: User)=>void }) {
  const initials = (name: string) => name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  return (
    <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr 1fr' }} gap={2}>
      {users.map((u) => (
        <Card key={u.id} elevation={0} sx={{ borderRadius: 2, border: '1px solid #e5e7eb' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2}>
              <Box display="flex" gap={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main' }}>{initials(u.name)}</Avatar>
                <Box>
                  <Typography variant="h6" fontWeight={700}>{u.name}</Typography>
                  <Box display="flex" gap={1} alignItems="center" color="text.secondary">
                    <EmailIcon fontSize="small"/>
                    <Typography variant="body2">{u.email}</Typography>
                  </Box>
                </Box>
              </Box>
              <Tooltip title="Edit"><IconButton size="small" onClick={()=>onEdit(u)}><EditIcon fontSize="small"/></IconButton></Tooltip>
            </Box>
            <Box mt={2} display="flex" gap={1} alignItems="center" flexWrap="wrap">
              <Chip size="small" icon={<AssignmentIcon/>} label={`${u.assignedTaskCount} ${u.assignedTaskCount===1?'Task':'Tasks'}`} />
              <Chip size="small" color={u.status==='Inactive'?'default':'success'} label={u.status} />
            </Box>
          </CardContent>
        </Card>
      ))}
      {users.length===0 && (
        <Fragment>
          <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e5e7eb' }}>
            <CardContent>
              <Typography color="text.secondary">No users found</Typography>
            </CardContent>
          </Card>
        </Fragment>
      )}
    </Box>
  );
}


