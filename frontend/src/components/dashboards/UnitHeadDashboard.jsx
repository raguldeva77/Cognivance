import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { Users, TrendingUp, ShieldAlert, Zap, Activity, AlertTriangle } from 'lucide-react';

const UnitHeadDashboard = ({ data }) => {
  const { stats, aiPrediction, recentLogs, capacityForecast, workloadBalance, projectHealth, microEfficiencyScore } = data || {};

  // Group by user for utilization heatmap
  const memberMap = {};
  recentLogs?.forEach(log => {
    const name = log.user?.name || 'Unknown';
    if (!memberMap[name]) memberMap[name] = { name, actual: 0, planned: 0, logs: 0 };
    memberMap[name].actual += log.actualHours || 0;
    memberMap[name].planned += log.plannedHours || 0;
    memberMap[name].logs += 1;
  });
  const memberData = Object.values(memberMap).map(m => ({
    ...m,
    utilization: m.logs > 0 ? Math.min(100, ((m.actual / (m.logs * 8)) * 100)).toFixed(0) : 0
  }));

  // Group by project for performance comparison
  const projectMap = {};
  recentLogs?.forEach(log => {
    const p = log.projectName;
    if (!projectMap[p]) projectMap[p] = { name: p, planned: 0, actual: 0 };
    projectMap[p].planned += log.plannedHours || 0;
    projectMap[p].actual += log.actualHours || 0;
  });
  const projectData = Object.values(projectMap);

  // Capacity forecast data for chart (simulated with available data)
  const capacityData = memberData.map(m => ({
    name: m.name,
    current: parseFloat(m.utilization),
    forecast: Math.min(100, parseFloat(m.utilization) * 1.1)
  }));

  const utilizationPct = parseFloat(capacityForecast?.nextTwoWeeksUtilization) || 0;
  const utilColor = utilizationPct < 60 ? '#F59E0B' : utilizationPct > 90 ? '#ef4444' : '#10B981';

  const riskColor = aiPrediction?.riskLevel === 'Healthy' ? '#10B981' : aiPrediction?.riskLevel === 'Moderate Risk' ? '#F59E0B' : '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '24px' }}>
        <div className="glass-card" style={{ borderLeft: `4px solid ${utilColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Activity size={22} color={utilColor} />
            <h4 style={{ margin: 0 }}>Team Utilization</h4>
          </div>
          <h2 style={{ margin: 0, color: utilColor }}>{capacityForecast?.nextTwoWeeksUtilization}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>{capacityForecast?.hiringSignal}</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Users size={22} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>Active Members</h4>
          </div>
          <h2 style={{ margin: 0 }}>{memberData.length}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Across {stats?.activeProjects} projects</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid #8B5CF6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Zap size={22} color="#8B5CF6" />
            <h4 style={{ margin: 0 }}>Micro-Efficiency</h4>
          </div>
          <h2 style={{ margin: 0 }}>{microEfficiencyScore}/100</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Department score</span>
        </div>

        <div className="glass-card" style={{ borderLeft: `4px solid ${riskColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <ShieldAlert size={22} color={riskColor} />
            <h4 style={{ margin: 0 }}>Workforce Risk</h4>
          </div>
          <h2 style={{ margin: 0, color: riskColor }}>{aiPrediction?.riskLevel}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>{projectHealth?.riskMomentum}</span>
        </div>
      </div>

      {/* Hiring Signal Alert */}
      {(capacityForecast?.hiringSignal === 'Overloaded') && (
        <div style={{ padding: '16px', background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', borderRadius: '8px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <AlertTriangle color="#ef4444" />
          <strong>Hiring Signal:</strong> Team utilization exceeds 90%. Consider hiring or redistributing capacity to maintain productivity.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Resource Workload Heatmap */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px' }}>🌡️ Resource Workload Heatmap</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {memberData.map(m => {
              const pct = parseFloat(m.utilization);
              const cell = pct > 90 ? '#ef4444' : pct > 70 ? '#F59E0B' : pct > 40 ? '#10B981' : '#3B82F6';
              return (
                <div key={m.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px' }}>{m.name}</span>
                    <span style={{ fontSize: '12px', color: cell, fontWeight: 'bold' }}>{pct}%</span>
                  </div>
                  <div style={{ height: '12px', background: 'rgba(255,255,255,0.07)', borderRadius: '6px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${cell}88, ${cell})`, borderRadius: '6px', transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              );
            })}
            {memberData.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No members logged work yet.</p>}
          </div>
          <div style={{ marginTop: '16px', display: 'flex', gap: '16px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: '#3B82F6', display: 'inline-block' }}></span>Low &lt;40%</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: '#10B981', display: 'inline-block' }}></span>OK &lt;70%</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: '#F59E0B', display: 'inline-block' }}></span>High &lt;90%</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: '#ef4444', display: 'inline-block' }}></span>Critical</span>
          </div>
        </div>

        {/* Capacity Forecast Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px' }}>📈 Capacity Forecast</h3>
          {capacityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={capacityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(v) => `${v}%`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="current" fill="var(--primary)" name="Current %" radius={[4,4,0,0]} />
                <Bar dataKey="forecast" fill="#8B5CF6" name="Forecast %" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)' }}>No capacity data available.</p>}
        </div>
      </div>

      {/* Project Performance Comparison */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '20px' }}>🏆 Project Performance Comparison</h3>
        {projectData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={projectData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis type="number" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} width={130} />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="planned" fill="var(--primary)" name="Planned hrs" radius={[0,4,4,0]} />
              <Bar dataKey="actual" fill="#F59E0B" name="Actual hrs" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <p style={{ color: 'var(--text-muted)' }}>No project data available.</p>}
      </div>
    </div>
  );
};

export default UnitHeadDashboard;
