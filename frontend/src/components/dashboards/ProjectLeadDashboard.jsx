import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { ShieldAlert, AlertTriangle, CheckCircle, TrendingUp, RefreshCw, Clock } from 'lucide-react';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#ef4444', '#8B5CF6'];

const ProjectLeadDashboard = ({ data }) => {
  const { stats, aiPrediction, recentLogs, projectHealth } = data || {};

  // Group by project
  const projectMap = {};
  recentLogs?.forEach(log => {
    const p = log.projectName;
    if (!projectMap[p]) projectMap[p] = { name: p, planned: 0, actual: 0, rework: 0, tasks: 0, delayed: 0 };
    projectMap[p].planned += log.plannedHours || 0;
    projectMap[p].actual += log.actualHours || 0;
    projectMap[p].rework += log.reworkCount || 0;
    projectMap[p].tasks += 1;
    if (log.actualHours > log.plannedHours * 1.2) projectMap[p].delayed += 1;
  });
  const projectData = Object.values(projectMap);

  const delayedLogs = recentLogs?.filter(l => l.actualHours > l.plannedHours * 1.2 || l.status === 'Blocked') || [];
  const totalRework = recentLogs?.reduce((s, l) => s + (l.reworkCount || 0), 0) || 0;

  const riskColor = aiPrediction?.riskLevel === 'Healthy' ? '#10B981' : aiPrediction?.riskLevel === 'Moderate Risk' ? '#F59E0B' : '#ef4444';
  const RiskIcon = aiPrediction?.riskLevel === 'Healthy' ? CheckCircle : aiPrediction?.riskLevel === 'Moderate Risk' ? AlertTriangle : ShieldAlert;

  // Gauge-style health score
  const healthScore = aiPrediction?.healthScore || 0;
  const gaugeColor = healthScore >= 75 ? '#10B981' : healthScore >= 50 ? '#F59E0B' : '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '24px' }}>
        {/* Health Score Gauge */}
        <div className="glass-card" style={{ borderLeft: `4px solid ${gaugeColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <CheckCircle size={22} color={gaugeColor} />
            <h4 style={{ margin: 0 }}>Health Score</h4>
          </div>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <h2 style={{ margin: 0, color: gaugeColor, fontSize: '2.5rem' }}>{healthScore}</h2>
            <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>/100</span>
          </div>
          <div style={{ marginTop: '8px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
            <div style={{ height: '100%', width: `${healthScore}%`, background: gaugeColor, borderRadius: '3px' }} />
          </div>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${riskColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <RiskIcon size={22} color={riskColor} />
            <h4 style={{ margin: 0 }}>AI Risk Level</h4>
          </div>
          <h2 style={{ margin: 0, color: riskColor }}>{aiPrediction?.riskLevel}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>ML Classification</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid #ef4444' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Clock size={22} color="#ef4444" />
            <h4 style={{ margin: 0 }}>Delayed Tasks</h4>
          </div>
          <h2 style={{ margin: 0 }}>{delayedLogs.length}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Exceeding planned by 20%+</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid #8B5CF6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <RefreshCw size={22} color="#8B5CF6" />
            <h4 style={{ margin: 0 }}>Rework Count</h4>
          </div>
          <h2 style={{ margin: 0 }}>{totalRework}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Total rework incidents</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        {/* Burn Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '24px' }}>Planned vs Actual Effort Burn by Project</h3>
          {projectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={projectData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="planned" fill="var(--primary)" name="Planned hrs" radius={[4,4,0,0]} />
                <Bar dataKey="actual" fill="#F59E0B" name="Actual hrs" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)' }}>Log work to see data here.</p>}
        </div>

        {/* Resource Allocation Pie */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Resource Allocation by Project</h3>
          {projectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={projectData} dataKey="actual" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                  {projectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)' }}>No projects logged yet.</p>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Delayed Tasks List */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px', color: '#ef4444' }}>Delayed / At-Risk Tasks</h3>
          {delayedLogs.length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>✅ All tasks on track!</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
              {delayedLogs.map(log => (
                <div key={log._id} style={{ padding: '10px', background: 'rgba(239,68,68,0.07)', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ fontSize: '13px' }}>{log.projectName}</strong>
                    <span style={{ fontSize: '11px', color: '#ef4444' }}>+{((log.actualHours - log.plannedHours)).toFixed(1)}h over</span>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.taskType} · {log.user?.name}</span>
                </div>
              ))}
            </div>
          }
        </div>

        {/* Rework Frequency per Project */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Rework Frequency by Project</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {projectData.map((p, i) => (
              <div key={p.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '13px' }}>{p.name}</span>
                  <span style={{ fontSize: '12px', color: p.rework > 2 ? '#ef4444' : p.rework > 0 ? '#F59E0B' : '#10B981' }}>
                    {p.rework} rework{p.rework !== 1 ? 's' : ''}
                  </span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, p.rework * 20)}%`, background: COLORS[i % COLORS.length], borderRadius: '3px' }} />
                </div>
              </div>
            ))}
            {projectData.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No data yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectLeadDashboard;
