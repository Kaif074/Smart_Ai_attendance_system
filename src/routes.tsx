import LoginPage from './pages/LoginPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import AdminStudentsPage from './pages/AdminStudentsPage';
import AttendanceHistoryPage from './pages/AttendanceHistoryPage';
import NotFound from './pages/NotFound';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/',
    element: <StudentDashboardPage />,
  },
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
    visible: false,
  },
  {
    name: 'Admin Students',
    path: '/admin/students',
    element: <AdminStudentsPage />,
    visible: false,
  },
  {
    name: 'Attendance History',
    path: '/admin/attendance',
    element: <AttendanceHistoryPage />,
    visible: false,
  },
  {
    name: 'Not Found',
    path: '/404',
    element: <NotFound />,
    visible: false,
  },
];

export default routes;
