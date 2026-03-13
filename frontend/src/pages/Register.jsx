import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Employee'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const { name, email, password, role } = formData;

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      // Wait a moment and navigate to login
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="flex-center" style={{ minHeight: '100vh', width: '100%' }}>
      <div className="glass-panel" style={{ padding: '40px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '8px', color: 'var(--primary)' }}>Cognivance</h2>
        <p style={{ marginBottom: '32px' }}>Create your account</p>
        
        {error && <div style={{ color: '#ef4444', marginBottom: '16px', fontSize: '0.9em' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <input 
              type="text" 
              name="name"
              placeholder="Full Name"
              value={name}
              onChange={onChange}
              className="glass-input"
              required
            />
          </div>
          <div>
            <input 
              type="email" 
              name="email"
              placeholder="Email Address"
              value={email}
              onChange={onChange}
              className="glass-input"
              required
            />
          </div>
          <div>
            <input 
              type="password" 
              name="password"
              placeholder="Password"
              value={password}
              onChange={onChange}
              className="glass-input"
              required
              minLength="6"
            />
          </div>
          <div>
            <select name="role" value={role} onChange={onChange} className="glass-input" required>
              <option value="Employee">Employee</option>
              <option value="Manager">Manager</option>
              <option value="Project Lead">Project Lead</option>
              <option value="Unit Head">Unit Head</option>
              <option value="Marketing">Marketing</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: '8px', width: '100%' }} disabled={loading}>
            {loading ? 'Registering...' : 'Sign Up'}
          </button>
        </form>
        <div style={{ marginTop: '24px', fontSize: '0.9em' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Log in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
