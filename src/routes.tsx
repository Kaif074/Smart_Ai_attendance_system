import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import SelfRegisterPage from './pages/SelfRegisterPage';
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
    name: 'Live Attendance',
    path: '/',
    element: <DashboardPage />,
  },
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
    visible: false,
  },
  {
    name: 'Self Register',
    path: '/self-register',
    element: <SelfRegisterPage />,
    visible: false,
  },
  {
    name: 'My Dashboard',
    path: '/my-dashboard',
    element: <StudentDashboardPage />,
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
