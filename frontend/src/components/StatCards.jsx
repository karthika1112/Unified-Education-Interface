import React, { useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance.js';
import { Users, GraduationCap, School, CheckCircle2, AlertOctagon } from 'lucide-react';
import './StatCards.css';

const StatCards = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchStats = async () => {
      try {
        const { data } = await axiosInstance.get('/admin/stats');
        if (isMounted) {
          setStats(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load real-time statistics');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchStats();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="stat-cards-grid">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="stat-card-skeleton">
            <div className="skeleton-bar" style={{ width: '40px', height: '40px', borderRadius: '10px' }} />
            <div style={{ marginTop: '1rem' }}>
              <div className="skeleton-bar" style={{ width: '60px', height: '28px', marginBottom: '0.4rem' }} />
              <div className="skeleton-bar" style={{ width: '100px', height: '14px' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="stat-cards-error">{error}</div>;
  }

  const { totalUsers = 0, totalStudents = 0, totalTeachers = 0, activeUsers = 0, inactiveUsers = 0 } = stats || {};

  const cards = [
    { label: 'Total Enrolled Users', value: totalUsers, icon: <Users size={22} />, color: 'purple' },
    { label: 'Total Students', value: totalStudents, icon: <GraduationCap size={22} />, color: 'blue' },
    { label: 'Faculty & Teachers', value: totalTeachers, icon: <School size={22} />, color: 'emerald' },
    { label: 'Active Accounts', value: activeUsers, icon: <CheckCircle2 size={22} />, color: 'purple' },
    { label: 'Inactive Accounts', value: inactiveUsers, icon: <AlertOctagon size={22} />, color: 'rose' },
  ];

  return (
    <div className="stat-cards-grid">
      {cards.map((card, idx) => (
        <div key={idx} className="stat-card-modern">
          <div className="stat-card-modern__header">
            <div className={`stat-card-modern__icon-wrapper ${card.color}`}>
              {card.icon}
            </div>
          </div>
          <div className="stat-card-modern__body">
            <span className="stat-card-modern__value">{card.value}</span>
            <span className="stat-card-modern__label">{card.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatCards;
