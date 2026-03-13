import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { ShieldAlert, CheckCircle, AlertTriangle, Briefcase, Clock, Activity } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState('');
  const [generatingSummary, setGeneratingSummary] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const config = {
          headers: { 'x-auth-token': localStorage.getItem('token') }
        };
        const res = await axios.get('http://localhost:5000/api/insights/dashboard', config);
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const generateAiSummary = async () => {
    setGeneratingSummary(true);
    setAiSummary('');
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      const res = await axios.post('http://localhost:5000/api/ai/summarize', {}, config);
      setAiSummary(res.data.summary);
    } catch (err) {
      console.error(err);
      setAiSummary('Failed to generate summary. Is the local Python AI running?');
    } finally {
      setGeneratingSummary(false);
    }
  };

  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Loading Dashboard...</div>;

  const { stats, aiPrediction, recentLogs } = data || {};

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <header className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ lineHeight: '1.2' }}>Cognivance Insights</h2>
          <p style={{ margin: 0 }}>Welcome back, {user?.name} | <strong style={{ color: 'var(--primary)' }}>{user?.role}</strong></p>
        </div>
        <div>
          <button onClick={() => navigate('/board')} className="btn-secondary" style={{ marginRight: '16px', background: 'var(--secondary)', color: 'black' }}>📊 Kanban Board</button>
          <button onClick={() => navigate('/snapshot')} className="btn-secondary" style={{ marginRight: '16px', background: 'var(--primary)', color: 'white' }}>📋 Executive Snapshot</button>
          <button onClick={() => navigate('/log-work')} className="btn-primary" style={{ marginRight: '16px' }}>+ Log Work</button>
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        </div>
      </header>
      
      {/* AI Prediction Section */}
      <section className="glass-panel" style={{ padding: '24px', marginBottom: '32px', borderLeft: aiPrediction?.riskLevel === 'Healthy' ? '4px solid var(--secondary)' : aiPrediction?.riskLevel === 'Moderate Risk' ? '4px solid #f59e0b' : '4px solid #ef4444' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          {aiPrediction?.riskLevel === 'Healthy' && <CheckCircle color="var(--secondary)" size={32} />}
          {aiPrediction?.riskLevel === 'Moderate Risk' && <AlertTriangle color="#f59e0b" size={32} />}
          {aiPrediction?.riskLevel === 'High Risk' && <ShieldAlert color="#ef4444" size={32} />}
          <div>
            <h3 style={{ margin: 0 }}>AI Smart Process Prediction: {aiPrediction?.riskLevel}</h3>
            <p style={{ margin: 0 }}>Health Score: {aiPrediction?.healthScore}/100</p>
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <strong>AI Insights:</strong>
          <ul style={{ marginLeft: '24px', marginTop: '8px', color: 'var(--text-muted)' }}>
            {aiPrediction?.riskReasons?.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
        
        {/* Local Python AI Integration */}
        <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '16px', marginTop: '16px' }}>
            <button 
                onClick={generateAiSummary} 
                className="btn-secondary" 
                disabled={generatingSummary}
                style={{ marginBottom: '12px' }}
            >
                {generatingSummary ? 'Generating...' : '✨ Generate Local AI Daily Summary'}
            </button>
            {aiSummary && (
                <div style={{ padding: '16px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', borderLeft: '4px solid #3B82F6' }}>
                    <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--text-main)' }}>"{aiSummary}"</p>
                    <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '8px' }}>- Generated by Local FLAN-T5 Model</small>
                </div>
            )}
        </div>
      </section>

      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Briefcase size={24} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>Active Projects</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.activeProjects}</h2>
        </div>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Clock size={24} color="var(--secondary)" />
            <h4 style={{ margin: 0 }}>Total Logs</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.totalLogs}</h2>
        </div>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Activity size={24} color={stats?.overallAccuracy > 80 ? 'var(--secondary)' : '#ef4444'} />
            <h4 style={{ margin: 0 }}>Effort Accuracy</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.overallAccuracy}%</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Variance: {stats?.averageVariance}%</span>
        </div>
        
        {/* New Intelligence Metrics */}
        {data?.microEfficiencyScore !== undefined && (
          <div className="glass-card" style={{ borderLeft: '4px solid #8B5CF6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Activity size={24} color="#8B5CF6" />
              <h4 style={{ margin: 0 }}>Micro-Efficiency</h4>
            </div>
            <h2 style={{ margin: 0 }}>{data.microEfficiencyScore}/100</h2>
            <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Daily Productivity Index</span>
          </div>
        )}
        
        {data?.workPatternDNA && (
          <div className="glass-card" style={{ borderLeft: '4px solid #3B82F6' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Clock size={24} color="#3B82F6" />
              <h4 style={{ margin: 0 }}>Work Pattern DNA</h4>
            </div>
            <h2 style={{ margin: 0 }}>{data.workPatternDNA.averageTaskTime}h</h2>
            <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Avg Task Time / Stability: {data.workPatternDNA.teamStabilityIndex}</span>
          </div>
        )}

        {data?.capacityForecast && (
          <div className="glass-card" style={{ borderLeft: '4px solid #10B981' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Briefcase size={24} color="#10B981" />
              <h4 style={{ margin: 0 }}>Capacity Forecast</h4>
            </div>
            <h2 style={{ margin: 0 }}>{data.capacityForecast.nextTwoWeeksUtilization}</h2>
            <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>{data.capacityForecast.hiringSignal}</span>
          </div>
        )}

        {data?.projectHealth && (
          <div className="glass-card" style={{ borderLeft: '4px solid #F59E0B' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <ShieldAlert size={24} color="#F59E0B" />
              <h4 style={{ margin: 0 }}>Project Health</h4>
            </div>
            <h2 style={{ margin: 0 }}>{data.projectHealth.deadlineConfidence}</h2>
            <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Confidence | Momentum: {data.projectHealth.riskMomentum}</span>
          </div>
        )}
      </div>

      {data?.workloadBalance && data.workloadBalance.status === 'Overloaded' && (
        <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '8px', marginBottom: '32px' }}>
          <strong style={{ color: '#ef4444' }}>Workload Optimizer Alert: </strong>
          <span style={{ color: 'var(--text-main)' }}>You are currently {data.workloadBalance.status}. {data.workloadBalance.recommendation}</span>
        </div>
      )}

      {/* Charts & Logs */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px' }}>Variance Trends (Planned vs Actual)</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recentLogs} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-border)" />
                <XAxis dataKey="projectName" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: '8px', color: 'var(--text-main)' }} />
                <Bar dataKey="plannedHours" fill="var(--primary)" name="Planned Hours" />
                <Bar dataKey="actualHours" fill="var(--secondary)" name="Actual Hours" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '24px', overflowY: 'auto', maxHeight: '400px' }}>
          <h3 style={{ marginBottom: '24px' }}>Recent Work History</h3>
          {recentLogs?.length === 0 ? <p>No logs found.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentLogs?.map(log => (
                <div key={log._id} style={{ borderBottom: '1px solid var(--surface-border)', paddingBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong>{log.projectName}</strong>
                    <span style={{ fontSize: '0.85em', padding: '2px 8px', borderRadius: '12px', background: log.status === 'Blocked' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: log.status === 'Blocked' ? '#ef4444' : 'var(--secondary)' }}>
                      {log.status}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9em' }}>Task: {log.taskType}</p>
                  <p style={{ margin: 0, fontSize: '0.8em', color: 'var(--text-muted)' }}>{log.actualHours}h actual / {log.plannedHours}h planned</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
