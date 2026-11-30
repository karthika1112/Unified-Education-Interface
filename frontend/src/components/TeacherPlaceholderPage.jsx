import React from 'react';
import Header from './Header.jsx';
import TeacherSidebar from './TeacherSidebar.jsx';
import { Sparkles } from 'lucide-react';
import './DashboardLayout.css';
import './Dashboard.css';

const TeacherPlaceholderPage = ({ title, moduleName, description }) => (
  <div className="admin-dashboard-layout">
    <TeacherSidebar />
    <div className="admin-main">
      <Header title={title} />
      <main className="admin-content-area">
        <div className="mgmt-container">
          <div className="mgmt-header">
            <div className="mgmt-title-group">
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          </div>

          <div className="mgmt-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div className="table-empty-state">
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-50)',
                color: 'var(--primary-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                <Sparkles size={32} />
              </div>
              <h4>{moduleName} Module Under Development</h4>
              <p>
                This module is scheduled for implementation in the upcoming sprint.
                All navigation, permissions, and session authentications are configured and ready.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
);

export default TeacherPlaceholderPage;
