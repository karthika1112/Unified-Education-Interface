import React from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  FileCheck2,
  CalendarCheck2,
  Award,
  UserCheck,
} from 'lucide-react';
import PortalSidebar from './common/PortalSidebar.jsx';

const STUDENT_NAV_ITEMS = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/materials', label: 'Study Materials', icon: FolderOpen },
  { to: '/student/assignments', label: 'Assignments', icon: FileCheck2 },
  { to: '/student/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/student/marks', label: 'Marks & Performance', icon: Award },
  { to: '/student/profile', label: 'Profile', icon: UserCheck },
];

const StudentSidebar = () => (
  <PortalSidebar
    portalSubtitle="Student Portal"
    sectionLabel="Learning Space"
    navItems={STUDENT_NAV_ITEMS}
    logoutTitle="Sign out of Student session"
  />
);

export default StudentSidebar;
