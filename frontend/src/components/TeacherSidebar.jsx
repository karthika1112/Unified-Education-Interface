import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  FileCheck2,
  CalendarCheck2,
  Award,
  UserCheck,
} from 'lucide-react';
import PortalSidebar from './common/PortalSidebar.jsx';

const TEACHER_NAV_ITEMS = [
  { to: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/teacher/subjects', label: 'My Subjects', icon: BookOpen },
  { to: '/teacher/materials', label: 'Study Materials', icon: FolderOpen },
  { to: '/teacher/assignments', label: 'Coursework', icon: FileCheck2 },
  { to: '/teacher/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/teacher/marks', label: 'Marks & Performance', icon: Award },
  { to: '/teacher/profile', label: 'Profile', icon: UserCheck },
];

const TeacherSidebar = () => (
  <PortalSidebar
    portalSubtitle="Teacher Portal"
    sectionLabel="Instructor Space"
    navItems={TEACHER_NAV_ITEMS}
    logoutTitle="Sign out of Teacher session"
  />
);

export default TeacherSidebar;
