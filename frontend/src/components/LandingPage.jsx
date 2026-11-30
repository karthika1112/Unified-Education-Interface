import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Users,
  UserCheck2,
  Layers,
  BookOpen,
  FolderOpen,
  CalendarCheck2,
  Award,
  FileCheck2,
  BarChart3,
  Megaphone,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandLogo from './common/BrandLogo.jsx';
import './LandingPage.css';

const ROLE_DASHBOARD_MAP = {
  admin: '/admin/dashboard',
  teacher: '/teacher/dashboard',
  student: '/student/dashboard',
};

const COMMUNITY_PILLARS = [
  {
    icon: GraduationCap,
    title: 'Students',
    desc: 'Centralized materials, assignments, attendance, and grades in one space.',
  },
  {
    icon: UserCheck2,
    title: 'Teachers',
    desc: 'Streamlined subject delivery, coursework grading, and session attendance.',
  },
  {
    icon: Layers,
    title: 'Departments',
    desc: 'Structured academic units linking subjects, faculty, and student cohorts.',
  },
  {
    icon: FolderOpen,
    title: 'Learning Resources',
    desc: 'Role-protected study materials organized by subject for instant access.',
  },
];

const PLATFORM_FEATURES = [
  {
    icon: Users,
    title: 'Student Management',
    desc: 'Register, enroll, and manage student accounts with controlled portal access.',
  },
  {
    icon: UserCheck2,
    title: 'Teacher Management',
    desc: 'Onboard faculty members and assign them directly to academic subjects.',
  },
  {
    icon: Layers,
    title: 'Department Management',
    desc: 'Organize your institution into structured departments and academic units.',
  },
  {
    icon: BookOpen,
    title: 'Subject Management',
    desc: 'Maintain course catalogs, codes, and department mappings effortlessly.',
  },
  {
    icon: FolderOpen,
    title: 'Study Materials',
    desc: 'Upload, categorize, and securely share lecture notes and learning files.',
  },
  {
    icon: CalendarCheck2,
    title: 'Attendance Tracking',
    desc: 'Create class sessions, record attendance, and monitor student presence.',
  },
  {
    icon: Award,
    title: 'Marks & Performance',
    desc: 'Publish assessment scores, feedback, and subject-wise performance summaries.',
  },
  {
    icon: FileCheck2,
    title: 'Coursework Management',
    desc: 'Create assignments, track submissions, and grade student work online.',
  },
  {
    icon: BarChart3,
    title: 'Reports & Analytics',
    desc: 'Interactive charts and CSV exports for institution-wide academic insights.',
  },
  {
    icon: Megaphone,
    title: 'Announcements',
    desc: 'Publish campus-wide or audience-targeted notices across your community.',
  },
];

const ROLE_CARDS = [
  {
    role: 'Admin',
    subtitle: 'Institution Governance',
    image: '/assets/illustrations/role-admin.svg',
    alt: 'Administrator analytics and department management illustration',
    points: [
      'Manage users and role permissions',
      'Manage departments, subjects, and enrollments',
      'Monitor institution-wide reports and analytics',
    ],
  },
  {
    role: 'Teacher',
    subtitle: 'Instruction & Grading',
    image: '/assets/illustrations/role-teacher.svg',
    alt: 'Teacher instruction and coursework management illustration',
    points: [
      'Manage assigned subjects and cohorts',
      'Upload and organize learning materials',
      'Track attendance, coursework, and marks',
    ],
  },
  {
    role: 'Student',
    subtitle: 'Focused Learning',
    image: '/assets/illustrations/role-student.svg',
    alt: 'Student learning resources and academic progress illustration',
    points: [
      'Access subject-organized learning resources',
      'Submit coursework before deadlines',
      'Monitor attendance and academic progress',
    ],
  },
];

