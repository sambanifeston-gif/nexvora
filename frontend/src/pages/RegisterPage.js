import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('agent');
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', confirm_password: '', owner_code: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.full_name.trim()) return 'Full name is required.';
    if (!form.email.trim()) return 'Email is required.';
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirm_password) return 'Passwords do not match.';
    if (role === 'owner' && !form.owner_code) return 'Owner registration code is required.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setError('');
    setLoading(true);
    try {
      const payload = { full_name: form.full_name, email: form.email, password: form.password, role };
      if (role === 'owner') payload.owner_code = form.owner_code;

      await API.post('/auth/register', payload);
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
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

        <h2 className="auth-title">Create Account</h2>
        <p className="auth-subtitle">Register as a Shop Owner or Sales Agent</p>

        <div className="role-tabs">
          {['owner', 'agent'].map((r) => (
            <button key={r} className={`role-tab${role === r ? ' active' : ''}`} onClick={() => { setRole(r); setError(''); }}>
              {r === 'owner' ? 'Shop Owner' : 'Sales Agent'}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {role === 'agent' && (
          <div className="alert alert-info" style={{ marginBottom: 16 }}>
            After registration, you will receive an email with your Reference ID which is required to log in. Please ensure you use a valid email address.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" type="text" name="full_name" placeholder="Full Name" value={form.full_name} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-control" type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <input className="form-control" type={showPass ? 'text' : 'password'} name="password" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} required />
                <button type="button" className="input-icon" onClick={() => setShowPass(!showPass)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-wrapper">
                <input className="form-control" type={showConfirm ? 'text' : 'password'} name="confirm_password" placeholder="Repeat password" value={form.confirm_password} onChange={handleChange} required />
                <button type="button" className="input-icon" onClick={() => setShowConfirm(!showConfirm)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
            </div>
          </div>

          {role === 'owner' && (
            <div className="form-group">
              <label className="form-label">Shop Owner Registration Code</label>
              <input className="form-control" type="password" name="owner_code" placeholder="Enter the registration code" value={form.owner_code} onChange={handleChange} />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Registering...</> : 'Create Account'}
          </button>
        </form>

        <div className="auth-divider" />
        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign in here</Link>
        </div>
      </div>
    </div>
  );
}
