import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Board = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Jira/Trello style columns
  const columns = ['Not Started', 'In Progress', 'Blocked', 'Completed'];

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const config = { headers: { 'x-auth-token': localStorage.getItem('token') } };
        // We will repurpose worklogs as tasks for the Kanban board
        const res = await axios.get('http://localhost:5000/api/worklogs/me', config);
        setTasks(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const moveTask = async (taskId, newStatus) => {
    // In a full implementation, we'd hit a PUT endpoint to update the status in DB.
    // For this prototype, we'll optimistically update the UI.
    setTasks(tasks.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
    
    // Simulate API call to backend
    // await axios.put(`http://localhost:5000/api/worklogs/${taskId}`, { status: newStatus }, config);
  };

  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Loading Board...</div>;

  return (
    <div style={{ padding: '24px', minHeight: '100vh', background: 'var(--background)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ color: 'var(--primary)' }}>Agile Board</h2>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">Back to Insights</button>
      </div>

      <div style={{ display: 'flex', gap: '24px', overflowX: 'auto', paddingBottom: '24px' }}>
        {columns.map(col => (
          <div key={col} style={{ flex: '0 0 300px', background: '#F4F5F7', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.1em', color: 'var(--text-muted)', margin: 0 }}>
              {col} <span style={{ background: '#DFE1E6', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8em' }}>
                {tasks.filter(t => t.status === col).length}
              </span>
            </h3>
            
            <div style={{ minHeight: '500px' }}>
              {tasks.filter(t => t.status === col).map(task => (
                <div 
                  key={task._id} 
                  className="glass-card" 
                  style={{ marginBottom: '12px', cursor: 'grab', background: 'white' }}
                >
                  <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--primary)' }}>{task.projectName}</strong>
                  <p style={{ fontSize: '0.9em', margin: 0, color: 'var(--text-main)' }}>Task: {task.taskType}</p>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {columns.filter(c => c !== col).map(targetCol => (
                      <button 
                        key={targetCol}
                        onClick={() => moveTask(task._id, targetCol)}
                        style={{ fontSize: '0.7em', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--surface-border)', background: 'transparent', cursor: 'pointer' }}
                      >
                        → {targetCol}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Board;
