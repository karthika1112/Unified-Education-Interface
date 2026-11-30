import React from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import './PlaceholderPage.css';

const PlaceholderPage = ({ title }) => (
  <div className="admin-dashboard-layout">
    <Sidebar />
    <div className="admin-main">
      <Header />
      <section className="placeholder">
        <h2>{title}</h2>
        <p>Coming Soon</p>
      </section>
    </div>
  </div>
);

export default PlaceholderPage;