const PLATFORM_BENEFITS = [
  {
    title: 'Centralized Education Management',
    desc: 'Bring departments, subjects, faculty assignments, and student enrollments into a single unified system.',
  },
  {
    title: 'Role-Based Access',
    desc: 'Dedicated portals and protected APIs ensure Admins, Teachers, and Students see only what belongs to them.',
  },
  {
    title: 'Easy Learning Resource Access',
    desc: 'Authenticated file uploads and subject-filtered downloads keep study materials organized and secure.',
  },
  {
    title: 'Academic Performance Tracking',
    desc: 'Real-time attendance records, assessment marks, and coursework grading give clear visibility into progress.',
  },
  {
    title: 'Organized Communication',
    desc: 'Targeted announcements keep students and faculty aligned on academic schedules and campus updates.',
  },
  {
    title: 'Simple and Responsive Experience',
    desc: 'Built for desktop, tablet, and mobile screens with clean typography and distraction-free workflows.',
  },
];

const LandingPage = () => {
  const { user, isAuthenticated } = useAuth();
  const dashboardRoute = ROLE_DASHBOARD_MAP[user?.role] || '/login';

  return (
    <main className="uei-landing">
      {/* 1. Hero Section */}
      <section className="uei-hero" id="home">
        <div className="uei-hero__inner">
          <div className="uei-hero__content">
            <span className="uei-hero__badge">
              <Sparkles size={14} />
              <span>A Smarter Way to Learn &amp; Teach</span>
            </span>

            <h1 className="uei-hero__title">
              One Platform. <span>One Learning Community.</span>
            </h1>

            <p className="uei-hero__desc">
              Unified Education Interface (UEI) connects administrators, teachers, and students in
              one modern academic workspace—streamlining subjects, study materials, coursework,
              attendance, and performance analytics.
            </p>

            <div className="uei-hero__actions">
              {isAuthenticated ? (
                <Link to={dashboardRoute} className="uei-btn uei-btn--primary uei-btn--lg">
                  <LayoutDashboard size={18} />
                  <span>Go to Dashboard</span>
                </Link>
              ) : (
                <Link to="/register" className="uei-btn uei-btn--primary uei-btn--lg">
                  <span>Get Started</span>
                  <ArrowRight size={18} />
                </Link>
              )}
              <a href="#features" className="uei-btn uei-btn--outline uei-btn--lg">
                <span>Explore Features</span>
              </a>
            </div>

            <div className="uei-hero__trust">
              <ShieldCheck size={16} />
              <span>
                Built for unified education management with role-based security and real-time academic tracking.
              </span>
            </div>
          </div>

          <div className="uei-hero__visual">
            <div className="uei-hero__blob uei-hero__blob--top" aria-hidden="true" />
            <div className="uei-hero__blob uei-hero__blob--bottom" aria-hidden="true" />

            <div className="uei-hero__frame">
              <img
                src="/assets/illustrations/hero-learning-community.svg"
                alt="Educators and students collaborating in a modern digital classroom"
                className="uei-hero__image"
              />
            </div>

            <div className="uei-hero__float uei-hero__float--left">
              <div className="uei-hero__float-icon">
                <CheckCircle2 size={16} />
              </div>
              <div>
                <strong>Role-Based Portals</strong>
                <span>Admin · Teacher · Student</span>
              </div>
            </div>

            <div className="uei-hero__float uei-hero__float--right">
              <div className="uei-hero__float-icon uei-hero__float-icon--purple">
                <BarChart3 size={16} />
              </div>
              <div>
                <strong>Academic Tracking</strong>
                <span>Attendance, Marks &amp; Tasks</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Community Pillars Strip (non-numeric benefit statements) */}
      <section className="uei-pillars" aria-label="Platform Pillars">
        <div className="uei-landing__container">
          <div className="uei-pillars__grid">
            {COMMUNITY_PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="uei-pillar-item">
                <div className="uei-pillar-item__icon">
                  <Icon size={20} />
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section className="uei-section uei-section--white" id="features">
        <div className="uei-landing__container">
          <div className="uei-section__header">
            <span className="uei-section__eyebrow">Platform Capabilities</span>
            <h2 className="uei-section__title">
              Everything You Need for Better Education Management
            </h2>
            <p className="uei-section__subtitle">
              Purpose-built tools that replace disconnected spreadsheets and scattered folders with
              one cohesive academic platform.
            </p>
          </div>

          <div className="uei-features__grid">
            {PLATFORM_FEATURES.map(({ icon: Icon, title, desc }) => (
              <article key={title} className="uei-feature-card">
                <div className="uei-feature-card__icon">
                  <Icon size={22} />
                </div>
                <h3 className="uei-feature-card__title">{title}</h3>
                <p className="uei-feature-card__desc">{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Role-Based Experience Section */}
      <section className="uei-section uei-section--tinted">
        <div className="uei-landing__container">
          <div className="uei-section__header">
            <span className="uei-section__eyebrow">Tailored Workspaces</span>
            <h2 className="uei-section__title">Dedicated Portals for Every Role</h2>
            <p className="uei-section__subtitle">
              Each member of your institution gets a focused workspace designed around their daily
              responsibilities.
            </p>
          </div>

          <div className="uei-roles__grid">
            {ROLE_CARDS.map(({ role, subtitle, image, alt, points }) => (
              <article key={role} className="uei-role-card">
                <div className="uei-role-card__media">
                  <img src={image} alt={alt} />
                </div>
                <div className="uei-role-card__body">
                  <span className="uei-badge uei-badge--purple">{subtitle}</span>
                  <h3 className="uei-role-card__title">{role} Portal</h3>
                  <ul className="uei-role-card__list">
                    {points.map((point) => (
                      <li key={point}>
                        <CheckCircle2 size={16} />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Benefits Section (Alternating Layout) */}
      <section className="uei-section uei-section--white" id="about">
        <div className="uei-landing__container">
          <div className="uei-benefits-layout">
            <div className="uei-benefits-layout__visual">
              <img
                src="/assets/illustrations/benefits-collaboration.svg"
                alt="Connected academic workflows across departments, materials, attendance, and analytics"
                className="uei-benefits-layout__img"
              />
            </div>

            <div className="uei-benefits-layout__content">
              <span className="uei-section__eyebrow">Why Choose UEI</span>
              <h2 className="uei-section__title uei-section__title--left">
                Designed for Every Part of Your Learning Community
              </h2>
              <p className="uei-benefits-layout__intro">
                From institutional oversight to daily coursework submissions, UEI keeps academic
                operations structured, transparent, and easy to navigate.
              </p>

              <div className="uei-benefits-list">
                {PLATFORM_BENEFITS.map(({ title, desc }) => (
                  <div key={title} className="uei-benefit-item">
                    <div className="uei-benefit-item__check">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <h4>{title}</h4>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Call-to-Action Section */}
      <section className="uei-cta-section">
        <div className="uei-landing__container">
          <div className="uei-cta-card">
            <div className="uei-cta-card__content">
              <h2>Bring Your Learning Community Together.</h2>
              <p>
                Experience a more connected way to manage teaching, learning and academic progress.
              </p>
            </div>
            <div className="uei-cta-card__action">
              {isAuthenticated ? (
                <Link to={dashboardRoute} className="uei-btn uei-btn--lg uei-cta-btn">
                  <LayoutDashboard size={18} />
                  <span>Go to Dashboard</span>
                </Link>
              ) : (
                <Link to="/register" className="uei-btn uei-btn--lg uei-cta-btn">
                  <span>Get Started</span>
                  <ArrowRight size={18} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Professional Footer */}
      <footer className="uei-footer" id="contact">
        <div className="uei-landing__container">
          <div className="uei-footer__grid">
            <div className="uei-footer__brand">
              <BrandLogo variant="white" size="sm" />
              <p>
                A unified education management platform connecting students, teachers, and
                administrators with clarity and security.
              </p>
            </div>

            <div className="uei-footer__col">
              <h4>Quick Navigation</h4>
              <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About UEI</a></li>
                <li><a href="#features">Features</a></li>
              </ul>
            </div>

            <div className="uei-footer__col">
              <h4>Platform</h4>
              <ul>
                {isAuthenticated ? (
                  <li><Link to={dashboardRoute}>Go to Dashboard</Link></li>
                ) : (
                  <>
                    <li><Link to="/login">Login</Link></li>
                    <li><Link to="/register">Get Started</Link></li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="uei-footer__bottom">
            <p>© {new Date().getFullYear()} Unified Education Interface (UEI). All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default LandingPage;
