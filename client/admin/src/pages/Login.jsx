import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../utils/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    if (token) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!credentials.username || !credentials.password) {
      setError('יש למלא את כל השדות');
      return;
    }

    setLoading(true);
    
    try {
      await login(credentials);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="login-container">
        <LoadingSpinner message="מתחבר..." />
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">
          Mentalica Admin
        </h1>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">
              שם משתמש:
            </label>
            <input
              type="text"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              className="form-input"
              placeholder="הכנס שם משתמש"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              סיסמה:
            </label>
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              className="form-input"
              placeholder="הכנס סיסמה"
            />
          </div>

          {error && (
            <ErrorMessage 
              message={error} 
              onRetry={() => setError('')}
              showRetry={false}
            />
          )}

          <button
            type="submit"
            className="btn btn--primary login-button"
          >
            התחברות
          </button>
        </form>
        
        <div className="login-demo">
          <strong>להדגמה:</strong>
          שם משתמש: admin<br />
          סיסמה: admin123
        </div>
      </div>
    </div>
  );
};

export default Login;