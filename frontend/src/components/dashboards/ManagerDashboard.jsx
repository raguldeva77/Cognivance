import React, { useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { AlertTriangle, ShieldAlert, CheckCircle, Users, Activity, Clock, Sparkles } from 'lucide-react';

const ManagerDashboard = ({ data }) => {
  const { stats, aiPrediction, recentLogs, capacityForecast, microEfficiencyScore } = data || {};

  // AI Team Daily Report
  const [teamReport, setTeamReport] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');

  const generateReport = async () => {
    setReportLoading(true);
    setReportError('');
    setTeamReport('');
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      const res = await axios.post('http://localhost:5000/api/ai/daily-report', {}, config);
      setTeamReport(res.data.report);
    } catch (err) {
      setReportError(err.response?.data?.msg || 'AI service unavailable. Make sure Python AI is running.');
    } finally {
      setReportLoading(false);
    }
  };

  // Group logs by user to get per-member stats
  const memberMap = {};
  recentLogs?.forEach(log => {
    const name = log.user?.name || 'Unknown';
    if (!memberMap[name]) memberMap[name] = { name, planned: 0, actual: 0, blocked: 0, logs: 0 };
    memberMap[name].planned += log.plannedHours || 0;
    memberMap[name].actual += log.actualHours || 0;
    memberMap[name].logs += 1;
    if (log.status === 'Blocked' || log.blockers?.length > 0) memberMap[name].blocked += 1;
  });
  const memberData = Object.values(memberMap).map(m => ({
    ...m,
    accuracy: m.planned > 0 ? Math.max(0, 100 - Math.abs(((m.actual - m.planned) / m.planned) * 100)).toFixed(0) : 100,
    reliability: m.logs > 0 ? Math.max(0, 100 - (m.blocked / m.logs) * 50).toFixed(0) : 100
  }));

  const atRiskLogs = recentLogs?.filter(l => l.status === 'Blocked' || l.actualHours > l.plannedHours * 1.5) || [];
  const blockerAlerts = recentLogs?.filter(l => l.blockers?.length > 0) || [];

  const riskColor = aiPrediction?.riskLevel === 'Healthy' ? '#10B981' : aiPrediction?.riskLevel === 'Moderate Risk' ? '#F59E0B' : '#ef4444';
  const RiskIcon = aiPrediction?.riskLevel === 'Healthy' ? CheckCircle : aiPrediction?.riskLevel === 'Moderate Risk' ? AlertTriangle : ShieldAlert;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* 🤖 AI Team Daily Report */}
      <div className="glass-panel" style={{ padding: '20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: teamReport || reportError ? '16px' : '0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="var(--primary)" />
            <div>
              <h4 style={{ margin: 0, color: 'var(--primary)' }}>AI Team Daily Report</h4>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Local FLAN-T5 · Summarizes today's full team activity</span>
            </div>
          </div>
          <button
            onClick={generateReport}
            disabled={reportLoading}
            className="btn-primary"
            style={{ fontSize: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', opacity: reportLoading ? 0.7 : 1 }}
          >
            {reportLoading
              ? <><span style={{ width: '12px', height: '12px', border: '2px solid #fff4', borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} /> Generating...</>
              : <><Sparkles size={13} /> Generate Team Report</>
            }
          </button>
        </div>
        {reportError && (
          <div style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', color: '#ef4444', fontSize: '13px' }}>⚠️ {reportError}</div>
        )}
        {teamReport && (
          <div style={{ padding: '14px', background: 'rgba(99,102,241,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
            <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.7', color: 'var(--text-main)' }}>{teamReport}</p>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
        <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Users size={22} color="var(--primary)" /><h4 style={{ margin: 0 }}>Team Members</h4>
          </div>
          <h2 style={{ margin: 0 }}>{memberData.length}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Active contributors</span>
        </div>
        <div className="glass-card" style={{ borderLeft: '4px solid #F59E0B' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <AlertTriangle size={22} color="#F59E0B" /><h4 style={{ margin: 0 }}>At Risk Tasks</h4>
          </div>
          <h2 style={{ margin: 0 }}>{atRiskLogs.length}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Blocked or delayed</span>
        </div>
        <div className="glass-card" style={{ borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Activity size={22} color="var(--secondary)" /><h4 style={{ margin: 0 }}>Team Accuracy</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.overallAccuracy}%</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Effort estimation accuracy</span>
        </div>
        <div className="glass-card" style={{ borderLeft: `4px solid ${riskColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <RiskIcon size={22} color={riskColor} /><h4 style={{ margin: 0 }}>AI Delay Risk</h4>
          </div>
          <h2 style={{ margin: 0, color: riskColor }}>{aiPrediction?.riskLevel}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Smart prediction</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        {/* Effort Accuracy by Member */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px' }}>Effort Accuracy by Team Member</h3>
          {memberData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={memberData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="accuracy" fill="var(--primary)" name="Accuracy %" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reliability" fill="var(--secondary)" name="Reliability %" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)' }}>No team data available yet.</p>}
        </div>

        {/* Blocker Alerts */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px', color: '#ef4444', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <ShieldAlert size={20} /> Blocker Alerts
          </h3>
          {blockerAlerts.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>✅ No blockers reported by team.</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '220px', overflowY: 'auto' }}>
              {blockerAlerts.map(log => (
                <div key={log._id} style={{ padding: '12px', background: 'rgba(239,68,68,0.08)', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ fontSize: '13px' }}>{log.user?.name || 'User'}</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.projectName}</span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>{log.blockers}</p>
                </div>
              ))}
            </div>
          }
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Workload Distribution */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Workload Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {memberData.map(m => {
              const utilPct = m.logs > 0 ? Math.min(100, (m.actual / (m.logs * 8)) * 100) : 0;
              const barColor = utilPct > 90 ? '#ef4444' : utilPct > 60 ? '#10B981' : '#F59E0B';
              return (
                <div key={m.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px' }}>{m.name}</span>
                    <span style={{ fontSize: '12px', color: barColor }}>{utilPct.toFixed(0)}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                    <div style={{ height: '100%', width: `${utilPct}%`, background: barColor, borderRadius: '4px', transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              );
            })}
            {memberData.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No data available.</p>}
          </div>
        </div>

        {/* Tasks at Risk */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Clock size={20} color="#F59E0B" /> Tasks at Risk / Delayed
          </h3>
          {atRiskLogs.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>✅ No at-risk tasks detected.</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
              {atRiskLogs.map(log => (
                <div key={log._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(245,158,11,0.08)', borderRadius: '8px' }}>
                  <div>
                    <strong style={{ fontSize: '13px' }}>{log.projectName}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.user?.name} · {log.taskType}</div>
                  </div>
                  <span style={{
                    fontSize: '11px', padding: '3px 8px', borderRadius: '12px',
                    background: log.status === 'Blocked' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)',
                    color: log.status === 'Blocked' ? '#ef4444' : '#F59E0B'
                  }}>
                    {log.status === 'Blocked' ? 'Blocked' : 'Delayed'}
                  </span>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
