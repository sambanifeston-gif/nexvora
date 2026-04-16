import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('agent');
  const [form, setForm] = useState({ email: '', password: '', owner_code: '', reference_id: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { email: form.email, password: form.password, role };
      if (role === 'owner') payload.owner_code = form.owner_code;
      if (role === 'agent') payload.reference_id = form.reference_id;

      const res = await API.post('/auth/login', payload);
      login(res.data.token, res.data.user);

      if (role === 'admin') navigate('/admin');
      else if (role === 'owner') navigate('/owner');
      else navigate('/agent');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-glow" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="brand">ELECTRPLUM</div>
          <div className="tagline">Sales & Commission Platform</div>
        </div>

        <h2 className="auth-title">Welcome</h2>
        <p className="auth-subtitle">Sign in to your account</p>

        <div className="role-tabs">
          {['admin', 'owner', 'agent'].map((r) => (
            <button key={r} className={`role-tab${role === r ? ' active' : ''}`} onClick={() => { setRole(r); setError(''); }}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-control"
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <input
                className="form-control"
                type={showPass ? 'text' : 'password'}
                name="password"
                placeholder="Your password"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button type="button" className="input-icon" onClick={() => setShowPass(!showPass)}>
                {showPass ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          {role === 'owner' && (
            <div className="form-group">
              <label className="form-label">Shop Owner Code</label>
              <input
                className="form-control"
                type="password"
                name="owner_code"
                placeholder="Enter owner registration code"
                value={form.owner_code}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {role === 'agent' && (
            <div className="form-group">
              <label className="form-label">Reference ID</label>
              <input
                className="form-control"
                type="text"
                name="reference_id"
                placeholder="Reference ID"
                value={form.reference_id}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : 'Sign In'}
          </button>
        </form>

        {role !== 'admin' && (
          <>
            <div className="auth-divider" />
            <div className="auth-switch">
              Don't have an account?{' '}
              <Link to="/register">Create one here</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
