import { BrowserRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { 
  Box, 
  Drawer, 
  AppBar, 
  Toolbar, 
  Typography, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText,
  IconButton,
  useTheme,
  useMediaQuery,
  Container
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Task as TaskIcon,
  Folder as ProjectIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon
} from '@mui/icons-material';
import { useState } from 'react';
import TasksPage from './components/tasks/TasksPage';
import Dashboard from './components/Dashboard';
import ProjectsPage from './components/projects/ProjectsPage';
import UsersPage from './components/users/UsersPage';
import Settings from './components/Settings';
import Login from './components/Login';
import { getCurrentUserId, isManager } from './api/auth';

const drawerWidth = 240;

const baseMenu = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Tasks', icon: <TaskIcon />, path: '/tasks' },
  { text: 'Projects', icon: <ProjectIcon />, path: '/projects' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
];

function RequireAuth({ children }: { children: React.ReactElement }) {
  const uid = getCurrentUserId();
  const location = useLocation();
  if (!uid) return <Navigate to="/login" state={{ from: location }} replace/>;
  return children;
}

function ManagerRoute({ children }: { children: React.ReactElement }) {
  return isManager() ? children : <Navigate to="/" replace/>;
}

function AppShell() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isLogin = location.pathname === '/login';

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = isManager() ? [...baseMenu.slice(0,3), { text: 'Users', icon: <PeopleIcon />, path: '/users' }, baseMenu[3]] : baseMenu;

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700 }}>
          Task Manager
        </Typography>
      </Toolbar>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              component={NavLink}
              to={item.path}
              end={item.path === '/'}
              sx={{
                mx: 1,
                borderRadius: 1,
                '&.active': {
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                },
              }}
              onClick={() => isMobile && setMobileOpen(false)}
            >
              <ListItemIcon sx={{ 
                color: 'inherit',
                minWidth: 40 
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Mobile App Bar */}
        {!isLogin && isMobile && (
          <AppBar
            position="fixed"
            sx={{
              width: { sm: `calc(100% - ${drawerWidth}px)` },
              ml: { sm: `${drawerWidth}px` },
              display: { sm: 'none' },
            }}
          >
            <Toolbar>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" noWrap component="div">
                Task Manager
              </Typography>
            </Toolbar>
          </AppBar>
        )}

        {/* Desktop Drawer */}
        {!isLogin && (
          <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
            <Drawer
              variant={isMobile ? 'temporary' : 'permanent'}
              open={isMobile ? mobileOpen : true}
              onClose={handleDrawerToggle}
              ModalProps={{ keepMounted: true }}
              sx={{
                display: { xs: 'block' },
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: drawerWidth,
                  borderRight: '1px solid',
                  borderColor: 'divider',
                },
              }}
            >
              {drawer}
            </Drawer>
          </Box>
        )}

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            mt: { xs: 7, sm: 0 }, // Add top margin for mobile app bar
          }}
        >
          <Container maxWidth="xl" sx={{ py: 2 }}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
              <Route path="/tasks" element={<RequireAuth><TasksPage /></RequireAuth>} />
              <Route path="/projects" element={<RequireAuth><ProjectsPage /></RequireAuth>} />
              <Route path="/users" element={<RequireAuth><ManagerRoute><UsersPage /></ManagerRoute></RequireAuth>} />
              <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
              <Route path="*" element={<Navigate to="/" replace/>} />
            </Routes>
          </Container>
        </Box>
      </Box>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
