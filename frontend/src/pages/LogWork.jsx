import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const LogWork = () => {
  const [formData, setFormData] = useState({
    projectName: '',
    taskType: 'Development',
    plannedHours: '',
    actualHours: '',
    status: 'Completed',
    blockers: ''
  });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const { projectName, taskType, plannedHours, actualHours, status, blockers } = formData;

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token')
        }
      };
      await axios.post('http://localhost:5000/api/worklogs', formData, config);
      setMsg('Work log submitted successfully!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setMsg(err.response?.data?.msg || 'Error submitting work log');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '40px' }}>
      <div className="glass-panel" style={{ padding: '24px', maxWidth: '600px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '24px' }}>Log Daily Work</h2>
        {msg && <p style={{ color: 'var(--secondary)', marginBottom: '16px' }}>{msg}</p>}
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Project Name</label>
            <input 
              type="text" 
              name="projectName" 
              value={projectName} 
              onChange={onChange}
              className="glass-input"
              list="project-suggestions"
              placeholder="Start typing project name..."
              required 
            />
            {/* Simple Auto-suggest implementation */}
            <datalist id="project-suggestions">
              <option value="Cognivance Platform" />
              <option value="Website Redesign" />
              <option value="Marketing Campaign Q1" />
              <option value="API Integration" />
            </datalist>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Task Type</label>
            <select name="taskType" value={taskType} onChange={onChange} className="glass-input">
              <option value="Development">Development</option>
              <option value="Design">Design</option>
              <option value="Testing">Testing</option>
              <option value="Meeting">Meeting</option>
              <option value="Research">Research</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Planned Hours</label>
              <input type="number" name="plannedHours" value={plannedHours} onChange={onChange} className="glass-input" required min="0" step="0.5" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Actual Hours</label>
              <input type="number" name="actualHours" value={actualHours} onChange={onChange} className="glass-input" required min="0" step="0.5" />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Status</label>
            <select name="status" value={status} onChange={onChange} className="glass-input">
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Blockers (if any)</label>
            <textarea name="blockers" value={blockers} onChange={onChange} className="glass-input" rows="3" placeholder="Describe any blockers..."></textarea>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
            <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Submit Work Log</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogWork;
