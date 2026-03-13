import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AlertTriangle, Layers, Plus, RotateCcw } from 'lucide-react';

const columns = [
  { id: 'Not Started', label: 'Not Started', color: '#64748B', icon: '🕐' },
  { id: 'In Progress', label: 'In Progress', color: '#3B82F6', icon: '⚡' },
  { id: 'Blocked',     label: 'Blocked',     color: '#ef4444', icon: '🚫' },
  { id: 'Completed',   label: 'Completed',   color: '#10B981', icon: '✅' },
];

const Board = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movingId, setMovingId] = useState(null);
  const [updateModal, setUpdateModal] = useState(null); // { task }
  const [updateForm, setUpdateForm] = useState({ actualHours: '', status: '', blockers: '' });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      const isEmployee = user?.role === 'Employee';
      const endpoint = isEmployee
        ? 'http://localhost:5000/api/worklogs/me'
        : 'http://localhost:5000/api/worklogs';
      const res = await axios.get(endpoint, config);

      // Deduplicate: Keep only the LATEST log per unique (user + projectName + taskType) combination
      const seen = new Map();
      res.data.forEach(log => {
        const key = `${log.user?._id || log.user}_${log.projectName}_${log.taskType}`;
        if (!seen.has(key)) seen.set(key, log);
      });
      setTasks(Array.from(seen.values()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, [user]);

  const moveTask = async (taskId, newStatus) => {
    setMovingId(taskId);
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
    try {
      const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
      await axios.put(`http://localhost:5000/api/worklogs/${taskId}/status`, { status: newStatus }, config);
    } catch (err) {
      console.error('Failed to update task status:', err);
    } finally {
      setMovingId(null);
    }
  };

  // Open the "Log More Time" quick-update modal
  const openUpdate = (task) => {
    setUpdateModal(task);
    setUpdateForm({ actualHours: '', status: task.status, blockers: task.blockers || '' });
  };

  // Submit today's additional progress for an existing task
  const submitUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const config = {
        headers: { 'Content-Type': 'application/json', 'x-auth-token': localStorage.getItem('token') }
      };
      // Log a new entry for the same project + taskType combination with today's hours
      await axios.post('http://localhost:5000/api/worklogs', {
        projectName: updateModal.projectName,
        taskType: updateModal.taskType,
        plannedHours: updateModal.plannedHours,
        actualHours: parseFloat(updateForm.actualHours) || 0,
        status: updateForm.status,
        blockers: updateForm.blockers
      }, config);
      setUpdateModal(null);
      await fetchTasks(); // refresh board — dedup will automatically show latest status
    } catch (err) {
      console.error('Failed to log additional progress:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid #334155', borderTop: '3px solid #6366F1', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#94A3B8' }}>Loading board...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: '28px', minHeight: '100vh', background: 'var(--background)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h2 style={{ margin: 0, color: 'var(--primary)' }}>🗂️ Agile Kanban Board</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '13px' }}>
            {user?.role === 'Employee' ? 'Your personal task board' : 'Team task overview — all members'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => navigate('/log-work')} className="btn-primary" style={{ fontSize: '13px' }}>+ New Task</button>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ fontSize: '13px' }}>← Dashboard</button>
        </div>
      </div>

      {/* Empty State */}
      {tasks.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <Layers size={48} style={{ opacity: 0.3, marginBottom: '16px', display: 'block', margin: '0 auto 16px' }} />
          <h3>No tasks yet</h3>
          <p>Log your first work to get started.</p>
          <button onClick={() => navigate('/log-work')} className="btn-primary" style={{ marginTop: '12px' }}>+ Log First Work</button>
        </div>
      )}

      {/* Kanban Columns */}
      {tasks.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', alignItems: 'start' }}>
          {columns.map(col => {
            const colTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} style={{ borderRadius: '12px', overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--surface-border)' }}>
                <div style={{ padding: '14px 16px', background: `${col.color}18`, borderBottom: `2px solid ${col.color}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '14px', color: col.color }}>{col.icon} {col.label}</span>
                  <span style={{ background: col.color, color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                    {colTasks.length}
                  </span>
                </div>

                <div style={{ padding: '12px', minHeight: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {colTasks.map(task => (
                    <div key={task._id} style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--surface-border)',
                      borderLeft: `3px solid ${col.color}`,
                      borderRadius: '8px',
                      padding: '14px',
                      opacity: movingId === task._id ? 0.6 : 1,
                      transition: 'opacity 0.2s'
                    }}>
                      <strong style={{ display: 'block', fontSize: '13px', marginBottom: '4px', color: 'var(--text-main)' }}>{task.projectName}</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                        {task.taskType} · {task.actualHours}h / {task.plannedHours}h planned
                        {task.user?.name && ` · ${task.user.name}`}
                      </span>
                      {task.blockers?.length > 0 && (
                        <div style={{ fontSize: '11px', color: '#ef4444', marginBottom: '8px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                          <AlertTriangle size={11} />
                          {task.blockers}
                        </div>
                      )}

                      {/* Log More Time button — for In Progress / Blocked tasks */}
                      {(task.status === 'In Progress' || task.status === 'Not Started' || task.status === 'Blocked') && (
                        <button
                          onClick={() => openUpdate(task)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '4px',
                            fontSize: '10px', padding: '4px 8px', borderRadius: '4px',
                            border: '1px solid #3B82F640',
                            background: '#3B82F615', color: '#3B82F6',
                            cursor: 'pointer', fontWeight: '600', marginBottom: '8px', width: '100%'
                          }}
                        >
                          <RotateCcw size={10} /> Update Today's Progress
                        </button>
                      )}

                      {/* Move Status buttons */}
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {columns.filter(c => c.id !== col.id).map(target => (
                          <button
                            key={target.id}
                            onClick={() => moveTask(task._id, target.id)}
                            disabled={movingId === task._id}
                            style={{
                              fontSize: '10px', padding: '3px 8px', borderRadius: '4px',
                              border: `1px solid ${target.color}40`,
                              background: `${target.color}15`, color: target.color,
                              cursor: 'pointer', fontWeight: '500'
                            }}
                          >
                            → {target.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {colTasks.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '12px', opacity: 0.5 }}>
                      No tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Update Modal */}
      {updateModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ padding: '28px', width: '380px', borderRadius: '16px' }}>
            <h3 style={{ margin: '0 0 4px' }}>Update Today's Progress</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              📁 {updateModal.projectName} · {updateModal.taskType}
            </p>
            <form onSubmit={submitUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Hours worked TODAY (additional)
                </label>
                <input
                  type="number" min="0" step="0.5" required
                  value={updateForm.actualHours}
                  onChange={e => setUpdateForm(f => ({ ...f, actualHours: e.target.value }))}
                  className="glass-input"
                  placeholder="e.g. 3.5"
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Current Status</label>
                <select
                  value={updateForm.status}
                  onChange={e => setUpdateForm(f => ({ ...f, status: e.target.value }))}
                  className="glass-input"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Blocked">Blocked</option>
                  <option value="Not Started">Not Started</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Any blockers?</label>
                <input
                  type="text"
                  value={updateForm.blockers}
                  onChange={e => setUpdateForm(f => ({ ...f, blockers: e.target.value }))}
                  className="glass-input"
                  placeholder="Optional"
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setUpdateModal(null)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Saving...' : '✅ Log Progress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Board;
