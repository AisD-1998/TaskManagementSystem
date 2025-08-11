import {
  Avatar,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Chip,
  Box
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import AssignmentIcon from '@mui/icons-material/Assignment';
import type { User } from '../../api/users';

export default function UserTable({ users, onEdit }: { users: User[]; onEdit: (u: User)=>void }) {
  const initials = (name: string) => name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  return (
    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>User</TableCell>
            <TableCell>Email</TableCell>
            <TableCell align="center">Tasks</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map(u => (
            <TableRow key={u.id} hover>
              <TableCell>
                <Box display="flex" alignItems="center" gap={1.5}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 28, height: 28 }}>{initials(u.name)}</Avatar>
                  {u.name}
                </Box>
              </TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell align="center"><Chip size="small" icon={<AssignmentIcon/>} label={u.assignedTaskCount}/></TableCell>
              <TableCell><Chip size="small" color={u.status==='Inactive'?'default':'success'} label={u.status}/></TableCell>
              <TableCell align="right">
                <Tooltip title="Edit"><IconButton size="small" onClick={()=>onEdit(u)}><EditIcon fontSize="small"/></IconButton></Tooltip>
              </TableCell>
            </TableRow>
          ))}
          {users.length===0 && (
            <TableRow>
              <TableCell colSpan={5}>
                <Box p={2} textAlign="center" color="text.secondary">No users found</Box>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}


