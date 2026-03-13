import { useContext, useEffect, useState, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import EmployeeDashboard from '../components/dashboards/EmployeeDashboard';
import ManagerDashboard from '../components/dashboards/ManagerDashboard';
import ProjectLeadDashboard from '../components/dashboards/ProjectLeadDashboard';
import UnitHeadDashboard from '../components/dashboards/UnitHeadDashboard';
import MarketingDashboard from '../components/dashboards/MarketingDashboard';

const ROLE_LABELS = {
  'Employee': '👨‍💻 Employee Dashboard',
  'Manager': '📊 Manager Dashboard',
  'Project Lead': '🗂️ Project Lead Dashboard',
  'Unit Head': '🏢 Unit Head Dashboard',
  'Marketing': '📣 Marketing Dashboard',
};

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      const res = await axios.get('http://localhost:5000/api/insights/dashboard', config);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInsights(); }, [fetchInsights]);

  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--surface-border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading your workspace...</p>
      </div>
    );
  }

  const role = user?.role || 'Employee';
  const dashboardLabel = ROLE_LABELS[role] || '📊 Dashboard';

  const renderDashboard = () => {
    switch (role) {
      case 'Employee':
        return <EmployeeDashboard data={data} refreshData={fetchInsights} user={user} />;
      case 'Manager':
        return <ManagerDashboard data={data} user={user} />;
      case 'Project Lead':
        return <ProjectLeadDashboard data={data} user={user} />;
      case 'Unit Head':
        return <UnitHeadDashboard data={data} user={user} />;
      case 'Marketing':
        return <MarketingDashboard data={data} user={user} />;
      default:
        return <EmployeeDashboard data={data} refreshData={fetchInsights} user={user} />;
    }
  };

  return (
    <div className="container" style={{ paddingTop: '28px', paddingBottom: '40px' }}>
      {/* Header */}
      <header className="glass-panel" style={{ padding: '20px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h2 style={{ margin: 0, lineHeight: 1.2, fontSize: '1.4rem' }}>{dashboardLabel}</h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
            Welcome back, <strong style={{ color: 'var(--primary)' }}>{user?.name}</strong> &nbsp;·&nbsp;
            <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary)', padding: '2px 10px', borderRadius: '12px', fontSize: '12px' }}>{role}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate('/board')} className="btn-secondary" style={{ background: 'var(--secondary)', color: 'black', fontSize: '13px' }}>📊 Kanban Board</button>
          {(role === 'Unit Head' || role === 'Project Lead' || role === 'Manager') && (
            <button onClick={() => navigate('/snapshot')} className="btn-secondary" style={{ background: 'var(--primary)', color: 'white', fontSize: '13px' }}>📋 Executive Snapshot</button>
          )}
          {role === 'Employee' && (
            <button onClick={() => navigate('/log-work')} className="btn-primary" style={{ fontSize: '13px' }}>+ Log Work</button>
          )}
          <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: '13px' }}>Logout</button>
        </div>
      </header>

      {/* Role-specific content */}
      {renderDashboard()}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Dashboard;
