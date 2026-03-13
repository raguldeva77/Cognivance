import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ExecutiveSnapshot = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const config = {
          headers: { 'x-auth-token': localStorage.getItem('token') }
        };
        const res = await axios.get('http://localhost:5000/api/insights/dashboard', config);
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchInsights();
  }, []);

  if (!data) return <div className="flex-center" style={{ height: '100vh' }}>Loading Snapshot...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', background: 'white', color: 'black', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0052CC', paddingBottom: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ color: '#0052CC', margin: 0 }}>Cognivance Executive Snapshot</h1>
          <p style={{ margin: 0, color: '#5E6C84' }}>Generated for: {user?.name} ({user?.role})</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: 0 }}>Date: {new Date().toLocaleDateString()}</p>
          <button className="btn-primary" onClick={() => window.print()} style={{ marginTop: '8px' }}>Print / Save PDF</button>
          <button className="btn-secondary" onClick={() => navigate('/dashboard')} style={{ marginTop: '8px', marginLeft: '8px' }}>Back</button>
        </div>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ borderBottom: '1px solid #DFE1E6', paddingBottom: '8px', marginBottom: '16px' }}>Project Health & AI Prediction</h3>
        <p><strong>Health Score:</strong> {data.aiPrediction.healthScore}/100</p>
        <p><strong>Risk Level:</strong> <span style={{ color: data.aiPrediction.riskLevel === 'Healthy' ? '#10B981' : data.aiPrediction.riskLevel === 'Moderate Risk' ? '#F59E0B' : '#ef4444', fontWeight: 'bold' }}>{data.aiPrediction.riskLevel}</span></p>
        <p><strong>AI Insights:</strong> {data.aiPrediction.riskReasons?.join(', ')}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
        <div>
          <h3 style={{ borderBottom: '1px solid #DFE1E6', paddingBottom: '8px', marginBottom: '16px' }}>Capacity & Workforce</h3>
          <p><strong>Next 2 Weeks Utilization:</strong> {data.capacityForecast?.nextTwoWeeksUtilization}</p>
          <p><strong>Hiring Signal:</strong> {data.capacityForecast?.hiringSignal}</p>
          <p><strong>Workload Status:</strong> {data.workloadBalance?.status}</p>
        </div>
        <div>
          <h3 style={{ borderBottom: '1px solid #DFE1E6', paddingBottom: '8px', marginBottom: '16px' }}>Efficiency & Consistency</h3>
          <p><strong>Micro-Efficiency Score:</strong> {data.microEfficiencyScore}/100</p>
          <p><strong>Effort Accuracy:</strong> {data.stats?.overallAccuracy}%</p>
          <p><strong>Variance:</strong> {data.stats?.averageVariance}%</p>
        </div>
      </div>

      <div>
        <h3 style={{ borderBottom: '1px solid #DFE1E6', paddingBottom: '8px', marginBottom: '16px' }}>Strategic Recommendation</h3>
        <p style={{ padding: '16px', background: '#F4F5F7', borderRadius: '4px', borderLeft: '4px solid #0052CC' }}>
          {data.workloadBalance?.recommendation} Ensure proactive monitoring of the {data.aiPrediction.riskLevel.toLowerCase()} workflows to maintain the {data.aiPrediction.healthScore}/100 health score.
        </p>
      </div>
      
      <style>{`
        @media print {
          button { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default ExecutiveSnapshot;
