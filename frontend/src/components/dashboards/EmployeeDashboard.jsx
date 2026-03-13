import React, { useState } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { CheckCircle, AlertTriangle, ShieldAlert, Activity, Clock, Plus, Sparkles, Lightbulb } from 'lucide-react';

const EmployeeDashboard = ({ data, refreshData, user }) => {
  const { stats, recentLogs, microEfficiencyScore, workPatternDNA } = data || {};
  
  // Work Log Form State
  const [formData, setFormData] = useState({
    projectName: '',
    taskType: 'Development',
    plannedHours: '',
    actualHours: '',
    status: 'Completed',
    blockers: ''
  });
  const [logMsg, setLogMsg] = useState('');
  const [isLogging, setIsLogging] = useState(false);

  // AI Daily Summary
  const [aiSummary, setAiSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  // AI Blocker Suggestions — stored per blocker ID
  const [blockerSuggestions, setBlockerSuggestions] = useState({});
  const [loadingBlockerId, setLoadingBlockerId] = useState(null);

  const analyzeBlocker = async (blockerId, blockerText) => {
    if (!blockerText?.trim()) return;
    setLoadingBlockerId(blockerId);
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      const res = await axios.post('http://localhost:5000/api/ai/analyze-blocker', { blockerText }, config);
      setBlockerSuggestions(prev => ({ ...prev, [blockerId]: res.data.resolution }));
    } catch (err) {
      setBlockerSuggestions(prev => ({ ...prev, [blockerId]: 'AI service unavailable.' }));
    } finally {
      setLoadingBlockerId(null);
    }
  };

  const generateSummary = async () => {
    setSummaryLoading(true);
    setSummaryError('');
    setAiSummary('');
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      const res = await axios.post('http://localhost:5000/api/ai/summarize', {}, config);
      setAiSummary(res.data.summary);
    } catch (err) {
      setSummaryError(err.response?.data?.msg || 'AI service unavailable. Make sure Python AI is running.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const submitLog = async (e) => {
    e.preventDefault();
    setIsLogging(true);
    try {
      const config = { headers: { 'Content-Type': 'application/json', 'x-auth-token': localStorage.getItem('token') } };
      await axios.post('http://localhost:5000/api/worklogs', formData, config);
      setLogMsg('Work log submitted successfully!');
      setFormData({ projectName: '', taskType: 'Development', plannedHours: '', actualHours: '', status: 'Completed', blockers: '' });
      setTimeout(() => {
        setLogMsg('');
        refreshData(); // trigger dashboard refresh
      }, 2000);
    } catch (err) {
      setLogMsg(err.response?.data?.msg || 'Error submitting work log');
    } finally {
      setIsLogging(false);
    }
  };

  // Check if user has logged work today
  const today = new Date().toISOString().split('T')[0];
  const hasLoggedToday = recentLogs?.some(log => log.dateLogged?.startsWith(today));

  // Extract blocked tasks — deduplicated by projectName+taskType (keep latest)
  const blockedMap = new Map();
  recentLogs?.filter(log => log.status === 'Blocked' || log.blockers?.length > 0)
    .forEach(log => {
      const key = `${log.projectName}_${log.taskType}`;
      if (!blockedMap.has(key)) blockedMap.set(key, log); // already sorted newest first
    });
  const blockedTasks = Array.from(blockedMap.values());


  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Notifications */}
      {!hasLoggedToday && (
        <div style={{ padding: '16px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid #F59E0B', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <AlertTriangle color="#F59E0B" />
          <span style={{ color: 'var(--text-main)' }}>You haven't logged your work for today yet. Use the check-in form below.</span>
        </div>
      )}

      {/* 🤖 AI Daily Summary Section */}
      <div className="glass-panel" style={{ padding: '20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: aiSummary || summaryError ? '16px' : '0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="var(--primary)" />
            <div>
              <h4 style={{ margin: 0, color: 'var(--primary)' }}>AI Daily Summary</h4>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Local FLAN-T5 · Powered by your work logs</span>
            </div>
          </div>
          <button
            onClick={generateSummary}
            disabled={summaryLoading}
            className="btn-primary"
            style={{ fontSize: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', opacity: summaryLoading ? 0.7 : 1 }}
          >
            {summaryLoading ? (
              <><span style={{ width: '12px', height: '12px', border: '2px solid #fff4', borderTop: '2px solid #fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} /> Generating...</>
            ) : (
              <><Sparkles size={13} /> Generate AI Summary</>
            )}
          </button>
        </div>
        {summaryError && (
          <div style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', color: '#ef4444', fontSize: '13px' }}>
            ⚠️ {summaryError}
          </div>
        )}
        {aiSummary && (
          <div style={{ padding: '14px', background: 'rgba(99,102,241,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
            <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.7', color: 'var(--text-main)' }}>{aiSummary}</p>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Top Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
        <div className="glass-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Activity size={24} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>Effort Accuracy</h4>
          </div>
          <h2 style={{ margin: 0 }}>{stats?.overallAccuracy}%</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Planned vs Actual</span>
        </div>
        
        <div className="glass-card" style={{ borderLeft: '4px solid #8B5CF6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Activity size={24} color="#8B5CF6" />
            <h4 style={{ margin: 0 }}>Productivity Score</h4>
          </div>
          <h2 style={{ margin: 0 }}>{microEfficiencyScore}/100</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Micro-Efficiency</span>
        </div>

        <div className="glass-card" style={{ borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Clock size={24} color="var(--secondary)" />
            <h4 style={{ margin: 0 }}>Task Velocity</h4>
          </div>
          <h2 style={{ margin: 0 }}>{workPatternDNA?.averageTaskTime}h</h2>
          <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Average completion time</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
        
        {/* Left Column: Log Form & Blockers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={20} /> Guided Daily Check-in
            </h3>
            {logMsg && <p style={{ color: logMsg.includes('success') ? '#10B981' : '#ef4444', marginBottom: '16px' }}>{logMsg}</p>}
            
            <form onSubmit={submitLog} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Project</label>
                <input type="text" name="projectName" value={formData.projectName} onChange={onChange} className="glass-input" required />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Task Type</label>
                  <select name="taskType" value={formData.taskType} onChange={onChange} className="glass-input">
                    <option value="Development">Dev</option>
                    <option value="Design">Design</option>
                    <option value="Testing">Test</option>
                    <option value="Meeting">Meeting</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Status</label>
                  <select name="status" value={formData.status} onChange={onChange} className="glass-input">
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Plan (hrs)</label>
                  <input type="number" name="plannedHours" value={formData.plannedHours} onChange={onChange} className="glass-input" required min="0" step="0.5" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Actual (hrs)</label>
                  <input type="number" name="actualHours" value={formData.actualHours} onChange={onChange} className="glass-input" required min="0" step="0.5" />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Blockers</label>
                <input type="text" name="blockers" value={formData.blockers} onChange={onChange} className="glass-input" placeholder="Any blockers?" />
              </div>
              <button type="submit" className="btn-primary" disabled={isLogging} style={{ marginTop: '8px' }}>
                {isLogging ? 'Logging...' : 'Submit Log'}
              </button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444' }}>
              <ShieldAlert size={20} /> Active Blockers
            </h3>
            {blockedTasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No blocked tasks. Great job!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {blockedTasks.map(t => (
                  <div key={t._id} style={{ padding: '12px', background: 'rgba(239,68,68,0.06)', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <strong style={{ fontSize: '13px' }}>{t.projectName}</strong>
                        <p style={{ margin: '2px 0 6px', fontSize: '12px', color: 'var(--text-muted)' }}>{t.blockers || 'Status: Blocked'}</p>
                      </div>
                      {(t.blockers?.trim()) && (
                        <button
                          onClick={() => analyzeBlocker(t._id, t.blockers)}
                          disabled={loadingBlockerId === t._id}
                          style={{
                            fontSize: '10px', padding: '4px 10px', borderRadius: '6px',
                            border: '1px solid #8B5CF640',
                            background: '#8B5CF615', color: '#8B5CF6',
                            cursor: 'pointer', fontWeight: '600', whiteSpace: 'nowrap',
                            display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0
                          }}
                        >
                          {loadingBlockerId === t._id
                            ? <><span style={{ width: '10px', height: '10px', border: '1.5px solid #8B5CF640', borderTop: '1.5px solid #8B5CF6', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} /> Analyzing...</>
                            : <>🤖 AI Suggest Fix</>}
                        </button>
                      )}
                    </div>
                    {blockerSuggestions[t._id] && (
                      <div style={{ marginTop: '8px', padding: '10px', background: 'rgba(139,92,246,0.1)', borderRadius: '6px', borderLeft: '2px solid #8B5CF6' }}>
                        <span style={{ fontSize: '10px', color: '#8B5CF6', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>🤖 AI Suggestion:</span>
                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-main)', lineHeight: '1.6' }}>{blockerSuggestions[t._id]}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Charts & Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-panel" style={{ padding: '24px', flex: 1 }}>
            <h3 style={{ marginBottom: '24px' }}>Effort Accuracy Trend</h3>
            <div style={{ height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentLogs?.slice(0,7).reverse()} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="projectName" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                  <YAxis stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="plannedHours" fill="var(--primary)" name="Planned" radius={[4,4,0,0]} />
                  <Bar dataKey="actualHours" fill="var(--secondary)" name="Actual" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '24px', flex: 1 }}>
            <h3 style={{ marginBottom: '16px' }}>Task Progress Tracker</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '200px' }}>
              {recentLogs?.map(log => (
                <div key={log._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <h5 style={{ margin: '0 0 4px 0' }}>{log.projectName}</h5>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{log.taskType}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ 
                      fontSize: '11px', padding: '4px 8px', borderRadius: '12px', 
                      background: log.status === 'Completed' ? 'rgba(16,185,129,0.2)' : log.status === 'Blocked' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)',
                      color: log.status === 'Completed' ? '#10B981' : log.status === 'Blocked' ? '#ef4444' : '#3B82F6'
                    }}>
                      {log.status}
                    </span>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{log.actualHours}h</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
