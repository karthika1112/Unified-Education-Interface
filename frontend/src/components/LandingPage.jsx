import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ClipboardCheck, CalendarCheck, BarChart2, Megaphone, LayoutDashboard } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => (
  <main className="landing">
    {/* Hero */}
    <section className="hero" id="home">
      <h1>One Platform. Every Academic Need.</h1>
      <p className="hero__desc">
        UEI connects students, teachers, and administrators in a single, modern interface.
      </p>
      <div className="hero__actions">
        <Link to="/login" className="btn btn--primary">Get Started</Link>
        <a href="#features" className="btn btn--secondary">Explore Features</a>
      </div>
    </section>

    {/* Role cards */}
    <section className="roles">
      <h2>Portals</h2>
      <div className="roles__grid">
        <div className="role-card">
          <BookOpen size={48} className="role-card__icon" />
          <h3>Student Portal</h3>
          <p>Access materials, submit assignments, view grades.</p>
        </div>
        <div className="role-card">
          <ClipboardCheck size={48} className="role-card__icon" />
          <h3>Teacher Portal</h3>
          <p>Create content, grade work, manage attendance.</p>
        </div>
        <div className="role-card">
          <LayoutDashboard size={48} className="role-card__icon" />
          <h3>Admin Portal</h3>
          <p>Oversee users, departments, analytics and announcements.</p>
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="features" id="features">
      <h2>Features</h2>
      <div className="features__grid">
        <div className="feature-card">
          <BookOpen size={40} />
          <h4>Study Material Management</h4>
        </div>
        <div className="feature-card">
          <ClipboardCheck size={40} />
          <h4>Assignment Management</h4>
        </div>
        <div className="feature-card">
          <CalendarCheck size={40} />
          <h4>Attendance Tracking</h4>
        </div>
        <div className="feature-card">
          <BarChart2 size={40} />
          <h4>Academic Performance</h4>
        </div>
        <div className="feature-card">
          <Megaphone size={40} />
          <h4>Announcements</h4>
        </div>
        <div className="feature-card">
          <LayoutDashboard size={40} />
          <h4>Centralized Dashboard</h4>
        </div>
      </div>
    </section>

    {/* About */}
    <section className="about" id="about">
      <h2>About UEI</h2>
      <p>
        Unified Educational Interface (UEI) is built to streamline academic workflows, providing a clean, responsive UI for all stakeholders.
      </p>
    </section>

    {/* Footer */}
    <footer className="footer" id="contact">
      <p>© {new Date().getFullYear()} UEI. All rights reserved.</p>
    </footer>
  </main>
);

export default LandingPage;
