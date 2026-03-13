import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { TrendingUp, CheckCircle, Clock, Briefcase, DollarSign, Activity } from 'lucide-react';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#ef4444', '#8B5CF6'];

const MarketingDashboard = ({ data }) => {
  const { stats, capacityForecast, workloadBalance, recentLogs } = data || {};

  // Group by project
  const projectMap = {};
  recentLogs?.forEach(log => {
    const p = log.projectName;
    if (!projectMap[p]) projectMap[p] = { name: p, planned: 0, actual: 0, tasks: 0 };
    projectMap[p].planned += log.plannedHours || 0;
    projectMap[p].actual += log.actualHours || 0;
    projectMap[p].tasks += 1;
  });
  const projectData = Object.values(projectMap);

  const utilizationPct = parseFloat(capacityForecast?.nextTwoWeeksUtilization) || 0;
  const availableCapacity = Math.max(0, 100 - utilizationPct).toFixed(0);
  const utilColor = utilizationPct < 60 ? '#10B981' : utilizationPct > 90 ? '#ef4444' : '#F59E0B';

  // Build revenue-to-effort simulated chart from project data
  const revenueData = projectData.map((p, i) => ({
    name: p.name,
    effort: p.actual,
    value: (p.actual * (12 - i * 1.5)).toFixed(0) // simulated revenue per hour
  }));

  // Build availability forecast (7-day simulated)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const availData = days.map((d, i) => ({
    day: d,
    available: Math.max(10, availableCapacity - i * 3)
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '24px' }}>
        <div className="glass-card" style={{ borderLeft: `4px solid ${utilColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Activity size={22} color={utilColor} />
            <h4 style={{ margin: 0 }}>Delivery Capacity</h4>
          </div>
          <h2 style={{ margin: 0, color: utilColor }}>{availableCapacity}%</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Available for new projects</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Briefcase size={22} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>Active Projects</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.activeProjects}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>In pipeline</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Clock size={22} color="var(--secondary)" />
            <h4 style={{ margin: 0 }}>Current Load</h4>
          </div>
          <h2 style={{ margin: 0 }}>{capacityForecast?.nextTwoWeeksUtilization}</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>{workloadBalance?.status}</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid #8B5CF6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <TrendingUp size={22} color="#8B5CF6" />
            <h4 style={{ margin: 0 }}>Effort Accuracy</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.overallAccuracy}%</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Delivery reliability</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
        {/* Project Pipeline vs Capacity Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px' }}>📊 Project Pipeline vs Resource Capacity</h3>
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
          ) : <p style={{ color: 'var(--text-muted)' }}>No project data available.</p>}
        </div>

        {/* Workload Donut */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>🥧 Current Workload Spread</h3>
          {projectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={projectData} dataKey="actual" nameKey="name"
                  cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  labelLine={false} fontSize={10}
                >
                  {projectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)' }}>No data available.</p>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Resource Availability Forecast */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px' }}>📅 Resource Availability Forecast (7-day)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={availData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="day" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-muted)" />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(v) => `${v}%`} />
              <Line type="monotone" dataKey="available" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} name="Availability %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue-to-Effort Analysis */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarSign size={18} /> Revenue-to-Effort Analysis
          </h3>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 11 }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="effort" fill="#3B82F6" name="Effort (hrs)" radius={[0,4,4,0]} />
                <Bar dataKey="value" fill="#10B981" name="Value Score" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)' }}>No revenue data available.</p>}
        </div>
      </div>
    </div>
  );
};

export default MarketingDashboard;
