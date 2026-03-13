import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid credentials or server error.');
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '100vh', width: '100%' }}>
      <div className="glass-panel" style={{ padding: '40px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '8px', color: 'var(--primary)' }}>Cognivance</h2>
        <p style={{ marginBottom: '32px' }}>AI-Driven Work Intelligence</p>
        
        {error && <div style={{ color: '#ef4444', marginBottom: '16px', fontSize: '0.9em' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <input 
              type="email" 
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input"
              required
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input"
              required
            />
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: '8px', width: '100%' }}>
            Sign In
          </button>
        </form>
        <div style={{ marginTop: '24px', fontSize: '0.9em', color: 'var(--text-muted)' }}>
          Don't have an account? <span onClick={() => navigate('/register')} style={{ color: 'var(--primary)', cursor: 'pointer' }}>Register here</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
