import React from 'react';
import {
  LayoutDashboard,
  Users,
  Layers,
  BookOpen,
  UserCheck,
  Megaphone,
  UserCheck2,
  GraduationCap,
  BarChart3,
} from 'lucide-react';
import PortalSidebar from './common/PortalSidebar.jsx';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/departments', label: 'Departments', icon: Layers },
  { to: '/admin/subjects', label: 'Subject Management', icon: BookOpen },
  { to: '/admin/assignments', label: 'Teacher Assignments', icon: UserCheck2 },
  { to: '/admin/enrollments', label: 'Student Enrollments', icon: GraduationCap },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCheck },
];

const Sidebar = () => (
  <PortalSidebar
    portalSubtitle="Admin Workspace"
    sectionLabel="Administration"
    navItems={ADMIN_NAV_ITEMS}
    logoutTitle="Sign out of Admin session"
  />
);

export default Sidebar;
